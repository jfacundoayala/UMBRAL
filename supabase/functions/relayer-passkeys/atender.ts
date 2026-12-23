// What the relayer does with each request, step by step. The network and the database come in as functions (`Red`),
// so the whole path is tested without a network, without keys and without spending anything.
//
// The answer has the shape the kit in the browser expects: { success, hash } or { success, error, code }.
import { cupoDeConexion, cuposDe, revisarComision, revisarPedido, type Cupo, type Limites, type Pedido, type Reglas } from "./reglas.ts";

/** What the simulation says: the fee in stroops, or why the network would reject the action. */
export type Simulacion = { ok: true; comision: number; datos: unknown } | { ok: false; error: string };
/** `duda`: the network did not answer clearly and the action may have gone through. It must not be sent again.
 *  `hash`: with a doubt, the receipt it would have if it went through, when it is known.
 *  `cruzada`: someone else's action crossed it and it surely did not happen. Its signature is still good, so it can be
 *  prepared and sent again. `cobrado`: what the network charged for that crossed attempt, in stroops, when it is known.
 *  `confirmada`: the network already has the action inside, with success. Without it, it only went out. */
export type Envio = { ok: true; hash: string; confirmada?: boolean } | { ok: false; error: string; ocupada?: boolean; duda?: boolean; hash?: string; cruzada?: boolean; cobrado?: number; apagado?: boolean };

export type Red = {
  leer: (func: string, auth: string[]) => Pedido;
  simular: (func: string, auth: string[]) => Promise<Simulacion>;
  /** `hasta`: the moment the whole request has to be answered by, so the wait for the network fits before it. */
  enviar: (func: string, auth: string[], simulacion: unknown, hasta?: number) => Promise<Envio>;
  /** `true` if there is quota left. `null` if the database did not answer: then nothing is paid. */
  permitir: (c: Cupo) => Promise<boolean | null>;
  /** Sets the fee aside from the day's money. `false` if it does not fit; `null` as above. */
  reservar: (comision: number, tope: number) => Promise<boolean | null>;
  /** Notes which transaction created an account, so the person can come back in from another phone (cuentas.ts).
   *  `segura`: the network confirmed it. A note that is not sure never takes the place of one that is. */
  anotar: (func: string, hash: string, segura: boolean) => Promise<void>;
  /** A short random wait before sending a crossed action again, so they do not all come back together. */
  pausa?: () => Promise<unknown>;
  ahora?: () => number;
};

export type Respuesta = { estado: number; cuerpo: { success: true; hash: string } | { success: false; error: string; code: string } };

const no = (estado: number, code: string, error: string): Respuesta => ({ estado, cuerpo: { success: false, error, code } });
/** Real requests are around 3 KB (creating an account, the largest). */
const LARGO_MAX = 20_000;
/** No request lasts longer than this, counted from when it arrives: the server that runs this function cuts the long
 *  ones, and the screen tells the person it can take up to a minute. A crossed action is prepared and sent again
 *  inside this time. The network takes one coin per ledger, about every 5 seconds, so several people who tap at the
 *  same moment all get theirs. */
export const PLAZO_PEDIDO = 60_000;
/** A new attempt starts only if a whole one still fits: the pause, preparing, sending and the ledger that decides. */
const UN_INTENTO = 15_000;
/** A stop that does not depend on the clock. */
const VUELTAS_MAX = 20;

