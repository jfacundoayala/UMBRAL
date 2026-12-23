// The full steps of each action that involves a payment: draft → signature and payment → publish.
import { Buffer } from "buffer";
import { despertarPublicar, guardarBorrador, publicar, subirArchivo, type Huella } from "./base";
import { firmar, firmarMensaje } from "./billetera";
import { FIRMADA } from "./config";
import { codigoDe, codigoDeArchivo, continuar, dejarHuella, idDe, PagoSinConfirmar, RechazadaPorLaRed, type AlEnviar, type Comprobante, type Documento } from "./umbral";
import { anotar, anotarSiFalta, estaAnotada, quitar } from "./pendientes";
import { enlaceTx } from "./comun";
import { esDelCelular } from "./passkey-disponible";
import { achicarFoto } from "./achicar";
import { EXTENSION, EXTENSION_AUDIO, PESO_MAX, tipoAudio } from "./archivos";
export { audioValido, fotoValida, tipoAudio } from "./archivos";

const YA_PAGADA = "Ya dejaste esta huella.";

export type Avance = (texto: string) => void;

/** Pays and publishes. The receipt is recorded as soon as the payment goes out to the network, before knowing how it ended:
 *  if something fails afterwards (the connection drops, the tab is closed), the stamp publishes itself
 *  the next time UMBRAL is opened, without paying again. */
export async function pagarYPublicar<T extends Comprobante>(id: string, pagar: (alEnviar: AlEnviar) => Promise<T>, avance: Avance): Promise<T> {
  let recibo: T;
  // If an earlier attempt was recorded, it may be paid: that note is not erased by a rejection of this one.
  const yaAnotada = estaAnotada(id);
  let salio = false;
  // The phone has signed and the server is sending: from here on it may be paid, even if the tab closes before the receipt arrives.
  const alFirmar = () => {
    anotarSiFalta(id);
    avance("Dejando tu huella… No cierres esta pantalla.");
  };
  if (typeof window !== "undefined") window.addEventListener(FIRMADA, alFirmar);
  try {
    recibo = await pagar((hash) => {
      salio = true;
      anotar(id, hash);
    });
  } catch (e) {
    if (e instanceof PagoSinConfirmar) anotar(id, e.hash);
    // It was not charged, because the network rejected it or it never went out. The note this attempt left is removed.
    if (!yaAnotada && (e instanceof RechazadaPorLaRed || (!salio && !(e instanceof PagoSinConfirmar)))) quitar(id);
// "Ya dejaste esta huella": it was paid in an earlier attempt that never got published.
// The contract already has it, so it is published without paying again.
    if (e instanceof Error && e.message === YA_PAGADA) {
      avance("Esta huella ya estaba pagada. Publicando…");
      // It is recorded first: if publishing fails now, it retries itself the next time UMBRAL is opened.
      anotarSiFalta(id);
      const hash = await publicar(id);
      quitar(id);
      return { hash: hash ?? "", enlace: hash ? enlaceTx(hash) : "" } as T;
    }
    throw e;
  } finally {
    if (typeof window !== "undefined") window.removeEventListener(FIRMADA, alFirmar);
  }
  anotar(id, recibo.hash);
  avance("Pago hecho. Publicando…");
  try {
    await publicar(id, recibo.hash);
  } catch {
    throw new Error(
      `El pago quedó hecho y no se cobra de nuevo. Falta publicar: lo volvemos a intentar solo cada vez que abras UMBRAL. Comprobante: ${recibo.enlace}`,
    );
  }
  quitar(id);
  return recibo;
}

async function idYCodigo(cuenta: string, doc: Documento) {
  const digest = await codigoDe(doc);
  const id = await idDe(cuenta, digest);
  return { id: id.toString("hex"), digest: digest.toString("hex") };
}

