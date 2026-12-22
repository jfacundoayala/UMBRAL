// The demo's door (supabase/functions/puerta-demo): who gets registered without anyone from the room.
import { describe, expect, it, vi } from "vitest";
import { AJUSTES, registrar, type Ajustes, type Contador, type Red } from "../../../supabase/functions/puerta-demo/registrar.ts";
import { rutaDe } from "../comun";
import { SALA_DEMO } from "../config";

const CUENTA = `C${"A".repeat(55)}`;
const CODIGO = "c5".repeat(32);
const A: Ajustes = { ...AJUSTES, pruebas: true, lista: true, codigos: [CODIGO] };
function red(o: Partial<Red> = {}): Red & { registrar: ReturnType<typeof vi.fn> } {
  const cuentas = new Map<string, number>();
  return {
    codigoDe: async () => CODIGO,
    registrada: async () => false,
    permitir: async (c: Contador) => {
      const n = (cuentas.get(c.funcion + c.clave) ?? 0) + 1;
      cuentas.set(c.funcion + c.clave, n);
      return n <= c.tope;
    },
    devolver: async (clave: string) => {
      const k = "permitir_por_dia" + clave;
      cuentas.set(k, Math.max((cuentas.get(k) ?? 0) - 1, 0));
    },
    registrar: vi.fn(async () => ({ ok: true as const, hash: "ab" })),
    ...o,
  } as never;
}

describe("demo door", () => {
  it("registers whoever arrives", async () => {
    const r = red();
    expect(await registrar({ cuenta: CUENTA }, "1", r, A)).toEqual({ estado: 200, cuerpo: { registrada: true, hash: "ab" } });
    expect(r.registrar).toHaveBeenCalledWith(CUENTA);
  });

  it("if they were already registered, it sends no other transaction", async () => {
    const r = red({ registrada: async () => true });
    expect(await registrar({ cuenta: CUENTA }, "1", r, A)).toEqual({ estado: 200, cuerpo: { registrada: true, hash: null } });
    expect(r.registrar).not.toHaveBeenCalled();
  });

  it.each([
    ["en la red principal", { cuenta: CUENTA }, {}, { pruebas: false }, 403],
    ["sin la llave de la sala", { cuenta: CUENTA }, {}, { lista: false }, 503],
    ["a una cuenta de billetera", { cuenta: `G${"A".repeat(55)}` }, {}, {}, 400],
    ["sin cuenta", null, {}, {}, 400],
    ["a otro contrato", { cuenta: CUENTA }, { codigoDe: async () => "00".repeat(32) }, {}, 400],
    ["si la base no contesta", { cuenta: CUENTA }, { permitir: async () => null }, {}, 503],
  ] as [string, unknown, Partial<Red>, Partial<Ajustes>, number][])("no registra %s", async (_n, cuerpo, o, a, estado) => {
    const r = red(o);
    expect((await registrar(cuerpo, "1", r, { ...A, ...a })).estado).toBe(estado);
    expect(r.registrar).not.toHaveBeenCalled();
  });

  it("has a limit per account and for everyone", async () => {
    const r = red();
    const estados = [];
    for (let i = 0; i < 6; i++) estados.push((await registrar({ cuenta: CUENTA }, "1", r, A)).estado);
    expect(estados).toEqual([200, 200, 200, 200, 200, 429]);
    const otra = red();
    const letras = "ABCDEFGHIJ";
    const todos = [];
    for (let i = 0; i < 101; i++) todos.push((await registrar({ cuenta: `C${"A".repeat(53)}${letras[Math.floor(i / 10) % 10]}${letras[i % 10]}` }, String(i), otra, A)).estado);
    expect(todos.filter((e) => e === 200)).toHaveLength(100);
    expect(todos.at(-1)).toBe(429);
  });

  it("if the answer was lost, it looks at the network before giving an error", async () => {
    let salio = false;
    const perdida = red({ registrada: async () => salio, registrar: async () => ((salio = true), { ok: false as const, duda: true }) });
    expect((await registrar({ cuenta: CUENTA }, "1", perdida, A)).estado).toBe(200);
    expect((await registrar({ cuenta: CUENTA }, "1", red({ registrar: async () => ({ ok: false, duda: true }) }), A)).estado).toBe(504);
    expect((await registrar({ cuenta: CUENTA }, "1", red({ registrar: async () => ({ ok: false }) }), A)).estado).toBe(502);
  });

  it("a registration that never went out does not take anyone else's place", async () => {
    const otra = `C${"B".repeat(55)}`;
    const uno = { ...A, porDia: 1 };
    const r = red({ registrar: vi.fn<Red["registrar"]>(async () => ({ ok: true, hash: "ab" })).mockResolvedValueOnce({ ok: false, sinSalir: true }) });
    expect((await registrar({ cuenta: CUENTA }, "1", r, uno)).estado).toBe(502);
    expect((await registrar({ cuenta: otra }, "1", r, uno)).estado).toBe(200);
    // Also when the second look finds them registered by another request of theirs: the place was not used.
    let veces = 0;
    const doble = red({ registrada: async () => ++veces === 2, registrar: vi.fn<Red["registrar"]>(async () => ({ ok: true, hash: "ab" })).mockResolvedValueOnce({ ok: false, sinSalir: true }) });
    expect(await registrar({ cuenta: CUENTA }, "1", doble, uno)).toEqual({ estado: 200, cuerpo: { registrada: true, hash: null } });
    expect((await registrar({ cuenta: otra }, "1", doble, uno)).estado).toBe(200);
    // The same when the second look at the network fails.
    let miradas = 0;
    const sinRed = red({ registrada: async () => (++miradas % 2 === 0 ? Promise.reject(new Error("sin red")) : false), registrar: vi.fn<Red["registrar"]>(async () => ({ ok: true, hash: "ab" })).mockResolvedValueOnce({ ok: false, sinSalir: true }) });
    expect((await registrar({ cuenta: CUENTA }, "1", sinRed, uno)).estado).toBe(502);
    expect((await registrar({ cuenta: otra }, "1", sinRed, uno)).estado).toBe(200);
    // One that failed on the network did cost a fee, so its place stays used.
    const cara = red({ registrar: vi.fn<Red["registrar"]>(async () => ({ ok: true, hash: "ab" })).mockResolvedValueOnce({ ok: false }) });
    expect((await registrar({ cuenta: CUENTA }, "1", cara, uno)).estado).toBe(502);
    expect((await registrar({ cuenta: otra }, "1", cara, uno)).estado).toBe(429);
  });

  it("whoever failed the first time is not told they are already registered", async () => {
    let veces = 0;
    const r = red({ registrar: async () => (++veces === 1 ? { ok: false as const } : { ok: true as const, hash: "ab" }) });
    expect((await registrar({ cuenta: CUENTA }, "1", r, A)).estado).toBe(502);
    expect((await registrar({ cuenta: CUENTA }, "1", r, A)).estado).toBe(200);
  });

  it("the short address leads to that room", () => {
    expect(rutaDe("/demo")).toEqual({ pantalla: "codigo", sala: SALA_DEMO });
  });
});
