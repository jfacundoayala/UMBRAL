// Reflects in the database a stamp withdrawn on the network (by its author or by moderation).
// It does not trust the browser: it queries the contract and acts only if it is inactive there.
// On withdrawal the content and the files are deleted; the code stays on the network.
import { origenValido } from "../_shared/origen.ts";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { Account, BASE_FEE, Contract, rpc, scValToNative, TransactionBuilder, xdr } from "npm:@stellar/stellar-sdk@17.5.0";

const RPC = Deno.env.get("UMBRAL_RPC") ?? "https://soroban-testnet.stellar.org";
const FRASE = Deno.env.get("UMBRAL_FRASE") ?? "Test SDF Network ; September 2015";
// The current contract and, while the system change lasts, the previous one.
const CONTRATOS = (Deno.env.get("UMBRAL_CONTRATOS") ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72,CBKBVDVMXACPUJ6RTAY5YUBAD34Y6GQOLVVEKN235HPRKAUXXSR4ORHC").split(",");
const CUENTA_LECTURA = "GBLYQUHKR4SOX2UGG5GLH4Y5ECRZTO3GV5PKLEGSHLEFPTGVB6NBPH6B";

// Only the UMBRAL web (and localhost) can call from a browser: see _shared/origen.ts.
// UMBRAL_ORIGENES, if set, is the exact list (comma-separated). With no Origin header
// (the database, the limpiar function) it is served anyway: that is not a browser.
const ORIGENES = Deno.env.get("UMBRAL_ORIGENES");
const origenPermitido = (o: string) => origenValido(o, ORIGENES);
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

/** 60 requests a minute per connection (stored as SHA-256). Everyone in a venue shares one, so it is wide. The server's own calls do not count. If the database does
 *  not answer, nobody is stopped: the limit is a protection, not a requirement. */
async function frenado(req: Request, base: ReturnType<typeof createClient>, nombre: string): Promise<boolean> {
  if (req.headers.get("Authorization") === `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`) return false;
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
  const clave = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${nombre}:${ip}`))), (b) => b.toString(16).padStart(2, "0")).join("");
  const { data } = await base.rpc("permitir_pedido", { p_clave: clave, p_tope: 60, p_interno: req.headers.get("x-umbral-interno") ?? null });
  return data === false;
}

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
  // Each request reads the network, so one connection cannot ask without end.
  if (await frenado(req, base, "retirar")) return responder(429, { error: "Demasiados pedidos seguidos. Esperá un minuto y probá de nuevo." });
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
    return responder(502, { error: "No se pudo consultar la red. Probá de nuevo." });
  }
  if (activa === undefined) return responder(502, { error: "No se pudo leer la huella en la red." });
  if (activa) return responder(409, { error: "En la red la huella sigue activa. Primero hay que retirarla con la billetera." });

  // The database first: if it fails, the files are still there and the record does not point at something deleted.
  const { error } = await base
    .from("huellas")
    .update({ estado: "retirada", nombre: "—", titulo: null, descripcion: null, texto: null, foto_ruta: null, audio_ruta: null, enlace: null })
    .eq("id", id);
  if (error) return responder(500, { error: "No se pudo actualizar la base." });

  // Then the files. If deleting fails, the stamp is already marked withdrawn: it is logged and the function continues.
  const borrar = async (balde: string, ruta: string | null) => {
    if (!ruta) return;
    try {
      const { error: e } = await base.storage.from(balde).remove([ruta]);
      if (e) console.error(`retirar: could not delete ${balde}/${ruta}: ${e.message}`);
    } catch (e) {
      console.error(`retirar: could not delete ${balde}/${ruta}: ${e instanceof Error ? e.message : String(e)}`);
    }
  };
  await borrar("obras", h.foto_ruta);
  await borrar("audios", h.audio_ruta);
  return responder(200, { ok: true });
}
