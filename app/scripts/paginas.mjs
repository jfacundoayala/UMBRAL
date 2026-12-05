// Después de `vite build`: un HTML por página pública, con su título, descripción y dirección propios.
// La web es una sola página (SPA): sin esto, quien no corre JavaScript (buscadores, redes) ve en todas
// las direcciones el mismo título. Los datos salen de src/titulos.ts.
//
// Deja en dist/:
//   index.html            la portada, con su dirección canónica
//   <camino>/index.html   cada página de PAGINAS
//   app.html              la app sin datos de página: la usan las direcciones con id (/obra/<id>, /sello/<n>…)
//   privada.html          igual, con noindex: pantallas de la sala o de una persona
//   404.html              para lo que no es ninguna pantalla (noindex, con enlace a la portada)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(raiz, "dist");

// titulos.ts trae componentes con CSS: se carga con el servidor de Vite, que sabe leerlos.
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

/** Cambia el valor de una etiqueta que ya está en index.html. Si no está, corta: mejor fallar que publicar mal. */
function reemplazar(html, patron, nueva) {
  if (!patron.test(html)) throw new Error(`paginas.mjs: no encontré ${patron} en dist/index.html`);
  return html.replace(patron, nueva);
}

function conDatos(base, { titulo, descripcion, url }) {
  let html = base;
  html = reemplazar(html, /<title>[^<]*<\/title>/, `<title>${escapar(titulo)}</title>`);
  html = reemplazar(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escapar(descripcion)}" />`);
  html = reemplazar(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${escapar(titulo)}" />`);
  html = reemplazar(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${escapar(url)}" />`);
  html = reemplazar(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${escapar(titulo)}" />`);
  if (url !== `${t.SITIO}/`) {
    // La portada conserva sus textos para redes; el resto usa su propia descripción.
    html = reemplazar(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${escapar(descripcion)}" />`);
    html = reemplazar(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${escapar(descripcion)}" />`);
  }
  return html.replace("</head>", `    <link rel="canonical" href="${escapar(url)}" />\n  </head>`);
}

const base = readFileSync(join(dist, "index.html"), "utf8");
if (base.includes('rel="canonical"')) throw new Error("paginas.mjs: dist/index.html ya tiene canonical (¿se corrió dos veces?)");

writeFileSync(join(dist, "app.html"), base);
writeFileSync(join(dist, "privada.html"), base.replace("</head>", `    <meta name="robots" content="noindex" />\n  </head>`));

// La foto grande de arriba se pide junto con el HTML, sin esperar al JavaScript que la muestra
// (es lo primero que se ve: Lighthouse la marca como el elemento más grande).
const FOTO_PRINCIPAL = {
  "/": '<link rel="preload" as="image" href="/para-quien/salas.webp" imagesrcset="/para-quien/salas-480.webp 480w, /para-quien/salas-800.webp 800w, /para-quien/salas.webp 1200w" imagesizes="(max-width: 900px) 92vw, 620px" fetchpriority="high" />',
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

console.log(`paginas.mjs: ${hechas.length} páginas (${hechas.join(" ")}), app.html, privada.html y 404.html`);

// La política de seguridad (vercel.json) tiene que dejar consultar la red que usa la web. Si se cambia
// de red (por ejemplo, a la principal) y no se agrega acá, la web publicada no podría leer nada:
// mejor que el armado falle ahora.
const vercel = JSON.parse(readFileSync(join(raiz, "vercel.json"), "utf8"));
const csp = vercel.headers.flatMap((h) => h.headers).find((h) => h.key === "Content-Security-Policy")?.value ?? "";
const conectar = (csp.match(/connect-src ([^;]+)/)?.[1] ?? "").split(/\s+/);
const faltan = [config.RED.rpcUrl, config.RED.horizonUrl, config.RED.friendbot]
  .filter(Boolean)
  .map((u) => new URL(u).origin)
  .filter((o) => !conectar.includes(o));
if (faltan.length) {
  throw new Error(`paginas.mjs: la política de seguridad de vercel.json no deja conectar con ${faltan.join(", ")}. Agrégalo a connect-src.`);
}
console.log(`paginas.mjs: la política de seguridad deja conectar con la red (${new URL(config.RED.rpcUrl).host}).`);
