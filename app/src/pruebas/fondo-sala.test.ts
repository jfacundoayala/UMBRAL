import { describe, expect, it } from "vitest";
import { estadoDelFondo } from "../fondo-sala";

const enUsdc = (m: bigint) => `${Number(m) / 1e7} USDC`;
const CINCO = 50_000_000n;
const VEINTE = 200_000_000n;

describe("room fund, for the museum", () => {
  it("if it is paying, it only offers to pause it", () => {
    const e = estadoDelFondo({ tope: CINCO, fondo: VEINTE, precio: CINCO }, enUsdc);
    expect(e.texto).toBe("Paga hasta 5 USDC por cada huella de quienes registrás. Quedan 20 USDC.");
    expect(e.acciones).toEqual([{ texto: "Pausar el fondo", tope: 0n }]);
  });

  it("if the price went up, it waits for the museum to accept it", () => {
    const e = estadoDelFondo({ tope: CINCO, fondo: VEINTE, precio: 70_000_000n }, enUsdc);
    expect(e.texto).toMatch(/pasó a 7 USDC y vos aceptaste hasta 5 USDC/);
    expect(e.acciones.map((a) => a.tope)).toEqual([70_000_000n, 0n]);
  });

  it("when paused, it offers to accept today's price and never a larger amount", () => {
    const e = estadoDelFondo({ tope: 0n, fondo: VEINTE, precio: CINCO }, enUsdc);
    expect(e.texto).toMatch(/en pausa/);
    expect(e.acciones).toEqual([{ texto: "Aceptar 5 USDC por huella", tope: CINCO }]);
  });

  it("with no balance the price can be accepted in advance", () => {
    expect(estadoDelFondo({ tope: 0n, fondo: 0n, precio: CINCO }, enUsdc).acciones).toHaveLength(1);
  });
});
