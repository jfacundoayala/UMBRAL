// Lo que muestra "Cuentas claras" de los cambios anunciados en los contratos y de los fondos de las salas.
// Solo arma textos: las lecturas están en umbral.ts. Sin siglas en pantalla.

/** Un cambio propuesto en un contrato, como lo devuelven `propuesta` (umbral) y `propuesta_admin` /
 *  `propuesta_codigo` (sellos). `hasta` no existe en sellos: ahí vence 14 días después de `desde`. */
export type CambioPendiente =
  | { contrato: "umbral" | "sellos"; tipo: "Admin" | "Tesoro"; valor: string; desde: number; hasta?: number }
  | { contrato: "umbral" | "sellos"; tipo: "Codigo"; valor: string; desde: number; hasta?: number }
  | { contrato: "umbral"; tipo: "ParteAutor"; valor: number; desde: number; hasta?: number };

const fecha = (s: number) =>
  new Date(s * 1000).toLocaleString("es-AR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "America/Argentina/Buenos_Aires" });
const corta = (c: string) => (c.length > 12 ? `${c.slice(0, 4)}…${c.slice(-4)}` : c);

/** Una frase por cambio: qué cambia, en qué contrato y desde cuándo se puede aplicar. */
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
  const cuando = c.desde <= ahora ? "Ya se puede aplicar" : `Se puede aplicar desde el ${fecha(c.desde)}`;
  const vence = c.hasta !== undefined ? ` y vence el ${fecha(c.hasta)}` : "";
  return `Propuesto: ${que}. ${cuando}${vence}.`;
}

/** Cuánto paga como máximo el fondo de una sala por cada huella. 0 = el fondo está en pausa o nunca se cargó. */
export function textoTope(tope: bigint, fondo: bigint, enPlata: (minimas: bigint) => string): string {
  if (tope <= 0n) return fondo > 0n ? `Hay ${enPlata(fondo)} en el fondo, en pausa: hoy no paga huellas.` : "Sin fondo para invitar.";
  return `Paga hasta ${enPlata(tope)} por huella. Quedan ${enPlata(fondo)}.`;
}
