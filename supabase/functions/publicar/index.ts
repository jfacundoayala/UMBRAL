// Publica una huella SOLO si el pago está en la red de Stellar.
// El navegador deja un borrador invisible y, después de firmar, llama acá con el
// comprobante. Esta función no le cree al navegador: lee el contrato y compara.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { Account, BASE_FEE, Contract, rpc, scValToNative, StrKey, TransactionBuilder, xdr } from "npm:@stellar/stellar-sdk@17.5.0";
import { Buffer } from "node:buffer";

const RPC = Deno.env.get("UMBRAL_RPC") ?? "https://soroban-testnet.stellar.org";
const FRASE = Deno.env.get("UMBRAL_FRASE") ?? "Test SDF Network ; September 2015";
// Solo el contrato vigente: una huella se publica si se pagó con los precios y el reparto de hoy.
// (retirar y limpiar siguen mirando también el anterior, para las huellas que ya se publicaron ahí.)
const CONTRATOS = (Deno.env.get("UMBRAL_CONTRATOS_PUBLICAR") ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72").split(",");
// Cuenta cualquiera que exista en la red: solo se usa para consultar, no firma nada.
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

const HEX64 = /^[0-9a-f]{64}$/;
const sha256 = async (b: Uint8Array | ArrayBuffer) => Buffer.from(await crypto.subtle.digest("SHA-256", b)).toString("hex");
const hexDe = (v: unknown) => (v == null ? null : Buffer.from(v as Uint8Array).toString("hex"));

/** Misma cuenta que hace la app (app/src/umbral.ts, documentoOrdenado). Si cambia allá, cambia acá. */
function documentoOrdenado(d: Record<string, string | null | undefined>): string {
  const t = (x?: string | null) => (x ?? "").normalize("NFC");
  return JSON.stringify({
    audio: d.audio ?? "",
    creado: d.creado,
    derechos: d.derechos ?? "",
    descripcion: t(d.descripcion),
    enlace: d.enlace ?? "",
    foto: d.foto ?? "",
    nombre: t(d.nombre),
    sal: d.sal,
    texto: t(d.texto),
    titulo: t(d.titulo),
  });
}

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

  let id = "", tx_hash = "";
  try {
    const c = await req.json();
    id = String(c.id ?? "").toLowerCase();
    tx_hash = String(c.tx_hash ?? "").toLowerCase();
  } catch {
    return responder(400, { error: "Pedido mal armado." });
  }
  // El comprobante es opcional: la huella guardada en el contrato ya prueba el pago (el contrato
  // la registra solo después de cobrarla). Sin comprobante, se busca en los eventos recientes.
  if (!HEX64.test(id) || (tx_hash !== "" && !HEX64.test(tx_hash))) return responder(400, { error: "Falta el id o el comprobante está mal." });

  const servicio = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const base = createClient(Deno.env.get("SUPABASE_URL")!, servicio);

  // Límite por IP (guardada como SHA-256): 30 pedidos por minuto. No cuentan la función
  // limpiar (firma con la clave de servicio) ni el reintento de la base (clave interna).
  if (req.headers.get("Authorization") !== `Bearer ${servicio}`) {
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
    const { data: permitido } = await base.rpc("permitir_pedido", {
      p_clave: await sha256(new TextEncoder().encode(`publicar:${ip}`)),
      p_tope: 30,
      p_interno: req.headers.get("x-umbral-interno") ?? null,
    });
    // Si la base no contesta, no se frena a nadie: el límite es una protección, no una condición.
    if (permitido === false) return responder(429, { error: "Demasiados pedidos seguidos. Espera un minuto y prueba de nuevo." });
  }

  const { data: h, error } = await base.from("huellas").select("*").eq("id", id).maybeSingle();
  if (error) return responder(500, { error: "No se pudo leer la base." });
  if (!h) return responder(404, { error: "No hay un borrador con ese id." });
  if (h.estado === "publicada") return responder(200, { ok: true, ya_estaba: true });
  if (h.estado !== "pendiente") return responder(409, { error: "Esa huella fue retirada." });

  // Primero la red: si no está pagada no se baja ningún archivo (una llamada sin pagar cuesta
  // una sola consulta).
  // 1. El contrato tiene que tener esa huella, con ese autor, artista, código, padre y sala.
  const red = new rpc.Server(RPC);
  let enRed: Record<string, unknown> | undefined;
  let CONTRATO = "";
  try {
    for (const c of CONTRATOS) {
      const tx = new TransactionBuilder(new Account(CUENTA_LECTURA, "0"), { fee: BASE_FEE, networkPassphrase: FRASE })
        .addOperation(new Contract(c).call("obtener", xdr.ScVal.scvBytes(Buffer.from(id, "hex"))))
        .setTimeout(30)
        .build();
      const sim = await red.simulateTransaction(tx);
      if (rpc.Api.isSimulationSuccess(sim) && sim.result) {
        enRed = scValToNative(sim.result.retval);
        CONTRATO = c;
        break;
      }
    }
  } catch {
    return responder(502, { error: "No se pudo consultar la red. Prueba de nuevo." });
  }
  if (!enRed) return responder(402, { error: "Esa huella no está pagada en la red." });
  const coincide =
    enRed.autor === h.autor &&
    enRed.artista === h.artista &&
    hexDe(enRed.digest) === h.digest &&
    hexDe(enRed.padre) === (h.padre ?? null) &&
    hexDe(enRed.sala) === (h.sala ?? null) &&
    enRed.activa === true;
  if (!coincide) return responder(409, { error: "Lo que está en la red no coincide con el borrador." });

  // 2. El contenido guardado tiene que dar el mismo código que se firmó.
  const archivo = async (deposito: string, ruta: string | null) => {
    if (!ruta) return "";
    const { data, error } = await base.storage.from(deposito).download(ruta);
    if (error || !data) throw new Error("falta-archivo");
    return await sha256(await data.arrayBuffer());
  };
  let foto = "", audio = "";
  try {
    foto = await archivo("obras", h.foto_ruta);
    audio = await archivo("audios", h.audio_ruta);
  } catch {
    return responder(409, { error: "Falta subir la foto o el audio." });
  }
  const codigo = await sha256(new TextEncoder().encode(documentoOrdenado({ ...h, foto, audio })));
  if (codigo !== h.digest) return responder(409, { error: "El contenido no coincide con lo que se firmó." });

  // 3. Sin comprobante, se busca el evento huella_dejada de este id (la red guarda unos 7 días de eventos).
  if (!tx_hash) {
    try {
      const ultimo = (await red.getLatestLedger()).sequence;
      // El pago es posterior al borrador: se empieza a buscar desde ahí (un bloque cada ~5 segundos).
      const atras = Math.ceil((Date.now() - Date.parse(h.recibido)) / 5000) + 200;
      const filters: rpc.Api.EventFilter[] = [{
        type: "contract",
        contractIds: [CONTRATO],
        topics: [[xdr.ScVal.scvSymbol("huella_dejada").toXDR("base64"), xdr.ScVal.scvBytes(Buffer.from(id, "hex")).toXDR("base64")]],
      }];
      // La red revisa un tramo por pedido y devuelve un cursor para seguir.
      let ev = await red.getEvents({ startLedger: Math.max(1, ultimo - atras), filters, limit: 1 });
      for (let i = 0; i < 20 && !ev.events.length && ev.cursor; i++) {
        if (Number(BigInt(ev.cursor.split("-")[0]) >> 32n) >= ultimo) break;
        ev = await red.getEvents({ cursor: ev.cursor, filters, limit: 1 });
      }
      tx_hash = ev.events[0]?.txHash ?? "";
    } catch {
      /* se publica sin enlace al comprobante: el pago ya quedó probado en el paso 1 */
    }
  }

  let monedaRed = "";
  // 4. Si hay comprobante, tiene que ser una transacción exitosa que registró esta huella.
  if (tx_hash) try {
    const t = await red.getTransaction(tx_hash);
    if (t.status !== "SUCCESS") return responder(402, { error: "Ese comprobante no figura como exitoso en la red." });
    // Busca el evento HuellaDejada de este contrato con este id como tema.
    const eventos = t.events.contractEventsXdr.flat();
    const registrada = eventos.some((e) => {
      if (!e.contractId || StrKey.encodeContract(Buffer.from(String(e.contractId), "hex")) !== CONTRATO) return false;
      const [nombre, huella] = e.body.v0.topics.map((x) => scValToNative(x));
      return nombre === "huella_dejada" && hexDe(huella) === id;
    });
    if (!registrada) return responder(409, { error: "Ese comprobante no es el de esta huella." });
    // La moneda la dice la red: la del movimiento ("transfer") de la transacción, no la que mandó el navegador.
    for (const e of eventos) {
      if (!e.contractId) continue;
      const c = StrKey.encodeContract(Buffer.from(String(e.contractId), "hex"));
      if (c !== CONTRATO && scValToNative(e.body.v0.topics[0]) === "transfer") {
        monedaRed = c;
        break;
      }
    }
  } catch {
    return responder(502, { error: "No se pudo leer el comprobante. Prueba de nuevo." });
  }

  // 5. Recién ahora se publica.
  const cambios: Record<string, string | null> = { estado: "publicada", tx_hash: tx_hash || null };
  if (monedaRed && monedaRed !== h.moneda) cambios.moneda = monedaRed;
  const { error: e2 } = await base.from("huellas").update(cambios).eq("id", id).eq("estado", "pendiente");
  // 23505: el comprobante ya figura en otra huella. Cualquier otro error es pasajero: se puede reintentar.
  if (e2?.code === "23505") return responder(409, { error: "Ese comprobante ya se usó para otra huella." });
  if (e2) return responder(500, { error: "No se pudo publicar. Prueba de nuevo." });
  return responder(200, { ok: true, tx_hash: tx_hash || null });
}
