// Hourly cleanup (the database asks for it with privado.pedir_limpieza()).
// 1. Unpaid drafts older than 24 hours: the contract is queried before deleting.
//    (So nobody uses the public buckets to store files for days without paying.)
//    If the stamp is paid, it is not deleted: publication is requested. If the network does not answer, it is left alone.
//    If it is not paid, its files are deleted and then the row.
// 2. Files no stamp uses (uploaded more than a day ago): they are deleted.
// It receives nothing from the browser: it decides everything by reading the database and the network.
import { createClient } from "npm:@supabase/supabase-js@2.120.0";
import { Account, BASE_FEE, Contract, rpc, TransactionBuilder, xdr } from "npm:@stellar/stellar-sdk@17.5.0";
import { Buffer } from "node:buffer";

const RPC = Deno.env.get("UMBRAL_RPC") ?? "https://soroban-testnet.stellar.org";
const FRASE = Deno.env.get("UMBRAL_FRASE") ?? "Test SDF Network ; September 2015";
const CONTRATOS = (Deno.env.get("UMBRAL_CONTRATOS") ?? "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72,CBKBVDVMXACPUJ6RTAY5YUBAD34Y6GQOLVVEKN235HPRKAUXXSR4ORHC").split(",");
const CUENTA_LECTURA = "GBLYQUHKR4SOX2UGG5GLH4Y5ECRZTO3GV5PKLEGSHLEFPTGVB6NBPH6B";
const HORAS_BORRADOR = 24;
const POR_VUELTA = 50;

const responder = (estado: number, cuerpo: unknown) =>
  new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } });

/** true: paid on some contract. false: on none. null: the query failed. */
async function pagada(red: rpc.Server, id: string): Promise<boolean | null> {
  try {
    for (const c of CONTRATOS) {
      const tx = new TransactionBuilder(new Account(CUENTA_LECTURA, "0"), { fee: BASE_FEE, networkPassphrase: FRASE })
        .addOperation(new Contract(c).call("obtener", xdr.ScVal.scvBytes(Buffer.from(id, "hex"))))
        .setTimeout(30)
        .build();
      const sim = await red.simulateTransaction(tx);
      if (rpc.Api.isSimulationSuccess(sim) && sim.result) return true;
      // An error other than "does not exist" leaves it uncertain: it is not deleted.
      if (!rpc.Api.isSimulationError(sim) || !/Error\(Contract, #\d+\)/.test(sim.error)) return null;
    }
    return false;
  } catch {
    return null;
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return responder(405, { error: "Solo POST." });
  const url = Deno.env.get("SUPABASE_URL")!;
  const base = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  // Only the database itself asks for it (hourly job, with the internal key). Nobody outside.
  const { data: interno } = await base.rpc("es_interno", { p_interno: req.headers.get("x-umbral-interno") ?? "" });
  if (interno !== true) return responder(401, { error: "No autorizado." });
  const red = new rpc.Server(RPC);
  const informe = { revisados: 0, publicados: 0, borrados: 0, dudosos: 0, archivos: 0, errores: [] as string[] };

  // 1. Old unpublished drafts.
  const limite = new Date(Date.now() - HORAS_BORRADOR * 3_600_000).toISOString();
  const { data: viejos, error } = await base
    .from("huellas")
    .select("id, foto_ruta, audio_ruta")
    .eq("estado", "pendiente")
    .is("tx_hash", null)
    .lt("recibido", limite)
    .order("recibido")
    .limit(POR_VUELTA);
  if (error) return responder(500, { error: "No se pudo leer la base." });

  for (const h of viejos ?? []) {
    informe.revisados++;
    const estado = await pagada(red, h.id);
    if (estado === null) {
      informe.dudosos++;
      continue;
    }
    if (estado) {
      // It is paid: it is published, never deleted.
      const r = await fetch(`${url}/functions/v1/publicar`, {
        method: "POST",
        // With the service key: publicar's request limit does not apply to the server itself.
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}` },
        body: JSON.stringify({ id: h.id }),
      }).catch(() => null);
      if (r?.ok) informe.publicados++;
      else informe.dudosos++;
      continue;
    }
    // It is not paid: files first, then the row.
    for (const [deposito, ruta] of [["obras", h.foto_ruta], ["audios", h.audio_ruta]] as const) {
      if (!ruta) continue;
      const { error: e } = await base.storage.from(deposito).remove([ruta]);
      if (e) informe.errores.push(`${deposito}/${ruta}: ${e.message}`);
    }
    const { error: e2 } = await base.from("huellas").delete().eq("id", h.id).eq("estado", "pendiente");
    if (e2) informe.errores.push(`fila ${h.id.slice(0, 8)}: ${e2.message}`);
    else informe.borrados++;
  }

  // 2. Files no stamp uses.
  const { data: sueltos, error: e3 } = await base.rpc("archivos_sin_uso", { p_limite: 200 });
  if (e3) informe.errores.push(`archivos_sin_uso: ${e3.message}`);
  for (const deposito of ["obras", "audios"]) {
    const rutas = ((sueltos ?? []) as { deposito: string; nombre: string }[]).filter((a) => a.deposito === deposito).map((a) => a.nombre);
    if (!rutas.length) continue;
    const { error: e } = await base.storage.from(deposito).remove(rutas);
    if (e) informe.errores.push(`${deposito}: ${e.message}`);
    else informe.archivos += rutas.length;
  }

  if (informe.errores.length) console.error(`limpiar: ${informe.errores.join(" · ")}`);
  return responder(200, informe);
});
