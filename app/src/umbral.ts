// Bridge between the screens and the UMBRAL contract.
// Each action: it builds the request, simulates it, asks the wallet to sign, sends it and returns the receipt.
import { Buffer } from "buffer";
import { Address, Keypair, Networks, rpc, scValToNative, TransactionBuilder, xdr } from "@stellar/stellar-sdk";
import { AssembledTransaction } from "@stellar/stellar-sdk/contract";
import { Client } from "./contrato/cliente";
import { Client as ClienteSellos } from "./contrato/sellos";
import { CONTRATO_ID, MONEDA_ID, RED, SELLOS_ID, UNIDAD, SALDO_CAMBIO } from "./config";
import { nuevaSal, otraCuenta, otraRed, PagoSinConfirmar, RechazadaPorLaRed } from "./sin-red";
import { mandarPatrocinada, PATROCINIO, SinRespuesta } from "./patrocinio";
import { funcionParaMonto } from "./monto-huella";
import type { CambioPendiente } from "./avisos-red";
import { esDelCelular } from "./passkey-disponible";
export { nuevaSal, PagoSinConfirmar, RechazadaPorLaRed };

/** Function that signs a request with the person's wallet. `cuenta` is the account that has to sign. */
export type Firmar = (xdr: string, cuenta?: string) => Promise<{ signedTxXdr: string }>;

/** `false` if the request came back signed, but by another account (the wallet changed accounts after sign-in).
 *  If it carries no signatures or they cannot be read, it does not decide: the network does. */
export function firmadaPor(xdrFirmado: string, cuenta: string, frase: string = RED.frase): boolean {
  let tx: ReturnType<typeof TransactionBuilder.fromXDR>;
  try {
    tx = TransactionBuilder.fromXDR(xdrFirmado, frase);
  } catch {
    return true;
  }
  if (tx.signatures.length === 0) return true;
  const clave = Keypair.fromPublicKey(cuenta);
  const hash = tx.hash();
  return tx.signatures.some((s) => {
    try {
      return clave.verify(hash, Buffer.from(s.signature.value));
    } catch {
      return false;
    }
  });
}

/** Asks for the signature for that account and checks that it signed, before sending anything to the network. */
export const firmarComo =
  (cuenta: string, firmar: Firmar) =>
  async (xdr: string) => {
    const firmado = await firmar(xdr, cuenta);
    if (!firmadaPor(firmado.signedTxXdr, cuenta)) {
      // The right account signed, but for another network: the wallet did not say which network it was on.
      const otras = [Networks.PUBLIC, Networks.TESTNET].filter((f) => f !== RED.frase);
      if (otras.some((f) => firmadaPor(firmado.signedTxXdr, cuenta, f))) throw otraRed();
      throw otraCuenta(cuenta);
    }
    return firmado;
  };

export type Comprobante = { hash: string; enlace: string };

/** What is stored off the network. Its code (SHA-256) is the only thing that goes to the contract.
 *  A work carries a title, a description and, if wanted, a photo, audio or a link. A reply carries only text. */
/** What the person exhibiting a work declares about their rights. Only on works; on replies it is empty. */
export type Derechos = "autoria" | "dominio_publico" | "autorizacion";

export type Documento = {
  texto: string;
  nombre: string;
  titulo?: string;
  descripcion?: string;
  /** Code (SHA-256, in hexadecimal) of the photo file. That way the photo cannot be changed either without it showing. */
  foto?: string;
  /** Code (SHA-256, in hexadecimal) of the audio file. */
  audio?: string;
  enlace?: string;
  derechos?: Derechos;
  creado: string; // ISO date
  /** Random text. Without this, someone could guess a short text by trying until they hit the code.
   *  When the content is deleted from the database, the code left on the network can no longer be linked to anything. */
  sal: string;
};


/** Code of a file (photo or audio): SHA-256 of its bytes, in hexadecimal. */
export async function codigoDeArchivo(archivo: Blob): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", await archivo.arrayBuffer());
  return Buffer.from(d).toString("hex");
}

/** The document as it is signed: always the same keys, in alphabetical order.
 *  The server repeats this same calculation before publishing. If it changes here, it has to change there. */
export function documentoOrdenado(doc: Documento): string {
  // normalize("NFC"): the same text written on another device gives the same code.
  const t = (x?: string) => (x ?? "").normalize("NFC");
  return JSON.stringify({
    audio: doc.audio ?? "",
    creado: doc.creado,
    derechos: doc.derechos ?? "",
    descripcion: t(doc.descripcion),
    enlace: doc.enlace ?? "",
    foto: doc.foto ?? "",
    nombre: t(doc.nombre),
    sal: doc.sal,
    texto: t(doc.texto),
    titulo: t(doc.titulo),
  });
}

/** Content code: SHA-256 of the ordered document. */
export async function codigoDe(doc: Documento): Promise<Buffer> {
  const bytes = new TextEncoder().encode(documentoOrdenado(doc));
  return Buffer.from(await crypto.subtle.digest("SHA-256", bytes));
}

/** Who signs, for the contract client. An account opened with the phone cannot send a transaction, so it is not
 *  named as the sender: it signs only its authorization (passkey.ts) and UMBRAL sends. */
const quienFirma = (cuenta?: string, firmar?: Firmar) =>
  !cuenta || esDelCelular(cuenta) ? {} : { publicKey: cuenta, signTransaction: firmar ? firmarComo(cuenta, firmar) : undefined };

