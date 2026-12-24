// Which web pages may call the server from a browser. Nothing specific to the server: the app tests it
// (app/src/pruebas/origen.test.ts).
//
// Only UMBRAL's own address and a computer running it locally. A name that merely starts like UMBRAL's is not
// enough: anyone can register one of those. `lista`, if given, is the exact list (comma-separated) and replaces the rule.
// A preview address is turned away too: to try one, the list has to name UMBRAL's address and the preview.

const PROPIOS = /^(https:\/\/umbralmuseo\.vercel\.app|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;

export const origenValido = (origen: string, lista?: string | null): boolean =>
  lista
    ? lista
        .split(",")
        .map((o) => o.trim())
        .includes(origen)
    : PROPIOS.test(origen);
