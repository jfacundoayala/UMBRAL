import { describe, expect, it } from "vitest";
import { claveSellos, leerDatos, tandasDeIds } from "../umbral";

describe("tandasDeIds", () => {
  it("reads from the newest to the oldest, in batches", () => {
    expect(tandasDeIds(5, 300, 2)).toEqual([[5, 4], [3, 2], [1]]);
  });

  it("keeps the last ones up to the cap", () => {
    const t = tandasDeIds(1000);
    // Two batch queries of up to 200.
    expect(t).toHaveLength(2);
    expect(t.every((x) => x.length <= 200)).toBe(true);
    expect(t[0][0]).toBe(1000);
    expect(t.at(-1)?.at(-1)).toBe(701);
  });

  it("builds the keys of the seal contract and reads in a batch, in order", async () => {
    const { xdr } = await import("@stellar/stellar-sdk");
    const pedidos: number[] = [];
    const servidor = {
      getLedgerEntries: async (...llaves: unknown[]) => {
        pedidos.push(llaves.length);
        // Only the second key of each query has data.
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

  it("with no NFT it reads nothing", () => {
    expect(tandasDeIds(0)).toEqual([]);
  });
});
