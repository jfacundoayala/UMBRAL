import { describe, expect, it } from "vitest";
import { aMinimas, aTexto, funcionParaMonto, leerMonto, repartirMonto } from "../monto-huella";

const CINCO = 50_000_000n; // 5 USDC with 7 decimals, the price read from the contract on the test network

describe("monto de una huella", () => {
  it("lee montos con coma o punto, hasta 7 decimales", () => {
    expect(aMinimas("5")).toBe(CINCO);
    expect(aMinimas("5,01")).toBe(50_100_000n);
    expect(aMinimas("5.10")).toBe(51_000_000n);
    expect(aMinimas("60")).toBe(600_000_000n);
    expect(aMinimas("100")).toBe(1_000_000_000n);
    expect(aMinimas("5,0000001")).toBe(50_000_001n);
    expect(aMinimas(" 7,5 ")).toBe(75_000_000n);
  });

  it("rechaza lo que no es un número simple", () => {
    for (const malo of ["", "abc", "-5", "5,00000001", "1.000,50", "5e3", "5 dólares", "+6"]) {
      expect(aMinimas(malo)).toBeNull();
    }
  });

  it("acepta el mínimo y cualquier monto mayor, sin tope", () => {
    expect(leerMonto("5", CINCO, "5 dólares")).toEqual({ ok: true, minimas: CINCO });
    expect(leerMonto("5,01", CINCO, "5 dólares")).toEqual({ ok: true, minimas: 50_100_000n });
    expect(leerMonto("1000000", CINCO, "5 dólares").ok).toBe(true);
  });

  it("no deja menos que el mínimo", () => {
    const r = leerMonto("4,99", CINCO, "5 dólares");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.motivo).toMatch(/mínimo es 5 dólares/);
    expect(leerMonto("0", CINCO, "5 dólares").ok).toBe(false);
    expect(leerMonto("", CINCO, "5 dólares").ok).toBe(false);
  });

  it("muestra el monto en el campo sin ceros de más", () => {
    expect(aTexto(CINCO)).toBe("5");
    expect(aTexto(51_000_000n)).toBe("5,1");
    expect(aTexto(50_100_000n)).toBe("5,01");
  });

  it("reparte como el contrato: cada parte para abajo y el resto a UMBRAL", () => {
    // In an exhibition: 35% artist, 35% room, 30% UMBRAL.
    const r = repartirMonto(600_000_000n, { artista: 35, institucion: 35, umbral: 30 });
    expect(r).toEqual({ artista: 210_000_000n, institucion: 210_000_000n, umbral: 180_000_000n });
    // Outside an exhibition, 65% / 35%, with an amount that does not divide evenly.
    const f = repartirMonto(50_100_001n, { artista: 65, institucion: 0, umbral: 35 });
    expect(f.artista).toBe(32_565_000n);
    expect(f.institucion).toBe(0n);
    expect(f.artista + f.institucion + f.umbral).toBe(50_100_001n);
  });

  it("con el monto justo usa comentar; con más, comentar_con_monto", () => {
    expect(funcionParaMonto(CINCO, CINCO)).toBe("comentar");
    expect(funcionParaMonto(50_000_001n, CINCO)).toBe("comentar_con_monto");
  });
});
