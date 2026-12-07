# UMBRAL · Instawards: Statement of Work (SOW)

*30-Day Scoped Engagement*

## 1. Project & Team Information

|  |  |
|---|---|
| **Project Name:** | UMBRAL |
| **Builder / Team Name:** | UMBRAL (Facundo Ayala, Lucía Paz) |
| **Primary Contact (Name + Email):** | Facundo Ayala \| (email on the submitted copy) |
| **Ambassador Chapter:** | Stellar Argentina |
| **Ambassador Chapter Lead:** | Daniela Henao |
| **Date Submitted:** | December 7, 2026 |
| **Suggested Sprint Start Date:** | December 14, 2026 |

## 2. Instawards Overview & Intent

### 2.1 Instawards Purpose (for Builder Context)

Instawards are designed to support short, clearly scoped, execution-focused work that helps a project make tangible progress toward building on Stellar. Instawards are meant to fund specific, achievable outcomes that can be completed and demonstrated within 30 days or less.

This SOW represents a shared commitment between the Builder and the Ambassador Chapter Lead on what will be delivered, why it matters, and how success will be verified.

## 3. Problem Statement & Objective

|  |  |  |
|---|---|---|
| **Problem Being Addressed** | What specific problem, gap, or blocker is this Instaward intended to solve? | **CURRENT STATE (what's already live)**<br>UMBRAL is a living museum on Stellar where every visit pays the artist. A museum or gallery opens a short in-person exhibition. Visitors enter free and get a numbered "Estuve ahí" ("I was there") coin at the door. In front of a work that moves them they leave a **huella**: a few words and 5 USDC, which a Soroban contract splits in the same transaction, 35% to the artist, 35% to the venue and 30% to UMBRAL.<br>It runs on Stellar testnet today. The two Soroban contracts (the payments and the SEP-50 coin) are verified byte for byte against public releases (SEP-58) and covered by 128 contract tests and 174 web tests. UMBRAL already pays the network fees with fee-bump transactions, contract changes go through a public propose-and-wait step, and anyone can check every payment on [Cuentas claras](https://umbralmuseo.vercel.app/cuentas).<br>The code is open (MIT) at [github.com/jfacundoayala/umbral](https://github.com/jfacundoayala/umbral) and the app is at [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app). We are two co-founders in Resistencia, Chaco: Facundo Ayala (engineering and business) and Lucía Paz (design and frontend).<br><br>**THE GAP (what's missing)**<br>**1. One key runs the contracts.** A single admin key controls upgrades and settings, nobody has reviewed the contracts for security, and the artist share is a global setting: changing it would change works already on show.<br>**2. You need a crypto wallet to get in.** That stops almost everyone at a museum door. Our fee-bump covers people who bring a wallet, but a fee-bump cannot pay for a passkey account.<br>**3. Nobody outside the team has done the whole visit on a phone,** and we have not measured what a visit costs us on Stellar.<br><br>**WHY IT MATTERS**<br>An award-winning sculptor from Resistencia told us that many prize-winning sculptors cannot live from their work. People stand in front of it every day with no simple way to thank the artist with money, and venues have no transparent way to share what a show brings in.<br>Before a museum puts UMBRAL in front of its public, it needs rules that no single key can change and an entrance that works for anyone with a phone. Stellar has the pieces: Soroban for the split, USDC, native passkey signatures, OpenZeppelin Smart Account, a relayer, multisig and the anchor standards. This sprint puts them to work on the contracts we already deployed, on testnet only, and leaves open-source code that other venues and builders can reuse. |
| **Objective of This Instaward** | In one or two sentences, what will be true at the end of 30 days if this Instaward is successful? | In 30 days, on Stellar testnet, the contracts are run by a 2-of-3 multisig and have a published security review, and a visitor enters with their fingerprint or face, with no wallet and no XLM.<br>A reviewer can do the whole visit on a phone: get a coin, leave a huella in test USDC and see on Stellar Expert how one transaction splits it 35/35/30. |
| Example prompts for builders: What is currently preventing progress? What is unclear, missing, or unbuilt today? Why is this problem worth solving now? |  |  |

## 4. Scope of Work (30-Day Deliverables)

**Important guidance:** This scope must be achievable within **30 calendar days**. If the work feels larger, it should be reduced or split into more achievable phases.

### 4.1 In-Scope Deliverables

