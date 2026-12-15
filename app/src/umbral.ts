// Puente entre las pantallas y el contrato de UMBRAL.
// Cada acción: arma el pedido, lo simula, pide la firma a la billetera, lo manda y devuelve el comprobante.
import { Buffer } from "buffer";
import { Address, Keypair, Networks, rpc, scValToNative, StrKey, TransactionBuilder, xdr } from "@stellar/stellar-sdk";
import { Client } from "./contrato/cliente";
import { Client as ClienteSellos } from "./contrato/sellos";
import { CONTRATO_ID, MONEDA_ID, RED, SELLOS_ID, UNIDAD } from "./config";
import { nuevaSal, otraCuenta, otraRed, PagoSinConfirmar, RechazadaPorLaRed } from "./sin-red";
import { mandarPatrocinada, PATROCINIO } from "./patrocinio";
import { funcionParaMonto } from "./monto-huella";
import type { CambioPendiente } from "./avisos-red";
export { nuevaSal, PagoSinConfirmar, RechazadaPorLaRed };

/** Función que firma un pedido con la billetera de la persona. `cuenta` es la cuenta que tiene que firmar. */
export type Firmar = (xdr: string, cuenta?: string) => Promise<{ signedTxXdr: string }>;

/** `false` si el pedido volvió firmado, pero por otra cuenta (la billetera cambió de cuenta después de entrar).
 *  Si no trae firmas o no se puede leer, no opina: decide la red. */
export function firmadaPor(xdrFirmado: string, cuenta: string, frase: string = RED.frase): boolean {
  let tx: ReturnType<typeof TransactionBuilder.fromXDR>;
  try {
    tx = TransactionBuilder.fromXDR(xdrFirmado, frase);
  } catch {
    return true;
  }
  if (tx.signatures.length === 0) return true;
  const clave = Keypair.fromPublicKey(cuenta);
  const hash = tx.hash();
  return tx.signatures.some((s) => {
    try {
      return clave.verify(hash, Buffer.from(s.signature.value));
    } catch {
      return false;
    }
  });
}

/** Pide la firma para esa cuenta y comprueba que firmó ella, antes de mandar nada a la red. */
export const firmarComo =
  (cuenta: string, firmar: Firmar) =>
  async (xdr: string) => {
    const firmado = await firmar(xdr, cuenta);
    if (!firmadaPor(firmado.signedTxXdr, cuenta)) {
      // Firmó la cuenta correcta, pero para otra red: la billetera no avisó en qué red estaba.
      const otras = [Networks.PUBLIC, Networks.TESTNET].filter((f) => f !== RED.frase);
      if (otras.some((f) => firmadaPor(firmado.signedTxXdr, cuenta, f))) throw otraRed();
      throw otraCuenta(cuenta);
    }
    return firmado;
  };

export type Comprobante = { hash: string; enlace: string };

/** Lo que se guarda fuera de la red. Su código (SHA-256) es lo único que va al contrato.
 *  Una obra lleva título, descripción y, si quiere, foto, audio o enlace. Una respuesta lleva solo texto. */
/** Lo que declara quien expone una obra sobre sus derechos. Solo en obras; en continuaciones va vacío. */
export type Derechos = "autoria" | "dominio_publico" | "autorizacion";

export type Documento = {
  texto: string;
  nombre: string;
  titulo?: string;
  descripcion?: string;
  /** Código (SHA-256, en hexadecimal) del archivo de la foto. Así la foto tampoco se puede cambiar sin que se note. */
  foto?: string;
  /** Código (SHA-256, en hexadecimal) del archivo de audio. */
  audio?: string;
  enlace?: string;
  derechos?: Derechos;
  creado: string; // fecha ISO
  /** Texto al azar. Sin esto, alguien podría adivinar un texto corto probando hasta dar con el código.
   *  Al borrar el contenido de la base, el código que queda en la red ya no se puede vincular con nada. */
  sal: string;
};


/** Código de un archivo (foto o audio): SHA-256 de sus bytes, en hexadecimal. */
export async function codigoDeArchivo(archivo: Blob): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", await archivo.arrayBuffer());
  return Buffer.from(d).toString("hex");
}

/** El documento tal como se firma: siempre las mismas claves, en orden alfabético.
 *  El servidor repite esta misma cuenta antes de publicar. Si se cambia acá, hay que cambiarla allá. */
