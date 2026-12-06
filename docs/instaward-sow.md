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

### Why Stellar

Stellar is what makes the model possible, not an add-on:
- **The split is the payment.** One Soroban call takes the visitor's 5 USDC and credits artist, venue and UMBRAL in the same transaction. No one holds the money in between and no one settles accounts at the end of the month.
- **A 5 USDC payment makes sense.** With fees of a few cents, paid by UMBRAL, the artist keeps what the visitor gave.
- **USDC is native**, issued by Circle on Stellar, and anchors turn it into pesos.
- **Visitors need no crypto knowledge:** passkey accounts and sponsored fees and reserves are part of the network.

### What makes UMBRAL different

Art projects on blockchains usually sell the work as an NFT to collectors. UMBRAL sells nothing: the work stays on the wall of the museum. What moves is the gratitude of the person standing in front of it, and the coin only proves they were there: it cannot be sold or transferred. The venue is a partner with its own share, so museums have a reason to bring UMBRAL to their public.

### Architecture at a glance

| Layer | What it holds | Who can change it |
|---|---|---|
| Two Soroban contracts | Payments, the split, each artist's and venue's balance, the "Estuve ahí" coins and the hash of every huella | Only the contract rules. Each party withdraws with its own signature; no admin function can move balances |
| Server functions (Supabase) | Publish a huella only if its payment is on-chain and its content matches the recorded hash; sponsor network fees with limits and a fee cap | UMBRAL, with every sensitive on-chain change announced in advance |
| Database (Supabase) | Texts, photos and audio | Only the server functions; the browser cannot publish, edit or delete |
| Web app (React, Stellar JS SDK) | Nothing sensitive: keys stay in the visitor's wallet or passkey | — |

Full detail in [`docs/arquitectura.md`](arquitectura.md) and [`docs/contrato.md`](contrato.md).

## 3. What already works

