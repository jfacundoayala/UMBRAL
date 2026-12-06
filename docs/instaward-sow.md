# UMBRAL · Statement of Work · Stellar Instaward

| | |
|---|---|
| **Project** | UMBRAL: a living museum on Stellar where every visit pays the artist |
| **Request** | USD 5,000, paid in XLM |
| **Sprint** | 30 days from approval |
| **Outcome** | UMBRAL live on Stellar Mainnet, with real visitors in two museums of Resistencia, Chaco, paying artists in real USDC |
| **Team** | Facundo Ayala (Representative, development) and Lucía Paz (design and art), Resistencia, Chaco, Argentina |
| **Links** | [Live app](https://umbralmuseo.vercel.app) · [Repository (MIT)](https://github.com/jfacundoayala/umbral) · [Stellar Apex](https://stellarapex.org/projects/0d994f67-f13f-47eb-8e7d-9ab767ea9150) |

## 1. The problem

Museums and galleries in Argentina fill their rooms, but the artist rarely sees a peso from the people who stand in front of the work. Visitors who are moved by a piece have no simple way to say so with money, and venues have no transparent way to share what a show generates. An award-winning sculptor from Resistencia confirmed this first-hand: the audience is there, the income is not.

## 2. What UMBRAL does

A museum or gallery opens an **UMBRAL ABIERTO**: a short, in-person exhibition. Visitors enter free and receive a numbered "Estuve ahí" ("I was there") coin, a non-transferable token handed out by the venue at the door. In front of a work that moves them, they leave a **huella**: a few words and 5 USDC. A Soroban contract splits that payment in the same transaction: **35% to the venue, 35% to the artist, 30% to UMBRAL.** The artist never gets less than 30%, and the contract enforces it. Every payment is public on-chain, and anyone can check it on [Cuentas claras](https://umbralmuseo.vercel.app/cuentas).

## 3. What already works

- **Two Soroban contracts on testnet**, 7 example exhibitions, 29 coins delivered, 124 contract tests, 170 web tests and 27 browser walkthroughs. Contract code is verifiable (SEP-58) against public releases.
- **UMBRAL already pays the network fee.** Since 5 Dec 2026 every action is wrapped in a fee-bump transaction paid by an UMBRAL account. First sponsored huella: [6dd0d011…](https://stellar.expert/explorer/testnet/tx/6dd0d0117b582b9e314c047352f97c0f9ca0dfc927a43d023496538c196ef9ae), 0.20 XLM fee paid by UMBRAL, zero by the visitor.
- **The next contract version is on-chain as a proposal.** [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) (the venue approves each artist; UMBRAL's share goes to a treasury separate from the admin key) was [proposed publicly](https://stellar.expert/explorer/testnet/tx/12e1059db19e0dcb43d9d5e18f00dbd5b9b13af9c089444a641850b3baf38c17) and is scheduled to be applied on testnet on 6 Dec 2026.
- **The mainnet script is written and rehearsed.** `contrato/mainnet.sh` deploys only the verified wasm, asks for confirmation before every paid step, and ran end to end on testnet ([guide](mainnet.md)).
- **The door is open.** The Instituto de Cultura del Chaco introduced us to two museums in Resistencia.

## 4. What we will build in this sprint

| # | Deliverable | How completion is verified | Hours | USD | Week |
|---|---|---|---|---|---|
| 1 | **Contracts ready for real money.** Admin moved to a 2-of-3 multisig held by three people on separate devices; artist share fixed per work from the moment it is exhibited; 7-day public notice for any sensitive change on mainnet | GitHub release with verifiable build, tests passing in CI, testnet transactions showing the new configuration | 30 | 1,200 | 1 |
| 2 | **Enter with a passkey, no wallet install.** The visitor signs in with the fingerprint or face unlock of their phone. Their account exists without buying XLM: UMBRAL sponsors it (smart account or sponsored reserves) on top of the fee sponsorship already live | Recorded walkthrough on a phone, code in the repository, transactions from an account that never held XLM | 30 | 1,200 | 2 |
| 3 | **Security package.** Internal review of both contracts against the Soroban security guides, automated scan, STRIDE threat model, and every finding closed before deployment. This is also the application package the Soroban Audit Bank asks for | Report and threat model in `docs/auditorias/`, one commit per finding closed | 15 | 600 | 1–2 |
| 4 | **Mainnet launch, capped pilot.** Both verified contracts deployed on Stellar Mainnet with the multisig admin, separate treasury and Circle USDC; web app and server functions switched to mainnet; fee sponsor account live; alert on any unannounced on-chain proposal. Pilot limits: only exhibitions opened by UMBRAL, 5 USDC per huella, balances paid out at the close of each exhibition | Mainnet contract IDs on Stellar Expert, wasm hash matching the GitHub release, first real-USDC huella with its 35/35/30 split, Cuentas claras reading mainnet | 25 | 1,000 | 3 |
| 5 | **Venue kit and mobile experience.** Design system for the web app, coin template and QR plaque template any museum or gallery can use with its own name, and a smoother mobile flow for the door and the gallery floor | Components in the repository, templates in `docs/identidad/`, live site | 15 | 600 | 3 |
| 6 | **Cash-out to pesos, tested with an anchor** (SEP-24, testnet), so artists and venues see how they would collect in their own currency | Transactions and screenshots of the flow in `docs/` | 10 | 400 | 3 |
| 7 | **Pilot: UMBRAL ABIERTO in two museums of Resistencia**, with real visitors, on mainnet | Agreement with each museum, coins delivered and huellas paid, each with its public transaction | — | — | 4 |
| 8 | **Public results report** with real numbers | Cuentas claras with pilot data, short video, report in `docs/` | — | — | 4 |
| | **Total** | | **125** | **5,000** | |

Deliverables 7 and 8 run on what deliverables 1 to 6 build and add no separate hours.

## 5. How we will build it

- **Contracts:** Rust and soroban-sdk, built in a pinned image and verified byte for byte (SEP-58) in a public GitHub workflow. Sensitive changes go through propose-then-apply with a public notice period, watched by an automated alert.
- **Payments:** USDC through its Stellar Asset Contract. The split happens inside the contract in the same transaction, so no one holds the visitor's money.
- **Accounts and fees:** passkey smart accounts and sponsored reserves, so a visitor never buys XLM. Network fees are already paid by UMBRAL through fee-bump transactions, with per-IP, per-account and global rate limits and a fee cap.
- **App:** React and the Stellar JS SDK, Stellar Wallets Kit for people who already have a wallet, Supabase for texts and images (only hashes and payments go on-chain), deployed on Vercel.
- **Launch:** `contrato/mainnet.sh`, rehearsed on testnet, confirming every paid step before it is sent.

## 6. Timeline

| Week | Work | Evidence left behind |
|---|---|---|
| 1 | Multisig admin and fixed share per work. Security review starts. Agreements with the two museums | Release, CI run, testnet transactions, agreements |
| 2 | Passkey entry with sponsored accounts. Threat model, scan and fixes | Walkthrough video, code, report, commits |
| 3 | Mainnet deployment and first real-USDC huella. Venue kit. Anchor test | Mainnet contract IDs and transactions, templates, anchor flow |
| 4 | UMBRAL ABIERTO in both museums, measurement and report | Coins and huellas on mainnet, Cuentas claras, report and video |

## 7. Success criteria at the end of the sprint

Each one can be checked by the Chapter Lead and SDF with a link:

1. Both contracts live on Stellar Mainnet, with a wasm hash matching the public GitHub release.
2. Admin held by a 2-of-3 multisig, visible on the account in Stellar Expert.
3. A visitor enters with a passkey and leaves a huella from an account that never held XLM.
4. At least one real-USDC huella split 35/35/30 in a single mainnet transaction.
5. Security report and STRIDE threat model published, every finding closed.
6. **Pilot targets:** 2 museums with an agreement, 10 artists who accept to exhibit, 100 coins delivered to real people, 30 huellas paid in USDC.
7. Public results report with the pilot's real numbers.

## 8. Budget

125 hours of development and design at USD 40/hour, USD 5,000 in total, broken down per deliverable in section 4. Every hour is tied to a deliverable a reviewer can check.

The [SCF Budget & Deliverable Guidelines](https://stellar.gitbook.io/scf-handbook/scf-awards/build-award/budget-and-deliverable-guidelines) fund development, frontend and UX, testing and mainnet deployment. They leave out audit costs, marketing and paid user acquisition, bounties and prizes, legal fees, past work and general operations. The 5,000 requested here contains none of those. We cover them this way:

| Cost | How it is covered |
|---|---|
| External audit of the contracts | [Soroban Audit Bank](https://stellar.org/grants-and-funding/soroban-audit-bank), requested with the package from deliverable 3 |
| Outreach, press and launch events | The Stellar Ambassador Chapter in Argentina and the team's own funds |
| Venue, drinks, catering | The host museum, which runs its own exhibition |
| Mainnet network fees and reserves (deployment estimated at about 36 XLM, plus the fee sponsor account) | The team's own funds, and from the pilot on, UMBRAL's 30% of every huella |
| Hosting, printing of QR plaques, pilot-day expenses | The team's own funds; hosting runs on free tiers today |
| Legal consultation | The team's own funds |

**Payment:** per the [Instawards Official Rules](https://stellar.gitbook.io/scf-handbook/scf-awards/instawards/official-rules), in XLM at the settlement price of the payment day, after KYC, following the plan agreed with the Chapter Lead and SDF. Progress is reviewed at sprint check-ins against section 7.

## 9. Team and commitments

- **Facundo Ayala**, Representative. Development: contracts, app, server functions and mainnet launch.
- **Lucía Paz**. Design and art: the identity, every coin and the venue kit.

We commit to:
- Deliver the scope in section 4 within 30 days, in public, with every change in the open repository.
- Attend the preparation webinars and bootcamp with both team members.
- Complete KYC before any payment and report progress to the Chapter Lead at each check-in.
- Never move real money without the safeguards of deliverables 1, 3 and 4: multisig admin, public notice period, capped pilot.

## 10. Roadmap after this Instaward

Only Phase 1 is budgeted in this document.

**Phase 1 · This Instaward · 30 days · USD 5,000.**
Mainnet, passkeys and the first UMBRAL ABIERTO in two museums of Resistencia, measured in public. Outcome: a live product with real USDC, real visitors and numbers anyone can audit on-chain.

**Phase 2 · SCF Build Award · 3 to 6 months.**
With the pilot numbers we apply to the [SCF Build Award](https://stellar.gitbook.io/scf-handbook/scf-awards/build-award) (up to USD 150,000 in XLM, paid in tranches against verifiable deliverables). Scope:
- External audit through the Audit Bank and full public launch on mainnet.
- Peso cash-out live with an anchor for artists and venues.
- More museums and galleries across Resistencia, the rest of Chaco and the NEA region: Corrientes, Misiones and Formosa. Museum nights and gallery openings, each venue with its own coin.
- **The Bienal de las Esculturas.** We bring Fundación Urunday a proven product: audited contracts, measured pilots and a venue kit ready to use. The goal is huellas for each sculptor while they carve live in front of [more than 1.6 million people](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). At 1% participation that is 16,000 payments and 80,000 USDC on Stellar.

**Phase 3 · Argentina's art hubs and Latin America.**
Buenos Aires, Córdoba, Santa Fe and Mendoza, the provinces with the most artists, galleries and cultural venues in the country. Then Latin America, city by city, each museum and gallery with its own coin, sustained by UMBRAL's 30% of every huella.

**Phase 4 · The world.**
Any museum, gallery, biennial or art fair on the planet can open its own UMBRAL ABIERTO. The model needs no local partner to work: a venue, its artists, a coin with its own design and USDC on Stellar, which already moves across borders. Visitors pay in the currency they use, artists cash out through the anchor of their country, and every huella stays public on-chain.

## 11. What Stellar gains

- **Real-world USDC payments** by people outside crypto, split on the spot between artist, venue and UMBRAL.
- **New mainnet accounts from the museum door**, created with a [passkey](https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets), with [fees and reserves sponsored](https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship) by UMBRAL. No wallet to install, no XLM to buy.
- **A use case anyone can show and copy:** museums, galleries and biennials.
- **Anchor demand in Argentina:** artists and venues accumulate USDC and cash out to pesos.
