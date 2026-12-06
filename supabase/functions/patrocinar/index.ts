// UMBRAL paga la comisión de la red ("transacción patrocinada", fee bump).
// La persona firma su acción con su billetera, como siempre. El navegador la manda acá
// en vez de a la red. Esta función revisa que sea una acción de UMBRAL (revisar.ts),
// la simula para no pagar por algo que la red va a rechazar, la envuelve en otra
// transacción firmada por la cuenta de UMBRAL y la manda. La red le cobra la comisión
// a UMBRAL y la persona solo paga lo que la acción cuesta (por ejemplo, la huella).
//
// La clave de la cuenta que paga la crea esta función la primera vez y la guarda en la
// base (privado.ajustes, solo la ve el servidor). En la red de pruebas se carga sola.
// GET devuelve la cuenta que paga y su saldo, para controlarla.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { Address, BASE_FEE, Keypair, rpc, Transaction, TransactionBuilder } from "npm:@stellar/stellar-sdk@17.5.0";
import { Buffer } from "node:buffer";
import { ACCIONES_SELLOS, ACCIONES_UMBRAL, type Recursos, revisar, revisarRecursos, TOPE_POR_DEFECTO } from "./revisar.ts";

const RPC = Deno.env.get("UMBRAL_RPC") ?? "https://soroban-testnet.stellar.org";
const HORIZON = Deno.env.get("UMBRAL_HORIZON") ?? "https://horizon-testnet.stellar.org";
const FRASE = Deno.env.get("UMBRAL_FRASE") ?? "Test SDF Network ; September 2015";
const PRUEBAS = FRASE.startsWith("Test");
const CONTRATO = Deno.env.get("UMBRAL_CONTRATO") ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
const SELLOS = Deno.env.get("UMBRAL_SELLOS") ?? "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
const TOPE = Number(Deno.env.get("UMBRAL_TOPE_COMISION") ?? TOPE_POR_DEFECTO);
// Topes por día: cuántas acciones paga UMBRAL en total y a una misma cuenta. Con el tope de comisión,
// fijan lo máximo que puede gastar la cuenta que paga en un día, pase lo que pase.
const TOPE_DIA = Number(Deno.env.get("UMBRAL_TOPE_DIA") ?? 3000);
const TOPE_DIA_CUENTA = Number(Deno.env.get("UMBRAL_TOPE_DIA_CUENTA") ?? 60);
// Lo máximo que UMBRAL paga para entrar al bloque, por operación (la web manda la tarifa base).
const TARIFA_MAX = 100n * BigInt(BASE_FEE);
const REGLAS = { contratos: { [CONTRATO]: ACCIONES_UMBRAL, [SELLOS]: ACCIONES_SELLOS }, tope: TOPE };

const ORIGENES = Deno.env.get("UMBRAL_ORIGENES");
const ORIGEN_OK = /^(https:\/\/umbral[a-z0-9-]*\.vercel\.app|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const origenPermitido = (o: string) => (ORIGENES ? ORIGENES.split(",").includes(o) : ORIGEN_OK.test(o));
const CORS = {
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const responder = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });
const sha256 = async (t: string) => Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))).toString("hex");

const base = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const red = new rpc.Server(RPC);

Deno.serve(async (req) => {
  const origen = req.headers.get("Origin");
  if (origen && !origenPermitido(origen)) return responder(403, { error: "Origen no permitido." });
  const cors: Record<string, string> = origen ? { ...CORS, "Access-Control-Allow-Origin": origen, Vary: "Origin" } : CORS;
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  let r: Response;
  try {
    r = req.method === "GET" ? await estado() : await atender(req);
  } catch (e) {
    console.error(e);
    r = responder(503, { error: "No se pudo pagar la comisión ahora." });
  }
  for (const [k, v] of Object.entries(cors)) r.headers.set(k, v);
  return r;
});

/** La clave de la cuenta que paga. La primera vez la crea y la guarda. */
let pagadora: Keypair | null = null;
async function clave(): Promise<Keypair> {
  const { data: guardada, error } = await base.rpc("clave_patrocinio", { p_nueva: null });
  if (error) throw error;
  let secreta = guardada as string | null;
  if (!secreta) {
    const { data, error: e2 } = await base.rpc("clave_patrocinio", { p_nueva: Keypair.random().secret() });
    if (e2 || !data) throw e2 ?? new Error("sin clave");
    secreta = data as string;
  }
  return Keypair.fromSecret(secreta);
}

/** La cuenta que paga, ya creada en la red. En la red de pruebas se carga sola. */
async function cuentaQuePaga(): Promise<Keypair> {
  if (pagadora) return pagadora;
  const k = await clave();
  try {
    await red.getAccount(k.publicKey());
  } catch {
    if (!PRUEBAS) throw new Error(`La cuenta que paga (${k.publicKey()}) no tiene saldo en la red.`);
    const f = await fetch(`https://friendbot.stellar.org/?addr=${k.publicKey()}`);
    if (!f.ok) throw new Error("No se pudo cargar la cuenta que paga.");
  }
  pagadora = k;
  return k;
}

/** GET: qué cuenta paga y cuánto le queda. Aunque todavía no exista en la red, dice cuál es. */
async function estado(): Promise<Response> {
  const k = PRUEBAS ? await cuentaQuePaga() : await clave();
  const r = await fetch(`${HORIZON}/accounts/${k.publicKey()}`);
  const datos = r.ok ? ((await r.json()) as { balances: { asset_type: string; balance: string }[] }) : { balances: [] };
  const xlm = datos.balances.find((b) => b.asset_type === "native")?.balance ?? "0";
  return responder(200, { cuenta: k.publicKey(), saldo_xlm: xlm, creada: r.ok, tope_xlm: TOPE / 1e7 });
}

