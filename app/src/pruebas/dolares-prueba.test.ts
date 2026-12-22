// Test dollars for accounts opened with the phone (supabase/functions/dolares-prueba): who gets them and how many times.
import { describe, expect, it, vi } from "vitest";
import { AJUSTES, dar, type Ajustes, type Contador, type Red } from "../../../supabase/functions/dolares-prueba/dar.ts";

const CUENTA = `C${"A".repeat(55)}`;
const CODIGO = "c5".repeat(32);
const A: Ajustes = { ...AJUSTES, pruebas: true, codigos: [CODIGO] };
function red(o: Partial<Red> = {}): Red & { entregar: ReturnType<typeof vi.fn> } {
  const cuentas = new Map<string, number>();
  return {
    codigoDe: async () => CODIGO,
    saldoDe: async () => 0n,
    quedan: async () => 1_000_000_000n,
    permitir: async (c: Contador) => {
      const n = (cuentas.get(c.funcion + c.clave) ?? 0) + 1;
      cuentas.set(c.funcion + c.clave, n);
      return n <= c.tope;
    },
    devolver: async (clave: string) => {
      const k = "permitir_por_dia" + clave;
      cuentas.set(k, Math.max((cuentas.get(k) ?? 0) - 1, 0));
    },
    entregar: vi.fn(async () => ({ ok: true as const, hash: "ab" })),
    ...o,
  } as never;
}

describe("test dollars", () => {
  it("loads 10 once per day and per account", async () => {
    const r = red();
    expect(await dar({ cuenta: CUENTA }, "1", r, A)).toEqual({ estado: 200, cuerpo: { hash: "ab" } });
    expect(r.entregar).toHaveBeenCalledWith(CUENTA, 100_000_000n);
    expect((await dar({ cuenta: CUENTA }, "2", r, A)).estado).toBe(429);
    expect(r.entregar).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["en la red principal", { cuenta: CUENTA }, {}, { pruebas: false }, 403],
    ["a una cuenta de billetera", { cuenta: `G${"A".repeat(55)}` }, {}, {}, 400],
    ["sin cuenta", null, {}, {}, 400],
    ["a otro contrato", { cuenta: CUENTA }, { codigoDe: async () => "00".repeat(32) }, {}, 400],
    ["a una cuenta que no existe", { cuenta: CUENTA }, { codigoDe: async () => null }, {}, 400],
    ["a quien ya tiene", { cuenta: CUENTA }, { saldoDe: async () => 100_000_000n }, {}, 409],
    ["si no queda", { cuenta: CUENTA }, { quedan: async () => 1n }, {}, 503],
    ["si la base no contesta", { cuenta: CUENTA }, { permitir: async () => null }, {}, 503],
  ] as [string, unknown, Partial<Red>, Partial<Ajustes>, number][])("no carga %s", async (_n, cuerpo, o, a, estado) => {
    const r = red(o);
    expect((await dar(cuerpo, "1", r, { ...A, ...a })).estado).toBe(estado);
    expect(r.entregar).not.toHaveBeenCalled();
  });

  it("a load that never went out does not use up the day's load", async () => {
    const entregar = vi.fn<Red["entregar"]>(async () => ({ ok: true, hash: "ab" })).mockResolvedValueOnce({ ok: false, sinSalir: true });
    const r = red({ entregar });
    expect((await dar({ cuenta: CUENTA }, "1", r, A)).estado).toBe(502);
    expect(await dar({ cuenta: CUENTA }, "1", r, A)).toEqual({ estado: 200, cuerpo: { hash: "ab" } });
    expect((await dar({ cuenta: CUENTA }, "1", r, A)).estado).toBe(429);
  });

  it("a load in doubt or that failed on the network does count", async () => {
    for (const falla of [{ ok: false as const, duda: true }, { ok: false as const }]) {
      const r = red({ entregar: vi.fn(async () => falla) });
      await dar({ cuenta: CUENTA }, "1", r, A);
      expect((await dar({ cuenta: CUENTA }, "1", r, A)).estado).toBe(429);
      expect(r.entregar).toHaveBeenCalledTimes(1);
    }
  });

  it("whoever was stopped by the connection limit keeps their load", async () => {
    const r = red();
    const otra = `C${"B".repeat(55)}`;
    const uno = { ...A, porIpDia: 1 };
    expect((await dar({ cuenta: CUENTA }, "1", r, uno)).estado).toBe(200);
    expect((await dar({ cuenta: otra }, "1", r, uno)).estado).toBe(429);
    expect((await dar({ cuenta: otra }, "2", r, uno)).estado).toBe(200);
  });

  it("if the network gives no clear answer, it says it may take a while", async () => {
    expect((await dar({ cuenta: CUENTA }, "1", red({ entregar: async () => ({ ok: false, duda: true }) }), A)).estado).toBe(504);
  });
});
