// El título, la descripción, la dirección principal y si los buscadores la guardan, para cada pantalla.
// Con direcciones comunes, cada pantalla es una página para Google: necesita su propio título.
// scripts/paginas.mjs usa PAGINAS al compilar: arma un HTML por página con estos datos,
// así los buscadores y las redes los ven aunque no corran JavaScript.
import type { Ruta } from "./comun";
import { ABIERTOS } from "./VitrinaAbierto";

export const SITIO = "https://umbralmuseo.vercel.app";
const MARCA = "UMBRAL";
export const TITULO_PORTADA = `${MARCA} — Más allá de lo tangible`;

const TITULOS: Partial<Record<Ruta["pantalla"], string>> = {
  cielo: "Las obras",
  "que-es": "Qué es UMBRAL",
  encuentros: "Quiénes fueron y qué dejaron",
  exposiciones: "Exposiciones",
  instituciones: "Para museos, galerías y encuentros artísticos",
  cuentas: "Las cuentas, a la vista",
  terminos: "Términos",
  privacidad: "Privacidad",
  opinion: "Tu opinión",
  entrar: "Mi UMBRAL",
  obra: "Una obra",
  sello: "Una moneda Estuve ahí",
  coleccion: "Una colección de monedas",
  abrir: "Subí lo tuyo",
  recorrido: "Recorrido en 2 minutos",
  cobrar: "Cobrar",
  codigo: "Mi código",
  placa: "La placa de una obra",
  puerta: "Registrar a quien llega",
};

const DESCRIPCION_PORTADA =
  "Andá al museo y dejá tu huella en el arte. Exposiciones presenciales que arman museos, galerías y la Bienal en Resistencia, con entrada gratis y una moneda que prueba que estuviste.";

/** Lo que muestran Google y las redes debajo del título. */
const DESCRIPCIONES: Partial<Record<Ruta["pantalla"], string>> = {
  portada: DESCRIPCION_PORTADA,
  cielo: "Las obras que artistas dejaron en UMBRAL. Mirá cada una y, si te mueve, dejale tu huella. Una parte va directo a quien la hizo.",
  "que-es": "Qué es UMBRAL. Exposiciones presenciales con entrada gratis, una moneda que prueba que estuviste y huellas que le pagan al artista.",
  encuentros: "Exposiciones de ejemplo de UMBRAL ABIERTO. Cuánta gente fue, qué obras se vieron y las monedas Estuve ahí que se llevaron.",
  exposiciones: "Así se ve una exposición con UMBRAL en museos de Resistencia y en la Bienal, cada una con su moneda y sus obras.",
  instituciones: "Para museos, galerías y encuentros artísticos. Abrí una exposición con UMBRAL, llevá más gente a la sala y sostené a tus artistas.",
  cuentas: "Las cuentas de UMBRAL a la vista. Cuánto se pagó, cuánto cobró cada artista y a dónde va cada parte.",
  terminos: "Los términos de uso de UMBRAL.",
  privacidad: "Qué datos guarda UMBRAL y para qué.",
  recorrido: "UMBRAL en 2 minutos: del museo que abre su exposición al artista que cobra, con el comprobante público de cada paso.",
};

/** Las páginas públicas con dirección fija (las del sitemap). De cada una sale un HTML propio al compilar. */
export const PAGINAS: { camino: string; pantalla: Ruta["pantalla"] }[] = [
  { camino: "/", pantalla: "portada" },
  { camino: "/exposiciones", pantalla: "exposiciones" },
  { camino: "/instituciones", pantalla: "instituciones" },
  { camino: "/que-es", pantalla: "que-es" },
  { camino: "/obras", pantalla: "cielo" },
  { camino: "/umbral-abierto", pantalla: "encuentros" },
  { camino: "/cuentas", pantalla: "cuentas" },
  { camino: "/recorrido", pantalla: "recorrido" },
  { camino: "/terminos", pantalla: "terminos" },
  { camino: "/privacidad", pantalla: "privacidad" },
];

/** Pantallas de uso en la sala o de una sola persona: no van a los buscadores. */
export const PRIVADAS: Ruta["pantalla"][] = ["abrir", "cobrar", "codigo", "puerta", "placa", "entrar", "opinion"];

/** El título completo de una pantalla, con la marca. */
export function tituloDe(ruta: Ruta): string {
  let titulo = TITULOS[ruta.pantalla];
  if (ruta.pantalla === "exposiciones" && ruta.ver) titulo = ABIERTOS.find((a) => a.tema === ruta.ver)?.titulo ?? titulo;
  return titulo ? `${titulo} · ${MARCA}` : TITULO_PORTADA;
}

export function descripcionDe(ruta: Ruta): string {
  return DESCRIPCIONES[ruta.pantalla] ?? DESCRIPCION_PORTADA;
}

function etiqueta<T extends HTMLElement>(selector: string, crear: () => T): T {
  let e = document.querySelector<T>(selector);
  if (!e) {
    e = crear();
    document.head.appendChild(e);
  }
  return e;
}

function meta(atributo: "name" | "property", nombre: string, valor: string) {
  etiqueta(`meta[${atributo}="${nombre}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute(atributo, nombre);
    return m;
  }).content = valor;
}

export function aplicarTitulo(ruta: Ruta) {
  const titulo = tituloDe(ruta);
  document.title = titulo;

  const ver = ruta.pantalla === "exposiciones" && ruta.ver ? `?ver=${ruta.ver}` : "";
  const canonica = `${SITIO}${ruta.pantalla === "portada" ? "/" : location.pathname}${ver}`;
  etiqueta('link[rel="canonical"]', () => {
    const l = document.createElement("link");
    l.rel = "canonical";
    return l;
  }).href = canonica;

  meta("name", "description", descripcionDe(ruta));
  meta("property", "og:title", titulo);
  meta("property", "og:url", canonica);

  // Una dirección que no es ninguna pantalla cae en la portada: esa no se guarda.
  const desconocida = ruta.pantalla === "portada" && location.pathname !== "/";
  if (PRIVADAS.includes(ruta.pantalla) || desconocida) meta("name", "robots", "noindex");
  else document.querySelector('meta[name="robots"]')?.remove();
}
