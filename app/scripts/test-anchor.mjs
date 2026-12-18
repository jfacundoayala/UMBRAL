// Walks the withdrawal to a bank account against Stellar's public test anchor, up to the point where money would move.
// Accounts with a wallet prove who they are with SEP-10, accounts opened with the phone with SEP-45, and SEP-24 opens the withdrawal.
// It uses a key made up on the spot, with no money and no account on the network. It never sends a payment.
//   node scripts/test-anchor.mjs [amount=5]
import { Address, Keypair, Networks, scValToNative, TransactionBuilder, WebAuth, xdr } from "@stellar/stellar-sdk";

const ANCHOR = "testanchor.stellar.org";
/** Our test dollars. The anchor has to accept exactly this asset. */
const ISSUER = "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5";
/** Any contract address is enough to ask for a SEP-45 challenge. */
const CONTRACT = "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
const amount = process.argv[2] ?? "5";

const checks = [];
const check = (what, ok, detail = "") => {
  checks.push(ok);
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${detail ? `: ${detail}` : ""}`);
  return ok;
};
async function call(url, options) {
  const r = await fetch(url, options);
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).pathname}: ${JSON.stringify(body).slice(0, 300)}`);
  return body;
}

// 1. What the anchor says about itself (SEP-1).
const toml = await (await fetch(`https://${ANCHOR}/.well-known/stellar.toml`)).text();
const value = (k) => toml.match(new RegExp(`^${k} = "([^"]+)"`, "m"))?.[1];
const key = value("SIGNING_KEY");
check("SEP-1: it publishes its signing key and its three services", !!key && !!value("WEB_AUTH_ENDPOINT") && !!value("WEB_AUTH_FOR_CONTRACTS_ENDPOINT") && !!value("TRANSFER_SERVER_SEP0024"));
check("SEP-1: it works with testnet", value("NETWORK_PASSPHRASE") === Networks.TESTNET);
check("SEP-1: it accepts the same USDC as UMBRAL", new RegExp(`code = "USDC"\\r?\\nissuer = "${ISSUER}"`).test(toml));
const sep24 = value("TRANSFER_SERVER_SEP0024");

// 2. Limits of the withdrawal (SEP-24).
const usdc = (await call(`${sep24}/info`)).withdraw.USDC;
check("SEP-24: USDC withdrawals are open", usdc.enabled, `from ${usdc.min_amount} to ${usdc.max_amount} USDC`);
check("the amount is within the limits", Number(amount) >= usdc.min_amount && Number(amount) <= usdc.max_amount, `${amount} USDC`);

// 3. An account with a wallet proves who it is (SEP-10). The challenge is checked before signing it.
const person = Keypair.random();
const auth = value("WEB_AUTH_ENDPOINT");
const challenge = await call(`${auth}?account=${person.publicKey()}&home_domain=${ANCHOR}`);
const read = WebAuth.readChallengeTx(challenge.transaction, key, Networks.TESTNET, ANCHOR, new URL(auth).host);
check("SEP-10: the challenge is signed by the anchor and is for this account", read.clientAccountID === person.publicKey());
const signed = TransactionBuilder.fromXDR(challenge.transaction, Networks.TESTNET);
signed.sign(person);
const { token } = await call(auth, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ transaction: signed.toXDR() }) });
check("SEP-10: the anchor opens the session", /^[\w-]+\.[\w-]+\.[\w-]+$/.test(token ?? ""));

// 4. The withdrawal is opened (SEP-24). The anchor answers with the page where the person would type their bank details.
const bearer = { Authorization: `Bearer ${token}` };
const order = JSON.stringify({ asset_code: "USDC", asset_issuer: ISSUER, account: person.publicKey(), amount, lang: "es" });
const started = await call(`${sep24}/transactions/withdraw/interactive`, { method: "POST", headers: { ...bearer, "Content-Type": "application/json" }, body: order });
check("SEP-24: the withdrawal opens with its own page", started.type === "interactive_customer_info_needed" && /^https:/.test(started.url), new URL(started.url).host);
const { transaction } = await call(`${sep24}/transaction?id=${started.id}`, { headers: bearer });
check("SEP-24: its state can be followed", transaction.status === "incomplete" && transaction.kind === "withdrawal", `${transaction.kind}, ${transaction.status}`);

// 5. An account opened with the phone is a contract: it uses SEP-45.
const auth45 = value("WEB_AUTH_FOR_CONTRACTS_ENDPOINT");
const c45 = await call(`${auth45}?account=${CONTRACT}&home_domain=${ANCHOR}`);
const entries = readEntries(c45.authorization_entries);
const calls = entries.map((e) => e.rootInvocation.function.contractFn ?? e.rootInvocation.function.value);
check("SEP-45: the anchor gives a challenge to a contract account", entries.length >= 2, `${entries.length} authorizations`);
check("SEP-45: the challenge calls only the contract the anchor published", calls.every((f) => Address.fromScAddress(f.contractAddress).toString() === value("WEB_AUTH_CONTRACT_ID") && String(f.functionName) === "web_auth_verify"));
check("SEP-45: nothing else is authorized inside", entries.every((e) => e.rootInvocation.subInvocations.length === 0));
const said = scValToNative(calls[0].args[0]);
check("SEP-45: the challenge is for this account and this anchor", said.account === CONTRACT && said.home_domain === ANCHOR && said.web_auth_domain_account === key);

console.log(`\n${checks.filter(Boolean).length} of ${checks.length} checks passed. No payment was sent.`);
process.exitCode = checks.every(Boolean) ? 0 : 1;

/** The challenge is an XDR list: how many entries, and then each one. */
function readEntries(b64) {
  const raw = Buffer.from(b64, "base64");
  const n = raw.readUInt32BE(0);
  const list = [];
  let from = 4;
  while (list.length < n) {
    // Each entry is found by trying lengths: the library reads an entry only when it is complete and exact.
    let to = from + 4;
    for (; to <= raw.length; to += 4) {
      try {
        list.push(xdr.SorobanAuthorizationEntry.fromXDR(raw.subarray(from, to)));
        break;
      } catch {
        // not complete yet
      }
    }
    if (to > raw.length) throw new Error("The SEP-45 challenge could not be read.");
    from = to;
  }
  return list;
}
