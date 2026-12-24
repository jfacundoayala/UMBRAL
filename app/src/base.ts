// Reading and writing the database (Supabase) with fetch, with no extra library.
// The browser can only: read what is published, leave drafts as "pendiente", upload its draft's photo and leave feedback.
// Publishing is done by the server (the `publicar` function), after it sees the payment on the network.
import type { Contacto } from "./contactos";
import { SUPABASE_CLAVE_PUBLICA, SUPABASE_URL } from "./config";
import type { Documento } from "./umbral";
import type { Opinion } from "./opiniones";

const CABECERAS = { apikey: SUPABASE_CLAVE_PUBLICA, Authorization: `Bearer ${SUPABASE_CLAVE_PUBLICA}` };

export type Huella = {
  id: string;
  digest: string;
  tx_hash: string | null;
  autor: string;
  artista: string;
  moneda: string;
  padre: string | null;
  estado: "publicada" | "retirada";
  nombre: string | null;
  titulo: string | null;
  descripcion: string | null;
  texto: string | null;
  foto_ruta: string | null;
  audio_ruta: string | null;
  sala: string | null;
  creado: string;
  recibido: string;
  raiz: string | null;
  respuestas_publicadas: number;
};

const CAMPOS = "id,digest,tx_hash,autor,artista,moneda,padre,sala,estado,nombre,titulo,descripcion,texto,foto_ruta,audio_ruta,creado,recibido,raiz,respuestas_publicadas";

async function leer<T>(ruta: string): Promise<T> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, { headers: CABECERAS });
  if (!r.ok) throw new Error("No pudimos leer las obras. Probá de nuevo en un rato.");
  return r.json() as Promise<T>;
}

export type Orden = "huellas" | "nuevas";

/** Published works. "huellas": the most continued first. "nuevas": the latest first. */
/** The sky shows what was exhibited on the current contract (since 3 Dec, 08:02 UTC).
 *  What came before (rehearsals and old contracts) stays on the network and opens by its link;
 *  its receipts are in docs/transactions.md. */
const DESDE_COLECCION = "2026-12-03T16:38:00Z";
export const enElCielo = (h: Pick<Huella, "id" | "recibido">) => new Date(h.recibido) >= new Date(DESDE_COLECCION);

/** The test work that shows the "Estuve ahí" seal (in-person event on the test network). */
export const OBRA_CON_SELLO = "1f71fdb6e3be05d64670894d3a817ff4009f6379d72a30cc66d25ccdd51344ae";

/** Removes duplicates: if two works have the same title and the same signature, only one remains, the newest.
 *  So a work seeded twice is never seen twice. It does not change the order of the ones that remain. */
export function sinRepetidas<T extends Pick<Huella, "id" | "titulo" | "nombre" | "recibido">>(lista: T[]): T[] {
  const clave = (h: T) => [h.titulo, h.nombre].map((x) => (x ?? "").normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ")).join("\n");
  const gana = new Map<string, T>();
  for (const h of lista) {
    const otra = gana.get(clave(h));
    if (!otra || new Date(h.recibido).getTime() > new Date(otra.recibido).getTime()) gana.set(clave(h), h);
  }
  return lista.filter((h) => gana.get(clave(h)) === h);
}

/** The works created by the automated tests (npm run e2e) sign like this. They stay on the network and in docs/transactions.md,
 *  but they are not shown in the public collection. */
export const deLasPruebas = (h: Pick<Huella, "nombre">) => /^(artista|visitante) de prueba$/i.test((h.nombre ?? "").trim());

export async function obras(orden: Orden): Promise<Huella[]> {
  const o = orden === "huellas" ? "respuestas_publicadas.desc,recibido.desc" : "recibido.desc";
  const todas = await leer<Huella[]>(`obras_con_conteo?select=${CAMPOS}&order=${o}&limit=200`);
  return sinRepetidas(todas.filter((h) => enElCielo(h) && !deLasPruebas(h)));
}

/** The name each account signed with at some point (if it signed with a name). To show who went to an event. */
export async function nombresDe(cuentas: string[]): Promise<Record<string, string>> {
  const validas = [...new Set(cuentas)].filter((c) => /^[GC][A-Z2-7]{55}$/.test(c));
  // In groups of 100, so the address stays short however many people went.
  const grupos: string[][] = [];
  for (let i = 0; i < validas.length; i += 100) grupos.push(validas.slice(i, i + 100));
  const tandas = await Promise.all(
    grupos.map((g) =>
      leer<{ autor: string; nombre: string | null }[]>(
        `huellas_publicas?select=autor,nombre&autor=in.(${g.join(",")})&nombre=not.is.null&order=recibido.desc&limit=500`,
      ),
    ),
  );
  const r: Record<string, string> = {};
  for (const f of tandas.flat()) if (f.nombre && f.nombre !== "—" && !r[f.autor]) r[f.autor] = f.nombre;
  return r;
}

/** The stamps an account left on other people's works, from newest to oldest, with the title of their work. */
export async function acompanadasPor(cuenta: string): Promise<{ huella: Huella; obra: Huella | null }[]> {
  if (!/^[GC][A-Z2-7]{55}$/.test(cuenta)) return [];
  const mias = await leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&autor=eq.${cuenta}&padre=not.is.null&order=recibido.desc&limit=100`);
  const raices = [...new Set(mias.map((h) => h.raiz).filter((r): r is string => !!r))];
  const obras = raices.length ? await leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&id=in.(${raices.join(",")})`) : [];
  return mias.map((huella) => ({ huella, obra: obras.find((o) => o.id === huella.raiz) ?? null }));
}

