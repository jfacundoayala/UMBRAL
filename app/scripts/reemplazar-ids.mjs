// After seeding: replaces the old collection's fixed ids on the site with the new ones.
//
// Reads the map that sembrar.mjs left (privado/siembra/mapa-<contract>.json) and:
//   1. shows the old id → new id table for every id written in the code;
//   2. renames the thumbnails in public/muestra/<id>.webp;
//   3. proposes the new DESDE_COLECCION date (one minute before the first seeded stamp).
//
// Usage (from app/):
//   UMBRAL_CONTRATO=C... node scripts/reemplazar-ids.mjs            only shows; changes nothing
//   UMBRAL_CONTRATO=C... node scripts/reemplazar-ids.mjs --aplicar  changes the files and renames the thumbnails
// Option: --mapa=<path> to use another map file.
// It does not touch docs/ (the old links in docs/transactions.md still stand as history): it only lists them.
import { existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const APLICAR = process.argv.includes("--aplicar");
const APP = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAIZ = join(APP, "..");
const CONTRATO = process.env.UMBRAL_CONTRATO ?? "";
const ARCHIVO_MAPA = process.argv.find((a) => a.startsWith("--mapa="))?.slice(7) ?? join(RAIZ, "privado", "siembra", `mapa-${CONTRATO}.json`);
if (!existsSync(ARCHIVO_MAPA)) {
  console.error(`The seeding map is missing: ${ARCHIVO_MAPA}\nPass UMBRAL_CONTRATO (the seeded contract) or --mapa=<path>.`);
  process.exit(1);
}

const mapa = JSON.parse(readFileSync(ARCHIVO_MAPA, "utf8"));
const cambios = new Map(); // old id → new id
const sinSembrar = new Set();
for (const [viejo, v] of Object.entries(mapa)) {
  const id = viejo.replace(/^sala:/, "");
  if (!v.nuevo) continue;
  // A room counts as soon as it was opened; a stamp, when it was published.
  if (viejo.startsWith("sala:") || v.publicada) cambios.set(id, v.nuevo);
  else sinSembrar.add(id);
}

/** Code files where an id may be written. */
function archivosDe(carpeta, extensiones) {
  if (!existsSync(carpeta)) return [];
  return readdirSync(carpeta).flatMap((nombre) => {
    const ruta = join(carpeta, nombre);
    if (statSync(ruta).isDirectory()) return nombre === "node_modules" || nombre === "contrato" ? [] : archivosDe(ruta, extensiones);
    return extensiones.some((e) => nombre.endsWith(e)) ? [ruta] : [];
  });
}
const CODIGO = [...archivosDe(join(APP, "src"), [".ts", ".tsx"]), ...archivosDe(join(APP, "pw"), [".ts"]), ...archivosDe(join(APP, "e2e"), [".mjs", ".ts"])];
const SOLO_AVISO = [...archivosDe(join(RAIZ, "docs"), [".md"]), join(RAIZ, "README.md")].filter(existsSync);
const ID = /\b[0-9a-f]{64}\b/g;
const rel = (ruta) => relative(RAIZ, ruta).replaceAll("\\", "/");

let tocados = 0;
const faltan = new Map(); // old id that is in the code but not in the map → files
console.log(`Map: ${rel(ARCHIVO_MAPA)} (${cambios.size} ids with a replacement)${APLICAR ? "" : "  (preview only, use --aplicar to make the changes)"}\n`);
for (const ruta of CODIGO) {
  const texto = readFileSync(ruta, "utf8");
  const renglones = texto.split("\n");
  let hubo = false;
  renglones.forEach((renglon, i) => {
    for (const id of renglon.match(ID) ?? []) {
      if (cambios.has(id)) {
        if (!hubo) console.log(rel(ruta));
        hubo = true;
        console.log(`  ${String(i + 1).padStart(4)}: ${id} → ${cambios.get(id)}`);
      } else if (![...cambios.values()].includes(id)) {
        faltan.set(id, [...(faltan.get(id) ?? []), `${rel(ruta)}:${i + 1}${sinSembrar.has(id) ? " (partly seeded)" : ""}`]);
      }
    }
  });
  if (hubo && APLICAR) {
    writeFileSync(ruta, texto.replace(ID, (id) => cambios.get(id) ?? id));
    tocados++;
  }
}

console.log("\nThumbnails (public/muestra):");
const MUESTRA = join(APP, "public", "muestra");
let renombradas = 0;
for (const nombre of existsSync(MUESTRA) ? readdirSync(MUESTRA) : []) {
  const [id, ext] = nombre.split(".");
  if (cambios.has(id)) {
    console.log(`  ${id.slice(0, 8)}….${ext} → ${cambios.get(id).slice(0, 8)}….${ext}`);
    if (APLICAR) renameSync(join(MUESTRA, nombre), join(MUESTRA, `${cambios.get(id)}.${ext}`));
    renombradas++;
  } else if (/^[0-9a-f]{64}$/.test(id) && ![...cambios.values()].includes(id)) {
    faltan.set(id, [...(faltan.get(id) ?? []), `app/public/muestra/${nombre}`]);
  }
}

if (faltan.size) {
  console.log("\nIds still written that have NO replacement in the map (check by hand):");
  for (const [id, donde] of faltan) console.log(`  ${id}\n    ${donde.join("\n    ")}`);
}

const enDocs = SOLO_AVISO.map((ruta) => [rel(ruta), (readFileSync(ruta, "utf8").match(ID) ?? []).filter((id) => cambios.has(id)).length]).filter(([, n]) => n);
if (enDocs.length) console.log(`\nOld ids left in the documentation (not touched): ${enDocs.map(([r, n]) => `${r} (${n})`).join(", ")}`);

// The date from which The sky shows the collection: one minute before the first seeded stamp.
const env = Object.fromEntries(
  ["VITE_SUPABASE_URL", "VITE_SUPABASE_CLAVE_PUBLICA"].map((k) => [k, process.env[k]]),
);
const config = existsSync(join(APP, "src", "config.ts")) ? readFileSync(join(APP, "src", "config.ts"), "utf8") : "";
const url = env.VITE_SUPABASE_URL ?? config.match(/https:\/\/[a-z0-9]+\.supabase\.co/)?.[0];
const clave = env.VITE_SUPABASE_CLAVE_PUBLICA ?? config.match(/sb_publishable_[A-Za-z0-9_-]+/)?.[0];
const sembradas = Object.entries(mapa).filter(([k, v]) => !k.startsWith("sala:") && v.publicada).map(([, v]) => v.nuevo);
if (url && clave && sembradas.length) {
  try {
    const r = await fetch(`${url}/rest/v1/huellas_publicas?select=recibido&id=in.(${sembradas.join(",")})&order=recibido.asc&limit=1`, { headers: { apikey: clave, Authorization: `Bearer ${clave}` } });
    const [primera] = await r.json();
    if (primera?.recibido) {
      const desde = new Date(Math.floor((new Date(primera.recibido).getTime() - 60_000) / 60_000) * 60_000).toISOString().replace(".000Z", "Z");
      console.log(`\nDESDE_COLECCION suggested for base.ts: "${desde}"  (first seeded stamp: ${primera.recibido})`);
      console.log("With that date MIRTA and REEMPLAZADAS are no longer needed. Everything old falls before it and everything seeded after it.");
    }
  } catch (e) {
    console.log(`\nCould not read the date of the first seeded stamp (${e?.message ?? e}). Take it from the database, the earliest "recibido" of the new ids.`);
  }
} else {
  console.log("\nDESDE_COLECCION: could not be suggested (no database data or no seeded stamps). It goes one minute before the first \"recibido\" of the seeded ones.");
}

console.log(APLICAR ? `\nDone: ${tocados} files changed and ${renombradas} thumbnails renamed. Run the tests and review the diff next.` : `\nNothing changed. Use --aplicar to change ${renombradas} thumbnails and the ids above.`);
