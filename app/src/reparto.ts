// El reparto que muestra la web. En una exposición de una institución, UMBRAL se queda con el 30%, la
// institución con la parte que se acuerda con cada una y el artista con el resto (nunca menos del 30%).
// Fuera de una exposición, el 65% es del artista y el 35% de UMBRAL (desde el 5/12/2026; se lee en vivo). Así lo hace el contrato de la red
// de pruebas (abrir_muestra, aceptar_muestra y cobrar_y_repartir).
// El acuerdo de base con cada institución: 35% para ella, 35% para el artista y 30% para UMBRAL.
export const REPARTO_EJEMPLO = { artista: 35, institucion: 35, umbral: 30 } as const;

/** Lo que cuesta dejar una huella, en dólares. */
export const PRECIO_HUELLA_USD = 5;

/** Lo que cuesta exponer una obra, en dólares. */
export const PRECIO_EXPONER_USD = 10;

/** Cuántas huellas se muestran en el modelo de lo que deja un UMBRAL ABIERTO. */
export const MODELO_HUELLAS = [50, 100, 200, 500] as const;

export type RepartoObra = { artista: number; institucion: number; umbral: number };

/** Una frase corta con el reparto, para mostrar antes de pagar. */
export function textoReparto(r: RepartoObra) {
  return r.institucion > 0
    ? `El ${r.artista}% va a quien hizo la obra, el ${r.institucion}% a la institución y el ${r.umbral}% a UMBRAL.`
    : `El ${r.artista}% va a quien hizo la obra y el ${r.umbral}% a UMBRAL.`;
}
