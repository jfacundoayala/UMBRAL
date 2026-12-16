// PROTOTYPE (Instaward week 1): rules for the relayer that pays fees for passkey accounts.
// There is no deployed function yet: these are only the rules, with no network and no secrets, so they can be tested first.
//
// Why it is needed: a passkey account is a contract (a C... address). A contract cannot sign
// a transaction or pay its fee, so a relayer builds the transaction with its own account and pays.
// The person signs only the "authorization" of their action (auth entry) with a fingerprint or face.
// That fee money belongs to UMBRAL: these rules decide what gets paid and what does not.
//
// The rules, in short:
// 1. Only visit actions are paid, from UMBRAL contracts (a closed list).
// 2. Every authorization has to come from an address (the person's account), never from the account
//    that sends the transaction: otherwise someone could make the relayer account authorize things.
// 3. What the person authorizes has to be exactly the action being sent, and inside it there can
//    only be payments in the accepted currencies (the mark's USDC).
// 4. The signer has to be the author of the action.
// 5. The mark AMOUNT is never capped (100 USDC or more is valid). The caps are on the network
//    fee, the number of requests and the day's total spend.
// 6. There is a general brake: if it is paused or the day's spend is reached, nothing else is paid.

/** A contract call, with the calls it makes inside (for example, the USDC payment). */
export type Llamada = { contrato: string; funcion: string; args: unknown[]; adentro: Llamada[] };

/** The creation of a contract: the hash of its code and the calls it makes inside. */
export type Creacion = { codigo: string; adentro: Llamada[] };

/** A signed authorization (auth entry), already read from the XDR. */
export type Autorizacion =
  | { tipo: "direccion"; direccion: string; raiz: Llamada | Creacion }
  | { tipo: "cuenta_que_envia"; raiz: Llamada | Creacion };

/** What the web sends the relayer: the function to call and the authorizations (func + auth mode). */
export type Pedido =
  | { tipo: "llamar"; llamada: Llamada; auth: Autorizacion[] }
  | { tipo: "crear_cuenta"; codigo: string; auth: Autorizacion[] }
  | { tipo: "otro" };

export type Reglas = {
  /** Contract → functions UMBRAL pays. E.g. umbral → ["comentar", "comentar_con_monto"], sellos → ["recibir"]. */
  acciones: Record<string, string[]>;
  /** Currencies that may be paid inside an action (USDC and XLM contracts). */
  monedas: string[];
  /** Hashes of the approved account code (creating the account also costs a fee). Smart Account Kit
   *  creates each account directly from its code, with no factory in between. */
  codigosDeCuenta?: string[];
};

const C = /^C[A-Z2-7]{55}$/;
const CUENTA = /^[GC][A-Z2-7]{55}$/;

/** `null` if UMBRAL can pay this request; otherwise, the reason. */
export function revisarPedido(p: Pedido, reglas: Reglas): string | null {
  if (p.tipo === "otro") return "Solo se pagan acciones de UMBRAL.";
  if (p.auth.length === 0) return "Falta la firma de la persona.";
  for (const a of p.auth) {
    // Rule 2: never an authorization from the account that sends (the relayer's).
    if (a.tipo !== "direccion") return "La autorización tiene que ser de la cuenta de la persona.";
    if (!CUENTA.test(a.direccion)) return "La cuenta que firma no es válida.";
  }
  if (p.tipo === "crear_cuenta") {
    if (!(reglas.codigosDeCuenta ?? []).includes(p.codigo)) return "Solo se crean cuentas con el código aprobado por UMBRAL.";
    for (const { raiz } of p.auth) {
      if (!("codigo" in raiz) || raiz.codigo !== p.codigo || raiz.adentro.length > 0) return "La firma no corresponde a esta cuenta.";
    }
    return null;
  }
  const { llamada } = p;
  // Rule 1: closed list of contracts and functions.
  if (!C.test(llamada.contrato) || !(reglas.acciones[llamada.contrato] ?? []).includes(llamada.funcion)) {
    return "Solo se pagan acciones de UMBRAL.";
  }
  // Rule 4: the person (first argument of comentar, comentar_con_monto and recibir) has to sign.
  const autor = typeof llamada.args[0] === "string" ? llamada.args[0] : "";
  const firmantes = p.auth.map((a) => (a.tipo === "direccion" ? a.direccion : ""));
  if (!autor || !firmantes.includes(autor)) return "Quien firma tiene que ser quien hace la acción.";
  for (const a of p.auth) {
    // Rule 3: what was authorized is exactly this action…
    if ("codigo" in a.raiz || a.raiz.contrato !== llamada.contrato || a.raiz.funcion !== llamada.funcion) return "La firma no corresponde a esta acción.";
    // …and inside it, only payments in accepted currencies.
    const motivo = revisarAdentro(a.raiz.adentro, reglas.monedas, 1);
    if (motivo) return motivo;
  }
  return null;
}

function revisarAdentro(llamadas: Llamada[], monedas: string[], nivel: number): string | null {
  if (nivel > 2) return "La acción hace demasiadas llamadas adentro.";
  for (const l of llamadas) {
    if (!monedas.includes(l.contrato) || l.funcion !== "transfer") return "La firma autoriza algo más que el pago de la huella.";
    const motivo = revisarAdentro(l.adentro, monedas, nivel + 1);
    if (motivo) return motivo;
  }
  return null;
}

/** How much has been used: the database keeps it (like `permitir_pedido` and `permitir_por_dia` in the patrocinar function). */
export type Uso = {
  pedidosIpMinuto: number;
  pedidosCuentaDia: number;
  cuentasCreadasIpDia: number;
  /** Fees UMBRAL has already paid today, in stroops (1 XLM = 10,000,000). */
  gastadoHoy: number;
};

export type Limites = {
  /** General brake: with `true` nothing is paid (environment variable, changed without deploying). */
  pausado: boolean;
  porIpMinuto: number;
  porCuentaDia: number;
  cuentasPorIpDia: number;
  /** The most UMBRAL spends on fees per day, in stroops. When it is reached, everything stops. */
  presupuestoDia: number;
  /** Maximum fee for one transaction, in stroops. Set AFTER measuring (see docs/passkeys-model.md);
   *  it is about the network fee, never about the mark amount. */
  comisionMax: number;
};

/** `null` if there is quota left; otherwise, the reason. `comision` is what the simulation returned for this request. */
export function revisarCupo(p: Pedido, uso: Uso, l: Limites, comision: number): string | null {
  if (l.pausado) return "Por ahora UMBRAL no está pagando comisiones. Probá más tarde.";
  if (!Number.isFinite(comision) || comision <= 0) return "No se pudo calcular la comisión.";
  if (comision > l.comisionMax) return "La comisión es más alta de lo que paga UMBRAL.";
  if (uso.gastadoHoy + comision > l.presupuestoDia) return "Por hoy se terminó lo que UMBRAL paga en comisiones.";
  if (uso.pedidosIpMinuto >= l.porIpMinuto) return "Demasiados pedidos seguidos. Esperá un minuto.";
  if (p.tipo === "crear_cuenta" && uso.cuentasCreadasIpDia >= l.cuentasPorIpDia) return "Desde esta conexión ya se crearon muchas cuentas hoy.";
  if (p.tipo === "llamar" && uso.pedidosCuentaDia >= l.porCuentaDia) return "Esta cuenta ya usó lo que UMBRAL paga por día.";
  return null;
}
