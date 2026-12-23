// Evidence of the private test: checks on the network that each guest has their seal and their stamp, with its receipt.
// It only reads. The guests' names never go in: one Stellar account per line (G… or C…).
//   node scripts/check-guests.mjs guests.txt [--room <64 hex characters>]
// Run it within 7 days of the test: after that the network's public server no longer lists the event that gives the seal's receipt.
import { readFileSync } from "node:fs";
import { Account, Address, BASE_FEE, Contract, Networks, rpc, scValToNative, StrKey, TransactionBuilder, xdr } from "@stellar/stellar-sdk";

const UMBRAL = "CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72";
const SEALS = "CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB";
const READER = "GBLYQUHKR4SOX2UGG5GLH4Y5ECRZTO3GV5PKLEGSHLEFPTGVB6NBPH6B";
const EXPLORER = "https://stellar.expert/explorer/testnet";
// The project's public address and key, the same ones the browser uses.
const config = readFileSync(new URL("../src/config.ts", import.meta.url), "utf8");
const DB = config.match(/"(https:\/\/[a-z]+\.supabase\.co)"/)[1];
const PUBLIC_KEY = config.match(/"(sb_publishable_[^"]+)"/)[1];

const args = process.argv.slice(2);
const r = args.indexOf("--room");
const room = r >= 0 ? args.splice(r, 2)[1] : null;
if (!args[0] || (r >= 0 && !/^[0-9a-f]{64}$/.test(room ?? ""))) throw new Error("Usage: node scripts/check-guests.mjs guests.txt [--room <64 hex characters>]");
const guests = [...new Set(readFileSync(args[0], "utf8").split(/\s+/).filter(Boolean))];
const wrong = guests.filter((g) => !StrKey.isValidEd25519PublicKey(g) && !StrKey.isValidContract(g));
if (!guests.length || wrong.length) throw new Error(`The file has to have only Stellar accounts. Not valid: ${wrong.length}`);

const net = new rpc.Server("https://soroban-testnet.stellar.org");
async function read(contract, name, ...values) {
  const tx = new TransactionBuilder(new Account(READER, "0"), { fee: BASE_FEE, networkPassphrase: Networks.TESTNET }).addOperation(new Contract(contract).call(name, ...values)).setTimeout(30).build();
  const s = await net.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(s)) throw new Error(`${name}: ${String(s.error).split("\n")[0]}`);
  return scValToNative(s.result.retval);
}

/** The receipt of each seal handed out lately, by number. */
async function sealReceipts() {
  const found = new Map();
  const { sequence } = await net.getLatestLedger();
  const { oldestLedger } = await net.getHealth();
  const filters = [{ type: "contract", contractIds: [SEALS] }];
  let page = { startLedger: Math.max(oldestLedger + 10, sequence - 120_000), filters, limit: 1000 };
  for (let i = 0; i < 50; i++) {
    const e = await net.getEvents(page);
    for (const x of e.events) if (String(scValToNative(x.topic[0])) === "sello_emitido") found.set(Number(Object.values(scValToNative(x.value))[0]), x.txHash);
    if (!e.cursor || e.cursor === page.cursor || Number(BigInt(e.cursor.split("-")[0]) >> 32n) >= e.latestLedger) break;
    page = { cursor: e.cursor, filters, limit: 1000 };
  }
  return found;
}

/** The stamps this account left, the newest first, if the contract confirms that they are theirs. */
async function stampsOf(account) {
  const q = await fetch(`${DB}/rest/v1/huellas_publicas?select=id,tx_hash&autor=eq.${account}&padre=not.is.null&order=recibido.desc&limit=20`, { headers: { apikey: PUBLIC_KEY } });
  if (!q.ok) throw new Error(`The database did not answer (${q.status}).`);
  const good = [];
  for (const m of await q.json()) {
    const h = await read(UMBRAL, "obtener", xdr.ScVal.scvBytes(Buffer.from(m.id, "hex"))).catch((e) => {
      if (/Error\(Contract/.test(e.message)) return null; // it belongs to an earlier contract
      throw e;
    });
    if (!h || h.autor !== account || !m.tx_hash) continue;
    if (room && (!h.sala || Buffer.from(h.sala).toString("hex") !== room)) continue; // left on a work of another room
    const t = await fetch(`https://horizon-testnet.stellar.org/transactions/${m.tx_hash}`);
    if (t.ok && (await t.json()).successful) good.push({ ...m, removed: !h.activa });
  }
  return good;
}

const receipts = await sealReceipts();
const link = (h) => `[${h.slice(0, 8)}…](${EXPLORER}/tx/${h})`;
console.log("| Guest | Account | Seal | Seal receipt | Stamp receipt | Complete |\n|---|---|---|---|---|---|");
let complete = 0;
for (const [i, g] of guests.entries()) {
  const account = new Address(g).toScVal();
  const seal = room
    ? await read(SEALS, "sello_en", xdr.ScVal.scvBytes(Buffer.from(room, "hex")), account)
    : (await read(SEALS, "sellos_de", account)).at(-1);
  const stamps = await stampsOf(g);
  const stamp = stamps.find((s) => !s.removed) ?? stamps[0];
  const has = seal != null;
  const receipt = has ? receipts.get(Number(seal)) : null;
  if (has && stamp) complete++;
  console.log(`| ${i + 1} | [${g.slice(0, 4)}…${g.slice(-4)}](${EXPLORER}/${g[0] === "C" ? "contract" : "account"}/${g}) | ${has ? `No. ${seal}` : "missing"} | ${receipt ? link(receipt) : has ? "older than 7 days" : "missing"} | ${stamp ? link(stamp.tx_hash) + (stamp.removed ? " (removed later)" : "") : "missing"} | ${has && stamp ? "yes" : "NO"} |`);
}
console.log(`\n${complete} of ${guests.length} guests with a seal and a stamp.`);
process.exitCode = complete === guests.length ? 0 : 1;
