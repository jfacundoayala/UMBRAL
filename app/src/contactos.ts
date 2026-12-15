// The request of an institution that wants to open its exhibition with UMBRAL.
// It is saved in the `contactos` table, which the browser can only fill, not read. Facundo reviews it.

/** UMBRAL's email so an institution can write directly. Empty until it exists: that way it is not shown. */
export const CORREO_UMBRAL = "";

export type Tipo = "museo" | "galeria" | "encuentro" | "otro";

export const TIPOS: [Tipo, string][] = [
  ["museo", "Museo"],
  ["galeria", "Galería de arte"],
  ["encuentro", "Encuentro artístico"],
  ["otro", "Otro"],
];

export const LARGO_CORTO = 80;
export const LARGO_CONTACTO = 120;
export const LARGO_MENSAJE = 500;

export type Contacto = {
  lugar: string;
  tipo: Tipo;
  ciudad: string;
  contacto: string;
  cuando: string | null;
  mensaje: string | null;
};

export type Respuestas = { lugar: string; tipo: Tipo | null; ciudad: string; contacto: string; cuando: string; mensaje: string };

const limpio = (t: string) => t.trim().replace(/\s+/g, " ");

/** An email or a phone with at least 8 digits. */
export function contactoValido(t: string): boolean {
  const s = limpio(t);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)) return true;
  return /^[+\d\s().-]+$/.test(s) && (s.match(/\d/g)?.length ?? 0) >= 8;
}

/** What goes to the database, or a message if something is missing. */
export function armarContacto(r: Respuestas): Contacto | string {
  const lugar = limpio(r.lugar);
  const ciudad = limpio(r.ciudad);
  const contacto = limpio(r.contacto);
  const cuando = limpio(r.cuando) || null;
  const mensaje = limpio(r.mensaje) || null;
  if (!lugar) return "Contanos el nombre del lugar.";
  if (!r.tipo) return "Elegí qué tipo de lugar es.";
  if (!ciudad) return "Contanos en qué ciudad está.";
  if (!contacto) return "Dejanos un correo o un teléfono para responderte.";
  if (!contactoValido(contacto)) return "Revisá el correo o el teléfono. El teléfono va con código de área.";
  if (lugar.length > LARGO_CORTO || ciudad.length > LARGO_CORTO || (cuando?.length ?? 0) > LARGO_CORTO) return `El lugar, la ciudad y la fecha pueden tener hasta ${LARGO_CORTO} letras.`;
  if (contacto.length > LARGO_CONTACTO) return `El contacto puede tener hasta ${LARGO_CONTACTO} letras.`;
  if ((mensaje?.length ?? 0) > LARGO_MENSAJE) return `El mensaje puede tener hasta ${LARGO_MENSAJE} letras.`;
  return { lugar, tipo: r.tipo, ciudad, contacto, cuando, mensaje };
}
