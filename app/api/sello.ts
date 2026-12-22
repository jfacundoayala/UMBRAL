// Data for an "Estuve ahí" seal in the format wallets and explorers read (SEP-50):
// name, description, image and traits, as JSON. The seal contract builds each
// seal's link as <base><number>, and /api/sello/<number> lands here (rule in vercel.json).
// It reads the contract directly on the network: it does not trust anyone else.
import { Address, rpc, scValToNative, xdr } from "@stellar/stellar-sdk";

const entorno = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {};
const RPC = entorno.VITE_RPC_URL ?? "https://soroban-testnet.stellar.org";
const SELLOS_ID = entorno.VITE_SELLOS_ID ?? "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
/** Themes that have their image drawn in public/monedas. */
const CON_IMAGEN = new Set(["archivo", "bienal", "camara", "fosil", "historia", "pintura", "vasija"]);

type Sello = { cuenta: string; sala: Uint8Array; museo: string; momento: bigint | number };
type Encuentro = { nombre: string; tema: string; desde?: bigint | number; hasta?: bigint | number };
export type Leer = (claves: xdr.ScVal[]) => Promise<unknown[]>;

const clave = (variante: string, ...valores: xdr.ScVal[]) => xdr.ScVal.scvVec([xdr.ScVal.scvSymbol(variante), ...valores]);

/** Reads persistent data from the seal contract, in one query. */
const leerDeLaRed: Leer = async (claves) => {
  const contrato = Address.fromString(SELLOS_ID).toScAddress();
  const llaves = claves.map((key) =>
    xdr.LedgerKey.contractData(new xdr.LedgerKeyContractData({ contract: contrato, key, durability: xdr.ContractDataDurability.persistent })),
  );
  const r = await new rpc.Server(RPC).getLedgerEntries(...llaves);
  const por = new Map(r.entries.map((e) => [e.key.toXDR("base64"), scValToNative((e.val as unknown as { contractData: { val: xdr.ScVal } }).contractData.val)]));
  return llaves.map((l) => por.get(l.toXDR("base64")));
};

const fecha = (segundos: number) => new Date(segundos * 1000).toISOString().slice(0, 10);

/** The seal's data. `origen` is https://<domain>, with no trailing slash. */
export function datos(origen: string, id: number, s: Sello, e: Encuentro | null) {
  const encuentro = e?.nombre ? String(e.nombre) : "un encuentro de UMBRAL";
  const tema = e?.tema ? String(e.tema) : "";
  const momento = Number(s.momento);
  return {
    name: `Estuve ahí · ${encuentro}`,
    // The sample exhibitions were not held by any institution: their coins come from demonstration visits.
    description: /^Ejemplo pensado para /i.test(encuentro)
      ? `Moneda de UMBRAL de una exposición de ejemplo, ${encuentro}. Se entregó en una visita de demostración y no se puede vender ni transferir.`
      : `Moneda de UMBRAL que prueba que esta cuenta estuvo en ${encuentro}. La entregó el museo en persona y no se puede vender ni transferir.`,
    image: CON_IMAGEN.has(tema) ? `${origen}/monedas/${tema}.webp` : `${origen}/og.png`,
    external_url: `${origen}/sello/${id}`,
    attributes: [
      { trait_type: "Encuentro", value: encuentro },
      { trait_type: "Fecha", value: fecha(momento) },
      ...(tema ? [{ trait_type: "Tema", value: tema }] : []),
      { trait_type: "Museo", value: String(s.museo) },
    ],
  };
}

/** Builds the response. `leer` can be replaced in tests. */
export async function responder(url: string, leer: Leer = leerDeLaRed): Promise<Response> {
  const pedido = new URL(url);
  const json = { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" };
  const texto = pedido.searchParams.get("id") ?? "";
  if (!/^[1-9][0-9]{0,9}$/.test(texto) || Number(texto) > 4_294_967_295) {
    return new Response(JSON.stringify({ error: "Ese número de moneda no sirve." }), { status: 400, headers: json });
  }
  const id = Number(texto);
  try {
    const [s] = (await leer([clave("Sello", xdr.ScVal.scvU32(id))])) as (Sello | undefined)[];
    if (!s) return new Response(JSON.stringify({ error: "Esa moneda no existe." }), { status: 404, headers: { ...json, "Cache-Control": "public, s-maxage=60" } });
    const [e] = (await leer([clave("Encuentro", xdr.ScVal.scvBytes(Buffer.from(s.sala)))])) as (Encuentro | undefined)[];
    return new Response(JSON.stringify(datos(pedido.origin, id, s, e ?? null)), {
      status: 200,
      // A seal does not change: it can be cached for a good while.
      headers: { ...json, "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "No se pudo leer la red. Probá de nuevo." }), { status: 502, headers: json });
  }
}

export function GET(request: Request): Promise<Response> {
  return responder(request.url);
}
