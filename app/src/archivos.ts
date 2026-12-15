// Which photos and audio are accepted. No stellar-sdk: the Open screen uses it before loading the rest.

export const EXTENSION: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const PESO_MAX = 5 * 1024 * 1024;
/** When it is chosen, up to 20 MB is accepted: it is shrunk before upload (see achicar.ts) and what is uploaded stays under 5 MB. */
export const fotoValida = (f: File) => f.size <= 20 * 1024 * 1024 && f.type in EXTENSION;

export const EXTENSION_AUDIO: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
};
/** The browser sometimes adds the codec ("audio/webm;codecs=opus"): only the type is looked at. */
export const tipoAudio = (f: File) => f.type.split(";")[0];
export const audioValido = (f: File) => f.size <= 5 * 1024 * 1024 && tipoAudio(f) in EXTENSION_AUDIO;
