// The works the home page shows. Each one is looked up in the database by its id and, if that id is no longer there
// (the collection was seeded again), by its title, which does not change between seedings. The ids written here
// are updated by scripts/reemplazar-ids.mjs; the ones with no id resolve themselves by title.
// Everything else (photo, number of stamps and the stamp that is quoted) is read live from the database.
import { constelacion, obras, type Huella } from "./base";

export type ObraDePortada = {
  /** The work's id, if it is known. Without an id, it is looked up by title among The sky's works. */
  id?: string;
  /** What it is, in one or two words. It is not in the database: the work's description says it. */
  disciplina: string;
  /** The work's title as it is published. It is the stable key: it identifies the card. */
  titulo: string;
  /** A light photo served with the site, if there is one. If not, the work's photo is used. */
  imagen?: string;
};

/** Six different works from people's lives: a sculpture, the street, a family recipe, a dog, a letter and the rain. */
export const OBRAS_DE_PORTADA: ObraDePortada[] = [
  { id: "1f98566acab64e325a9c649e54ff45503651396b42230a2855cd76c6485de493", disciplina: "Escultura", titulo: "Entre raíces", imagen: "/portada/entre-raices.webp" },
  { id: "fff1ace5e8ddb5d557093fad8df5efafadc6c7c1020bcdad1441b89c16c2da3a", disciplina: "En la calle", titulo: "Vereda de lapacho" },
  { id: "ea9840f6b690f1aa6a63b87104e2f7aa03a4c6755a1f3d8fc8fca12e66421731", disciplina: "Receta de familia", titulo: "La sopa paraguaya de Mirta" },
  { id: "a5af7730e5d39e92e2ee2d10a284b8e9c50acf1183b4bf099988eb046c2cfd0a", disciplina: "Un perro", titulo: "Frida" },
  { id: "58d8663b04a42a0f6664142be8514461223c5666812868ad2432408b3996ba8d", disciplina: "Una carta", titulo: "Carta a quienes todavía no llegaron" },
  { id: "1abffc0842e173a77c6f9360a16be2f72e543a32ea609321e767077e79182c28", disciplina: "La lluvia", titulo: "Lluvia en el techo de chapa" },
];

/** The work used as the example in "Cómo funciona" (by its title). */
export const OBRA_DE_EJEMPLO = "La sopa paraguaya de Mirta";

export type EnVivo = { obra: Huella; huellas: Huella[] };

/** The home page does not name the city or the province: a stamp that names them is not quoted there. */
const NOMBRA_LUGAR = /resistencia|chaco|chaque/i;

/** The stamps that can be quoted on the home page: published, left on the work itself and without naming the place. */
export function citables(v: EnVivo): Huella[] {
  return v.huellas.filter((h) => h.estado === "publicada" && h.padre === v.obra.id && !!h.texto && !NOMBRA_LUGAR.test(h.texto));
}

const igual = (a?: string | null, b?: string | null) => (a ?? "").normalize("NFC").trim().toLowerCase() === (b ?? "").normalize("NFC").trim().toLowerCase();

/** The id each home-page work is looked up with: its own if it is in The sky, otherwise the work
 *  in The sky with the same title, and if not that either, the one that was written (it can still be opened by its link). */
export function idsDePortada(entradas: ObraDePortada[], cielo: (Pick<Huella, "id" | "titulo"> & { foto_ruta?: string | null; respuestas_publicadas?: number })[]): Map<string, string> {
  const ids = new Map<string, string>();
  const usada = (id: string) => [...ids.values()].includes(id);
  for (const o of entradas) {
    const id = cielo.find((h) => h.id === o.id)?.id ?? cielo.find((h) => igual(h.titulo, o.titulo))?.id ?? o.id;
    // The same work does not take two cards.
    if (id && !usada(id)) ids.set(o.titulo, id);
  }
// If one of the chosen ones is not published yet, its place is taken by another work from The sky
// (first the ones with a photo and more stamps). The strip always shows the same number, all different.
  const resto = cielo.filter((h) => h.titulo && !usada(h.id) && !ids.has(h.titulo));
  const conMasHuellas = (lista: typeof resto) => [...lista].sort((x, y) => (y.respuestas_publicadas ?? 0) - (x.respuestas_publicadas ?? 0));
  for (const h of [...conMasHuellas(resto.filter((x) => x.foto_ruta)), ...conMasHuellas(resto.filter((x) => !x.foto_ruta))]) {
    if (ids.size >= entradas.length) break;
    if (![...ids.keys()].some((t) => igual(t, h.titulo))) ids.set(h.titulo!, h.id);
  }
  return ids;
}

/** Reads each home-page work and its stamps from the database, by title. The one that fails or is no longer there is left out. */
export async function obrasDePortadaEnVivo(): Promise<Map<string, EnVivo>> {
  const cielo = await obras("nuevas").catch(() => []);
  const leidas = await Promise.all(
    [...idsDePortada(OBRAS_DE_PORTADA, cielo)].map(([titulo, id]) =>
      constelacion(id)
        .then((c) => (c.obra ? ([titulo, { obra: c.obra, huellas: c.huellas }] as const) : null))
        .catch(() => null),
    ),
  );
  return new Map(leidas.filter((x) => x !== null));
}
