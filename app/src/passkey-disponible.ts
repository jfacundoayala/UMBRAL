// Whether the account opened with the phone's fingerprint or face can be offered. It is apart from passkey.ts
// because that file downloads the whole kit, and this is asked before knowing whether the person wants it.

/** Off until the server function that pays for these accounts is published. It is turned on with VITE_PASSKEYS=si. */
export const PASSKEYS_ACTIVAS = import.meta.env.VITE_PASSKEYS === "si";

/** It stays in the browser while there is a session: without it, the kit is not downloaded when the site opens. */
export const CLAVE_PASSKEY = "umbral-cuenta-celular";

/** This device can unlock with a fingerprint, a face or its code. Old browsers and the ones inside other apps may not. */
export async function puedeUsarPasskey(): Promise<boolean> {
  try {
    return typeof PublicKeyCredential !== "undefined" && (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
  } catch {
    return false;
  }
}

/** Why it cannot be offered, so the person is told what to do instead of not seeing the option: the phone has no screen
 *  lock (`bloqueo`, it can still be tried) or the browser does not know these keys (`navegador`). */
export async function estadoPasskey(): Promise<"lista" | "bloqueo" | "navegador"> {
  if (typeof PublicKeyCredential === "undefined") return "navegador";
  return (await puedeUsarPasskey()) ? "lista" : "bloqueo";
}

/** `true` for an account opened with the phone: it is a contract (C…), not a wallet account (G…). */
export const esDelCelular = (cuenta: string | null | undefined): boolean => !!cuenta?.startsWith("C");
