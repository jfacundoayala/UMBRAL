// Qué operaciones paga UMBRAL. Sin nada propio del servidor ni del SDK: lo prueba la app
// (app/src/pruebas/patrocinar.test.ts) con las mismas operaciones que arma la web.
// UMBRAL solo paga la comisión de una llamada a sus contratos, a una acción de la lista,
// y con un tope: así nadie usa la cuenta de UMBRAL para pagar otra cosa.

/** Las acciones que firma la web, por contrato. */
// `comentar_con_monto`: la huella de monto mayor (desde contrato-9). El monto que deja la persona no
// cambia la comisión que paga UMBRAL de forma relevante: la comisión depende del trabajo de la red,
// no de cuánta plata se mueve. Por eso el tope de abajo es sobre la comisión, nunca sobre el monto.
export const ACCIONES_UMBRAL = ["dejar_huella", "comentar", "comentar_con_monto", "apoyar", "cobrar", "retirar", "registrar_llegada"];
export const ACCIONES_SELLOS = ["emitir"];

/** Comisión máxima que paga UMBRAL por operación, en stroops (1 XLM = 10.000.000).
 *  Una huella pagó de 0,30 a 0,38 XLM en la red de pruebas. */
export const TOPE_POR_DEFECTO = 20_000_000;

/** Lo mínimo de una transacción que hace falta mirar (lo cumple la Transaction del SDK). */
export type TxLike = {
  fee: string;
  source: string;
  signatures: unknown[];
  operations: Array<{ type: string; func?: { type?: string; invokeContract?: { contractAddress: unknown; functionName: unknown } } }>;
  innerTransaction?: unknown;
};

export type Reglas = { contratos: Record<string, string[]>; tope: number };

/** `null` si UMBRAL puede pagar la comisión; si no, el motivo. */
export function revisar(tx: TxLike, contratoDe: (direccion: unknown) => string, reglas: Reglas): string | null {
  if (tx.innerTransaction !== undefined) return "Ya viene patrocinada.";
  if (!/^G[A-Z2-7]{55}$/.test(tx.source)) return "La cuenta que firma no es válida.";
  if (tx.signatures.length === 0) return "Falta la firma de la persona.";
  if (tx.operations.length !== 1) return "Solo se paga una acción por vez.";
  const op = tx.operations[0];
  if (op.type !== "invokeHostFunction" || op.func?.type !== "hostFunctionTypeInvokeContract" || !op.func.invokeContract) {
    return "Solo se pagan acciones de UMBRAL.";
  }
  let contrato = "";
  try {
    contrato = contratoDe(op.func.invokeContract.contractAddress);
  } catch {
    return "Solo se pagan acciones de UMBRAL.";
  }
  const accion = String(op.func.invokeContract.functionName);
  if (!(reglas.contratos[contrato] ?? []).includes(accion)) return "Solo se pagan acciones de UMBRAL.";
  const comision = Number(tx.fee);
  if (!Number.isFinite(comision) || comision > reglas.tope) return "La comisión es más alta de lo que paga UMBRAL.";
  return null;
}

/** Lo que una acción dice que va a usar de la red (lo declarado al firmar o lo que dio la simulación). */
export type Recursos = {
  /** Datos que solo lee y datos que escribe, cada uno como texto. */
  lee: string[];
  escribe: string[];
  instrucciones: number;
  bytesLeidos: number;
  bytesEscritos: number;
  /** Comisión de recursos, en stroops. */
  comision: number;
};

/** Margen sobre lo simulado: la red cambia un poco entre que la persona firma y el servidor vuelve a simular. */
const holgura = (simulado: number, piso: number) => Math.ceil(simulado * 1.5) + piso;

/** `null` si lo declarado coincide con lo que la acción necesita de verdad; si no, el motivo.
 *  La red cobra la comisión aunque la acción falle al aplicarse, y la calcula sobre lo declarado:
 *  sin este control, alguien firma una acción válida con los datos incompletos o los recursos
 *  inflados, la simulación pasa igual y UMBRAL paga por algo que la red va a rechazar. */
export function revisarRecursos(declarado: Recursos | null, simulado: Recursos): string | null {
  const NO = "La acción cambió desde que se preparó. Probá de nuevo.";
  if (!declarado) return NO;
  const escribe = new Set(declarado.escribe);
  const toca = new Set([...declarado.lee, ...declarado.escribe]);
  if (!simulado.escribe.every((k) => escribe.has(k))) return NO;
  if (!simulado.lee.every((k) => toca.has(k))) return NO;
  if (toca.size > new Set([...simulado.lee, ...simulado.escribe]).size + 2) return NO;
  if (declarado.instrucciones > holgura(simulado.instrucciones, 500_000)) return NO;
  if (declarado.bytesLeidos > holgura(simulado.bytesLeidos, 2_000)) return NO;
  if (declarado.bytesEscritos > holgura(simulado.bytesEscritos, 2_000)) return NO;
  if (declarado.comision > holgura(simulado.comision, 100_000)) return NO;
  return null;
}
