// Several people arrive at once and a single account signs for all of them (supabase/functions/_shared/turnos.ts).
import { describe, expect, it, vi } from "vitest";
import { PLAZO, porTurno, seguir, type Entrega, type Intento, type Reloj } from "../../../supabase/functions/_shared/turnos.ts";

/** A clock that jumps from one wait to the next, with an even draw in place of chance. */
function relojFalso() {
  let t = 0;
  let semilla = 7;
  const cola: { cuando: number; seguir: () => void }[] = [];
  const reloj: Reloj = {
    ahora: () => t,
    esperar: (ms) => new Promise<void>((seguir) => cola.push({ cuando: t + ms, seguir })),
    azar: () => (semilla = (semilla * 16807) % 2147483647) / 2147483647,
  };
  const correr = async (todos: Promise<unknown>) => {
    let listo = false;
    void todos.finally(() => (listo = true));
    for (;;) {
      for (let i = 0; i < 20; i++) await Promise.resolve();
      if (listo || !cola.length) return;
      cola.sort((a, b) => a.cuando - b.cuando);
      const sigue = cola.shift()!;
      t = sigue.cuando;
      sigue.seguir();
    }
  };
  return { reloj, correr };
}

/** The network: one transaction of the account at a time, for the 5 seconds a ledger takes. */
function redDeAUna(reloj: Reloj) {
  let ocupada = false;
  let enviadas = 0;
  return {
    enviadas: () => enviadas,
    intentar: async (): Promise<Intento> => {
      if (ocupada) return "ocupada";
      ocupada = true;
      enviadas++;
      await reloj.esperar(5000);
      ocupada = false;
      return { ok: true, hash: String(enviadas) };
    },
  };
}

describe("arrivals at the same time", () => {
  it.each([2, 5])("%i people together all end up registered, once each", async (n) => {
    const { reloj, correr } = relojFalso();
    const red = redDeAUna(reloj);
    const todas = Promise.all(Array.from({ length: n }, () => porTurno(red.intentar, PLAZO, reloj)));
    await correr(todas);
    expect((await todas).every((e) => e.ok)).toBe(true);
    expect(red.enviadas()).toBe(n);
  });

  it("if the account stays busy, it stops trying in time to answer", async () => {
    const { reloj, correr } = relojFalso();
    const pedido = porTurno(async () => "ocupada", PLAZO, reloj);
    await correr(pedido);
    expect(await pedido).toEqual({ ok: false, sinSalir: true, motivo: "busy" });
    expect(reloj.ahora()).toBeLessThan(PLAZO);
  });

  it.each([{ ok: false, duda: true }, { ok: false }, { ok: true, hash: "ab" }] as Entrega[])("with an answer it does not send again: %o", async (e) => {
    const intentar = vi.fn(async () => e);
    expect(await porTurno(intentar)).toEqual(e);
    expect(intentar).toHaveBeenCalledTimes(1);
  });
});

describe("what the network accepted", () => {
  /** What each read answers, in order; the last one repeats. */
  const enOrden = <T,>(...v: T[]) => async () => (v.length > 1 ? v.shift()! : v[0]);
  const nada = (latestLedger: number) => ({ status: "NOT_FOUND", latestLedger });
  const ver = async (transaccion: ReturnType<typeof enOrden<{ status: string; latestLedger: number }>>, cuenta: () => Promise<{ numero: bigint; ledger: number }>) => {
    const { reloj, correr } = relojFalso();
    const fin = seguir({ transaccion, cuenta }, 8n, 25_000, reloj);
    await correr(fin);
    return fin;
  };

  it("if another one used its number, it was lost and can be done again", async () => {
    expect(await ver(enOrden(nada(10), nada(10), nada(11)), enOrden({ numero: 7n, ledger: 10 }, { numero: 8n, ledger: 10 }))).toBe("perdida");
  });

  it("a node that just reached the same ledger may have looked too early, and it is not enough", async () => {
    expect(await ver(enOrden(nada(10)), enOrden({ numero: 8n, ledger: 10 }))).toBe("duda");
    expect(await ver(enOrden(nada(10), nada(10), { status: "SUCCESS", latestLedger: 10 }), enOrden({ numero: 8n, ledger: 10 }))).toBe("SUCCESS");
  });

  it("if the number was used by itself, a late node does not count it as lost", async () => {
    expect(await ver(enOrden(nada(9), nada(9), nada(10), { status: "SUCCESS", latestLedger: 11 }), enOrden({ numero: 8n, ledger: 11 }))).toBe("SUCCESS");
  });

  it("if nobody used its number or the network does not answer, the doubt stays", async () => {
    expect(await ver(enOrden(nada(10)), enOrden({ numero: 7n, ledger: 10 }))).toBe("duda");
    expect(await ver(() => Promise.reject(new Error("503")), () => Promise.reject(new Error("503")))).toBe("duda");
  });
});
