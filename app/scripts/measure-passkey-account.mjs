// Measures what it costs UMBRAL to create a visitor's passkey account. It only simulates: nothing is
// signed with a UMBRAL key and nothing is sent to the network. The passkey is made up on the spot.
// The kit is not a dependency of the app yet, so install it in a separate folder, copy this file there and run it:
//   npm i --ignore-scripts smart-account-kit@0.11.1 && node measure-passkey-account.mjs
import { generateKeyPairSync, createHash, randomBytes } from "node:crypto";
import * as K from "smart-account-kit";
import { rpc, TransactionBuilder, Operation, xdr, Networks, BASE_FEE } from "@stellar/stellar-sdk";
// WebAuthn verifier published by the kit for testnet, and any funded account to simulate from.
const verifier = "CC7EKIHQP3TN4CARQDND6CEOY2UXLWWC2X5GHTD5NLAT7BG5GPZIOM3F";
const payer = "GBLYQUHKR4SOX2UGG5GLH4Y5ECRZTO3GV5PKLEGSHLEFPTGVB6NBPH6B";
const RPC = "https://soroban-testnet.stellar.org";
const b64 = (b) => Buffer.from(b).toString("base64url");
const { publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const jwk = publicKey.export({ format: "jwk" });
const x = Buffer.from(jwk.x, "base64url"), y = Buffer.from(jwk.y, "base64url"), id = randomBytes(32);
const cose = Buffer.concat([Buffer.from("a5010203262001215820", "hex"), x, Buffer.from("225820", "hex"), y]);
const authData = Buffer.concat([createHash("sha256").update("umbralmuseo.vercel.app").digest(), Buffer.from([0x45, 0, 0, 0, 0]), Buffer.alloc(16), Buffer.from([0, 32]), id, cose]);
const att = Buffer.concat([Buffer.from("a363666d74646e6f6e656761747453746d74a068617574684461746158", "hex"), Buffer.from([authData.length]), authData]);
const kit = new K.SmartAccountKit({
  rpcUrl: RPC, networkPassphrase: Networks.TESTNET, rpId: "umbralmuseo.vercel.app",
  accountWasmHash: "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1",
  webauthnVerifierAddress: verifier, storage: new K.MemoryStorage(),
  webAuthn: { startAuthentication: async () => { throw new Error("no"); },
    startRegistration: async ({ optionsJSON }) => ({ id: b64(id), rawId: b64(id), type: "public-key", clientExtensionResults: {}, authenticatorAttachment: "platform",
      response: { clientDataJSON: b64(JSON.stringify({ type: "webauthn.create", challenge: optionsJSON.challenge, origin: "https://umbralmuseo.vercel.app" })), attestationObject: b64(att), authenticatorData: b64(authData), publicKey: b64(publicKey.export({ type: "spki", format: "der" })), publicKeyAlgorithm: -7, transports: ["internal"] } }) },
});
const r = await kit.createWallet("UMBRAL", "visitor", { autoSubmit: false });
console.log("account", r.contractId, "authorizations", r.relayerPayload.auth.length);
const func = xdr.HostFunction.fromXDR(r.relayerPayload.func, "base64"), auth = r.relayerPayload.auth.map((a) => xdr.SorobanAuthorizationEntry.fromXDR(a, "base64"));
console.log("type", func.type ?? func.switch().name, "credential", auth[0].credentials.type ?? auth[0].credentials().switch().name);
const red = new rpc.Server(RPC);
const tx = new TransactionBuilder(await red.getAccount(payer), { fee: BASE_FEE, networkPassphrase: Networks.TESTNET }).addOperation(Operation.invokeHostFunction({ func, auth })).setTimeout(60).build();
const s = await red.simulateTransaction(tx);
if (s.error) { console.log("ERROR", s.error.slice(0, 900)); process.exit(1); }
const d = s.transactionData.build(); const res = d.resources;
console.log(JSON.stringify({ fee_xlm: Number(s.minResourceFee) / 1e7, instructions: Number(res.instructions), read: Number(res.diskReadBytes), written: Number(res.writeBytes) }));
