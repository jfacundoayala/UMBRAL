// The signature a favorite asks for. Nothing specific to the server: the app tests it (app/src/pruebas/favoritos.test.ts).
// Each signature is good for ONE action on ONE stamp and for a few minutes: whoever copies it cannot use it
// for another stamp, for the opposite action, or later.

export type Accion = "guardar" | "quitar";

/** How long a signature is good for, in minutes. */
export const VALE_MINUTOS = 5;

/** The message the wallet signs. The app builds exactly this text (app/src/acciones.ts). */
export const mensajeDe = (accion: Accion, huella: string, cuenta: string, fecha: string) =>
  `UMBRAL: ${accion} favorito\n${huella}\n${cuenta}\n${fecha}`;

/** `true` if the signed timestamp is less than VALE_MINUTOS old (a clock up to one minute fast is tolerated). */
export function vigente(fecha: string, ahora: number = Date.now()): boolean {
  const edad = ahora - Date.parse(fecha);
  return edad > -60_000 && edad < VALE_MINUTOS * 60_000;
}

/** Stellar message signature (SEP-53): the SHA-256 of a fixed prefix plus the message is signed.
 *  `clave` is the 32 bytes of the account's public key. */
export async function firmaValida(clave: Uint8Array, mensaje: string, firma: string): Promise<boolean> {
  try {
    const datos = new TextEncoder().encode("Stellar Signed Message:\n" + mensaje);
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", datos));
    // The runtime's own atob: Buffer.from(..., "base64") decodes badly on the server.
    const f = /^[0-9a-f]{128}$/i.test(firma)
      ? Uint8Array.from(firma.match(/../g)!, (x) => parseInt(x, 16))
      : Uint8Array.from(atob(firma), (ch) => ch.charCodeAt(0));
    if (f.length !== 64) return false;
    // The runtime's own Ed25519: the one in the Stellar library does not work on the server.
    const k = await crypto.subtle.importKey("raw", new Uint8Array(clave), { name: "Ed25519" }, false, ["verify"]);
    return await crypto.subtle.verify({ name: "Ed25519" }, k, f, hash);
  } catch {
    return false;
  }
}
