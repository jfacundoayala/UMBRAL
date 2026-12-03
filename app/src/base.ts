// Lectura y escritura en la base (Supabase) con fetch, sin librería extra.
// El navegador solo puede: leer lo publicado, dejar borradores "pendiente", subir la foto de su borrador y dejar una opinión.
// Publicar lo hace el servidor (función `publicar`), después de ver el pago en la red.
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
  if (!r.ok) throw new Error("No pudimos leer las obras. Prueba de nuevo en un rato.");
  return r.json() as Promise<T>;
}

export type Orden = "huellas" | "nuevas";

/** Obras publicadas. "huellas": las más continuadas primero. "nuevas": las últimas primero. */
/** El cielo muestra lo expuesto en el contrato vigente (desde el 03/12, 08:02 UTC).
 *  Lo anterior (ensayos y contratos viejos) sigue en la red y se abre por su enlace;
 *  sus comprobantes están en docs/txs.md. */
const DESDE_COLECCION = "2026-12-03T08:02:00Z";
export const enElCielo = (h: Pick<Huella, "id" | "recibido">) => new Date(h.recibido) >= new Date(DESDE_COLECCION);

/** La obra de prueba que muestra el sello "Estuve ahí" (encuentro en persona en la red de pruebas). */
export const OBRA_CON_SELLO = "0a84f7abfd03e007ebd0894c405bf29720439225c4b895710d94c81f431764b3";

/** Saca las repetidas: si dos obras tienen el mismo título y la misma firma, queda una sola, la más nueva.
 *  Así una obra sembrada dos veces nunca se ve dos veces. No cambia el orden de las que quedan. */
export function sinRepetidas<T extends Pick<Huella, "id" | "titulo" | "nombre" | "recibido">>(lista: T[]): T[] {
  const clave = (h: T) => [h.titulo, h.nombre].map((x) => (x ?? "").normalize("NFC").trim().toLowerCase().replace(/\s+/g, " ")).join("\n");
  const gana = new Map<string, T>();
  for (const h of lista) {
    const otra = gana.get(clave(h));
    if (!otra || new Date(h.recibido).getTime() > new Date(otra.recibido).getTime()) gana.set(clave(h), h);
  }
  return lista.filter((h) => gana.get(clave(h)) === h);
}

export async function obras(orden: Orden): Promise<Huella[]> {
  const o = orden === "huellas" ? "respuestas_publicadas.desc,recibido.desc" : "recibido.desc";
  const todas = await leer<Huella[]>(`obras_con_conteo?select=${CAMPOS}&order=${o}&limit=200`);
  return sinRepetidas(todas.filter(enElCielo));
}

/** El nombre con el que firmó cada cuenta alguna vez (si firmó con nombre). Para mostrar quiénes fueron a un encuentro. */
export async function nombresDe(cuentas: string[]): Promise<Record<string, string>> {
  const validas = [...new Set(cuentas)].filter((c) => /^G[A-Z2-7]{55}$/.test(c)).slice(0, 100);
  if (validas.length === 0) return {};
  const filas = await leer<{ autor: string; nombre: string | null }[]>(
    `huellas_publicas?select=autor,nombre&autor=in.(${validas.join(",")})&nombre=not.is.null&order=recibido.desc&limit=500`,
  );
  const r: Record<string, string> = {};
  for (const f of filas) if (f.nombre && f.nombre !== "—" && !r[f.autor]) r[f.autor] = f.nombre;
  return r;
}

/** Las huellas que dejó una cuenta sobre obras de otros, de la más nueva a la más vieja, con el título de su obra. */
export async function acompanadasPor(cuenta: string): Promise<{ huella: Huella; obra: Huella | null }[]> {
  if (!/^G[A-Z2-7]{55}$/.test(cuenta)) return [];
  const mias = await leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&autor=eq.${cuenta}&padre=not.is.null&order=recibido.desc&limit=100`);
  const raices = [...new Set(mias.map((h) => h.raiz).filter((r): r is string => !!r))];
  const obras = raices.length ? await leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&id=in.(${raices.join(",")})`) : [];
  return mias.map((huella) => ({ huella, obra: obras.find((o) => o.id === huella.raiz) ?? null }));
}

/** Las obras que expuso una cuenta, de la más nueva a la más vieja. Para saber si quien entra es artista. */
export async function obrasDe(cuenta: string): Promise<Huella[]> {
  if (!/^G[A-Z2-7]{55}$/.test(cuenta)) return [];
  const lista = await leer<Huella[]>(`obras_con_conteo?select=${CAMPOS}&autor=eq.${cuenta}&order=recibido.desc&limit=50`);
  return sinRepetidas(lista.filter(enElCielo));
}

