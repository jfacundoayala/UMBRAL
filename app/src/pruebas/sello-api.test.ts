// Each seal's data for wallets and explorers (api/sello.ts).
import { describe, expect, it } from "vitest";
import { responder } from "../../api/sello.ts";

const SALA = new Uint8Array(32).fill(7);
const sello = { cuenta: "GA", sala: SALA, museo: "GMUSEO", momento: 1_796_287_377n };

describe("data of an \"Estuve ahí\" seal", () => {
  it("builds the name, the image of the theme and the traits", async () => {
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

  it("the seal of a sample exhibition does not say a museum gave it", async () => {
    let vuelta = 0;
    const r = await responder("https://umbral.test/api/sello?id=3", async () => (vuelta++ === 0 ? [sello] : [{ nombre: "Ejemplo pensado para la Bienal: tallar en vivo", tema: "bienal" }]));
    const d = await r.json();
    expect(d.description).toMatch(/exposición de ejemplo/);
    expect(d.description).toMatch(/visita de demostración/);
    expect(d.description).not.toMatch(/La entregó el museo/);
  });

  it("with no drawn theme it uses the general image", async () => {
    let vuelta = 0;
    const r = await responder("https://umbral.test/api/sello?id=1", async () => (vuelta++ === 0 ? [sello] : [{ nombre: "X", tema: "radio" }]));
    expect((await r.json()).image).toBe("https://umbral.test/og.png");
  });

  it("bad number, seal that does not exist and network down", async () => {
    expect((await responder("https://umbral.test/api/sello?id=abc", async () => [])).status).toBe(400);
    expect((await responder("https://umbral.test/api/sello?id=0", async () => [])).status).toBe(400);
    expect((await responder("https://umbral.test/api/sello?id=9", async () => [undefined])).status).toBe(404);
    expect((await responder("https://umbral.test/api/sello?id=9", async () => { throw new Error("caída"); })).status).toBe(502);
  });
});
