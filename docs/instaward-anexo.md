> Background brief. The scope of the first Instaward is in [instaward-sow.md](instaward-sow.md): testnet only. This brief describes the longer path, mainnet included.

# UMBRAL · Project brief · Annex to the Instaward SOW

| | |
|---|---|
| **Project** | UMBRAL: a living museum on Stellar where every visit pays the artist |
| **Request** | USD 5,000, paid in XLM |
| **Sprint** | 30 days from approval |
| **Outcome** | UMBRAL live on Stellar Mainnet, with the first pilot exhibitions in Resistencia, Chaco, where real visitors pay artists in real USDC |
| **For Stellar** | Up to 100 new mainnet accounts created with a passkey at the door of an exhibition, the first 30 real USDC payments split on-chain by a Soroban contract, an anchor cash-out flow tested, and open-source contracts any venue can reuse |
| **Team** | Facundo Ayala (co-founder: engineering, product and business) and Lucía Paz (co-founder: design), Resistencia, Chaco, Argentina |
| **Links** | [Live app](https://umbralmuseo.vercel.app) · [Repository (MIT)](https://github.com/jfacundoayala/umbral) · [Stellar Apex](https://stellarapex.org/projects/0d994f67-f13f-47eb-8e7d-9ab767ea9150) |

## 1. The problem

Museums and galleries in Argentina draw visitors, but the artist rarely sees a peso from the people who stand in front of the work. Visitors who are moved by a piece have no simple way to say so with money, and venues have no transparent way to share what a show generates. An award-winning sculptor from Resistencia told us first-hand that many prize-winning sculptors struggle to make a living from their work.

## 2. What UMBRAL does

A museum or gallery opens an **UMBRAL ABIERTO**: a short, in-person exhibition. Visitors enter free and receive a numbered "Estuve ahí" ("I was there") coin, a non-transferable token handed out by the venue at the door. In front of a work that moves them, they leave a **huella**: a few words and 5 USDC. A Soroban contract splits that payment in the same transaction: **35% to the venue, 35% to the artist, 30% to UMBRAL.** The artist never gets less than 30%, and the contract enforces it. Every payment is public on-chain, and anyone can check it on [Cuentas claras](https://umbralmuseo.vercel.app/cuentas).

### Why Stellar

Stellar is what makes the model possible, not an add-on:

- **The split is the payment.** One Soroban call takes the visitor's 5 USDC and credits the artist, the venue and UMBRAL in the same transaction. No one holds the money in between and no one settles accounts at the end of the month.
- **5 USDC micropayments are viable.** Fees are a few cents and UMBRAL covers them, so the artist's share arrives in full.
- **USDC is native**, issued by Circle on Stellar, and the anchor standards (SEP-10, SEP-45, SEP-24) give it a path to pesos, which we test in deliverable 3.
- **Visitors need no crypto knowledge:** Stellar natively verifies passkey signatures (secp256r1), so a visitor's account is a smart wallet unlocked with their fingerprint or face, and UMBRAL pays its fees.

**Stellar standards and tools UMBRAL builds on**

| Standard or tool | Where UMBRAL uses it | Status |
|---|---|---|
| SEP-41 token interface and Stellar Asset Contract | Every payment, in USDC and XLM | Live on testnet |
| SEP-50 non-fungible token | The "Estuve ahí" coin contract | Live; standard `mint` event in deliverable 1 |
| SEP-46 and SEP-48 contract metadata and interface | Both contracts | Live |
| SEP-58 reproducible builds | Public workflow that verifies the live wasm byte for byte | Live |
| Fee-bump transactions | UMBRAL pays the network fee for people who bring a wallet | Live |
| Contract events and state TTL | Over 20 events; the contract renews its own storage | Live |
| Classic multisig | 2-of-3 admin | Deliverable 1 |
| SEP-47 and SEP-55 | Declared standards and build attestation on each release | Deliverable 1 |
| Passkey smart accounts (OpenZeppelin Smart Account) and a relayer | Entry with fingerprint or face, no wallet and no XLM | Deliverable 2 |
| SEP-10, SEP-45 and SEP-24 | Cash-out to pesos through an anchor | Deliverable 3 (testnet) |
| SEP-1 `stellar.toml` | Organization and mainnet contracts, published on UMBRAL's domain | Deliverable 3 |

### What makes UMBRAL different

Blockchain art projects usually sell the work to collectors as NFTs. UMBRAL sells nothing: the work stays on the museum wall. What moves is the gratitude of the person standing in front of it, and the coin only proves they were there: it cannot be sold or transferred. The venue is a partner with its own share, so museums have a reason to bring UMBRAL to their visitors.

A donation QR code from a payment app sends the money to one account, and someone has to split it by hand later. With UMBRAL the split between artist, venue and platform happens inside the payment itself, no one holds the money in between, and the venue's accounts are public from the first huella.

### Architecture at a glance

| Layer | What it holds | Who can change it |
|---|---|---|
| Two Soroban contracts | Payments, the split, each artist's and venue's balance, the "Estuve ahí" coins and the hash of every huella | Only the contract's rules. Each party withdraws with its own signature; no admin function can move balances, and a code change must wait out the public notice period |
| Server functions (Supabase) | Publish a huella only if its payment is on-chain and its content matches the recorded hash; sponsor network fees with limits and a fee cap | UMBRAL, with every sensitive on-chain change announced in advance |
| Database (Supabase) | Texts, photos and audio | Only the server functions; the browser cannot publish, edit or delete |
| Web app (React, Stellar JS SDK) | Nothing sensitive: keys stay in the visitor's wallet or passkey | — |

Full details in [`docs/arquitectura.md`](arquitectura.md) and [`docs/contrato.md`](contrato.md).

## 3. What already works

- **Two Soroban contracts on testnet**, 7 example exhibitions, 29 demo coins minted, 128 contract tests, 174 web tests and 27 end-to-end browser tests. Contract code is verifiable (SEP-58) against public releases: the live version was [verified byte for byte in a public run](https://github.com/jfacundoayala/umbral/actions/runs/47659931068).
- **UMBRAL already pays the network fee.** Since 5 Dec 2026, visitor, artist and venue actions (leaving a huella, supporting a work, receiving the coin, collecting) are wrapped in a fee-bump transaction paid by an UMBRAL account. First sponsored huella: [6dd0d011…](https://stellar.expert/explorer/testnet/tx/6dd0d0117b582b9e314c047352f97c0f9ca0dfc927a43d023496538c196ef9ae), 0.20 XLM fee paid by UMBRAL, zero by the visitor.
- **The latest contract version went live after public notice.** [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) (the venue approves each artist) was [proposed publicly](https://stellar.expert/explorer/testnet/tx/12e1059db19e0dcb43d9d5e18f00dbd5b9b13af9c089444a641850b3baf38c17) on 5 Dec 2026 and [applied on testnet](https://stellar.expert/explorer/testnet/tx/3325c6b72c249b5384dd13be72294cf7b1c715e6dce9973e309781e7d0eba67c) on 6 Dec 2026, once the 24-hour testnet notice period had passed. The same day UMBRAL's share [moved to a treasury separate from the admin key](https://stellar.expert/explorer/testnet/tx/54d37531de22c56c77d111b99a0b724090f0276af7f6034da1ce556fb4184a7b), through the same propose-and-wait process. The next version, [contrato-8](https://github.com/jfacundoayala/umbral/releases/tag/contrato-8) (caps what a venue's fund pays per huella at the price in force when the venue funded it), was [proposed](https://stellar.expert/explorer/testnet/tx/d91e9340ebefb15355a8e246e5bef3990d5add166e23c32d9e55666f485be047) on 6 Dec 2026 with its code already [verified in a public run](https://github.com/jfacundoayala/umbral/actions/runs/47691627870), and can be applied from 7 Dec 2026, 19:39 UTC.
- **The mainnet script is written and rehearsed.** `contrato/mainnet.sh` deploys only the verified wasm, asks for confirmation before every paid step, and ran end to end on testnet with an earlier version of the main contract ([guide](mainnet.md)). Deliverable 3 re-runs it with the final wasm and adds the coin contract.
- **Warm introductions are in place.** A staff member of the Instituto de Cultura del Chaco introduced us to two museums in Resistencia.

## 4. What we will build in this sprint

Today UMBRAL is a working prototype on testnet. This sprint turns it into a real product: Stellar Mainnet, real USDC and the first pilot exhibitions with real visitors. The three deliverables were chosen with the next step in mind: each one removes an obstacle that today stands between UMBRAL and the Bienal de las Esculturas.

| Deliverable | What stands in the way today | What it makes possible |
|---|---|---|
| 1. Contracts safe for real money | One admin key, and no security review of the contracts | Museums and artists can trust UMBRAL with real payments, and we are ready to request the external audit that an event the size of the Bienal requires |
| 2. Enter without a wallet, from the phone | Visitors need a crypto wallet and XLM | Anyone with a phone can take part at the museum door, which is the only way to serve biennial-sized crowds |
| 3. Mainnet launch and first pilot exhibitions | No real users and no real money yet | Real numbers from real visitors: the evidence we take to the SCF Build Award and to Fundación Urunday, organizer of the Bienal |

| # | Deliverable | What it includes | How completion is verified | Hours | USD | Weeks |
|---|---|---|---|---|---|---|
| 1 | **Contracts safe for real money** | Admin moved to a 2-of-3 multisig held by the two founders and an independent third signer, on separate devices; artist share fixed per work from the moment it is exhibited; each venue signs the cap its own fund can pay per huella; the coin contract emits the standard SEP-50 `mint` event; 7-day public notice for any sensitive change on mainnet. Security package: internal review of both contracts against the Soroban security guides, automated scan, STRIDE threat model and every finding closed before deployment | GitHub release with verifiable build, tests passing in CI, testnet transactions showing the new configuration, report and threat model in `docs/auditorias/` with one commit per finding closed | 63 | 1,800 | 1–2 |
| 2 | **Enter without a wallet, from the phone** | The visitor signs in with their phone's fingerprint or face unlock (passkey). Their account is a passkey smart wallet (OpenZeppelin Smart Account) and they never buy XLM: UMBRAL submits and pays their transactions through a relayer, in addition to the fee-bump sponsorship already live for people who bring a wallet. Shared components and a smoother mobile flow for the door and the gallery floor | Recorded walkthrough on a phone, code in the repository, transactions from an account that never held XLM, live site | 63 | 1,800 | 2–3 |
| 3 | **Mainnet launch and first pilot exhibitions** | Both verified contracts deployed on Stellar Mainnet with the multisig admin, separate treasury and Circle USDC; web app and server functions switched to mainnet; alerts live; pilot limits. Cash-out to pesos tested with an anchor (SEP-24, testnet). First UMBRAL ABIERTO pilot exhibitions in Resistencia with real visitors, opened by UMBRAL, and a public results report | Mainnet contract IDs on Stellar Expert, wasm hash matching the GitHub release, first real-USDC huella with its 35/35/30 split, Cuentas claras reading mainnet, anchor flow in `docs/`, coins and huellas with their public transactions, report and short video | 49 | 1,400 | 3–4 |
| | **Total** | | | **175** | **5,000** | |

The pilot and the report in deliverable 3 use what the rest of the sprint builds and carry no separate hours.

### Work breakdown, task by task

**Deliverable 1 · Contracts safe for real money · 63 h · USD 1,800**

*1A · Contracts ready for real money · 42 h*

| Task | Hours |
|---|---|
| Fixed artist share per work: store the share in each work's record when it is exhibited, so a later change to the global setting never alters a work already on show; update the split in `dejar_huella` and the voluntary contributions | 12 |
| 2-of-3 multisig admin: set up a Stellar account with three signers and a threshold of 2, hand the admin role over with `proponer_admin` / `aplicar_admin`, and rehearse a full sensitive change signed by two of the three on testnet | 7 |
| Notice period on mainnet: 7 days between proposing and applying any code, price, share or admin change, and every pending proposal shown on Cuentas claras with its date, so artists and venues see it before it applies. A venue signs the cap of its own fund when it deposits, so the fund never pays more per huella than the venue agreed | 6 |
| Tests: unit tests for every new rule, property tests on the split (the three parts always add up to the payment, the artist never gets less than 30%), all running in CI | 7 |
| Stellar standards in the coin contract: emit the SEP-50 `mint` event when a coin is handed out and declare the standard in the contract metadata (SEP-47, `sep=50`), so wallets and explorers index every coin | 4 |
| Verifiable release: build in the pinned image, publish the GitHub release with SEP-58 build data, SEP-46/SEP-47 metadata and a SEP-55 build attestation, propose and apply the upgrade on testnet, verify it byte for byte in the public workflow | 6 |

*1B · Security package · 21 h*

| Task | Hours |
|---|---|
| Line-by-line review of both contracts against the Soroban security guides: authorization, arithmetic, storage and TTL, upgrades and admin changes | 8 |
| Automated static analysis of the contracts and triage of every warning | 4 |
| STRIDE threat model with a data-flow diagram and trust boundaries (both required by the Audit Bank readiness checklist), covering the contracts, the server functions, the fee sponsor account and the web app | 5 |
| Fix every finding, with one commit and one regression test per fix | 4 |

**Deliverable 2 · Enter without a wallet, from the phone · 63 h · USD 1,800**

*2A · Enter with a passkey, no wallet install · 42 h*

| Task | Hours |
|---|---|
| Account model: a [passkey smart account](https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets) built on OpenZeppelin Smart Account, with its transactions submitted through a relayer (OpenZeppelin Relayer, Stellar Channels), because [a fee-bump alone cannot cover a contract account](https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship). Prototype it and measure cost per visitor and number of steps, with a classic account with sponsored reserves as the fallback | 6 |
| Passkey sign-up and sign-in in the web app (WebAuthn): fingerprint or face unlock on the phone, no seed phrase to write down | 12 |
| Relayer route in a server function: the visitor's passkey signs only the authorization, and UMBRAL creates the account, submits and pays. Same protections as the fee sponsorship already live: limits per IP and per account, and a ceiling on what UMBRAL spends per day | 10 |
| Signing the two key actions with the passkey: receiving the coin at the door and leaving a huella in front of a work | 8 |
| People who already have a wallet keep using it; account recovery if a phone is lost; end-to-end tests on Android and iPhone | 6 |

*2B · Mobile experience and design system · 21 h*

| Task | Hours |
|---|---|
| Shared components for the web app (buttons, cards, forms, headings), so every screen looks and behaves the same | 8 |
| The door, on the phone: the venue scans the QR code on the visitor's phone and hands over the coin in as few steps as possible | 7 |
| The gallery floor: from the QR next to a work to the huella in a few taps, with an accessibility pass (WCAG AA) on the whole flow | 6 |

**Deliverable 3 · Mainnet launch and first pilot exhibitions · 49 h · USD 1,400**

*3A · Mainnet launch, capped pilot · 35 h*

| Task | Hours |
|---|---|
| Re-simulate mainnet costs with the final wasm and deploy both contracts: the main one with `contrato/mainnet.sh` (multisig admin, separate treasury and Circle USDC), and the coin contract with the same confirm-every-step script, extended to deploy it and link it to the main one | 6 |
| Switch the web app to mainnet: RPC provider, network passphrase, USDC and XLM contracts, explorer links, and remove testnet-only components | 6 |
| Switch the server functions that publish works, pay out balances and sponsor fees to mainnet; fund the sponsor account and monitor its balance | 7 |
| Pilot limits: only exhibitions opened by UMBRAL, 5 USDC per huella, balances paid out at the close of each exhibition | 5 |
| Alerts on mainnet: the automated monitor for unannounced proposals, plus a daily check of the sponsor account | 4 |
| First real-USDC huella end to end with small amounts, and Cuentas claras reading mainnet | 5 |
| Publish a SEP-1 `stellar.toml` on UMBRAL's domain with the organization and its mainnet contracts | 2 |

*3B · Cash-out to pesos, tested with an anchor · 14 h*

| Task | Hours |
|---|---|
| Connect to a testnet anchor: sign in with SEP-10 for wallet accounts and SEP-45 for passkey contract accounts, then SEP-24 (interactive withdrawal) | 9 |
| A "cash out" option on the screen where artists and venues collect, showing each step of the withdrawal | 3 |
| Document the flow, its costs and what is needed to run it with a real anchor in Argentina | 2 |

*3C · Pilot and report*

For each pilot exhibition we set the dates, the works and the artists who agree to exhibit, open its UMBRAL ABIERTO in the app, hand out coins at the door and track every huella on-chain. When each exhibition closes, we pay out the balances and publish the numbers: visitors, coins, huellas, USDC moved and how it was split, each figure with its public transaction. The two museums we were introduced to in Resistencia are the likely first hosts, and those conversations are under way.

## 5. How we will build it

- **Contracts:** Rust and soroban-sdk, built in a pinned image and verified byte for byte (SEP-58) in a public GitHub workflow. Sensitive changes go through propose-then-apply with a public notice period, monitored by an automated alert.
- **Payments:** USDC through its Stellar Asset Contract. The split happens inside the contract in the same transaction, so no one holds the visitor's money.
- **Accounts and fees:** passkey smart accounts (OpenZeppelin Smart Account) whose transactions UMBRAL submits and pays through a relayer, so a visitor never buys XLM. For people who bring their own wallet, network fees are already paid by UMBRAL through fee-bump transactions, with per-IP, per-account and global rate limits, a fee cap and a daily ceiling. The server only sponsors actions whose declared resources match its own simulation.
- **App:** React and the Stellar JS SDK, Stellar Wallets Kit for people who already have a wallet, Supabase for texts and images (only hashes and payments go on-chain), deployed on Vercel.
- **Launch:** `contrato/mainnet.sh`, rehearsed on testnet, confirming every paid step before it is sent.

## 6. Timeline

| Week | Work | Evidence left behind |
|---|---|---|
| 1 | Multisig admin and fixed share per work. Security review starts. Dates and hosts for the pilot exhibitions | Release, CI run, testnet transactions, pilot dates |
| 2 | Passkey entry through the relayer. Threat model, scan and fixes | Walkthrough video, code, report, commits |
| 3 | Mainnet deployment and first real-USDC huella. Mobile experience. Anchor test | Mainnet contract IDs and transactions, components, anchor flow |
| 4 | UMBRAL ABIERTO pilot exhibitions, measurement and report | Coins and huellas on mainnet, Cuentas claras, report and video |

## 7. Success criteria at the end of the sprint

The Chapter Lead and SDF can check each one with a link:

1. Both contracts live on Stellar Mainnet, with a wasm hash matching the public GitHub release.
2. Admin held by a 2-of-3 multisig, visible on the account in Stellar Expert.
3. A visitor enters with a passkey and leaves a huella from an account that never held XLM.
4. At least one real-USDC huella split 35/35/30 in a single mainnet transaction.
5. Security report and STRIDE threat model published, every finding closed.
6. **Pilot targets:** 2 pilot exhibitions, 10 artists who agree to exhibit, 100 coins handed out to real people, 30 huellas paid in USDC.
7. Public results report with the pilot's real numbers.

## 8. Budget

**The USD 5,000 pays only for our working hours: 175 hours, about USD 28.6/hour, for the project's contract and technical work.** Facundo: 140 hours (contracts, server functions and mainnet launch). Lucía: 35 hours (coin artwork, interface and the mobile experience of deliverable 2). Every hour is tied to a deliverable in section 4 that a reviewer can check.

The budget buys nothing physical and no services: no printing, events, travel, marketing, audits, legal fees or general operations. This follows the [SCF Budget & Deliverable Guidelines](https://stellar.gitbook.io/scf-handbook/scf-awards/build-award/budget-and-deliverable-guidelines), which fund development, frontend and UX, testing and mainnet deployment.

Everything else stays outside this request: the external audit will be requested from the [Soroban Audit Bank](https://stellar.org/grants-and-funding/soroban-audit-bank) with the security package from deliverable 1, each museum runs its own exhibition, and mainnet network fees are paid by the team and, from the pilot onward, out of UMBRAL's 30% of every huella.

**Payment:** per the [Instawards Official Rules](https://stellar.gitbook.io/scf-handbook/scf-awards/instawards/official-rules), in XLM at the settlement price on the payment date, after KYC, following the plan agreed with the Chapter Lead and SDF. Progress is reviewed at sprint check-ins against section 7.

## 9. Risks and how we handle them

| Risk | How we handle it |
|---|---|
| A bug in the contracts while they hold real money | Multisig admin, internal review, automated scan and threat model before deployment (deliverable 1). The pilot is capped: only exhibitions opened by UMBRAL, 5 USDC per huella and balances paid out at the close of each exhibition, so the contracts hold small amounts. External audit before the limits are lifted |
| The admin key is stolen or misused | 2-of-3 multisig on separate devices, 7-day public notice for every sensitive change and an automated alert on any unannounced proposal. No admin function can move the balances of artists or venues |
| Visitors have no USDC or no wallet | Passkey accounts with sponsored fees and reserves (deliverable 2), so entering takes just a fingerprint. For the pilot, each venue can deposit a fund in the contract that pays for the huellas of the people it invites, a function that already exists |
| Someone drains the account that pays the fees | Only a short list of UMBRAL actions is sponsored, each one simulated first and checked against its declared resources, with a fee cap, limits per IP, per account and in total, and a daily ceiling. A daily balance check alerts us before it runs low, and visitors with their own wallet can still pay the fee themselves |
| A museum delays its dates | UMBRAL opens the pilot exhibitions itself, so they are not tied to one venue: the two museums reached through the Instituto de Cultura del Chaco are the likely first hosts, and a gallery or art space in Resistencia can host one too. All the technical work is independent of the venues |
| Passkeys take longer than planned | The first task of deliverable 2 compares two account models and keeps the simpler one. People with a wallet can already use the app, so the pilot does not depend on it |
| The database goes down | Payments, balances and coins live on-chain. Texts and photos are checked against the hash recorded in the contract |

## 10. Out of scope

This sprint does not include: the external audit (requested from the Audit Bank with the security package from deliverable 1), peso cash-out with a real anchor in production (only the testnet test in deliverable 3), exhibitions opened by venues on their own without UMBRAL, any venue outside Resistencia, marketing, printed materials or events, and a native mobile app.

## 11. Team and commitments

- **Facundo Ayala**, Co-founder and main contact. Engineering, product, business and growth. He builds the contracts, backend and servers, and leads the business model. Law student from Chaco, Argentina. Worked as a political adviser and for a provincial party. Ten years in the regulated cannabis industry, where he is a reference in Chaco and known nationally.
- **Lucía Paz**, Co-founder. Design. She leads UMBRAL's visual identity and graphics, and drew every coin. Student of Business Administration and Industrial Design. In 2026, in her first year of Industrial Design, her work was selected among the best of her class and exhibited at the Museo de Medios in Resistencia, Chaco, at an opening attended by provincial government officials and the province's main media.

We commit to:

- Deliver the scope in section 4 within 30 days, in public, with every change in the open repository.
- Have both team members attend the preparation webinars and the bootcamp.
- Complete KYC before any payment and report progress to the Chapter Lead at each check-in.
- Never move real money without the safeguards of deliverables 1 and 3: multisig admin, public notice period, capped pilot.

## 12. Roadmap after this Instaward

Only Phase 1 is budgeted in this document. The path is: testnet prototype, mainnet with the first pilot exhibitions, the Bienal within a year, the whole NEA region, and from there everywhere.

**Phase 1 · This Instaward · 30 days · USD 5,000 · From prototype to mainnet with the first pilot exhibitions.**
Contracts safe for real money, entry without a wallet and the first UMBRAL ABIERTO pilot exhibitions in Resistencia, measured in public. Outcome: a live product with real USDC, real visitors and numbers anyone can audit on-chain.

**Phase 2 · Within one year · The Bienal de las Esculturas.**
With the pilot numbers we apply to the [SCF Build Award](https://stellar.gitbook.io/scf-handbook/scf-awards/build-award) (up to USD 150,000 in XLM, paid in tranches against verifiable deliverables) and bring Fundación Urunday a proven product. The goal is huellas for each sculptor while they carve live in front of [more than 1.6 million people](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). As an illustration, if 1% of that attendance left a huella, that would be 16,000 payments and 80,000 USDC on Stellar. The technical work we would offer:

- **Audit and open launch.** External audit of both contracts through the Audit Bank, every finding closed, and the pilot limits lifted.
- **Ready for crowds.** Load tests and a door flow that keeps working with a weak signal, so a venue can hand out thousands of coins in one day.
- **Peso cash-out in production** with an anchor operating in Argentina, so sculptors and venues collect in their bank account.
- **More pilots on the way:** museum nights and gallery openings in Resistencia, each one measured, so the Bienal is not the first large event.

Milestone: audited contracts on mainnet with no pilot limits, and UMBRAL running at the Bienal.

**Phase 3 · The whole NEA region.**
Chaco, Corrientes, Misiones and Formosa: museums, galleries and festivals, each venue with its own coin. The technical work:

- **Venues on their own.** A museum or gallery signs up, approves its artists, designs its coin and opens its UMBRAL ABIERTO from the app, without UMBRAL in the middle.
- **A panel for each venue:** visitors, coins, huellas and income per exhibition and per work, exportable for its own bookkeeping.
- **Touring exhibitions:** a show that travels keeps one coin and splits each huella with the venue where it was left.

Milestone: venues in the four provinces opening exhibitions without our help, sustained by UMBRAL's 30% of every huella.

**Phase 4 · Argentina, Latin America and the world.**
Buenos Aires, Córdoba, Santa Fe and Mendoza, then Latin America city by city, then any museum, gallery, biennial or art fair. The model needs no local intermediary: a venue, its artists, a coin with its own design and USDC on Stellar, which already moves across borders. The technical work:

- **Cash-out in each country** through the local anchors on Stellar.
- **The app in Spanish, Portuguese and English.**
- **Open integration:** documented contracts and a public API, so museum websites, ticketing systems and art fairs add huellas and coins to what they already use.
- **Pay in the visitor's currency:** the visitor pays in the currency they use and the payment reaches the contract in USDC.

Milestone: venues onboard themselves, without contacting us first.

## 13. What Stellar gains

- **Real-world USDC payments** by people outside crypto, split on the spot between artist, venue and UMBRAL.
- **New mainnet accounts from the museum door**, created with a [passkey](https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets), with [fees paid by UMBRAL](https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship) through a relayer. No wallet to install, no XLM to buy.
- **A use case anyone can show and copy:** museums, galleries and biennials.
- **Anchor demand in Argentina:** artists and venues accumulate USDC and cash out to pesos.
