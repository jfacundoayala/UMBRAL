# Architecture of UMBRAL

## The pieces

| Piece | Where it is | What it does | Status |
|---|---|---|---|
| Main contract | `contrato/contracts/umbral/` | Charges, splits and records each stamp. Records each museum's rooms and who arrived at its events | Done, deployed on testnet |
| "I was there" seal contract | `contrato/contracts/sellos/` | Issues the seal of each in-person event, one per person. It is not sold and it is not transferred | Done, deployed on testnet. Between the two, 177 tests |
| App | `app/` | The real screens: home, Obras, Exposiciones, each work's page, exhibit, leave and continue stamps, support, Mi colección, withdraw and the event screen | Done, 340 tests and 56 browser walkthroughs, published |
| Database | `supabase/esquema.sql` | Stores texts, photos, audio and favorites. Only a code goes on the network | Done and tested |
| Server | `supabase/functions/` | `publicar` checks the payment on the network; `retirar` reflects a withdrawal made on the network; `patrocinar` pays the network fee of people who sign with a wallet (sponsored transaction); `relayer-passkeys` checks and sends the actions of accounts opened with a phone, and pays their fee; `dolares-prueba` gives test USDC and `puerta-demo` registers arrivals in the demo room, both on testnet only; `favoritos` checks the signature; `limpiar` deletes unpaid drafts and only the database itself can call it | Done and tested |
| Relayer | `relayer/` | OpenZeppelin Relayer with Stellar Channels. Sends the actions of phone accounts and pays the fee from a UMBRAL account | Done on testnet and connected to the public demo since 23 Dec 2026. If it is off, `relayer-passkeys` sends from its own accounts and the visit goes on |
| Documents | `README.md`, `docs/` | Presentation, specification, evidence, care | Up to date |

## Who uses each part

- **The museum or the gallery is the host.** It opens its room, builds the exhibition and holds the in-person, open event. At the event it registers who arrived and gives them the seal.
- **Artists and the public use the interface.** The artist exhibits their work and withdraws their share of each stamp: 35% in a museum exhibition and 65% outside one. The public looks for free, leaves their stamp, goes to the event and keeps their seals in Mi colección.
- **UMBRAL** enables each event in the seal contract, so nobody issues seals on their own.

## Folders

```
README.md          Project presentation.
contrato/          Contracts in Rust (Soroban) and their tests.
  contracts/umbral/  The main contract: stamps, splits, rooms, registrations and funds.
  contracts/sellos/  The "I was there" seal contract.
app/               App in React + Vite + TypeScript.
  src/config.ts      Network, contracts and currency. Nothing secret.
  src/billetera.ts   Sign-in with Stellar Wallets Kit.
  src/passkey.ts     Sign-in with a fingerprint or a face, and the account it opens.
  src/umbral.ts      Actions: leave, continue, support, withdraw, balance, register at the event and issue the seal.
  src/contrato/      Clients generated from the contracts. Not edited by hand.
supabase/          Database schema and server functions.
relayer/           OpenZeppelin Relayer with Stellar Channels, ready to run with Docker.
docs/              Specification, transactions, care for people, architecture and identity.
  project.md        The full project: what it is, how it works, architecture and roadmap.
.github/workflows/ Automated workflows:
  ci.yml                  Lint, tests and build of the app, and contract tests, on every change.
  verify-contract.yml  Compiles the published code and compares it byte for byte with the code on the network (SEP-58).
  build-image.yml  The fixed image the contracts are compiled with.
  watch-proposals.yml  Every 6 hours it reads what is proposed and installed on both contracts and warns if something was not announced.
```

## What happens when someone continues a stamp

1. The person signs in with their fingerprint or their face, which opens a Stellar account with no wallet and no XLM. Whoever already has a wallet picks it in the Stellar Wallets Kit window.
2. They write their stamp. The app builds a document (text, name, date and a random text) and calculates its code.
3. The app saves the document as an invisible draft. If the text has a blocked word, it stops here, before charging.
4. The app asks the contract to simulate the action, and shows how much it costs.
5. The person signs, with their fingerprint or with their wallet.
6. UMBRAL pays the network fee. An action signed with a fingerprint goes to `relayer-passkeys`, which checks it, builds the transaction and sends it. One signed with a wallet goes to `patrocinar`, which wraps it in a sponsored transaction. If the answer of `patrocinar` is lost, the app asks the network whether the action went out, and only if it did not does the person send it and pay the fee.
7. The contract charges 5 USDC and splits them in that same payment: in a museum exhibition, 35% for the artist, 35% for the museum and 30% for UMBRAL; outside an exhibition, 65% for the artist and 35% for UMBRAL. It records the stamp.
8. The app sends the receipt to the `publicar` function, which reads the stamp in the contract, confirms that the receipt belongs to it and that the content yields the same code, and only then publishes it.
9. The work's thread of stamps is drawn again with the new stamp.

## What happens at an in-person event

