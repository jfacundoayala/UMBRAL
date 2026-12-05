// Arma las imágenes del logo (para compartir, íconos y favicon) a partir de src/logo.ts,
// en alta resolución. Uso: node scripts/imagenes-logo.mjs (con Playwright instalado).
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const logo = readFileSync(new URL("../src/logo.ts", import.meta.url), "utf8");
const dato = (n) => logo.match(new RegExp(`${n} = "([^"]+)"`))[1];
const [CLARO, OSCURO, C_CLARO, C_OSCURO] = ["LOGO_CLARO", "LOGO_OSCURO", "LOGO_COLOR_CLARO", "LOGO_COLOR_OSCURO"].map(dato);
const FONDO = "#F2EDE1";
const fuente = (f) => `data:font/woff2;base64,${readFileSync(new URL(`../public/fuentes/${f}`, import.meta.url)).toString("base64")}`;
const svg = (alto) =>
  `<svg viewBox="0 0 633 466" height="${alto}" shape-rendering="geometricPrecision"><path d="${CLARO}" fill="${C_CLARO}" fill-rule="evenodd"/><path d="${OSCURO}" fill="${C_OSCURO}" fill-rule="evenodd"/></svg>`;
const pagina = (ancho, alto, cuerpo) => `<!doctype html><html><head><style>
@font-face{font-family:M;src:url(${fuente("manrope.woff2")})}
@font-face{font-family:C;font-style:italic;src:url(${fuente("cormorant-italica.woff2")})}
html,body{margin:0;width:${ancho}px;height:${alto}px;background:${FONDO};display:grid;place-items:center;overflow:hidden}
.marca{font-family:M;font-weight:600;color:${C_OSCURO};letter-spacing:.42em;margin-right:-.42em}
.lema{font-family:C;font-style:italic;color:${C_OSCURO};display:flex;align-items:center;gap:28px}
.lema:before,.lema:after{content:"";width:60px;height:1.5px;background:${C_OSCURO};opacity:.6}
.col{display:flex;flex-direction:column;align-items:center}
</style></head><body>${cuerpo}</body></html>`;

const navegador = await chromium.launch();
async function foto(archivo, ancho, alto, cuerpo, escala = 1) {
  const p = await navegador.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: escala });
  await p.setContent(pagina(ancho, alto, cuerpo));
  await p.evaluate(() => document.fonts.ready);
  writeFileSync(new URL(`../public/${archivo}`, import.meta.url), await p.screenshot({ type: "png" }));
  await p.close();
}
const compartir = `<div class="col">${svg(270)}<div class="marca" style="font-size:64px;margin-top:34px">UMBRAL</div><div class="lema" style="font-size:40px;margin-top:6px">Más allá de lo tangible</div></div>`;
// 1200×630 es lo que piden las redes; se dibuja al doble para que se vea nítida en pantallas buenas.
await foto("og-umbral-2026.png", 1200, 630, compartir, 2);
await foto("og.png", 1200, 630, compartir, 2);
await foto("icono-512.png", 512, 512, svg(330));
await foto("icono-180.png", 180, 180, svg(116));
await navegador.close();
console.log("listo");