- **Two Soroban contracts on testnet**, 7 example exhibitions, 29 coins delivered, 124 contract tests, 170 web tests and 27 browser walkthroughs. Contract code is verifiable (SEP-58) against public releases.
- **UMBRAL already pays the network fee.** Since 5 Dec 2026 the actions of visitors, artists and venues (leaving a huella, supporting a work, receiving the coin, collecting) are wrapped in a fee-bump transaction paid by an UMBRAL account. First sponsored huella: [6dd0d011…](https://stellar.expert/explorer/testnet/tx/6dd0d0117b582b9e314c047352f97c0f9ca0dfc927a43d023496538c196ef9ae), 0.20 XLM fee paid by UMBRAL, zero by the visitor.
- **The next contract version is on-chain as a proposal.** [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) (the venue approves each artist; UMBRAL's share goes to a treasury separate from the admin key) was [proposed publicly](https://stellar.expert/explorer/testnet/tx/12e1059db19e0dcb43d9d5e18f00dbd5b9b13af9c089444a641850b3baf38c17) and is scheduled to be applied on testnet on 6 Dec 2026.
- **The mainnet script is written and rehearsed.** `contrato/mainnet.sh` deploys only the verified wasm, asks for confirmation before every paid step, and ran end to end on testnet ([guide](mainnet.md)).
- **The door is open.** The Instituto de Cultura del Chaco introduced us to two museums in Resistencia.

## 4. What we will build in this sprint

| # | Deliverable | How completion is verified | Hours | USD | Week |
|---|---|---|---|---|---|
| 1 | **Contracts ready for real money.** Admin moved to a 2-of-3 multisig held by three people on separate devices; artist share fixed per work from the moment it is exhibited; 7-day public notice for any sensitive change on mainnet | GitHub release with verifiable build, tests passing in CI, testnet transactions showing the new configuration | 42 | 1,200 | 1 |
| 2 | **Enter with a passkey, no wallet install.** The visitor signs in with the fingerprint or face unlock of their phone. Their account exists without buying XLM: UMBRAL sponsors it (smart account or sponsored reserves) on top of the fee sponsorship already live | Recorded walkthrough on a phone, code in the repository, transactions from an account that never held XLM | 42 | 1,200 | 2 |
| 3 | **Security package.** Internal review of both contracts against the Soroban security guides, automated scan, STRIDE threat model, and every finding closed before deployment. This is also the application package the Soroban Audit Bank asks for | Report and threat model in `docs/auditorias/`, one commit per finding closed | 21 | 600 | 1–2 |
| 4 | **Mainnet launch, capped pilot.** Both verified contracts deployed on Stellar Mainnet with the multisig admin, separate treasury and Circle USDC; web app and server functions switched to mainnet; fee sponsor account live; alert on any unannounced on-chain proposal. Pilot limits: only exhibitions opened by UMBRAL, 5 USDC per huella, balances paid out at the close of each exhibition | Mainnet contract IDs on Stellar Expert, wasm hash matching the GitHub release, first real-USDC huella with its 35/35/30 split, Cuentas claras reading mainnet | 35 | 1,000 | 3 |
| 5 | **Mobile experience and design system.** Shared components for the web app and a smoother mobile flow for the door and the gallery floor, so any venue can open its exhibition from the app with its own name | Components in the repository, live site | 21 | 600 | 3 |
| 6 | **Cash-out to pesos, tested with an anchor** (SEP-24, testnet), so artists and venues see how they would collect in their own currency | Transactions and screenshots of the flow in `docs/` | 14 | 400 | 3 |
| 7 | **Pilot: UMBRAL ABIERTO in two museums of Resistencia**, with real visitors, on mainnet | Agreement with each museum, coins delivered and huellas paid, each with its public transaction | — | — | 4 |
| 8 | **Public results report** with real numbers | Cuentas claras with pilot data, short video, report in `docs/` | — | — | 4 |
| | **Total** | | **175** | **5,000** | |

Deliverables 7 and 8 run on what deliverables 1 to 6 build and add no separate hours.

### Work breakdown, task by task

**Deliverable 1 · Contracts ready for real money · 42 h**

| Task | Hours |
|---|---|
| Fixed artist share per work: store the share in each work's record when it is exhibited, so a later change of the global setting never alters a work already on show; update the split in `dejar_huella` and the voluntary contributions | 14 |
| 2-of-3 multisig admin: set up a Stellar account with three signers and threshold 2, hand the admin role over with `proponer_admin` / `aplicar_admin`, and rehearse a full sensitive change signed by two of the three on testnet | 8 |
| Notice period on mainnet: 7 days between proposing and applying any code, share or admin change, and every pending proposal shown on Cuentas claras with its date, so artists and venues see it before it applies | 6 |
| Tests: unit tests for every new rule, property tests on the split (the three parts always add up to the payment, the artist never below 30%), all running in CI | 8 |
| Verifiable release: build in the pinned image, publish the GitHub release with SEP-58 metadata, propose and apply the upgrade on testnet, verify it byte for byte in the public workflow | 6 |

**Deliverable 2 · Enter with a passkey, no wallet install · 42 h**

| Task | Hours |
|---|---|
| Choose and prototype the account model: [passkey smart accounts](https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets) or a classic account with [sponsored reserves](https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship), measured on cost per visitor and number of steps | 6 |
| Passkey sign-up and sign-in in the web app (WebAuthn): fingerprint or face unlock on the phone, no seed phrase to write down | 12 |
| Sponsored account creation in a server function, on top of the fee sponsorship already live: limits per IP and per account, and a ceiling on what UMBRAL spends per day | 10 |
| Signing the two key actions with the passkey: receiving the coin at the door and leaving a huella in front of a work | 8 |
| People who already have a wallet keep using it; recovery when a phone is lost; end-to-end tests on Android and iPhone | 6 |

**Deliverable 3 · Security package · 21 h**

| Task | Hours |
|---|---|
| Line-by-line review of both contracts against the Soroban security guides: authorization, arithmetic, storage and TTL, upgrades and admin changes | 8 |
| Automated static analysis of the contracts and triage of every warning | 4 |
| STRIDE threat model covering the contracts, the server functions, the fee sponsor account and the web app | 5 |
| Fix every finding, with one commit and one regression test per fix | 4 |

**Deliverable 4 · Mainnet launch, capped pilot · 35 h**

| Task | Hours |
|---|---|
| Simulate costs on mainnet again with the final wasm and deploy both contracts with `contrato/mainnet.sh`: multisig admin, separate treasury and Circle USDC | 6 |
| Switch the web app to mainnet: RPC provider, network passphrase, USDC and XLM contracts, explorer links, and remove testnet-only pieces | 7 |
| Switch the server functions that publish works, pay out balances and sponsor fees to mainnet; fund the sponsor account and watch its balance | 7 |
| Pilot limits: only exhibitions opened by UMBRAL, 5 USDC per huella, balances paid out at the close of each exhibition | 5 |
| Alerts on mainnet: the automated watch for unannounced proposals, plus a daily check of the sponsor account | 4 |
| First real-USDC huella end to end with small amounts, and Cuentas claras reading mainnet | 6 |

**Deliverable 5 · Mobile experience and design system · 21 h**

| Task | Hours |
|---|---|
| Shared components for the web app (buttons, cards, forms, headings), so every screen looks and behaves the same | 8 |
| The door, on the phone: the venue scans the visitor and hands over the coin in as few steps as possible | 7 |
| The gallery floor: from the QR next to a work to the huella in a few taps, with an accessibility pass (WCAG AA) on the whole flow | 6 |

**Deliverable 6 · Cash-out to pesos, tested with an anchor · 14 h**

| Task | Hours |
|---|---|
| Connect to a testnet anchor with SEP-10 (sign-in) and SEP-24 (interactive withdrawal) | 8 |
| A "cash out" option in the screen where artists and venues collect, showing each step of the withdrawal | 4 |
| Document the flow, its costs and what is needed to run it with a real anchor in Argentina | 2 |

**Deliverables 7 and 8 · Pilot and report**

With each museum we agree the dates, the works and the artists who accept to exhibit, open their UMBRAL ABIERTO in the app, hand out coins at the door and follow every huella on-chain. At the close we pay out the balances and publish the numbers: visitors, coins, huellas, USDC moved and how it was split, each figure with its public transaction.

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
| 3 | Mainnet deployment and first real-USDC huella. Mobile experience. Anchor test | Mainnet contract IDs and transactions, components, anchor flow |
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

**The USD 5,000 pays only for our working hours: 175 hours, about USD 28.6/hour, to solve the contract and technical work of the project.** Every hour is tied to a deliverable in section 4 that a reviewer can check.

The budget buys nothing physical and no services: no printing, events, travel, marketing, audits, legal fees or general operations. This follows the [SCF Budget & Deliverable Guidelines](https://stellar.gitbook.io/scf-handbook/scf-awards/build-award/budget-and-deliverable-guidelines), which fund development, frontend and UX, testing and mainnet deployment.

Everything else stays outside this request: the external audit goes to the [Soroban Audit Bank](https://stellar.org/grants-and-funding/soroban-audit-bank) with the package from deliverable 3, each museum runs its own exhibition, and mainnet network fees are paid by the team and, from the pilot on, by UMBRAL's 30% of every huella.

**Payment:** per the [Instawards Official Rules](https://stellar.gitbook.io/scf-handbook/scf-awards/instawards/official-rules), in XLM at the settlement price of the payment day, after KYC, following the plan agreed with the Chapter Lead and SDF. Progress is reviewed at sprint check-ins against section 7.

## 9. Risks and how we handle them

| Risk | How we handle it |
|---|---|
| A bug in the contracts with real money inside | Multisig admin, internal review, automated scan and threat model before deployment (deliverables 1 and 3). The pilot is capped: only exhibitions opened by UMBRAL, 5 USDC per huella and balances paid out at the close of each exhibition, so the contracts hold small amounts. External audit before the limits are lifted |
| The admin key is stolen or misused | 2-of-3 multisig on separate devices, 7-day public notice for every sensitive change and an automated alert on any unannounced proposal. No admin function can move the balances of artists or venues |
| Visitors have no USDC or no wallet | Passkey accounts with sponsored fees and reserves (deliverable 2), so entering takes a fingerprint. For the pilot, each venue can load a room fund in the contract that pays the huellas of the people it invites, a function that already exists |
| Someone drains the account that pays the fees | Only a short list of UMBRAL actions is sponsored, each one simulated first, with a fee cap and limits per IP, per account and in total. If the account runs out, the visitor can still send the action and pay the fee |
| A museum delays its dates | Two museums instead of one, both introduced by the Instituto de Cultura del Chaco, and agreements in week 1, three weeks before the pilot. Deliverables 1 to 6 do not depend on the museums |
| Passkeys take longer than planned | The first task of deliverable 2 compares two account models and keeps the simpler one. People with a wallet can already use the app, so the pilot does not depend on it |
| The database goes down | Payments, balances and coins live on-chain. Texts and photos are checked against the hash recorded in the contract |

## 10. Out of scope

This sprint does not include: the external audit (requested from the Audit Bank with the package from deliverable 3), peso cash-out with a real anchor in production (only the testnet test of deliverable 6), exhibitions opened by venues on their own without UMBRAL, any venue outside Resistencia, marketing, printed materials or events, and a native mobile app.

## 11. Team and commitments

- **Facundo Ayala**, Representative. Development: contracts, app, server functions and mainnet launch.
- **Lucía Paz**. Design and art: the identity, every coin and the app's design system.

We commit to:
- Deliver the scope in section 4 within 30 days, in public, with every change in the open repository.
- Attend the preparation webinars and bootcamp with both team members.
- Complete KYC before any payment and report progress to the Chapter Lead at each check-in.
- Never move real money without the safeguards of deliverables 1, 3 and 4: multisig admin, public notice period, capped pilot.

## 12. Roadmap after this Instaward

Only Phase 1 is budgeted in this document.

**Phase 1 · This Instaward · 30 days · USD 5,000.**
Mainnet, passkeys and the first UMBRAL ABIERTO in two museums of Resistencia, measured in public. Outcome: a live product with real USDC, real visitors and numbers anyone can audit on-chain.

**Phase 2 · SCF Build Award · 3 to 6 months.**
With the pilot numbers we apply to the [SCF Build Award](https://stellar.gitbook.io/scf-handbook/scf-awards/build-award) (up to USD 150,000 in XLM, paid in tranches against verifiable deliverables). The technical work we would offer:
- **Audit and open launch.** External audit of both contracts through the Audit Bank, every finding closed, and the pilot limits lifted: any venue can open its exhibition, any amount the venue sets.
- **Venues on their own.** A museum or gallery signs up, approves its artists, designs its coin and opens its UMBRAL ABIERTO from the app, without UMBRAL in the middle.
- **Peso cash-out in production** with an anchor operating in Argentina, so artists and venues collect in their bank account.
- **Ready for crowds.** Load tests and a door flow that keeps working with weak signal, so a venue can hand out thousands of coins in one day.
- **More venues across the NEA region:** Resistencia, the rest of Chaco, Corrientes, Misiones and Formosa. Museum nights and gallery openings, each venue with its own coin.
- **The Bienal de las Esculturas.** We bring Fundación Urunday a proven product: audited contracts, measured pilots and an app any venue can use. The goal is huellas for each sculptor while they carve live in front of [more than 1.6 million people](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). At 1% participation that is 16,000 payments and 80,000 USDC on Stellar.

Milestone: the audited contracts on mainnet with no pilot limits, and the first exhibition opened by a venue on its own.

**Phase 3 · Argentina's art hubs and Latin America.**
Buenos Aires, Córdoba, Santa Fe and Mendoza, the provinces with the most artists, galleries and cultural venues in the country. Then Latin America, city by city. The technical work:
- **A panel for each venue:** visitors, coins, huellas and income per exhibition and per work, exportable for its own accounts.
- **Cash-out in each country** through the local anchors on Stellar.
- **The app in Spanish, Portuguese and English.**
- **Exhibitions across venues:** a touring show keeps one coin and splits each huella with the venue where it was left.

Milestone: venues in several countries collecting through their own anchor, sustained by UMBRAL's 30% of every huella.

**Phase 4 · The world.**
Any museum, gallery, biennial or art fair on the planet can open its own UMBRAL ABIERTO. The model needs no local partner to work: a venue, its artists, a coin with its own design and USDC on Stellar, which already moves across borders. The technical work:
- **Open integration:** documented contracts and a public API, so museum websites, ticketing systems and art fairs add huellas and coins to what they already use.
- **Pay in the visitor's currency:** visitors pay in the currency they use and the payment reaches the contract in USDC, while artists cash out through the anchor of their country.
- **Every huella public on-chain**, with Cuentas claras for any venue in the world.

Milestone: venues using UMBRAL without talking to us first.

## 13. What Stellar gains

- **Real-world USDC payments** by people outside crypto, split on the spot between artist, venue and UMBRAL.
- **New mainnet accounts from the museum door**, created with a [passkey](https://developers.stellar.org/docs/build/guides/contract-accounts/smart-wallets), with [fees and reserves sponsored](https://developers.stellar.org/docs/build/guides/transactions/fee-sponsorship) by UMBRAL. No wallet to install, no XLM to buy.
- **A use case anyone can show and copy:** museums, galleries and biennials.
- **Anchor demand in Argentina:** artists and venues accumulate USDC and cash out to pesos.
