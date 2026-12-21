// Seeding: recreates The sky's collection on a new contract on the test network.
//
// Today's works and stamps were left by test accounts whose keys were not saved, so
// they cannot be "moved": they are rebuilt with new accounts, by the same path the app uses
// (draft in the database → signature and payment on the contract → the `publicar` function).
// The document, the content code and the id come from the app's code (src/umbral.ts and src/base.ts),
// loaded from Node with Vite: there is no second version of those calculations.
//
// Usage (from app/):
//   node scripts/sembrar.mjs --ensayo          reads, builds the tree and checks everything; creates and sends nothing
//   UMBRAL_CONTRATO=C... node scripts/sembrar.mjs   really seeds that contract
// Options:
//   --solo=N       only the first N works
//   --a-la-vez=N   how many works receive stamps at the same time (default 5)
//   --con-sala     includes works opened by a room. For each old room it creates a museum account,
//                  opens a new room (`abrir_sala(museo, semilla) -> id`), puts funds in it and invites the
//                  artist's account: the work is paid by the fund and marked as in person.
//   --con-fichas   adds the new works from privado/fotos-libres/fichas.json (freely licensed material):
//                  each card is a work with its file already downloaded, the credit at the end of the description
//                  and its sample stamps. A card whose file is not downloaded yet is skipped and reported.
//   --mezclar      changes the order of the works so ones of the same kind are not in a row (sound,
//                  photo, text only, museum, landscape...). The sky shows the latest seeded first,
//                  so the seeding order is the order they are seen in. It always gives the same order.
//
// Order: works first, one by one and in the original order (so The sky orders them the same way).
// Then the stamps: inside each work they go in their order (parents before children) and several works
// advance at once. Each account signs one action at a time (a queue per account), so they do not collide.
//
// It saves in privado/siembra/ (a folder ignored by git; it is NEVER printed or uploaded):
//   llaves.json            old account → secret key of the new account ("sala:<id>" → that room's museum)
//   mapa-<contract>.json   old id → new id, receipt and status
//   cambios.json           (optional, written by a person) old work id → { foto, descripcion, derechos }
//                          to seed it with another photo (path from the repo root), another text or other rights
// It is idempotent: if it is cut off, it is run again and continues where it left off.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { randomBytes } from "node:crypto";
import { Keypair, TransactionBuilder } from "@stellar/stellar-sdk";

const ENSAYO = process.argv.includes("--ensayo");
const CON_SALA = process.argv.includes("--con-sala");
const CON_FICHAS = process.argv.includes("--con-fichas");
const MEZCLAR = process.argv.includes("--mezclar");
const opcion = (nombre, porDefecto) => Number(process.argv.find((a) => a.startsWith(`--${nombre}=`))?.split("=")[1] ?? porDefecto);
const SOLO = opcion("solo", 0);
const A_LA_VEZ = Math.max(1, opcion("a-la-vez", 5));
const CONTRATO = process.env.UMBRAL_CONTRATO ?? "";
if (!ENSAYO && !/^C[A-Z2-7]{55}$/.test(CONTRATO)) {
  console.error("Falta UMBRAL_CONTRATO (el id del contrato nuevo). Para probar sin enviar nada: --ensayo");
  process.exit(1);
}
// The app reads the contract from VITE_CONTRATO_ID: the new one is passed before its code is loaded.
if (CONTRATO) process.env.VITE_CONTRATO_ID = CONTRATO;

const AQUI = dirname(fileURLToPath(import.meta.url));
const APP = join(AQUI, "..");
const PRIVADO = join(APP, "..", "privado", "siembra");
const ARCHIVO_LLAVES = join(PRIVADO, "llaves.json");

