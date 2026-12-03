import { describe, expect, it } from "vitest";
import { claveSellos, leerDatos, tandasDeIds } from "../umbral";

describe("tandasDeIds", () => {
  it("lee de los más nuevos a los más viejos, en tandas", () => {
    expect(tandasDeIds(5, 300, 2)).toEqual([[5, 4], [3, 2], [1]]);
  });

  it("se queda con los últimos del tope", () => {
    const t = tandasDeIds(1000);
    // Dos consultas en lote de hasta 200.
    expect(t).toHaveLength(2);
    expect(t.every((x) => x.length <= 200)).toBe(true);
    expect(t[0][0]).toBe(1000);
    expect(t.at(-1)?.at(-1)).toBe(701);
  });

  it("arma las claves del contrato de sellos y lee en lote, en orden", async () => {
    const { xdr } = await import("@stellar/stellar-sdk");
    const pedidos: number[] = [];
    const servidor = {
      getLedgerEntries: async (...llaves: unknown[]) => {
        pedidos.push(llaves.length);
        // Solo existe el dato de la segunda llave de cada consulta.
        return { latestLedger: 1, entries: [{ key: llaves[1], val: { contractData: { val: xdr.ScVal.scvU32(7) } } }] };
      },
    };
    const claves = Array.from({ length: 250 }, (_, i) => claveSellos("Asistentes", xdr.ScVal.scvU32(i)));
    const v = await leerDatos("CAV7E3EVUUQ74JHFDRQOSUV57WRKJJC5QPSJ4IDGLM3TO57Q5WFILOQH", claves, servidor as never);
    expect(pedidos).toEqual([200, 50]);
    expect(v[1]).toBe(7);
    expect(v[201]).toBe(7);
    expect(v[0]).toBeUndefined();
    expect(v).toHaveLength(250);
  });

  it("sin NFT no lee nada", () => {
    expect(tandasDeIds(0)).toEqual([]);
  });
});
