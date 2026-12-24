import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { guardarMiNombre, LARGO_NOMBRE, leerMiNombre } from "../mi-nombre";

const CUENTA = "C" + "A".repeat(55);

describe("the name kept on the device", () => {
  let guardado: Record<string, string>;
  beforeEach(() => {
    guardado = {};
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => guardado[k] ?? null,
      setItem: (k: string, v: string) => void (guardado[k] = v),
      removeItem: (k: string) => void delete guardado[k],
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("is remembered per account, trimmed and never longer than a stamp accepts", () => {
    expect(leerMiNombre(CUENTA)).toBe("");
    guardarMiNombre(CUENTA, "  Marta Ríos  ");
    expect(leerMiNombre(CUENTA)).toBe("Marta Ríos");
    expect(leerMiNombre("G" + "B".repeat(55))).toBe("");
    guardarMiNombre(CUENTA, "x".repeat(200));
    expect(leerMiNombre(CUENTA)).toHaveLength(LARGO_NOMBRE);
  });

  it("is forgotten when it is left empty", () => {
    guardarMiNombre(CUENTA, "Marta");
    guardarMiNombre(CUENTA, "   ");
    expect(leerMiNombre(CUENTA)).toBe("");
    expect(Object.keys(guardado)).toHaveLength(0);
  });

  it("does not break in a browser that keeps nothing", () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    });
    expect(() => guardarMiNombre(CUENTA, "Marta")).not.toThrow();
    expect(leerMiNombre(CUENTA)).toBe("");
  });
});