| Deliverable | Description (What will be built or produced?) | Why this matters |
|---|---|---|
| Deliverable 1 | **Soroban contracts: multisig admin, split fixed per work and security review**<br>**Split fixed per work.** The artist share is stored with each work when it is exhibited, so changing the general setting later does not touch works already on show.<br>**Bigger marks.** 5 USDC stays the minimum, and a visitor who wants their mark to weigh more can pay any higher amount. The whole amount splits 35/35/30 in the same transaction.<br>**2-of-3 multisig admin.** A testnet account with three signers on separate devices takes the admin role (`proponer_admin` / `aplicar_admin`). We carry out one full sensitive change signed by two of the three and write down the signing procedure.<br>**Venue-signed cap.** Each venue signs the most its own fund can pay per huella. Pending proposals appear on Cuentas claras with their date.<br>**Coin contract.** It emits the standard SEP-50 `mint` event, declares it (SEP-47) and reads an account's coins in pages.<br>**Tests and release.** Unit tests for each new rule and property tests on the split, in CI. The release carries SEP-58 build data and is verified byte for byte in the public workflow.<br>**Security review.** Both contracts read line by line against the Soroban security guides, static analysis, a STRIDE threat model with its data-flow diagram, and each finding fixed with a regression test. | Museums and artists need to know that no single person can change the rules or touch their balances.<br>What stays is an open Soroban example of a payment split with multisig and reproducible builds, plus the material the Soroban Audit Bank asks for. |
| Deliverable 2 | **Passkey smart accounts: enter without a wallet**<br>**Passkey account.** The visitor signs up and signs in with the fingerprint or face unlock of their phone (WebAuthn), with no seed phrase. The account is a smart wallet built on OpenZeppelin Smart Account.<br>**Relayer.** A fee-bump cannot cover a contract account, so a server function submits and pays the visitor's transactions through a relayer (OpenZeppelin Relayer, Stellar Channels), with limits per IP and per account and a daily ceiling. The passkey only signs the authorization.<br>**Coin and huella.** The visitor signs two actions with the passkey: receiving the coin at the door and leaving a huella. Artists and venues keep collecting with their wallet.<br>**Tests.** An end-to-end test of the flow in CI, checked by hand on one Android phone and one iPhone. | At a museum door almost nobody has a wallet.<br>With a passkey a visitor opens a Stellar account in seconds, without buying XLM, and the key stays on their phone. |
| Deliverable 3 | **The full visit on testnet, on a phone**<br>**(a) Door and gallery screens.** The venue scans the QR on the visitor's phone and hands over the coin; in the gallery, the QR next to a work leads to the huella in a few taps. Both built on shared interface components.<br>**(b) Public demo.** A demo exhibition on testnet that a reviewer can walk through on a phone, with a helper that gives them test USDC, and end-to-end tests of the whole visit in CI.<br>**(c) Closed test and costs.** A closed test with invited testers. From its transactions we publish what a visit costs UMBRAL on Stellar and what the artist, the venue and UMBRAL receive, with a short guide for builders who want to reuse the passkey entry or the split contract.<br>**(d) Anchor test.** Sign-in with SEP-10 (wallet accounts) and SEP-45 (passkey accounts) and a SEP-24 withdrawal against a testnet anchor, documented. | A museum has to see the visit work before it agrees to host one.<br>The demo is public, so anyone at Stellar can try it, and the costs and the guide stay in the repository for other builders. |
| **Out-of-Scope (Explicitly Not Included)**<br>List anything that might be assumed but is not included in this Instaward scope. |  |  |
| • Mainnet and any real money. Every account in this scope is a testnet account.<br>• Exhibitions or agreements with a real museum, gallery or artist.<br>• The external audit. We will request it from the Soroban Audit Bank with the review from Deliverable 1.<br>• Peso cash-out with a real anchor.<br>• Venues opening exhibitions on their own, and a native mobile app.<br>• Hosting, subscriptions, marketing, events, travel, legal fees or anything physical. |  |  |

### 4.2 Deliverable-Aligned Budget Request

| Requested Budget Amount | Rationale for Budget Request |
|---|---|
| **USD 5,000** | The USD 5,000 pays our own work on the three deliverables. Facundo leads the contracts and the server functions. Lucía builds the door and gallery screens, runs the closed test and the demo, and works with Facundo on testing and documentation across the three deliverables. Nothing else is charged to it.<br>**1. Soroban contracts hardened - USD 1,700 (34%)**<br>Artist share fixed per work and marks of any amount from 5 USDC up, with the split updated in every payment path - USD 350<br>2-of-3 Stellar multisig admin, a sensitive change signed by two of the three and a written signing procedure - USD 250<br>Venue-signed cap and pending proposals shown on Cuentas claras - USD 150<br>Coin contract: SEP-50 `mint` event, SEP-47 declaration and coins read in pages - USD 150<br>Unit and property tests on the split, running in CI - USD 200<br>Verifiable release (SEP-58, SEP-46/47), proposed, applied and verified byte for byte on testnet - USD 150<br>Line-by-line review of both contracts against the Soroban security guides - USD 200<br>Automated static analysis and triage of every warning - USD 100<br>STRIDE threat model with a data-flow diagram - USD 100<br>Fixes, with one commit and one regression test each - USD 50<br>**2. Passkey smart accounts on Stellar - USD 1,600 (32%)**<br>Account model prototype on OpenZeppelin Smart Account with a relayer, measuring cost per visitor and steps - USD 200<br>Passkey sign-up and sign-in in the web app - USD 400<br>Relayer route in a server function, with limits per IP and per account and a daily ceiling - USD 350<br>Coin and huella signed with the passkey - USD 350<br>End-to-end test in CI and a check on one Android phone and one iPhone - USD 300<br>**3. A full visit on Stellar testnet - USD 1,700 (34%)**<br>Shared interface components, door flow and gallery flow on the phone - USD 500<br>Demo exhibition, reviewer helper for test USDC and end-to-end tests of the whole visit in CI - USD 350<br>Closed test with invited testers, verification guide and demo video - USD 250<br>Cost per visit measured, simulation for an exhibition of 100 visitors and builder guide - USD 300<br>SEP-10, SEP-45 and SEP-24 against a testnet anchor, with the flow documented - USD 300<br>**Total: USD 5,000 (100%)**<br><br>The team can build and verify all of this alone: nothing depends on a museum, an auditor or another provider. If time runs short, the anchor test (3d) is the first thing we drop, and we will say so in the final report. |

