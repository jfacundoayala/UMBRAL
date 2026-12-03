// Refleja en la base una huella retirada en la red (por su autor o por moderación).
// No le cree al navegador: consulta el contrato y solo actúa si allá figura inactiva.
// Al retirar se borra el contenido y los archivos; queda el código en la red.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { Account, BASE_FEE, Contract, rpc, scValToNative, TransactionBuilder, xdr } from "npm:@stellar/stellar-sdk@17.5.0";

const RPC = Deno.env.get("UMBRAL_RPC") ?? "https://soroban-testnet.stellar.org";
const FRASE = Deno.env.get("UMBRAL_FRASE") ?? "Test SDF Network ; September 2015";
// El contrato vigente y, mientras dura el cambio de sistema, el anterior.
const CONTRATOS = (Deno.env.get("UMBRAL_CONTRATOS") ?? "CBKBVDVMXACPUJ6RTAY5YUBAD34Y6GQOLVVEKN235HPRKAUXXSR4ORHC,CBE4RP5RRN7HKZLQKYZKNZFVCGDOFB74JPWGGWSIAUNNLR3R3IUXJ4ZM").split(",");
const CUENTA_LECTURA = "GBLYQUHKR4SOX2UGG5GLH4Y5ECRZTO3GV5PKLEGSHLEFPTGVB6NBPH6B";

// Solo la web de UMBRAL (y sus vistas previas y localhost) puede llamar desde un navegador.
// UMBRAL_ORIGENES, si está, es la lista exacta (separada por comas). Sin cabecera Origin
// (la base, la función limpiar) se atiende igual: no es un navegador.
const ORIGENES = Deno.env.get("UMBRAL_ORIGENES");
const ORIGEN_OK = /^(https:\/\/umbral[a-z0-9-]*\.vercel\.app|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const origenPermitido = (o: string) => (ORIGENES ? ORIGENES.split(",").includes(o) : ORIGEN_OK.test(o));
const CORS = {
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const responder = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });

const aBytes = (hex: string) => Uint8Array.from(hex.match(/../g)!, (x) => parseInt(x, 16));

Deno.serve(async (req) => {
  const origen = req.headers.get("Origin");
  if (origen && !origenPermitido(origen)) return responder(403, { error: "Origen no permitido." });
  const cors: Record<string, string> = origen ? { ...CORS, "Access-Control-Allow-Origin": origen, Vary: "Origin" } : CORS;
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const r = await atender(req);
  for (const [k, v] of Object.entries(cors)) r.headers.set(k, v);
  return r;
});

async function atender(req: Request): Promise<Response> {
  if (req.method !== "POST") return responder(405, { error: "Solo POST." });

  let id = "";
  try {
    id = String((await req.json()).id ?? "").toLowerCase();
  } catch {
    return responder(400, { error: "Pedido mal armado." });
  }
  if (!/^[0-9a-f]{64}$/.test(id)) return responder(400, { error: "Falta el id." });

  const base = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: h } = await base.from("huellas").select("id, estado, foto_ruta, audio_ruta").eq("id", id).maybeSingle();
  if (!h) return responder(404, { error: "No hay una huella con ese id." });
  if (h.estado === "retirada") return responder(200, { ok: true, ya_estaba: true });
  if (h.estado !== "publicada") return responder(409, { error: "Esa huella no está publicada." });

  let activa: boolean | undefined;
  try {
    for (const c of CONTRATOS) {
      const tx = new TransactionBuilder(new Account(CUENTA_LECTURA, "0"), { fee: BASE_FEE, networkPassphrase: FRASE })
        .addOperation(new Contract(c).call("obtener", xdr.ScVal.scvBytes(aBytes(id) as never)))
        .setTimeout(30)
        .build();
      const sim = await new rpc.Server(RPC).simulateTransaction(tx);
      if (rpc.Api.isSimulationSuccess(sim) && sim.result) {
        activa = (scValToNative(sim.result.retval) as { activa: boolean }).activa;
        break;
      }
    }
  } catch {
    return responder(502, { error: "No se pudo consultar la red. Prueba de nuevo." });
  }
  if (activa === undefined) return responder(502, { error: "No se pudo leer la huella en la red." });
  if (activa) return responder(409, { error: "En la red la huella sigue activa. Primero hay que retirarla con la billetera." });

  // Primero la base: si falla, los archivos siguen ahí y la ficha no queda apuntando a algo borrado.
  const { error } = await base
    .from("huellas")
    .update({ estado: "retirada", nombre: "—", titulo: null, descripcion: null, texto: null, foto_ruta: null, audio_ruta: null, enlace: null })
    .eq("id", id);
  if (error) return responder(500, { error: "No se pudo actualizar la base." });

  // Después los archivos. Si borrar falla, la huella ya figura retirada: se anota y se sigue.
  const borrar = async (balde: string, ruta: string | null) => {
    if (!ruta) return;
    try {
      const { error: e } = await base.storage.from(balde).remove([ruta]);
      if (e) console.error(`retirar: no se pudo borrar ${balde}/${ruta}: ${e.message}`);
    } catch (e) {
      console.error(`retirar: no se pudo borrar ${balde}/${ruta}: ${e instanceof Error ? e.message : String(e)}`);
    }
  };
  await borrar("obras", h.foto_ruta);
  await borrar("audios", h.audio_ruta);
  return responder(200, { ok: true });
}