/** The works an account exhibited, from newest to oldest. To know whether whoever signs in is an artist. */
export async function obrasDe(cuenta: string): Promise<Huella[]> {
  if (!/^[GC][A-Z2-7]{55}$/.test(cuenta)) return [];
  const lista = await leer<Huella[]>(`obras_con_conteo?select=${CAMPOS}&autor=eq.${cuenta}&order=recibido.desc&limit=50`);
  return sinRepetidas(lista.filter(enElCielo));
}

/** The works exhibited in a room (an event). `curadas` are the works a sample exhibition shows on the site:
 *  they come first, in that order, so every page lists the same works for the same exhibition. */
export async function obrasDeSala(sala: string, curadas: string[] = []): Promise<Huella[]> {
  if (!/^[0-9a-f]{64}$/.test(sala)) return [];
  const ids = curadas.filter((id) => /^[0-9a-f]{64}$/.test(id));
  const [deLaSala, elegidas] = await Promise.all([
    leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&sala=eq.${sala}&padre=is.null&order=recibido.desc&limit=12`),
    ids.length ? leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&id=in.(${ids.join(",")})&padre=is.null`).catch(() => [] as Huella[]) : Promise.resolve([] as Huella[]),
  ]);
  const todas = new Map<string, Huella>();
  for (const id of ids) {
    const h = elegidas.find((x) => x.id === id) ?? deLaSala.find((x) => x.id === id);
    if (h) todas.set(id, h);
  }
  for (const h of deLaSala) if (!todas.has(h.id)) todas.set(h.id, h);
  return [...todas.values()].filter((h) => !deLasPruebas(h));
}

/** The stamps with text that people left on these works, from newest to oldest. */
export async function comentariosDe(obras: string[], limite = 4): Promise<Huella[]> {
  const ids = obras.filter((id) => /^[0-9a-f]{64}$/.test(id));
  if (!ids.length) return [];
  return leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&padre=in.(${ids.join(",")})&texto=not.is.null&order=recibido.desc&limit=${limite}`);
}

/** A work and every stamp that grew from it (the whole chain, by `raiz`). */
export async function constelacion(idObra: string): Promise<{ obra: Huella | null; huellas: Huella[] }> {
  if (!/^[0-9a-f]{64}$/.test(idObra)) return { obra: null, huellas: [] };
  const filas = await leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&or=(id.eq.${idObra},raiz.eq.${idObra})&order=recibido.asc`);
  const obra = filas.find((h) => h.id === idObra && h.padre === null) ?? null;
  return { obra, huellas: filas.filter((h) => h.id !== idObra) };
}

export const urlFoto = (ruta: string) => `${SUPABASE_URL}/storage/v1/object/public/obras/${ruta}`;
/** Light thumbnails (app/public/muestra, 480 px wide) of the works, only for the cards.
 *  They are not part of the signed code: the work page always shows the signed photo from Storage. */