export async function atender(cuerpo: unknown, ip: string, red: Red, reglas: Reglas, limites: Limites): Promise<Respuesta> {
  if (limites.pausado) return no(503, "PAUSED", "Por ahora UMBRAL no está pagando comisiones. Probá más tarde.");
  const ahora = red.ahora ?? Date.now;
  const limite = ahora() + PLAZO_PEDIDO;
  const { func, auth } = (cuerpo ?? {}) as { func?: unknown; auth?: unknown };
  if (typeof func !== "string" || !Array.isArray(auth) || !auth.every((a) => typeof a === "string")) return no(400, "INVALID_PARAMS", "Pedido mal armado.");
  if (func.length + auth.join("").length > LARGO_MAX) return no(400, "INVALID_PARAMS", "Pedido mal armado.");

  const contar = async (c: Cupo): Promise<Respuesta | null> => {
    const hay = await red.permitir(c);
    if (hay === null) return no(503, "UNAVAILABLE", "No se pudo pagar la comisión ahora.");
    return hay ? null : no(429, "FEE_LIMIT_EXCEEDED", c.motivo);
  };
  const porIp = await contar(cupoDeConexion(ip, limites));
  if (porIp) return porIp;

  let pedido: Pedido;
  try {
    pedido = red.leer(func, auth);
  } catch {
    return no(400, "INVALID_XDR", "Pedido mal armado.");
  }
  const motivo = revisarPedido(pedido, reglas);
  if (motivo) return no(400, "UNAUTHORIZED", motivo);

  // The simulation runs with the signature already in place: if it is not the account's, the network says so here
  // and UMBRAL pays nothing.
  const sim = await red.simular(func, auth);
  if (!sim.ok) return no(422, "SIMULATION_FAILED", sim.error);
  const cara = revisarComision(sim.comision, limites);
  if (cara) return no(400, "FEE_LIMIT_EXCEEDED", cara);

  for (const c of cuposDe(pedido, ip, limites)) {
    const frenado = await contar(c);
    if (frenado) return frenado;
  }
  // Last, so what another limit stops takes nothing from the day's money. It is not given back if sending fails:
  // the count can only be higher than what was really spent.
  const entra = await red.reservar(sim.comision, limites.gastoPorDia);
  if (entra === null) return no(503, "UNAVAILABLE", "No se pudo pagar la comisión ahora.");
  if (!entra) return no(429, "FEE_LIMIT_EXCEEDED", "Por hoy se terminó lo que UMBRAL paga en comisiones.");

  let envio = await red.enviar(func, auth, sim.datos, limite);
  // At a door several people act at the same moment. Coins are numbered one after another, so two prepared together
  // ask for the same number and the network rejects one. And two actions can take the same sending account, so one is
  // dropped, or all of them can be taken. Whichever did not happen is prepared and sent again until it gets in or the
  // time is up.
  //
  // A crossed attempt costs very little or nothing, so the day's money is not charged a whole fee for each one: what
  // is set aside always covers what the crossed attempts cost plus the fee of the next one. When the cost of a crossed
  // attempt is not known, it counts as a whole fee.
  let apartado = sim.comision;
  let gastado = 0;
  let ultima = sim.comision;
  let corte: Respuesta | null = null;
  for (let n = 0; !envio.ok && envio.cruzada && n < VUELTAS_MAX && ahora() + UN_INTENTO < limite; n++) {
    gastado += envio.cobrado ?? ultima;
    await red.pausa?.();
    const otra = await red.simular(func, auth);
    // The network now says no, with its reason: for example, the coin arrived through another request of the same person.
    if (!otra.ok) corte = no(422, "SIMULATION_FAILED", otra.error);
    else {
      const sube = revisarComision(otra.comision, limites);
      if (sube) corte = no(400, "FEE_LIMIT_EXCEEDED", sube);
    }
    if (corte || !otra.ok) break;
    const falta = gastado + otra.comision - apartado;
    if (falta > 0) {
      const hay = await red.reservar(falta, limites.gastoPorDia);
      if (hay === null) corte = no(503, "UNAVAILABLE", "No se pudo pagar la comisión ahora.");
      else if (!hay) corte = no(429, "FEE_LIMIT_EXCEEDED", "Por hoy se terminó lo que UMBRAL paga en comisiones.");
      if (corte) break;
      apartado += falta;
    }
    ultima = otra.comision;
    envio = await red.enviar(func, auth, otra.datos, limite);
  }
  // The account already exists: a note that fails is tried once more and does not turn it into an error.
  // With a doubt it is noted too. Whoever looks it up checks that the transaction is on the network (index.ts, buscar).
  const { hash } = envio;
  if (hash && (envio.ok || envio.duda) && pedido.tipo === "crear_cuenta") {
    const segura = envio.ok && envio.confirmada === true;
    await red.anotar(func, hash, segura).catch(() => red.anotar(func, hash, segura)).catch((e) => console.error("account not noted", hash, e));
  }
  if (envio.ok) return { estado: 200, cuerpo: { success: true, hash: envio.hash } };
  if (envio.duda) return no(504, "UNCONFIRMED", envio.error);
  if (corte) return corte;
  // The time ran out and it never got in: nothing happened, and tapping again works.
  if (envio.cruzada) return no(503, "POOL_CAPACITY", "Hay mucha gente a la vez. Tocá de nuevo en unos segundos.");
  return envio.ocupada ? no(503, "POOL_CAPACITY", envio.error) : no(422, "ONCHAIN_FAILED", envio.error);
}
