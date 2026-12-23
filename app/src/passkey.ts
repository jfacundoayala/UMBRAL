// Account opened with the phone's fingerprint or face (passkey): no wallet, no recovery words and no balance.
//
// The account is a smart contract from OpenZeppelin, created with Smart Account Kit (docs/passkeys-model.md).
// The key never leaves the device. The web only asks the phone to sign, and the server function
// `relayer-passkeys` sends the action and pays the network fee.
import { IndexedDBStorage, SmartAccountKit, type SmartAccountConfig } from "smart-account-kit";
import { FIRMADA, RED, SUPABASE_URL } from "./config";
import { esperarCuenta } from "./cuenta-en-camino";
import { CLAVE_PASSKEY } from "./passkey-disponible";
import { PagoSinConfirmar } from "./sin-red";

/** Code of the OpenZeppelin smart account v0.8.0. The server only pays to create accounts with this code. */
export const CODIGO_CUENTA = "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1";
/** Contract that checks the signatures made by the phone, published by the kit on the test network. */
export const VERIFICADOR = "CC7EKIHQP3TN4CARQDND6CEOY2UXLWWC2X5GHTD5NLAT7BG5GPZIOM3F";

type Opciones = Pick<SmartAccountConfig, "storage" | "webAuthn" | "rpId" | "allowedOrigins" | "indexerUrl">;

export function nuevoKit(o: Opciones = {}): SmartAccountKit {
  return new SmartAccountKit({
    rpcUrl: RED.rpcUrl,
    networkPassphrase: RED.frase,
    accountWasmHash: CODIGO_CUENTA,
    webauthnVerifierAddress: VERIFICADOR,
    relayerUrl: `${SUPABASE_URL}/functions/v1/relayer-passkeys`,
    // Who comes back in from another device: the same server remembers which transaction created each account.
    indexerUrl: `${SUPABASE_URL}/functions/v1/relayer-passkeys`,
    rpName: "UMBRAL",
    storage: new IndexedDBStorage(),
    ...o,
  });
}

let kit: SmartAccountKit | null = null;
const elKit = () => (kit ??= nuevoKit());

const recordar = (cuenta: string) => {
  localStorage.setItem(CLAVE_PASSKEY, "si");
  return cuenta;
};

/** Opens a new account. If one was left half created (the connection dropped after the fingerprint),
 *  it finishes that one: the phone does not end up with two keys.
 *  `alTenerla` gives the address right after the fingerprint: it comes out of the key, so it is already the final one. */
export async function crearCuenta(k: SmartAccountKit = elKit(), alTenerla?: (cuenta: string) => void): Promise<string> {
  const aMedias = (await k.credentials.getAll()).filter((c) => c.deploymentStatus === "pending" || c.deploymentStatus === "failed").sort((a, b) => b.createdAt - a.createdAt)[0];
  if (aMedias) {
    alTenerla?.(aMedias.contractId);
    return terminar(k, aMedias);
  }
  let hecha: ConLlave | null = null;
  const dejarDeEscuchar = k.events.once("credentialCreated", ({ credential }) => {
    hecha = credential;
    alTenerla?.(credential.contractId);
  });
  try {
    // The key has to stay in the phone's list; otherwise, the person could not come back in later.
    const r = await k.createWallet("UMBRAL", "Mi cuenta", { autoSubmit: true, authenticatorSelection: { residentKey: "required" } });
    if (!r.submitResult?.success) throw r.submitResult?.error ?? new Error("sin respuesta");
    return recordar(r.contractId);
  } catch (e) {
    const x = enPalabrasPasskey(e);
    // The person is already in the middle of the visit: a dropped connection is retried once, without asking for the finger again.
    if (hecha && x instanceof SeCorto) {
      await new Promise((s) => setTimeout(s, 1000));
      return terminar(k, hecha);
    }
    throw x;
  } finally {
    dejarDeEscuchar();
  }
}

type ConLlave = { credentialId: string; contractId: string; createdAt: number };
/** The server may still be writing down which transaction created the account. */
const NOTA_EN_CAMINO = 120_000;
/** When this browser last sent a creation whose answer it did not get. */
const ULTIMO_ENVIO = "umbral-ultimo-envio";

