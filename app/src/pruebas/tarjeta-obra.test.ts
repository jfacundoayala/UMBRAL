import { describe, expect, it } from "vitest";
import { recortar, responder } from "../../api/obra.ts";

const ID = "1f98566acab64e325a9c649e54ff45503651396b42230a2855cd76c6485de493";
const ORIGEN = "https://umbralmuseo.vercel.app";

/** A fake fetch that returns these rows and stores what was requested. */
function base(filas: unknown[], ok = true) {
  const pedidos: { url: string; init?: RequestInit }[] = [];
  const leer = (async (url: string, init?: RequestInit) => {
    pedidos.push({ url, init });
    return new Response(JSON.stringify(filas), { status: ok ? 200 : 500 });
  }) as typeof fetch;
  return { leer, pedidos };
}

describe("card to share a work", () => {
  it("carries the title, the description and the photo of the work, and leads to its page", async () => {
    const { leer, pedidos } = base([{ id: ID, titulo: "Entre raíces", nombre: "Julián Romero", descripcion: "Dos formas talladas.", foto_ruta: `${ID}/foto.webp` }]);
    const r = await responder(`${ORIGEN}/api/obra?id=${ID}`, leer);
    const html = await r.text();
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toContain("s-maxage=300");
    expect(html).toContain('<meta property="og:title" content="Entre raíces">');
    expect(html).toContain('<meta property="og:description" content="Dos formas talladas.">');
    expect(html).toContain(`/storage/v1/object/public/obras/${ID}/foto.webp`);
    expect(html).toContain(`<meta property="og:url" content="${ORIGEN}/o/${ID}">`);
    expect(html).toContain(`content="0;url=/obra/${ID}"`);
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    // Only what is published, with the public key, and only works (not stamps).
    expect(pedidos[0].url).toContain(`huellas_publicas?select=id,titulo,nombre,descripcion,foto_ruta&id=eq.${ID}&padre=is.null`);
    expect(String((pedidos[0].init?.headers as Record<string, string>).apikey)).toMatch(/^sb_publishable_/);
  });

  it("escapes the text of the work", async () => {
    const { leer } = base([{ id: ID, titulo: '"><script>alert(1)</script>', nombre: null, descripcion: "a & b", foto_ruta: null }]);
    const html = await (await responder(`${ORIGEN}/api/obra?id=${ID}`, leer)).text();
    expect(html).not.toContain("<script>");
    expect(html).toContain("&quot;&gt;&lt;script&gt;");
    expect(html).toContain("a &amp; b");
    expect(html).toContain(`content="${ORIGEN}/og.png"`);
  });

  it("with no description, it uses the artist's name", async () => {
    const { leer } = base([{ id: ID, titulo: "Frida", nombre: "Carla Méndez", descripcion: null, foto_ruta: null }]);
    const html = await (await responder(`${ORIGEN}/api/obra?id=${ID}`, leer)).text();
    expect(html).toContain('og:description" content="Obra de Carla Méndez en UMBRAL"');
  });

  it("rejects an id that is not 64 hex without asking the database", async () => {
    const { leer, pedidos } = base([]);
    const r = await responder(`${ORIGEN}/api/obra?id=1%27%20or%201=1`, leer);
    expect(r.status).toBe(404);
    expect(pedidos).toHaveLength(0);
    // With no work to show, the card leads to the list of works.
    const html = await r.text();
    expect(html).toContain('content="0;url=/obras"');
    expect(html).not.toContain("/obra/");
  });

  it("if the database fails or does not find it, it returns a general card that leads to the work page", async () => {
    const { leer } = base([], false);
    const r = await responder(`${ORIGEN}/api/obra?id=${ID}`, leer);
    const html = await r.text();
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toContain("s-maxage=60");
    expect(html).toContain(`url=/obra/${ID}`);
    expect(html).toContain(`${ORIGEN}/og.png`);
  });

  it("cuts the description to 160 characters at a whole word", () => {
    const largo = "palabra ".repeat(40);
    const r = recortar(largo);
    expect(r.length).toBeLessThanOrEqual(160);
    expect(r.endsWith("palabra…")).toBe(true);
  });
});
