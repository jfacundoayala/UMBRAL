import { describe, expect, it } from "vitest";
import { estadoDelFondo } from "../fondo-sala";

const enDolares = (m: bigint) => `${Number(m) / 1e7} dólares`;
const CINCO = 50_000_000n;
const VEINTE = 200_000_000n;

describe("fondo de la sala, para el museo", () => {
  it("si paga, solo ofrece pausarlo", () => {
    const e = estadoDelFondo({ tope: CINCO, fondo: VEINTE, precio: CINCO }, enDolares);
    expect(e.texto).toBe("Paga hasta 5 dólares por cada huella de quienes registrás. Quedan 20 dólares.");
    expect(e.acciones).toEqual([{ texto: "Pausar el fondo", tope: 0n }]);
  });

  it("si el precio subió, espera a que el museo lo acepte", () => {
    const e = estadoDelFondo({ tope: CINCO, fondo: VEINTE, precio: 70_000_000n }, enDolares);
    expect(e.texto).toMatch(/pasó a 7 dólares y vos aceptaste hasta 5 dólares/);
    expect(e.acciones.map((a) => a.tope)).toEqual([70_000_000n, 0n]);
  });

  it("en pausa, ofrece aceptar el precio de hoy y nunca un monto mayor", () => {
    const e = estadoDelFondo({ tope: 0n, fondo: VEINTE, precio: CINCO }, enDolares);
    expect(e.texto).toMatch(/en pausa/);
    expect(e.acciones).toEqual([{ texto: "Aceptar 5 dólares por huella", tope: CINCO }]);
  });

  it("sin saldo se puede aceptar el precio por adelantado", () => {
    expect(estadoDelFondo({ tope: 0n, fondo: 0n, precio: CINCO }, enDolares).acciones).toHaveLength(1);
  });
});
