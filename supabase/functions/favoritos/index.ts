// Saves or removes a favorite. Free, but only with an account: the wallet signs a
// message (not a transaction, it costs nothing) and the signature is checked here.
// The signature names the action and the stamp, and is good for a few minutes (see firma.ts).
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { StrKey } from "npm:@stellar/stellar-sdk@17.5.0";
import { firmaValida, mensajeDe, vigente, type Accion } from "./firma.ts";

// Only the UMBRAL web (and its previews and localhost) can call from a browser.
// UMBRAL_ORIGENES, if set, is the exact list (comma-separated). With no Origin header
// (the database, the limpiar function) it is served anyway: that is not a browser.
const ORIGENES = Deno.env.get("UMBRAL_ORIGENES");
const ORIGEN_OK = /^(https:\/\/umbral[a-z0-9-]*\.vercel\.app|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const origenPermitido = (o: string) => (ORIGENES ? ORIGENES.split(",").includes(o) : ORIGEN_OK.test(o));
const CORS = {
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const responder = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const origen = req.headers.get("Origin");
  if (origen && !origenPermitido(origen)) return responder(403, { error: "Origen no permitido." });
  const cors: Record<string, string> = origen ? { ...CORS, "Access-Control-Allow-Origin": origen, Vary: "Origin" } : CORS;
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const r = await atender(req);
  for (const [k, v] of Object.entries(cors)) r.headers.set(k, v);
  return r;
});

async function atender(req: Request): Promise<Response> {
  if (req.method !== "POST") return responder(405, { error: "Solo POST." });

  let c: Record<string, string>;
  try {
    c = await req.json();
  } catch {
    return responder(400, { error: "Pedido mal armado." });
  }
  const { cuenta, huella_id, accion, fecha, firma } = c;
  if (!/^G[A-Z2-7]{55}$/.test(cuenta ?? "") || !/^[0-9a-f]{64}$/.test(huella_id ?? "") || !["guardar", "quitar"].includes(accion) || !fecha || !firma) {
    return responder(400, { error: "Faltan datos." });
  }
  if (!vigente(fecha)) return responder(401, { error: "La firma venció. Probá de nuevo." });
  let clave: Uint8Array;
  try {
    clave = new Uint8Array(StrKey.decodeEd25519PublicKey(cuenta));
  } catch {
    return responder(400, { error: "Esa cuenta no es válida." });
  }
  if (!(await firmaValida(clave, mensajeDe(accion as Accion, huella_id, cuenta, fecha), firma))) {
    return responder(401, { error: "La firma no es de esa cuenta o no es para esta acción." });
  }

  const base = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (accion === "quitar") {
    const { error } = await base.from("favoritos").delete().eq("cuenta", cuenta).eq("huella_id", huella_id);
    return error ? responder(500, { error: "No se pudo quitar." }) : responder(200, { ok: true });
  }
  const { data: h } = await base.from("huellas").select("id").eq("id", huella_id).eq("estado", "publicada").maybeSingle();
  if (!h) return responder(404, { error: "Esa huella no está publicada." });
  const { error } = await base.from("favoritos").upsert({ cuenta, huella_id }, { onConflict: "cuenta,huella_id", ignoreDuplicates: true });
  return error ? responder(500, { error: "No se pudo guardar." }) : responder(200, { ok: true });
}
