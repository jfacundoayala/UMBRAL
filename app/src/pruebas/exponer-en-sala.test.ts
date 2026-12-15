import { describe, expect, it } from "vitest";
import { quienPagaExponer, salaParaElContrato } from "../exponer-en-sala";

const SALA = "ab".repeat(32);
const base = { gratis: false, invitada: false, fondo: 0n, precio: 50_000_000n };

describe("quién paga al exponer una obra", () => {
  it("en un UMBRAL ABIERTO presencial (museo o artista que firmó la muestra) no paga nadie, aunque haya fondo", () => {
    expect(quienPagaExponer({ ...base, gratis: true })).toBe("nadie");
    expect(quienPagaExponer({ ...base, gratis: true, invitada: true, fondo: 99_000_000_000n })).toBe("nadie");
    expect(quienPagaExponer({ ...base, gratis: true, precio: undefined })).toBe("nadie");
  });

  it("sin muestra, si la sala registró la llegada y el fondo alcanza, paga el fondo", () => {
    expect(quienPagaExponer({ ...base, invitada: true, fondo: 50_000_000n })).toBe("fondo");
  });

  it("si el fondo no alcanza, no hay registro o no se leyó el precio, paga la persona (web)", () => {
    expect(quienPagaExponer({ ...base, invitada: true, fondo: 49_999_999n })).toBe("persona");
    expect(quienPagaExponer({ ...base, fondo: 99_000_000_000n })).toBe("persona");
    expect(quienPagaExponer({ ...base, invitada: true, fondo: 1n, precio: undefined })).toBe("persona");
  });

  it("la sala viaja al contrato solo si no paga la persona: exponer en la web va sin sala", () => {
    expect(salaParaElContrato("nadie", SALA)).toBe(SALA);
    expect(salaParaElContrato("fondo", SALA)).toBe(SALA);
    expect(salaParaElContrato("persona", SALA)).toBeUndefined();
    expect(salaParaElContrato("persona", undefined)).toBeUndefined();
  });
});
