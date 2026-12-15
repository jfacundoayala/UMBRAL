// Shrinks a work's photo in the browser BEFORE computing its code.
// The file it returns is the one that is hashed and the one that is uploaded: the same bytes.

/** Maximum long side of the photo that is stored. */
export const LADO_MAX = 1600;
/** Under this size (and under LADO_MAX) the photo stays as it came. */
export const PESO_CHICO = 300 * 1024;
const CALIDAD = 0.82;

/** A photo is left as it is if it is already light and does not exceed LADO_MAX. */
export const necesitaAchicar = (peso: number, ancho: number, alto: number) =>
  peso >= PESO_CHICO || Math.max(ancho, alto) > LADO_MAX;

/** New size, without distorting and without enlarging. */
export function medidaNueva(ancho: number, alto: number, max = LADO_MAX) {
  const escala = Math.min(1, max / Math.max(ancho, alto));
  return { ancho: Math.max(1, Math.round(ancho * escala)), alto: Math.max(1, Math.round(alto * escala)) };
}

export type Herramientas = {
  /** Reads the image and returns its size and a way to draw it at another size. */
  leer: (f: File) => Promise<{ ancho: number; alto: number; dibujar: (ancho: number, alto: number, tipo: string, calidad: number) => Promise<Blob | null>; cerrar: () => void }>;
};

const nombreCon = (nombre: string, ext: string) => (nombre.replace(/\.[^.]*$/, "") || "foto") + "." + ext;

/** Returns the photo ready to hash and upload. If it does not need shrinking, or something fails, it returns the original. */
export async function achicarFoto(foto: File, h: Herramientas = navegador): Promise<File> {
  let img: Awaited<ReturnType<Herramientas["leer"]>> | null = null;
  try {
    img = await h.leer(foto);
    if (!necesitaAchicar(foto.size, img.ancho, img.alto)) return foto;
    const m = medidaNueva(img.ancho, img.alto);
    // WebP first; some browsers cannot write it and return PNG: then JPG is used.
    let blob = await img.dibujar(m.ancho, m.alto, "image/webp", CALIDAD);
    if (!blob || blob.type !== "image/webp") blob = await img.dibujar(m.ancho, m.alto, "image/jpeg", CALIDAD);
    if (!blob || (blob.type !== "image/webp" && blob.type !== "image/jpeg")) return foto;
    // If the photo was already a good size and the new one weighs more, nothing is gained.
    if (blob.size >= foto.size && Math.max(img.ancho, img.alto) <= LADO_MAX) return foto;
    return new File([blob], nombreCon(foto.name, blob.type === "image/webp" ? "webp" : "jpg"), { type: blob.type, lastModified: foto.lastModified });
  } catch {
    return foto;
  } finally {
    img?.cerrar();
  }
}

const navegador: Herramientas = {
  async leer(f) {
    // "from-image" respects the orientation the phone stores in the photo.
    const bmp = await createImageBitmap(f, { imageOrientation: "from-image" });
    return {
      ancho: bmp.width,
      alto: bmp.height,
      cerrar: () => bmp.close(),
      dibujar: (ancho, alto, tipo, calidad) => {
        const lienzo = document.createElement("canvas");
        lienzo.width = ancho;
        lienzo.height = alto;
        const ctx = lienzo.getContext("2d");
        if (!ctx) return Promise.resolve(null);
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bmp, 0, 0, ancho, alto);
        return new Promise((r) => lienzo.toBlob(r, tipo, calidad));
      },
    };
  },
};
