// Several people at once are served by one paying account, and the network takes one transaction of it at a time.
// Whoever finds it busy waits a random while and tries again, so that they do not all come back together.
// It lives apart from red-prueba.ts, without the network, so it is tested without it.

/** `duda`: the network did not answer clearly, so the action may have gone out.
 *  `sinSalir`: it surely never reached the network, so it cost nothing and the try can be given back. */
export type Entrega = { ok: true; hash: string } | { ok: false; duda?: boolean; sinSalir?: boolean; motivo?: string };
/** `ocupada`: the network turned the transaction away because of another one, so it surely did not go out. */
export type Intento = Entrega | "ocupada";

export type Reloj = { ahora: () => number; esperar: (ms: number) => Promise<unknown>; azar: () => number };
const RELOJ: Reloj = { ahora: Date.now, esperar: (ms) => new Promise((s) => setTimeout(s, ms)), azar: Math.random };

/** A ledger closes about every 5 seconds and takes one transaction of the account, so a handful of people fit in this
 *  wait. Past it, the answer is to try again in a while. */
export const PLAZO = 45_000;

/** Tries until there is an answer or the time is up. Only a busy network is tried again: after a doubt, never. */
export async function porTurno(intentar: () => Promise<Intento>, plazo = PLAZO, r: Reloj = RELOJ): Promise<Entrega> {
  const fin = r.ahora() + plazo;
  for (;;) {
    const e = await intentar();
    if (e !== "ocupada") return e;
    const pausa = 1000 + r.azar() * 2000;
    if (r.ahora() + pausa >= fin) return { ok: false, sinSalir: true, motivo: "busy" };
    await r.esperar(pausa);
  }
}

export type Mirada = {
  /** What a node knows about the transaction, and up to which ledger it has seen. */
  transaccion: () => Promise<{ status: string; latestLedger: number }>;
  /** The last number the account used, and in which ledger that was read. */
  cuenta: () => Promise<{ numero: bigint; ledger: number }>;
};

/** Follows a transaction the network took. Two nodes can take two of them with the same account number: one gets in and the
 *  other is dropped without a word. It is `perdida` only for sure: its number is already used, and a node that is past
 *  the ledger where that was read still does not know the transaction. It can never get in, so it can be made again.
 *  Past, and not at: a node looks the transaction up first and reads its ledger afterwards, so at that same ledger it
 *  may have looked a moment too early. */
export async function seguir(m: Mirada, numero: bigint, plazo = 25_000, r: Reloj = RELOJ): Promise<"SUCCESS" | "FAILED" | "perdida" | "duda"> {
  const fin = r.ahora() + plazo;
  let usado: number | null = null;
  while (r.ahora() < fin) {
    // One read that fails says nothing: it is read again.
    const t = await m.transaccion().catch(() => null);
    if (t?.status === "SUCCESS" || t?.status === "FAILED") return t.status;
    if (t && usado !== null && t.latestLedger > usado) return "perdida";
    if (usado === null) {
      const c = await m.cuenta().catch(() => null);
      if (c && c.numero >= numero) usado = c.ledger;
    }
    await r.esperar(1000);
  }
  return "duda";
}
