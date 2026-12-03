// El reparto que muestra la web. En una exposición de una institución, UMBRAL se queda con el 30%, la
// institución con la parte que se acuerda con cada una y el artista con el resto (nunca menos del 30%).
// Fuera de una exposición, el 80% es del artista y el 20% de UMBRAL. Así lo hace el contrato de la red
// de pruebas (abrir_muestra, aceptar_muestra y cobrar_y_repartir).
export const REPARTO_EJEMPLO = { artista: 50, institucion: 20, umbral: 30 } as const;

/** Lo que cuesta dejar una huella, en dólares. */
export const PRECIO_HUELLA_USD = 2;

export type RepartoObra = { artista: number; institucion: number; umbral: number };

/** Una frase corta con el reparto, para mostrar antes de pagar. */
export function textoReparto(r: RepartoObra) {
  return r.institucion > 0
    ? `El ${r.artista}% va a quien hizo la obra, el ${r.institucion}% a la institución y el ${r.umbral}% a UMBRAL.`
    : `El ${r.artista}% va a quien hizo la obra y el ${r.umbral}% a UMBRAL.`;
}
