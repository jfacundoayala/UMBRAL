// Publishes a stamp ONLY if the payment is on the Stellar network.
// The browser leaves an invisible draft and, after signing, calls here with the
// receipt. This function does not trust the browser: it reads the contract and compares.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { Account, BASE_FEE, Contract, rpc, scValToNative, StrKey, TransactionBuilder, xdr } from "npm:@stellar/stellar-sdk@17.5.0";
import { Buffer } from "node:buffer";

const RPC = Deno.env.get("UMBRAL_RPC") ?? "https://soroban-testnet.stellar.org";
const FRASE = Deno.env.get("UMBRAL_FRASE") ?? "Test SDF Network ; September 2015";
// Only the current contract: a stamp is published if it was paid with today's prices and split.
// (retirar and limpiar keep looking at the previous one too, for stamps already published there.)
const CONTRATOS = (Deno.env.get("UMBRAL_CONTRATOS_PUBLICAR") ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72").split(",");
// Any account that exists on the network: it is only used to query, it signs nothing.
const CUENTA_LECTURA = "GBLYQUHKR4SOX2UGG5GLH4Y5ECRZTO3GV5PKLEGSHLEFPTGVB6NBPH6B";

// Only the UMBRAL web (and its previews and localhost) can call from a browser.
// UMBRAL_ORIGENES, if set, is the exact list (comma-separated). With no Origin header
// (the database, the limpiar function) it is served anyway: that is not a browser.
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

/** Same account the app uses (app/src/umbral.ts, documentoOrdenado). If it changes there, it changes here. */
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
  // The receipt is optional: the stamp stored in the contract already proves payment (the contract
  // records it only after charging). Without a receipt, it is looked up in recent events.
  if (!HEX64.test(id) || (tx_hash !== "" && !HEX64.test(tx_hash))) return responder(400, { error: "Falta el id o el comprobante está mal." });

  const servicio = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const base = createClient(Deno.env.get("SUPABASE_URL")!, servicio);

  // Limit per IP (stored as SHA-256): 30 requests per minute. The limpiar function
  // (it signs with the service key) and the database retry (internal key) do not count.
  if (req.headers.get("Authorization") !== `Bearer ${servicio}`) {
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
    const { data: permitido } = await base.rpc("permitir_pedido", {
      p_clave: await sha256(new TextEncoder().encode(`publicar:${ip}`)),
      p_tope: 30,
      p_interno: req.headers.get("x-umbral-interno") ?? null,
    });
    // If the database does not answer, nobody is stopped: the limit is a protection, not a requirement.
    if (permitido === false) return responder(429, { error: "Demasiados pedidos seguidos. Esperá un minuto y probá de nuevo." });
  }

  const { data: h, error } = await base.from("huellas").select("*").eq("id", id).maybeSingle();
  if (error) return responder(500, { error: "No se pudo leer la base." });
  if (!h) return responder(404, { error: "No hay un borrador con ese id." });
  if (h.estado === "publicada") return responder(200, { ok: true, ya_estaba: true });
  if (h.estado !== "pendiente") return responder(409, { error: "Esa huella fue retirada." });

  // The network first: if it is not paid, no file is downloaded (an unpaid call costs
  // a single query).
  // 1. The contract has to have that stamp, with that author, artist, code, parent and room.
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
    return responder(502, { error: "No se pudo consultar la red. Probá de nuevo." });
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

  // 2. The stored content has to produce the same code that was signed.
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

  // 3. Without a receipt, the huella_dejada event for this id is looked up (the network keeps about 7 days of events).
  if (!tx_hash) {
    try {
      const ultimo = (await red.getLatestLedger()).sequence;
      // The payment is after the draft: the search starts from there (one ledger about every 5 seconds).
      const atras = Math.ceil((Date.now() - Date.parse(h.recibido)) / 5000) + 200;
      const filters: rpc.Api.EventFilter[] = [{
        type: "contract",
        contractIds: [CONTRATO],
        topics: [[xdr.ScVal.scvSymbol("huella_dejada").toXDR("base64"), xdr.ScVal.scvBytes(Buffer.from(id, "hex")).toXDR("base64")]],
      }];
      // The network reviews one span per request and returns a cursor to continue.
      let ev = await red.getEvents({ startLedger: Math.max(1, ultimo - atras), filters, limit: 1 });
      for (let i = 0; i < 20 && !ev.events.length && ev.cursor; i++) {
        if (Number(BigInt(ev.cursor.split("-")[0]) >> 32n) >= ultimo) break;
        ev = await red.getEvents({ cursor: ev.cursor, filters, limit: 1 });
      }
      tx_hash = ev.events[0]?.txHash ?? "";
    } catch {
      /* published without a link to the receipt: payment was already proved in step 1 */
    }
  }

  let monedaRed = "";
  // 4. If there is a receipt, it has to be a successful transaction that recorded this stamp.
  if (tx_hash) try {
    const t = await red.getTransaction(tx_hash);
    if (t.status !== "SUCCESS") return responder(402, { error: "Ese comprobante no figura como exitoso en la red." });
    // Looks for the HuellaDejada event of this contract with this id as the topic.
    const eventos = t.events.contractEventsXdr.flat();
    const registrada = eventos.some((e) => {
      if (!e.contractId || StrKey.encodeContract(Buffer.from(String(e.contractId), "hex")) !== CONTRATO) return false;
      const [nombre, huella] = e.body.v0.topics.map((x) => scValToNative(x));
      return nombre === "huella_dejada" && hexDe(huella) === id;
    });
    if (!registrada) return responder(409, { error: "Ese comprobante no es el de esta huella." });
    // The currency is what the network says: the one in the transaction's "transfer" movement, not the one the browser sent.
    for (const e of eventos) {
      if (!e.contractId) continue;
      const c = StrKey.encodeContract(Buffer.from(String(e.contractId), "hex"));
      if (c !== CONTRATO && scValToNative(e.body.v0.topics[0]) === "transfer") {
        monedaRed = c;
        break;
      }
    }
  } catch {
    return responder(502, { error: "No se pudo leer el comprobante. Probá de nuevo." });
  }

  // 5. Only now is it published.
  const cambios: Record<string, string | null> = { estado: "publicada", tx_hash: tx_hash || null };
  if (monedaRed && monedaRed !== h.moneda) cambios.moneda = monedaRed;
  const { error: e2 } = await base.from("huellas").update(cambios).eq("id", id).eq("estado", "pendiente");
  // 23505: the receipt is already on another stamp. Any other error is transient: it can be retried.
  if (e2?.code === "23505") return responder(409, { error: "Ese comprobante ya se usó para otra huella." });
  if (e2) return responder(500, { error: "No se pudo publicar. Probá de nuevo." });
  return responder(200, { ok: true, tx_hash: tx_hash || null });
}
