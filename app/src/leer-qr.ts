// Reads a QR from the camera. Android has a built-in reader (BarcodeDetector); iPhone does not, so there
// it uses jsQR, which is downloaded only when the camera is opened.

/** A frame of the video, or an image: the same thing the built-in reader accepts. */
export type Cuadro = HTMLVideoElement;
export type Lector = (video: Cuadro) => Promise<string | null>;

type Detector = { detect: (v: Cuadro) => Promise<{ rawValue: string }[]> };
type ClaseDetector = { new (o: { formats: string[] }): Detector; getSupportedFormats?: () => Promise<string[]> };

/** The longest side it looks at: enough for a QR on a phone screen, and fast on an old phone. */
export const LADO = 640;

export const hayCamara = () => !!navigator.mediaDevices?.getUserMedia;

export async function crearLector(): Promise<Lector> {
  const Clase = (globalThis as unknown as { BarcodeDetector?: ClaseDetector }).BarcodeDetector;
  // Some browsers have the reader but cannot read QR codes with it.
  const formatos = Clase ? await (Clase.getSupportedFormats?.() ?? Promise.resolve(["qr_code"])).catch(() => []) : [];
  if (Clase && formatos.includes("qr_code")) {
    const detector = new Clase({ formats: ["qr_code"] });
    return async (video) => (await detector.detect(video).catch(() => []))[0]?.rawValue || null;
  }
  const { default: jsQR } = await import("jsqr");
  const lienzo = document.createElement("canvas");
  const c = lienzo.getContext("2d", { willReadFrequently: true });
  return async (video) => {
    if (!c || !video.videoWidth) return null;
    const escala = Math.min(1, LADO / Math.max(video.videoWidth, video.videoHeight));
    lienzo.width = Math.round(video.videoWidth * escala);
    lienzo.height = Math.round(video.videoHeight * escala);
    c.drawImage(video, 0, 0, lienzo.width, lienzo.height);
    const { data, width, height } = c.getImageData(0, 0, lienzo.width, lienzo.height);
    return jsQR(data, width, height, { inversionAttempts: "dontInvert" })?.data || null;
  };
}
