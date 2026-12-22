// Each seal's data for wallets and explorers (api/sello.ts).
import { describe, expect, it } from "vitest";
import { responder } from "../../api/sello.ts";

const SALA = new Uint8Array(32).fill(7);
const sello = { cuenta: "GA", sala: SALA, museo: "GMUSEO", momento: 1_796_287_377n };

describe("datos de una moneda Estuve ahí", () => {
  it("arma nombre, imagen del tema y rasgos", async () => {
    let vuelta = 0;
    const r = await responder("https://umbral.test/api/sello?id=3", async () => (vuelta++ === 0 ? [sello] : [{ nombre: "Encuentro de prueba", tema: "camara" }]));
    expect(r.status).toBe(200);
    const d = await r.json();
    expect(d.name).toBe("Estuve ahí · Encuentro de prueba");
    expect(d.image).toBe("https://umbral.test/monedas/camara.webp");
    expect(d.external_url).toBe("https://umbral.test/sello/3");
    expect(d.attributes).toContainEqual({ trait_type: "Fecha", value: "2026-12-03" });
    expect(d.description).toMatch(/no se puede vender/);
  });

  it("la moneda de una exposición de ejemplo no dice que la entregó un museo", async () => {
    let vuelta = 0;
    const r = await responder("https://umbral.test/api/sello?id=3", async () => (vuelta++ === 0 ? [sello] : [{ nombre: "Ejemplo pensado para la Bienal: tallar en vivo", tema: "bienal" }]));
    const d = await r.json();
    expect(d.description).toMatch(/exposición de ejemplo/);
    expect(d.description).toMatch(/visita de demostración/);
    expect(d.description).not.toMatch(/La entregó el museo/);
  });

  it("sin tema dibujado usa la imagen general", async () => {
    let vuelta = 0;
    const r = await responder("https://umbral.test/api/sello?id=1", async () => (vuelta++ === 0 ? [sello] : [{ nombre: "X", tema: "radio" }]));
    expect((await r.json()).image).toBe("https://umbral.test/og.png");
  });

  it("número malo, moneda que no existe y red caída", async () => {
    expect((await responder("https://umbral.test/api/sello?id=abc", async () => [])).status).toBe(400);
    expect((await responder("https://umbral.test/api/sello?id=0", async () => [])).status).toBe(400);
    expect((await responder("https://umbral.test/api/sello?id=9", async () => [undefined])).status).toBe(404);
    expect((await responder("https://umbral.test/api/sello?id=9", async () => { throw new Error("caída"); })).status).toBe(502);
  });
});
