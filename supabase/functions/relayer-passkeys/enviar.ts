// Sends an action with one of the accounts in the pool ("channel accounts").
//
// Every Stellar transaction uses the next number of the account that sends it, so one account can only have one
// transaction in flight. At a museum door several people arrive at once: with a pool, each action goes out from
// a different account and none waits for another. Those accounts only lend their number; UMBRAL's account pays.
import type { Envio } from "./atender.ts";

const DUDA: Envio = { ok: false, error: "No pudimos confirmar si la acción salió. No la repitas: revisá en un minuto.", duda: true };

/** What the network answered to one attempt. `SIN_RESPUESTA`: it was sent and the connection dropped. */
export type Intento = { estado: string; hash: string; error?: unknown };

/** The account's number was already used, or another action is waiting with that same number (the network answers
 *  that the fee is not enough to take its place). Nothing was charged, and it can be sent again from another account. */
export function numeroUsado(error: unknown): boolean {
  try {
    return /bad_?seq|insufficient_?fee/i.test(JSON.stringify(error, (_k, v) => (typeof v === "bigint" ? v.toString() : v)) ?? "");
  } catch {
    return false;
  }
}

/** Tries from a random account in the pool and moves on to the next one only if it is certain the action did not go out. */
export async function enviarConPool(cuantas: number, intentar: (canal: number) => Promise<Intento>, azar: () => number = Math.random): Promise<Envio> {
  const primera = Math.floor(azar() * cuantas);
  for (let i = 0; i < cuantas; i++) {
    const r = await intentar((primera + i) % cuantas);
    if (r.estado === "PENDING" || r.estado === "DUPLICATE") return { ok: true, hash: r.hash };
    if (r.estado === "SIN_RESPUESTA") return { ...DUDA, hash: r.hash };
    if (r.estado === "TRY_AGAIN_LATER" || numeroUsado(r.error)) continue;
    return { ok: false, error: "La red rechazó la acción." };
  }
  // Every account is taken by someone else's action. Nothing went out and nothing was charged, so it can be tried again.
  return { ok: false, error: "La red está ocupada. Probá de nuevo en un momento.", ocupada: true, cruzada: true, cobrado: 0 };
}

/** What is answered about a coin or a new account once the network decided (`fin`, from turnos.ts).
 *  A lost one, or a coin whose number another coin took, did not happen and can be sent again. A new account the network
 *  rejected is not a creation: when the connection drops, the phone asks twice, the first one gets in and the second one
 *  fails because the account is already there. Its receipt must not be noted as the account's. */
export function desenlace(envio: { ok: true; hash: string }, fin: "SUCCESS" | "FAILED" | "perdida" | "duda", esMoneda: boolean, cobrado?: number): Envio {
  const no = { ok: false as const, error: "La red rechazó la acción." };
  if (fin === "perdida") return { ...no, cruzada: true, cobrado: 0 };
  if (fin === "FAILED") return esMoneda ? { ...no, cruzada: true, cobrado } : no;
  return { ...envio, confirmada: fin === "SUCCESS" };
}

/** What the network charged for a transaction it rejected, in stroops, read from what a node answers about it.
 *  `undefined` when it cannot be read: then it counts as a whole fee (atender.ts). */
export function cobradoEn(respuesta: unknown): number | undefined {
  try {
    const resultado = (respuesta as { status?: string; resultXdr?: { feeCharged?: unknown } } | null)?.resultXdr;
    const cobrado = (respuesta as { status?: string } | null)?.status === "FAILED" && resultado?.feeCharged != null ? Number(String(resultado.feeCharged)) : NaN;
    return Number.isFinite(cobrado) && cobrado >= 0 ? cobrado : undefined;
  } catch {
    return undefined;
  }
}

/** What OpenZeppelin Channels answers when it is certain that the action did not happen. After any other error it may
 *  still go out, so it is a doubt. Codes read from @openzeppelin/relayer-plugin-channels 0.21.1. */
