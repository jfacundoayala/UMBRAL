// A work is never seen twice, neither in The sky nor in the home-page strip.
import { describe, expect, it } from "vitest";
import { deLasPruebas, sinRepetidas } from "../base";
import { idsDePortada, OBRAS_DE_PORTADA } from "../portadaObras";

const obra = (id: string, titulo: string, nombre: string, recibido: string) => ({ id: id.repeat(64), titulo, nombre, recibido });

describe("sinRepetidas", () => {
  it("of two works with the same title and the same signature, the newest stays", () => {
    const vieja = obra("a", "Entre raíces", "Lucía", "2026-11-27T10:00:00Z");
    const nueva = obra("b", "Entre raíces", "Lucía", "2026-11-28T10:00:00Z");
    expect(sinRepetidas([vieja, nueva])).toEqual([nueva]);
    expect(sinRepetidas([nueva, vieja])).toEqual([nueva]);
  });

  it("uppercase, extra spaces and how the accent was typed do not matter", () => {
    const vieja = obra("a", "  entre   RAÍCES ", "lucía", "2026-11-27T10:00:00Z");
    const nueva = obra("b", "Entre raíces", "Lucía", "2026-11-28T10:00:00Z");
    expect(sinRepetidas([vieja, nueva])).toEqual([nueva]);
  });

  it("same title by another person, or same person with another title, are different works", () => {
    const lista = [
      obra("a", "Sin título", "Lucía", "2026-11-28T10:00:00Z"),
      obra("b", "Sin título", "Mirta", "2026-11-28T10:01:00Z"),
      obra("c", "Otra", "Lucía", "2026-11-28T10:02:00Z"),
    ];
    expect(sinRepetidas(lista)).toEqual(lista);
  });

  it("keeps the order of those that stay (most stamps first, for example)", () => {
    const a = obra("a", "Uno", "Ana", "2026-11-28T10:00:00Z");
    const b1 = obra("b", "Dos", "Beto", "2026-11-27T10:00:00Z");
    const c = obra("c", "Tres", "Caro", "2026-11-28T09:00:00Z");
    const b2 = obra("d", "Dos", "Beto", "2026-11-28T11:00:00Z");
    expect(sinRepetidas([a, b1, c, b2]).map((h) => h.id[0])).toEqual(["a", "c", "d"]);
  });

  it("three seedings of the same work leave only one", () => {
    const tres = ["2026-11-26", "2026-11-28", "2026-11-27"].map((d, i) => obra("abc"[i], "Lluvia en el techo de chapa", "Sol", `${d}T10:00:00Z`));
    expect(sinRepetidas(tres).map((h) => h.id[0])).toEqual(["b"]);
  });
});

describe("the strip on the home page", () => {
  it("it is six works with different titles", () => {
    expect(OBRAS_DE_PORTADA).toHaveLength(6);
    expect(new Set(OBRAS_DE_PORTADA.map((o) => o.titulo.toLowerCase())).size).toBe(6);
    expect(new Set(OBRAS_DE_PORTADA.map((o) => o.disciplina)).size).toBe(6);
  });

  const entradas = [
    { id: "a".repeat(64), disciplina: "Escultura", titulo: "Entre raíces" },
    { disciplina: "Museo", titulo: "La escalinata del museo" },
  ];

  it("uses the written id if the work is still in the collection", () => {
    const ids = idsDePortada(entradas, [{ id: "a".repeat(64), titulo: "Entre raíces" }]);
    expect(ids.get("Entre raíces")).toBe("a".repeat(64));
  });

  it("after seeding again, it finds the work by its title even if the id is another", () => {
    const ids = idsDePortada(entradas, [
      { id: "c".repeat(64), titulo: "Entre raíces" },
      { id: "d".repeat(64), titulo: "La escalinata del museo" },
    ]);
    expect(ids.get("Entre raíces")).toBe("c".repeat(64));
    expect(ids.get("La escalinata del museo")).toBe("d".repeat(64));
  });

  it("a work with no id that is not published yet takes no card", () => {
    const ids = idsDePortada(entradas, []);
    expect([...ids.keys()]).toEqual(["Entre raíces"]);
  });

  it("if a chosen one is not published, another work from the collection takes its place, those with a photo first", () => {
    const ids = idsDePortada(entradas, [
      { id: "a".repeat(64), titulo: "Entre raíces", foto_ruta: "x" },
      { id: "e".repeat(64), titulo: "Solo texto", foto_ruta: null },
      { id: "f".repeat(64), titulo: "Con foto", foto_ruta: "y" },
    ]);
    expect([...ids]).toEqual([
      ["Entre raíces", "a".repeat(64)],
      ["Con foto", "f".repeat(64)],
    ]);
  });

  it("two entries never point to the same work", () => {
    const dobles = [...entradas, { disciplina: "Arte", titulo: "entre raíces" }];
    const ids = idsDePortada(dobles, [{ id: "c".repeat(64), titulo: "Entre raíces" }]);
    expect([...ids.values()]).toEqual(["c".repeat(64)]);
  });
});

describe("deLasPruebas", () => {
  it("recognizes the works signed by the automated tests", () => {
    expect(deLasPruebas({ nombre: "Artista de prueba" })).toBe(true);
    expect(deLasPruebas({ nombre: " visitante de prueba " })).toBe(true);
    expect(deLasPruebas({ nombre: "Inés Cabrera" })).toBe(false);
    expect(deLasPruebas({ nombre: null })).toBe(false);
  });
});
