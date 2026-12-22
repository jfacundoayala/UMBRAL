import { describe, expect, it } from "vitest";
import { Buffer } from "buffer";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Keypair } from "@stellar/stellar-sdk";
import AvisoPlaca from "../AvisoPlaca";
import { corta } from "../comun";
import { mensajePlaca, placaFirmada, type ObraFirmable } from "../placa-firma";

const ID = "d387c0738f34fd75510735cd50a625fd657be543f17183ab7910743c2a4deab6";
const DIGEST = "ab".repeat(32);
const SITIO = "umbralmuseo.vercel.app";

/** SEP-53 signature, the way the wallet does it. */
async function firmar(kp: Keypair, mensaje: string) {
  const hash = Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode("Stellar Signed Message:\n" + mensaje)));
  return Buffer.from(kp.sign(hash)).toString("hex");
}

/** What the person who scans sees: the label's signature is checked and the notice is drawn, as on the work page. */
async function avisoAlEscanear(obra: ObraFirmable, firma: string) {
  const firmada = await placaFirmada(obra, firma, SITIO);
  return renderToStaticMarkup(createElement(AvisoPlaca, { firmada, obra }));
}

describe("label notice on the work page", () => {
  it("valid label, confirms the account and shows the code to compare", async () => {
    const artista = Keypair.random();
    const obra = { id: ID, digest: DIGEST, autor: artista.publicKey() };
    const html = await avisoAlEscanear(obra, await firmar(artista, mensajePlaca(obra, SITIO)));
    expect(html).toContain('role="status"');
    expect(html).not.toContain("falsa");
    expect(html).toContain("✓ Etiqueta auténtica, creada por la cuenta que expuso esta obra");
    expect(html).toContain(corta(artista.publicKey()));
    expect(html).toContain("<b>D387-C073</b>");
  });

  it("fake label (signed by another account), warns and asks not to pay", async () => {
    const artista = Keypair.random();
    const obra = { id: ID, digest: DIGEST, autor: artista.publicKey() };
    const html = await avisoAlEscanear(obra, await firmar(Keypair.random(), mensajePlaca(obra, SITIO)));
    expect(html).toContain('class="aviso-placa falsa"');
    expect(html).toContain('role="alert"');
    expect(html).toContain("no pagues si no confiás en ella");
    expect(html).not.toContain("✓");
  });

  it("genuine label of another work, also counts as fake", async () => {
    const artista = Keypair.random();
    const obra = { id: ID, digest: DIGEST, autor: artista.publicKey() };
    const deOtra = await firmar(artista, mensajePlaca({ ...obra, id: "ff".repeat(32) }, SITIO));
    expect(await avisoAlEscanear(obra, deOtra)).toContain('role="alert"');
  });

  it("shows nothing while it is being checked", () => {
    expect(renderToStaticMarkup(createElement(AvisoPlaca, { firmada: null, obra: { id: ID, autor: "G".repeat(56) } }))).toBe("");
  });
});
