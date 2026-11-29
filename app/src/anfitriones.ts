// Quién recibe cada UMBRAL ABIERTO de ejemplo, según su tema: el nombre va en el borde de la moneda y el tono en su acento.
// Son propuestas pensadas para esos lugares. Ninguna lleva su logo. El material de cada moneda está en Moneda.tsx.
// Colección inicial (identidad de Lucía, 28/11): seis lugares de Resistencia y la Bienal.
// El Instituto de Cultura no tiene moneda: no es un museo, acompaña a los museos. Su sala de ejemplo pasó al Archivo Histórico.
export const ANFITRION: Record<string, { anfitrion: string; tono: string }> = {
  camara: { anfitrion: "MUSEO DE MEDIOS", tono: "#E2C48E" },
  pintura: { anfitrion: "MUBA", tono: "#D9939B" },
  historia: { anfitrion: "MUSEO ICHOALAY", tono: "#B9C48C" },
  archivo: { anfitrion: "ARCHIVO HISTÓRICO", tono: "#E6D9B8" },
  vasija: { anfitrion: "HOMBRE CHAQUEÑO", tono: "#F0B48E" },
  fosil: { anfitrion: "CIENCIAS NATURALES", tono: "#C3D8A6" },
  bienal: { anfitrion: "BIENAL", tono: "#3F5A4B" },
  // Fuera de la colección inicial, por si queda alguna moneda vieja con estos temas.
  cultura: { anfitrion: "RESISTENCIA", tono: "#8A6E45" },
  escultura: { anfitrion: "MUSEUM", tono: "#E3B18E" },
  grabado: { anfitrion: "GALERÍA", tono: "#C7C5D6" },
};
export const identidad = (tema = "") => ANFITRION[tema] ?? {};
