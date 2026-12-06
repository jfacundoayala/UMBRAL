// UMBRAL paga la comisión de la red: la acción firmada va a la función `patrocinar`
// (supabase/functions/patrocinar), que la envuelve en una transacción de UMBRAL y la manda.
// Si la función no está disponible, la acción la manda la persona como antes y paga ella la comisión.
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL } from "./config";

const CABECERAS = { apikey: SUPABASE_CLAVE_PUBLICA, Authorization: `Bearer ${SUPABASE_CLAVE_PUBLICA}` };

/** Apagado con VITE_PATROCINIO=no (por ejemplo, para probar sin la función). */
export const PATROCINIO = import.meta.env.VITE_PATROCINIO !== "no";

/** Manda la acción firmada para que UMBRAL pague la comisión.
 *  Devuelve el comprobante, o `null` si UMBRAL no puede pagarla ahora (la manda la persona).
 *  Si la red va a rechazar la acción, lanza el motivo: mandarla igual no cambiaría nada. */
export async function mandarPatrocinada(firmada: string, pedir: typeof fetch = fetch): Promise<string | null> {
  let r: Response;
  try {
    r = await pedir(`${SUPABASE_URL}/functions/v1/patrocinar`, {
      method: "POST",
      headers: { ...CABECERAS, "Content-Type": "application/json" },
      body: JSON.stringify({ xdr: firmada }),
    });
  } catch {
    return null;
  }
  const c = (await r.json().catch(() => ({}))) as { hash?: string; error?: string; status?: string };
  if (r.ok && c.hash && /^[0-9a-f]{64}$/.test(c.hash)) return c.hash;
  // Red ocupada: mandarConEspera reconoce este texto y reintenta.
  if (c.status === "TRY_AGAIN_LATER") throw new Error(JSON.stringify({ status: "TRY_AGAIN_LATER" }));
  if (r.status === 422) throw new Error(c.error ?? "La red rechazó la acción.");
  return null;
}
