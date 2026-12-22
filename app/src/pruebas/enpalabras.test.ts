import { beforeEach, describe, expect, it, vi } from "vitest";
import { enPalabras } from "../umbral";

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const msg = (e: unknown) => enPalabras(e).message;

describe("enPalabras", () => {
  it("contract #14, the price changed", () => {
    expect(msg(new Error("HostError: Error(Contract, #14)"))).toMatch(/precio cambió/);
  });

  it("contract #1 and #7 with their text", () => {
    expect(msg(new Error("Error(Contract, #1)"))).toBe("Ya dejaste esta huella.");
    expect(msg(new Error("Error(Contract, #7)"))).toBe("No tenés nada para cobrar.");
  });

  it("contract #13 (trustline) and #10 (balance)", () => {
    expect(msg(new Error("Error(Contract, #13)"))).toMatch(/todavía no tiene USDC/);
    expect(msg(new Error("Error(Contract, #10)"))).toMatch(/saldo/);
  });

  it("missing trustline", () => {
    expect(msg(new Error("trustline entry is missing for account"))).toMatch(/todavía no tiene USDC/);
  });

  it("insufficient balance", () => {
    expect(msg(new Error("balance is not sufficient"))).toMatch(/saldo/);
    expect(msg(new Error("tx_insufficient_balance"))).toMatch(/saldo/);
    expect(msg(new Error("op_underfunded"))).toMatch(/saldo/);
  });

  it("account that does not exist", () => {
    expect(msg(new Error("account not found"))).toMatch(/todavía no está activa/);
  });

  it("cancelling the signature", () => {
    expect(msg(new Error("User declined access"))).toMatch(/Cancelaste/);
    expect(msg(new Error("The user rejected the request"))).toMatch(/Cancelaste/);
    expect(msg(new Error("Modal closed"))).toMatch(/Cancelaste/);
    expect(msg({ code: -1, message: "User declined access" })).toMatch(/Cancelaste/);
  });

  it("network down", () => {
    expect(msg(new Error("Failed to fetch"))).toMatch(/No pudimos conectarnos/);
    expect(msg(new Error("NetworkError when attempting to fetch resource"))).toMatch(/No pudimos conectarnos/);
    expect(msg(new Error("request timed out"))).toMatch(/No pudimos conectarnos/);
  });

  it("unknown technical error, generic message and it stays in the console", () => {
    expect(msg(new Error("HostError: Error(WasmVm, InvalidAction)"))).toMatch(/No se pudo completar la acción/);
    expect(console.error).toHaveBeenCalled();
  });

  it("a contract code with no translation falls back to the generic message", () => {
    expect(msg(new Error("Error(Contract, #99)"))).toMatch(/No se pudo completar la acción/);
  });

  it("a short, readable message is left as it is", () => {
    expect(msg(new Error("Algo raro"))).toBe("Algo raro");
  });

  it("accepts values that are not an Error", () => {
    expect(msg("Failed to fetch")).toMatch(/No pudimos conectarnos/);
    expect(enPalabras("texto suelto")).toBeInstanceOf(Error);
  });
});
