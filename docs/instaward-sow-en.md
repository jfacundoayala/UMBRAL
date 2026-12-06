# UMBRAL · Statement of Work for a Stellar Instaward

**Request:** USD 5,000, paid in XLM, for a 30-day sprint that takes UMBRAL from a working testnet product to **a live pilot on Stellar Mainnet: real visitors in two museums of Resistencia, Chaco, paying artists in real USDC.**

**What the money buys:** 125 hours of development and design at USD 40/hour. Every hour is tied to a deliverable a reviewer can check with a link, a transaction or a release.

**Timeline:** 30 days from approval.

**Team:** UMBRAL, from Resistencia, Chaco, Argentina.

**Project:** [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app) · [repository (MIT)](https://github.com/jfacundoayala/umbral) · [Stellar Apex](https://stellarapex.org/projects/0d994f67-f13f-47eb-8e7d-9ab767ea9150)

## UMBRAL in one paragraph

A museum or gallery opens an **UMBRAL ABIERTO**: a short, in-person exhibition. Visitors enter free and receive a numbered "Estuve ahí" ("I was there") coin, a non-transferable token handed out by the venue at the door. In front of a work that moves them, they leave a **huella**: a few words and 5 USDC. A Soroban contract splits that payment in the same transaction: **35% to the venue, 35% to the artist, 30% to UMBRAL.** The artist never gets less than 30%, and the contract enforces it.

## Why now

- **The product already works.** Two Soroban contracts on testnet, 7 example exhibitions, 29 coins delivered, 124 contract tests, 170 web tests and 27 browser walkthroughs. Contract code is verifiable (SEP-58) against public releases.
- **UMBRAL already pays the network fee.** Since 5 Dec 2026 every action is wrapped in a fee-bump transaction paid by an UMBRAL account. First sponsored huella: [6dd0d011…](https://stellar.expert/explorer/testnet/tx/6dd0d0117b582b9e314c047352f97c0f9ca0dfc927a43d023496538c196ef9ae), 0.20 XLM fee paid by UMBRAL, zero by the visitor.
- **The next contract version is already on-chain as a proposal.** [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) (the venue approves each artist; UMBRAL's share goes to a treasury account separate from the admin key) was [proposed publicly](https://stellar.expert/explorer/testnet/tx/12e1059db19e0dcb43d9d5e18f00dbd5b9b13af9c089444a641850b3baf38c17) and is scheduled to be applied on testnet on 6 Dec 2026.
- **The door is open.** The Instituto de Cultura del Chaco introduced us to two museums in Resistencia, and an award-winning sculptor confirmed the problem first-hand.
- **The mainnet script is written and rehearsed.** `contrato/mainnet.sh` deploys only the verified wasm, asks for confirmation before every paid step, and ran end to end on testnet ([guide](mainnet.md)).

## What Stellar gains

- **Real-world USDC payments** by people outside crypto: each huella is 5 USDC split on the spot between artist, venue and UMBRAL.
- **New mainnet accounts from the museum door.** Every visitor who receives a coin gets a Stellar account, created with a [passkey](https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets), with [fees and reserves sponsored](https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship) by UMBRAL. No wallet to install, no XLM to buy.
- **A use case anyone can show and copy:** museums, galleries, and the Bienal de las Esculturas, which gathered [more than 1.6 million people in 2026](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). At 1% participation that is 16,000 payments and 80,000 USDC on Stellar.
- **Anchor demand in Argentina:** artists and venues accumulate USDC and cash out to pesos.

## Deliverables

| # | Deliverable | How completion is verified | Hours | USD | Week |
|---|---|---|---|---|---|
| 1 | **Contracts ready for real money.** Admin moved to a 2-of-3 multisig held by three people on separate devices; artist share fixed per work from the moment it is exhibited; 7-day public notice for any sensitive change on mainnet | GitHub release with verifiable build, tests passing in CI, testnet transactions showing the new configuration | 30 | 1,200 | 1 |
| 2 | **Enter with a passkey, no wallet install.** The visitor signs in with the fingerprint or face unlock of their phone. Their account exists without buying XLM: UMBRAL sponsors it (smart account or sponsored reserves) on top of the fee sponsorship already live | Recorded walkthrough on a phone, code in the repository, transactions on the network from an account that never held XLM | 30 | 1,200 | 2 |
| 3 | **Security package.** Internal review of both contracts against the Soroban security guides, automated scan, STRIDE threat model, and every finding closed before deployment. This is also the application package the Soroban Audit Bank asks for | Report and threat model in `docs/auditorias/`, one commit per finding closed | 15 | 600 | 1–2 |
| 4 | **Mainnet launch, capped pilot.** Both verified contracts deployed on Stellar Mainnet with the multisig admin, separate treasury and Circle USDC; web app and server functions switched to mainnet; fee sponsor account live; alert on any unannounced on-chain proposal. Pilot limits: only exhibitions opened by UMBRAL, 5 USDC per huella, and balances paid out at the close of each exhibition so the contracts hold small amounts | Mainnet contract IDs on Stellar Expert, wasm hash matching the GitHub release, first real-USDC huella with its 35/35/30 split, [Cuentas claras](https://umbralmuseo.vercel.app/cuentas) reading mainnet | 25 | 1,000 | 3 |
| 5 | **Venue kit and mobile experience.** Design system for the web app, coin template and QR plaque template any museum or gallery can use with its own name, and a smoother mobile flow for the door and the gallery floor | Components in the repository, templates in `docs/identidad/`, live site | 15 | 600 | 3 |
| 6 | **Cash-out to pesos, tested with an anchor** (SEP-24, testnet), so artists and venues see how they would collect in their own currency | Transactions and screenshots of the flow in `docs/` | 10 | 400 | 3 |
| 7 | **Pilot: UMBRAL ABIERTO in two museums of Resistencia**, with real visitors, on mainnet | Agreement with each museum, coins delivered and huellas paid, each with its public transaction | — | — | 4 |
| 8 | **Public results report** with real numbers | Cuentas claras with pilot data, short video, report in `docs/` | — | — | 4 |
| | **Total** | | **125** | **5,000** | |

Deliverables 7 and 8 run on what deliverables 1 to 6 build and add no separate hours.

**Pilot targets:** 2 museums with an agreement, 10 artists who accept to exhibit, 100 coins delivered to real people, 30 huellas paid in USDC.

**Payment:** per the [Instawards Official Rules](https://stellar.gitbook.io/scf-handbook/scf-awards/instawards/official-rules), in XLM at the settlement price of the payment day, after KYC, following the plan agreed with the Chapter Lead and SDF. Progress is reviewed at sprint check-ins against the table above.

## Calendar

| Week | Work | Evidence left behind |
|---|---|---|
| 1 | Multisig admin and fixed share per work. Security review starts. Agreements with the two museums | Release, CI run, testnet transactions, agreements |
| 2 | Passkey entry with sponsored accounts. Threat model, scan and fixes | Walkthrough video, code, report, commits |
| 3 | Mainnet deployment and first real-USDC huella. Venue kit. Anchor test | Mainnet contract IDs and transactions, templates, anchor flow |
| 4 | UMBRAL ABIERTO in both museums, measurement and report | Coins and huellas on mainnet, Cuentas claras, report and video |

## Costs outside this budget and how we cover them

The [SCF Budget & Deliverable Guidelines](https://stellar.gitbook.io/scf-handbook/scf-awards/build-award/budget-and-deliverable-guidelines) fund development, frontend and UX, testing and mainnet deployment. They leave out audit costs, marketing and paid user acquisition, bounties and prizes, legal fees, past work and general operations. The 5,000 requested here contains none of those.

| Cost | How it is covered |
|---|---|
| External audit of the contracts | [Soroban Audit Bank](https://stellar.org/grants-and-funding/soroban-audit-bank), requested with the package from deliverable 3 |
| Outreach, press and launch events | The Stellar Ambassador Chapter in Argentina and UMBRAL's own income |
| Venue, drinks, catering | The host museum, which runs its own exhibition |
| Mainnet network fees and reserves (deployment estimated at about 36 XLM, plus the fee sponsor account) | UMBRAL's own funds |
| Hosting, printing of QR plaques, pilot-day expenses | UMBRAL's own income; hosting runs on free tiers today |
| Legal consultation | UMBRAL's own funds |

## Roadmap

Only Phase 1 is budgeted in this document.

**Phase 1 · This Instaward · 30 days · USD 5,000.**
Mainnet, passkeys and the first UMBRAL ABIERTO in two museums of Resistencia, measured in public. Outcome: a live product with real USDC, real visitors and numbers anyone can audit on-chain.

**Phase 2 · SCF Build Award · 3 to 6 months.**
With the pilot numbers we apply to the [SCF Build Award](https://stellar.gitbook.io/scf-handbook/scf-awards/build-award) (up to USD 150,000 in XLM, paid in tranches against verifiable deliverables). Scope:
- External audit through the Audit Bank and full public launch on mainnet.
- Peso cash-out live with an anchor for artists and venues.
- More museums and galleries across Resistencia, the rest of Chaco and the NEA region: Corrientes, Misiones and Formosa. Museum nights and gallery openings, each venue with its own coin.
- **The Bienal de las Esculturas.** We bring Fundación Urunday a proven product: audited contracts, measured pilots and a venue kit ready to use. The goal is huellas for each sculptor while they carve live in front of more than a million people.

**Phase 3 · Argentina's art hubs and Latin America.**
Buenos Aires, Córdoba, Santa Fe and Mendoza, the provinces with the most artists, galleries and cultural venues in the country. Then Latin America, city by city, each museum and gallery with its own coin, sustained by UMBRAL's 30% of every huella.

**Phase 4 · The world.**
Any museum, gallery, biennial or art fair on the planet can open its own UMBRAL ABIERTO. The model needs no local partner to work: a venue, its artists, a coin with its own design and USDC on Stellar, which already moves across borders. Visitors pay in the currency they use, artists cash out through the anchor of their country, and every huella stays public on-chain.
