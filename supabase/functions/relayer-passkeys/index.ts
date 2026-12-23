// Pays the network fee of the accounts opened with a fingerprint or face.
//
// Those accounts are contracts: they cannot send a transaction or pay a fee. The person signs only their action,
// the browser sends it here, and UMBRAL builds the transaction, sends it and pays. The stamp itself is paid by the person.
//
// What gets paid is decided in reglas.ts; the order of the checks is in atender.ts. This file connects them to
// the network, to the database and to the keys. It is published with verify_jwt off: the kit in the browser sends
// no session, and what protects UMBRAL's money is the signature, the closed list of actions and the limits.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { Address, BASE_FEE, hash, Keypair, Operation, rpc, scValToNative, StrKey, TransactionBuilder, xdr } from "npm:@stellar/stellar-sdk@17.5.0";
import { Buffer } from "node:buffer";
import { atender, type Red } from "./atender.ts";
import { credencialPedida, datosDeCreacion, respuestaDeCuenta, type Cuenta, type Sdk as SdkCuentas } from "./cuentas.ts";
import { cobradoEn, desenlace, enviarConPool, enviarPorChannels } from "./enviar.ts";
import { leerPedido, type Sdk } from "./leer.ts";
import { cupoDeConexion, LIMITES_POR_DEFECTO, seSigue, type Cupo, type Limites, type Reglas } from "./reglas.ts";
import { seguir } from "../_shared/turnos.ts";

const RPC = Deno.env.get("UMBRAL_RPC") ?? "https://soroban-testnet.stellar.org";
const FRASE = Deno.env.get("UMBRAL_FRASE") ?? "Test SDF Network ; September 2015";
const PRUEBAS = FRASE.startsWith("Test");
const HORIZON = Deno.env.get("UMBRAL_HORIZON") ?? (PRUEBAS ? "https://horizon-testnet.stellar.org" : "https://horizon.stellar.org");
const CONTRATO = Deno.env.get("UMBRAL_CONTRATO") ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
const SELLOS = Deno.env.get("UMBRAL_SELLOS") ?? "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
const USDC = Deno.env.get("UMBRAL_USDC") ?? "CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA";
/** OpenZeppelin smart account v0.8.0 (docs/passkeys-model.md). */
const CODIGO_CUENTA = Deno.env.get("UMBRAL_CODIGO_CUENTA") ?? "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1";
const REGLAS: Reglas = {
  acciones: { [CONTRATO]: ["comentar", "comentar_con_monto", "retirar"], [SELLOS]: ["recibir"] },
  monedas: [USDC],
  codigosDeCuenta: [CODIGO_CUENTA],
};
const numero = (nombre: string, si_no: number) => {
  const n = Number(Deno.env.get(nombre) ?? si_no);
  return Number.isFinite(n) && n >= 0 ? n : si_no;
};
const D = LIMITES_POR_DEFECTO;
const LIMITES: Limites = {
  pausado: Deno.env.get("UMBRAL_PASSKEYS_PAUSA") === "si",
  porIpMinuto: numero("UMBRAL_PASSKEYS_IP_MINUTO", D.porIpMinuto),
  porCuentaMinuto: numero("UMBRAL_PASSKEYS_CUENTA_MINUTO", D.porCuentaMinuto),
  porCuentaDia: numero("UMBRAL_PASSKEYS_CUENTA_DIA", D.porCuentaDia),
  cuentasPorIpDia: numero("UMBRAL_PASSKEYS_CREAR_IP_DIA", D.cuentasPorIpDia),
  cuentasPorDia: numero("UMBRAL_PASSKEYS_CREAR_DIA", D.cuentasPorDia),
  porDia: numero("UMBRAL_PASSKEYS_DIA", D.porDia),
  gastoPorDia: numero("UMBRAL_PASSKEYS_GASTO_DIA", D.gastoPorDia),
  comisionMax: numero("UMBRAL_TOPE_COMISION", D.comisionMax),
};
const CANALES = Math.min(20, Math.max(1, Math.floor(numero("UMBRAL_PASSKEYS_CANALES", 5))));
// With this key, OpenZeppelin Relayer with the Channels plugin sends the action (relayer/README.md). CHANNELS_URL is the
// address of UMBRAL's own. Without the key, this function sends it from the pool below.
const CHANNELS_CLAVE = Deno.env.get("CHANNELS_API_KEY") ?? "";
const CHANNELS_URL = Deno.env.get("CHANNELS_URL") ?? (PRUEBAS ? "https://channels.openzeppelin.com/testnet" : "https://channels.openzeppelin.com");

