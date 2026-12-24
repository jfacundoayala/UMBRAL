// Saves or removes a favorite. Free, but only with an account: the wallet signs a
// message (not a transaction, it costs nothing) and the signature is checked here.
// The signature names the action and the stamp, and is good for a few minutes (see firma.ts).
import { origenValido } from "../_shared/origen.ts";
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { StrKey } from "npm:@stellar/stellar-sdk@17.5.0";
import { firmaValida, mensajeDe, vigente, type Accion } from "./firma.ts";

// Only the UMBRAL web (and localhost) can call from a browser: see _shared/origen.ts.
// UMBRAL_ORIGENES, if set, is the exact list (comma-separated). With no Origin header
// (the database, the limpiar function) it is served anyway: that is not a browser.
const ORIGENES = Deno.env.get("UMBRAL_ORIGENES");
const origenPermitido = (o: string) => origenValido(o, ORIGENES);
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

/** Requests a minute under one name (stored as SHA-256). If the database does not answer, nobody is stopped: the limit
 *  is a protection, not a requirement. */
async function frenado(base: ReturnType<typeof createClient>, nombre: string, tope: number): Promise<boolean> {
  const clave = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(nombre))), (b) => b.toString(16).padStart(2, "0")).join("");
  const { data } = await base.rpc("permitir_pedido", { p_clave: clave, p_tope: tope, p_interno: null });
  return data === false;
}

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
  const base = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const muchos = () => responder(429, { error: "Demasiados pedidos seguidos. Esperá un minuto y probá de nuevo." });
  // Everyone in a venue shares one connection, so this first limit is wide: it only stops a flood of unsigned requests.
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
  if (await frenado(base, `favoritos:${ip}`, 300)) return muchos();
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
  // The real limit is per account and counts only signed requests: one visitor cannot use up another's.
  if (await frenado(base, `favoritos-cuenta:${cuenta}`, 30)) return muchos();

  if (accion === "quitar") {
    const { error } = await base.from("favoritos").delete().eq("cuenta", cuenta).eq("huella_id", huella_id);
    return error ? responder(500, { error: "No se pudo quitar." }) : responder(200, { ok: true });
  }
  const { data: h, error: noLeyo } = await base.from("huellas").select("id").eq("id", huella_id).eq("estado", "publicada").eq("oculta", false).maybeSingle();
  if (noLeyo) return responder(500, { error: "No se pudo guardar." });
  if (!h) return responder(404, { error: "Esa huella no está publicada." });
  const { error } = await base.from("favoritos").upsert({ cuenta, huella_id }, { onConflict: "cuenta,huella_id", ignoreDuplicates: true });
  return error ? responder(500, { error: "No se pudo guardar." }) : responder(200, { ok: true });
}