export function documentoOrdenado(doc: Documento): string {
  // normalize("NFC"): el mismo texto escrito en otro dispositivo da el mismo código.
  const t = (x?: string) => (x ?? "").normalize("NFC");
  return JSON.stringify({
    audio: doc.audio ?? "",
    creado: doc.creado,
    derechos: doc.derechos ?? "",
    descripcion: t(doc.descripcion),
    enlace: doc.enlace ?? "",
    foto: doc.foto ?? "",
    nombre: t(doc.nombre),
    sal: doc.sal,
    texto: t(doc.texto),
    titulo: t(doc.titulo),
  });
}

/** Código del contenido: SHA-256 del documento ordenado. */
export async function codigoDe(doc: Documento): Promise<Buffer> {
  const bytes = new TextEncoder().encode(documentoOrdenado(doc));
  return Buffer.from(await crypto.subtle.digest("SHA-256", bytes));
}

function cliente(cuenta?: string, firmar?: Firmar) {
  return new Client({
    contractId: CONTRATO_ID,
    rpcUrl: RED.rpcUrl,
    networkPassphrase: RED.frase,
    publicKey: cuenta,
    signTransaction: cuenta && firmar ? firmarComo(cuenta, firmar) : undefined,
  });
}

const comprobante = (hash: string): Comprobante => ({ hash, enlace: `${RED.explorador}/tx/${hash}` });

/** Identificador de una huella, igual al que calcula el contrato (`id_de`):
 *  SHA-256 de la cuenta del autor (en XDR) seguida del código del contenido.
 *  Se calcula acá para conocerlo antes de pagar, sin otra consulta a la red. */
export async function idDe(cuenta: string, digest: Buffer): Promise<Buffer> {
  const autor = new Address(cuenta).toScVal().toXDR();
  const datos = new Uint8Array(autor.length + digest.length);
  datos.set(autor, 0);
  datos.set(digest, autor.length);
  return Buffer.from(await crypto.subtle.digest("SHA-256", datos));
}

/** Los errores del contrato, en palabras. El número es el del contrato. */
const ERRORES: Record<number, string> = {
  1: "Ya dejaste esta huella.",
  2: "Esa huella no existe.",
  3: "Esa huella o su obra fue retirada.",
  4: "Esa huella no admite más huellas encima.",
  5: "Esa moneda no está aceptada.",
  6: "El monto tiene que ser mayor que cero.",
  7: "No tenés nada para cobrar.",
  8: "Solo quien dejó la huella puede retirarla.",
  11: "El monto es demasiado grande.",
  12: "Esa sala no existe.",
  15: "Esa muestra no es válida o ya cerró.",
  16: "El fondo de la sala no alcanza.",
  20: "Esa sala todavía no registró tu llegada. Podés dejar tu obra sin nombrar la sala.",
  14: "El precio cambió mientras decidías. Volvé a intentar para ver el precio nuevo.",
};