async function atender(req: Request): Promise<Response> {
  if (req.method !== "POST") return responder(405, { error: "Solo POST." });
  let firmada = "";
  try {
    firmada = String((await req.json()).xdr ?? "");
  } catch {
    return responder(400, { error: "Pedido mal armado." });
  }
  if (!firmada || firmada.length > 20_000) return responder(400, { error: "Pedido mal armado." });

  let tx: Transaction;
  try {
    const t = TransactionBuilder.fromXDR(firmada, FRASE);
    if (!(t instanceof Transaction)) return responder(400, { error: "Ya viene patrocinada." });
    tx = t;
  } catch {
    return responder(400, { error: "Pedido mal armado." });
  }
  const motivo = revisar(tx, (d) => Address.fromScAddress(d as never).toString(), REGLAS);
  if (motivo) return responder(400, { error: motivo });

  // La firma tiene que ser de la cuenta que dice firmar (si no, la red la rechazaría igual).
  try {
    const persona = Keypair.fromPublicKey(tx.source);
    const hash = tx.hash();
    // Según la versión del SDK, la firma viene como bytes o envuelta en un objeto con `value`.
    const firmaDe = (s: unknown) => {
      const f = (s as { signature: unknown }).signature as Uint8Array | { value: Uint8Array };
      return "value" in f ? f.value : f;
    };
    if (!tx.signatures.some((s) => persona.verify(hash, Buffer.from(firmaDe(s))))) return responder(400, { error: "La firma no es de esa cuenta." });
  } catch {
    return responder(400, { error: "La firma no es de esa cuenta." });
  }

  // Los límites cierran si la base no contesta: esta función gasta plata de UMBRAL.
  const limite = async (funcion: "permitir_pedido" | "permitir_por_dia", clave: string, tope: number): Promise<Response | null> => {
    const args = funcion === "permitir_pedido" ? { p_clave: await sha256(clave), p_tope: tope, p_interno: null } : { p_clave: await sha256(clave), p_tope: tope };
    const { data, error } = await base.rpc(funcion, args);
    if (error || data == null) return responder(503, { error: "No se pudo pagar la comisión ahora." });
    return data === true ? null : responder(429, { error: "Demasiados pedidos seguidos. Esperá un minuto y probá de nuevo." });
  };
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
  const porIp = await limite("permitir_pedido", `patrocinar:${ip}`, 20);
  if (porIp) return porIp;

  // Si la red la va a rechazar, no se paga: se devuelve el motivo para que la web lo diga en palabras.
  const sim = await red.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) return responder(422, { error: sim.error });
  if (!rpc.Api.isSimulationSuccess(sim)) return responder(400, { error: "La acción cambió desde que se preparó. Probá de nuevo." });

  // Lo que la acción declara usar tiene que ser lo que de verdad necesita (ver revisar.ts).
  const env = tx.toEnvelope();
  const ext = env.value.tx.ext;
  const recursosDe = (d: { resources: { footprint: { readOnly: unknown[]; readWrite: unknown[] }; instructions: number; diskReadBytes: number; writeBytes: number }; resourceFee: unknown }): Recursos => ({
    lee: d.resources.footprint.readOnly.map((k) => JSON.stringify(k)),
    escribe: d.resources.footprint.readWrite.map((k) => JSON.stringify(k)),
    instrucciones: Number(d.resources.instructions),
    bytesLeidos: Number(d.resources.diskReadBytes),
    bytesEscritos: Number(d.resources.writeBytes),
    comision: Number(String(d.resourceFee)),
  });
  const simulado = { ...recursosDe(sim.transactionData.build() as never), comision: Number(sim.minResourceFee) };
  const distinto = revisarRecursos(ext.type === "sorobanData" ? recursosDe(ext.value as never) : null, simulado);
  if (distinto) return responder(400, { error: distinto });

  const recursos = ext.type === "sorobanData" ? BigInt(ext.value.resourceFee.toString()) : 0n;
  const porOperacion = BigInt(tx.fee) - recursos;
  if (porOperacion > TARIFA_MAX) return responder(400, { error: "La comisión es más alta de lo que paga UMBRAL." });
  const tarifa = porOperacion > BigInt(BASE_FEE) ? porOperacion.toString() : BASE_FEE;

  // Recién ahora, con una acción que UMBRAL va a pagar, cuentan los límites por cuenta y en total:
  // así nadie los llena con pedidos de relleno para dejar afuera a los demás.
  for (const [funcion, clave, tope] of [
    ["permitir_pedido", `patrocinar-cuenta:${tx.source}`, 8],
    ["permitir_pedido", "patrocinar-total", 120],
    ["permitir_por_dia", `patrocinar-cuenta:${tx.source}`, TOPE_DIA_CUENTA],
    ["permitir_por_dia", "patrocinar-total", TOPE_DIA],
  ] as const) {
    const frenado = await limite(funcion, clave, tope);
    if (frenado) return frenado;
  }

  const k = await cuentaQuePaga();
  const envuelta = TransactionBuilder.buildFeeBumpTransaction(k, tarifa, tx, FRASE);
  envuelta.sign(k);

  const r = await red.sendTransaction(envuelta);
  const hash = Buffer.from(envuelta.hash()).toString("hex");
  if (r.status === "PENDING" || r.status === "DUPLICATE") return responder(200, { hash, interna: Buffer.from(tx.hash()).toString("hex") });
  if (r.status === "TRY_AGAIN_LATER") return responder(503, { error: "La red está ocupada.", status: "TRY_AGAIN_LATER" });
  console.error("rechazada", r.status, r.errorResult);
  return responder(422, { error: "La red rechazó la acción." });
}