const ORIGENES = Deno.env.get("UMBRAL_ORIGENES");
const ORIGEN_OK = /^(https:\/\/umbral[a-z0-9-]*\.vercel\.app|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const origenPermitido = (o: string) => (ORIGENES ? ORIGENES.split(",").includes(o) : ORIGEN_OK.test(o));
const CORS = {
  // The kit adds the last two to every request.
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info, x-client-name, x-client-version",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const responder = (estado: number, cuerpo: unknown, cors: Record<string, string>) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json", ...cors } });
const sha256 = async (t: string) => Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))).toString("hex");

const base = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
// No single question to the network may hang a request.
const red = new rpc.Server(RPC, { timeout: 10_000 });

/** UMBRAL's paying account: the same one that pays for people who sign with a wallet (patrocinar function). */
let pagadora: Keypair | null = null;
async function cuentaQuePaga(): Promise<Keypair> {
  if (pagadora) return pagadora;
  let { data, error } = await base.rpc("clave_patrocinio", { p_nueva: null });
  if (!error && !data) ({ data, error } = await base.rpc("clave_patrocinio", { p_nueva: Keypair.random().secret() }));
  if (error || !data) throw error ?? new Error("no key");
  const k = Keypair.fromSecret(data as string);
  await conSaldo(k.publicKey());
  pagadora = k;
  return k;
}

/** The pool accounts come out of the paying account's key: there is no other secret to keep.
 *  They never hold anything of value and they authorize nothing (reglas.ts, rule 2). */
const canales = new Map<number, Keypair>();
async function canal(i: number): Promise<Keypair> {
  let k = canales.get(i);
  if (!k) {
    k = Keypair.fromRawEd25519Seed(hash(Buffer.from(`${(await cuentaQuePaga()).secret()}:canal:${i}`)));
    await conSaldo(k.publicKey());
    canales.set(i, k);
  }
  return k;
}

/** On the test network new accounts are funded on their own. On the main network they have to exist already. */
async function conSaldo(cuenta: string): Promise<void> {
  try {
    await red.getAccount(cuenta);
  } catch {
    if (!PRUEBAS) throw new Error(`The account ${cuenta} does not exist on the network.`);
    const f = await fetch(`https://friendbot.stellar.org/?addr=${cuenta}`);
    if (!f.ok) throw new Error("Could not fund the account.");
  }
}

const operacion = (func: string, auth: string[]) =>
  Operation.invokeHostFunction({
    func: xdr.HostFunction.fromXDR(func, "base64"),
    auth: auth.map((a) => xdr.SorobanAuthorizationEntry.fromXDR(a, "base64")),
  });
async function armar(k: Keypair, func: string, auth: string[]) {
  return new TransactionBuilder(await red.getAccount(k.publicKey()), { fee: BASE_FEE, networkPassphrase: FRASE }).addOperation(operacion(func, auth)).setTimeout(60).build();
}

/** The last number a sending account used, with the ledger it was read from. */
async function numeroDe(k: Keypair) {
  const { entries, latestLedger } = await red.getLedgerEntries(xdr.LedgerKey.account(new xdr.LedgerKeyAccount({ accountId: k.xdrAccountId() })));
  // deno-lint-ignore no-explicit-any
  return { numero: BigInt((entries[0].val as any).account.seqNum), ledger: latestLedger };
}

