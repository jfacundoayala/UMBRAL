// El reparto que muestra la web. UMBRAL se queda con el 20% de cada huella. En una exposición de una
// institución, la institución recibe la parte que se acuerda con cada una (hasta 40%) y el artista el
// resto (nunca menos del 30%). Así lo hace el contrato de la red de pruebas (abrir_muestra,
// aceptar_muestra y cobrar_y_repartir).
export const REPARTO_EJEMPLO = { artista: 50, institucion: 30, umbral: 20 } as const;

/** Lo que cuesta dejar una huella, en dólares. */
export const PRECIO_HUELLA_USD = 2;

export type RepartoObra = { artista: number; institucion: number; umbral: number };

/** Una frase corta con el reparto, para mostrar antes de pagar. */
export function textoReparto(r: RepartoObra) {
  return r.institucion > 0
    ? `El ${r.artista}% va a quien hizo la obra, el ${r.institucion}% a la institución y el ${r.umbral}% a UMBRAL.`
    : `El ${r.artista}% va a quien hizo la obra y el ${r.umbral}% a UMBRAL.`;
}
