import { describe, expect, it } from "vitest";
import { armarOpinion, LARGO_APODO, LARGO_TEXTO, type Respuestas } from "../opiniones";

const base: Respuestas = { desde: "huella", rol: "publico", pudo: "si", costo: "", cambiaria: "", apodo: "", citar: false };

describe("armarOpinion", () => {
  it("asks what they are and whether they could leave the stamp", () => {
    expect(armarOpinion({ ...base, rol: null })).toMatch(/qué sos/);
    expect(armarOpinion({ ...base, pudo: null })).toMatch(/pudiste/);
  });

  it("empty texts go as null and the spaces are trimmed", () => {
    const o = armarOpinion({ ...base, costo: "   ", cambiaria: "  más   grande  ", apodo: " Tomi " });
    expect(o).toEqual({ desde: "huella", rol: "publico", pudo: "si", costo: null, cambiaria: "más grande", apodo: "Tomi", citar: false });
  });

  it("stops texts and nicknames that are too long", () => {
    expect(armarOpinion({ ...base, costo: "a".repeat(LARGO_TEXTO + 1) })).toMatch(/hasta/);
    expect(armarOpinion({ ...base, apodo: "a".repeat(LARGO_APODO + 1) })).toMatch(/apodo/);
    expect(typeof armarOpinion({ ...base, costo: "a".repeat(LARGO_TEXTO), apodo: "a".repeat(LARGO_APODO) })).toBe("object");
  });

  it("sends nothing that is not in the table", () => {
    const o = armarOpinion({ ...base, citar: true });
    expect(Object.keys(o as object).sort()).toEqual(["apodo", "cambiaria", "citar", "costo", "desde", "pudo", "rol"]);
  });
});
