// The split the site shows. In an institution's exhibition, UMBRAL keeps 30%, the
// institution keeps the share agreed with each one and the artist keeps the rest (never less than 30%).
// Outside an exhibition, 65% is the artist's and 35% is UMBRAL's (since 5 Dec 2026; read live). That is what the test
// network's contract does (abrir_muestra, aceptar_muestra and cobrar_y_repartir).
// The base agreement with each institution: 35% for it, 35% for the artist and 30% for UMBRAL.
export const REPARTO_EJEMPLO = { artista: 35, institucion: 35, umbral: 30 } as const;

/** What it costs to leave a stamp, in dollars. */
export const PRECIO_HUELLA_USD = 5;

/** What it costs to exhibit a work, in dollars. */
export const PRECIO_EXPONER_USD = 10;

/** How many stamps are shown in the model of what a UMBRAL ABIERTO leaves. */
export const MODELO_HUELLAS = [50, 100, 200, 500] as const;

export type RepartoObra = { artista: number; institucion: number; umbral: number };

/** A short sentence with the split, to show before paying. */
export function textoReparto(r: RepartoObra) {
  return r.institucion > 0
    ? `El ${r.artista}% va a quien hizo la obra, el ${r.institucion}% a la institución y el ${r.umbral}% a UMBRAL.`
    : `El ${r.artista}% va a quien hizo la obra y el ${r.umbral}% a UMBRAL.`;
}
