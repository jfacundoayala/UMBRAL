// Does the work exist in the world, enough to stick a QR plaque beside it?
// The database does not store the discipline, so it is decided from what the person who exhibited it says:
// if they name a technique or a material (carved, acrylic, loom, oxidized sheet…), it is physical.
// Works with audio are sound works: they are heard on the web and do not get a plaque.
import type { Huella } from "./base";

const TECNICAS = [
  "tallad[oa]s?",
  "escultura (?:en|de)",
  "mural",
  "acr[ií]lico",
  "[óo]leo",
  "sobre (?:tela|lienzo|madera|papel)",
  "telar",
  "tejid[oa]",
  "bordad[oa]",
  "puntadas?",
  "cester[ií]a",
  "entrelazad[oa]s?",
  "chapas? (?:oxidadas?|pintadas?)",
  "hierro|piedra|madera|algarrobo|bronce|cer[áa]mica|arcilla",
  "grabado en",
  "lin[óo]leo",
  "imprim[ií]",
  "impres[oa] a mano",
  "cianotipo",
  "papel sensible",
  "con tinta",
  "instalaci[óo]n",
  // Each technique is searched as a whole word; the edges count accented letters.
].map((t) => new RegExp(`(?<!\\p{L})(?:${t})(?!\\p{L})`, "u"));

export function esObraFisica(obra: Pick<Huella, "titulo" | "descripcion" | "audio_ruta">): boolean {
  if (obra.audio_ruta) return false;
  const texto = `${obra.titulo ?? ""} ${obra.descripcion ?? ""}`.toLowerCase();
  return TECNICAS.some((t) => t.test(texto));
}