/** Finishes creating the account of a key that the phone already has. */
async function terminar(k: SmartAccountKit, { credentialId, contractId, createdAt }: ConLlave): Promise<string> {
  let error: unknown;
  try {
    const r = await k.credentials.deploy(credentialId, { autoSubmit: true });
    if (!r.submitResult?.success) error = r.submitResult?.error ?? new Error("sin respuesta");
  } catch (e) {
    error = e;
  }
  // The network refuses to create an account that is already there. Any other failure may have been sent just now.
  const yaEstaba = /ExistingValue/.test(String((error as Error | undefined)?.message));
  if (error && !yaEstaba) localStorage.setItem(ULTIMO_ENVIO, String(Date.now()));
  // The kit does not keep the session when it finishes a pending account: it is opened here. If the network refused to
  // create it because it was already there (only the answer had been lost), it opens just the same.
  let alAbrir: unknown;
  const abierta = await k.connectWallet({ credentialId }).catch((e: unknown) => ((alAbrir = e), null));
  error ??= alAbrir;
  if (error && abierta?.contractId !== contractId) {
    // The account is on the network, but nobody wrote down which transaction created it. It is empty and cannot be opened,
    // so its key is let go and the next tap opens a new account. Without this, this browser could never get in again.
    const enviada = Math.max(createdAt, Number(localStorage.getItem(ULTIMO_ENVIO)) || 0);
    if (yaEstaba && Date.now() - enviada > NOTA_EN_CAMINO && /No immutable birth claim/.test(String((alAbrir as Error | undefined)?.message))) {
      await k.credentials.delete(credentialId).catch(() => undefined);
    }
    throw enPalabrasPasskey(error);
  }
  return recordar(contractId);
}

/** The server function sleeps when nobody uses it and takes about a second to start. It is woken up while the person
 *  chooses how to sign in, so that second does not come after the fingerprint. */
export const despertarServidor = () => void fetch(`${SUPABASE_URL}/functions/v1/relayer-passkeys`, { method: "OPTIONS" }).catch(() => undefined);

/** Signs in with an account that already exists: the phone shows the ones it has. */
export async function entrarConPasskey(k: SmartAccountKit = elKit()): Promise<string> {
  try {
    const r = await k.connectWallet({ prompt: true });
    if (!r) throw new Error("no account");
    return recordar(r.contractId);
  } catch (e) {
    throw enPalabrasPasskey(e);
  }
}

/** If there was an open session, it returns the account without asking for anything. */
export async function cuentaDePasskey(k: SmartAccountKit = elKit()): Promise<string | null> {
  const r = await k.connectWallet();
  if (!r) localStorage.removeItem(CLAVE_PASSKEY);
  return r?.contractId ?? null;
}

/** Closes the session on this device. The account and its key stay: the person can come back in. */
export async function salirDePasskey(k: SmartAccountKit = elKit()): Promise<void> {
  localStorage.removeItem(CLAVE_PASSKEY);
  await k.disconnect();
}

/** What the contract client returns: an action already simulated, whose authorizations can be signed. */
export type PorFirmar = { built?: { operations: readonly unknown[] }; simulation?: object };
type ConXdr = { toXDR: (formato: "base64") => string };

/** How long a signature is valid, about an hour: the same as the kit's own. */
const VIGENCIA = 720;
type Invocacion = { subInvocations: readonly Invocacion[] };
const cuantas = (i: Invocacion): number => 1 + i.subInvocations.reduce((n, x) => n + cuantas(x), 0);

/** Every UMBRAL account is born with one rule, number 0, that covers all its actions. Saying so, and taking the date from
 *  the simulation just made, saves the kit seven queries in a row before asking for the finger. The kit still reads that
 *  rule and checks the key in it, and the network checks the signature: an account with other rules takes the long way. */
async function firmarRapido(k: SmartAccountKit, tx: PorFirmar): Promise<PorFirmar> {
  const visto = (tx.simulation as { latestLedger?: number } | undefined)?.latestLedger;
  const firmar = (o?: Parameters<SmartAccountKit["sign"]>[1]) => k.sign(tx as Parameters<SmartAccountKit["sign"]>[0], o) as Promise<unknown> as Promise<PorFirmar>;
  if (!visto) return firmar();
  try {
    return await firmar({ expiration: visto + VIGENCIA, resolveContextRuleIds: async (e) => Array<number>(cuantas(e.rootInvocation)).fill(0) });
  } catch (e) {
    // It fails here before the phone asks for anything, so the person still gives the finger once.
    if (e instanceof Error && /No signer found|Failed to fetch context rule/.test(e.message)) return firmar();
    throw e;
  }
}

/** Asks the phone to sign an action and gives it to the server, which sends it and pays the network fee.
 *  It returns the receipt as soon as the action goes out; the caller waits for the network.
 *
 *  It does not use the kit's signAndSubmit because that one only gives the receipt at the end: if the tab
 *  closed during the wait, a stamp already paid would be left without publishing. */
