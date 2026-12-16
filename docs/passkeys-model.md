# Passkey accounts: which model to use (Instaward week 1)

**Status:** model chosen on 16 Dec 2026: **option A, OpenZeppelin Smart Account**, the one the approved [Instaward plan](instaward-sow.md) names. Creating an account was measured by simulation, with nothing sent to the network (see [below](#what-creating-an-account-costs)). The version that works comes in week 2.

## The problem, in plain words

Today, to leave a mark, the visitor needs a Stellar wallet (Freighter, and so on). At a museum door almost nobody has one. With a **passkey** the person creates their account and signs with the same thing they use to unlock the phone: the finger, the face or the PIN. The key stays inside the phone and they never see it or write it down.

## How a passkey account works on Stellar

1. **The account is a contract.** Instead of an ordinary account (a G… address), the person's account is a small contract (a C… address) that knows how to check its passkey signature. Stellar can check that kind of signature (the secp256r1 curve, the one passkeys use) since Protocol 21. [Source: Stellar, Smart wallets]
2. **A contract cannot pay its own fee.** A contract account cannot sign the whole transaction. That is why a "sponsored transaction" (fee bump), which is what UMBRAL uses today, **is not enough**: a **relayer** is needed. [Source: Stellar, Choose a fee sponsorship approach]
3. **What the relayer does:** the person signs only the *authorization* of their action (for example, "I leave this mark and pay 5 USDC"). The relayer builds the transaction with its own account, pays the fee and sends it. The person is still the only one who can authorize moving their money. [Same source]

## Options compared

| Option | What it is | In favor | Against | Does it work? |
|---|---|---|---|---|
| **A. OpenZeppelin Smart Account + Smart Account Kit** | OpenZeppelin's account contract (`stellar-accounts`) and the TypeScript kit that Stellar maintains (`stellar/smart-account-kit`). | It is what the Stellar documentation recommends for rules and limits. The OpenZeppelin contracts have an audit (release candidate v0.7.0). It allows "context rules" and "policies": for example, that the passkey can only authorize actions on the UMBRAL contracts or with a spending limit. It is what we promised in the approved plan. | The kit says it **has no independent audit**, and the contracts published by the kit use revisions later than the audited one. v0.8.0 changed what the passkey signs: the kit and the contract have to be the same version. | **Yes. Recommended.** |
| **B. Passkey Kit** (`stellar/passkey-kit`) | A kit with its own wallet contract, simpler (a map of signatures). | Simpler to understand. | Its repository says the contract and the kits **have no independent audit**. Without the rules and policies of option A. | Possible, but worse than A. |
| **C. Circle (Wallets / Modular Wallets)** | Wallets from Circle, the USDC company. | A good passkey experience on other networks. | On the official table of supported networks (checked on 15 Dec 2026) **Stellar does not appear**. | **It does not work today.** |
| **D. An ordinary account (G…) created by UMBRAL, with the key stored in the browser** | Keep today's fee bump. | The server does not have to change. | It is not a passkey: the secret key would stay in the browser and is easy to lose or steal. It does not meet what was promised. | Only as an emergency plan. |
| **E. Embedded Wallets of the Stellar Disbursement Platform** | Passkey wallets created by Stellar's mass-payment platform. | Official. | It is designed to receive mass payments, not for an app of our own. | Not for UMBRAL. |

**Launchtube**, the relayer the old passkey examples used, is **retired**; the Stellar documentation says to use **OpenZeppelin Relayer**.

## Recommendation

**Option A: OpenZeppelin Smart Account, with the Smart Account Kit on the web, and OpenZeppelin Relayer (Channels) behind a UMBRAL function of our own.**

- Use the **same version** of the account contract and of the kit (the v0.8.0 the kit indicates for new accounts), and write the exact hash in the report.
- Give each account a **rule** that only lets the passkey be used on the UMBRAL contracts (and on the USDC payment the mark makes). That way, even if someone tricks the person into signing something else, the account does not authorize it. This is tested in week 2.
- Do not keep more money than the visit needs in these accounts while the kit has no audit (the kit itself asks for this).

### Who pays the fees? Two paths

The team decided that **UMBRAL pays them**. With OpenZeppelin Relayer there are two ways:

1. **OpenZeppelin's managed service** (`channels.openzeppelin.com`, with an address for testnet and for mainnet). According to its documentation it is free, with a "fair use" limit per key that renews every 24 hours. In this case OpenZeppelin covers the fee, not UMBRAL, and if the limit is passed it stops sending until the next day.
2. **Our own relayer** (the Channels plugin installed by UMBRAL). There a UMBRAL funds account pays, and a maximum fee per transaction (`MAX_FEE`) and a limit per key and per period (`FEE_LIMIT`, `FEE_RESET_PERIOD_SECONDS`) can be set.

**Proposal:** on testnet, use the managed service (it spends nothing and it is enough for the closed test). For mainnet, decide it with real numbers. In both cases, **the relayer key lives only on the server** (a Supabase function), never on the web.

## The relayer UMBRAL pays: how not to lose money

The relayer must not trust the web. Before sending anything, a UMBRAL function (`supabase/functions/relayer-passkeys`) checks the request. The prototype of those rules is already written and tested on this branch: `supabase/functions/relayer-passkeys/reglas.ts`, with 13 tests in `app/src/pruebas/relayer-passkeys.test.ts`.

| Risk (what someone would try) | Brake |
|---|---|
| Use the relayer to pay for actions that are not part of the visit (moving tokens, other contracts) | **Closed list**: only `comentar` and `comentar_con_monto` of the UMBRAL contract, `recibir` of the stamp contract and the creation of accounts with the approved code. Everything else is rejected. |
| Make the relayer account "authorize" something (authorization of the account that sends) | Any authorization that is not from an address (the person's account) is rejected. |
| That the signature hides something else inside (a payment somewhere else) | What is authorized has to be exactly the action sent, and inside only `transfer` of the accepted currencies (USDC) is accepted. |
| That someone who is not the author pays | The signer has to be the author of the mark, or whoever receives the stamp. |
| Create thousands of accounts (each one costs a fee and space on the network) | It is the cheapest abuse, because creating an account costs the attacker nothing. A limit of accounts per connection (IP) and per day, and the proposal to **create the account only with a door code** (a new QR the museum shows and that changes often; it does not exist today: the QR in `codigo-encuentro.ts` is the visitor's) or with an invitation. |
| Leave many marks to spend our fees | Each mark costs the attacker **5 USDC or more**, much more than the fee UMBRAL pays. There are still limits per account and per connection. |
| Send actions the network is going to reject (the fee is charged anyway) | Simulate before sending (Channels simulates in `func + auth` mode); repeat the resource checks that `patrocinar` already has (`revisarRecursos`) if `xdr` mode is used. |
| Replay an old signature | The network does not let the same authorization be used twice (each one has its unique number, `nonce`). |
| That the relayer key leaks | Only in the server secrets; it can be changed without touching the web. With the managed service, a leaked key spends the fair-use quota, not money. |
| An error or an attack that keeps spending | A **general brake** (`pausado`) that cuts everything without deploying, a **maximum spend per day** in XLM and a warning when the funds account drops below a minimum. A small balance in the funds account, topped up from an account that is not online (as `docs/mainnet.md` already says). |
| That a cap blocks a large mark (100 USDC or more) | **No cap looks at the amount.** The caps are on the network fee, the number of requests and the day's spend. The tests cover it (marks of 5, 100 and 1,000,000 USDC pass). |

### What creating an account costs

Simulated on testnet on 16 Dec 2026 with Smart Account Kit 0.11.1 and the OpenZeppelin account v0.8.0 (code `c514d35e…b9e1`, WebAuthn verifier `CC7EKIHQ…OM3F`). Nothing was sent.

| What | Result |
|---|---|
| Network resource fee | **0.0467 XLM** per account |
| Accounts 100 XLM pays for | about 2,100 |
| What the visitor does | One step: their fingerprint or their face |
| What the visitor needs beforehand | Nothing: no wallet and no XLM |

The kit creates each account directly from its code, with no factory in between, so the relayer's rules approve the code's hash. To repeat it: [`app/scripts/measure-passkey-account.mjs`](../app/scripts/measure-passkey-account.mjs). The cost of receiving the stamp and leaving a mark from one of these accounts is measured in week 2, with real accounts.

### Measuring the fee with large amounts

To see whether a large mark costs more in fees, `apoyar` was simulated (read only, nothing sent) on the published testnet contract with 5, 100 and 10,000 USDC. **The resource fee came out exactly the same in all three cases: 81,085,373 stroops.** It confirms what was expected: the fee depends on the network's work, not on how much money moves.

Note: that number (about 8.1 XLM) is the maximum the simulation asks for with the USDC issuer account as the payer, and it is much higher than what the real marks paid (0.30 to 0.38 XLM according to `docs/contract.md`). **We could not confirm why**; it may be the refundable part of the data rent or something particular to the issuer account. It has to be measured in week 2 with a passkey account, with `comentar_con_monto` on the new contracts, before setting the maximum fee. The script used is in `/workspace/umbral-semana1/medir-comision.mjs` (outside the repo).

## What has to change in UMBRAL to accept C… accounts

Today several parts only accept G… accounts:

- **Database:** `supabase/esquema.sql` lines 39, 40 and 82 (`autor`, `artista` and `cuenta` require `^G…`).
- **Favorites:** `supabase/functions/favoritos/index.ts` line 41 and the message signature in `acciones.ts` (a contract account does not sign messages like a G…; another way has to be thought of).
- **Web:** `app/src/base.ts` (lines 77, 89, 98), `app/src/comun.ts` (line 91) and `app/src/codigo-encuentro.ts` (line 3) filter by `^G…`.
- **Current relayer:** `supabase/functions/patrocinar/revisar.ts` requires the sender to be a G…; passkey accounts go through the new path.
- **Wallet on the web:** add the passkey as another way to sign next to Stellar Wallets Kit (`billetera.ts`), without touching the flow of people who already use a wallet.
- **Contracts:** `comentar`, `comentar_con_monto` `emitir` and `recibir` receive `Address`, which accepts C… accounts with no changes.

## Open questions for the team

1. **Does the visitor sign the door stamp?** Settled: yes. From contrato-10 on, the museum registers the arrival with its signature (`registrar_llegada`) and the visitor receives the stamp with theirs (`recibir`). `emitir`, signed by the museum, stays for whoever prefers it.
2. **Where does the visitor get USDC?** A passkey account starts empty. On testnet test USDC can be loaded; for mainnet a way to buy is needed (or the museum's fund pays the first 5).
3. **Managed service or our own relayer?** (see above).
4. **How is an account recovered if the phone is lost?** With option A a second signature can be added (another device or a backup key). Which one has to be decided.
5. **Account creation:** only with the museum's door code, or open with limits?

## What could NOT be verified

- The OpenZeppelin audit (v0.7.0) was not read in full; only its scope is known from what the kit says.
- The WebAuthn verifier the kit publishes for testnet was checked: it exists and answers. Its code was not compared with the audited version.
- That a contract account can hold USDC without a "trustline" is based on how the Stellar asset contract (SAC) works; confirm it in the official documentation before building.
- The real value of the fee (see the measurement above).
- WebAuthn was not tested on a phone: a prototype of real registration needs to create an account on testnet (a transaction), and that waits until it is authorized.

## Sources (checked on 15 Dec 2026)

- Stellar Developer Docs — Smart wallets: https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets
- Stellar Developer Docs — Choose a fee sponsorship approach: https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship
- OpenZeppelin — Smart Accounts (Stellar): https://docs.openzeppelin.com/stellar-contracts/accounts/smart-account
- OpenZeppelin — Authorization Flow: https://docs.openzeppelin.com/stellar-contracts/accounts/authorization-flow
- OpenZeppelin Relayer — Channels plugin: https://docs.openzeppelin.com/relayer/plugins/channels
- OpenZeppelin Relayer — Stellar Channels Guide (managed service): https://docs.openzeppelin.com/relayer/guides/stellar-channels-guide
- Smart Account Kit (Stellar): https://github.com/stellar/smart-account-kit
- Passkey Kit (Stellar): https://github.com/stellar/passkey-kit
- Circle — Supported blockchains: https://developers.circle.com/wallets/supported-blockchains
- Launchtube (archived): https://github.com/stellar/launchtube
