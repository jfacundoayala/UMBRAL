// Test dollars for whoever tries UMBRAL with an account opened with the phone. Only on the test network.
//
// Those accounts start empty, and the public USDC faucet asks for a form and a captcha. Here one tap is enough.
// The order of the checks lives in this file, with the network and the database as functions, so it is tested without them.

export type Contador = { funcion: "permitir_pedido" | "permitir_por_dia"; clave: string; tope: number };
/** `duda`: the network did not answer clearly, so the dollars may have gone out.
 *  `sinSalir`: the payment surely never reached the network. */
export type Entrega = { ok: true; hash: string } | { ok: false; duda?: boolean; sinSalir?: boolean };

export type Red = {
  /** Code (SHA-256, in hexadecimal) of the account's contract, or `null` if it does not exist. */
  codigoDe: (cuenta: string) => Promise<string | null>;
  /** USDC balance, in minimum units. */
  saldoDe: (cuenta: string) => Promise<bigint>;
  /** What UMBRAL has left to give, in minimum units. */
  quedan: () => Promise<bigint>;
  entregar: (cuenta: string, monto: bigint) => Promise<Entrega>;
  /** `null` if the database did not answer: then nothing is given. */
  permitir: (c: Contador) => Promise<boolean | null>;
  /** Gives back one use of a daily counter. */
  devolver: (clave: string) => Promise<void>;
};

export type Ajustes = { pruebas: boolean; codigos: string[]; monto: bigint; porIpDia: number; porDia: number };
/** 10 test dollars: enough for a stamp and a second one. Everyone in a venue shares one IP, so that limit is generous. */
export const AJUSTES = { monto: 100_000_000n, porIpDia: 60, porDia: 100 };

export type Respuesta = { estado: number; cuerpo: { hash: string } | { error: string } };
const no = (estado: number, error: string): Respuesta => ({ estado, cuerpo: { error } });

export async function dar(cuerpo: unknown, ip: string, red: Red, a: Ajustes): Promise<Respuesta> {
  if (!a.pruebas) return no(403, "El saldo de prueba existe solo en la red de pruebas.");
  const cuenta = (cuerpo as { cuenta?: unknown } | null)?.cuenta;
  if (typeof cuenta !== "string" || !/^C[A-Z2-7]{55}$/.test(cuenta)) return no(400, "Esa cuenta no es válida.");

  const contar = async (c: Contador, motivo: string) => {
    const hay = await red.permitir(c);
    return hay === null ? no(503, "No pudimos cargar el saldo ahora. Probá de nuevo en un rato.") : hay ? null : no(429, motivo);
  };
  const seguido = await contar({ funcion: "permitir_pedido", clave: `dolares:${ip}`, tope: 30 }, "Demasiados pedidos seguidos. Esperá un minuto.");
  if (seguido) return seguido;

  // Only accounts with the approved code: any other contract could be made to empty the fund.
  const codigo = await red.codigoDe(cuenta);
  if (!codigo || !a.codigos.includes(codigo)) return no(400, "Esa cuenta no es de UMBRAL.");
  if ((await red.saldoDe(cuenta)) >= a.monto) return no(409, "Tu cuenta ya tiene saldo de prueba.");
  if ((await red.quedan()) < a.monto) return no(503, "Se terminó el saldo de prueba por ahora. Avisanos y lo cargamos.");

  // From the narrowest to the widest, so one person does not use up everyone's.
  const frenos: [Contador, string][] = [
    [{ funcion: "permitir_por_dia", clave: `dolares-cuenta:${cuenta}`, tope: 1 }, "Ya cargaste saldo de prueba hoy. Mañana podés volver a cargar."],
    [{ funcion: "permitir_por_dia", clave: `dolares-ip:${ip}`, tope: a.porIpDia }, "Desde esta conexión ya se cargó mucho saldo hoy."],
    [{ funcion: "permitir_por_dia", clave: "dolares-total", tope: a.porDia }, "Por hoy se terminó el saldo de prueba. Probá mañana."],
  ];
  // A load that did not happen is not counted: whatever was counted on the way is given back.
  const contados: string[] = [];
  const devolver = () => Promise.all(contados.map((clave) => red.devolver(clave).catch(() => {})));
  for (const [c, motivo] of frenos) {
    const frenado = await contar(c, motivo);
    if (frenado?.estado !== 503) contados.push(c.clave);
    if (frenado) {
      await devolver();
      return frenado;
    }
  }

  const r = await red.entregar(cuenta, a.monto);
  if (r.ok) return { estado: 200, cuerpo: { hash: r.hash } };
  if (r.sinSalir) await devolver();
  return r.duda ? no(504, "El saldo puede tardar un minuto en aparecer.") : no(502, "No pudimos cargar el saldo ahora. Probá de nuevo en un rato.");
}