const vite = await createServer({ root: APP, logLevel: "error", server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom", optimizeDeps: { noDiscovery: true } });
const cargar = (ruta) => vite.ssrLoadModule(ruta);
const { RED, CONTRATO_ID, XLM_ID, UNIDAD, SUPABASE_URL, SUPABASE_CLAVE_PUBLICA } = await cargar("/src/config.ts");
const base = await cargar("/src/base.ts");
const umbral = await cargar("/src/umbral.ts");
const { EXTENSION, EXTENSION_AUDIO } = await cargar("/src/archivos.ts");
const { Client } = await cargar("/src/contrato/cliente.ts");

const ARCHIVO_MAPA = join(PRIVADO, `mapa-${CONTRATO_ID}.json`);
const leerJson = (ruta) => (existsSync(ruta) ? JSON.parse(readFileSync(ruta, "utf8")) : {});
const guardarJson = (ruta, datos) => {
  mkdirSync(PRIVADO, { recursive: true });
  writeFileSync(ruta, JSON.stringify(datos, null, 2));
};
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
const corta = (s) => `${s.slice(0, 4)}…${s.slice(-4)}`;
const xlm = (n) => `${Number(n) / Number(UNIDAD)} XLM`;

/** Retries what can fail because of the network. Clear rejections (from the contract or the database) are not retried. */
async function reintentar(que, hacer, veces = 4) {
  let ultimo;
  for (let i = 0; i < veces; i++) {
    try {
      return await hacer();
    } catch (e) {
      ultimo = e;
      if (e instanceof umbral.PagoSinConfirmar) throw e;
      if (!/red de pruebas|fetch|network|timeout|ECONN|502|503|504|No pudimos hablar|No se pudo consultar/i.test(String(e?.message ?? e))) throw e;
      console.log(`    … ${que}: falló (${String(e?.message ?? e).slice(0, 80)}), reintento ${i + 1}/${veces - 1}`);
      await dormir(3000 * (i + 1));
    }
  }
  throw ultimo;
}

// ---------------------------------------------------------------- 1. Read what The sky shows today

/** File type by its extension (what the app stored when it was uploaded). */
const tipoPorRuta = (ruta) => {
  const ext = ruta.split(".").pop();
  const de = (tabla) => Object.entries(tabla).find(([, e]) => e === ext)?.[0];
  return de(EXTENSION) ?? de(EXTENSION_AUDIO) ?? "application/octet-stream";
};
async function bajar(url, ruta) {
  const r = await reintentar(`bajar ${ruta}`, async () => {
    const x = await fetch(url);
    if (!x.ok) throw new Error(`No se pudo bajar ${ruta} (${x.status})`);
    return x;
  });
  return new File([await r.arrayBuffer()], ruta.split("/").pop(), { type: tipoPorRuta(ruta) });
}

console.log(`Red: ${RED.nombre}. Contrato: ${CONTRATO_ID}${ENSAYO ? "  (ENSAYO: no se crea ni se envía nada)" : ""}`);
// What an earlier run already seeded is also in the database: it is not the old collection, it is not seeded again.
const yaSembradas = new Set(Object.values(leerJson(ARCHIVO_MAPA)).map((v) => v.nuevo));
const todas = (await base.obras("nuevas")).filter((o) => !yaSembradas.has(o.id)).sort((a, b) => a.recibido.localeCompare(b.recibido));
const aparte = todas.filter((o) => o.sala && !CON_SALA);
let obras = todas.filter((o) => !o.sala || CON_SALA);
if (SOLO) obras = obras.slice(0, SOLO);

/** Each work with its stamps in order: parents before children. */
const arboles = [];
for (const obra of obras) {
  const { huellas } = await reintentar("leer constelación", () => base.constelacion(obra.id));
  // Each stamp's salt (part of the signed document) is in the public view, but the app does not request it: it is read separately.
  const sales = await reintentar("leer sal", async () => {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/huellas_publicas?select=id,sal,enlace&or=(id.eq.${obra.id},raiz.eq.${obra.id})`, { headers: { apikey: SUPABASE_CLAVE_PUBLICA, Authorization: `Bearer ${SUPABASE_CLAVE_PUBLICA}` } });
    if (!r.ok) throw new Error(`fetch sal ${r.status}`);
    return new Map((await r.json()).map((f) => [f.id, f]));
  });
  for (const h of [obra, ...huellas]) {
    h.sal = sales.get(h.id)?.sal;
    h.enlace = sales.get(h.id)?.enlace ?? null;
    if (!h.sal) throw new Error(`La huella ${h.id.slice(0, 8)} no tiene sal en la base.`);
  }
  const vivas = new Set([obra.id]);
  const lista = [];
  const saltadas = [];
  for (const h of [...huellas].sort((a, b) => a.recibido.localeCompare(b.recibido))) {
    // A withdrawn stamp is not rebuilt, nor is what hung from it.
    if (h.estado !== "publicada" || !h.padre || !vivas.has(h.padre)) saltadas.push(h);
    else {
      vivas.add(h.id);
      lista.push(h);
    }
  }
  arboles.push({ obra, huellas: lista, saltadas });
}

// New freely licensed works (--con-fichas). They do not come from the database: they are built here in the same shape.
const avisos = [];
if (CON_FICHAS) {
  const RAIZ = join(APP, "..");
  const ARCHIVO_SALES = join(PRIVADO, "sales-fichas.json");
  // Each document's salt is saved: if the run is cut off, continuing produces the same code and the same id.
  const sales = leerJson(ARCHIVO_SALES);
  const salDe = (clave) => (sales[clave] ??= randomBytes(16).toString("hex"));
  const { fichas = [] } = leerJson(join(RAIZ, "privado", "fotos-libres", "fichas.json"));
  for (const f of fichas) {
    const id = `ficha:${f.slug}`;
    const falta = [f.archivo, f.audio].filter((r) => r && !existsSync(join(RAIZ, r)));
    if (!f.archivo && !f.audio) falta.push("(la ficha no nombra foto ni audio)");
    if (falta.length) {
      avisos.push(`Ficha "${f.titulo}": no se siembra, falta ${falta.join(" y ")}.`);
      continue;
    }
    const obra = { id, autor: id, estado: "publicada", padre: null, sala: null, enlace: null, texto: "", titulo: f.titulo, nombre: f.nombre, descripcion: `${f.descripcion} ${f.credito}`, creado: f.creado, sal: salDe(id), ficha: f };
    const huellas = (f.huellas ?? []).map((h, i) => {
      const hid = `${id}:h${i + 1}`;
      return { id: hid, autor: hid, estado: "publicada", padre: id, texto: h.texto, nombre: h.nombre, creado: new Date(Date.parse(f.creado) + (i + 1) * 60000).toISOString(), sal: salDe(hid), ficha: f };
    });
    arboles.push({ obra, huellas, saltadas: [] });
  }
  if (!ENSAYO) guardarJson(ARCHIVO_SALES, sales);
}

if (MEZCLAR) {
  const tipoDe = ({ obra }) => obra.ficha?.tipo ?? (obra.sala ? "encuentro" : obra.audio_ruta ? "sonido" : obra.foto_ruta ? "foto" : "texto");
  const grupos = new Map();
  for (const a of arboles) grupos.set(tipoDe(a), [...(grupos.get(tipoDe(a)) ?? []), a]);
  // Each group is spread evenly along the whole list: element k of a group of n goes at
  // position (k + 0.5) / n. So the large groups are interleaved and the small ones stay well apart.
  const mezcladas = [...grupos.values()]
    .flatMap((g, i) => g.map((arbol, k) => ({ arbol, lugar: (k + 0.5) / g.length + i * 1e-6 })))
    .sort((x, y) => x.lugar - y.lugar)
    .map((x) => x.arbol);
  arboles.splice(0, arboles.length, ...mezcladas);
}

const total = arboles.reduce((s, a) => s + 1 + a.huellas.length, 0);
const autores = new Set(arboles.flatMap((a) => [a.obra.autor, ...a.huellas.map((h) => h.autor)]));
console.log(`\n${arboles.length} obras y ${total - arboles.length} huellas (${total} en total) de ${autores.size} cuentas.`);

// ---------------------------------------------------------------- 2. Build each document and check it against the original

const DERECHOS = ["autoria", "dominio_publico", "autorizacion"];
const cambios = leerJson(join(PRIVADO, "cambios.json"));
const archivos = new Map(); // old id → { foto, audio, codigoFoto, codigoAudio }
const documentos = new Map(); // old id → Documento
const deDisco = (ruta) => new File([readFileSync(join(APP, "..", ruta))], ruta.split("/").pop(), { type: tipoPorRuta(ruta) });

for (const { obra, huellas } of arboles) {
  const cambio = cambios[obra.id];
  const ficha = obra.ficha;
  const rutaFoto = cambio?.foto ?? ficha?.archivo;
  const foto = rutaFoto ? deDisco(rutaFoto) : obra.foto_ruta ? await bajar(base.urlFoto(obra.foto_ruta), obra.foto_ruta) : null;
  if (foto && !(foto.type in EXTENSION)) throw new Error(`La foto de "${obra.titulo}" no es jpg, png ni webp.`);
  const audio = ficha?.audio ? deDisco(ficha.audio) : obra.audio_ruta ? await bajar(base.urlAudio(obra.audio_ruta), obra.audio_ruta) : null;
  if (audio && (!(audio.type in EXTENSION_AUDIO) || audio.size > 5 * 1024 * 1024)) throw new Error(`El audio de "${obra.titulo}" tiene que ser mp3, m4a, webm u ogg y pesar hasta 5 MB.`);
  const a = { foto, audio, codigoFoto: foto ? await umbral.codigoDeArchivo(foto) : undefined, codigoAudio: audio ? await umbral.codigoDeArchivo(audio) : undefined };
  archivos.set(obra.id, a);
  // The same content as the original: the same texts, the same date, the same salt and the same files.
  const comun = { texto: obra.texto ?? "", nombre: obra.nombre ?? "", titulo: obra.titulo ?? "", descripcion: cambio?.descripcion ?? obra.descripcion ?? "", creado: obra.creado, sal: obra.sal };
  const conArchivos = { ...comun, ...(a.codigoFoto ? { foto: a.codigoFoto } : {}), ...(a.codigoAudio ? { audio: a.codigoAudio } : {}) };
  // The public view does not bring the declared rights: they are deduced by trying which one gives the original code.
  let derechos = ficha ? (ficha.derechos ?? "autorizacion") : null;
  for (const d of ficha ? [] : DERECHOS) {
    if ((await umbral.codigoDe({ ...conArchivos, derechos: d })).toString("hex") === obra.digest) derechos = d;
  }
  if (obra.enlace) avisos.push(`"${obra.titulo}": tenía un enlace; no se siembra (la app ya no guarda enlaces).`);
  if (ficha) {
    if (!DERECHOS.includes(derechos)) throw new Error(`Ficha "${obra.titulo}": derechos "${derechos}" no existe.`);
  } else if (cambio) {
    derechos = cambio.derechos ?? derechos ?? "autoria";
    avisos.push(`"${obra.titulo}": se siembra con cambios pedidos (${Object.keys(cambio).join(", ")}).`);
  } else if (!derechos) {
    derechos = "autoria";
    avisos.push(`"${obra.titulo}": el código original no se pudo reproducir (documento de una versión anterior); se siembra con derechos "autoria".`);
  }
  documentos.set(obra.id, { ...conArchivos, derechos });

  for (const h of huellas) {
    const doc = { texto: h.texto ?? "", nombre: h.nombre ?? "", creado: h.creado, sal: h.sal };
    if (!h.ficha && (await umbral.codigoDe(doc)).toString("hex") !== h.digest) avisos.push(`Huella ${h.id.slice(0, 8)} de "${obra.titulo}": el código original no se pudo reproducir; se siembra igual con su texto.`);
    documentos.set(h.id, doc);
  }
}

// ---------------------------------------------------------------- 3. Show the plan

const precios = await reintentar("leer precios", () => umbral.preciosVigentes(XLM_ID));
const gasto = new Map();
for (const { obra, huellas } of arboles) {
  gasto.set(obra.autor, (gasto.get(obra.autor) ?? 0n) + precios.huella);
  for (const h of huellas) gasto.set(h.autor, (gasto.get(h.autor) ?? 0n) + precios.continuar);
}

console.log(`Precios en el contrato: exponer ${xlm(precios.huella)}, continuar ${xlm(precios.continuar)}.\n`);
for (const { obra, huellas, saltadas } of arboles) {
  const d = documentos.get(obra.id);
  console.log(`● ${obra.titulo} — ${obra.nombre} [${obra.id.slice(0, 8)}] cuenta ${corta(obra.autor)} · ${d.derechos}${archivos.get(obra.id).foto ? " · foto" : ""}${archivos.get(obra.id).audio ? " · audio" : ""}${obra.sala ? " · SALA" : ""}${obra.ficha ? " · NUEVA (ficha)" : ""}`);
  const hijos = (padre, nivel) => {
    for (const h of huellas.filter((x) => x.padre === padre)) {
      console.log(`${"   ".repeat(nivel)}└ ${h.nombre} [${h.id.slice(0, 8)}] cuenta ${corta(h.autor)}: ${(h.texto ?? "").slice(0, 60).replace(/\s+/g, " ")}${(h.texto ?? "").length > 60 ? "…" : ""}`);
      hijos(h.id, nivel + 1);
    }
  };
  hijos(obra.id, 1);
  if (saltadas.length) console.log(`   (no se rehacen ${saltadas.length}: retiradas o colgadas de una retirada)`);
}
if (aparte.length) console.log(`\nQuedan aparte, para el circuito de sala: ${aparte.map((o) => `"${o.titulo}" [${o.id.slice(0, 8)}]`).join(", ")}`);
const maximo = [...gasto.values()].reduce((m, v) => (v > m ? v : m), 0n);
console.log(`\nGasto total en la red de pruebas: ${xlm([...gasto.values()].reduce((s, v) => s + v, 0n))}. La cuenta que más paga: ${xlm(maximo)} (friendbot da 10.000 XLM por cuenta).`);
if (avisos.length) console.log(`\nAvisos (${avisos.length}):\n${avisos.map((a) => `  - ${a}`).join("\n")}`);

if (ENSAYO) {
  console.log("\nEnsayo terminado: no se creó ninguna cuenta ni se envió nada.");
  await vite.close();
  process.exit(0);
}

// ---------------------------------------------------------------- 4. New accounts (one for each original account)

const llaves = leerJson(ARCHIVO_LLAVES);
const mapa = leerJson(ARCHIVO_MAPA);
const cuentaDe = (vieja) => Keypair.fromSecret(llaves[vieja]);
let nuevas = 0;
for (const vieja of autores) {
  if (llaves[vieja]) continue;
  llaves[vieja] = Keypair.random().secret();
  nuevas++;
}
if (nuevas) guardarJson(ARCHIVO_LLAVES, llaves);
console.log(`\nCuentas: ${autores.size} (${nuevas} nuevas). Las llaves quedan en privado/siembra/llaves.json y no se muestran.`);

// Each old room has its new museum account.
for (const sala of new Set(arboles.map((a) => a.obra.sala).filter(Boolean))) {
  if (llaves[`sala:${sala}`]) continue;
  llaves[`sala:${sala}`] = Keypair.random().secret();
  guardarJson(ARCHIVO_LLAVES, llaves);
}

const fondeadas = new Set();
async function fondear(vieja) {
  if (fondeadas.has(vieja)) return;
  const publica = cuentaDe(vieja).publicKey();
  await reintentar("friendbot", async () => {
    const existe = await fetch(`${RED.horizonUrl}/accounts/${publica}`);
    if (existe.ok) return;
    const r = await fetch(`${RED.friendbot}?addr=${publica}`);
    if (!r.ok && !/already|exist/i.test(await r.text())) throw new Error(`fetch friendbot ${r.status}`);
  });
  fondeadas.add(vieja);
}
const firmante = (vieja) => async (xdr) => {
  const tx = TransactionBuilder.fromXDR(xdr, RED.frase);
  tx.sign(cuentaDe(vieja));
  return { signedTxXdr: tx.toXDR() };
};

// ---------------------------------------------------------------- 5. Queues: one per account, and a cap of works at a time

const colas = new Map();
/** Runs `hacer` when the previous item in that same queue finishes (an account signs one action at a time). */
function enCola(clave, hacer) {
  const turno = (colas.get(clave) ?? Promise.resolve()).then(hacer, hacer);
  colas.set(clave, turno.catch(() => undefined));
  return turno;
}

/** Runs `hacer` on each item, with at most `tope` at a time. */
async function deATantos(lista, tope, hacer) {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(tope, lista.length) }, async () => {
      while (i < lista.length) await hacer(lista[i++]);
    }),
  );
}

// ---------------------------------------------------------------- 6. Rooms (only with --con-sala)

const anotar = (viejo, datos) => {
  mapa[viejo] = { ...mapa[viejo], ...datos };
  guardarJson(ARCHIVO_MAPA, mapa);
};

/** Signs and sends a contract action the app does not wrap (open a room, add funds). */
async function mandar(que, armar) {
  return reintentar(que, async () => {
    const enviado = await (await armar()).signAndSend();
    const estado = enviado.getTransactionResponse?.status;
    if (estado !== "SUCCESS") throw new Error(`${que}: la red de pruebas respondió ${estado ?? "sin estado"}`);
    return enviado.sendTransactionResponse?.hash;
  });
}

/** Prepares the new room that replaces `vieja`, with funds and with `invitada` invited. Returns the new id. */
async function prepararSala(vieja, invitada) {
  const clave = `sala:${vieja}`;
  return enCola(clave, async () => {
    await fondear(clave);
    const museo = cuentaDe(clave).publicKey();
    const c = new Client({ contractId: CONTRATO_ID, rpcUrl: RED.rpcUrl, networkPassphrase: RED.frase, publicKey: museo, signTransaction: firmante(clave) });
    if (typeof c.id_sala !== "function") throw new Error("El cliente del contrato no tiene id_sala: falta regenerarlo para el contrato nuevo.");
    if (!mapa[clave]?.semilla) anotar(clave, { semilla: randomBytes(32).toString("hex"), cuenta: museo });
    const semilla = Buffer.from(mapa[clave].semilla, "hex");
    // The contract computes the room's id from the museum's account and the seed.
    const nuevo = Buffer.from((await c.id_sala({ museo, semilla })).result).toString("hex");
    anotar(clave, { nuevo });
    if (!(await umbral.museoDe(nuevo))) {
      const tx = await mandar("abrir sala", () => c.abrir_sala({ museo, semilla }));
      anotar(clave, { tx });
      console.log(`  ✓ sala nueva ${nuevo.slice(0, 8)} (reemplaza a ${vieja.slice(0, 8)}) · ${RED.explorador}/tx/${tx}`);
    }
    const estado = await umbral.invitacion(nuevo, invitada, XLM_ID);
    if (estado.fondo < precios.huella) await mandar("poner fondo", () => c.patrocinar({ quien: museo, sala: Buffer.from(nuevo, "hex"), moneda: XLM_ID, monto: precios.huella - estado.fondo }));
    // The fund pays nothing until the museum signs its cap (since contrato-10).
    if ((await c.tope_fondo({ sala: Buffer.from(nuevo, "hex"), moneda: XLM_ID })).result === 0n) await mandar("firmar el tope", () => c.fijar_tope_fondo({ sala: Buffer.from(nuevo, "hex"), moneda: XLM_ID, tope: precios.continuar }));
    if (!estado.invitada) await reintentar("registrar llegada", () => umbral.registrarLlegada(museo, firmante(clave), nuevo, invitada));
    return nuevo;
  });
}

// ---------------------------------------------------------------- 7. Seed: draft → files → signature and payment → publish

/** Pays and publishes a stamp. If it was already paid (an earlier run), it only publishes. */
async function pagarYPublicar(viejo, id, pagar) {
  let hash = mapa[viejo]?.tx ?? "";
  if (!hash) {
    try {
      hash = (await reintentar("pagar", pagar)).hash;
    } catch (e) {
      if (e instanceof umbral.PagoSinConfirmar) {
        hash = e.hash; // it went out but the network did not confirm in time: the server checks it when publishing
        await dormir(8000);
      } else if (e?.message !== "Ya dejaste esta huella.") throw e;
    }
    if (hash) anotar(viejo, { tx: hash });
  }
  const publicado = await reintentar("publicar", () => base.publicar(id, hash));
  anotar(viejo, { tx: publicado ?? hash ?? null, publicada: true });
}

async function sembrar(viejo, etiqueta, hacer) {
  if (mapa[viejo]?.publicada) {
    console.log(`  = ${etiqueta}: ya estaba (${mapa[viejo].nuevo.slice(0, 8)})`);
    return;
  }
  await hacer();
  console.log(`  ✓ ${etiqueta}: ${mapa[viejo].nuevo.slice(0, 8)} · ${RED.explorador}/tx/${mapa[viejo].tx ?? ""}`);
}

const fallas = [];
let hechas = 0;
const fallo = (etiqueta, e) => {
  fallas.push(`${etiqueta}: ${e?.message ?? e}`);
  console.log(`  ✗ ${etiqueta}: ${e?.message ?? e}`);
};

// Works first, one by one and in their order.
console.log("\nObras:");
for (const { obra } of arboles) {
  const etiqueta = `"${obra.titulo}" — ${obra.nombre}`;
  try {
    await sembrar(obra.id, etiqueta, () =>
      enCola(obra.autor, async () => {
        await fondear(obra.autor);
        const cuenta = cuentaDe(obra.autor).publicKey();
        const doc = documentos.get(obra.id);
        const { foto, audio } = archivos.get(obra.id);
        const digest = await umbral.codigoDe(doc);
        const id = (await umbral.idDe(cuenta, digest)).toString("hex");
        anotar(obra.id, { nuevo: id, cuenta });
        const sala = obra.sala ? await prepararSala(obra.sala, cuenta) : null;
        const foto_ruta = foto ? `${id}/foto.${EXTENSION[foto.type]}` : null;
        const audio_ruta = audio ? `${id}/audio.${EXTENSION_AUDIO[audio.type]}` : null;
        await reintentar("borrador", () => base.guardarBorrador({ id, digest: digest.toString("hex"), autor: cuenta, artista: cuenta, moneda: XLM_ID, padre: null, sala, foto_ruta, audio_ruta }, doc));
        if (foto) await reintentar("subir foto", () => base.subirArchivo("obras", foto_ruta, foto));
        if (audio) await reintentar("subir audio", () => base.subirArchivo("audios", audio_ruta, audio));
        await pagarYPublicar(obra.id, id, () => umbral.dejarHuella(cuenta, firmante(obra.autor), doc, precios.huella, XLM_ID, sala ?? undefined));
      }),
    );
    hechas++;
  } catch (e) {
    fallo(etiqueta, e);
  }
}

// Then the stamps: each work in its order, several works at once.
console.log(`\nHuellas (${A_LA_VEZ} obras a la vez):`);
await deATantos(arboles, A_LA_VEZ, async ({ obra, huellas }) => {
  if (!mapa[obra.id]?.publicada) return;
  const artista = mapa[obra.id].cuenta;
  for (const h of huellas) {
    const etiqueta = `"${obra.titulo}" ← ${h.nombre}`;
    try {
      await sembrar(h.id, etiqueta, () =>
        enCola(h.autor, async () => {
          await fondear(h.autor);
          const cuenta = cuentaDe(h.autor).publicKey();
          const doc = documentos.get(h.id);
          const padre = mapa[h.padre]?.nuevo;
          if (!padre || !mapa[h.padre].publicada) throw new Error("su huella anterior todavía no está publicada");
          const digest = await umbral.codigoDe(doc);
          const id = (await umbral.idDe(cuenta, digest)).toString("hex");
          anotar(h.id, { nuevo: id, cuenta });
          // On the contract, a continuation inherits its work's room: the draft has to say the same.
          const sala = obra.sala ? mapa[`sala:${obra.sala}`].nuevo : null;
          await reintentar("borrador", () => base.guardarBorrador({ id, digest: digest.toString("hex"), autor: cuenta, artista, moneda: XLM_ID, padre, sala }, doc));
          await pagarYPublicar(h.id, id, () => umbral.continuar(cuenta, firmante(h.autor), padre, doc, precios.continuar, XLM_ID));
        }),
      );
      hechas++;
    } catch (e) {
      fallo(etiqueta, e);
    }
  }
});

console.log(`\n${fallas.length ? "Incompleto" : "Listo"}: ${hechas} de ${total} sembradas en ${CONTRATO_ID}. El mapa id viejo → id nuevo quedó en privado/siembra/.`);
if (fallas.length) console.log(`Fallaron ${fallas.length} (vuelve a correr el mismo comando: sigue donde quedó):\n${fallas.map((f) => `  - ${f}`).join("\n")}`);
await vite.close();
process.exit(fallas.length ? 1 : 0);
