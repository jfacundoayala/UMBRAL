import { describe, expect, it } from "vitest";
import { tandasDeIds } from "../umbral";

describe("tandasDeIds", () => {
  it("lee de los más nuevos a los más viejos, en tandas", () => {
    expect(tandasDeIds(5, 300, 2)).toEqual([[5, 4], [3, 2], [1]]);
  });

  it("se queda con los últimos del tope", () => {
    const t = tandasDeIds(1000);
    expect(t).toHaveLength(15);
    expect(t.every((x) => x.length <= 20)).toBe(true);
    expect(t[0][0]).toBe(1000);
    expect(t.at(-1)?.at(-1)).toBe(701);
  });

  it("sin NFT no lee nada", () => {
    expect(tandasDeIds(0)).toEqual([]);
  });
});
