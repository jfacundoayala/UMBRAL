// Gives test USDC to an account opened with the phone (rules in dar.ts). Only on the test network.
// POST { cuenta } gives the dollars. GET says from which public account they come out and how many are left:
// that account is refilled by hand at https://faucet.circle.com.
import { Asset, BASE_FEE, Contract, hash, Keypair, nativeToScVal, Operation, TransactionBuilder } from "npm:@stellar/stellar-sdk@17.5.0";
import { Buffer } from "node:buffer";
import { base, CODIGO_CUENTA, codigoDe, devolver, direccion, FRASE, leer, mandar, permitir, PRUEBAS, red, servir } from "../_shared/red-prueba.ts";
import { AJUSTES, dar, type Ajustes, type Red } from "./dar.ts";

const DOLAR = new Asset("USDC", "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5");
const USDC = DOLAR.contractId(FRASE);
const AJUSTE: Ajustes = { ...AJUSTES, pruebas: PRUEBAS, codigos: [CODIGO_CUENTA] };

/** The fund comes out of the paying account's key, like the pool in relayer-passkeys: there is no other secret to keep. */
let fondo: Keypair | null = null;
async function elFondo(): Promise<Keypair> {
  if (fondo) return fondo;
  const { data, error } = await base.rpc("clave_patrocinio", { p_nueva: null });
  if (error || !data) throw error ?? new Error("no key");
  const k = Keypair.fromRawEd25519Seed(hash(Buffer.from(`${data}:dolares-prueba`)));
  try {
    await red.getAccount(k.publicKey());
  } catch {
    const f = await fetch(`https://friendbot.stellar.org/?addr=${k.publicKey()}`);
    if (!f.ok) throw new Error("Could not fund the account.");
  }
  // Without accepting USDC first it could not be refilled.
  if ((await saldo(k.publicKey())) === null) {
    const tx = new TransactionBuilder(await red.getAccount(k.publicKey()), { fee: BASE_FEE, networkPassphrase: FRASE }).addOperation(Operation.changeTrust({ asset: DOLAR })).setTimeout(60).build();
    tx.sign(k);
    const r = await red.sendTransaction(tx);
    if (r.status === "PENDING") await red.pollTransaction(r.hash, { attempts: 20 });
  }
  fondo = k;
  return k;
}

/** USDC balance, or `null` if the account has not accepted USDC. */
async function saldo(cuenta: string): Promise<bigint | null> {
  const v = await leer(USDC, "balance", direccion(cuenta));
  return v === null ? null : BigInt(v as bigint);
}

const RED: Red = {
  codigoDe,
  permitir,
  devolver,
  saldoDe: async (cuenta) => (await saldo(cuenta)) ?? 0n,
  quedan: async () => (await saldo((await elFondo()).publicKey())) ?? 0n,
  async entregar(cuenta, monto) {
    const k = await elFondo();
    return mandar(k, new Contract(USDC).call("transfer", direccion(k.publicKey()), direccion(cuenta), nativeToScVal(monto, { type: "i128" })));
  },
};

servir({
  falla: "No pudimos cargar el saldo ahora. Probá de nuevo en un rato.",
  atender: (cuerpo, ip) => dar(cuerpo, ip, RED, AJUSTE),
  async estado() {
    if (!PRUEBAS) return { estado: 403, cuerpo: { error: "El saldo de prueba existe solo en la red de pruebas." } };
    return { estado: 200, cuerpo: { cuenta: (await elFondo()).publicKey(), quedan: String(await RED.quedan()) } };
  },
});
