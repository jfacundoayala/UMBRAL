// UMBRAL pays the network fee: the signed action goes to the `patrocinar` function
// (supabase/functions/patrocinar), which wraps it in a UMBRAL transaction and sends it.
// If the function is not available, the person sends the action as before and pays the fee.
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL } from "./config";

const CABECERAS = { apikey: SUPABASE_CLAVE_PUBLICA, Authorization: `Bearer ${SUPABASE_CLAVE_PUBLICA}` };

/** Turned off with VITE_PATROCINIO=no (for example, to test without the function). */
export const PATROCINIO = import.meta.env.VITE_PATROCINIO !== "no";

/** The answer was lost on the way or the server failed halfway: the action may have gone out. */
export class SinRespuesta extends Error {}

/** Sends the signed action so UMBRAL pays the fee.
 *  Returns the receipt, or `null` if UMBRAL cannot pay it now (the person sends it).
 *  If there is no way to know whether it went out, it throws SinRespuesta.
 *  If the network is going to reject the action, it throws the reason: sending it anyway would change nothing. */
export async function mandarPatrocinada(firmada: string, pedir: typeof fetch = fetch): Promise<string | null> {
  let r: Response;
  try {
    r = await pedir(`${SUPABASE_URL}/functions/v1/patrocinar`, {
      method: "POST",
      headers: { ...CABECERAS, "Content-Type": "application/json" },
      body: JSON.stringify({ xdr: firmada }),
    });
  } catch {
    throw new SinRespuesta("No pudimos conectarnos.");
  }
  const c = (await r.json().catch(() => ({}))) as { hash?: string; error?: string; status?: string };
  if (r.ok && c.hash && /^[0-9a-f]{64}$/.test(c.hash)) return c.hash;
  // Network busy: mandarConEspera recognizes this text and retries.
  if (c.status === "TRY_AGAIN_LATER") throw new Error(JSON.stringify({ status: "TRY_AGAIN_LATER" }));
  if (r.status === 422) throw new Error(c.error ?? "La red rechazó la acción.");
  if (r.status >= 500) throw new SinRespuesta("El servidor no respondió.");
  return null;
}
