// Which operations UMBRAL pays for. Nothing specific to the server or the SDK: the app tests it
// (app/src/pruebas/patrocinar.test.ts) with the same operations the web builds.
// UMBRAL only pays the fee of a call to its contracts, to an action on the list,
// and with a cap: so nobody uses the UMBRAL account to pay for something else.

/** The actions the web signs, per contract. */
// `comentar_con_monto`: the higher-amount stamp (since contrato-9). The amount the person leaves does not
// change the fee UMBRAL pays in any relevant way: the fee depends on the network's work,
// not on how much money moves. That is why the cap below is on the fee, never on the amount.
export const ACCIONES_UMBRAL = ["dejar_huella", "comentar", "comentar_con_monto", "apoyar", "cobrar", "retirar", "registrar_llegada"];
export const ACCIONES_SELLOS = ["emitir", "recibir"];

/** Maximum fee UMBRAL pays per operation, in stroops (1 XLM = 10,000,000).
 *  A stamp has paid 0.15 to 1.07 XLM on the test network (docs/costs.md). */
export const TOPE_POR_DEFECTO = 20_000_000;

/** What UMBRAL spends in a day on wallet signatures, in stroops: 150 XLM, some 120 stamps at the highest
 *  price measured (it counts the most the network can charge, not the final fee). */
export const GASTO_POR_DEFECTO = 1_500_000_000;
/** The day's ceiling from the settings. Anything that is not a number falls back to the default, never to "no ceiling". */
export function gastoPorDia(ajuste: string | undefined): number {
  const n = Number(ajuste || GASTO_POR_DEFECTO);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : GASTO_POR_DEFECTO;
}
/** The most the network can charge for a sponsored action: its resources plus the base fee of the two transactions. */
export const maximoACobrar = (recursos: bigint, tarifa: bigint): number => Number(recursos + 2n * tarifa);

/** The minimum of a transaction that has to be inspected (the SDK's Transaction satisfies it). */
export type TxLike = {
  fee: string;
  source: string;
  signatures: unknown[];
  operations: Array<{ type: string; func?: { type?: string; invokeContract?: { contractAddress: unknown; functionName: unknown } } }>;
  innerTransaction?: unknown;
};

export type Reglas = { contratos: Record<string, string[]>; tope: number };

/** `null` if UMBRAL can pay the fee; otherwise, the reason. */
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

/** What an action says it will use from the network (what was declared when signing, or what the simulation returned). */
export type Recursos = {
  /** Data it only reads and data it writes, each one as text. */
  lee: string[];
  escribe: string[];
  instrucciones: number;
  bytesLeidos: number;
  bytesEscritos: number;
  /** Resource fee, in stroops. */
  comision: number;
};

/** Margin over the simulation: the network shifts a little between the person signing and the server simulating again. */
const holgura = (simulado: number, piso: number) => Math.ceil(simulado * 1.5) + piso;

/** `null` if what was declared matches what the action really needs; otherwise, the reason.
 *  The network charges the fee even if the action fails when applied, and it calculates it from what was declared:
 *  without this check, someone signs a valid action with incomplete data or inflated resources,
 *  the simulation still passes and UMBRAL pays for something the network is going to reject. */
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
