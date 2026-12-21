// What a museum sees and can do with its room's fund. Only texts and decisions: the reads and the
// signature are in umbral.ts.

export type FondoSala = { tope: bigint; fondo: bigint; precio: bigint };
/** `tope`: the cap that gets signed when the button is pressed. */
export type AccionFondo = { texto: string; tope: bigint };

/** How the fund is today and what the museum can sign. The contract pays a stamp only if its price does not
 *  exceed the cap; with a cap of 0 the fund is paused. */
export function estadoDelFondo({ tope, fondo, precio }: FondoSala, enPlata: (minimas: bigint) => string): { texto: string; acciones: AccionFondo[] } {
  const aceptar = (texto: string) => ({ texto, tope: precio });
  const pausar = { texto: "Pausar el fondo", tope: 0n };
  if (tope <= 0n) {
    return {
      texto: fondo > 0n
        ? `Hay ${enPlata(fondo)} en el fondo, en pausa: no paga huellas hasta que aceptes el precio de hoy.`
        : "El fondo no tiene saldo. Podés dejar aceptado desde ahora cuánto va a pagar por huella.",
      acciones: [aceptar(`Aceptar ${enPlata(precio)} por huella`)],
    };
  }
  if (tope < precio) {
    return {
      texto: `La huella pasó a ${enPlata(precio)} y vos aceptaste hasta ${enPlata(tope)}. El fondo tiene ${enPlata(fondo)} y no paga hasta que aceptes el precio nuevo.`,
      acciones: [aceptar(`Aceptar ${enPlata(precio)} por huella`), pausar],
    };
  }
  return {
    texto: `Paga hasta ${enPlata(tope)} por cada huella de quienes registrás. Quedan ${enPlata(fondo)}.`,
    acciones: [pausar],
  };
}
