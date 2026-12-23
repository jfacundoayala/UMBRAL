// The in-person event: whoever goes shows a QR with their account and the room scans it when they arrive.

import { esDelCelular } from "./passkey-disponible";

/** G… for a wallet account, C… for one opened with the phone. The text around it must not start the match in the middle of a word. */
const CUENTA = /\b[GC][A-Z2-7]{55}/;

/** The account a scanned or pasted code carries, or null if it does not carry one.
 *  It accepts the account alone or inside a text (for example, "web+stellar:pay?destination=G…"). */
export function cuentaDeCodigo(texto: string): string | null {
  const m = texto.trim().toUpperCase().match(CUENTA);
  return m ? m[0] : null;
}

export const enlaceMiCodigo = (sala?: string) => `${location.origin}/codigo${sala ? `?sala=${sala}` : ""}`;

/** How long to wait before asking the network again whether the room registered someone, after `veces` times with no news.
 *  Every 4 seconds for the first two minutes, every 10 for the next ten, and then `null`: whoever is waiting asks again. */
export const pausaDeEspera = (veces: number): number | null => (veces <= 30 ? 4000 : veces <= 90 ? 10_000 : null);

/** What registrarLlegada on the network uses (in the app, the functions in umbral.ts). */
export type RedEncuentro = {
  haySellos: () => boolean;
  encuentro: (sala: string) => Promise<unknown>;
  selloEn: (sala: string, cuenta: string) => Promise<number | null>;
  invitacion: (sala: string, cuenta: string) => Promise<{ invitada: boolean }>;
  registrarLlegada: (sala: string, cuenta: string) => Promise<{ enlace: string | null }>;
  emitirSello: (sala: string, cuenta: string) => Promise<{ id: number; yaLoTenia: boolean }>;
};

/** `repetida`: they already had the seal, so they were not registered again.
 *  `laRecibe`: they receive the seal on their own phone, with their signature; the room does not sign again. */
export type Llegada = { cuenta: string; enlace: string | null; nft: number | null; yaLoTenia?: boolean; repetida?: boolean; laRecibe?: boolean };

/** The room registers whoever arrived and issues their event seal.
 *  If they already have this event's seal, they are not registered again: registering them again
 *  would gift them another work paid by the room's fund. `alRegistrar` reports as soon as they are registered. */
export async function registrarLlegada(r: RedEncuentro, sala: string, cuenta: string, alRegistrar?: (l: Llegada) => void): Promise<Llegada> {
  const conMoneda = r.haySellos() && !!(await r.encuentro(sala));
  if (conMoneda) {
    const tiene = await r.selloEn(sala, cuenta);
    if (tiene !== null) return { cuenta, enlace: null, nft: tiene, yaLoTenia: true, repetida: true };
  }
  // If they were already registered (and did not use the registration), they are not registered again: only their seal is missing.
  const ya = (await r.invitacion(sala, cuenta)).invitada;
  let enlace: string | null = null;
  if (!ya) {
    try {
      enlace = (await r.registrarLlegada(sala, cuenta)).enlace;
    } catch (e) {
      // Two phones at the same door can scan the same person at once: only one gets in, and for the other it is done too.
      if (!(await r.invitacion(sala, cuenta).catch(() => null))?.invitada) throw e;
    }
  }
  const registrada: Llegada = { cuenta, enlace, nft: null };
  alRegistrar?.(registrada);
  if (!conMoneda) return registrada;
  if (esDelCelular(cuenta)) return { ...registrada, laRecibe: true };
  // Second signature: this UMBRAL ABIERTO's unique seal, in the name of whoever arrived.
  const n = await r.emitirSello(sala, cuenta);
  return { cuenta, enlace, nft: n.id, yaLoTenia: n.yaLoTenia };
}