/** `visitante`: the actions an account opened with the phone can do. They are the same ones the server
 *  pays for (supabase/functions/relayer-passkeys): leave a stamp, remove it and receive a seal. */
function cliente(cuenta?: string, firmar?: Firmar, visitante = false) {
  if (firmar && esDelCelular(cuenta) && !visitante) throw new Error("Esto por ahora se hace con una billetera de Stellar. Entrá con la tuya y probá de nuevo.");
  return new Client({
    contractId: CONTRATO_ID,
    rpcUrl: RED.rpcUrl,
    networkPassphrase: RED.frase,
    ...quienFirma(cuenta, firmar),
  });
}

const comprobante = (hash: string): Comprobante => ({ hash, enlace: `${RED.explorador}/tx/${hash}` });

/** Identifier of a stamp, the same one the contract computes (`id_de`):
 *  SHA-256 of the author's account (in XDR) followed by the content code.
 *  It is computed here so it is known before paying, with no extra query to the network. */
export async function idDe(cuenta: string, digest: Buffer): Promise<Buffer> {
  const autor = new Address(cuenta).toScVal().toXDR();
  const datos = new Uint8Array(autor.length + digest.length);
  datos.set(autor, 0);
  datos.set(digest, autor.length);
  return Buffer.from(await crypto.subtle.digest("SHA-256", datos));
}

/** The contract's errors, in words. The number is the contract's. */
const ERRORES: Record<number, string> = {
  1: "Ya dejaste esta huella.",
  2: "Esa huella no existe.",
  3: "Esa huella o su obra fue retirada.",
  4: "Esa huella no admite más huellas encima.",
  5: "Esa moneda no está aceptada.",
  6: "El monto tiene que ser mayor que cero.",
  7: "No tenés nada para cobrar.",
  8: "Solo quien dejó la huella puede retirarla.",
  11: "El monto es demasiado grande.",
  12: "Esa sala no existe.",
  15: "Esa exposición no es válida o ya cerró.",
  16: "El fondo de la sala no alcanza.",
  20: "Para exponer en esa sala, el museo te tiene que sumar a su exposición. Podés dejar tu obra sin nombrar la sala.",
  14: "El precio cambió mientras decidías. Volvé a intentar para ver el precio nuevo.",
  22: "Esta conversación llegó a su largo máximo. Seguí desde la obra o desde una huella anterior.",
};

/** The wallet sometimes rejects with a {code, message} object instead of an Error. */
const textoDe = (e: unknown) => (e instanceof Error ? e.message : String((e as { message?: string } | null)?.message ?? e));