/** Receiving a coin is the only action that collides with other people's: they are numbered one after another. */
function esMoneda(func: string, auth: string[]): boolean {
  const p = RED.leer(func, auth);
  return p.tipo === "llamar" && p.llamada.funcion === "recibir";
}

const RED: Red = {
  leer: (func, auth) => leerPedido({ xdr, Address, scValToNative } as unknown as Sdk, func, auth),

  async simular(func, auth) {
    const sim = await red.simulateTransaction(await armar(await canal(0), func, auth));
    if (rpc.Api.isSimulationError(sim)) return { ok: false, error: sim.error };
    if (!rpc.Api.isSimulationSuccess(sim) || rpc.Api.isSimulationRestore(sim)) return { ok: false, error: "La acción cambió desde que se preparó. Probá de nuevo." };
    return { ok: true, comision: Number(sim.minResourceFee), datos: sim };
  },

  async enviar(func, auth, simulacion, hasta) {
    if (CHANNELS_CLAVE) {
      const envio = await enviarPorChannels(CHANNELS_URL, CHANNELS_CLAVE, func, auth, { reintentar: esMoneda(func, auth) });
      // If our relayer is off, the visit goes on: the action goes out from the accounts below, and UMBRAL pays all the same.
      if (envio.ok || !envio.apagado) return envio;
    }
    const paga = await cuentaQuePaga();
    let salio: { k: Keypair; numero: bigint } | null = null;
    const envio = await enviarConPool(CANALES, async (i) => {
      const k = await canal(i);
      const tx = rpc.assembleTransaction(await armar(k, func, auth), simulacion as rpc.Api.SimulateTransactionSuccessResponse).build();
      tx.sign(k);
      salio = { k, numero: BigInt(tx.sequence) };
      const envuelta = TransactionBuilder.buildFeeBumpTransaction(paga, BASE_FEE, tx, FRASE);
      envuelta.sign(paga);
      const firmada = Buffer.from(envuelta.hash()).toString("hex");
      let r: rpc.Api.SendTransactionResponse;
      try {
        r = await red.sendTransaction(envuelta);
      } catch (e) {
        console.error("no answer", firmada, e);
        return { estado: "SIN_RESPUESTA", hash: firmada };
      }
      if (r.status === "ERROR") console.error("rejected", JSON.stringify(r.errorResult, (_k, v) => (typeof v === "bigint" ? String(v) : v)));
      return { estado: r.status, hash: firmada, error: r.errorResult };
    });
    // A paid stamp is answered as soon as it goes out: the phone writes its receipt down at once (reglas.ts, seSigue).
    if (!envio.ok || !salio || !seSigue(RED.leer(func, auth))) return envio;
    // A coin or a new account is followed here until the network answers. Two things can cross it, and after both it
    // is sent again (atender.ts): another action took the sending account's number, so this one can never get in; or
    // it is a coin and another coin took its number first, so the network rejected it.
    const { k, numero } = salio as { k: Keypair; numero: bigint };
    let vista: unknown = null;
    const plazo = Math.max(3000, Math.min(25_000, (hasta ?? Infinity) - Date.now()));
    const fin = await seguir({ transaccion: async () => (vista = await red.getTransaction(envio.hash)), cuenta: () => numeroDe(k) }, numero, plazo);
    const moneda = esMoneda(func, auth);
    const cobrado = cobradoEn(vista);
    if (fin === "FAILED" && moneda && cobrado === undefined) console.error("cost of a crossed coin not read", envio.hash);
    return desenlace(envio, fin, moneda, cobrado);
  },

  pausa: () => new Promise((listo) => setTimeout(listo, 300 + Math.random() * 3700)),

  async permitir(c: Cupo) {
    const args = c.funcion === "permitir_pedido" ? { p_clave: await sha256(c.clave), p_tope: c.tope, p_interno: null } : { p_clave: await sha256(c.clave), p_tope: c.tope };
    const { data, error } = await base.rpc(c.funcion, args);
    return error || data == null ? null : data === true;
  },

  async reservar(comision, tope) {
    // Plus the two base fees of the sponsored transaction.
    const { data, error } = await base.rpc("gastar_por_dia", { p_clave: "passkeys", p_monto: Math.ceil(comision) + 2 * Number(BASE_FEE), p_tope: tope });
    return error || data == null ? null : data === true;
  },

  async anotar(func, txHash, segura) {
    const c = datosDeCreacion({ xdr, Address } as unknown as SdkCuentas, func);
    if (!c) return;
    const id = hash(Buffer.from(xdr.HashIdPreimage.envelopeTypeContractId(new xdr.HashIdPreimageContractId({ networkId: hash(Buffer.from(FRASE)), contractIdPreimage: c.origen })).toXDR()));
    const { error } = await base.rpc("anotar_cuenta_celular", {
      p_sal: c.sal,
      p_contrato: StrKey.encodeContract(id),
      p_codigo: c.codigo,
      p_tx: txHash,
      p_segura: segura,
    });
    if (error) throw error;
  },
};

