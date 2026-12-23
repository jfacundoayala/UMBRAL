// What "Cuentas claras" shows of the changes announced in the contracts and of the rooms' funds.
// It only builds texts: the reads are in umbral.ts. No abbreviations on screen.

/** A change proposed in a contract, as returned by `propuesta` (umbral) and `propuesta_admin` /
 *  `propuesta_codigo` (sellos). `hasta` does not exist on the seal contract: there it expires 14 days after `desde`. */
export type CambioPendiente =
  | { contrato: "umbral" | "sellos"; tipo: "Admin" | "Tesoro"; valor: string; desde: number; hasta?: number }
  | { contrato: "umbral" | "sellos"; tipo: "Codigo"; valor: string; desde: number; hasta?: number }
  | { contrato: "umbral"; tipo: "ParteAutor"; valor: number; desde: number; hasta?: number };

const fecha = (s: number) =>
  new Date(s * 1000).toLocaleString("es-AR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Argentina/Buenos_Aires" });
const corta = (c: string) => (c.length > 12 ? `${c.slice(0, 4)}…${c.slice(-4)}` : c);

/** One sentence per change: what changes, in which contract, and from when it can be applied. */
export function textoCambio(c: CambioPendiente, ahora = Date.now() / 1000): string {
  const donde = c.contrato === "umbral" ? "del registro de huellas" : "del contrato de las monedas";
  const que =
    c.tipo === "Admin"
      ? `pasar la administración ${donde} a la cuenta ${corta(c.valor)}`
      : c.tipo === "Tesoro"
        ? `mandar la parte de UMBRAL a la cuenta ${corta(c.valor)}`
        : c.tipo === "Codigo"
          ? `actualizar el código ${donde} (versión ${corta(c.valor)})`
          : `que la parte del artista fuera de una exposición pase a ${c.valor}% para las obras que se expongan desde ese momento`;
  const cuando = c.desde <= ahora ? `Ya se puede aplicar, desde el ${fecha(c.desde)}` : `Se puede aplicar desde el ${fecha(c.desde)}`;
  const vence = c.hasta !== undefined ? ` y vence el ${fecha(c.hasta)}` : "";
  return `Propuesto: ${que}. ${cuando}${vence}.`;
}

/** The most a room's fund pays per stamp. 0 = the fund is paused or was never loaded. */
export function textoTope(tope: bigint, fondo: bigint, enPlata: (minimas: bigint) => string): string {
  if (tope <= 0n) return fondo > 0n ? `Hay ${enPlata(fondo)} en el fondo, en pausa: hoy no paga huellas.` : "Sin fondo para invitar.";
  return `Paga hasta ${enPlata(tope)} por huella. Quedan ${enPlata(fondo)}.`;
}

/** The last change applied to the contracts. It is updated with each release, next to its receipt. */
export const ULTIMO_CAMBIO = {
  fecha: "18 de diciembre de 2026",
  que: "una versión nueva del sistema, firmada por dos personas del equipo.",
  comprobante: "3536fc06833f6e1f832405182827216310399fd03074cf9a2f408b16e713ea2b",
};

/** How many people have to sign a change, as read from the account that administers the contracts. Empty if it could not be read. */
export const textoFirmas = (firmas: number | null) =>
  firmas === null ? "" : firmas > 1 ? `Ninguna persona puede cambiar nada de esto sola, hacen falta ${firmas} firmas del equipo.` : "Lo firma una persona del equipo.";