const MINIATURAS = new Set([
  "9c4c3754eee515314d55ca84f49b5f6c822ec4715d45971c44e51656b3cdeed7",
  "5aadc2c28e465bdf5cdaf5a70899313121d5e25df1fb05da0bca695b79e6bf4a",
  "2e845dcee29e769780362e68d38454190c037fd153aab732c0fea1ba594e14b8",
  "1abffc0842e173a77c6f9360a16be2f72e543a32ea609321e767077e79182c28",
  "8103edbbe7f73b20f70968a78ad61f9a25c8c49d1e283831167eea757bb6f401",
  "469a27f6b40f7e8b1d3f587cadf97b5c544077158074847724e9f2ad32965251",
  "d94ea462905b9b8b9cbc5cd88262e78584e21cfa95529fb38718e5bb41ab3908",
  "23a7993e870bed6cfda535ecd5e0714be5ef37355be7c970d3b5b67efefa25c6",
  "aaf51b88e337026d9938b23e010950e17ac22882cc66799462517edb4bf6cbfa",
  "58d8663b04a42a0f6664142be8514461223c5666812868ad2432408b3996ba8d",
  "fff1ace5e8ddb5d557093fad8df5efafadc6c7c1020bcdad1441b89c16c2da3a",
  "8dfd4d135dc4193edfa96d9da37beb41ec06f7b72dac16b275903daf2cb35bfc",
  "8d88e3bf3d9b0822168037ca71a25758595bc595cc9da5e0cc1c3d9766e53523",
  "ea9840f6b690f1aa6a63b87104e2f7aa03a4c6755a1f3d8fc8fca12e66421731",
  "e383fbc62b9aa8c53edf9c5117de77c056b1a7abf8de945f958255e50ad546b4",
  "0462813ae4871b857aaf3516dcb0dcc6280d13626d501f89701257b2c3420c19",
  "a5af7730e5d39e92e2ee2d10a284b8e9c50acf1183b4bf099988eb046c2cfd0a",
  "ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e",
  "ec53a1f181917e21e815d60f154d522ab8d998a418aa641547ecf711074b0c7a",
  "11abf74bba28f1603d5ced6a8d500a562f3a0bdc6641f156162318c6fb66f260",
  "8edfe50fb912729e388d05f12e38259c421b033eeecea0a62310134c8beffdec",
  "1f71fdb6e3be05d64670894d3a817ff4009f6379d72a30cc66d25ccdd51344ae",
  "adf35225b79192c9a117390223ec71ab7f70dcc4bf797f4f2b5618748815f8aa",
  "26f86b5afed31f2c262a0ec9257cdb4885eec337fcbc797616034ef3e4eb1ad3",
  "e52f7fee3cff2864003b3da4df9dead6ea789129e93cad9bffd4eb800d43d930",
  "b1e264a4e5ef0ceb879c0235974af4b1fc6035517058bb8ef238783194aaf45e",
  "1f98566acab64e325a9c649e54ff45503651396b42230a2855cd76c6485de493",
]);
/** Photo for a sky card: the thumbnail if there is one, otherwise the signed photo. */
export const urlTarjeta = (id: string, ruta: string) => (MINIATURAS.has(id) ? `/muestra/${id}.webp` : urlFoto(ruta));
export const urlAudio = (ruta: string) => `${SUPABASE_URL}/storage/v1/object/public/audios/${ruta}`;

/** Leaves the draft invisible. If it was already there (same id), it stays: it is the same content. */
/** Saves feedback. It does not ask for the row back: the browser cannot read the feedback. */
export async function enviarOpinion(o: Opinion): Promise<void> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/opiniones`, {
    method: "POST",
    headers: { ...CABECERAS, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(o),
  });
  if (r.ok) return;
  const e = (await r.json().catch(() => ({}))) as { code?: string };
  if (e.code === "42501") throw new Error("No pudimos guardarla. Puede tener una palabra que no admitimos. Cambiá el texto y probá de nuevo.");
  throw new Error("No pudimos guardar tu opinión. Probá de nuevo en un rato.");
}

/** Saves an institution's request. Like feedback, the browser can only write it. */
export async function enviarContacto(c: Contacto): Promise<void> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/contactos`, {
    method: "POST",
    headers: { ...CABECERAS, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(c),
  });
  if (r.ok) return;
  const e = (await r.json().catch(() => ({}))) as { code?: string };
  if (e.code === "42501") throw new Error("No pudimos guardarlo. Puede tener una palabra que no admitimos. Cambiá el texto y probá de nuevo.");
  throw new Error("No pudimos enviar el pedido. Probá de nuevo en un rato.");
}