export async function mandarConPasskey(tx: PorFirmar, cuenta: string, k: SmartAccountKit = elKit()): Promise<string> {
  await esperarCuenta();
  if (k.contractId !== cuenta) {
    const abierta = await k.connectWallet();
    if (abierta?.contractId !== cuenta) throw new Error("Tu sesión se cerró. Volvé a entrar con tu celular y probá de nuevo.");
  }
  let firmada: PorFirmar;
  try {
    firmada = await firmarRapido(k, tx);
  } catch (e) {
    const x = enPalabrasPasskey(e);
    if (x instanceof Cancelada) throw new Error("Cancelaste la confirmación. No se cobró nada.");
    console.error(e);
    throw new Error("Tu celular no pudo firmar. No se cobró nada. Probá de nuevo.");
  }
  const op = firmada.built?.operations[0] as { func: ConXdr; auth?: ConXdr[] };
  if (typeof window !== "undefined") window.dispatchEvent(new Event(FIRMADA));
  const r = await k.relayer!.send(op.func.toXDR("base64"), (op.auth ?? []).map((a) => a.toXDR("base64")));
  if (r.success && /^[0-9a-f]{64}$/.test(r.hash ?? "")) return r.hash!;
  // Only an answer with one of the server's own reasons is certain. With anything else (the connection dropped,
  // a gateway error) the action may have gone out, so it is not reported as a failure.
  if (r.success || !SEGURO_QUE_NO_SALIO.has(r.errorCode ?? "")) throw new PagoSinConfirmar("");
  if (r.errorCode === "SIMULATION_FAILED") throw new Error(r.error);
  throw new Error(r.error || "UMBRAL no pudo mandar la acción. No se cobró nada. Probá de nuevo en un momento.");
}

/** Reasons with which the server answers before sending, or after the network refused the action (atender.ts). */
const SEGURO_QUE_NO_SALIO = new Set(["INVALID_PARAMS", "INVALID_XDR", "UNAUTHORIZED", "FEE_LIMIT_EXCEEDED", "SIMULATION_FAILED", "POOL_CAPACITY", "PAUSED", "UNAVAILABLE", "ONCHAIN_FAILED"]);

/** The person closed the phone's window. It is not an error: nothing is shown. */
export class Cancelada extends Error {}

/** The connection dropped: whatever was sent may have arrived. */
class SeCorto extends Error {}

/** Every error, in words. The server's messages already come in words and are shown as they are. */
export function enPalabrasPasskey(e: unknown): Error {
  if (e instanceof Cancelada) return e;
  const textos: string[] = [];
  let nombre = "";
  for (let x: unknown = e; x && textos.length < 5; x = (x as { cause?: unknown }).cause) {
    textos.push(x instanceof Error ? x.message : typeof x === "string" ? x : "");
    nombre ||= /^(NotAllowedError|AbortError)$/.test((x as Error).name) ? (x as Error).name : "";
  }
  const t = textos.join(" ");
  if (nombre || /NotAllowedError|not allowed|ceremony was sent an abort/i.test(t)) return new Cancelada("cancelada");
  const delServidor = t.match(/(Demasiados pedidos seguidos|Desde esta conexión ya se crearon|Por hoy se terminó|Por ahora UMBRAL no está pagando|La red está ocupada|No pudimos confirmar)[^.]*\.( [^.]+\.)*/);
  if (delServidor) return new Error(delServidor[0]);
  // The lookup itself failed. Saying that there is no account would push the person to open a second one.
  if (/Indexer request (failed|timed out)/i.test(t)) return new SeCorto("No pudimos buscar tu cuenta ahora. Probá de nuevo en un momento.");
  if (/not found on-chain|no account|birth claim|indexer/i.test(t)) return new Error("No encontramos una cuenta de UMBRAL con esa llave. Si es tu primera vez, tocá «Crear mi cuenta».");
  // Safari says "Load failed" or "appears to be offline" when the connection drops.
  // "queue full": the network is busy and took nothing. It is the same for the person, and the same retry works.
  if (/timed out|TIMEOUT|fetch|network|load failed|offline|queue full|retry later/i.test(t)) return new SeCorto("Se cortó la conexión. Probá de nuevo: si tu cuenta quedó a medias, la terminamos sin empezar otra.");
  return new Error("No se pudo entrar ahora. Probá de nuevo en un momento.");
}