## 5. 30-Day Execution Plan & Timeline

### 5.1 Weekly Breakdown

| Week | Planned Work | Expected Output |
|---|---|---|
| 14 - 20 Dec | Artist share fixed per work, marks of any amount from 5 USDC up, 2-of-3 multisig admin and venue-signed cap, with unit and property tests. SEP-50 `mint` event and paged coin list in the coin contract. Line-by-line security review of both contracts starts. Prototype of the passkey account model. | Verifiable release on testnet with tests green in CI; testnet transactions showing the multisig admin and a change signed by 2 of 3; account model chosen. |
| 21 - 27 Dec | Static analysis, STRIDE threat model and a fix for every finding. Passkey sign-up and sign-in, and the relayer route in a server function. | Security report and threat model published, one commit per finding closed; a passkey account created on testnet without XLM. |
| 28 Dec - 3 Jan | Coin and huella signed with the passkey, with the end-to-end test in CI. Shared components, door flow and gallery flow on the phone. Demo exhibition and reviewer helper. | A huella signed with a passkey on testnet from an account that never held XLM, with the fee paid by UMBRAL; the visit live on the public demo. |
| 4 - 12 Jan | End-to-end tests of the whole visit in CI. Closed test with invited testers. Costs measured and builder guide. Anchor test. Verification guide, demo video and the evidence listed in section 6. | CI green; closed-test results with transaction hashes; measured costs and builder guide; anchor flow documented; the evidence for all three deliverables. |

## 6. Evidence of Completion (Required)

**Important guidance:** Evidence should be clear, verifiable, and easy to review by the Ambassador Chapter Lead with minimal technical expertise.

### 6.1 Planned Evidence to Be Submitted

| Deliverable | Evidence Type<br>(link, repo, demo, screenshot, doc, tx hash, etc.) | Description |
|---|---|---|
| Deliverable 1 | GitHub release, CI run, testnet transaction hashes (Stellar Expert), report in the repository. | A GitHub release with a verifiable build (SEP-58) checked byte for byte in a public workflow run; tests passing in CI; testnet transactions showing the 2-of-3 multisig admin and a sensitive change signed by two of the three; a coin handed out with its SEP-50 `mint` event; and the security report and STRIDE threat model in `docs/auditorias/`, with one commit per finding closed. |
| Deliverable 2 | Demo video, testnet transaction hashes, live demo, repository links, CI run. | A walkthrough recorded on a phone of a visitor entering with their fingerprint or face, receiving the coin and leaving a huella; the testnet transaction hashes of an account that never held XLM, with the fee paid by UMBRAL; and the flow live at umbralmuseo.vercel.app for the reviewer to try. |
| Deliverable 3 | Live demo, CI run, testnet transaction hashes, docs in the repository, demo video. | A public URL where the reviewer walks through the demo exhibition on a phone and receives test USDC from the helper; a CI run of the whole visit; the transaction hashes of the closed test (we aim for at least 5 invited testers, each with a coin and a huella); the measured costs and the builder guide in `docs/`; and the anchor flow documented. |

### 6.2 Evidence Verification Checklist (For Ambassador Use)

For each deliverable, the Ambassador Chapter Lead will assess whether evidence is present and sufficient.

| Deliverable | Evidence Present | Evidence Partial | Evidence Missing | Comments |
|---|---|---|---|---|
| Deliverable 1 | ☐ | ☐ | ☐ |  |
| Deliverable 2 | ☐ | ☐ | ☐ |  |
| Deliverable 3 | ☐ | ☐ | ☐ |  |

## 7. Next-Step Alignment

### 7.1 Anticipated Next Step After Completion

After this Instaward, the most likely next step is:

☐ Apply to SCF Build Award  
☐ Continue development independently  
☑ Apply for a follow-on Instaward (if eligible)  
☐ Seek other ecosystem support  
☑ Other: mainnet and a first pilot exhibition in Resistencia come after this sprint, in a later Instaward or through the SCF Build Award.

## 8. Instawards Constraints Acknowledgement

By submitting this SOW, the Builder acknowledges:

☑ This scope will be completed within 30 days or less.  
☑ Instawards support execution, not open-ended exploration.  
☑ A project may receive no more than two follow-on Instawards.  
☑ Each Instaward is capped at $5,000.  
☑ Total Instawards funding may not exceed $15,000.

## 9. Submission Confirmation

Once finalized, this Statement of Work will be submitted by the Ambassador Chapter Lead via the Instawards Airtable submission form for review and approval.
