// A favorite's signature is valid for a single action on a single stamp, and only for a few minutes.
// It tests the same code that runs on the server (supabase/functions/favoritos/firma.ts).
import { describe, expect, it, vi } from "vitest";
import { Keypair } from "@stellar/stellar-sdk";

vi.mock("../base", () => ({ publicar: vi.fn(), guardarBorrador: vi.fn(), subirArchivo: vi.fn() }));
vi.mock("../achicar", () => ({ achicarFoto: vi.fn() }));
// The test wallet signs as SEP-53 requires, with `persona`'s key.
const persona = Keypair.random();
async function firmarSep53(clave: Keypair, mensaje: string): Promise<string> {
  const datos = new TextEncoder().encode("Stellar Signed Message:\n" + mensaje);
  const hash = Buffer.from(await crypto.subtle.digest("SHA-256", datos));
  return Buffer.from(clave.sign(hash)).toString("base64");
}
vi.mock("../billetera", () => ({ firmar: vi.fn(), firmarMensaje: vi.fn((mensaje: string) => firmarSep53(persona, mensaje)) }));

import { firmaDeFavoritos, mensajeFavorito } from "../acciones";
import { firmaValida, mensajeDe, VALE_MINUTOS, vigente } from "../../../supabase/functions/favoritos/firma.ts";

const cuenta = persona.publicKey();
const clave = new Uint8Array(persona.rawPublicKey());
const OBRA = "a".repeat(64);
const OTRA = "b".repeat(64);

describe("signature for favorites", () => {
  it("the app and the server build the same message", () => {
    const fecha = "2026-11-28T12:00:00.000Z";
    expect(mensajeFavorito("guardar", OBRA, cuenta, fecha)).toBe(mensajeDe("guardar", OBRA, cuenta, fecha));
    expect(mensajeFavorito("quitar", OBRA, cuenta, fecha)).toBe(mensajeDe("quitar", OBRA, cuenta, fecha));
  });

  it("the server accepts the signature the app builds for that action and that stamp", async () => {
    const { fecha, firma } = await firmaDeFavoritos(cuenta, "guardar", OBRA);
    expect(vigente(fecha)).toBe(true);
    expect(await firmaValida(clave, mensajeDe("guardar", OBRA, cuenta, fecha), firma)).toBe(true);
  });

  it("the same signature does not work for another stamp or for the opposite action", async () => {
    const { fecha, firma } = await firmaDeFavoritos(cuenta, "guardar", OBRA);
    expect(await firmaValida(clave, mensajeDe("guardar", OTRA, cuenta, fecha), firma)).toBe(false);
    expect(await firmaValida(clave, mensajeDe("quitar", OBRA, cuenta, fecha), firma)).toBe(false);
  });

  it("a signature from another account or with another date does not work", async () => {
    const { fecha, firma } = await firmaDeFavoritos(cuenta, "guardar", OBRA);
    const ajena = new Uint8Array(Keypair.random().rawPublicKey());
    expect(await firmaValida(ajena, mensajeDe("guardar", OBRA, cuenta, fecha), firma)).toBe(false);
    const despues = new Date(Date.parse(fecha) + 60_000).toISOString();
    expect(await firmaValida(clave, mensajeDe("guardar", OBRA, cuenta, despues), firma)).toBe(false);
  });

  it("accepts the signature in hexadecimal and rejects garbage", async () => {
    const fecha = new Date().toISOString();
    const m = mensajeDe("quitar", OBRA, cuenta, fecha);
    const hex = Buffer.from(await firmarSep53(persona, m), "base64").toString("hex");
    expect(await firmaValida(clave, m, hex)).toBe(true);
    expect(await firmaValida(clave, m, "no es una firma")).toBe(false);
    expect(await firmaValida(clave, m, "")).toBe(false);
  });

  it("expires within minutes", () => {
    const ahora = Date.parse("2026-11-28T12:00:00Z");
    const hace = (min: number) => new Date(ahora - min * 60_000).toISOString();
    expect(vigente(hace(1), ahora)).toBe(true);
    expect(vigente(hace(VALE_MINUTOS - 0.1), ahora)).toBe(true);
    expect(vigente(hace(VALE_MINUTOS + 0.1), ahora)).toBe(false);
    expect(vigente(hace(12 * 60), ahora)).toBe(false);
    expect(vigente(hace(-2), ahora)).toBe(false); // a date in the future
    expect(vigente("cualquier cosa", ahora)).toBe(false);
  });

  it("the app does not keep the signature, each action asks for a new one", async () => {
    const a = await firmaDeFavoritos(cuenta, "guardar", OBRA);
    const b = await firmaDeFavoritos(cuenta, "quitar", OBRA);
    expect(a.firma).not.toBe(b.firma);
  });
});