/** Las obras expuestas en una sala (un encuentro). */
export async function obrasDeSala(sala: string): Promise<Huella[]> {
  if (!/^[0-9a-f]{64}$/.test(sala)) return [];
  return leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&sala=eq.${sala}&padre=is.null&order=recibido.desc&limit=12`);
}

/** Las huellas con texto que la gente le dejó a estas obras, de la más nueva a la más vieja. */
export async function comentariosDe(obras: string[], limite = 4): Promise<Huella[]> {
  const ids = obras.filter((id) => /^[0-9a-f]{64}$/.test(id));
  if (!ids.length) return [];
  return leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&padre=in.(${ids.join(",")})&texto=not.is.null&order=recibido.desc&limit=${limite}`);
}

/** Una obra y todas las huellas que nacieron de ella (la cadena entera, por `raiz`). */
export async function constelacion(idObra: string): Promise<{ obra: Huella | null; huellas: Huella[] }> {
  if (!/^[0-9a-f]{64}$/.test(idObra)) return { obra: null, huellas: [] };
  const filas = await leer<Huella[]>(`huellas_publicas?select=${CAMPOS}&or=(id.eq.${idObra},raiz.eq.${idObra})&order=recibido.asc`);
  const obra = filas.find((h) => h.id === idObra && h.padre === null) ?? null;
  return { obra, huellas: filas.filter((h) => h.id !== idObra) };
}

export const urlFoto = (ruta: string) => `${SUPABASE_URL}/storage/v1/object/public/obras/${ruta}`;
/** Miniaturas livianas (app/public/muestra, 480 px de ancho) de las obras, solo para las tarjetas.
 *  No entran en el código firmado: la ficha muestra siempre la foto firmada de Storage. */
const MINIATURAS = new Set([
  "c9784b9e801d0556f83314777bb4295badedec4231cd11f1ef0b1636ef3019b3",
  "5dcf5e80c5e006fa24dfa1217cfdf709db49792157180bf0a7f85421da153bbf",
  "04f1b66289364637a936641eccb7d5bfdd7d6dec94f8c4ef25b005be19e4850d",
  "268d3deff8f5da8a5bd3f340a61ca5b3d6e951d1b1685422024afeb3426bd005",
  "b442c9c47a742876b4e08b7833a53120dd51e30569840cd95726199a161ff5ca",
  "de1536b3c1b48f18d81c6da1608716dc4c6daf2d9b9d3753581fe78f57c60b4a",
  "139c1f11aa0ee2f44ab3e06b78e0e25984ee66acbf773ccb084deefeb6d7b185",
  "1c5ffc0e1942ef6d932c9f0ec8c17ba4ca470bfd98dd72bd42da7b7b8e2ad61f",
  "dfa25fbcff0b4d973a9441b1a5227e7c511672bc2c5192346c77f01e5e40a9b2",
  "8631f39d7b5ceb3e78238d694689c73a3949e13e5d52106b59db52bcdb0be7ee",
  "b5727d466c015e8c1b98827dfa0a68dda8c02f460572163a0d4544bf17a4c197",
  "86f0de350f26c97a06ffe93bb688f6ad8fab4822c997926030186bcdfe381823",
  "6881f4648edd60f8586d79e39841001844f2a2c55877039e976bcafd641a8874",
  "073c6bf4a076b93a4391b69b717608b52a508a25684c3164432b7da92422e9ea",
  "de947d6af4501326487877d9caca952e4e78e97128f32e8dee4f71be18f42f4f",
  "a94b9a32091c5ec70aa52cb2e8b4aed801c7472c41a268a34222fb152371025d",
  "99ac8e482359eaa363c85abc69785989fdb939caf7c42465fedf3d8bcf2b0625",
  "52f62f696d21c40d049e991d72ff470c54982f781e2bf33d627bb1cff62bd470",
  "913a8d34b99808ebc24b432a183c56df5506f7ea5304d11ffc5f4c924b7ec0a8",
  "a1ced9254950e9714d4ecd14e2f75880ede66cb52654c5d13d1cfbb552e1bed8",
  "d14d9696219c0f0b8b99c7843da9377e1cc24fc634d6fc44eca26153aead4c67",
  "0a84f7abfd03e007ebd0894c405bf29720439225c4b895710d94c81f431764b3",
  "e30f0d2a22269b026bcaf366838de88ea4a09c496fcb3fcbece903adf42ebcad",
  "fcd207119b3a11c36082bd20d13506657500ec9276a7731f79e31f60b97f6401",
  "29bb531d7a214d99b63d9970c2de4cdc6039e3801d1e11661f30d1a7cdc6e78f",
  "8d59fc447fc464b3d83b2e40c033a9e57259bed49bcc76a00d1af2a8b129acf6",
  "41139d61d747d90d945a8b56f9ccd30ba3d5d6c56c61bcdf00c799a655fe2346",
]);
/** Foto para una tarjeta del cielo: la miniatura si hay, si no la foto firmada. */
export const urlTarjeta = (id: string, ruta: string) => (MINIATURAS.has(id) ? `/muestra/${id}.webp` : urlFoto(ruta));
export const urlAudio = (ruta: string) => `${SUPABASE_URL}/storage/v1/object/public/audios/${ruta}`;

