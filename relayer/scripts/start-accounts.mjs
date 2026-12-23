// Funds the accounts with test XLM and tells the plugin which ones send. Safe to run again. It shows no secret.
//   node --env-file=.env scripts/start-accounts.mjs
// The first time, restart the relayer afterwards and run it once more: the relayer reads its accounts when it starts.
const API = "http://127.0.0.1:8080/api/v1";
const HORIZON = "https://horizon-testnet.stellar.org";
const ask = async (path, options) => {
  const r = await fetch(API + path, { headers: { Authorization: `Bearer ${process.env.API_KEY}`, "Content-Type": "application/json" }, ...options });
  const body = await r.json().catch(() => null);
  if (!r.ok) throw new Error(`${path} answered ${r.status} ${body?.error ?? ""}`);
  return body;
};

const accounts = (await ask("/relayers?per_page=50")).data.map((r) => [r.id, r.address]).sort();
for (const [id, address] of accounts) {
  let r = await fetch(`${HORIZON}/accounts/${address}`);
  if (r.status === 404) {
    const f = await fetch(`https://friendbot.stellar.org/?addr=${address}`);
    if (!f.ok) throw new Error(`Friendbot did not fund ${id} (${address}), it answered ${f.status}. Run this again in a minute.`);
    r = await fetch(`${HORIZON}/accounts/${address}`);
  }
  if (!r.ok) throw new Error(`Horizon answered ${r.status} about ${id} (${address}). Run this again in a minute.`);
  const xlm = (await r.json()).balances?.find((b) => b.asset_type === "native")?.balance;
  console.log(id, address, `${xlm} XLM`);
}
const relayerIds = accounts.map(([id]) => id).filter((id) => id.startsWith("channel-"));
const { data } = await ask("/plugins/channels/call", {
  method: "POST",
  body: JSON.stringify({ params: { management: { action: "setChannelAccounts", adminSecret: process.env.PLUGIN_ADMIN_SECRET, relayerIds } } }),
});
console.log("sending accounts", data.appliedRelayerIds.length);
