import { describe, expect, it } from "vitest";
import { armarContacto, contactoValido } from "../contactos";

const BIEN = { lugar: "  Museo   de Medios ", tipo: "museo" as const, ciudad: "Resistencia", contacto: "museo@ejemplo.org", cuando: "", mensaje: "" };

describe("el pedido de una institución", () => {
  it("limpia los espacios y deja vacío lo opcional", () => {
    expect(armarContacto(BIEN)).toEqual({ lugar: "Museo de Medios", tipo: "museo", ciudad: "Resistencia", contacto: "museo@ejemplo.org", cuando: null, mensaje: null });
  });

  it("pide lo que falta, de a una cosa", () => {
    expect(armarContacto({ ...BIEN, lugar: " " })).toMatch(/nombre del lugar/);
    expect(armarContacto({ ...BIEN, tipo: null })).toMatch(/tipo de lugar/);
    expect(armarContacto({ ...BIEN, ciudad: "" })).toMatch(/ciudad/);
    expect(armarContacto({ ...BIEN, contacto: "" })).toMatch(/correo o un teléfono/);
  });

  it("acepta un correo o un teléfono con código de área", () => {
    expect(contactoValido("hola@museo.com.ar")).toBe(true);
    expect(contactoValido("+54 362 444-5555")).toBe(true);
    expect(contactoValido("4445555")).toBe(false);
    expect(contactoValido("hola@museo")).toBe(false);
    expect(armarContacto({ ...BIEN, contacto: "cualquier cosa" })).toMatch(/Revisa/);
  });

  it("no deja pasar textos largos", () => {
    expect(armarContacto({ ...BIEN, mensaje: "a".repeat(501) })).toMatch(/500/);
    expect(armarContacto({ ...BIEN, lugar: "a".repeat(81) })).toMatch(/80/);
  });
});
