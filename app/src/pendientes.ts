// Paid stamps that have not been published yet.
// If publishing fails after paying (the connection drops, the tab is closed),
// the id and the receipt stay saved in this browser and it is tried again
// every time UMBRAL is opened, without signing or paying again. The server still
// checks on the network that the payment exists before publishing.
import { publicar } from "./base";

const CLAVE = "umbral-pendientes";
/** The paid draft is kept for 7 days (see the cleanup in esquema.sql): after that there is nothing left to publish. */
const VIDA_MS = 7 * 24 * 3_600_000;

type Pendiente = { id: string; hash: string; desde: number };

function leer(): Pendiente[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function guardar(lista: Pendiente[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  } catch {
    /* no storage: only the retry of the moment remains */
  }
}

/** Records a paid stamp before trying to publish it. It is called as soon as the payment goes out to the network:
 *  if the tab closes during the wait, the stamp publishes itself when the person comes back. */
export function anotar(id: string, hash: string) {
  guardar([...leer().filter((p) => p.id !== id), { id, hash, desde: Date.now() }]);
}

/** Records a stamp that is already paid on the network even if there is no receipt here (for example, an earlier
 *  attempt paid it). If it was already recorded, it does not touch its receipt. */
export function anotarSiFalta(id: string) {
  if (!leer().some((p) => p.id === id)) anotar(id, "");
}

/** `true` if that stamp was already recorded (by an earlier attempt). */
export function estaAnotada(id: string): boolean {
  return leer().some((p) => p.id === id);
}

export function quitar(id: string) {
  guardar(leer().filter((p) => p.id !== id));
}

/** Retries publishing what is pending. Returns how many stamps were published. */
export async function reintentarPendientes(): Promise<number> {
  let publicadas = 0;
  for (const p of leer()) {
    if (Date.now() - p.desde > VIDA_MS) {
      quitar(p.id);
      continue;
    }
    try {
      try {
        await publicar(p.id, p.hash);
      } catch (e) {
// The saved receipt may be from a second attempt the network rejected (the first one did pay).
// Without a receipt, the server still checks on the contract that the stamp is paid.
        if (!p.hash || !(e instanceof Error) || !/comprobante/i.test(e.message)) throw e;
        await publicar(p.id);
      }
      quitar(p.id);
      publicadas++;
    } catch {
      /* it will be tried again next time */
    }
  }
  return publicadas;
}
