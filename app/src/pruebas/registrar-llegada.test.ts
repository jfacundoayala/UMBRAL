import { describe, expect, it, vi } from "vitest";
import { registrarLlegada, type RedEncuentro } from "../codigo-encuentro";

const SALA = "ab".repeat(32);
const G = "GAUUBHLF6KMFVJS2YK2WNLAFFAVKIAMJQJ34DZUJNZMJOW5SH7BZIMMB";

function red(o: { moneda?: number | null; invitada?: boolean; encuentro?: boolean } = {}) {
  return {
    haySellos: () => true,
    encuentro: vi.fn(async () => (o.encuentro === false ? null : { nombre: "x" })),
    selloEn: vi.fn(async () => o.moneda ?? null),
    invitacion: vi.fn(async () => ({ invitada: !!o.invitada })),
    registrarLlegada: vi.fn(async () => ({ enlace: "https://comprobante" })),
    emitirSello: vi.fn(async () => ({ id: 7, yaLoTenia: false })),
  } satisfies RedEncuentro;
}

describe("registrarLlegada", () => {
  it("si ya tiene la moneda de este encuentro no la registra de nuevo ni emite otra", async () => {
    const r = red({ moneda: 3, invitada: false });
    const l = await registrarLlegada(r, SALA, G);
    expect(l).toEqual({ cuenta: G, enlace: null, nft: 3, yaLoTenia: true, repetida: true });
    expect(r.registrarLlegada).not.toHaveBeenCalled();
    expect(r.emitirSello).not.toHaveBeenCalled();
  });

  it("si llega por primera vez la registra y le emite la moneda", async () => {
    const r = red();
    const avisos: unknown[] = [];
    const l = await registrarLlegada(r, SALA, G, (x) => avisos.push(x));
    expect(r.registrarLlegada).toHaveBeenCalledOnce();
    expect(avisos).toEqual([{ cuenta: G, enlace: "https://comprobante", nft: null }]);
    expect(l).toEqual({ cuenta: G, enlace: "https://comprobante", nft: 7, yaLoTenia: false });
  });

  it("a una cuenta del celular la registra y le deja la moneda para que la reciba ella", async () => {
    const r = red();
    const C = `C${"A".repeat(55)}`;
    expect(await registrarLlegada(r, SALA, C)).toEqual({ cuenta: C, enlace: "https://comprobante", nft: null, laRecibe: true });
    expect(r.emitirSello).not.toHaveBeenCalled();
  });

  it("si ya estaba registrada y sin usar, solo falta la moneda", async () => {
    const r = red({ invitada: true });
    const l = await registrarLlegada(r, SALA, G);
    expect(r.registrarLlegada).not.toHaveBeenCalled();
    expect(l.nft).toBe(7);
  });

  it("sala sin encuentro habilitado: solo registra", async () => {
    const r = red({ encuentro: false });
    const l = await registrarLlegada(r, SALA, G);
    expect(r.selloEn).not.toHaveBeenCalled();
    expect(r.emitirSello).not.toHaveBeenCalled();
    expect(l.nft).toBeNull();
  });
});