/** Deja el borrador invisible. Si ya estaba (mismo id), sigue: es el mismo contenido. */
/** Guarda una opinión. No pide la fila de vuelta: el navegador no puede leer las opiniones. */
export async function enviarOpinion(o: Opinion): Promise<void> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/opiniones`, {
    method: "POST",
    headers: { ...CABECERAS, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(o),
  });
  if (r.ok) return;
  const e = (await r.json().catch(() => ({}))) as { code?: string };
  if (e.code === "42501") throw new Error("No pudimos guardarla. Puede tener una palabra que no admitimos. Cambia el texto y prueba de nuevo.");
  throw new Error("No pudimos guardar tu opinión. Prueba de nuevo en un rato.");
}

/** Guarda el pedido de una institución. Como las opiniones, el navegador solo puede escribirlo. */
export async function enviarContacto(c: Contacto): Promise<void> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/contactos`, {
    method: "POST",
    headers: { ...CABECERAS, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(c),
  });
  if (r.ok) return;
  const e = (await r.json().catch(() => ({}))) as { code?: string };
  if (e.code === "42501") throw new Error("No pudimos guardarlo. Puede tener una palabra que no admitimos. Cambia el texto y prueba de nuevo.");
  throw new Error("No pudimos enviar el pedido. Prueba de nuevo en un rato.");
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
  // Sin pedir la fila de vuelta: el navegador no puede ver borradores.
  const r = await fetch(`${SUPABASE_URL}/rest/v1/huellas`, {
    method: "POST",
    headers: { ...CABECERAS, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify(cuerpo),
  });
  if (r.ok) return;
  const e = (await r.json().catch(() => ({}))) as { code?: string };
  if (e.code === "23505") return; // ya está
  if (e.code === "42501") {
    throw new Error(
      fila.padre
        ? "No pudimos guardar tu texto. Puede tener una palabra que no admitimos, o dejaste muchos borradores sin pagar en la última hora. Cambia el texto o espera un rato."
        : "No pudimos guardar tu obra. Si dejaste muchos borradores sin pagar en la última hora, espera un rato.",
    );
  }
  throw new Error("No pudimos guardar el borrador. Revisa los datos y vuelve a intentar.");
}

/** Sube la foto o el audio del borrador. Tiene que estar el borrador antes. */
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
      ? "No pudimos subir la foto. Prueba con otra (JPG, PNG o WEBP, hasta 5 MB)."
      : "No pudimos subir el audio. Prueba con otro (MP3, M4A, WEBM u OGG, hasta 5 MB).",
  );
}

/** Le pide al servidor que publique: el servidor mira la red y recién ahí la muestra.
 *  La red puede tardar unos segundos en mostrar el pago, por eso reintenta. */
/** Publica un borrador pagado. Sin comprobante, el servidor lo busca en la red. Devuelve el comprobante si lo hay. */
export async function publicar(id: string, tx_hash = ""): Promise<string | null> {
  let ultimo = "No pudimos publicar.";
  for (let intento = 0; intento < 4; intento++) {
    if (intento) await new Promise((r) => setTimeout(r, 2500 * intento));
    const r = await fetch(`${SUPABASE_URL}/functions/v1/publicar`, {
      method: "POST",
      headers: { ...CABECERAS, "Content-Type": "application/json" },
      body: JSON.stringify({ id, tx_hash }),
    });
    const c = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string; tx_hash?: string | null };
    if (r.ok && c.ok) return c.tx_hash ?? (tx_hash || null);
    ultimo = c.error ?? ultimo;
    if (r.status === 400 || r.status === 404 || r.status === 409) break; // no se arregla esperando
  }
  throw new Error(`El pago quedó hecho, pero no se pudo publicar: ${ultimo}`);
}

/** Ids de las huellas que una cuenta guardó como favoritas. */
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

/** Después de retirar en el contrato: el servidor lo comprueba en la red y borra el contenido y los archivos. */
export async function borrarRetirada(id: string): Promise<void> {
  let ultimo = "No se pudo borrar el contenido.";
  for (let intento = 0; intento < 4; intento++) {
    if (intento) await new Promise((r) => setTimeout(r, 2500 * intento));
    const r = await fetch(`${SUPABASE_URL}/functions/v1/retirar`, {
      method: "POST",
      headers: { ...CABECERAS, "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const c = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (r.ok && c.ok) return;
    ultimo = c.error ?? ultimo;
    // 409: la red todavía la ve activa; puede ser demora, se reintenta.
    if (r.status === 400 || r.status === 404) break;
  }
  throw new Error(`La huella quedó retirada en la red, pero no se pudo borrar su contenido: ${ultimo}. Vuelve a intentar.`);
}
