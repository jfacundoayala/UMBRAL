// Limpieza de cada hora (la pide la base con privado.pedir_limpieza()).
// 1. Borradores sin pagar de más de 24 horas: antes de borrar se consulta el contrato.
//    (Así nadie usa los depósitos públicos para guardar archivos sin pagar por días.)
//    Si la huella está pagada, no se borra: se pide publicarla. Si la red no responde, no se toca.
//    Si no está pagada, se borran sus archivos y después la fila.
// 2. Archivos que no usa ninguna huella (subidos hace más de un día): se borran.
// No recibe datos del navegador: decide todo leyendo la base y la red.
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

/** true: pagada en algún contrato. false: en ninguno. null: no se pudo consultar. */
async function pagada(red: rpc.Server, id: string): Promise<boolean | null> {
  try {
    for (const c of CONTRATOS) {
      const tx = new TransactionBuilder(new Account(CUENTA_LECTURA, "0"), { fee: BASE_FEE, networkPassphrase: FRASE })
        .addOperation(new Contract(c).call("obtener", xdr.ScVal.scvBytes(Buffer.from(id, "hex"))))
        .setTimeout(30)
        .build();
      const sim = await red.simulateTransaction(tx);
      if (rpc.Api.isSimulationSuccess(sim) && sim.result) return true;
      // Un error que no sea "no existe" deja la duda: no se borra.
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
  // Solo la propia base la pide (tarea de cada hora, con la clave interna). Nadie de afuera.
  const { data: interno } = await base.rpc("es_interno", { p_interno: req.headers.get("x-umbral-interno") ?? "" });
  if (interno !== true) return responder(401, { error: "No autorizado." });
  const red = new rpc.Server(RPC);
  const informe = { revisados: 0, publicados: 0, borrados: 0, dudosos: 0, archivos: 0, errores: [] as string[] };

  // 1. Borradores viejos sin publicar.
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
      // Está pagada: se publica, nunca se borra.
      const r = await fetch(`${url}/functions/v1/publicar`, {
        method: "POST",
        // Con la clave de servicio: el límite de pedidos de publicar no aplica al propio servidor.
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}` },
        body: JSON.stringify({ id: h.id }),
      }).catch(() => null);
      if (r?.ok) informe.publicados++;
      else informe.dudosos++;
      continue;
    }
    // No está pagada: primero los archivos, después la fila.
    for (const [deposito, ruta] of [["obras", h.foto_ruta], ["audios", h.audio_ruta]] as const) {
      if (!ruta) continue;
      const { error: e } = await base.storage.from(deposito).remove([ruta]);
      if (e) informe.errores.push(`${deposito}/${ruta}: ${e.message}`);
    }
    const { error: e2 } = await base.from("huellas").delete().eq("id", h.id).eq("estado", "pendiente");
    if (e2) informe.errores.push(`fila ${h.id.slice(0, 8)}: ${e2.message}`);
    else informe.borrados++;
  }

  // 2. Archivos que no usa ninguna huella.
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
