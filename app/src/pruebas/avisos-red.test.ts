import { describe, expect, it } from "vitest";
import { textoCambio, textoFirmas, textoTope, ULTIMO_CAMBIO } from "../avisos-red";
import { firmasNecesarias } from "../umbral";

const MULTIFIRMA = "GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7";
const enUsdc = (m: bigint) => `${Number(m) / 1e7} USDC`;

describe("cambios anunciados", () => {
  it("explica un cambio de administrador que ya se puede aplicar", () => {
    const t = textoCambio({ contrato: "umbral", tipo: "Admin", valor: MULTIFIRMA, desde: 100, hasta: 200 }, 150);
    expect(t).toMatch(/pasar la administración del registro de huellas a la cuenta GAEE…K5F7/);
    expect(t).toMatch(/Ya se puede aplicar/);
  });

  it("explica la parte del artista y cuándo se puede aplicar", () => {
    const t = textoCambio({ contrato: "umbral", tipo: "ParteAutor", valor: 70, desde: 2_000_000_000 }, 0);
    expect(t).toMatch(/70%/);
    expect(t).toMatch(/Se puede aplicar desde el/);
  });

  it("nombra el contrato de las monedas", () => {
    expect(textoCambio({ contrato: "sellos", tipo: "Codigo", valor: "abcdef0123456789", desde: 0 }, 1)).toMatch(/contrato de las monedas/);
  });
});

describe("tope del fondo de una sala", () => {
  it("muestra el tope y lo que queda", () => {
    expect(textoTope(50_000_000n, 200_000_000n, enUsdc)).toBe("Paga hasta 5 USDC por huella. Quedan 20 USDC.");
  });
  it("con tope 0 el fondo está en pausa", () => {
    expect(textoTope(0n, 100_000_000n, enUsdc)).toMatch(/en pausa/);
    expect(textoTope(0n, 0n, enUsdc)).toBe("Sin fondo para invitar.");
  });
});

describe("firmas que pide una cuenta", () => {
  it("una cuenta común pide una", () => {
    expect(firmasNecesarias(0, [1])).toBe(1);
  });
  it("una multifirma 2 de 3 pide dos", () => {
    // Three signatures of weight 1, threshold 2, and the original key at 0.
    expect(firmasNecesarias(2, [1, 1, 1, 0])).toBe(2);
  });
  it("si las firmas no alcanzan el umbral, da null", () => {
    expect(firmasNecesarias(3, [1, 1])).toBeNull();
  });
});

describe("quién firma y qué fue lo último", () => {
  it("dice cuántas firmas hacen falta, y nada si no se pudo leer", () => {
    expect(textoFirmas(2)).toMatch(/hacen falta 2 firmas/);
    expect(textoFirmas(1)).not.toMatch(/hacen falta/);
    expect(textoFirmas(null)).toBe("");
  });
  it("el último cambio lleva un comprobante completo", () => {
    expect(ULTIMO_CAMBIO.comprobante).toMatch(/^[0-9a-f]{64}$/);
  });
});
