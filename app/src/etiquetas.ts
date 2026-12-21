// Which names are shown in the 3D constellation without overlapping.
// They are placed one by one, by priority: the one being looked at or chosen, then the work, then from front to back.
// A name is hidden if it collides with one already placed or if it touches another point's circle: under one
// in front it gets covered, and on top of one behind (especially the work's photo) it cannot be read.

export type Caja = { x: number; y: number; ancho: number; alto: number };
export type Circulo = { x: number; y: number; r: number };
export type Candidato = {
  id: string;
  /** Depth: higher means closer to the viewer. */
  z: number;
  /** Where the name would go. */
  caja: Caja;
  /** The point's circle, on screen. */
  circulo: Circulo;
  /** Goes first (the work, or the stamp being looked at or chosen). */
  prioridad: number;
};

const chocan = (a: Caja, b: Caja) => a.x < b.x + b.ancho && b.x < a.x + a.ancho && a.y < b.y + b.alto && b.y < a.y + a.alto;

/** The box touches the circle (measured from the box's point closest to the circle's center). */
function tapa(c: Circulo, k: Caja) {
  const px = Math.max(k.x, Math.min(c.x, k.x + k.ancho));
  const py = Math.max(k.y, Math.min(c.y, k.y + k.alto));
  return (px - c.x) ** 2 + (py - c.y) ** 2 < c.r * c.r;
}

export function etiquetasVisibles(candidatos: Candidato[]): Set<string> {
  const orden = [...candidatos].sort((a, b) => b.prioridad - a.prioridad || b.z - a.z);
  const puestas: Caja[] = [];
  const visibles = new Set<string>();
  for (const c of orden) {
    if (puestas.some((p) => chocan(p, c.caja))) continue;
    // The one being looked at or chosen is shown anyway: it is the one the person is looking for.
    if (c.prioridad < 2 && candidatos.some((o) => o.id !== c.id && tapa(o.circulo, c.caja))) continue;
    puestas.push(c.caja);
    visibles.add(c.id);
  }
  return visibles;
}

/** Approximate box of a name centered at `x`, with the baseline at `y`, in spaced capitals. */
export function cajaDeNombre(texto: string, x: number, y: number, tamano: number): Caja {
  const ancho = texto.length * tamano * 0.82 + tamano * 0.4;
  return { x: x - ancho / 2, y: y - tamano * 0.85, ancho, alto: tamano * 1.15 };
}
