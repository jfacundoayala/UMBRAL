// Sends an action with one of the accounts in the pool ("channel accounts").
//
// Every Stellar transaction uses the next number of the account that sends it, so one account can only have one
// transaction in flight. At a museum door several people arrive at once: with a pool, each action goes out from
// a different account and none waits for another. Those accounts only lend their number; UMBRAL's account pays.
import type { Envio } from "./atender.ts";

const DUDA: Envio = { ok: false, error: "No pudimos confirmar si la acción salió. No la repitas: revisá en un minuto.", duda: true };

/** What the network answered to one attempt. `SIN_RESPUESTA`: it was sent and the connection dropped. */
export type Intento = { estado: string; hash: string; error?: unknown };

/** The account's number was already used: nothing was charged, and it can be sent again from another account. */
export function numeroUsado(error: unknown): boolean {
  try {
    return /bad_?seq/i.test(JSON.stringify(error, (_k, v) => (typeof v === "bigint" ? v.toString() : v)) ?? "");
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
    if (r.estado === "SIN_RESPUESTA") return DUDA;
    if (r.estado === "TRY_AGAIN_LATER" || numeroUsado(r.error)) continue;
    return { ok: false, error: "La red rechazó la acción." };
  }
  return { ok: false, error: "La red está ocupada. Probá de nuevo en un momento.", ocupada: true };
}

/** OpenZeppelin's hosted relayer ("Stellar Channels"): same request, but their pool sends it.
 *  Protocol read from @openzeppelin/relayer-plugin-channels 0.21.1. */
export async function enviarPorChannels(url: string, clave: string, func: string, auth: string[], pedir: typeof fetch = fetch): Promise<Envio> {
  let r: Response;
  try {
    r = await pedir(`${url.replace(/\/+$/, "")}/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${clave}` },
      body: JSON.stringify({ params: { func, auth } }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch {
    return DUDA;
  }
  const d = (await r.json().catch(() => null)) as { success?: boolean; data?: { hash?: string; code?: string } } | null;
  if (d?.success === true && /^[0-9a-f]{64}$/i.test(d.data?.hash ?? "")) return { ok: true, hash: d.data!.hash! };
  if (d?.success === false) return d.data?.code === "POOL_CAPACITY" ? { ok: false, error: "La red está ocupada. Probá de nuevo en un momento.", ocupada: true } : { ok: false, error: "La red rechazó la acción." };
  return DUDA;
}
