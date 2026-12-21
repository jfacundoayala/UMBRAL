// Creates the encrypted keys of the six accounts and their passwords (config/keys and .env). It shows no secret and
// never overwrites what exists. It runs inside the image: see README.md.
const { encryptKeystoreJson, hexlify, randomBytes, computeAddress } = require("/app/plugins/node_modules/ethers");
const { existsSync, mkdirSync, writeFileSync } = require("node:fs");
const crypto = require("node:crypto");

const OUT = "/out";
const IDS = ["channels-fund", "channel-001", "channel-002", "channel-003", "channel-004", "channel-005"];
(async () => {
  if (existsSync(`${OUT}/.env`)) throw new Error("There are keys already. Nothing was changed.");
  mkdirSync(`${OUT}/config/keys`, { recursive: true });
  const env = {};
  for (const id of IDS) {
    const name = `KEYSTORE_PASSPHRASE_${id.replace("channels-", "").replace("-", "_").toUpperCase()}`;
    env[name] = `Aa1!${crypto.randomBytes(24).toString("base64url")}`;
    const privateKey = hexlify(randomBytes(32));
    const json = await encryptKeystoreJson({ address: computeAddress(privateKey), privateKey }, env[name], { scrypt: { N: 131072 } });
    // The relayer reads the field in lower case.
    writeFileSync(`${OUT}/config/keys/${id}.json`, json.replace('"Crypto"', '"crypto"'));
  }
  for (const k of ["API_KEY", "WEBHOOK_SIGNING_KEY", "PLUGIN_ADMIN_SECRET"]) env[k] = crypto.randomUUID() + crypto.randomUUID();
  env.STORAGE_ENCRYPTION_KEY = crypto.randomBytes(32).toString("base64");
  writeFileSync(`${OUT}/.env`, Object.entries(env).map(([k, v]) => `${k}='${v}'\n`).join(""), { mode: 0o600 });
  console.log(`${IDS.length} accounts created.`);
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
