// What the relayer does with each request, step by step. The network and the database come in as functions (`Red`),
// so the whole path is tested without a network, without keys and without spending anything.
//
// The answer has the shape the kit in the browser expects: { success, hash } or { success, error, code }.
import { cupoDeConexion, cuposDe, revisarComision, revisarPedido, type Cupo, type Limites, type Pedido, type Reglas } from "./reglas.ts";

/** What the simulation says: the fee in stroops, or why the network would reject the action. */
export type Simulacion = { ok: true; comision: number; datos: unknown } | { ok: false; error: string };
/** `duda`: the network did not answer clearly and the action may have gone through. It must not be sent again.
 *  `cruzada`: the network rejected it because someone else's crossed it. It did not happen and its signature is still
 *  good, so it can be prepared and sent again. */
export type Envio = { ok: true; hash: string } | { ok: false; error: string; ocupada?: boolean; duda?: boolean; cruzada?: boolean };

export type Red = {
  leer: (func: string, auth: string[]) => Pedido;
  simular: (func: string, auth: string[]) => Promise<Simulacion>;
  enviar: (func: string, auth: string[], simulacion: unknown) => Promise<Envio>;
  /** `true` if there is quota left. `null` if the database did not answer: then nothing is paid. */
  permitir: (c: Cupo) => Promise<boolean | null>;
  /** Sets the fee aside from the day's money. `false` if it does not fit; `null` as above. */
  reservar: (comision: number, tope: number) => Promise<boolean | null>;
  /** Notes which transaction created an account, so the person can come back in from another phone (cuentas.ts). */
  anotar: (func: string, hash: string) => Promise<void>;
  /** A short random wait before sending a crossed action again, so they do not all come back together. */
  pausa?: () => Promise<unknown>;
};

export type Respuesta = { estado: number; cuerpo: { success: true; hash: string } | { success: false; error: string; code: string } };

const no = (estado: number, code: string, error: string): Respuesta => ({ estado, cuerpo: { success: false, error, code } });
/** Real requests are around 3 KB (creating an account, the largest). */
const LARGO_MAX = 20_000;
/** How many times a crossed coin is sent again. With five people at the same moment, the last one needs four. */
const VUELTAS = 4;

export async function atender(cuerpo: unknown, ip: string, red: Red, reglas: Reglas, limites: Limites): Promise<Respuesta> {
  if (limites.pausado) return no(503, "PAUSED", "Por ahora UMBRAL no está pagando comisiones. Probá más tarde.");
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

  let envio = await red.enviar(func, auth, sim.datos);
  // Coins are numbered one after another: two prepared at the same moment ask for the same number and the network
  // rejects one. That one is prepared and sent again, each time with its fee checked and set aside.
  for (let n = 0; !envio.ok && envio.cruzada && n < VUELTAS; n++) {
    await red.pausa?.();
    const otra = await red.simular(func, auth);
    if (!otra.ok || revisarComision(otra.comision, limites)) break;
    if (!(await red.reservar(otra.comision, limites.gastoPorDia))) break;
    envio = await red.enviar(func, auth, otra.datos);
  }
  // The account already exists: a note that fails does not turn it into an error.
  if (envio.ok && pedido.tipo === "crear_cuenta") await red.anotar(func, envio.hash).catch((e) => console.error("account not noted", envio.hash, e));
  if (envio.ok) return { estado: 200, cuerpo: { success: true, hash: envio.hash } };
  if (envio.duda) return no(504, "UNCONFIRMED", envio.error);
  return envio.ocupada ? no(503, "POOL_CAPACITY", envio.error) : no(422, "ONCHAIN_FAILED", envio.error);
}
