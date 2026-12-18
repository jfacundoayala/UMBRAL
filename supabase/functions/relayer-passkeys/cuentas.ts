// The way back in. With a synced key on a new phone, or after clearing the browser, the kit only has the key's
// identifier and needs to know which transaction created its account. The relayer sends every creation, so it keeps that
// note and answers with the format of the kit's indexer (schema 2).
//
// Nothing here has to be trusted: the kit reads that transaction on the network and checks the code, the account's
// address and that the key is the one it was created with.

/** One account: `sal` is the SHA-256 of the key's identifier, which the kit uses to derive the address. */
export type Cuenta = { sal: string; contrato: string; codigo: string; tx: string };

/** The public account the kit creates every account from. Its key is public too: it only fixes the address. */
export const CREADOR = "GAAH4OT36RRCCAGKARGPN2HLHT2NOBVFHO4GUHA6CF7UKQ4MMV24WQ4N";

// deno-lint-ignore no-explicit-any
type Xdr = any;
/** The pieces of stellar-sdk that are used here. */
export type Sdk = {
  xdr: { HostFunction: { fromXDR(b64: string, formato: "base64"): Xdr } };
  Address: { fromScAddress(a: Xdr): { toString(): string } };
};
const aHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");

/** What has to be noted about a creation, or `null` if it was not made by the kit. An identifier is public once its
 *  account exists: from another creator, anyone could open a second account with it and replace its owner's note.
 *  From the kit's, the address would be the same one and the network does not create it twice. */
export function datosDeCreacion(sdk: Sdk, func: string): { sal: string; codigo: string; origen: Xdr } | null {
  const f = sdk.xdr.HostFunction.fromXDR(func, "base64");
  if (f.type !== "hostFunctionTypeCreateContractV2") return null;
  const { contractIdPreimage: origen, executable } = f.createContractV2;
  if (origen.type !== "contractIdPreimageFromAddress" || executable.type !== "contractExecutableWasm") return null;
  if (sdk.Address.fromScAddress(origen.fromAddress.address).toString() !== CREADOR) return null;
  return { sal: aHex(origen.fromAddress.salt.toXDR()), codigo: aHex(executable.wasmHash.toXDR()), origen };
}

/** The identifier in the address the kit asks for, or `null` if the address is another one. */
export function credencialPedida(ruta: string): string | null {
  const m = ruta.match(/\/api\/lookup\/((?:[0-9a-f]{2}){16,1023})$/);
  return m ? m[1] : null;
}

/** The answer the kit expects. `ledger` is where the creation was included and `hasta`, the network's latest. */
export function respuestaDeCuenta(credencial: string, hasta: number, cuenta: (Cuenta & { ledger: number }) | null) {
  const contracts = cuenta
    ? [{
        contract_id: cuenta.contrato,
        context_rule_count: 1,
        external_signer_count: 1,
        delegated_signer_count: 0,
        native_signer_count: 0,
        first_seen_ledger: cuenta.ledger,
        last_seen_ledger: cuenta.ledger,
        context_rule_ids: [0],
        birth_wasm_hash: cuenta.codigo,
        current_wasm_hash: cuenta.codigo,
        creation_transaction_hash: cuenta.tx,
        creation_ledger: cuenta.ledger,
        derived_address: true,
        collision: false,
        incomplete: false,
      }]
    : [];
  return { credentialId: credencial, contracts, count: contracts.length, schema: 2, complete: true, indexed_through_ledger: hasta };
}
