// PROTOTIPO (semana 1 del Instaward): reglas del relayer que paga las comisiones de las cuentas con passkey.
// Todavía no hay función desplegada: esto son solo las reglas, sin red ni secretos, para probarlas antes.
//
// Por qué hace falta: una cuenta con passkey es un contrato (dirección C...). Un contrato no puede firmar
// una transacción ni pagar su comisión, así que un relayer arma la transacción con su propia cuenta y paga.
// La persona firma solo la "autorización" de su acción (auth entry) con el dedo o la cara.
// Esa plata de comisiones es de UMBRAL: estas reglas deciden qué se paga y qué no.
//
// Reglas, en simple:
// 1. Solo se pagan acciones de la visita, de los contratos de UMBRAL (lista cerrada).
// 2. Cada autorización tiene que venir de una dirección (la cuenta de la persona), nunca de la cuenta
//    que manda la transacción: si no, alguien podría hacer que la cuenta del relayer autorice cosas.
// 3. Lo que autoriza la persona tiene que ser exactamente la acción que se manda, y adentro solo puede
//    haber pagos en las monedas aceptadas (el USDC de la huella).
// 4. Quien firma tiene que ser el autor de la acción.
// 5. Nunca se limita el MONTO de la huella (100 USDC o más es válido). Los topes son sobre la comisión
//    de la red, la cantidad de pedidos y el gasto total del día.
// 6. Hay un freno general: si se pausa o se llega al gasto del día, no se paga nada más.

/** Una llamada a un contrato, con las llamadas que hace adentro (por ejemplo, el pago en USDC). */
export type Llamada = { contrato: string; funcion: string; args: unknown[]; adentro: Llamada[] };

/** Una autorización firmada (auth entry), ya leída del XDR. */
export type Autorizacion =
  | { tipo: "direccion"; direccion: string; raiz: Llamada }
  | { tipo: "cuenta_que_envia"; raiz: Llamada };

/** Lo que manda la web al relayer: la función a llamar y las autorizaciones (modo func + auth). */
export type Pedido =
  | { tipo: "llamar"; llamada: Llamada; auth: Autorizacion[] }
  | { tipo: "crear_cuenta"; fabrica: string; funcion: string; auth: Autorizacion[] }
  | { tipo: "otro" };

export type Reglas = {
  /** Contrato → funciones que UMBRAL paga. Ej.: umbral → ["comentar", "comentar_con_monto"]. */
  acciones: Record<string, string[]>;
  /** Monedas en las que se puede pagar adentro de una acción (contratos de USDC y XLM). */
  monedas: string[];
  /** Fábrica de cuentas con passkey aprobada y su función (crear la cuenta también cuesta comisión). */
  fabrica?: { contrato: string; funcion: string };
};

const C = /^C[A-Z2-7]{55}$/;
const CUENTA = /^[GC][A-Z2-7]{55}$/;

/** `null` si UMBRAL puede pagar este pedido; si no, el motivo. */
export function revisarPedido(p: Pedido, reglas: Reglas): string | null {
  if (p.tipo === "otro") return "Solo se pagan acciones de UMBRAL.";
  if (p.auth.length === 0) return "Falta la firma de la persona.";
  for (const a of p.auth) {
    // Regla 2: nunca una autorización de la cuenta que envía (la del relayer).
    if (a.tipo !== "direccion") return "La autorización tiene que ser de la cuenta de la persona.";
    if (!CUENTA.test(a.direccion)) return "La cuenta que firma no es válida.";
  }
  if (p.tipo === "crear_cuenta") {
    if (!reglas.fabrica || p.fabrica !== reglas.fabrica.contrato || p.funcion !== reglas.fabrica.funcion) {
      return "Solo se crean cuentas con la fábrica de UMBRAL.";
    }
    return null;
  }
  const { llamada } = p;
  // Regla 1: lista cerrada de contratos y funciones.
  if (!C.test(llamada.contrato) || !(reglas.acciones[llamada.contrato] ?? []).includes(llamada.funcion)) {
    return "Solo se pagan acciones de UMBRAL.";
  }
  // Regla 4: el autor (primer argumento en comentar y comentar_con_monto) tiene que firmar.
  const autor = typeof llamada.args[0] === "string" ? llamada.args[0] : "";
  const firmantes = p.auth.map((a) => (a.tipo === "direccion" ? a.direccion : ""));
  if (!autor || !firmantes.includes(autor)) return "Quien firma tiene que ser quien deja la huella.";
  for (const a of p.auth) {
    // Regla 3: lo autorizado es exactamente esta acción…
    if (a.raiz.contrato !== llamada.contrato || a.raiz.funcion !== llamada.funcion) return "La firma no corresponde a esta acción.";
    // …y adentro solo pagos en monedas aceptadas.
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

/** Cuánto se usó: lo lleva la base (como `permitir_pedido` y `permitir_por_dia` de la función patrocinar). */
export type Uso = {
  pedidosIpMinuto: number;
  pedidosCuentaDia: number;
  cuentasCreadasIpDia: number;
  /** Comisiones que ya pagó UMBRAL hoy, en stroops (1 XLM = 10.000.000). */
  gastadoHoy: number;
};

export type Limites = {
  /** Freno general: con `true` no se paga nada (variable de entorno, se cambia sin desplegar). */
  pausado: boolean;
  porIpMinuto: number;
  porCuentaDia: number;
  cuentasPorIpDia: number;
  /** Lo máximo que UMBRAL gasta en comisiones por día, en stroops. Al llegar, se frena todo. */
  presupuestoDia: number;
  /** Comisión máxima de una transacción, en stroops. Se fija DESPUÉS de medir (ver docs/passkeys-modelo.md);
   *  es sobre la comisión de la red, nunca sobre el monto de la huella. */
  comisionMax: number;
};

/** `null` si hay cupo; si no, el motivo. `comision` es la que dio la simulación para este pedido. */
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
