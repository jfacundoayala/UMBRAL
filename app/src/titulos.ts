// El título, la dirección principal y si los buscadores la guardan, para cada pantalla.
// Con direcciones comunes, cada pantalla es una página para Google: necesita su propio título.
import type { Ruta } from "./comun";
import { ABIERTOS } from "./VitrinaAbierto";

const SITIO = "https://umbralmuseo.vercel.app";
const MARCA = "UMBRAL";

const TITULOS: Partial<Record<Ruta["pantalla"], string>> = {
  cielo: "Las obras",
  "que-es": "Qué es UMBRAL",
  encuentros: "Quiénes fueron y qué dejaron",
  instituciones: "Para museos, galerías y encuentros artísticos",
  cuentas: "Las cuentas, a la vista",
  terminos: "Términos",
  privacidad: "Privacidad",
  opinion: "Tu opinión",
  entrar: "Mi UMBRAL",
  obra: "Una obra",
  sello: "Una moneda Estuve ahí",
  coleccion: "Una colección de monedas",
  abrir: "Exponer una obra",
  cobrar: "Mis cobros",
  placa: "Placa de la obra",
  perdida: "No encontramos esa dirección",
};

/** Pantallas de uso en la sala o de una sola persona: no van a los buscadores. */
const PRIVADAS: Ruta["pantalla"][] = ["abrir", "cobrar", "codigo", "puerta", "placa", "entrar", "opinion", "perdida"];

export function aplicarTitulo(ruta: Ruta) {
  let titulo = TITULOS[ruta.pantalla];
  if (ruta.pantalla === "exposiciones") titulo = ABIERTOS.find((a) => a.tema === ruta.ver)?.titulo ?? "Exposiciones de 2026";
  document.title = titulo ? `${titulo} · ${MARCA}` : `${MARCA} — Más allá de lo tangible`;

  let canonica = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonica) {
    canonica = document.createElement("link");
    canonica.rel = "canonical";
    document.head.appendChild(canonica);
  }
  const ver = ruta.pantalla === "exposiciones" && ruta.ver ? `?ver=${ruta.ver}` : "";
  canonica.href = `${SITIO}${ruta.pantalla === "portada" ? "/" : location.pathname}${ver}`;

  let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (PRIVADAS.includes(ruta.pantalla)) {
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = "noindex";
  } else robots?.remove();
}
