// Handing the seal contract to a new admin needs two authorizations: the current admin's and
// the new one's. The new admin is the multisig, which signs the transaction itself. The current
// admin signs apart, inside the transaction, and that is all this script does.
// It sends nothing, and it refuses to sign anything other than `aplicar_admin`.
//
//   stellar keys secret <current-admin> | node scripts/sign-admin-handover.mjs to-sign.xdr <SEAL_CONTRACT> > signed.xdr
//
// The key arrives through the pipe: it is never shown or saved. See docs/multisig.md.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { Address, authorizeEntry, Keypair, Networks, rpc, TransactionBuilder } from "@stellar/stellar-sdk";

const RPC = "https://soroban-testnet.stellar.org";
/** How long the authorization is valid: one day, at about 5 seconds per ledger. */
const ONE_DAY = 17_280;

/** Returns the same transaction with the current admin's authorization signed. */
export async function signHandover(xdrText, admin, contract, validUntil, passphrase = Networks.TESTNET) {
  const tx = TransactionBuilder.fromXDR(xdrText.trim(), passphrase);
  const op = tx.operations?.[0];
  if (tx.operations?.length !== 1 || op.type !== "invokeHostFunction") throw new Error("It has to be a single contract call.");
  if (tx.signatures.length) throw new Error("The transaction is already signed: changing it would break those signatures.");

  const call = op.func.invokeContract;
  if (!call || Address.fromScAddress(call.contractAddress).toString() !== contract) throw new Error("It does not call the expected contract.");
  if (String(call.functionName) !== "aplicar_admin") throw new Error("This script only signs aplicar_admin.");

  let signed = 0;
  const auth = [];
  for (const entry of op.auth ?? []) {
    const own = entry.credentials.type === "sorobanCredentialsAddress" && Address.fromScAddress(entry.credentials.address.address).toString() === admin.publicKey();
    if (!own) {
      auth.push(entry);
      continue;
    }
    const root = entry.rootInvocation;
    const fn = root.function.contractFn;
    if (!fn || Address.fromScAddress(fn.contractAddress).toString() !== contract || String(fn.functionName) !== "aplicar_admin" || root.subInvocations.length) {
      throw new Error("The authorization asks for more than aplicar_admin.");
    }
    auth.push(await authorizeEntry(entry, admin, validUntil, passphrase));
    signed++;
  }
  if (signed !== 1) throw new Error("The transaction does not ask for this account's authorization.");

  const envelope = tx.toEnvelope();
  envelope.value.tx.operations[0].body.value.auth = auth;
  return envelope.toXDR("base64");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [file, contract] = process.argv.slice(2);
  if (!file || !contract) throw new Error("Usage: … | node scripts/sign-admin-handover.mjs <to-sign.xdr> <SEAL_CONTRACT>");
  const admin = Keypair.fromSecret(readFileSync(0, "utf8").trim());
  const { sequence } = await new rpc.Server(RPC).getLatestLedger();
  console.log(await signHandover(readFileSync(file, "utf8"), admin, contract, sequence + ONE_DAY));
}
