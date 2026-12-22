// What the two helpers of the demo share (dolares-prueba and puerta-demo): the test network, the limits in the
// database and the sending of a transaction. Both work only on the test network.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { Account, Address, BASE_FEE, Contract, Keypair, rpc, scValToNative, TransactionBuilder, xdr, type Transaction } from "npm:@stellar/stellar-sdk@17.5.0";
import { Buffer } from "node:buffer";
import { porTurno, seguir, type Entrega, type Intento } from "./turnos.ts";

export const RPC = Deno.env.get("UMBRAL_RPC") ?? "https://soroban-testnet.stellar.org";
export const FRASE = Deno.env.get("UMBRAL_FRASE") ?? "Test SDF Network ; September 2015";
export const PRUEBAS = FRASE === "Test SDF Network ; September 2015";
/** Code of the accounts opened with the phone: the OpenZeppelin smart account v0.8.0. */
export const CODIGO_CUENTA = Deno.env.get("UMBRAL_CODIGO_CUENTA") ?? "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1";
/** Any account that exists: it only lends its address to read from the contracts. */
const LECTORA = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";

export const base = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
export const red = new rpc.Server(RPC, { allowHttp: RPC.startsWith("http://127.0.0.1") });

export type Contador = { funcion: "permitir_pedido" | "permitir_por_dia"; clave: string; tope: number };

const sha256 = async (t: string) => Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))).toString("hex");
/** `null` if the database did not answer: whoever asks has to treat it as a no. */
export async function permitir(c: Contador): Promise<boolean | null> {
  const args = { p_clave: await sha256(c.clave), p_tope: c.tope, ...(c.funcion === "permitir_pedido" ? { p_interno: null } : {}) };
  const { data, error } = await base.rpc(c.funcion, args);
  return error || data == null ? null : data === true;
}

/** Gives back one use of a daily counter. If the database does not answer, the use stays counted. */
export async function devolver(clave: string): Promise<void> {
  const { error } = await base.rpc("devolver_por_dia", { p_clave: await sha256(clave) });
  if (error) console.error("not given back", error.message);
}

/** Code (SHA-256, in hexadecimal) of a contract, or `null` if it does not exist. */
export async function codigoDe(cuenta: string): Promise<string | null> {
  try {
    const { val } = await red.getContractData(cuenta, xdr.ScVal.scvLedgerKeyContractInstance());
    // deno-lint-ignore no-explicit-any
    const codigo = (val as any).contractData?.val?.instance?.executable?.wasmHash?.value;
    return codigo ? Buffer.from(codigo).toString("hex") : null;
  } catch {
    return null;
  }
}

/** Reads from a contract without signing or sending. `null` if the contract answers with an error. */
export async function leer(contrato: string, funcion: string, ...args: xdr.ScVal[]): Promise<unknown> {
  const tx = new TransactionBuilder(new Account(LECTORA, "0"), { fee: BASE_FEE, networkPassphrase: FRASE }).addOperation(new Contract(contrato).call(funcion, ...args)).setTimeout(30).build();
  const sim = await red.simulateTransaction(tx);
  return rpc.Api.isSimulationSuccess(sim) && sim.result ? scValToNative(sim.result.retval) : null;
}

export const direccion = (c: string) => new Address(c).toScVal();

/** Signs and sends a call to a contract, and waits for it. If others are using the account, it waits its turn. */
export const mandar = (k: Keypair, operacion: xdr.Operation): Promise<Entrega> => porTurno(() => intentar(k, operacion));

/** The last number the account used, with the ledger it was read from. */
async function numeroDe(k: Keypair) {
  const { entries, latestLedger } = await red.getLedgerEntries(xdr.LedgerKey.account(new xdr.LedgerKeyAccount({ accountId: k.xdrAccountId() })));
  // deno-lint-ignore no-explicit-any
  return { numero: BigInt((entries[0].val as any).account.seqNum), ledger: latestLedger };
}

async function intentar(k: Keypair, operacion: xdr.Operation): Promise<Intento> {
  let tx: Transaction;
  try {
    tx = (await red.prepareTransaction(new TransactionBuilder(await red.getAccount(k.publicKey()), { fee: BASE_FEE, networkPassphrase: FRASE }).addOperation(operacion).setTimeout(60).build())) as Transaction;
  } catch (e) {
    const motivo = String((e as Error).message ?? e);
    // Nothing went out yet: a network that is full is asked again.
    if (/queue full|retry later|too many requests|\b(429|502|503|504)\b/i.test(motivo)) return "ocupada";
    console.error(e);
    return { ok: false, sinSalir: true, motivo };
  }
  tx.sign(k);
  let r: rpc.Api.SendTransactionResponse;
  try {
    r = await red.sendTransaction(tx);
  } catch (e) {
    // Turned away for asking too much: it did not get in. Any other silence is a doubt.
    if (/too many requests|\b429\b/i.test(String((e as Error).message ?? e))) return "ocupada";
    console.error("no answer", e);
    return { ok: false, duda: true };
  }
  if (r.status === "PENDING" || r.status === "DUPLICATE") {
    const { hash } = r;
    const fin = await seguir({ transaccion: () => red.getTransaction(hash), cuenta: () => numeroDe(k) }, BigInt(tx.sequence));
    if (fin === "perdida") return "ocupada";
    return fin === "SUCCESS" ? { ok: true, hash } : { ok: false, duda: fin === "duda" };
  }
  const motivo = JSON.stringify(r.errorResult ?? "", (_k, v) => (typeof v === "bigint" ? String(v) : v));
  if (r.status === "TRY_AGAIN_LATER" || /bad_?seq/i.test(motivo)) return "ocupada";
  console.error("rejected", motivo);
  return { ok: false, sinSalir: true };
}

const ORIGENES = Deno.env.get("UMBRAL_ORIGENES");
const ORIGEN_OK = /^(https:\/\/umbral[a-z0-9-]*\.vercel\.app|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const origenPermitido = (o: string) => (ORIGENES ? ORIGENES.split(",").includes(o) : ORIGEN_OK.test(o));
const CORS = {
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
type Respuesta = { estado: number; cuerpo: unknown };

/** The server around both helpers: who may call, and what is said if something breaks. */
export function servir(o: { estado: () => Promise<Respuesta>; atender: (cuerpo: unknown, ip: string) => Promise<Respuesta>; falla: string }) {
  const responder = (r: Respuesta, cors: Record<string, string>) => new Response(JSON.stringify(r.cuerpo), { status: r.estado, headers: { "Content-Type": "application/json", ...cors } });
  Deno.serve(async (req) => {
    const origen = req.headers.get("Origin");
    if (origen && !origenPermitido(origen)) return responder({ estado: 403, cuerpo: { error: "Origen no permitido." } }, {});
    const cors: Record<string, string> = origen ? { ...CORS, "Access-Control-Allow-Origin": origen, Vary: "Origin" } : CORS;
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    if (req.method !== "POST" && req.method !== "GET") return responder({ estado: 405, cuerpo: { error: "Solo GET y POST." } }, cors);
    try {
      if (req.method === "GET") return responder(await o.estado(), cors);
      const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
      return responder(await o.atender(await req.json().catch(() => null), ip), cors);
    } catch (e) {
      console.error(e);
      return responder({ estado: 503, cuerpo: { error: o.falla } }, cors);
    }
  });
}
