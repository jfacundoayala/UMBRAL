// UMBRAL pays the network fee ("sponsored transaction", fee bump).
// The person signs their action with their wallet, as always. The browser sends it here
// instead of to the network. This function checks that it is a UMBRAL action (revisar.ts),
// simulates it so it does not pay for something the network is going to reject, wraps it in another
// transaction signed by the UMBRAL account and sends it. The network charges the fee
// to UMBRAL and the person only pays what the action costs (for example, the stamp).
//
// The paying account's key is created by this function the first time and stored in the
// database (privado.ajustes; only the server sees it). On the test network it is funded on its own.
// GET returns the paying account and its balance, so it can be checked.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { Address, BASE_FEE, Keypair, rpc, Transaction, TransactionBuilder } from "npm:@stellar/stellar-sdk@17.5.0";
import { Buffer } from "node:buffer";
import { ACCIONES_SELLOS, ACCIONES_UMBRAL, gastoPorDia, maximoACobrar, type Recursos, revisar, revisarRecursos, TOPE_POR_DEFECTO } from "./revisar.ts";

const RPC = Deno.env.get("UMBRAL_RPC") ?? "https://soroban-testnet.stellar.org";
const HORIZON = Deno.env.get("UMBRAL_HORIZON") ?? "https://horizon-testnet.stellar.org";
const FRASE = Deno.env.get("UMBRAL_FRASE") ?? "Test SDF Network ; September 2015";
const PRUEBAS = FRASE.startsWith("Test");
const CONTRATO = Deno.env.get("UMBRAL_CONTRATO") ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
const SELLOS = Deno.env.get("UMBRAL_SELLOS") ?? "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
const TOPE = Number(Deno.env.get("UMBRAL_TOPE_COMISION") ?? TOPE_POR_DEFECTO);
// Daily caps: how many actions UMBRAL pays in total and for the same account. Together with the fee cap,
// they set the most the paying account can spend in a day, whatever happens.
const TOPE_DIA = Number(Deno.env.get("UMBRAL_TOPE_DIA") ?? 3000);
const TOPE_DIA_CUENTA = Number(Deno.env.get("UMBRAL_TOPE_DIA_CUENTA") ?? 60);
// The most UMBRAL spends in a day on people who sign with a wallet, in stroops: 150 XLM. It is counted apart from the
// phone accounts, which have their own (relayer-passkeys): abuse on one side never leaves the other without fees.
const GASTO_DIA = gastoPorDia(Deno.env.get("UMBRAL_GASTO_DIA_BILLETERAS"));
// The most UMBRAL pays to get into the ledger, per operation (the web sends the base fee).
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

/** The paying account's key. The first time it creates it and stores it. */
let pagadora: Keypair | null = null;
async function clave(): Promise<Keypair> {
  const { data: guardada, error } = await base.rpc("clave_patrocinio", { p_nueva: null });
  if (error) throw error;
  let secreta = guardada as string | null;
  if (!secreta) {
    const { data, error: e2 } = await base.rpc("clave_patrocinio", { p_nueva: Keypair.random().secret() });
    if (e2 || !data) throw e2 ?? new Error("no key");
    secreta = data as string;
  }
  return Keypair.fromSecret(secreta);
}

/** The paying account, already created on the network. On the test network it is funded on its own. */
async function cuentaQuePaga(): Promise<Keypair> {
  if (pagadora) return pagadora;
  const k = await clave();
  try {
    await red.getAccount(k.publicKey());
  } catch {
    if (!PRUEBAS) throw new Error(`The paying account (${k.publicKey()}) has no balance on the network.`);
    const f = await fetch(`https://friendbot.stellar.org/?addr=${k.publicKey()}`);
    if (!f.ok) throw new Error("Could not fund the paying account.");
  }
  pagadora = k;
  return k;
}

/** GET: which account pays and how much it has left. Even if it does not exist on the network yet, it says which one it is. */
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

  // The signature has to be from the account that claims to sign (otherwise the network would reject it anyway).
  try {
    const persona = Keypair.fromPublicKey(tx.source);
    const hash = tx.hash();
    // Depending on the SDK version, the signature comes as bytes or wrapped in an object with `value`.
    const firmaDe = (s: unknown) => {
      const f = (s as { signature: unknown }).signature as Uint8Array | { value: Uint8Array };
      return "value" in f ? f.value : f;
    };
    if (!tx.signatures.some((s) => persona.verify(hash, Buffer.from(firmaDe(s))))) return responder(400, { error: "La firma no es de esa cuenta." });
  } catch {
    return responder(400, { error: "La firma no es de esa cuenta." });
  }

  // The limits fail closed if the database does not answer: this function spends UMBRAL's money.
  const limite = async (funcion: "permitir_pedido" | "permitir_por_dia", clave: string, tope: number): Promise<Response | null> => {
    const args = funcion === "permitir_pedido" ? { p_clave: await sha256(clave), p_tope: tope, p_interno: null } : { p_clave: await sha256(clave), p_tope: tope };
    const { data, error } = await base.rpc(funcion, args);
    if (error || data == null) return responder(503, { error: "No se pudo pagar la comisión ahora." });
    return data === true ? null : responder(429, { error: "Demasiados pedidos seguidos. Esperá un minuto y probá de nuevo." });
  };
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
  const porIp = await limite("permitir_pedido", `patrocinar:${ip}`, 20);
  if (porIp) return porIp;

  // If the network is going to reject it, it is not paid: the reason is returned so the web can say it in words.
  const sim = await red.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) return responder(422, { error: sim.error });
  if (!rpc.Api.isSimulationSuccess(sim)) return responder(400, { error: "La acción cambió desde que se preparó. Probá de nuevo." });

  // What the action declares it uses has to be what it really needs (see revisar.ts).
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

  // Only now, with an action UMBRAL is going to pay, do the per-account and total limits count:
  // so nobody fills them with filler requests to keep everyone else out.
  for (const [funcion, clave, tope] of [
    ["permitir_pedido", `patrocinar-cuenta:${tx.source}`, 8],
    ["permitir_pedido", "patrocinar-total", 120],
    ["permitir_por_dia", `patrocinar-cuenta:${tx.source}`, TOPE_DIA_CUENTA],
    ["permitir_por_dia", "patrocinar-total", TOPE_DIA],
  ] as const) {
    const frenado = await limite(funcion, clave, tope);
    if (frenado) return frenado;
  }
  // Last, the day's money. If it does not fit, the web lets the person send the action and pay the fee.
  const { data: entra, error: sinBase } = await base.rpc("gastar_por_dia", { p_clave: "billeteras", p_monto: maximoACobrar(recursos, BigInt(tarifa)), p_tope: GASTO_DIA });
  if (sinBase || entra == null) return responder(503, { error: "No se pudo pagar la comisión ahora." });
  if (entra !== true) return responder(429, { error: "Por hoy se terminó lo que UMBRAL paga en comisiones." });

  const k = await cuentaQuePaga();
  const envuelta = TransactionBuilder.buildFeeBumpTransaction(k, tarifa, tx, FRASE);
  envuelta.sign(k);

  const r = await red.sendTransaction(envuelta);
  const hash = Buffer.from(envuelta.hash()).toString("hex");
  if (r.status === "PENDING" || r.status === "DUPLICATE") return responder(200, { hash, interna: Buffer.from(tx.hash()).toString("hex") });
  if (r.status === "TRY_AGAIN_LATER") return responder(503, { error: "La red está ocupada.", status: "TRY_AGAIN_LATER" });
  console.error("rejected", r.status, r.errorResult);
  return responder(422, { error: "La red rechazó la acción." });
}
