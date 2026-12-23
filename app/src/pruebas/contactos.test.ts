import { describe, expect, it } from "vitest";
import { armarContacto, contactoValido } from "../contactos";

const BIEN = { lugar: "  Museo   de Medios ", tipo: "museo" as const, ciudad: "Resistencia", contacto: "museo@ejemplo.org", cuando: "", mensaje: "" };

describe("an institution's request", () => {
  it("trims the spaces and leaves the optional fields empty", () => {
    expect(armarContacto(BIEN)).toEqual({ lugar: "Museo de Medios", tipo: "museo", ciudad: "Resistencia", contacto: "museo@ejemplo.org", cuando: null, mensaje: null });
  });

  it("asks for what is missing, one thing at a time", () => {
    expect(armarContacto({ ...BIEN, lugar: " " })).toMatch(/nombre del lugar/);
    expect(armarContacto({ ...BIEN, tipo: null })).toMatch(/tipo de lugar/);
    expect(armarContacto({ ...BIEN, ciudad: "" })).toMatch(/ciudad/);
    expect(armarContacto({ ...BIEN, contacto: "" })).toMatch(/correo o un teléfono/);
  });

  it("accepts an email or a phone number with its area code", () => {
    expect(contactoValido("hola@museo.com.ar")).toBe(true);
    expect(contactoValido("+54 362 444-5555")).toBe(true);
    expect(contactoValido("4445555")).toBe(false);
    expect(contactoValido("hola@museo")).toBe(false);
    expect(armarContacto({ ...BIEN, contacto: "cualquier cosa" })).toMatch(/Revisá/);
  });

  it("does not let long texts through", () => {
    expect(armarContacto({ ...BIEN, mensaje: "a".repeat(501) })).toMatch(/500/);
    expect(armarContacto({ ...BIEN, lugar: "a".repeat(81) })).toMatch(/80/);
  });
});