export async function guardarBorrador(
  fila: { id: string; digest: string; autor: string; artista: string; moneda: string; padre: string | null; sala?: string | null; foto_ruta?: string | null; audio_ruta?: string | null },
  doc: Documento,
): Promise<void> {
  const cuerpo = {
    ...fila,
    estado: "pendiente",
    nombre: doc.nombre,
    titulo: doc.titulo || null,
    descripcion: doc.descripcion || null,
    texto: doc.texto || null,
    foto_ruta: fila.foto_ruta ?? null,
    audio_ruta: fila.audio_ruta ?? null,
    sala: fila.sala ?? null,
    derechos: doc.derechos ?? null,
    sal: doc.sal,
    creado: doc.creado,
  };
  // Without asking for the row back: the browser cannot see drafts.
  const r = await fetch(`${SUPABASE_URL}/rest/v1/huellas`, {
    method: "POST",
    headers: { ...CABECERAS, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(cuerpo),
  });
  if (r.ok) return;
  const e = (await r.json().catch(() => ({}))) as { code?: string };
  if (e.code === "23505") return; // already there
  if (e.code === "42501") {
    // What they were replying to may be gone since the page was opened: then no change to the text would help.
    if (fila.padre) {
      const sigue = await leer<{ id: string }[]>(`huellas_publicas?select=id&id=eq.${fila.padre}&estado=eq.publicada`).catch(() => null);
      if (sigue && sigue.length === 0) throw new Error("Esa huella ya no está disponible. Volvé a cargar la página.");
    }
    throw new Error(
      fila.padre
        ? "No pudimos guardar tu texto. Puede tener una palabra que no admitimos, o dejaste muchos borradores sin pagar en la última hora. Cambiá el texto o esperá un rato."
        : "No pudimos guardar tu obra. Si dejaste muchos borradores sin pagar en la última hora, esperá un rato.",
    );
  }
  throw new Error("No pudimos guardar el borrador. Revisá los datos y volvé a intentar.");
}

/** Uploads the draft's photo or audio. The draft has to be there first. */
export async function subirArchivo(deposito: "obras" | "audios", ruta: string, archivo: File): Promise<void> {
  const r = await fetch(`${SUPABASE_URL}/storage/v1/object/${deposito}/${ruta}`, {
    method: "POST",
    headers: { ...CABECERAS, "Content-Type": archivo.type.split(";")[0], "x-upsert": "false" },
    body: archivo,
  });
  if (r.ok) return;
  const t = await r.text();
  if (/already exists|Duplicate/i.test(t)) return;
  throw new Error(
    deposito === "obras"
      ? "No pudimos subir la foto. Probá con otra (JPG, PNG o WEBP, hasta 5 MB)."
      : "No pudimos subir el audio. Probá con otro (MP3, M4A, WEBM u OGG, hasta 5 MB).",
  );
}

/** `publicar` sleeps when nobody uses it and takes most of a second to start: it is woken up while the person signs. */
export const despertarPublicar = () => void fetch(`${SUPABASE_URL}/functions/v1/publicar`, { method: "OPTIONS" }).catch(() => undefined);

/** Asks the server to publish: the server looks at the network and only then shows it.
 *  The network can take a few seconds to show the payment, so it retries. */
/** Publishes a paid draft. Without a receipt, the server looks for it on the network. Returns the receipt if there is one. */
export async function publicar(id: string, tx_hash = ""): Promise<string | null> {
  let ultimo = "No pudimos publicar.";
  let estado = 0;
  for (let intento = 0; intento < 4; intento++) {
    // If the server asked to wait (too many requests in a row), it waits longer: the limit is per minute.
    if (intento) await new Promise((r) => setTimeout(r, estado === 429 ? 20_000 : 2500 * intento));
    const r = await fetch(`${SUPABASE_URL}/functions/v1/publicar`, {
      method: "POST",
      headers: { ...CABECERAS, "Content-Type": "application/json" },
      body: JSON.stringify({ id, tx_hash }),
    });
    const c = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string; tx_hash?: string | null };
    if (r.ok && c.ok) return c.tx_hash ?? (tx_hash || null);
    ultimo = c.error ?? ultimo;
    estado = r.status;
    if (r.status === 400 || r.status === 404 || r.status === 409) break; // waiting will not fix it
  }
  throw new Error(`El pago quedó hecho, pero no se pudo publicar: ${ultimo}`);
}

/** Ids of the stamps an account saved as favorites. */
export async function favoritosDe(cuenta: string): Promise<Set<string>> {
  const filas = await leer<{ huella_id: string }[]>(`favoritos?select=huella_id&cuenta=eq.${cuenta}`);
  return new Set(filas.map((f) => f.huella_id));
}

export async function cambiarFavorito(datos: { cuenta: string; huella_id: string; accion: "guardar" | "quitar"; fecha: string; firma: string }) {
  const r = await fetch(`${SUPABASE_URL}/functions/v1/favoritos`, {
    method: "POST",
    headers: { ...CABECERAS, "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  const c = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!r.ok || !c.ok) throw new Error(c.error ?? "No se pudo guardar el favorito.");
}

/** After withdrawing on the contract: the server checks it on the network and deletes the content and the files. */
export async function borrarRetirada(id: string): Promise<void> {
  let ultimo = "No se pudo borrar el contenido.";
  let estado = 0;
  for (let intento = 0; intento < 4; intento++) {
    // If the server asked to wait (too many requests in a row), it waits longer: the limit is per minute.
    if (intento) await new Promise((r) => setTimeout(r, estado === 429 ? 20_000 : 2500 * intento));
    const r = await fetch(`${SUPABASE_URL}/functions/v1/retirar`, {
      method: "POST",
      headers: { ...CABECERAS, "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const c = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (r.ok && c.ok) return;
    ultimo = c.error ?? ultimo;
    estado = r.status;
    // 409: the network still sees it as active; it may be a delay, so it retries.
    if (r.status === 400 || r.status === 404) break;
  }
  throw new Error(`La huella quedó retirada en la red, pero no se pudo borrar su contenido: ${ultimo}. Volvé a intentar.`);
}