/** Where a transaction was included. After a week the RPC forgets it and Horizon still has it. */
async function ledgerDe(tx: string): Promise<number | null> {
  const r = await red.getTransaction(tx);
  if (r.status === rpc.Api.GetTransactionStatus.SUCCESS) return r.ledger;
  const h = await fetch(`${HORIZON}/transactions/${tx}`);
  if (h.status === 404) return null;
  if (!h.ok) throw new Error(`Horizon answered ${h.status}`);
  const t = await h.json();
  return t.successful ? t.ledger : null;
}

async function buscar(credencial: string) {
  const sal = Buffer.from(await crypto.subtle.digest("SHA-256", Buffer.from(credencial, "hex"))).toString("hex");
  const { data, error } = await base.rpc("buscar_cuenta_celular", { p_sal: sal });
  if (error) throw error;
  const cuenta = data as Cuenta | null;
  const ledger = cuenta ? await ledgerDe(cuenta.tx) : null;
  // The note is written as each account is created, so it is never behind the network. The margin is because the
  // browser and this server may read from two nodes a few ledgers apart, and the kit rejects an answer older than its own.
  const hasta = (await red.getLatestLedger()).sequence + 5;
  return respuestaDeCuenta(credencial, hasta, cuenta && ledger ? { ...cuenta, ledger } : null);
}

Deno.serve(async (req) => {
  const origen = req.headers.get("Origin");
  if (origen && !origenPermitido(origen)) return responder(403, { success: false, error: "Origen no permitido.", code: "UNAUTHORIZED" }, {});
  const cors: Record<string, string> = origen ? { ...CORS, "Access-Control-Allow-Origin": origen, Vary: "Origin" } : CORS;
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
  const credencial = req.method === "GET" ? credencialPedida(new URL(req.url).pathname) : null;
  if (credencial) {
    try {
      const hay = await RED.permitir(cupoDeConexion(`entrar:${ip}`, LIMITES));
      if (!hay) return responder(hay === false ? 429 : 503, { success: false, error: "Demasiados pedidos seguidos. Esperá un minuto.", code: "UNAVAILABLE" }, cors);
      return responder(200, await buscar(credencial), cors);
    } catch (e) {
      console.error(e);
      return responder(503, { success: false, error: "No pudimos buscar tu cuenta ahora.", code: "UNAVAILABLE" }, cors);
    }
  }
  // The kit also asks its indexer for details it can read from the network: "not here" is the answer it understands.
  if (req.method === "GET") return responder(404, { success: false, error: "No está acá.", code: "NOT_FOUND" }, cors);
  if (req.method !== "POST") return responder(405, { success: false, error: "Solo POST.", code: "INVALID_PARAMS" }, cors);
  try {
    const cuerpo = await req.json().catch(() => null);
    const r = await atender(cuerpo, ip, RED, REGLAS, LIMITES);
    return responder(r.estado, r.cuerpo, cors);
  } catch (e) {
    console.error(e);
    return responder(503, { success: false, error: "No se pudo pagar la comisión ahora.", code: "UNAVAILABLE" }, cors);
  }
});
