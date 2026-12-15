// Who pays when a work is exhibited with `#/abrir?sala=…`. The contract decides; this only reflects it on screen
// so the person knows what they are going to sign. If this read is wrong, the contract wins: it never charges extra
// (the person signs a maximum price) and it never lets a room be named without a link.

/** nadie: in-person UMBRAL ABIERTO (the museum or an artist who signed the exhibition), exhibiting is free.
 *  fondo: the room registered the person's arrival and its fund pays for the work.
 *  persona: the person pays, as on the web (no room). */
export type QuienPaga = "nadie" | "fondo" | "persona";

export function quienPagaExponer(o: { gratis: boolean; invitada: boolean; fondo: bigint; precio: bigint | undefined }): QuienPaga {
  if (o.gratis) return "nadie";
  if (o.invitada && o.precio !== undefined && o.fondo >= o.precio) return "fondo";
  return "persona";
}

/** The room is sent to the contract only when the person does not pay: if they pay, the work is exhibited on the web, with no room. */
export const salaParaElContrato = (quien: QuienPaga, sala: string | undefined) => (quien === "persona" ? undefined : sala);
