// The amount of a stamp on a work. It starts at the price the contract sets (today 5 dollars) and
// whoever leaves it can type any higher amount: 5.01, 5.10, 60… No cap and no fixed options.
// Less than the price, no: the site does not allow signing and the contract rejects it too (comentar_con_monto
// fails if the amount is below the price), so nobody skips it by talking to the contract directly.
import type { RepartoObra } from "./reparto";

/** Decimals of USDC and XLM on the network. */
export const DECIMALES = 7;
const UNIDAD = 10n ** BigInt(DECIMALES);
/** The maximum that fits in a contract i128. It is not a cap on the stamp: it is a number impossible to pay. */
const I128_MAX = (1n << 127n) - 1n;

export type MontoLeido = { ok: true; minimas: bigint } | { ok: false; motivo: string };

/** Turns what the person typed ("5", "5,01", "5.10", "60") into minimum units.
 *  It accepts a comma or a dot for decimals, up to 7. It does not accept thousands separators. */
export function aMinimas(texto: string): bigint | null {
  const limpio = texto.trim().replace(",", ".");
  const m = /^(\d+)(?:\.(\d*))?$/.exec(limpio) ?? /^()\.(\d+)$/.exec(limpio);
  if (!m) return null;
  const enteros = m[1] === "" ? "0" : m[1];
  const decimales = m[2] ?? "";
  if (decimales.length > DECIMALES) return null;
  return BigInt(enteros) * UNIDAD + BigInt(decimales.padEnd(DECIMALES, "0"));
}

/** Minimum units to a text for the field, without extra zeros: 50000000n → "5", 51000000n → "5,1". */
export function aTexto(minimas: bigint): string {
  const enteros = minimas / UNIDAD;
  const resto = (minimas % UNIDAD).toString().padStart(DECIMALES, "0").replace(/0+$/, "");
  return resto ? `${enteros},${resto}` : enteros.toString();
}

/** Checks the amount against the minimum (the price the contract charges for a stamp on a work). */
export function leerMonto(texto: string, minimo: bigint, nombreMinimo: string): MontoLeido {
  if (texto.trim() === "") return { ok: false, motivo: `Escribí cuánto querés dejar. El mínimo es ${nombreMinimo}.` };
  const minimas = aMinimas(texto);
  if (minimas === null) return { ok: false, motivo: "Escribí solo el número, por ejemplo 5 o 7,50." };
  if (minimas < minimo) return { ok: false, motivo: `El mínimo es ${nombreMinimo}. Podés dejar más, no menos.` };
  if (minimas > I128_MAX) return { ok: false, motivo: "Ese número es demasiado grande." };
  return { ok: true, minimas };
}

export type RepartoEnMinimas = { artista: bigint; institucion: bigint; umbral: bigint };

/** What each party gets from an amount, the same way as the contract (cobrar_y_repartir): each share is
 *  rounded down and what is left from rounding goes to UMBRAL. */
export function repartirMonto(monto: bigint, r: RepartoObra): RepartoEnMinimas {
  const bps = (pct: number) => BigInt(Math.round(pct * 100));
  const artista = (monto * bps(r.artista)) / 10_000n;
  const institucion = (monto * bps(r.institucion)) / 10_000n;
  return { artista, institucion, umbral: monto - artista - institucion };
}

/** Which contract function to use. With the exact amount, `comentar` (it also works on the contract published
 *  today and protects with precio_max). With a higher amount, `comentar_con_monto`, which exists since contrato-9. */
export function funcionParaMonto(monto: bigint, precio: bigint): "comentar" | "comentar_con_monto" {
  return monto > precio ? "comentar_con_monto" : "comentar";
}
