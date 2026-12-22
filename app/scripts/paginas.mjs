// After `vite build`: one HTML file per public page, with its own title, description and address.
// The site is a single page (SPA): without this, whoever does not run JavaScript (search engines, social sites) sees
// the same title at every address. The data comes from src/titulos.ts.
//
// It leaves in dist/:
//   index.html            the home page, with its canonical address
//   <path>/index.html     each page in PAGINAS
//   app.html              the app with no page data: used by addresses with an id (/obra/<id>, /sello/<n>…)
//   privada.html          the same, with noindex: screens for the room or for one person
//   404.html              for what is not any screen (noindex, with a link to the home page)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(raiz, "dist");

// titulos.ts brings components with CSS: it is loaded with Vite's server, which knows how to read them.
const vite = await createServer({ root: raiz, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false } });
let t;
let config;
try {
  t = await vite.ssrLoadModule("/src/titulos.ts");
  config = await vite.ssrLoadModule("/src/config.ts");
} finally {
  await vite.close();
}

const escapar = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Changes the value of a tag that is already in index.html. If it is not there, it stops: better to fail than to publish wrong. */
function reemplazar(html, patron, nueva) {
  if (!patron.test(html)) throw new Error(`paginas.mjs: ${patron} not found in dist/index.html`);
  return html.replace(patron, nueva);
}

function conDatos(base, { titulo, descripcion, url }) {
  let html = base;
  html = reemplazar(html, /<title>[^<]*<\/title>/, `<title>${escapar(titulo)}</title>`);
  html = reemplazar(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escapar(descripcion)}" />`);
  html = reemplazar(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${escapar(url)}" />`);
  if (url !== `${t.SITIO}/`) {
    // The home page keeps its texts for social sites; the rest use their own description.
    html = reemplazar(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${escapar(titulo)}" />`);
    html = reemplazar(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${escapar(titulo)}" />`);
    html = reemplazar(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${escapar(descripcion)}" />`);
    html = reemplazar(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${escapar(descripcion)}" />`);
  }
  return html.replace("</head>", `    <link rel="canonical" href="${escapar(url)}" />\n  </head>`);
}

const base = readFileSync(join(dist, "index.html"), "utf8");
if (base.includes('rel="canonical"')) throw new Error("paginas.mjs: dist/index.html already has a canonical link (was this run twice?)");

writeFileSync(join(dist, "app.html"), base);
writeFileSync(join(dist, "privada.html"), base.replace("</head>", `    <meta name="robots" content="noindex" />\n  </head>`));

// The large photo at the top is requested with the HTML, without waiting for the JavaScript that shows it
// (it is the first thing seen: Lighthouse marks it as the largest element).
const FOTO_PRINCIPAL = {
  "/instituciones": '<link rel="preload" as="image" href="/para-quien/salas.webp" imagesrcset="/para-quien/salas-480.webp 480w, /para-quien/salas-800.webp 800w, /para-quien/salas.webp 1200w" imagesizes="(max-width: 900px) 92vw, 620px" fetchpriority="high" />',
};

const hechas = [];
for (const { camino, pantalla } of t.PAGINAS) {
  const ruta = { pantalla };
  let html = conDatos(base, { titulo: t.tituloDe(ruta), descripcion: t.descripcionDe(ruta), url: `${t.SITIO}${camino}` });
  if (FOTO_PRINCIPAL[camino]) html = html.replace("</head>", `    ${FOTO_PRINCIPAL[camino]}
  </head>`);
  const archivo = camino === "/" ? join(dist, "index.html") : join(dist, camino.slice(1), "index.html");
  mkdirSync(dirname(archivo), { recursive: true });
  writeFileSync(archivo, html);
  hechas.push(camino);
}

writeFileSync(
  join(dist, "404.html"),
  `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Esta página no existe · UMBRAL</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #191919; color: #f2ede3; font-family: system-ui, sans-serif; text-align: center; padding: 2rem; box-sizing: border-box; }
  h1 { font-weight: 400; font-size: 2rem; margin: 0 0 1rem; }
  a { color: #f2ede3; }
</style>
</head>
<body>
<main>
<h1>Esta página no existe</h1>
<p>Puede que la dirección esté mal escrita o que la página ya no esté.</p>
<p><a href="/">Ir a la portada de UMBRAL</a></p>
</main>
</body>
</html>
`,
);

console.log(`paginas.mjs: ${hechas.length} pages (${hechas.join(" ")}), app.html, privada.html and 404.html`);

// The security policy (vercel.json) has to allow querying the network the site uses. If the
// network is changed (for example, to mainnet) and it is not added here, the published site could not read anything:
// better for the build to fail now.
const vercel = JSON.parse(readFileSync(join(raiz, "vercel.json"), "utf8"));
const csp = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === "Content-Security-Policy")?.value ?? "";
const conectar = (csp.match(/connect-src ([^;]+)/)?.[1] ?? "").split(/\s+/);
const faltan = [config.RED.rpcUrl, config.RED.horizonUrl, config.RED.friendbot]
  .filter(Boolean)
  .map((u) => new URL(u).origin)
  .filter((o) => !conectar.includes(o));
if (faltan.length) {
  throw new Error(`paginas.mjs: the security policy in vercel.json does not allow connecting to ${faltan.join(", ")}. Add it to connect-src.`);
}
console.log(`paginas.mjs: the security policy allows connecting to the network (${new URL(config.RED.rpcUrl).host}).`);
