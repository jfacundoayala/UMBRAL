// El monto de una huella sobre una obra. Empieza en el precio que fija el contrato (hoy 5 dólares) y
// quien la deja puede escribir cualquier monto mayor: 5,01, 5,10, 60… Sin tope y sin opciones fijas.
// Menos que el precio, no: la web no deja firmar y el contrato también lo rechaza (comentar_con_monto
// falla si el monto es menor al precio), así nadie lo saltea hablándole directo al contrato.
import type { RepartoObra } from "./reparto";

/** Decimales de USDC y XLM en la red. */
export const DECIMALES = 7;
const UNIDAD = 10n ** BigInt(DECIMALES);
/** Lo máximo que entra en un i128 del contrato. No es un tope de la huella: es un número imposible de pagar. */
const I128_MAX = (1n << 127n) - 1n;

export type MontoLeido = { ok: true; minimas: bigint } | { ok: false; motivo: string };

/** Pasa lo que escribió la persona ("5", "5,01", "5.10", "60") a unidades mínimas.
 *  Acepta coma o punto para los decimales, hasta 7. No acepta separadores de miles. */
export function aMinimas(texto: string): bigint | null {
  const limpio = texto.trim().replace(",", ".");
  const m = /^(\d+)(?:\.(\d*))?$/.exec(limpio) ?? /^()\.(\d+)$/.exec(limpio);
  if (!m) return null;
  const enteros = m[1] === "" ? "0" : m[1];
  const decimales = m[2] ?? "";
  if (decimales.length > DECIMALES) return null;
  return BigInt(enteros) * UNIDAD + BigInt(decimales.padEnd(DECIMALES, "0"));
}

/** Unidades mínimas a un texto para el campo, sin ceros de más: 50000000n → "5", 51000000n → "5,1". */
export function aTexto(minimas: bigint): string {
  const enteros = minimas / UNIDAD;
  const resto = (minimas % UNIDAD).toString().padStart(DECIMALES, "0").replace(/0+$/, "");
  return resto ? `${enteros},${resto}` : enteros.toString();
}

/** Revisa el monto contra el mínimo (el precio que el contrato cobra por una huella sobre una obra). */
export function leerMonto(texto: string, minimo: bigint, nombreMinimo: string): MontoLeido {
  if (texto.trim() === "") return { ok: false, motivo: `Escribí cuánto querés dejar. El mínimo es ${nombreMinimo}.` };
  const minimas = aMinimas(texto);
  if (minimas === null) return { ok: false, motivo: "Escribí solo el número, por ejemplo 5 o 7,50." };
  if (minimas < minimo) return { ok: false, motivo: `El mínimo es ${nombreMinimo}. Podés dejar más, no menos.` };
  if (minimas > I128_MAX) return { ok: false, motivo: "Ese número es demasiado grande." };
  return { ok: true, minimas };
}

export type RepartoEnMinimas = { artista: bigint; institucion: bigint; umbral: bigint };

/** Cuánto le toca a cada uno de un monto, igual que el contrato (cobrar_y_repartir): cada parte se
 *  redondea para abajo y lo que sobra del redondeo va a UMBRAL. */
export function repartirMonto(monto: bigint, r: RepartoObra): RepartoEnMinimas {
  const bps = (pct: number) => BigInt(Math.round(pct * 100));
  const artista = (monto * bps(r.artista)) / 10_000n;
  const institucion = (monto * bps(r.institucion)) / 10_000n;
  return { artista, institucion, umbral: monto - artista - institucion };
}

/** Qué función del contrato usar. Con el monto justo, `comentar` (anda también en el contrato publicado
 *  hoy y protege con precio_max). Con un monto mayor, `comentar_con_monto`, que existe desde contrato-9. */
export function funcionParaMonto(monto: bigint, precio: bigint): "comentar" | "comentar_con_monto" {
  return monto > precio ? "comentar_con_monto" : "comentar";
}
