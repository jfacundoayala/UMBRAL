// What a visit costs in network fees, measured on transactions that already happened on testnet.
// It only reads: it signs nothing and sends nothing.
//   node scripts/measure-visit-cost.mjs [visitors=100] [--json file.json]
// Each receipt listed in docs/transactions.md and docs/costs.md is looked up, and the fee the network really charged is grouped by action.
import { readFileSync, writeFileSync } from "node:fs";
import { Address, Asset, Networks, rpc, TransactionBuilder, xdr } from "@stellar/stellar-sdk";

const HORIZON = "https://horizon-testnet.stellar.org";
const MAINNET = "https://horizon.stellar.org";
const CONTRACTS = {
  CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72: "umbral",
  CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB: "seals",
};
/** The approved code of a visitor's phone account (docs/passkeys-model.md). */
const ACCOUNT_CODE = "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1";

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

/** Which step of a visit a transaction is, or `null` if it is not one of ours. */
function actionOf(func) {
  const code = func?.createContractV2?.executable?.wasmHash;
  if (code) return Buffer.from(code.toXDR()).toString("hex") === ACCOUNT_CODE ? "account.create" : null;
  const call = func?.invokeContract;
  const contract = call && CONTRACTS[Address.fromScAddress(call.contractAddress).toString()];
  return contract ? `${contract}.${call.functionName}` : null;
}

/** Most of what a visit costs is storage rent, and the network moves its price with how full its storage is.
 *  Same formula as `compute_rent_write_fee_per_1kb` in soroban-env-host. */
async function rentPrice(rpcUrl) {
  const read = async (id) => {
    const { entries } = await new rpc.Server(rpcUrl).getLedgerEntries(xdr.LedgerKey.configSetting(new xdr.LedgerKeyConfigSetting({ configSettingId: xdr.ConfigSettingId[id] })));
    return entries[0].val.configSetting;
  };
  const cost = (await read("configSettingContractLedgerCostV0")).contractLedgerCost;
  const window = (await read("configSettingLiveSorobanStateSizeWindow")).liveSorobanStateSizeWindow.map(Number);
  const size = window.reduce((a, b) => a + b, 0) / window.length;
  const [target, low, high] = [cost.sorobanStateTargetSizeBytes, cost.rentFee1KbSorobanStateSizeLow, cost.rentFee1KbSorobanStateSizeHigh].map(Number);
  const full = size / target;
  const stroops = full < 1 ? low + (high - low) * full : high + (high - low) * cost.sorobanStateRentFeeGrowthFactor * (full - 1);
  return { full, stroops: Math.max(1000, Math.ceil(stroops)) };
}

const doc = ["transactions", "costs"].map((n) => readFileSync(new URL(`../../docs/${n}.md`, import.meta.url), "utf8")).join("\n");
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
      const func = tx.operations[0]?.func;
      const key = actionOf(func);
      if (!key) return;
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

// The price of storage rent moves from day to day, so the visit uses the newest receipt of each step.
// A visit: the account is opened, the room registers the arrival, the seal is handed out and a stamp is left.
const pick = (...names) => names.map((n) => actions[n]).find(Boolean);
const steps = [
  ["Opening the account with the phone", pick("account.create")],
  ["Registering the arrival", pick("umbral.registrar_llegada", "umbral.registrar", "umbral.invitar")],
  ["Receiving the seal", pick("seals.recibir", "seals.emitir")],
  ["Leaving a stamp", pick("umbral.comentar", "umbral.comentar_con_monto")],
];
const absent = steps.filter(([, a]) => !a).map(([n]) => n);
if (absent.length) console.log(`\nNo receipts for: ${absent.join(", ")}`);
const now = (a) => a?.newest.xlm ?? 0;
const total = (of) => steps.reduce((s, [, a]) => s + of(a), 0);
console.log(`\n| ${visitors} visitors | One visit (XLM) | All (XLM) | All (USDC) |\n|---|---|---|---|`);
for (const [n, a] of steps) if (a) console.log(`| ${n} | ${f(now(a))} | ${f(now(a) * visitors, 2)} | ${f(now(a) * visitors * price, 2)} |`);
console.log(`| **Total, at the latest prices measured** | ${f(total(now))} | ${f(total(now) * visitors, 2)} | ${f(total(now) * visitors * price, 2)} |`);
console.log(`| **Total, if everything costs the highest seen** | ${f(total((a) => a?.max ?? 0))} | ${f(total((a) => a?.max ?? 0) * visitors, 2)} | ${f(total((a) => a?.max ?? 0) * visitors * price, 2)} |`);


const rent = { testnet: await rentPrice("https://soroban-testnet.stellar.org"), mainnet: await rentPrice("https://mainnet.sorobanrpc.com") };
console.log("\n| Network | Storage in use | Rent price (stroops per KB) |\n|---|---|---|");
for (const [n, r] of Object.entries(rent)) console.log(`| ${n} | ${f(r.full * 100, 0)}% | ${r.stroops} |`);

if (salida) writeFileSync(salida, JSON.stringify({ date: new Date().toISOString(), visitors, price, actions, steps, rent, missing }, null, 2));