export function enPalabras(e: unknown): Error {
  const texto = textoDe(e);
  const m = texto.match(/Error\(Contract, #(\d+)\)/);
  if (m && ERRORES[Number(m[1])]) return new Error(ERRORES[Number(m[1])]);
  if (/^Tu billetera está en otra (cuenta|red)/.test(texto)) return e as Error;
  if (/tx_?bad_?auth/i.test(texto)) return new Error("Tu billetera firmó con otra cuenta. Cambiá a la cuenta con la que entraste y probá de nuevo.");
  if (/trustline|TrustlineMissing|#13\b/i.test(texto)) return new Error("Tu cuenta todavía no tiene USDC, el dólar digital. Elegí pagar con saldo de prueba arriba y volvé a intentar.");
  if (/balance is not sufficient|insufficient|underfunded|#10\b/i.test(texto)) return new Error('No te alcanza el saldo. Si tu cuenta es nueva, tocá "Cargar saldo gratis" arriba.');
  if (/account not found|does not exist|\b404\b/i.test(texto)) return new Error('Tu cuenta todavía no está activa. Tocá "Cargar saldo gratis" arriba y volvé a intentar.');
  if (/declin|reject|cancel|denied|closed|dismiss/i.test(texto)) return new Error("Cancelaste la confirmación. No se cobró nada.");
  if (/failed to fetch|networkerror|timeout|timed out|ECONN|load failed/i.test(texto)) return new Error("No pudimos conectarnos. Revisá tu conexión y probá de nuevo en un minuto.");
  if (/Error\(|HostError|simulat|xdr|wasm|invoke/i.test(texto) || texto.length > 160) {
    console.error(e);
    return new Error("No se pudo completar la acción. Probá de nuevo. Si vuelve a pasar, avisanos.");
  }
  return e instanceof Error ? e : new Error(texto);
}

type Enviado = {
  sendTransactionResponse?: { hash: string };
  getTransactionResponse?: { status: string; returnValue?: xdr.ScVal };
};

/** Signs and sends. It returns a receipt only if the network accepted the action. */
type Vigia = { onSubmitted?: (r?: { hash?: string }) => void };

/** `alEnviar` receives the receipt as soon as the action goes out to the network, before knowing how it ended:
 *  the caller stores it there, so it is not lost if the tab closes during the wait. */
export type AlEnviar = (hash: string) => void;

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** The network answered "try again later": it did not take the action, so the same signed one can be resent. */
export const redOcupada = (e: unknown) => /"status":\s*"TRY_AGAIN_LATER"/.test(e instanceof Error ? e.message : String(e));

/** Sends and, if the network is busy, resends the same already-signed action (it is not signed again)
 *  with a growing wait: 2, 4 and 8 seconds. */
export async function mandarConEspera<T>(mandar: () => Promise<T>, yaSalio: () => boolean, pausa: (ms: number) => Promise<unknown> = esperar): Promise<T> {
  for (let intento = 0; ; intento++) {
    try {
      return await mandar();
    } catch (e) {
      if (yaSalio() || !redOcupada(e) || intento >= 3) throw e;
      await pausa(2000 * 2 ** intento);
    }
  }
}

/** What armar returns: a simulated action that can be signed and sent (AssembledTransaction). */
type Armada = {
  signAndSend: (o?: { watcher?: Vigia }) => Promise<Enviado>;
  sign?: () => Promise<void>;
  signed?: { toXDR: () => string; hash?: () => Uint8Array };
  simulation?: rpc.Api.SimulateTransactionResponse;
};

type EsperarRed = (hash: string, intentos?: number) => Promise<{ status: string }>;
const preguntarALaRed: EsperarRed = (h, attempts = 30) => new rpc.Server(RED.rpcUrl).pollTransaction(h, { attempts });

/** Signs (once) and asks UMBRAL to pay the fee. If UMBRAL sent it, it waits for the network.
 *  `null` if UMBRAL could not: then the person sends it and pays the fee.
 *  If UMBRAL's answer was lost, the action may already be on its way, so the network is asked before sending it again.
 *  `alDudar`: the network does not have it yet, but it may still arrive (mandarConBilletera). */
export async function mandarConPatrocinio(
  tx: Armada,
  alSalir: (hash: string) => void,
  mandar: (firmada: string) => Promise<string | null> = mandarPatrocinada,
  esperarRed: EsperarRed = preguntarALaRed,
  alDudar?: () => void,
): Promise<Enviado | null> {
  if (!PATROCINIO || !tx.sign) return null;
  if (!tx.signed) await tx.sign();
  if (!tx.signed) return null;
  let hash: string | null;
  try {
    hash = await mandar(tx.signed.toXDR());
  } catch (e) {
    if (!(e instanceof SinRespuesta) || !tx.signed.hash) throw e;
    // The network also finds a sponsored action by the hash the person signed.
    const propio = Buffer.from(tx.signed.hash()).toString("hex");
    const r = await esperarRed(propio, 8).catch((sinRed) => {
      alSalir(propio); // the network does not answer either: it stays as unconfirmed, not as failed
      throw sinRed;
    });
    if (r.status === "NOT_FOUND") {
      alDudar?.();
      return null;
    }
    alSalir(propio);
    return { sendTransactionResponse: { hash: propio }, getTransactionResponse: { status: r.status } };
  }
  if (!hash) return null;
  alSalir(hash);
  const r = await esperarRed(hash);
  return { sendTransactionResponse: { hash }, getTransactionResponse: { status: r.status } };
}

/** The way of whoever signs with a wallet: UMBRAL pays the network fee and, if it cannot, the person sends it.
 *  If the network is busy it is resent: signAndSend does not ask for the signature again if it is already signed.
 *
 *  When UMBRAL's answer was lost, what it sent may get in while the person's own sending is on its way. The network then
 *  refuses the second one, and the action did happen. So after a doubt, no failure is reported without asking the
 *  network for the signed action: a gift shown as failed would be paid twice. */
export async function mandarConBilletera(
  tx: Armada,
  alSalir: (hash: string) => void,
  mandar?: (firmada: string) => Promise<string | null>,
  esperarRed: EsperarRed = preguntarALaRed,
  pausa?: (ms: number) => Promise<unknown>,
): Promise<Enviado> {
  let salio = false;
  let duda = false;
  const anotar = (hash: string) => {
    salio = true;
    alSalir(hash);
  };
  try {
    return await mandarConEspera(
      async () =>
        (await mandarConPatrocinio(tx, anotar, mandar, esperarRed, () => (duda = true))) ??
        tx.signAndSend({ watcher: { onSubmitted: (r) => r?.hash && anotar(r.hash) } }),
      () => salio,
      pausa,
    );
  } catch (e) {
    if (!duda || salio || !tx.signed?.hash) throw e;
    const propio = Buffer.from(tx.signed.hash()).toString("hex");
    const r = await esperarRed(propio, 8).catch(() => null);
    if (r?.status === "NOT_FOUND") throw e;
    alSalir(propio);
    if (!r) throw e; // the network does not answer: it stays as unconfirmed, not as failed
    return { sendTransactionResponse: { hash: propio }, getTransactionResponse: { status: r.status } };
  }
}

const avisarSaldo = () => typeof window !== "undefined" && window.dispatchEvent(new Event(SALDO_CAMBIO));

/** Signs with the phone, lets UMBRAL send it and waits for the network. */
async function mandarConCelular(tx: Armada, cuenta: string, alSalir: (hash: string) => void): Promise<Enviado> {
  // The contract client keeps a rejection without throwing it. It is checked before asking for the fingerprint:
  // that is how a stamp already paid in an attempt that was cut off is recognized.
  if (tx.simulation && rpc.Api.isSimulationError(tx.simulation)) throw new Error(tx.simulation.error);
  const hash = await (await import("./passkey")).mandarConPasskey(tx as object, cuenta);
  alSalir(hash);
  // It asks often at first, because almost every action is in within six seconds. In all it waits the same half a minute.
  const r = await new rpc.Server(RED.rpcUrl).pollTransaction(hash, { attempts: 36, sleepStrategy: (n) => (n <= 12 ? 500 : 1000) });
  return { sendTransactionResponse: { hash }, getTransactionResponse: { status: r.status, returnValue: r.status === "SUCCESS" ? r.returnValue : undefined } };
}

/** `cuenta`: whoever signs, if they can be an account opened with the phone. */
async function enviar(armar: () => Promise<Armada>, alEnviar?: AlEnviar, traducir: (e: unknown) => Error = enPalabras, cuenta?: string): Promise<Comprobante & { valor?: xdr.ScVal }> {
  let enviado: Enviado;
  // The receipt is known as soon as the action goes out, before knowing whether it succeeded.
  let mandada = "";
  const salio = (hash: string) => {
    mandada = hash;
    alEnviar?.(hash);
  };
  try {
    const tx = await armar(); // simulated here: if the contract is going to reject it, it fails before signing
    enviado = cuenta && esDelCelular(cuenta) ? await mandarConCelular(tx, cuenta, salio) : await mandarConBilletera(tx, salio);
  } catch (e) {
    // If it was already sent, any error while waiting (connection dropped, "Load failed" in Safari, 503…)
    // is not a rejection: it may have been charged. It is recorded so the stamp is not lost.
    if (mandada) throw new PagoSinConfirmar(mandada);
    if (e instanceof PagoSinConfirmar) throw e;
    throw traducir(e);
  } finally {
    // The balance may have changed, or not be enough: whoever shows it reads it again.
    avisarSaldo();
  }
  const hash = enviado.sendTransactionResponse?.hash;
  if (!hash) throw new Error("La red no devolvió un comprobante.");
  const estado = enviado.getTransactionResponse?.status;
  // Only FAILED is a sure rejection. With no answer or NOT_FOUND, the network has not decided yet.
  if (estado === "FAILED") {
    throw new RechazadaPorLaRed(`La red rechazó la acción. Podés ver el detalle en ${RED.explorador}/tx/${hash}`);
  }
  if (estado !== "SUCCESS") throw new PagoSinConfirmar(hash);
  return { ...comprobante(hash), valor: enviado.getTransactionResponse?.returnValue };
}

/** Current prices, in the currency's minimum unit. It does not ask for a signature. */
export async function preciosVigentes(moneda: string = MONEDA_ID): Promise<{ huella: bigint; continuar: bigint }> {
  const p = (await cliente().precios({ moneda })).result.unwrap();
  return { huella: BigInt(p.huella), continuar: BigInt(p.comentario) };
}

/** Opens a new work. `precioMax` is the price the person saw on screen:
 *  if it changed and is higher, the contract rejects the action instead of charging more. */
/** `salaHex`: if the work is opened by a room's invitation, its fund pays for the work (if the account is invited and there are funds). */
export async function dejarHuella(cuenta: string, firmar: Firmar, doc: Documento, precioMax: bigint, moneda: string = MONEDA_ID, salaHex?: string, alEnviar?: AlEnviar) {
  const c = cliente(cuenta, firmar);
  const digest = await codigoDe(doc);
  const id = await idDe(cuenta, digest);
  const recibo = await enviar(() =>
    c.dejar_huella({ autor: cuenta, digest, admite_respuestas: true, moneda, precio_max: precioMax, sala: salaHex ? Buffer.from(salaHex, "hex") : undefined }),
    alEnviar,
  );
  return { ...recibo, id: id.toString("hex"), digest: digest.toString("hex") };
}

/** Replies to a stamp that already exists. With `monto` above the price, the person chose to leave more:
 *  `comentar_con_monto` is used (since contrato-9), which splits the whole amount the same way as the price and
 *  rejects any amount below the price. With the exact amount, `comentar` is still used. */
export async function continuar(cuenta: string, firmar: Firmar, padreHex: string, doc: Documento, precioMax: bigint, moneda: string = MONEDA_ID, alEnviar?: AlEnviar, monto?: bigint) {
  const c = cliente(cuenta, firmar, true);
  const digest = await codigoDe(doc);
  const id = await idDe(cuenta, digest);
  const padre = Buffer.from(padreHex, "hex");
  const conMonto = monto !== undefined && funcionParaMonto(monto, precioMax) === "comentar_con_monto";
  const recibo = await enviar(() =>
    conMonto
      ? c.comentar_con_monto({ autor: cuenta, digest, padre, admite_respuestas: true, moneda, monto: monto as bigint })
      : c.comentar({ autor: cuenta, digest, padre, admite_respuestas: true, moneda, precio_max: precioMax }),
    alEnviar,
    enPalabras,
    cuenta,
  );
  return { ...recibo, id: id.toString("hex"), digest: digest.toString("hex") };
}

/** Voluntary contribution, in whole units of the currency (for example 2 = 2 USDC). It is split like a stamp outside an exhibition (the artist's share is read from the contract). */
export async function apoyar(cuenta: string, firmar: Firmar, idHex: string, monto: number, moneda: string = MONEDA_ID) {
  const c = cliente(cuenta, firmar);
  const enMinimas = BigInt(Math.round(monto * 100)) * (UNIDAD / 100n);
  return enviar(() => c.apoyar({ quien: cuenta, id: Buffer.from(idHex, "hex"), moneda, monto: enMinimas }));
}

/** The artist withdraws what they collected. */
export async function cobrar(cuenta: string, firmar: Firmar, moneda: string = MONEDA_ID) {
  const c = cliente(cuenta, firmar);
  return enviar(
    () => c.cobrar({ autor: cuenta, moneda }),
    undefined,
    (e) =>
      /trustline|TrustlineMissing|#13\b/i.test(textoDe(e))
        ? new Error("Para cobrar en USDC, el dólar digital, tu cuenta primero tiene que aceptarlo. Agregalo en tu billetera y volvé a intentar.")
        : enPalabras(e),
  );
}

/** How much an account has to collect, in whole units. It does not ask for a signature. */
export async function saldoDe(cuenta: string, moneda: string = MONEDA_ID): Promise<number> {
  const r = (await cliente().saldo({ autor: cuenta, moneda })).result;
  return Number(r) / Number(UNIDAD);
}

/** USDC in an account opened with the phone, in the currency's minimum unit. Horizon does not know those
 *  accounts, so the currency's contract is asked. It does not ask for a signature. */
export async function dolaresDe(cuenta: string): Promise<bigint> {
  const tx = await AssembledTransaction.build<bigint>({
    method: "balance",
    args: [new Address(cuenta).toScVal()],
    contractId: MONEDA_ID,
    rpcUrl: RED.rpcUrl,
    networkPassphrase: RED.frase,
    parseResultXdr: (r) => BigInt(scValToNative(r)),
  });
  return tx.result;
}

/** The author removes their stamp. The receipt on the network is not deleted; the content is deleted afterwards in the database. */
export async function retirar(cuenta: string, firmar: Firmar, idHex: string) {
  const c = cliente(cuenta, firmar, true);
  return enviar(() => c.retirar({ autor: cuenta, id: Buffer.from(idHex, "hex") }), undefined, enPalabras, cuenta);
}

// ---------- Rooms ----------

/** Account of the museum that opened a room, or null if the room does not exist. */
export async function museoDe(salaHex: string): Promise<string | null> {
  const r = (await cliente().museo_de({ sala: Buffer.from(salaHex, "hex") })).result;
  return r.isOk() ? r.unwrap() : null;
}

/** The museum that opened the room registers another account's arrival (the one that showed its QR at the door). The room signs. */
export async function registrarLlegada(museo: string, firmar: Firmar, salaHex: string, llegada: string) {
  const c = cliente(museo, firmar);
  return enviar(
    () => c.registrar_llegada({ sala: Buffer.from(salaHex, "hex"), cuenta: llegada }),
    undefined,
    // Here #13 is the room contract's: this person is already registered. Anywhere else it is the currency's, a missing trustline.
    (e) => (/Error\(Contract, #13\)/.test(textoDe(e)) ? new Error("Esa persona ya estaba registrada.") : enPalabras(e)),
  );
}

/** The museum sets the most its room's fund pays per stamp, in the currency's minimum unit. 0 pauses it.
 *  The museum signs (since contrato-9). */
export async function fijarTopeFondo(museo: string, firmar: Firmar, salaHex: string, tope: bigint, moneda: string = MONEDA_ID) {
  const c = cliente(museo, firmar);
  return enviar(() => c.fijar_tope_fondo({ sala: Buffer.from(salaHex, "hex"), moneda, tope }));
}

/** Whether the room registered this account (and the registration was not used) and how much is left in the fund. It does not ask for a signature. */
export async function invitacion(salaHex: string, cuenta: string, moneda: string = MONEDA_ID) {
  const sala = Buffer.from(salaHex, "hex");
  const [inv, fondo] = await Promise.all([cliente().invitada({ sala, cuenta }), cliente().fondo({ sala, moneda })]);
  return { invitada: Boolean(inv.result), fondo: BigInt(fondo.result) };
}

/** `true` if that account can exhibit a work for free in that room: in-person UMBRAL ABIERTO (the room has an exhibition
 *  loaded by UMBRAL that is on or starts within 30 days, with free works left, and the account is the museum or an approved artist who signed that exhibition). It does not ask for a signature.
 *  The contract decides when exhibiting; this only shows it on screen. If the contract does not have this read yet, it is `false`. */
export async function exponeGratis(salaHex: string, autor: string): Promise<boolean> {
  try {
    return Boolean((await cliente().expone_gratis({ sala: Buffer.from(salaHex, "hex"), autor })).result);
  } catch {
    return false;
  }
}

/** `true` if a room's fund paid for that work: whoever made it was registered at the event.
 *  The contract keeps it with the stamp. The transaction is not used: the network deletes its record after a few days. */
export async function pagadaPorSala(idHex: string): Promise<boolean> {
  const r = await cliente().obtener({ id: Buffer.from(idHex, "hex") });
  return r.result.isOk() && r.result.unwrap().presencial;
}

/** The split the contract applies today: the share of whoever made the work (in %) and the UMBRAL account. It does not ask for a signature. */
export async function repartoVigente(): Promise<{ autor: number; tesoro: string }> {
  const c = cliente();
  const [parte, tesoro] = await Promise.all([c.parte_autor(), c.tesoro()]);
  return { autor: Number(parte.result) / 100, tesoro: String(tesoro.result) };
}

import type { RepartoObra } from "./reparto";

/** A work's fixed artist share, in %, since contrato-9 (`parte_obra`). The contract published
 *  before does not have it: if the read fails, the general share applies. It does not ask for a signature. */
async function parteDeObra(raizHex: string, general: number): Promise<number> {
  try {
    const r = await cliente().parte_obra({ raiz: Buffer.from(raizHex, "hex") });
    const bps = Number(r.result);
    return Number.isFinite(bps) && bps > 0 ? bps / 100 : general;
  } catch {
    return general;
  }
}

/** How a stamp on this work is split today, in %. If the work is in a current exhibition that its
 *  artist accepted, the institution is included: UMBRAL 30%, the institution its share and the artist the rest
 *  (never less than 30%). Otherwise, the general split (65% the artist since 5 Dec 2026). It does not ask for a signature. */
export async function repartoDeObra(salaHex: string | null, artista: string, raizHex?: string): Promise<RepartoObra> {
  const general = await repartoVigente();
  const autor = raizHex ? await parteDeObra(raizHex, general.autor) : general.autor;
  const fuera = { artista: autor, institucion: 0, umbral: 100 - autor };
  if (!salaHex) return fuera;
  const sala = Buffer.from(salaHex, "hex");
  const [m, acepto] = await Promise.all([cliente().muestra({ sala }), cliente().acepto_muestra({ sala, artista })]);
  const muestra = m.result;
  const ahora = Date.now() / 1000;
  if (!muestra || !acepto.result || muestra.parte_sala_bps <= 0 || ahora < Number(muestra.desde) || ahora > Number(muestra.hasta)) return fuera;
  const institucion = muestra.parte_sala_bps / 100;
  return { artista: Math.max(100 - 30 - institucion, 30), institucion, umbral: 30 };
}

// ---------- Announced changes and the rooms' funds (Cuentas claras) ----------

const TIPOS = ["Codigo", "ParteAutor", "Admin", "Tesoro"] as const;

/** The proposed changes that have not been applied yet, on both contracts. It does not ask for a signature.
 *  If a read fails, that change is not shown (the page says it could not read everything). */
export async function cambiosPendientes(): Promise<CambioPendiente[]> {
  const c = cliente();
  const s = sellos();
  const [umbral, admin, codigo] = await Promise.all([
    Promise.all(TIPOS.map((tag) => c.propuesta({ tipo: { tag, values: undefined } as never }).then((r) => r.result))),
    s.propuesta_admin().then((r) => r.result),
    s.propuesta_codigo().then((r) => r.result),
  ]);
  const lista: CambioPendiente[] = [];
  for (const p of umbral) {
    if (!p) continue;
    const desde = Number(p.aplicable_desde);
    const hasta = Number(p.aplicable_hasta);
    const v = p.cambio.values[0];
    if (p.cambio.tag === "ParteAutor") lista.push({ contrato: "umbral", tipo: "ParteAutor", valor: Number(v) / 100, desde, hasta });
    else if (p.cambio.tag === "Codigo") lista.push({ contrato: "umbral", tipo: "Codigo", valor: Buffer.from(v as Uint8Array).toString("hex"), desde, hasta });
    else lista.push({ contrato: "umbral", tipo: p.cambio.tag, valor: String(v), desde, hasta });
  }
  if (admin) lista.push({ contrato: "sellos", tipo: "Admin", valor: String(admin.nuevo), desde: Number(admin.aplicable_desde) });
  if (codigo) lista.push({ contrato: "sellos", tipo: "Codigo", valor: Buffer.from(codigo.wasm_hash).toString("hex"), desde: Number(codigo.aplicable_desde) });
  return lista;
}

/** How much notice the contract gives before applying a change and how many signatures the account that
 *  administers it requires (read from the account on the network: with the 2-of-3 multisig it gives 2). It does not ask for a signature. */
export async function leerGobierno(): Promise<{ plazo: number; firmas: number | null }> {
  const c = cliente();
  const [p, admin] = await Promise.all([c.plazo_aviso(), c.administrador()]);
  return { plazo: Number(p.result), firmas: await firmasDeCuenta(String(admin.result)).catch(() => null) };
}

/** How many signatures, of the highest weight, are needed to reach an account's medium threshold
 *  (the one a contract call requires). An ordinary account gives 1. */
export async function firmasDeCuenta(cuenta: string): Promise<number | null> {
  const r = await fetch(`${RED.horizonUrl}/accounts/${cuenta}`);
  if (!r.ok) return null;
  const a = (await r.json()) as { thresholds?: { med_threshold?: number }; signers?: { weight: number }[] };
  return firmasNecesarias(a.thresholds?.med_threshold ?? 0, (a.signers ?? []).map((x) => x.weight));
}

/** Given the threshold and the signature weights, how many are needed at minimum. `null` if they never reach it. */
export function firmasNecesarias(umbral: number, pesos: number[]): number | null {
  const orden = pesos.filter((w) => w > 0).sort((x, y) => y - x);
  if (orden.length === 0) return null;
  if (umbral <= 0) return 1;
  let suma = 0;
  for (let i = 0; i < orden.length; i++) {
    suma += orden[i];
    if (suma >= umbral) return i + 1;
  }
  return null;
}

/** Each room's fund and cap in a currency: the most its fund pays per stamp. It does not ask for a signature. */
export async function topesDeSalas(salasHex: string[], moneda: string = MONEDA_ID): Promise<{ sala: string; tope: bigint; fondo: bigint }[]> {
  const c = cliente();
  return Promise.all(
    salasHex.map(async (s) => {
      const sala = Buffer.from(s, "hex");
      const [tope, fondo] = await Promise.all([c.tope_fondo({ sala, moneda }), c.fondo({ sala, moneda })]);
      return { sala: s, tope: BigInt(tope.result), fondo: BigInt(fondo.result) };
    }),
  );
}

// ---------- "Estuve ahí" NFT seals ----------

function sellos(cuenta?: string, firmar?: Firmar) {
  return new ClienteSellos({
    contractId: SELLOS_ID,
    rpcUrl: RED.rpcUrl,
    networkPassphrase: RED.frase,
    ...quienFirma(cuenta, firmar),
  });
}

export const haySellos = () => SELLOS_ID !== "";

export type SelloNft = { id: number; sala: string; museo: string; momento: number };

/** The NFT number an account has for an event, or null. It does not ask for a signature. */
export async function selloEn(salaHex: string, cuenta: string): Promise<number | null> {
  const r = (await sellos().sello_en({ sala: Buffer.from(salaHex, "hex"), cuenta })).result;
  return r === undefined || r === null ? null : Number(r);
}

/** The room issues the NFT of whoever arrived. The account that opened the room signs. If they already had it, it returns the one they have. */
export async function emitirSello(museo: string, firmar: Firmar, salaHex: string, cuenta: string): Promise<{ id: number; enlace: string | null; yaLoTenia: boolean }> {
  const ya = await selloEn(salaHex, cuenta);
  if (ya !== null) return { id: ya, enlace: null, yaLoTenia: true };
  const c = sellos(museo, firmar);
  const recibo = await enviarSello(() => c.emitir({ sala: Buffer.from(salaHex, "hex"), cuenta }));
  // The number is read from the network after issuing: another room may have issued in between.
  const id = await selloEn(salaHex, cuenta);
  if (id === null) throw new Error("La moneda todavía no aparece. Revisá el comprobante en un minuto.");
  return { id, enlace: recibo.enlace, yaLoTenia: false };
}

/** `true` if the network would hand that account its seal now: the museum registered it, the event is on its dates and
 *  it does not have it yet. The contract answers; nothing is signed. */
export async function puedeRecibir(salaHex: string, cuenta: string): Promise<boolean> {
  try {
    return (await sellos(cuenta).recibir({ cuenta, sala: Buffer.from(salaHex, "hex") })).result.isOk();
  } catch {
    return false;
  }
}

const numeroDeSello = (v?: xdr.ScVal): number | null => (v?.type === "scvU32" ? Number(scValToNative(v)) : null);

/** The visitor receives their seal. If they already had it, it returns the one they have. */
export async function recibirSello(cuenta: string, firmar: Firmar, salaHex: string): Promise<{ id: number; enlace: string | null }> {
  // The action is prepared while it is checked that they do not have it yet: nothing is signed until that is known.
  const armada = sellos(cuenta, firmar).recibir({ cuenta, sala: Buffer.from(salaHex, "hex") });
  armada.catch(() => undefined);
  const ya = await selloEn(salaHex, cuenta);
  if (ya !== null) return { id: ya, enlace: null };
  const recibo = await enviarSello(() => armada, cuenta, ERRORES_RECIBIR);
  // The contract answers with the seal's number. If it did not reach us, it is read from the network.
  const id = numeroDeSello(recibo.valor) ?? (await selloEn(salaHex, cuenta));
  if (id === null) throw new Error("La moneda todavía no aparece. Revisá en un minuto.");
  return { id, enlace: recibo.enlace };
}

/** The seal contract's errors, in words. They have their own numbers, different from the main contract's. */
const ERRORES_SELLOS: Record<number, string> = {
  1: "Esa persona ya tiene la moneda de esta exposición.",
  4: "UMBRAL todavía no habilitó esta sala para una exposición, así que no entrega moneda. El registro sí quedó hecho.",
  5: "Esa sala no existe.",
  6: "La sala todavía no registró a esa persona.",
  9: "La moneda se entrega solo durante las fechas de la exposición.",
};

/** The same errors, said to whoever is receiving their own seal. */
const ERRORES_RECIBIR: Record<number, string> = {
  1: "Ya tenés la moneda de esta exposición.",
  4: "Esta exposición no entrega moneda.",
  5: "Esa sala no existe.",
  6: "La sala todavía no te registró. Mostrá tu código en la puerta.",
  9: "La moneda se entrega solo durante la exposición.",
};

async function enviarSello(armar: Parameters<typeof enviar>[0], cuenta?: string, errores = ERRORES_SELLOS) {
  // This contract's error numbers are not the main one's: they are translated with their own list.
  return enviar(armar, undefined, (e) => {
    const m = (e instanceof Error ? e.message : String(e)).match(/Error\(Contract, #(\d+)\)/);
    return m && errores[Number(m[1])] ? new Error(errores[Number(m[1])]) : enPalabras(e);
  }, cuenta);
}

export type DatosEncuentro = { sala: string; nombre: string; tema: string; asistentes: number };

// ---------- Batch reads ----------
// Each piece of contract data can be read directly, without simulating a call. A single query
// brings up to 200 entries, so the collection does not make hundreds of requests (audit W-4).

/** Key of a piece of seal-contract data: the variant name and its values. */
export const claveSellos = (variante: string, ...valores: xdr.ScVal[]) =>
  xdr.ScVal.scvVec([xdr.ScVal.scvSymbol(variante), ...valores]);

const POR_CONSULTA = 200;

/** Reads several persistent entries of a contract. Returns, in the same order, the value or `undefined` if it does not exist. */
export async function leerDatos(contrato: string, claves: xdr.ScVal[], servidor: Pick<rpc.Server, "getLedgerEntries"> = new rpc.Server(RED.rpcUrl)): Promise<unknown[]> {
  const direccion = Address.fromString(contrato).toScAddress();
  const llaves = claves.map((key) =>
    xdr.LedgerKey.contractData(new xdr.LedgerKeyContractData({ contract: direccion, key, durability: xdr.ContractDataDurability.persistent })),
  );
  const porLlave = new Map<string, unknown>();
  for (let i = 0; i < llaves.length; i += POR_CONSULTA) {
    const r = await servidor.getLedgerEntries(...llaves.slice(i, i + POR_CONSULTA));
    for (const e of r.entries) porLlave.set(e.key.toXDR("base64"), scValToNative((e.val as unknown as { contractData: { val: xdr.ScVal } }).contractData.val));
  }
  return llaves.map((l) => porLlave.get(l.toXDR("base64")));
}

/** Caches a read for one minute: coming back to the same screen does not repeat the requests. */
const memoria = new Map<string, { hasta: number; valor: Promise<unknown> }>();
function recordar<T>(clave: string, leer: () => Promise<T>, ms = 60_000): Promise<T> {
  const ahora = Date.now();
  const m = memoria.get(clave);
  if (m && m.hasta > ahora) return m.valor as Promise<T>;
  const valor = leer();
  memoria.set(clave, { hasta: ahora + ms, valor });
  valor.catch(() => memoria.delete(clave));
  return valor;
}

type SelloGuardado = { cuenta: string; sala: Uint8Array; museo: string; momento: bigint | number };
const aSello = (id: number, s: SelloGuardado) => ({
  id,
  cuenta: String(s.cuenta),
  sala: Buffer.from(s.sala).toString("hex"),
  museo: String(s.museo),
  momento: Number(s.momento),
});

/** Several NFTs by number, in one or a few queries. The ones that do not exist do not come back. */
export async function sellosPorNumero(ids: number[]): Promise<(SelloNft & { cuenta: string })[]> {
  const valores = await leerDatos(SELLOS_ID, ids.map((id) => claveSellos("Sello", xdr.ScVal.scvU32(id))));
  return ids.flatMap((id, i) => (valores[i] ? [aSello(id, valores[i] as SelloGuardado)] : []));
}

/** Name, seal theme and attendees of several events, in one query. */
async function datosDeEncuentros(salasHex: string[]): Promise<(DatosEncuentro | null)[]> {
  const claves = salasHex.flatMap((s) => {
    const sala = xdr.ScVal.scvBytes(Buffer.from(s, "hex"));
    return [claveSellos("Encuentro", sala), claveSellos("Asistentes", sala)];
  });
  const v = await leerDatos(SELLOS_ID, claves);
  return salasHex.map((sala, i) => {
    const e = v[2 * i] as { nombre: string; tema: string } | undefined;
    return e ? { sala, nombre: String(e.nombre), tema: String(e.tema), asistentes: Number(v[2 * i + 1] ?? 0) } : null;
  });
}

/** Name, seal theme and attendees of an event, if UMBRAL enabled the room. It does not ask for a signature. */
export async function encuentro(salaHex: string): Promise<DatosEncuentro | null> {
  return (await datosDeEncuentros([salaHex]))[0];
}

/** Every enabled event, from newest to oldest. It does not ask for a signature. */
export function encuentros(): Promise<DatosEncuentro[]> {
  return recordar("encuentros", async () => {
    const cantidad = Number((await sellos().cantidad_encuentros()).result) || 0;
    const posiciones = Array.from({ length: cantidad }, (_, i) => i);
    const salas = (await leerDatos(SELLOS_ID, posiciones.map((i) => claveSellos("EncuentroN", xdr.ScVal.scvU32(i)))))
      .filter((b): b is Uint8Array => b != null)
      .map((b) => Buffer.from(b).toString("hex"));
    const todos = await datosDeEncuentros(salas);
    return todos.filter((e): e is DatosEncuentro => e !== null).reverse();
  });
}

/** The ids to read: the last `tope` issued, from newest to oldest, in batches of `tanda`. */
export function tandasDeIds(total: number, tope = 300, tanda = 200): number[][] {
  const desde = Math.max(1, total - tope + 1);
  const ids: number[] = [];
  for (let id = total; id >= desde; id--) ids.push(id);
  const tandas: number[][] = [];
  for (let i = 0; i < ids.length; i += tanda) tandas.push(ids.slice(i, i + tanda));
  return tandas;
}

/** The last 300 seals issued, ordered from first to last. Used for the event history.
 *  They are read in a batch: two queries for 300. It does not ask for a signature. */
export function todosLosSellos(): Promise<(SelloNft & { cuenta: string })[]> {
  return recordar("todos-los-sellos", async () => {
    const total = Number((await sellos().total()).result) || 0;
    const leidos = await sellosPorNumero(tandasDeIds(total).flat());
    return leidos.sort((a, b) => a.id - b.id);
  });
}

/** An account's NFTs, from first to last. It does not ask for a signature. */
export async function sellosDe(cuenta: string): Promise<SelloNft[]> {
  const ids = ((await sellos().sellos_de({ cuenta })).result ?? []).map(Number);
  return (await sellosPorNumero(ids)).map(({ cuenta: _c, ...s }) => s);
}

/** An NFT by its number, or null if it does not exist. It does not ask for a signature. */
export async function selloNft(id: number): Promise<(SelloNft & { cuenta: string }) | null> {
  const r = (await sellos().sello({ id })).result;
  if (!r.isOk()) return null;
  const s = r.unwrap();
  return { id, cuenta: String(s.cuenta), sala: Buffer.from(s.sala).toString("hex"), museo: String(s.museo), momento: Number(s.momento) };
}
