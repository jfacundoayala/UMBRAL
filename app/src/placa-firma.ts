// A work's plaque is signed by the account that exhibited it (SEP-53 message signature, free, no transaction).
// What is signed carries the version, site, id and content code of the work: a plaque is valid only for
// that work on this site. The signature proves which account signed; it does not verify the artist's civil identity.
import { Buffer } from "buffer";

export type ObraFirmable = { id: string; digest: string; autor: string };

export const mensajePlaca = (o: ObraFirmable, sitio = location.host) =>
  `UMBRAL placa v1\nsitio: ${sitio}\nobra: ${o.id}\ncontenido: ${o.digest}`;

/** Short code of the work, to compare the plaque with the screen. */
export const codigoCorto = (idObra: string) => `${idObra.slice(0, 4)}-${idObra.slice(4, 8)}`.toUpperCase();

/** Wallets return the signature in hexadecimal or in base64: in the link it always goes in hexadecimal. */
export const firmaEnHex = (firma: string) => (/^[0-9a-f]{128}$/i.test(firma) ? firma.toLowerCase() : Buffer.from(firma, "base64").toString("hex"));

/** It is checked against the work the screen shows (read from the database), never against data from the QR. */
export async function placaFirmada(o: ObraFirmable, firmaHex: string, sitio = location.host): Promise<boolean> {
  try {
    if (!/^[0-9a-f]{128}$/.test(firmaHex)) return false;
    const datos = new TextEncoder().encode("Stellar Signed Message:\n" + mensajePlaca(o, sitio));
    const hash = Buffer.from(await crypto.subtle.digest("SHA-256", datos));
    // stellar-sdk is downloaded only here: the work page is drawn without waiting for it.
    const { Keypair } = await import("@stellar/stellar-sdk");
    return Keypair.fromPublicKey(o.autor).verify(hash, Buffer.from(firmaHex, "hex"));
  } catch {
    return false;
  }
}