const NO_PASO = /^(ACCOUNT_NOT_FOUND|API_KEY_REQUIRED|ASSEMBLY_FAILED|AUTH_EXPIRY_TOO_SHORT|CONFIG_\w+|FAILED_TO_GET_SEQUENCE|FEE_\w+|INVALID_\w+|NO_CHANNELS_CONFIGURED|ONCHAIN_FAILED|SIMULATION_\w+|TIMEBOUNDS_\w+|UNAUTHORIZED|UNSUPPORTED_NETWORK)$/;

/** What ngrok, the public address of our relayer, answers when the request never got to it: the relayer's computer is off
 *  (3200), the relayer is stopped (8012) or the address used up its month (725, 727). Nothing went out, so the action can
 *  be sent another way. https://ngrok.com/docs/errors */
const APAGADO = /^ERR_NGROK_(3200|8012|725|727)$/;

/** How long a request waits for its turn before telling the person to try again. */
const ESPERA_MAX = 60_000;
export type Opciones = { reintentar?: boolean; pedir?: typeof fetch; ahora?: () => number; dormir?: (ms: number) => Promise<void> };

/** OpenZeppelin Relayer with the Channels plugin ("Stellar Channels"). UMBRAL runs its own, so UMBRAL's account pays
 *  the fee. It simulates, picks a sending account, signs, pays and waits until the network confirms.
 *
 *  Coins are numbered one after another, so our relayer hands them out one at a time (LIMITED_CONTRACTS in
 *  relayer/compose.yaml). Whoever finds it taken gets POOL_CAPACITY, nothing went out, and the request waits its turn.
 *  `reintentar`: if even so two coins cross, the network rejects one. That one did not happen and its signature is
 *  still good, so it is sent again.
 *  `apagado` in the answer: our relayer is off and did not get the request (index.ts sends it from the pool). */
export async function enviarPorChannels(url: string, clave: string, func: string, auth: string[], o: Opciones = {}): Promise<Envio> {
  const { reintentar = false, pedir = fetch, ahora = Date.now, dormir = (ms) => new Promise((ok) => setTimeout(ok, ms)) } = o;
  // Our own relayer has the plugin's full address. The hosted service is a folder.
  const propio = url.includes("/plugins/");
  const destino = propio ? url : `${url.replace(/\/+$/, "")}/`;
  const hasta = ahora() + ESPERA_MAX;
  for (let rechazos = 0; ; ) {
    let r: Response;
    try {
      r = await pedir(destino, {
        method: "POST",
        // Our own counts what is spent per day under this name (FEE_LIMIT in relayer/compose.yaml).
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${clave}`, ...(propio ? { "x-api-key": "umbral-web" } : {}) },
        body: JSON.stringify({ params: { func, auth } }),
        signal: AbortSignal.timeout(45_000),
      });
    } catch (e) {
      console.error("no answer from Channels", e);
      return DUDA;
    }
    const aviso = r.headers.get("ngrok-error-code") ?? "";
    if (propio && APAGADO.test(aviso)) {
      console.error("our relayer is off", aviso);
      return { ok: false, error: "La red está ocupada. Probá de nuevo en un momento.", ocupada: true, apagado: true };
    }
    const d = (await r.json().catch(() => null)) as { success?: boolean; data?: { hash?: string; code?: string; details?: { hash?: string } } } | null;
    if (d?.success === true && /^[0-9a-f]{64}$/i.test(d.data?.hash ?? "")) return { ok: true, hash: d.data!.hash!, confirmada: true };
    const codigo = d?.success === false ? (d.data?.code ?? "") : "";
    const hayTiempo = ahora() < hasta;
    if (hayTiempo && (codigo === "POOL_CAPACITY" || (codigo === "ONCHAIN_FAILED" && reintentar && rechazos++ < 2))) {
      await dormir(300 + Math.random() * 700);
      continue;
    }
    console.error("Channels said no", r.status, codigo);
    if (codigo === "POOL_CAPACITY") return { ok: false, error: "La red está ocupada. Probá de nuevo en un momento.", ocupada: true };
    if (NO_PASO.test(codigo)) return { ok: false, error: "La red rechazó la acción." };
    // When the wait runs out, the plugin still says which transaction it sent. With it, a new account is written down and can be opened later.
    const hash = d?.data?.details?.hash ?? "";
    return /^[0-9a-f]{64}$/i.test(hash) ? { ...DUDA, hash } : DUDA;
  }
}
