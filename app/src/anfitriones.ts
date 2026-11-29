// Quién recibe cada encuentro de ejemplo, según su tema: el nombre va en el borde de la moneda y el tono en su acento.
// Son propuestas pensadas para esos lugares. Ninguna lleva su logo.
export const ANFITRION: Record<string, { anfitrion: string; tono: string }> = {
  escultura: { anfitrion: "MUSEUM", tono: "#CE8B6B" },
  camara: { anfitrion: "MUSEO DE MEDIOS", tono: "#70A1C2" },
  fosil: { anfitrion: "CIENCIAS NATURALES", tono: "#8BA64C" },
  pintura: { anfitrion: "MUBA", tono: "#CF8496" },
  bienal: { anfitrion: "BIENAL", tono: "#55A8A2" },
  vasija: { anfitrion: "HOMBRE CHAQUEÑO", tono: "#C98D52" },
  grabado: { anfitrion: "GALERÍA", tono: "#9797C7" },
};
export const identidad = (tema = "") => ANFITRION[tema] ?? {};