/** Continue a stamp: text only. Returns the receipt and the new stamp's id. */
/** `monto`: what the person chose to leave (equal to or above the price). Without `monto`, the exact price is paid. */
export async function continuarHuella(cuenta: string, obra: Huella, padre: string, doc: Documento, precio: bigint, moneda: string, avance: Avance, monto?: bigint) {
  const { id, digest } = await idYCodigo(cuenta, doc);
  avance("Guardando tu texto…");
  despertarPublicar();
  // The stamp inherits the work's room (if the work arrived invited by a room, the database requires it).
  await guardarBorrador({ id, digest, autor: cuenta, artista: obra.artista, moneda, padre, sala: obra.sala ?? null }, doc);
  avance(esDelCelular(cuenta) ? "Confirmá con tu dedo o tu cara…" : "Firmá en tu billetera…");
  const recibo = await pagarYPublicar(id, (alEnviar) => continuar(cuenta, firmar, padre, doc, precio, moneda, alEnviar, monto), avance);
  return { ...recibo, id };
}


/** Open a new work, with a photo and audio if there are any. With `sala`, the work is opened by that room's invitation. */
export async function abrirObra(
  cuenta: string,
  doc: Documento,
  archivos: { foto: File | null; audio: File | null },
  precio: bigint,
  moneda: string,
  avance: Avance,
  sala?: string,
) {
  const { audio } = archivos;
  // The photo is shrunk before its code is computed: what is hashed is exactly what is uploaded.
  if (archivos.foto) avance("Preparando la foto…");
  const foto = archivos.foto ? await achicarFoto(archivos.foto) : null;
  if (foto && foto.size > PESO_MAX) throw new Error("La foto pesa demasiado y no pudimos achicarla. Probá con otra de hasta 5 MB.");
  // Each file's code goes into the document: that way they cannot be changed without it showing.
  const completo: Documento = {
    ...doc,
    ...(foto ? { foto: await codigoDeArchivo(foto) } : {}),
    ...(audio ? { audio: await codigoDeArchivo(audio) } : {}),
  };
  const { id, digest } = await idYCodigo(cuenta, completo);
  const foto_ruta = foto ? `${id}/foto.${EXTENSION[foto.type]}` : null;
  const audio_ruta = audio ? `${id}/audio.${EXTENSION_AUDIO[tipoAudio(audio)]}` : null;
  avance("Guardando tu obra…");
  await guardarBorrador({ id, digest, autor: cuenta, artista: cuenta, moneda, padre: null, sala: sala ?? null, foto_ruta, audio_ruta }, completo);
  if (foto && foto_ruta) {
    avance("Subiendo la foto…");
    await subirArchivo("obras", foto_ruta, foto);
  }
  if (audio && audio_ruta) {
    avance("Subiendo el audio…");
    await subirArchivo("audios", audio_ruta, audio);
  }
  avance("Firmá en tu billetera…");
  const recibo = await pagarYPublicar(id, (alEnviar) => dejarHuella(cuenta, firmar, completo, precio, moneda, sala, alEnviar), avance);
  return { ...recibo, id };
}


/** The message the wallet signs for a favorite. The server builds exactly this text
 *  (supabase/functions/favoritos/firma.ts): if it changes here, it has to change there. */
export const mensajeFavorito = (accion: "guardar" | "quitar", huella: string, cuenta: string, fecha: string) =>
  `UMBRAL: ${accion} favorito\n${huella}\n${cuenta}\n${fecha}`;

/** Signature to save or remove ONE favorite. It is valid only for that action on that stamp and for a few minutes:
 *  it is not stored, it is requested every time. */
export async function firmaDeFavoritos(cuenta: string, accion: "guardar" | "quitar", huella: string): Promise<{ fecha: string; firma: string }> {
  const fecha = new Date().toISOString();
  const firmada = await firmarMensaje(mensajeFavorito(accion, huella, cuenta, fecha), cuenta);
  // Some wallets return hexadecimal, others base64: the server accepts both.
  const firma = /^[0-9a-f]{128}$/i.test(firmada) ? firmada : Buffer.from(firmada, "base64").toString("base64");
  return { fecha, firma };
}