export function enPalabras(e: unknown): Error {
  // La billetera a veces rechaza con un objeto {code, message} en vez de un Error.
  const texto = e instanceof Error ? e.message : String((e as { message?: string } | null)?.message ?? e);
  const m = texto.match(/Error\(Contract, #(\d+)\)/);
  if (m && ERRORES[Number(m[1])]) return new Error(ERRORES[Number(m[1])]);
  if (/^Tu billetera está en otra (cuenta|red)/.test(texto)) return e as Error;
  if (/tx_?bad_?auth/i.test(texto)) return new Error("Tu billetera firmó con otra cuenta. Cambiá a la cuenta con la que entraste y probá de nuevo.");
  if (/trustline|TrustlineMissing|#13\b/i.test(texto)) return new Error("Tu cuenta todavía no tiene dólares digitales. Elegí pagar con saldo de prueba arriba y volvé a intentar.");
  if (/balance is not sufficient|insufficient|underfunded|#10\b/i.test(texto)) return new Error('No te alcanza el saldo. Si tu cuenta es nueva, tocá "Cargar saldo gratis" arriba.');
  if (/account not found|does not exist|\b404\b/i.test(texto)) return new Error('Tu cuenta todavía no está activa. Tocá "Cargar saldo gratis" arriba y volvé a intentar.');
  if (/declin|reject|cancel|denied|closed|dismiss/i.test(texto)) return new Error("Cancelaste la confirmación. No se cobró nada.");
  if (/failed to fetch|networkerror|timeout|timed out|ECONN|load failed/i.test(texto)) return new Error("No pudimos conectarnos. Revisá tu conexión y probá de nuevo en un minuto.");
  if (/Error\(|HostError|simulat|xdr|wasm|invoke/i.test(texto) || texto.length > 160) {
    console.error(e);
    return new Error("No se pudo completar la acción. Probá de nuevo. Si vuelve a pasar, avisanos.");
  }
  return e instanceof Error ? e : new Error(texto);
}

type Enviado = {
  sendTransactionResponse?: { hash: string };
  getTransactionResponse?: { status: string };
};

/** Firma y manda. Solo devuelve comprobante si la red aceptó la acción. */
type Vigia = { onSubmitted?: (r?: { hash?: string }) => void };

/** `alEnviar` recibe el comprobante apenas la acción sale hacia la red, antes de saber cómo terminó:
 *  quien llama lo guarda ahí, así no se pierde si se cierra la pestaña durante la espera. */
export type AlEnviar = (hash: string) => void;

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** La red contestó "intenta más tarde": no tomó la acción, así que se puede reenviar la misma firmada. */
export const redOcupada = (e: unknown) => /"status":\s*"TRY_AGAIN_LATER"/.test(e instanceof Error ? e.message : String(e));

/** Manda y, si la red está ocupada, reenvía la misma acción ya firmada (no se vuelve a firmar)
 *  con espera creciente: 2, 4 y 8 segundos. */
export async function mandarConEspera<T>(mandar: () => Promise<T>, yaSalio: () => boolean, pausa: (ms: number) => Promise<unknown> = esperar): Promise<T> {
  for (let intento = 0; ; intento++) {
    try {
      return await mandar();
    } catch (e) {
      if (yaSalio() || !redOcupada(e) || intento >= 3) throw e;
      await pausa(2000 * 2 ** intento);
    }
  }
}

/** Lo que devuelve armar: una acción simulada que se puede firmar y mandar (AssembledTransaction). */
type Armada = {
  signAndSend: (o?: { watcher?: Vigia }) => Promise<Enviado>;
  sign?: () => Promise<void>;
  signed?: { toXDR: () => string };
};

/** Firma (una sola vez) y le pide a UMBRAL que pague la comisión. Si UMBRAL la mandó, espera a la red.
 *  `null` si UMBRAL no pudo: entonces la manda la persona y paga ella la comisión. */
export async function mandarConPatrocinio(
  tx: Armada,
  alSalir: (hash: string) => void,
  mandar: (firmada: string) => Promise<string | null> = mandarPatrocinada,
  esperarRed: (hash: string) => Promise<{ status: string }> = (h) => new rpc.Server(RED.rpcUrl).pollTransaction(h, { attempts: 30 }),
): Promise<Enviado | null> {
  if (!PATROCINIO || !tx.sign) return null;
  if (!tx.signed) await tx.sign();
  if (!tx.signed) return null;
  const hash = await mandar(tx.signed.toXDR());
  if (!hash) return null;
  alSalir(hash);
  const r = await esperarRed(hash);
  return { sendTransactionResponse: { hash }, getTransactionResponse: { status: r.status } };
}

async function enviar(armar: () => Promise<Armada>, alEnviar?: AlEnviar, traducir: (e: unknown) => Error = enPalabras): Promise<Comprobante> {
  let enviado: Enviado;
  // El comprobante se conoce apenas sale la acción, antes de saber si salió bien.
  let mandada = "";
  const salio = (hash: string) => {
    mandada = hash;
    alEnviar?.(hash);
  };
  try {
    const tx = await armar(); // acá se simula: si el contrato va a rechazar, falla antes de firmar
    // UMBRAL paga la comisión de la red; si no puede, la manda la persona.
    // Si la red está ocupada se reenvía: signAndSend no vuelve a pedir la firma si ya está firmada.
    enviado = await mandarConEspera(
      async () =>
        (await mandarConPatrocinio(tx, salio)) ??
        tx.signAndSend({
          watcher: {
            onSubmitted: (r) => {
              mandada = r?.hash ?? "";
              if (mandada) alEnviar?.(mandada);
            },
          },
        }),
      () => mandada !== "",
    );
  } catch (e) {
    // Si ya se mandó, cualquier error en la espera (red cortada, "Load failed" en Safari, 503…)
    // no es un rechazo: puede haberse cobrado. Se anota para no perder la huella.
    if (mandada) throw new PagoSinConfirmar(mandada);
    throw traducir(e);
  }
  const hash = enviado.sendTransactionResponse?.hash;
  if (!hash) throw new Error("La red no devolvió un comprobante.");
  const estado = enviado.getTransactionResponse?.status;
  // Solo FAILED es un rechazo seguro. Sin respuesta o NOT_FOUND, la red todavía no decidió.
  if (estado === "FAILED") {
    throw new RechazadaPorLaRed(`La red rechazó la acción. Podés ver el detalle en ${RED.explorador}/tx/${hash}`);
  }
  if (estado !== "SUCCESS") throw new PagoSinConfirmar(hash);
  return comprobante(hash);
}

/** Precios vigentes, en la unidad mínima de la moneda. No pide firma. */
export async function preciosVigentes(moneda: string = MONEDA_ID): Promise<{ huella: bigint; continuar: bigint }> {
  const p = (await cliente().precios({ moneda })).result.unwrap();
  return { huella: BigInt(p.huella), continuar: BigInt(p.comentario) };
}

/** Abre una obra nueva. `precioMax` es el precio que la persona vio en pantalla:
 *  si cambió y es mayor, el contrato rechaza la acción en vez de cobrar de más. */
/** `salaHex`: si la obra se abre por invitación de una sala, su fondo paga la obra (si la cuenta está invitada y hay fondos). */
export async function dejarHuella(cuenta: string, firmar: Firmar, doc: Documento, precioMax: bigint, moneda: string = MONEDA_ID, salaHex?: string, alEnviar?: AlEnviar) {
  const c = cliente(cuenta, firmar);
  const digest = await codigoDe(doc);
  const id = await idDe(cuenta, digest);
  const recibo = await enviar(() =>
    c.dejar_huella({ autor: cuenta, digest, admite_respuestas: true, moneda, precio_max: precioMax, sala: salaHex ? Buffer.from(salaHex, "hex") : undefined }),
    alEnviar,
  );
  return { ...recibo, id: id.toString("hex"), digest: digest.toString("hex") };
}

/** Continúa una huella que ya existe. Con `monto` mayor al precio, la persona eligió dejar más:
 *  se usa `comentar_con_monto` (desde contrato-9), que reparte todo el monto igual que el precio y
 *  rechaza cualquier monto menor al precio. Con el monto justo se sigue usando `comentar`. */
export async function continuar(cuenta: string, firmar: Firmar, padreHex: string, doc: Documento, precioMax: bigint, moneda: string = MONEDA_ID, alEnviar?: AlEnviar, monto?: bigint) {
  const c = cliente(cuenta, firmar);
  const digest = await codigoDe(doc);
  const id = await idDe(cuenta, digest);
  const padre = Buffer.from(padreHex, "hex");
  const conMonto = monto !== undefined && funcionParaMonto(monto, precioMax) === "comentar_con_monto";
  const recibo = await enviar(() =>
    conMonto
      ? c.comentar_con_monto({ autor: cuenta, digest, padre, admite_respuestas: true, moneda, monto: monto as bigint })
      : c.comentar({ autor: cuenta, digest, padre, admite_respuestas: true, moneda, precio_max: precioMax }),
    alEnviar,
  );
  return { ...recibo, id: id.toString("hex"), digest: digest.toString("hex") };
}

/** Apoyo voluntario, en unidades enteras de la moneda (por ejemplo 2 = 2 USDC). Se reparte como una huella fuera de una exposición (la parte del artista se lee del contrato). */
export async function apoyar(cuenta: string, firmar: Firmar, idHex: string, monto: number, moneda: string = MONEDA_ID) {
  const c = cliente(cuenta, firmar);
  const enMinimas = BigInt(Math.round(monto * 100)) * (UNIDAD / 100n);
  return enviar(() => c.apoyar({ quien: cuenta, id: Buffer.from(idHex, "hex"), moneda, monto: enMinimas }));
}

/** El artista retira lo que juntó. */
export async function cobrar(cuenta: string, firmar: Firmar, moneda: string = MONEDA_ID) {
  const c = cliente(cuenta, firmar);
  return enviar(
    () => c.cobrar({ autor: cuenta, moneda }),
    undefined,
    (e) =>
      /trustline|TrustlineMissing|#13\b/i.test(e instanceof Error ? e.message : String((e as { message?: string } | null)?.message ?? e))
        ? new Error("Para cobrar en dólares digitales, tu cuenta primero tiene que aceptarlos. Agregalos en tu billetera y volvé a intentar.")
        : enPalabras(e),
  );
}

/** Cuánto tiene para cobrar una cuenta, en unidades enteras. No pide firma. */
export async function saldoDe(cuenta: string, moneda: string = MONEDA_ID): Promise<number> {
  const r = (await cliente().saldo({ autor: cuenta, moneda })).result;
  return Number(r) / Number(UNIDAD);
}

/** El autor retira su huella. El comprobante en la red no se borra; el contenido se borra después en la base. */
export async function retirar(cuenta: string, firmar: Firmar, idHex: string) {
  const c = cliente(cuenta, firmar);
  return enviar(() => c.retirar({ autor: cuenta, id: Buffer.from(idHex, "hex") }));
}

// ---------- Salas ----------

/** Cuenta del museo que abrió una sala, o null si la sala no existe. */
export async function museoDe(salaHex: string): Promise<string | null> {
  const r = (await cliente().museo_de({ sala: Buffer.from(salaHex, "hex") })).result;
  return r.isOk() ? r.unwrap() : null;
}

/** El museo que abrió la sala registra la llegada de otra cuenta (la que mostró su QR en la entrada). Firma la sala. */
export async function registrarLlegada(museo: string, firmar: Firmar, salaHex: string, llegada: string) {
  const c = cliente(museo, firmar);
  return enviar(() => c.registrar_llegada({ sala: Buffer.from(salaHex, "hex"), cuenta: llegada }));
}

/** Si la sala registró a esta cuenta (y el registro no se usó) y cuánto le queda al fondo. No pide firma. */
export async function invitacion(salaHex: string, cuenta: string, moneda: string = MONEDA_ID) {
  const sala = Buffer.from(salaHex, "hex");
  const [inv, fondo] = await Promise.all([cliente().invitada({ sala, cuenta }), cliente().fondo({ sala, moneda })]);
  return { invitada: Boolean(inv.result), fondo: BigInt(fondo.result) };
}

/** `true` si esa cuenta puede exponer gratis una obra en esa sala: UMBRAL ABIERTO presencial (la sala tiene una muestra
 *  cargada por UMBRAL que no terminó y la cuenta es el museo o un artista aprobado que firmó esa muestra). No pide firma.
 *  Lo decide el contrato al exponer; esto solo lo muestra en pantalla. Si el contrato todavía no tiene esta lectura, es `false`. */
export async function exponeGratis(salaHex: string, autor: string): Promise<boolean> {
  try {
    return Boolean((await cliente().expone_gratis({ sala: Buffer.from(salaHex, "hex"), autor })).result);
  } catch {
    return false;
  }
}

/** `true` si el fondo de una sala pagó esa transacción (el contrato deja el aviso "fondo_usado"). */
export async function pagadaPorSala(txHash: string): Promise<boolean> {
  const t = await new rpc.Server(RED.rpcUrl).getTransaction(txHash);
  if (t.status !== "SUCCESS") return false;
  // Se busca el evento "fondo_usado" emitido por este contrato (no el texto suelto en el registro,
  // que el dueño de una sala podría meter en el id de su sala).
  return t.events.contractEventsXdr.flat().some((e) => {
    if (!e.contractId || StrKey.encodeContract(Buffer.from(String(e.contractId), "hex")) !== CONTRATO_ID) return false;
    const [nombre] = e.body.v0.topics.map((x) => scValToNative(x));
    return nombre === "fondo_usado";
  });
}

/** El reparto que el contrato aplica hoy: parte de quien hizo la obra (en %) y la cuenta de UMBRAL. No pide firma. */
export async function repartoVigente(): Promise<{ autor: number; tesoro: string }> {
  const c = cliente();
  const [parte, tesoro] = await Promise.all([c.parte_autor(), c.tesoro()]);
  return { autor: Number(parte.result) / 100, tesoro: String(tesoro.result) };
}

import type { RepartoObra } from "./reparto";

/** Parte del artista fija de una obra, en %, desde contrato-9 (`parte_obra`). El contrato publicado
 *  antes no la tiene: si la lectura falla, vale la parte general. No pide firma. */
async function parteDeObra(raizHex: string, general: number): Promise<number> {
  try {
    const r = await cliente().parte_obra({ raiz: Buffer.from(raizHex, "hex") });
    const bps = Number(r.result);
    return Number.isFinite(bps) && bps > 0 ? bps / 100 : general;
  } catch {
    return general;
  }
}

/** Cómo se reparte hoy una huella a esta obra, en %. Si la obra está en una exposición en curso que su
 *  artista aceptó, entra la institución: UMBRAL el 30%, la institución su parte y el artista el resto
 *  (nunca menos del 30%). Si no, el reparto general (65% el artista desde el 5/12/2026). No pide firma. */
export async function repartoDeObra(salaHex: string | null, artista: string, raizHex?: string): Promise<RepartoObra> {
  const general = await repartoVigente();
  const autor = raizHex ? await parteDeObra(raizHex, general.autor) : general.autor;
  const fuera = { artista: autor, institucion: 0, umbral: 100 - autor };
  if (!salaHex) return fuera;
  const sala = Buffer.from(salaHex, "hex");
  const [m, acepto] = await Promise.all([cliente().muestra({ sala }), cliente().acepto_muestra({ sala, artista })]);
  const muestra = m.result;
  const ahora = Date.now() / 1000;
  if (!muestra || !acepto.result || muestra.parte_sala_bps <= 0 || ahora < Number(muestra.desde) || ahora > Number(muestra.hasta)) return fuera;
  const institucion = muestra.parte_sala_bps / 100;
  return { artista: Math.max(100 - 30 - institucion, 30), institucion, umbral: 30 };
}

// ---------- Cambios anunciados y fondos de las salas (Cuentas claras) ----------

const TIPOS = ["Codigo", "ParteAutor", "Admin", "Tesoro"] as const;

/** Los cambios propuestos que todavía no se aplicaron, en los dos contratos. No pide firma.
 *  Si una lectura falla, ese cambio no se muestra (la página avisa que no pudo leer todo). */
export async function cambiosPendientes(): Promise<CambioPendiente[]> {
  const c = cliente();
  const s = sellos();
  const [umbral, admin, codigo] = await Promise.all([
    Promise.all(TIPOS.map((tag) => c.propuesta({ tipo: { tag, values: undefined } as never }).then((r) => r.result))),
    s.propuesta_admin().then((r) => r.result),
    s.propuesta_codigo().then((r) => r.result),
  ]);
  const lista: CambioPendiente[] = [];
  for (const p of umbral) {
    if (!p) continue;
    const desde = Number(p.aplicable_desde);
    const hasta = Number(p.aplicable_hasta);
    const v = p.cambio.values[0];
    if (p.cambio.tag === "ParteAutor") lista.push({ contrato: "umbral", tipo: "ParteAutor", valor: Number(v) / 100, desde, hasta });
    else if (p.cambio.tag === "Codigo") lista.push({ contrato: "umbral", tipo: "Codigo", valor: Buffer.from(v as Uint8Array).toString("hex"), desde, hasta });
    else lista.push({ contrato: "umbral", tipo: p.cambio.tag, valor: String(v), desde, hasta });
  }
  if (admin) lista.push({ contrato: "sellos", tipo: "Admin", valor: String(admin.nuevo), desde: Number(admin.aplicable_desde) });
  if (codigo) lista.push({ contrato: "sellos", tipo: "Codigo", valor: Buffer.from(codigo.wasm_hash).toString("hex"), desde: Number(codigo.aplicable_desde) });
  return lista;
}

/** Cuánto aviso da el contrato antes de aplicar un cambio y cuántas firmas pide la cuenta que lo
 *  administra (se lee de la cuenta en la red: con la multifirma 2 de 3 da 2). No pide firma. */
export async function leerGobierno(): Promise<{ plazo: number; firmas: number | null }> {
  const c = cliente();
  const [p, admin] = await Promise.all([c.plazo_aviso(), c.administrador()]);
  return { plazo: Number(p.result), firmas: await firmasDeCuenta(String(admin.result)).catch(() => null) };
}

/** Cuántas firmas, de las de más peso, hacen falta para llegar al umbral medio de una cuenta
 *  (el que pide una llamada a un contrato). Una cuenta común da 1. */
export async function firmasDeCuenta(cuenta: string): Promise<number | null> {
  const r = await fetch(`${RED.horizonUrl}/accounts/${cuenta}`);
  if (!r.ok) return null;
  const a = (await r.json()) as { thresholds?: { med_threshold?: number }; signers?: { weight: number }[] };
  return firmasNecesarias(a.thresholds?.med_threshold ?? 0, (a.signers ?? []).map((x) => x.weight));
}

/** Con el umbral y los pesos de las firmas, cuántas hacen falta como mínimo. `null` si no alcanzan nunca. */
export function firmasNecesarias(umbral: number, pesos: number[]): number | null {
  const orden = pesos.filter((w) => w > 0).sort((x, y) => y - x);
  if (orden.length === 0) return null;
  if (umbral <= 0) return 1;
  let suma = 0;
  for (let i = 0; i < orden.length; i++) {
    suma += orden[i];
    if (suma >= umbral) return i + 1;
  }
  return null;
}

/** Fondo y tope de cada sala en una moneda: lo máximo que su fondo paga por huella. No pide firma. */
export async function topesDeSalas(salasHex: string[], moneda: string = MONEDA_ID): Promise<{ sala: string; tope: bigint; fondo: bigint }[]> {
  const c = cliente();
  return Promise.all(
    salasHex.map(async (s) => {
      const sala = Buffer.from(s, "hex");
      const [tope, fondo] = await Promise.all([c.tope_fondo({ sala, moneda }), c.fondo({ sala, moneda })]);
      return { sala: s, tope: BigInt(tope.result), fondo: BigInt(fondo.result) };
    }),
  );
}

// ---------- Sellos NFT "Estuve ahí" ----------

function sellos(cuenta?: string, firmar?: Firmar) {
  return new ClienteSellos({
    contractId: SELLOS_ID,
    rpcUrl: RED.rpcUrl,
    networkPassphrase: RED.frase,
    publicKey: cuenta,
    signTransaction: cuenta && firmar ? firmarComo(cuenta, firmar) : undefined,
  });
}

export const haySellos = () => SELLOS_ID !== "";

export type SelloNft = { id: number; sala: string; museo: string; momento: number };

/** El número de NFT que tiene una cuenta en un encuentro, o null. No pide firma. */
export async function selloEn(salaHex: string, cuenta: string): Promise<number | null> {
  const r = (await sellos().sello_en({ sala: Buffer.from(salaHex, "hex"), cuenta })).result;
  return r === undefined || r === null ? null : Number(r);
}

/** La sala emite el NFT de quien llegó. Firma la cuenta que abrió la sala. Si ya lo tenía, devuelve el que tiene. */
export async function emitirSello(museo: string, firmar: Firmar, salaHex: string, cuenta: string): Promise<{ id: number; enlace: string | null; yaLoTenia: boolean }> {
  const ya = await selloEn(salaHex, cuenta);
  if (ya !== null) return { id: ya, enlace: null, yaLoTenia: true };
  const c = sellos(museo, firmar);
  const recibo = await enviarSello(() => c.emitir({ sala: Buffer.from(salaHex, "hex"), cuenta }));
  // El número se lee de la red después de emitir: otra sala pudo emitir en el medio.
  const id = await selloEn(salaHex, cuenta);
  if (id === null) throw new Error("La moneda todavía no aparece. Revisá el comprobante en un minuto.");
  return { id, enlace: recibo.enlace, yaLoTenia: false };
}

/** Los errores del contrato de sellos, en palabras. Tienen sus propios números, distintos de los del contrato principal. */
const ERRORES_SELLOS: Record<number, string> = {
  1: "Esa persona ya tiene la moneda de este encuentro.",
  4: "UMBRAL todavía no habilitó esta sala como encuentro, así que no entrega moneda. El registro sí quedó hecho.",
  5: "Esa sala no existe.",
  6: "La sala todavía no registró a esa persona.",
};

async function enviarSello(armar: Parameters<typeof enviar>[0]) {
  // Los números de error de este contrato no son los del principal: se traducen con su propia lista.
  return enviar(armar, undefined, (e) => {
    const m = (e instanceof Error ? e.message : String(e)).match(/Error\(Contract, #(\d+)\)/);
    return m && ERRORES_SELLOS[Number(m[1])] ? new Error(ERRORES_SELLOS[Number(m[1])]) : enPalabras(e);
  });
}

export type DatosEncuentro = { sala: string; nombre: string; tema: string; asistentes: number };

// ---------- Lecturas en lote ----------
// Cada dato del contrato se puede leer directo, sin simular una llamada. Una sola consulta
// trae hasta 200 datos, así la colección no hace cientos de pedidos (W-4 de la auditoría).

/** Clave de un dato del contrato de sellos: el nombre de la variante y sus valores. */
export const claveSellos = (variante: string, ...valores: xdr.ScVal[]) =>
  xdr.ScVal.scvVec([xdr.ScVal.scvSymbol(variante), ...valores]);

const POR_CONSULTA = 200;

/** Lee varios datos persistentes de un contrato. Devuelve, en el mismo orden, el valor o `undefined` si no existe. */
export async function leerDatos(contrato: string, claves: xdr.ScVal[], servidor: Pick<rpc.Server, "getLedgerEntries"> = new rpc.Server(RED.rpcUrl)): Promise<unknown[]> {
  const direccion = Address.fromString(contrato).toScAddress();
  const llaves = claves.map((key) =>
    xdr.LedgerKey.contractData(new xdr.LedgerKeyContractData({ contract: direccion, key, durability: xdr.ContractDataDurability.persistent })),
  );
  const porLlave = new Map<string, unknown>();
  for (let i = 0; i < llaves.length; i += POR_CONSULTA) {
    const r = await servidor.getLedgerEntries(...llaves.slice(i, i + POR_CONSULTA));
    for (const e of r.entries) porLlave.set(e.key.toXDR("base64"), scValToNative((e.val as unknown as { contractData: { val: xdr.ScVal } }).contractData.val));
  }
  return llaves.map((l) => porLlave.get(l.toXDR("base64")));
}

/** Guarda una lectura un minuto: volver a la misma pantalla no repite los pedidos. */
const memoria = new Map<string, { hasta: number; valor: Promise<unknown> }>();
function recordar<T>(clave: string, leer: () => Promise<T>, ms = 60_000): Promise<T> {
  const ahora = Date.now();
  const m = memoria.get(clave);
  if (m && m.hasta > ahora) return m.valor as Promise<T>;
  const valor = leer();
  memoria.set(clave, { hasta: ahora + ms, valor });
  valor.catch(() => memoria.delete(clave));
  return valor;
}

type SelloGuardado = { cuenta: string; sala: Uint8Array; museo: string; momento: bigint | number };
const aSello = (id: number, s: SelloGuardado) => ({
  id,
  cuenta: String(s.cuenta),
  sala: Buffer.from(s.sala).toString("hex"),
  museo: String(s.museo),
  momento: Number(s.momento),
});

/** Varios NFT por número, en una o pocas consultas. Los que no existen no vuelven. */
export async function sellosPorNumero(ids: number[]): Promise<(SelloNft & { cuenta: string })[]> {
  const valores = await leerDatos(SELLOS_ID, ids.map((id) => claveSellos("Sello", xdr.ScVal.scvU32(id))));
  return ids.flatMap((id, i) => (valores[i] ? [aSello(id, valores[i] as SelloGuardado)] : []));
}

/** Nombre, tema de la moneda y asistentes de varios encuentros, en una consulta. */
async function datosDeEncuentros(salasHex: string[]): Promise<(DatosEncuentro | null)[]> {
  const claves = salasHex.flatMap((s) => {
    const sala = xdr.ScVal.scvBytes(Buffer.from(s, "hex"));
    return [claveSellos("Encuentro", sala), claveSellos("Asistentes", sala)];
  });
  const v = await leerDatos(SELLOS_ID, claves);
  return salasHex.map((sala, i) => {
    const e = v[2 * i] as { nombre: string; tema: string } | undefined;
    return e ? { sala, nombre: String(e.nombre), tema: String(e.tema), asistentes: Number(v[2 * i + 1] ?? 0) } : null;
  });
}

/** Nombre, tema de la moneda y asistentes de un encuentro, si UMBRAL habilitó la sala. No pide firma. */
export async function encuentro(salaHex: string): Promise<DatosEncuentro | null> {
  return (await datosDeEncuentros([salaHex]))[0];
}

/** Todos los encuentros habilitados, del más nuevo al más viejo. No pide firma. */
export function encuentros(): Promise<DatosEncuentro[]> {
  return recordar("encuentros", async () => {
    const cantidad = Number((await sellos().cantidad_encuentros()).result) || 0;
    const posiciones = Array.from({ length: cantidad }, (_, i) => i);
    const salas = (await leerDatos(SELLOS_ID, posiciones.map((i) => claveSellos("EncuentroN", xdr.ScVal.scvU32(i)))))
      .filter((b): b is Uint8Array => b != null)
      .map((b) => Buffer.from(b).toString("hex"));
    const todos = await datosDeEncuentros(salas);
    return todos.filter((e): e is DatosEncuentro => e !== null).reverse();
  });
}

/** Los ids a leer: los últimos `tope` emitidos, del más nuevo al más viejo, en tandas de `tanda`. */
export function tandasDeIds(total: number, tope = 300, tanda = 200): number[][] {
  const desde = Math.max(1, total - tope + 1);
  const ids: number[] = [];
  for (let id = total; id >= desde; id--) ids.push(id);
  const tandas: number[][] = [];
  for (let i = 0; i < ids.length; i += tanda) tandas.push(ids.slice(i, i + tanda));
  return tandas;
}

/** Los últimos 300 NFT emitidos, ordenados del primero al último. Sirve para el historial de encuentros.
 *  Se leen en lote: dos consultas para 300. No pide firma. */
export function todosLosSellos(): Promise<(SelloNft & { cuenta: string })[]> {
  return recordar("todos-los-sellos", async () => {
    const total = Number((await sellos().total()).result) || 0;
    const leidos = await sellosPorNumero(tandasDeIds(total).flat());
    return leidos.sort((a, b) => a.id - b.id);
  });
}

/** Los NFT de una cuenta, del primero al último. No pide firma. */
export async function sellosDe(cuenta: string): Promise<SelloNft[]> {
  const ids = ((await sellos().sellos_de({ cuenta })).result ?? []).map(Number);
  return (await sellosPorNumero(ids)).map(({ cuenta: _c, ...s }) => s);
}

/** Un NFT por su número, o null si no existe. No pide firma. */
export async function selloNft(id: number): Promise<(SelloNft & { cuenta: string }) | null> {
  const r = (await sellos().sello({ id })).result;
  if (!r.isOk()) return null;
  const s = r.unwrap();
  return { id, cuenta: String(s.cuenta), sala: Buffer.from(s.sala).toString("hex"), museo: String(s.museo), momento: Number(s.momento) };
}
