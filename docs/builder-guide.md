# Builder guide: sign in with a fingerprint, and split a payment

Two parts of UMBRAL can be reused on their own, under the [MIT license](../LICENSE). One lets a person sign with a fingerprint or face, with no wallet and no XLM. The other splits one payment among several people in the same transaction. You can take one without the other.

| Part | Try it in | You need |
|---|---|---|
| [A. Split a payment](#a-split-a-payment) | About ten minutes, on a network inside your computer | Docker, Rust and Stellar CLI |
| [B. Sign in with a fingerprint](#b-sign-in-with-a-fingerprint) | About ten minutes, with a simulated phone | Node 24 |

Run the commands in a Unix shell (Git Bash works on Windows). The function names in the contract are in Spanish, and each one is explained where it is used.

```sh
git clone https://github.com/jfacundoayala/umbral.git
cd umbral
```

## A. Split a payment

The [main contract](../contrato/contracts/umbral) receives one payment and credits the artist, the venue and the platform in the same transaction. Change the names and it is a teacher, a school and a platform, or a band, a bar and a ticket office.

### Build it and start a local network

Tried with [Stellar CLI](https://developers.stellar.org/docs/tools/cli/install-cli) 30.0.1. Rust installs the version in [`rust-toolchain.toml`](../contrato/rust-toolchain.toml) on its own.

```sh
cd contrato
stellar contract build --locked
docker run --rm -d -p 8000:8000 --name split-local stellar/quickstart:latest --local
```

The network takes about a minute to start. This waits until it can also fund accounts.

```sh
until curl -s http://localhost:8000/friendbot | grep -q invalid_field; do sleep 2; done
```

### Deploy it

Five accounts take part. The admin sets the rules, the treasury receives the platform's share, and then come the venue, the artist and a visitor.

```sh
for who in admin treasury venue artist visitor; do
  stellar keys generate split-$who --network local --fund --overwrite
done

XLM=$(stellar contract asset deploy --asset native --source split-admin --network local)
SPLIT=$(stellar contract deploy --wasm target/wasm32v1-none/release/umbral.wasm \
  --source split-admin --network local -- \
  --admin split-admin --tesoro split-treasury --parte_autor_bps 6500 --plazo_aviso 3600)

# A shortcut for the rest of the guide: who signs, and what they do.
call() { who=$1; shift; stellar contract invoke --id $SPLIT --source split-$who --network local --send=yes -- "$@"; }
```

`parte_autor_bps` is the artist's share outside an exhibition, in hundredths of a percent, so 6500 is 65%. `plazo_aviso` is how many seconds a sensitive change waits in public before it applies. The minimum is one hour, and only Stellar's testnet accepts 0.

### Agree on a split

Amounts have 7 decimals, so 50000000 is 5 XLM.

```sh
# The admin accepts a currency. 10 to exhibit (huella), 5 to leave a stamp (comentario).
call admin fijar_precios --moneda $XLM --precios '{"huella":"100000000","comentario":"50000000"}'

# The venue opens its room.
ROOM=$(call venue abrir_sala --museo split-venue --semilla $(openssl rand -hex 32) | tr -d '"')

# The admin loads an exhibition of one week, with 35% for the venue. The ceiling is 40%.
FROM=$(( $(date +%s) - 60 )); TO=$(( FROM + 604800 ))
call admin abrir_muestra --sala $ROOM --desde $FROM --hasta $TO --parte_sala_bps 3500

# The venue approves the artist, and the artist accepts that exact split with their signature.
call venue aprobar_artista --sala $ROOM --artista split-artist
call artist aceptar_muestra --artista split-artist --sala $ROOM --numero 1 --desde $FROM --hasta $TO --parte_sala_bps 3500
```

Without the artist's signature the venue's share does not apply.

### Pay once and see it split

```sh
# The artist exhibits a work, free here because they accepted the exhibition. The digest is the SHA-256 of its content, which stays off the network. Here it is random.
WORK=$(openssl rand -hex 32)
call artist dejar_huella --autor split-artist --digest $WORK --admite_respuestas true \
  --moneda $XLM --precio_max 100000000 --sala "\"$ROOM\""
ID=$(call artist id_de --autor split-artist --digest $WORK | tr -d '"')

# The visitor pays 5 XLM, once, with one signature.
call visitor comentar --autor split-visitor --digest $(openssl rand -hex 32) --padre $ID \
  --admite_respuestas false --moneda $XLM --precio_max 50000000

call artist saldo --autor split-artist --moneda $XLM   # "17500000", 35%
call venue saldo --autor split-venue --moneda $XLM     # "17500000", 35%

# Each one withdraws whenever they want. Nobody else can move that balance.
call artist cobrar --autor split-artist --moneda $XLM
```

The remaining 30% went straight to the treasury in the same payment. This shows it, on top of the test balance the account started with.

```sh
stellar contract invoke --id $XLM --source split-admin --network local -- balance --id split-treasury
```

`ROOM` carries inner quotes in `dejar_huella` because that argument is optional.

When you finish, `docker stop split-local` turns the network off and `stellar keys rm split-admin` (and the other four) removes the test accounts.

### Take it to testnet with USDC

Use `--network testnet` in every command and the contract of the currency in `--moneda`. For Circle's test USDC, skip the `asset deploy` line and set `XLM=CBIELTK6YBZJU5UP2WWQEUCYKLPU6AUNZ2BQ4WWFEIE3USCIHMXQDAMA`. The visitor, the treasury and everyone who withdraws to a wallet account have to accept USDC first, with a trustline, and the visitor needs a balance from [Circle's faucet](https://faucet.circle.com).

### Keep these three rules if you change the code

1. **The split is fixed when the work is exhibited.** Changing the general setting later does not touch it.
2. **The remainder of each division has one fixed owner**, so what comes in always equals what is credited. The [tests](../contrato/contracts/umbral/src/test.rs) check it, and `cargo test --locked` runs them.
3. **Changes of code, split, treasury or admin are proposed in public first** and applied later.

## B. Sign in with a fingerprint

The person's account is a contract, the [OpenZeppelin smart account](https://github.com/OpenZeppelin/stellar-contracts), and [Smart Account Kit](https://github.com/stellar/smart-account-kit) creates it from the browser. The key never leaves the phone.

```
phone    creates the key and signs the action
server   checks what was signed, simulates it, pays the fee and sends it
Stellar  checks the fingerprint's signature inside the account's contract
```

### See the whole visit first

Nothing is sent and no phone is needed. Chromium brings a virtual fingerprint reader, and the network's answers are simulated.

```sh
cd app
npm ci
npx playwright install chromium webkit
npx playwright test -c playwright.celular.config.ts
```

Port 4181 has to be free. To watch one visit on screen, add `--headed --project=android -g "from the door to the stamp"`.

### The browser

This is the core of [`passkey.ts`](../app/src/passkey.ts), which also covers a dropped connection and a return from another phone.

```sh
npm install smart-account-kit@0.11.1 @stellar/stellar-sdk
```

```ts
import type { Operation } from "@stellar/stellar-sdk";
import { IndexedDBStorage, SmartAccountKit } from "smart-account-kit";

const SERVER = "https://<your project>.supabase.co/functions/v1/relayer-passkeys";
const kit = new SmartAccountKit({
  rpcUrl: "https://soroban-testnet.stellar.org",
  networkPassphrase: "Test SDF Network ; September 2015",
  accountWasmHash: "c514d35ea67eaea9bfc1fb3327854c0c06111bc1ddebd4fe217c504c1004b9e1", // OpenZeppelin v0.8.0
  webauthnVerifierAddress: "CC7EKIHQP3TN4CARQDND6CEOY2UXLWWC2X5GHTD5NLAT7BG5GPZIOM3F",
  relayerUrl: SERVER,
  indexerUrl: SERVER, // it remembers which transaction created each account
  rpName: "Your venue",
  storage: new IndexedDBStorage(),
});

// First time. The phone asks for the fingerprint, and the account exists a few seconds later.
const created = await kit.createWallet("Your venue", "My account", {
  autoSubmit: true,
  authenticatorSelection: { residentKey: "required" }, // so the person can come back later
});
if (!created.submitResult?.success) throw created.submitResult?.error;
const account = created.contractId;

// Every later visit. The phone offers the account it already has.
await kit.connectWallet({ prompt: true });

// Every action. `tx` is what a contract client returns, already simulated.
const signed = await kit.sign(tx);
const op = signed.built!.operations[0] as Operation.InvokeHostFunction;
const answer = await kit.relayer!.send(op.func.toXDR("base64"), (op.auth ?? []).map((a) => a.toXDR("base64")));
```

Create the contract client without a `publicKey` for these accounts, because a contract account cannot be the source of a transaction.

### The server

A fee-bump is not enough, because a contract account cannot sign a transaction. The server puts the signed authorization inside a transaction of its own. Copy [`relayer-passkeys`](../supabase/functions/relayer-passkeys) and [`_shared`](../supabase/functions/_shared), and run [`esquema.sql`](../supabase/esquema.sql) on an empty Supabase project. It creates the tables and the functions the server calls to count and limit. If your project has no `rls_auto_enable` function, delete the one line that names it, as its comment says.

| Change | Where | To |
|---|---|---|
| The actions you pay for | `REGLAS.acciones` in `index.ts` | Your contracts and their functions. The first argument of each one has to be the person who signs |
| The currencies | `UMBRAL_USDC` | The currency contract an action may move |
| Your web address | `UMBRAL_ORIGENES` | `https://yourvenue.org`, or several separated by commas |
| The limits | `reglas.ts` | What a day at your venue costs. See [What a visit costs](costs.md) |

Publish it with the session check off, because the kit sends no session.

```sh
supabase functions deploy relayer-passkeys --no-verify-jwt
```

What protects your money is the signature, the closed list and the limits. On testnet the function creates and funds its own paying account. To send through OpenZeppelin Relayer, follow [`relayer/`](../relayer/README.md).

## What we learned

1. **Pin the exact code of the account** and refuse any other. The kit and the contract have to be the same version.
2. **Keep a closed list of what you pay for.** Check that nothing else is hidden inside the authorization, and simulate before paying. Ours is in [`reglas.ts`](../supabase/functions/relayer-passkeys/reglas.ts).
3. **Limit by account, by connection and by day.** A whole venue shares one Wi-Fi, so the limit per connection has to be generous and the daily one firm.
4. **A lost answer is not a failure.** If the connection drops after sending, say that it is not confirmed and look it up. Never invite the person to pay again.
5. **Have a second way to send.** We turned our relayer off in the middle of a visit and [the visit went on to the end](transactions.md#the-visit-goes-on-with-the-relayer-off-23-dec-2026).
6. **The browsers inside WhatsApp and Instagram cannot create the account.** Tell people to open the link in Chrome or Safari.
7. **Extend your contracts yourself** right after uploading the code and every two months. See [Keeping the contracts alive](costs.md#keeping-the-contracts-alive).

**For a demo people can try alone,** two helpers do the rest, both only on testnet and with daily limits. [`dolares-prueba`](../supabase/functions/dolares-prueba) loads test USDC in one tap, and [`puerta-demo`](../supabase/functions/puerta-demo) registers the arrival when there is nobody at the door. The second one signs for a room, so it needs that room and its key in `UMBRAL_SALA_DEMO` and `UMBRAL_LLAVE_SALA_DEMO`, saved as secrets of the server. Publish both with `--no-verify-jwt` too, once the relayer has paid for its first action, because the fund comes out of the same key. Open the address of `dolares-prueba` in a browser to see which account to fill with test USDC at [Circle's faucet](https://faucet.circle.com). With your own contract, set `UMBRAL_CONTRATO` as well.
