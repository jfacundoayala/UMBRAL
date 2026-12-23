import { describe, expect, it } from "vitest";
import { quienPagaExponer, salaParaElContrato } from "../exponer-en-sala";

const SALA = "ab".repeat(32);

describe("who pays when a work is exhibited", () => {
  it("in an in-person UMBRAL ABIERTO (museum, or artist who signed the exhibition) nobody pays", () => {
    expect(quienPagaExponer(true)).toBe("nadie");
  });

  it("in any other case the person pays, the room fund does not pay for works", () => {
    expect(quienPagaExponer(false)).toBe("persona");
  });

  it("the room goes to the contract only if the person does not pay, exhibiting on the web goes with no room", () => {
    expect(salaParaElContrato("nadie", SALA)).toBe(SALA);
    expect(salaParaElContrato("persona", SALA)).toBeUndefined();
    expect(salaParaElContrato("persona", undefined)).toBeUndefined();
  });
});
