// Rules for the relayer that pays fees for passkey accounts. Only the rules: no network and no secrets.
// leer.ts reads the request, atender.ts applies these rules in order, and index.ts is the server function.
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
//    only be payments in the accepted currencies (the stamp's USDC).
// 4. The signer has to be the author of the action.
// 5. The stamp AMOUNT is never capped (100 USDC or more is valid). The caps are on the network
//    fee, on the number of requests and on the XLM spent in a day.
// 6. There is a general brake: if it is paused, or the day's requests or money run out, nothing else is paid.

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

/** Actions the server follows until the network decides, to send them again if someone else's action crossed them:
 *  receiving a coin and opening an account. Both are free for the person and leave nothing to publish afterwards.
 *  A paid stamp is answered as soon as it goes out, so the phone writes its receipt down at once. */
export const seSigue = (p: Pedido): boolean => p.tipo === "crear_cuenta" || (p.tipo === "llamar" && p.llamada.funcion === "recibir");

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

export type Limites = {
  /** General brake: with `true` nothing is paid (environment variable, changed without deploying). */
  pausado: boolean;
  porIpMinuto: number;
  porCuentaMinuto: number;
  porCuentaDia: number;
  /** Generous on purpose: everyone in a venue goes out through the same Wi-Fi, so they share one IP. */
  cuentasPorIpDia: number;
  /** New accounts per day, for everyone together. Apart from the visits: opening an account costs nothing to whoever
   *  asks for it, so opening many must not leave the people inside a museum without their stamps and coins. */
  cuentasPorDia: number;
  /** Stamps, coins and withdrawals per day, for everyone together. */
  porDia: number;
  /** The most UMBRAL spends on fees in a day, in stroops. */
  gastoPorDia: number;
  /** Maximum fee for one transaction, in stroops (1 XLM = 10,000,000). It is about the network fee, never about the stamp amount. */
  comisionMax: number;
};

/** Fees charged, from the lowest to the highest measured (docs/costs.md). Creating an account, 0.01 to 0.09 XLM. The seal,
 *  0.17 to 1.22. A stamp, 0.15 to 1.07. The day's money counts the maximum of the simulation, some 15% more. */
export const LIMITES_POR_DEFECTO: Limites = {
  pausado: false,
  porIpMinuto: 60,
  porCuentaMinuto: 8,
  porCuentaDia: 30,
  cuentasPorIpDia: 150,
  // Between 17 and 110 XLM of the day's money, at the prices measured.
  cuentasPorDia: 1000,
  porDia: 1000,
  // 300 XLM: some 110 whole visits at the highest price measured and some 790 at the lowest, without the arrival, which the venue signs.
  gastoPorDia: 3_000_000_000,
  comisionMax: 20_000_000,
};

/** `null` if UMBRAL pays this fee; otherwise, the reason. `comision` is what the simulation returned. */
export function revisarComision(comision: number, l: Limites): string | null {
  if (!Number.isFinite(comision) || comision <= 0) return "No se pudo calcular la comisión.";
  if (comision > l.comisionMax) return "La comisión es más alta de lo que paga UMBRAL.";
  return null;
}

/** One counter in the database. `funcion` is the one that counts it: by minute or by day (supabase/esquema.sql). */
export type Cupo = { funcion: "permitir_pedido" | "permitir_por_dia"; clave: string; tope: number; motivo: string };

/** The first limit: it is counted before touching the network. */
export const cupoDeConexion = (ip: string, l: Limites): Cupo => ({
  funcion: "permitir_pedido",
  clave: `passkeys:${ip}`,
  tope: l.porIpMinuto,
  motivo: "Demasiados pedidos seguidos. Esperá un minuto.",
});

/** The limits that only count once UMBRAL is going to pay, from the narrowest to the widest:
 *  that way one person who runs out of theirs does not use up everyone's. */
export function cuposDe(p: Pedido, ip: string, l: Limites): Cupo[] {
  const total: Cupo = { funcion: "permitir_por_dia", clave: "passkeys-total", tope: l.porDia, motivo: "Por hoy se terminó lo que UMBRAL paga en comisiones." };
  if (p.tipo === "crear_cuenta") {
    return [{ funcion: "permitir_por_dia", clave: `passkeys-crear:${ip}`, tope: l.cuentasPorIpDia, motivo: "Desde esta conexión ya se crearon muchas cuentas hoy." },
      { funcion: "permitir_por_dia", clave: "passkeys-crear-total", tope: l.cuentasPorDia, motivo: "Por hoy se terminó lo que UMBRAL paga en comisiones." }];
  }
  if (p.tipo === "otro") return [total];
  const cuenta = String(p.llamada.args[0]);
  return [
    { funcion: "permitir_pedido", clave: `passkeys-cuenta:${cuenta}`, tope: l.porCuentaMinuto, motivo: "Demasiados pedidos seguidos. Esperá un minuto." },
    { funcion: "permitir_por_dia", clave: `passkeys-cuenta:${cuenta}`, tope: l.porCuentaDia, motivo: "Esta cuenta ya usó lo que UMBRAL paga por día." },
    total,
  ];
}
