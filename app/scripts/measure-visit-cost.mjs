// What a visit costs in network fees, measured on transactions that already happened on testnet.
// It only reads: it signs nothing and sends nothing.
//   node scripts/measure-visit-cost.mjs [visitors=100] [--json file.json]
// Each receipt listed in docs/transactions.md is looked up, and the fee the network really charged is grouped by action.
import { readFileSync, writeFileSync } from "node:fs";
import { Address, Asset, Networks, TransactionBuilder } from "@stellar/stellar-sdk";

const HORIZON = "https://horizon-testnet.stellar.org";
const MAINNET = "https://horizon.stellar.org";
const CONTRACTS = {
  CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72: "umbral",
  CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB: "stamps",
};
/** Simulated, not charged: no passkey account has been created yet (measure-passkey-account.mjs). */
const ACCOUNT_XLM = 0.0467;

const args = process.argv.slice(2);
const at = args.indexOf("--json");
const salida = at >= 0 ? args.splice(at, 2)[1] : null;
const visitors = Number(args[0] ?? 100);
if (!Number.isInteger(visitors) || visitors < 1) throw new Error("The number of visitors has to be a whole number.");

async function get(url) {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(url);
    if (r.ok) return r.json();
    if (r.status === 404) return null;
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)));
  }
  throw new Error(`No answer from ${url}`);
}

const doc = readFileSync(new URL("../../docs/transactions.md", import.meta.url), "utf8");
const hashes = [...new Set([...doc.matchAll(/tx\/([0-9a-f]{64})/g)].map((m) => m[1]))];
const byAction = new Map();
let missing = 0;
for (let i = 0; i < hashes.length; i += 8) {
  await Promise.all(
    hashes.slice(i, i + 8).map(async (h) => {
      const t = await get(`${HORIZON}/transactions/${h}`);
      if (!t) return void missing++;
      if (!t.successful) return;
      let tx = TransactionBuilder.fromXDR(t.envelope_xdr, Networks.TESTNET);
      const sponsored = !!tx.innerTransaction;
      tx = tx.innerTransaction ?? tx;
      const call = tx.operations[0]?.func?.invokeContract;
      if (!call) return;
      const contract = CONTRACTS[Address.fromScAddress(call.contractAddress).toString()];
      if (!contract) return;
      const key = `${contract}.${call.functionName}`;
      const list = byAction.get(key) ?? byAction.set(key, []).get(key);
      list.push({ hash: h, xlm: Number(t.fee_charged) / 1e7, sponsored, at: t.created_at });
    }),
  );
}

const stats = (list) => {
  const x = list.map((t) => t.xlm).sort((a, b) => a - b);
  const half = x.length >> 1;
  return { n: x.length, min: x[0], median: x.length % 2 ? x[half] : (x[half - 1] + x[half]) / 2, max: x.at(-1), newest: list.reduce((a, b) => (a.at > b.at ? a : b)) };
};
const actions = Object.fromEntries([...byAction].sort().map(([k, v]) => [k, stats(v)]));

// Price of 1 XLM in USDC right now, from the main network's order book.
const usdc = new Asset("USDC", "GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN");
const book = await get(`${MAINNET}/order_book?selling_asset_type=native&buying_asset_type=credit_alphanum4&buying_asset_code=${usdc.code}&buying_asset_issuer=${usdc.issuer}&limit=1`);
const price = (Number(book.bids[0].price) + Number(book.asks[0].price)) / 2;

const f = (n, d = 4) => n.toFixed(d);
console.log(`${hashes.length} receipts read, ${missing} no longer on the network. 1 XLM = ${f(price)} USDC.\n`);
console.log("| Action | Receipts | Lowest (XLM) | Median (XLM) | Highest (XLM) |\n|---|---|---|---|---|");
for (const [k, a] of Object.entries(actions)) console.log(`| \`${k}\` | ${a.n} | ${f(a.min)} | ${f(a.median)} | ${f(a.max)} |`);

// The contracts change between versions and so does what they cost: the typical visit uses the newest receipt of each step.
// A visit: the account is opened, the room registers the arrival, the stamp is handed out and a mark is left.
const pick = (...names) => names.map((n) => actions[n]).find(Boolean);
const steps = [
  ["Opening the account (simulated)", { newest: { xlm: ACCOUNT_XLM }, max: ACCOUNT_XLM }],
  ["Registering the arrival", pick("umbral.registrar_llegada", "umbral.registrar", "umbral.invitar")],
  ["Receiving the stamp", pick("stamps.recibir", "stamps.emitir")],
  ["Leaving a mark", pick("umbral.comentar_con_monto", "umbral.comentar")],
];
const absent = steps.filter(([, a]) => !a).map(([n]) => n);
if (absent.length) console.log(`\nNo receipts for: ${absent.join(", ")}`);
const now = (a) => a?.newest.xlm ?? 0;
const total = (of) => steps.reduce((s, [, a]) => s + of(a), 0);
console.log(`\n| ${visitors} visitors | One visit (XLM) | All (XLM) | All (USDC) |\n|---|---|---|---|`);
for (const [n, a] of steps) if (a) console.log(`| ${n} | ${f(now(a))} | ${f(now(a) * visitors, 2)} | ${f(now(a) * visitors * price, 2)} |`);
console.log(`| **Total, typical** | ${f(total(now))} | ${f(total(now) * visitors, 2)} | ${f(total(now) * visitors * price, 2)} |`);
console.log(`| **Total, if everything costs the highest seen** | ${f(total((a) => a?.max ?? 0))} | ${f(total((a) => a?.max ?? 0) * visitors, 2)} | ${f(total((a) => a?.max ?? 0) * visitors * price, 2)} |`);

if (salida) writeFileSync(salida, JSON.stringify({ date: new Date().toISOString(), visitors, price, actions, steps, missing }, null, 2));
