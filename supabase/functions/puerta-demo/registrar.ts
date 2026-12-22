// The door of the demo exhibition. In a real one, someone from the room scans the visitor's code and registers their
// arrival. A reviewer walks through the demo alone, so this helper signs that arrival for them, only in the demo room
// and only on the test network. It is the same contract call, with the key of that room's museum.
//
// What it can give away: a seal. UMBRAL puts no money in the demo room's fund, so an arrival pays for nothing else.

export type Contador = { funcion: "permitir_pedido" | "permitir_por_dia"; clave: string; tope: number };
export type Entrega = { ok: true; hash: string } | { ok: false; duda?: boolean; sinSalir?: boolean; motivo?: string };

export type Red = {
  /** Code (SHA-256, in hexadecimal) of the account's contract, or `null` if it does not exist. */
  codigoDe: (cuenta: string) => Promise<string | null>;
  /** The room already registered this account and the arrival is still unused. */
  registrada: (cuenta: string) => Promise<boolean>;
  registrar: (cuenta: string) => Promise<Entrega>;
  /** `null` if the database did not answer: then nobody is registered. */
  permitir: (c: Contador) => Promise<boolean | null>;
  /** Gives back one use of a daily counter. */
  devolver: (clave: string) => Promise<void>;
};

export type Ajustes = { pruebas: boolean; lista: boolean; codigos: string[]; porIpDia: number; porDia: number };
/** Everyone in a venue shares one IP, so that limit is generous. */
export const AJUSTES = { porIpDia: 60, porDia: 100 };

export type Respuesta = { estado: number; cuerpo: { registrada: true; hash: string | null } | { error: string } };
const no = (estado: number, error: string): Respuesta => ({ estado, cuerpo: { error } });
const RATO = "No pudimos registrarte ahora. Probá de nuevo en un rato.";

export async function registrar(cuerpo: unknown, ip: string, red: Red, a: Ajustes): Promise<Respuesta> {
  if (!a.pruebas) return no(403, "La puerta de demostración existe solo en la red de pruebas.");
  if (!a.lista) return no(503, "La puerta de demostración todavía no está abierta.");
  const cuenta = (cuerpo as { cuenta?: unknown } | null)?.cuenta;
  if (typeof cuenta !== "string" || !/^C[A-Z2-7]{55}$/.test(cuenta)) return no(400, "Esa cuenta no es válida.");

  const contar = async (c: Contador, motivo: string) => {
    const hay = await red.permitir(c);
    return hay === null ? no(503, RATO) : hay ? null : no(429, motivo);
  };
  const seguido = await contar({ funcion: "permitir_pedido", clave: `puerta:${ip}`, tope: 30 }, "Demasiados pedidos seguidos. Esperá un minuto.");
  if (seguido) return seguido;

  const codigo = await red.codigoDe(cuenta);
  if (!codigo || !a.codigos.includes(codigo)) return no(400, "Esa cuenta no es de UMBRAL.");
  if (await red.registrada(cuenta)) return { estado: 200, cuerpo: { registrada: true, hash: null } };

  // From the narrowest to the widest, so one person does not use up everyone's. A try that fails still counts for the
  // account, which has a few. The places everyone shares are given back when nobody got in.
  const frenos: [Contador, string][] = [
    [{ funcion: "permitir_por_dia", clave: `puerta-cuenta:${cuenta}`, tope: 5 }, "Ya probaste varias veces hoy. Volvé a probar mañana."],
    [{ funcion: "permitir_por_dia", clave: `puerta-ip:${ip}`, tope: a.porIpDia }, "Desde esta conexión ya se registró mucha gente hoy."],
    [{ funcion: "permitir_por_dia", clave: "puerta-total", tope: a.porDia }, "Por hoy se terminaron los lugares de la demostración. Probá mañana."],
  ];
  const compartidos: string[] = [];
  const devolver = () => Promise.all(compartidos.map((clave) => red.devolver(clave).catch(() => {})));
  for (const [i, [c, motivo]] of frenos.entries()) {
    const frenado = await contar(c, motivo);
    if (i > 0 && frenado?.estado !== 503) compartidos.push(c.clave);
    if (frenado) {
      await devolver();
      return frenado;
    }
  }

  const r = await red.registrar(cuenta);
  if (r.ok) return { estado: 200, cuerpo: { registrada: true, hash: r.hash } };
  // Someone else registered them in between, or a lost answer had gone out.
  // A send that never went out gives the shared places back, whatever this second look says and even if it fails.
  if (r.sinSalir) await devolver();
  if (await red.registrada(cuenta).catch(() => false)) return { estado: 200, cuerpo: { registrada: true, hash: null } };
  return r.duda ? no(504, "Puede tardar un minuto. Si no aparece tu moneda, probá de nuevo.") : no(502, RATO);
}
