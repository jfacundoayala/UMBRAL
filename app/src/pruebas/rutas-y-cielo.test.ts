import { describe, expect, it } from "vitest";
import { plata, rutaDe } from "../comun";
import { enElCielo, OBRA_CON_SELLO } from "../base";

const SALA = "ec6b502e".padEnd(64, "a");

describe("routes", () => {
  it("takes each screen to its place", () => {
    expect(rutaDe("#/")).toEqual({ pantalla: "portada" });
    expect(rutaDe("#/cielo")).toEqual({ pantalla: "cielo" });
    expect(rutaDe("#/obras")).toEqual({ pantalla: "cielo" });
  expect(rutaDe("#/que-es")).toEqual({ pantalla: "que-es" });
  expect(rutaDe("#/umbral-abierto")).toEqual({ pantalla: "encuentros" });
    expect(rutaDe("#/cuentas")).toEqual({ pantalla: "cuentas" });
    expect(rutaDe("#/exposiciones")).toEqual({ pantalla: "exposiciones", ver: undefined });
    expect(rutaDe("#/exposiciones?ver=camara")).toEqual({ pantalla: "exposiciones", ver: "camara" });
    expect(rutaDe("#/exposiciones?ver=<script>")).toEqual({ pantalla: "exposiciones", ver: undefined });
    expect(rutaDe("#/instituciones")).toEqual({ pantalla: "instituciones" });
    expect(rutaDe("#/entrar")).toEqual({ pantalla: "entrar" });
    expect(rutaDe(`#/obra/${OBRA_CON_SELLO}`)).toMatchObject({ pantalla: "obra", id: OBRA_CON_SELLO, placa: undefined });
  });

  it("a made-up route goes back to the home page", () => {
    expect(rutaDe("#/no-existe")).toEqual({ pantalla: "portada" });
    expect(rutaDe("")).toEqual({ pantalla: "portada" });
  });

  it("a room's invitation only works with a well-formed room code", () => {
    expect(rutaDe(`#/abrir?sala=${SALA}`)).toEqual({ pantalla: "abrir", sala: SALA });
    expect(rutaDe("#/abrir?sala=cualquiercosa")).toEqual({ pantalla: "abrir", sala: undefined });
    expect(rutaDe("#/abrir?sala=<script>")).toEqual({ pantalla: "abrir", sala: undefined });
  });

  it("an event's door asks for a valid room and turns it to lowercase", () => {
    expect(rutaDe(`#/puerta/${SALA.toUpperCase()}`)).toEqual({ pantalla: "puerta", sala: SALA });
    expect(rutaDe("#/puerta/abc")).toEqual({ pantalla: "portada" });
  });

  it("the arrival from a label brings the signature", () => {
    expect(rutaDe(`#/obra/${OBRA_CON_SELLO}?desde=placa&f=ABCD`)).toMatchObject({ placa: { firma: "abcd" } });
    expect(rutaDe(`#/obra/${OBRA_CON_SELLO}?f=ABCD`)).toMatchObject({ placa: undefined });
  });

  it("reads the plain addresses the same as the old ones with #", () => {
    expect(rutaDe("/")).toEqual({ pantalla: "portada" });
    expect(rutaDe("/exposiciones?ver=camara")).toEqual({ pantalla: "exposiciones", ver: "camara" });
    expect(rutaDe("/instituciones")).toEqual({ pantalla: "instituciones" });
    expect(rutaDe("/sello/3")).toEqual(rutaDe("#/sello/3"));
    expect(rutaDe(`/obra/${OBRA_CON_SELLO}?desde=placa&f=ABCD`)).toEqual(rutaDe(`#/obra/${OBRA_CON_SELLO}?desde=placa&f=ABCD`));
    expect(rutaDe(`/abrir?sala=${SALA}`)).toEqual({ pantalla: "abrir", sala: SALA });
  });
});

describe("which works show in the collection", () => {
  it("those of the current contract show, from 03/12 at 16:38 UTC", () => {
    expect(enElCielo({ id: OBRA_CON_SELLO, recibido: "2026-12-03T16:39:54Z" })).toBe(true);
    expect(enElCielo({ id: "a".repeat(64), recibido: "2026-12-04T00:00:00Z" })).toBe(true);
  });

  it("rehearsals and earlier contracts do not show", () => {
    expect(enElCielo({ id: "f".repeat(64), recibido: "2026-11-27T12:00:00Z" })).toBe(false);
    expect(enElCielo({ id: "b".repeat(64), recibido: "2026-11-28T09:41:06Z" })).toBe(false);
    expect(enElCielo({ id: "c".repeat(64), recibido: "2026-11-30T12:00:00Z" })).toBe(false);
    expect(enElCielo({ id: "d".repeat(64), recibido: "2026-12-03T08:12:49Z" })).toBe(false);
  });
});

describe("amounts", () => {
  it("they read in Spanish, with a decimal comma", () => {
    expect(plata(80_000_000n, "XLM")).toBe("8 en saldo de prueba");
    expect(plata(21_000_000n, "USDC")).toBe("2,1 USDC");
  });
});
