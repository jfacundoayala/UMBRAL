// What it costs to exhibit, what it costs to leave a mark and the share of whoever uploaded the work, so it can be said
// on the home page. It is read from the contract when the browser is idle (so it does not compete with the first
// paint). Until then, or if the network does not answer, the values in force today are shown.
import { useEffect, useState } from "react";
import { MONEDAS, plata } from "./comun";

export type PreciosVivos = { exponer: string; huella: string; parte: number };

/** Fixed fallback: the values in force (since 5 Dec 2026: exhibiting 10 dollars, the mark 5, and 65% for the artist outside an exhibition). */
export const DE_HOY: PreciosVivos = { exponer: "10 dólares", huella: "5 dólares", parte: 65 };

let ultimo: PreciosVivos | null = null;
let pedido: Promise<PreciosVivos> | null = null;

function leer(): Promise<PreciosVivos> {
  pedido ??= import("./umbral")
    .then((u) => Promise.all([u.preciosVigentes(MONEDAS[0].id), u.repartoVigente()]))
    .then(([p, r]) => (ultimo = { exponer: plata(p.huella, "USDC"), huella: plata(p.continuar, "USDC"), parte: r.autor }))
    .catch((e) => {
      pedido = null; // another screen can try again
      throw e;
    });
  return pedido;
}

export function usePreciosVivos(): PreciosVivos {
  const [vivos, setVivos] = useState(ultimo ?? DE_HOY);
  useEffect(() => {
    if (ultimo) return;
    let vivo = true;
    const pedir = () =>
      leer()
        .then((p) => vivo && setVivos(p))
        .catch(() => undefined);
    // Safari has no requestIdleCallback: there it waits a couple of seconds.
    const ocio = (window as Partial<Pick<Window, "requestIdleCallback">>).requestIdleCallback;
    const espera = setTimeout(() => (ocio ? ocio(pedir, { timeout: 3000 }) : pedir()), 1500);
    return () => {
      vivo = false;
      clearTimeout(espera);
    };
  }, []);
  return vivos;
}
