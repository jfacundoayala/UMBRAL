# Architecture of UMBRAL

## The pieces

| Piece | Where it is | What it does | Status |
|---|---|---|---|
| Main contract | `contrato/contracts/umbral/` | Charges, splits and records each stamp. Records each museum's rooms and who arrived at its events | Done, deployed on testnet |
| "I was there" NFT contract | `contrato/contracts/sellos/` | Issues the seal of each in-person event, one per person. It is not sold and it is not transferred | Done, deployed on testnet. Between the two, 176 tests |
| App | `app/` | The real screens: home, Obras, Exposiciones, each work's page, exhibit, leave and continue stamps, support, Mi colección, withdraw and the event screen | Done, 298 tests and 40 browser walkthroughs, published |
| Database | `supabase/esquema.sql` | Stores texts, photos, audio and favorites. Only a code goes on the network | Done and tested |
| Server | `supabase/functions/` | `publicar` checks the payment on the network; `retirar` reflects a withdrawal made on the network; `patrocinar` pays the network fee with a UMBRAL account (sponsored transaction); `favoritos` checks the signature; `limpiar` deletes unpaid drafts and only the database itself can call it | Done and tested |
| Relayer | `relayer/` | OpenZeppelin Relayer with Stellar Channels. Sends the actions of phone accounts and pays the fee from a UMBRAL account | Done and tested on testnet |
| Documents | `README.md`, `docs/` | Presentation, specification, evidence, care | Up to date |

## Who uses each part

- **The museum, the Biennial or the gallery is the host.** It opens its room, builds the exhibition and holds the in-person, open event. At the event it registers who arrived and gives them the seal.
- **Artists and the public use the interface.** The artist exhibits their work and withdraws their share of each stamp: 35% in a museum exhibition and 65% outside one. The public looks for free, leaves their stamp, goes to the event and keeps their seals in Mi colección.
- **UMBRAL** enables each event in the NFT contract, so nobody issues seals on their own.

## Folders

```
README.md          Project presentation.
contrato/          Contracts in Rust (Soroban) and their tests.
  contracts/umbral/  The main contract: stamps, splits, rooms, registrations and funds.
  contracts/sellos/  The "I was there" NFT contract.
app/               App in React + Vite + TypeScript.
  src/config.ts      Network, contracts and currency. Nothing secret.
  src/billetera.ts   Sign-in with Stellar Wallets Kit.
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

1. The person signs in: they pick their wallet in the Stellar Wallets Kit window.
2. They write their stamp. The app builds a document (text, name, date and a random text) and calculates its code.
3. The app saves the document as an invisible draft. If the text has a blocked word, it stops here, before charging.
4. The app asks the contract to simulate the action, and shows how much it costs.
5. The person signs with their wallet.
6. The app sends the signed action to the `patrocinar` function, which wraps it in a sponsored transaction: a UMBRAL account pays the network fee. If the function does not answer, the person sends it anyway and pays the fee themselves.
7. The contract charges 5 USDC and splits them in that same payment: in a museum exhibition, 35% for the artist, 35% for the museum and 30% for UMBRAL; outside an exhibition, 65% for the artist and 35% for UMBRAL. It records the stamp.
8. The app sends the receipt to the `publicar` function, which reads the stamp in the contract, confirms that the receipt belongs to it and that the content yields the same code, and only then publishes it.
9. The work's thread of stamps is drawn again with the new stamp.

## What happens at an in-person event

1. The museum opens its room in the main contract (`abrir_sala`).
2. UMBRAL enables that room's event in the NFT contract (`habilitar`), with its name and the seal's theme.
3. At the event, whoever arrives shows the QR with their account on their phone.
4. The museum scans it from the event screen and signs two things: that person's registration (`registrar_llegada`) and their seal (`emitir`).
5. The NFT contract checks in the main contract that the room registered that person, and that they do not already have a seal for that event.
6. The seal appears in Mi colección and their name stays next to the works in the exhibition.

**The door and the gallery share their pieces.** The door screen (`app/src/Encuentro.tsx`) and the work page where a stamp is left (`app/src/Pantallas.tsx`) are built on the same interface components in `app/src/piezas.tsx`. Both ask the visitor to sign in with the same piece, and both run what the visitor signs with the same state, which shows what is happening, the error or the public receipt. They also share the loading piece, the form styles and the same account, opened with a fingerprint or with a wallet.

## What goes on the network and what goes in the database

| Where | What it stores | Who can change it |
|---|---|---|
| Contracts on Stellar | The payments, the split, each artist's and each museum's balance, the "I was there" seals and the code (hash) of each stamp | Only the contract's rules. Each one withdraws their balance with their signature; no function lets the admin move it |
| Database (Supabase) | Texts, photos, audio, drafts and favorites | Only the server functions. The browser reads, but it cannot publish without a payment, and it cannot change or delete |
| Browser | Nothing that has to be protected | Each person's key stays in their wallet |

A stamp is shown only if its payment is on the network and its content yields the same code that was recorded. If the database went down, the payments, the balances and the seals stay on the network.

## How UMBRAL pays the network fee

The `patrocinar` function receives the action already signed by the person and decides whether to pay for it:

- It only accepts actions of the two UMBRAL contracts and from a short list: leave a stamp, comment, support, withdraw a balance, withdraw a stamp, register who arrived and hand out the seal. Admin actions are not included.
- It simulates before paying: if the network is going to reject it, it does not spend and it returns the reason to the person.
- It checks that the signature belongs to the account that claims to sign.
- It compares what the action declares it will use of the network with what the simulation returned: if data is missing or it brings inflated resources, it does not pay. That way it does not spend on actions built to fail.
- It has a fee cap per action (2 XLM on testnet), limits per minute (20 requests per IP address, 8 per account and 120 in total) and daily caps (60 actions per account and 3,000 in total), which set the most it can spend in a day.
- If the database that keeps those limits does not answer, it does not pay: the person can send the action on their own.
- The key of the account that pays lives only on the server. `GET /functions/v1/patrocinar` says which account it is and how much balance it has left.

## Stellar standards and tools

| Standard or tool | Where UMBRAL uses it |
|---|---|
| SEP-41 token interface and Stellar Asset Contract | Every payment, in USDC and XLM |
| SEP-50 non-fungible token | The "I was there" seal contract, with its standard `mint` event |
| SEP-46, SEP-47 and SEP-48 contract metadata and interface | Both contracts declare what they are and how to call them |
| SEP-58 reproducible builds | A public workflow compares the published code with the code on the network, byte for byte |
| Fee-bump transactions | UMBRAL pays the network fee of people who sign with a wallet |
| Multisig accounts | The 2-of-3 admin account ([multisig.md](multisig.md)) |
| Contract accounts with passkeys | Entering without a wallet, part of the [Instaward plan](instaward-sow.md) ([design](passkeys-model.md)) |
| SEP-10, SEP-45 and SEP-24 | Sign-in and withdrawal with an anchor, part of the [Instaward plan](instaward-sow.md) |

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
| Stellar Wallets Kit | Sign-in and signing |
| Sponsored transactions (fee bump) | UMBRAL pays the network fee |
| Verifiable code (SEP-58) | Check that the code on the network is the code in the repository |
| Stellar JavaScript SDK | Build, simulate and send each request |
| Stellar CLI | Compile, generate the clients and deploy |
| Stellar Expert | The public receipt of each action |
