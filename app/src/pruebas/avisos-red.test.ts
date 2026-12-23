import { describe, expect, it } from "vitest";
import { textoCambio, textoFirmas, textoTope, ULTIMO_CAMBIO } from "../avisos-red";
import { firmasNecesarias } from "../umbral";

const MULTIFIRMA = "GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7";
const enUsdc = (m: bigint) => `${Number(m) / 1e7} USDC`;

describe("announced changes", () => {
  it("explains a change of admin that can already be applied", () => {
    const t = textoCambio({ contrato: "umbral", tipo: "Admin", valor: MULTIFIRMA, desde: 100, hasta: 200 }, 150);
    expect(t).toMatch(/pasar la administración del registro de huellas a la cuenta GAEE…K5F7/);
    // The date shows even when the change can already be applied: 100 seconds after 1 Jan 1970, in Argentina.
    expect(t).toMatch(/Ya se puede aplicar, desde el 31 de diciembre de 1969/);
  });

  it("explains the artist's share and when it can be applied", () => {
    const t = textoCambio({ contrato: "umbral", tipo: "ParteAutor", valor: 70, desde: 2_000_000_000 }, 0);
    expect(t).toMatch(/70%/);
    expect(t).toMatch(/Se puede aplicar desde el/);
  });

  it("names the seal contract", () => {
    expect(textoCambio({ contrato: "sellos", tipo: "Codigo", valor: "abcdef0123456789", desde: 0 }, 1)).toMatch(/contrato de las monedas/);
  });
});

describe("cap of a room fund", () => {
  it("shows the cap and what is left", () => {
    expect(textoTope(50_000_000n, 200_000_000n, enUsdc)).toBe("Paga hasta 5 USDC por huella. Quedan 20 USDC.");
  });
  it("with a cap of 0 the fund is paused", () => {
    expect(textoTope(0n, 100_000_000n, enUsdc)).toMatch(/en pausa/);
    expect(textoTope(0n, 0n, enUsdc)).toBe("Sin fondo para invitar.");
  });
});

describe("signatures an account needs", () => {
  it("a regular account needs one", () => {
    expect(firmasNecesarias(0, [1])).toBe(1);
  });
  it("a 2-of-3 multisig needs two", () => {
    // Three signatures of weight 1, threshold 2, and the original key at 0.
    expect(firmasNecesarias(2, [1, 1, 1, 0])).toBe(2);
  });
  it("if the signatures do not reach the threshold, it gives null", () => {
    expect(firmasNecesarias(3, [1, 1])).toBeNull();
  });
});

describe("who signs and what came last", () => {
  it("says how many signatures are needed, and nothing if it could not be read", () => {
    expect(textoFirmas(2)).toMatch(/hacen falta 2 firmas/);
    expect(textoFirmas(1)).not.toMatch(/hacen falta/);
    expect(textoFirmas(null)).toBe("");
  });
  it("the latest change carries a complete receipt", () => {
    expect(ULTIMO_CAMBIO.comprobante).toMatch(/^[0-9a-f]{64}$/);
  });
});
