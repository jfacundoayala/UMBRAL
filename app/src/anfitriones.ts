// Who hosts each sample UMBRAL ABIERTO, by its theme: the name goes on the edge of the seal and the tone in its accent.
// They are proposals thought for those places. None carries its logo. Each seal's material is in Moneda.tsx.
// Initial collection (Lucía's identity, 28 Nov): six places in Resistencia and the Biennial.
// The Instituto de Cultura has no seal: it is not a museum, it accompanies the museums. Its sample room moved to the Archivo Histórico.
export const ANFITRION: Record<string, { anfitrion: string; tono: string }> = {
  camara: { anfitrion: "MUSEO DE MEDIOS", tono: "#E2C48E" },
  pintura: { anfitrion: "MUBA", tono: "#D9939B" },
  historia: { anfitrion: "MUSEO ICHOALAY", tono: "#B9C48C" },
  archivo: { anfitrion: "ARCHIVO HISTÓRICO", tono: "#E6D9B8" },
  vasija: { anfitrion: "HOMBRE CHAQUEÑO", tono: "#F0B48E" },
  fosil: { anfitrion: "CIENCIAS NATURALES", tono: "#C3D8A6" },
  bienal: { anfitrion: "BIENAL", tono: "#3F5A4B" },
  // Outside the initial collection, in case an old seal with these themes is still around.
  cultura: { anfitrion: "RESISTENCIA", tono: "#8A6E45" },
  escultura: { anfitrion: "MUSEUM", tono: "#E3B18E" },
  grabado: { anfitrion: "GALERÍA", tono: "#C7C5D6" },
};
export const identidad = (tema = "") => ANFITRION[tema] ?? {};
