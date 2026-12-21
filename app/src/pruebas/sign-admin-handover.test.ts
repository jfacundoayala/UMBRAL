// The current admin's authorization to hand over the seal contract (app/scripts/sign-admin-handover.mjs).
import { Account, Address, hash, Keypair, Networks, Operation, StrKey, TransactionBuilder, xdr } from "@stellar/stellar-sdk";
import { describe, expect, it } from "vitest";
// @ts-expect-error: a plain JavaScript script, with no types
import { signHandover } from "../../scripts/sign-admin-handover.mjs";

const admin = Keypair.random();
const multisig = Keypair.random().publicKey();
const COINS = StrKey.encodeContract(hash(new TextEncoder().encode("coins")) as never);
const OTHER = StrKey.encodeContract(hash(new TextEncoder().encode("other")) as never);
const UNTIL = 1_000_000;

/** An unsigned call from the multisig that also asks for the admin's authorization, as the simulation returns it. */
function call(contract = COINS, fn = "aplicar_admin", asked = admin.publicKey(), authorized = fn) {
  const args = (name: string) =>
    new xdr.InvokeContractArgs({ contractAddress: Address.fromString(contract).toScAddress(), functionName: name, args: [] } as never);
  const auth = new xdr.SorobanAuthorizationEntry({
    credentials: xdr.SorobanCredentials.sorobanCredentialsAddress(
      new xdr.SorobanAddressCredentials({
        address: Address.fromString(asked).toScAddress(),
        nonce: 7n,
        signatureExpirationLedger: 0,
        signature: xdr.ScVal.scvVoid(),
      } as never),
    ),
    rootInvocation: new xdr.SorobanAuthorizedInvocation({
      function: xdr.SorobanAuthorizedFunction.sorobanAuthorizedFunctionTypeContractFn(args(authorized)),
      subInvocations: [],
    }),
  } as never);
  return new TransactionBuilder(new Account(multisig, "1"), { fee: "100", networkPassphrase: Networks.TESTNET })
    .addOperation(Operation.invokeHostFunction({ func: xdr.HostFunction.hostFunctionTypeInvokeContract(args(fn)), auth: [auth] }))
    .setTimeout(0)
    .build()
    .toXDR();
}

describe("authorization of the current admin", () => {
  it("signs its part and leaves the rest of the transaction as it was", async () => {
    const before = TransactionBuilder.fromXDR(call(), Networks.TESTNET) as never as { source: string; sequence: string };
    const after = TransactionBuilder.fromXDR(await signHandover(call(), admin, COINS, UNTIL), Networks.TESTNET) as never as {
      source: string; sequence: string; signatures: unknown[]; operations: { auth: { credentials: { address: { signatureExpirationLedger: number; signature: { type: string } } } }[] }[];
    };
    expect([after.source, after.sequence]).toEqual([before.source, before.sequence]);
    expect(after.signatures).toHaveLength(0);
    const own = after.operations[0].auth[0].credentials.address;
    expect(own.signatureExpirationLedger).toBe(UNTIL);
    expect(own.signature.type).toBe("scvVec");
  });

  it("does not sign another function, another contract or another account's part", async () => {
    await expect(signHandover(call(COINS, "proponer_actualizacion"), admin, COINS, UNTIL)).rejects.toThrow(/only signs aplicar_admin/);
    await expect(signHandover(call(OTHER), admin, COINS, UNTIL)).rejects.toThrow(/expected contract/);
    await expect(signHandover(call(COINS, "aplicar_admin", multisig), admin, COINS, UNTIL)).rejects.toThrow(/does not ask/);
    await expect(signHandover(call(COINS, "aplicar_admin", admin.publicKey(), "proponer_admin"), admin, COINS, UNTIL)).rejects.toThrow(/asks for more/);
  });
});
