// Who pays when a work is exhibited with `#/abrir?sala=…`. The contract decides; this only reflects it on screen
// so the person knows what they are going to sign. If this read is wrong, the contract wins: it never charges extra
// (the person signs a maximum price) and it never lets a room be named without a link.

/** nadie: in-person UMBRAL ABIERTO (the museum or an artist who signed the exhibition), exhibiting is free.
 *  persona: the person pays, as on the web (no room). A room's fund never pays for a work, only for stamps on its works. */
export type QuienPaga = "nadie" | "persona";

export const quienPagaExponer = (gratis: boolean): QuienPaga => (gratis ? "nadie" : "persona");

/** The room is sent to the contract only when the person does not pay: if they pay, the work is exhibited on the web, with no room. */
export const salaParaElContrato = (quien: QuienPaga, sala: string | undefined) => (quien === "persona" ? undefined : sala);
