// Test signer: ONLY in development mode and ONLY if the address has "?prueba".
// It is for walking the app end to end without a browser wallet.
// Accounts are created on the spot (Keypair.random), funded with Friendbot (test XLM)
// and live only in the tab's memory: no key is saved in files or in the browser.
import { Buffer } from "buffer";
import { Keypair, TransactionBuilder } from "@stellar/stellar-sdk";
import { RED } from "./config";

export const modoPrueba = import.meta.env.DEV && new URLSearchParams(location.search).has("prueba");

const cuentas = new Map<string, Keypair>();
let activa: string | null = null;

function actual(): Keypair {
  if (!activa || !cuentas.has(activa)) throw new Error("No hay cuenta de prueba activa.");
  return cuentas.get(activa)!;
}

/** Creates a new account, funds it with Friendbot and leaves it active. Returns its public address.
 *  With `sinFondos`, the account is left uncreated on the network (used to test the "Cargar fondos de prueba" button). */
async function crear(nombre: string, sinFondos = false): Promise<string> {
  const kp = Keypair.random();
  if (!sinFondos) {
    const r = await fetch(`${RED.friendbot}/?addr=${kp.publicKey()}`);
    if (!r.ok) throw new Error(`Friendbot no fondeó la cuenta (${r.status}).`);
  }
  cuentas.set(nombre, kp);
  activa = nombre;
  return kp.publicKey();
}

function usar(nombre: string): string {
  if (!cuentas.has(nombre)) throw new Error(`No existe la cuenta de prueba ${nombre}.`);
  activa = nombre;
  return cuentas.get(nombre)!.publicKey();
}

export const cuentaDePrueba = () => actual().publicKey();

export async function firmarDePrueba(xdr: string): Promise<{ signedTxXdr: string }> {
  const tx = TransactionBuilder.fromXDR(xdr, RED.frase);
  tx.sign(actual());
  return { signedTxXdr: tx.toXDR() };
}

/** SEP-53: the SHA-256 of "Stellar Signed Message:\n" + message is signed. */
export async function firmarMensajeDePrueba(mensaje: string): Promise<string> {
  const datos = new TextEncoder().encode("Stellar Signed Message:\n" + mensaje);
  const hash = Buffer.from(await crypto.subtle.digest("SHA-256", datos));
  return Buffer.from(actual().sign(hash)).toString("base64");
}

if (import.meta.env.DEV && modoPrueba) {
  // For driving the test from the console or a script. It only exposes public addresses.
  (window as unknown as { umbralPrueba: unknown }).umbralPrueba = { crear, usar, cuentas: () => [...cuentas].map(([n, k]) => [n, k.publicKey()]) };
}
