import { describe, expect, it } from "vitest";
import { cajaDeNombre, etiquetasVisibles, type Candidato } from "../etiquetas";

const punto = (id: string, x: number, y: number, z: number, prioridad = 0, r = 10): Candidato => ({
  id,
  z,
  caja: cajaDeNombre(id.toUpperCase(), x, y + 20, 10),
  circulo: { x, y, r },
  prioridad,
});

describe("names on the map of stamps", () => {
  it("if they do not touch, all of them show", () => {
    expect(etiquetasVisibles([punto("ana", 0, 0, 0), punto("beto", 200, 0, 5), punto("caro", -200, 0, -5)])).toEqual(new Set(["ana", "beto", "caro"]));
  });

  it("if two overlap, the one in front stays", () => {
    const v = etiquetasVisibles([punto("atras", 0, 0, -50), punto("adelante", 6, 2, 50)]);
    expect(v.has("adelante")).toBe(true);
    expect(v.has("atras")).toBe(false);
  });

  it("the stamp being looked at wins even if it is behind", () => {
    const v = etiquetasVisibles([punto("atras", 0, 0, -50, 2), punto("adelante", 6, 2, 50)]);
    expect(v.has("atras")).toBe(true);
    expect(v.has("adelante")).toBe(false);
  });

  it("a name under a circle that is further in front is hidden", () => {
    // The work, large and in the center; a stamp behind it with its name just above the work.
    const obra: Candidato = { ...punto("obra", 0, 0, 0, 1, 40), caja: cajaDeNombre("OBRA", 0, 60, 10) };
    const tapada = { ...punto("tomi", 0, -10, -80), caja: cajaDeNombre("TOMI", 0, 5, 10) };
    const v = etiquetasVisibles([obra, tapada]);
    expect(v.has("obra")).toBe(true);
    expect(v.has("tomi")).toBe(false);
  });

  it("a name over a circle behind it is hidden too, it cannot be read over the photo of the work", () => {
    const atras: Candidato = { ...punto("atras", 0, 0, -80, 0, 40) };
    const adelante = { ...punto("adelante", 0, -10, 80), caja: cajaDeNombre("ADELANTE", 0, 5, 10) };
    expect(etiquetasVisibles([atras, adelante]).has("adelante")).toBe(false);
  });

  it("the name being looked at or chosen shows even if it touches another circle", () => {
    const atras: Candidato = { ...punto("atras", 0, 0, -80, 0, 40) };
    const mirada = { ...punto("mirada", 0, -10, 80, 2), caja: cajaDeNombre("MIRADA", 0, 5, 10) };
    expect(etiquetasVisibles([atras, mirada]).has("mirada")).toBe(true);
  });
});
