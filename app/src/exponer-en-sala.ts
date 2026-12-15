// Quién paga cuando una obra se expone con `#/abrir?sala=…`. Lo decide el contrato; esto solo lo refleja en pantalla
// para que la persona sepa qué va a firmar. Si esta lectura se equivoca, el contrato manda: nunca cobra de más
// (la persona firma un precio máximo) y nunca deja nombrar una sala sin vínculo.

/** nadie: UMBRAL ABIERTO presencial (el museo o un artista que firmó la muestra), exponer es gratis.
 *  fondo: la sala registró la llegada de la persona y su fondo paga la obra.
 *  persona: paga la persona, como en la web (sin sala). */
export type QuienPaga = "nadie" | "fondo" | "persona";

export function quienPagaExponer(o: { gratis: boolean; invitada: boolean; fondo: bigint; precio: bigint | undefined }): QuienPaga {
  if (o.gratis) return "nadie";
  if (o.invitada && o.precio !== undefined && o.fondo >= o.precio) return "fondo";
  return "persona";
}

/** La sala solo viaja al contrato cuando no paga la persona: si paga ella, la obra se expone en la web, sin sala. */
export const salaParaElContrato = (quien: QuienPaga, sala: string | undefined) => (quien === "persona" ? undefined : sala);