1. The museum opens its room in the main contract (`abrir_sala`).
2. UMBRAL enables that room's event in the seal contract (`habilitar`), with its name and the seal's theme.
3. At the event, whoever arrives shows the QR with their account on their phone.
4. The museum scans it from the event screen and signs that person's registration (`registrar_llegada`). Two phones can work the same door at once. Whoever opened their account with a phone then receives the seal with their own signature (`recibir`). For a wallet account, the museum signs the seal too (`emitir`).
5. The seal contract checks in the main contract that the room registered that person, and that they do not already have a seal for that event.
6. The seal appears in Mi colección and their name stays next to the works in the exhibition.

**The door and the gallery share their pieces.** The door screen (`app/src/Encuentro.tsx`) and the work page where a stamp is left (`app/src/Pantallas.tsx`) are built on the same interface components in `app/src/piezas.tsx`. Both ask the visitor to sign in with the same piece, and both run what the visitor signs with the same state, which shows what is happening, the error or the public receipt. They also share the loading piece, the form styles and the same account, opened with a fingerprint or with a wallet.

## What goes on the network and what goes in the database

| Where | What it stores | Who can change it |
|---|---|---|
| Contracts on Stellar | The payments, the split, each artist's and each museum's balance, the "I was there" seals and the code (hash) of each stamp | Only the contract's rules. Each one withdraws their balance with their signature; no function lets the admin move it |
| Database (Supabase) | Texts, photos, audio, drafts and favorites | Only the server functions. The browser reads, but it cannot publish without a payment, and it cannot change or delete |
| Browser | Nothing that has to be protected | Each person's key stays in their phone or in their wallet |

A stamp is shown only if its payment is on the network and its content yields the same code that was recorded. If the database went down, the payments, the balances and the seals stay on the network.

## How UMBRAL pays the network fee

The `patrocinar` function receives the action already signed by the person and decides whether to pay for it:

- It only accepts actions of the two UMBRAL contracts and from a short list: leave a stamp, comment, support, withdraw a balance, withdraw a stamp, register who arrived and hand out the seal. Admin actions are not included.
- It simulates before paying: if the network is going to reject it, it does not spend and it returns the reason to the person.
- It checks that the signature belongs to the account that claims to sign.
- It compares what the action declares it will use of the network with what the simulation returned: if data is missing or it brings inflated resources, it does not pay. That way it does not spend on actions built to fail.
- It has a fee cap per action (2 XLM on testnet), limits per minute (20 requests per IP address, 8 per account and 120 in total) and daily caps (60 actions per account, 3,000 in total and 150 XLM in fees), which set the most it can spend in a day.
- If the database that keeps those limits does not answer, it does not pay: the person can send the action on their own.
- The key of the account that pays lives only on the server. `GET /functions/v1/patrocinar` says which account it is and how much balance it has left.

Accounts opened with a phone go through `relayer-passkeys`, with its own list of actions and its own limits. They are in [Passkey accounts](passkeys-model.md#the-relayer-umbral-pays-how-not-to-lose-money).

## Stellar standards and tools

| Standard or tool | Where UMBRAL uses it |
|---|---|
| SEP-41 token interface and Stellar Asset Contract | Every payment, in USDC and XLM |
| SEP-50 non-fungible token | The "I was there" seal contract, with its standard `mint` event |
| SEP-48 contract interface, and SEP-46 and SEP-47 metadata | Both contracts publish how to call them. The seal contract also declares the standard it follows |
| SEP-58 reproducible builds | A public workflow compares the published code with the code on the network, byte for byte |
| Fee-bump transactions | UMBRAL pays the network fee of people who sign with a wallet |
| Multisig accounts | The 2-of-3 admin account ([multisig.md](multisig.md)) |
| Contract accounts with passkeys | Entering without a wallet, live on the [demo](https://umbralmuseo.vercel.app/demo) ([design](passkeys-model.md)) |
| SEP-10, SEP-45 and SEP-24 | Sign-in and withdrawal with an anchor, tested against Stellar's test anchor ([steps and receipts](anchor.md)) |

## Changes with notice

Sensitive changes (code, the artist's share, the UMBRAL account and the admin) are proposed on the network and applied only after the notice period: 7 days on mainnet. On testnet, since contrato-10, there is no wait, so changes can be tested right away. The `watch-proposals` workflow warns if a proposal appears that was not announced (on testnet with no wait, the warning arrives when the change could already have been applied: what protects there is the multisig).

## Design rules

- Screens know nothing about wallets or contracts: they only call the functions in `umbral.ts`.
- Any way of signing in works if it gives an account and a function to sign with.
- The contract client is generated from the compiled contract. If the contract changes, it is generated again.
- No secret lives in the app or in the repository.

## What we use from Stellar

| Component | What for |
|---|---|
| Soroban (soroban-sdk 30) | The two contracts |
| Stellar asset contract (USDC, XLM) | The payments |
| Smart Account Kit and OpenZeppelin Smart Account | Accounts opened with a fingerprint or a face |
| OpenZeppelin Relayer with Channels | Sends the actions of those accounts |
| Stellar Wallets Kit | Sign-in and signing with a wallet |
| Sponsored transactions (fee bump) | UMBRAL pays the network fee of wallet accounts |
| Verifiable code (SEP-58) | Check that the code on the network is the code in the repository |
| Stellar JavaScript SDK | Build, simulate and send each request |
| Stellar CLI | Compile, generate the clients and deploy |
| Stellar Expert | The public receipt of each action |
