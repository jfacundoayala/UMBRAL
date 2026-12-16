import { describe, expect, it } from "vitest";
import { quienPagaExponer, salaParaElContrato } from "../exponer-en-sala";

const SALA = "ab".repeat(32);

describe("quién paga al exponer una obra", () => {
  it("en un UMBRAL ABIERTO presencial (museo o artista que firmó la muestra) no paga nadie", () => {
    expect(quienPagaExponer(true)).toBe("nadie");
  });

  it("en cualquier otro caso paga la persona: el fondo de la sala no paga obras", () => {
    expect(quienPagaExponer(false)).toBe("persona");
  });

  it("la sala viaja al contrato solo si no paga la persona: exponer en la web va sin sala", () => {
    expect(salaParaElContrato("nadie", SALA)).toBe(SALA);
    expect(salaParaElContrato("persona", SALA)).toBeUndefined();
    expect(salaParaElContrato("persona", undefined)).toBeUndefined();
  });
});
