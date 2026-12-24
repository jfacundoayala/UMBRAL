<p align="center">
  <img src="app/public/og-umbral-2026.png" alt="UMBRAL. Beyond the tangible" width="720" />
</p>

<p align="center">
  <a href="https://umbralmuseo.vercel.app/demo"><img alt="Try the demo" src="https://img.shields.io/badge/Try_the_demo-A64F33?style=for-the-badge" /></a>&nbsp;
  <a href="#the-30-day-instawards-sprint"><img alt="Evidence by deliverable" src="https://img.shields.io/badge/Evidence_by_deliverable-3B3D28?style=for-the-badge" /></a>&nbsp;
  <a href="docs/instaward-sow.md"><img alt="Statement of Work" src="https://img.shields.io/badge/Statement_of_Work-6E6A55?style=for-the-badge" /></a>
</p>

# UMBRAL. When a work of art moves you, its artist gets paid in seconds.

A visitor stands in front of a work in a museum, writes a few words and leaves 5 USDC. A Soroban contract splits that payment in the same transaction, 1.75 for the artist, 1.75 for the museum and 1.50 for UMBRAL, with a public receipt anyone can check. The visitor signs with a fingerprint and never sees a wallet, a seed phrase or a fee.

[Website](https://umbralmuseo.vercel.app) · [Every transaction](docs/transactions.md) · [Latest release](https://github.com/jfacundoayala/umbral/releases/tag/contrato-10) · [Documentation](docs/README.md)

| Who | What they get |
|---|---|
| **The artist** | 1.75 USDC from every 5 USDC stamp left in an exhibition, to withdraw whenever they want |
| **The museum** | 175 USDC for every 100 stamps, and joining costs nothing |
| **The visitor** | Free entry, a numbered "I was there" seal and their name next to the work they backed |

Built in Resistencia, Chaco, Argentina, for FLAT 2026, the art and technology hackathon by BAF and Stellar. Selected for the Instawards (BAF × Stellar Argentina, December 2026).

## Try the demo in one minute

Use your phone. Everything runs on testnet with test funds, and nothing has to be installed.

1. Open **[umbralmuseo.vercel.app/demo](https://umbralmuseo.vercel.app/demo)**, tap "Entrar" (sign in) and then "Crear mi cuenta" (create my account). Your fingerprint or your face creates a Stellar account.
2. Tap "Llegué a la sala" (I arrived) and then "Recibir mi moneda" (receive my seal).
3. Tap "Ver la obra" (see the work) and "Cargar saldo gratis" (load free test balance).
4. Write a few words and tap "Firmar y pagar" (sign and pay). The public receipt shows one transaction that paid the artist, the venue and UMBRAL.

The app speaks Spanish because its first users are museums and visitors in Argentina. To try it with a wallet, open [the demo work](https://umbralmuseo.vercel.app/obra/ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e) and sign in with Albedo, which runs in the browser.

![UMBRAL on a phone. A work with its stamps, the exhibitions, what a museum earns and the split read live from the contract](docs/screenshots/phone-2026-12.jpg)

## The 30-day Instawards sprint

USD 5,000, 30 days, all on testnet. Three deliverables remove the three things that keep UMBRAL out of a museum. The approved plan is the [Statement of Work](docs/instaward-sow.md), and each promise has a link where it can be checked.

### Deliverable 1. Contracts no single key can touch

| What we promised | Where to check it |
|---|---|
| Artist's share fixed per work | [How it works](docs/contract.md) and [its tests](contrato/contracts/umbral/src/test.rs) |
| Stamps of any amount from 5 USDC up | [A 10 USDC stamp](https://stellar.expert/explorer/testnet/tx/6335cd2753a60e31950d3a7fe4872ec06f346d40d01eb0d6b2d2eb75143a5e07), with 3.50 for the artist, 3.50 for the venue and 3.00 for UMBRAL in one transaction |
| 2-of-3 multisig admin | It took over the [main contract](https://stellar.expert/explorer/testnet/tx/960cf03eb55e7e13406a5fd5b014a3ce0e9d117097c5ef0ef218ab448dbcbe25) and the [seal contract](https://stellar.expert/explorer/testnet/tx/9d4de1f4e29c7e35a51cebbb5ceced696341460e97d722683023031caecff491) on 17 Dec 2026 |
| A sensitive change signed by two of the three | contrato-10, installed on 18 Dec 2026 on the [main contract](https://stellar.expert/explorer/testnet/tx/3536fc06833f6e1f832405182827216310399fd03074cf9a2f408b16e713ea2b) and the [seal contract](https://stellar.expert/explorer/testnet/tx/6ca17f1382362807c8e788c00ceba6361b199e04923964e9e8844c8b6c211437), with [the signing procedure in writing](docs/multisig.md) |
| A cap on each room's fund, signed by its venue | [The transaction](https://stellar.expert/explorer/testnet/tx/3578299686bc874e5d007d92b511b45c48259b253d6af6d1d91f0c3b9a13eaa1) |
| Pending proposals in public view, with their date | [Open books](https://umbralmuseo.vercel.app/cuentas) |
| Seal contract to SEP-50 and SEP-47 | [The seal contract](docs/contract.md#the-i-was-there-nft-contract) |
| Unit and property tests in CI | [The workflow](.github/workflows/ci.yml) |
| A release verified byte for byte | [contrato-10](https://github.com/jfacundoayala/umbral/releases/tag/contrato-10), with public runs for the [main contract](https://github.com/jfacundoayala/umbral/actions/runs/49965275665) and the [seal contract](https://github.com/jfacundoayala/umbral/actions/runs/49965292148) |
| Security review, static analysis and threat model | [Review](docs/audits/week-1-review.md), [static analysis](docs/audits/static-analysis.md) and [STRIDE with its data-flow diagram](docs/audits/threat-model.md) |

### Deliverable 2. A Stellar account in one touch

| What we promised | Where to check it |
|---|---|
| Sign up and sign in with a fingerprint or a face, no seed phrase | [Live on the demo](https://umbralmuseo.vercel.app/demo) and described in [Passkey accounts](docs/passkeys-model.md) |
| An account that never held XLM, with the fee paid by UMBRAL | A phone account [created](https://stellar.expert/explorer/testnet/tx/da17db0a77565388c2d5ba054e2decbfb9f5bb701b6f76317f9ee8540e9d5d37), its [seal](https://stellar.expert/explorer/testnet/tx/19771b4df58320aa4250f581766dbeca49691897803cf41737bf88fd14b14dc9) and its [5 USDC stamp](https://stellar.expert/explorer/testnet/tx/b50d2f36069bee426ce1b3a59cc9cc1b51ba4d25750ff0b5b28bc1f8cb402760) |
| OpenZeppelin Relayer with Stellar Channels | [UMBRAL's own relayer](relayer/README.md) and [its receipts of 21 Dec 2026](docs/transactions.md#openzeppelin-relayer-with-channels-21-dec-2026), with a whole visit and five visitors at the same moment. Connected to the public demo since 23 Dec 2026, with [the receipts of that visit](docs/transactions.md#openzeppelin-relayer-on-the-public-demo-23-dec-2026) |
| Limits per connection, per account and per day | [The relayer rules](docs/passkeys-model.md#the-relayer-umbral-pays-how-not-to-lose-money) and [their tests](app/src/pruebas) |
| The whole visit with a phone account in CI | [The workflow](.github/workflows/ci.yml), job "Browser walkthroughs (desktop and phone)" |
| Server functions reviewed | [The second security review](docs/audits/week-2-review.md) |

### Deliverable 3. The whole visit, proven on a phone

In progress. It closes in the last week of the sprint, 4 to 12 January 2027.

| What we promised | Status |
|---|---|
| Door and gallery screens | Live. The [demo](https://umbralmuseo.vercel.app/demo) walks through both, and each work has [its label with a QR](https://umbralmuseo.vercel.app/placa/26f86b5afed31f2c262a0ec9257cdb4885eec337fcbc797616034ef3e4eb1ad3) |
| A public demo with a helper that gives test USDC | [Live](https://umbralmuseo.vercel.app/demo), with 10 test USDC a day per account |
| Anchor test with SEP-10, SEP-45 and SEP-24 | [Done and documented](docs/anchor.md), with a withdrawal completed from a passkey account |
| Measured costs, with a simulation for 100 visitors | [What a visit costs](docs/costs.md), from five whole visits with their receipts |
| Builder guide | [Ready](docs/builder-guide.md), to reuse the split contract and the sign-in with a fingerprint |
| Verification guide | [Ready](docs/verification.md), with what to open and what to look at for each deliverable |
| A closed test with at least five invited testers | Planned for January, with [its guide](docs/test-guide.md) ready |
| Demo video | It follows the closed test |

Other improvements shipped along the way are listed apart, outside the budget, in [Improvements beyond the approved scope](docs/beyond-the-scope.md).

## How it works

<p align="center">
  <img src="docs/screenshots/walkthrough.gif" alt="The visit on a phone in six steps: a museum opens its exhibition, visitors walk in free, a work and the stamps it received, a public receipt for every step, the split read live from the contract and the I was there seal" width="320" />
</p>

A museum or a gallery opens an **UMBRAL ABIERTO**, a short, in-person exhibition, free for anyone who walks in.

1. **The venue opens its room** and approves its artists. Each artist signs the split before joining, so nobody can add a work without its author.
2. **The visitor receives an "I was there" seal** at the door. One per person and per exhibition, numbered, and it cannot be sold or moved.
3. **In front of a work, the visitor leaves a stamp**, a few words and 5 USDC or more.
4. **The contract splits it in the same transaction.** Inside an exhibition, 35% to the venue, 35% to the artist and 30% to UMBRAL. Outside an exhibition, 65% to the artist and 35% to UMBRAL. The contract never lets the artist get less than 30%.
5. **Everyone withdraws whenever they want**, straight to their own account. No function lets the admin move those balances.

People who cannot be there take part from their phone. The server publishes a stamp only after checking on-chain that it was paid and that the text is the one that was signed.

<p align="center">
  <img src="docs/screenshots/label-in-room.jpg" alt="Design of the printed UMBRAL artwork label next to a textile work, with a QR that opens the work on the visitor's phone" width="720" />
</p>

<details>
<summary><strong>Every page of the demo</strong></summary>

| Page | What it shows |
|---|---|
| [Home](https://umbralmuseo.vercel.app/) | For museums, galleries and art events |
| [For venues](https://umbralmuseo.vercel.app/instituciones) | What a museum or gallery earns, modeled from 50 to 500 stamps |
| [What UMBRAL is](https://umbralmuseo.vercel.app/que-es) | The full idea |
| [Exhibitions](https://umbralmuseo.vercel.app/exposiciones) and [UMBRAL ABIERTO](https://umbralmuseo.vercel.app/umbral-abierto) | Each exhibition with its people, its seals and what its artists raised |
| [All works](https://umbralmuseo.vercel.app/obras) | The full collection |
| [Exhibit a work](https://umbralmuseo.vercel.app/abrir) | An artist uploads a work |
| [My earnings](https://umbralmuseo.vercel.app/cobrar) | The artist withdraws what they earned |
| [My collection](https://umbralmuseo.vercel.app/coleccion) and [Seal No. 1](https://umbralmuseo.vercel.app/sello/1) | Each person's "I was there" seals |
| [Open books](https://umbralmuseo.vercel.app/cuentas) | Prices and split read live from the contract |
| [2-minute walkthrough](https://umbralmuseo.vercel.app/recorrido) | The whole visit in four steps, each with a public receipt |
| [Feedback](https://umbralmuseo.vercel.app/opinion) | Tell us what you think |

</details>

## Why it matters

58% of visual artists in Argentina cannot live on what their art earns ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)). Visitors look, feel something and leave with no way to give anything back to the person who made the work.

Resistencia is Argentina's National Capital of Sculpture by law ([Law 26,157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm)), with more than 700 sculptures in its streets. Its 2026 Biennial drew [more than 1.6 million people](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). If 1% of an audience that size left a stamp, it would be 16,000 payments and 80,000 USDC, with 28,000 of them for the artists. The sources are in [The Biennial in numbers](docs/biennial-in-numbers.md).

## Why Stellar

A 5 USDC payment only makes sense where it costs cents and settles in seconds. Stellar has USDC [issued by Circle](https://www.circle.com/usdc) and a network of anchors to cash out into local money. UMBRAL pays the network fee of each stamp, between 2 and 12 US cents in the visits we measured ([What a visit costs](docs/costs.md)).

| Stellar component | What for |
|---|---|
| Soroban | One contract charges and splits every stamp, another hands out the seals |
| USDC | Every price, so artists and museums know what they earn |
| Passkey smart accounts and OpenZeppelin Relayer | A visitor signs with a fingerprint and never needs XLM |
| Stellar Wallets Kit | For those who already have a wallet |
| SEP-10, SEP-45 and SEP-24 | Sign in to an anchor and withdraw |
| SEP-50 and SEP-47 | Seals in the standard format that wallets and explorers expect |
| SEP-58 | Anyone can check that the code on-chain is the code in this repository |

What UMBRAL brings back is dollar payments made by people outside crypto, new accounts opened at a museum door and an open-source split that pays three parties in one transaction, ready to fork.

## Business model

**The customer is the venue.** Joining is free. The venue brings the audience, the room and the works, and UMBRAL brings the seal, the payments and the split.

| Stamps in one exhibition | Venue (35%) | Artists (35%) | UMBRAL (30%) | Total |
|---|---|---|---|---|
| 100 | 175 USDC | 175 USDC | 150 USDC | 500 USDC |
| 500 | 875 USDC | 875 USDC | 750 USDC | 2,500 USDC |

The figures are a model, not results. More detail, and how UMBRAL compares with museum guides, donations and attendance badges, in [the business model](docs/business-model.md).

## The people we listened to

| Who | What happened | What we changed or confirmed |
|---|---|---|
| **Ariel Coronel González**, Centro Cultural Leopoldo Marechal, works with Resistencia's public museums and the Night of Museums | Told us visitors want a unique piece to keep from every visit, and pointed us to the Museo del Hombre Chaqueño and the Museo Chelaalapi as natural first museums | Every visitor gets a numbered seal, and each deal is with one museum, with its own identity and seal |
| An award-winning sculptor from Resistencia | Told us most prize-winning sculptors cannot make a living from their art | Confirms the problem and brings the stamps to each sculptor |
| **[Daniela Oviedo](https://www.linkedin.com/in/danioviedo/)**, head of communications at Fundación arteba from 2017 to 2024, now general coordinator at MH Live (FUTCON) | Loved the idea at a time when artists need new income. Told us independent art fairs are growing, and that she can connect us with fairs in Buenos Aires and Chaco | Fairs join museums as venues for UMBRAL. A well-made artwork label with its QR and online support are enough, with no one from our team on site |
| Friends who tested the app | Found the first version hard to follow | The whole visit on a phone is Deliverable 3 of the Instawards sprint |
| **Daniela Henao** and **Darío Sánchez**, art and technology mentors in the virtual mentoring of FLAT Mendoza 2026 | Mentored the project and advised us to sell to museums and the Biennial, and to keep the technology out of sight | The museum became the customer and the web uses no technical words |

## Architecture

```mermaid
flowchart LR
  P["Visitor"] --> W["UMBRAL web<br/>React + Vite"]
  W -- "signs with a fingerprint" --> F["Server functions<br/>rules and limits"]
  W -- "signs with a wallet" --> F
  F -- "pays the fee and sends" --> R["Stellar RPC"]
  R --> U["UMBRAL contract<br/>charges and splits"]
  R --> S["Seal contract<br/>I was there"]
  U --> T["USDC / XLM"]
  S -- "who arrived" --> U
  F -- "after checking the payment" --> B[("Supabase<br/>texts and photos")]
```

The database keeps the content and the network keeps its hash, so nobody can change a stamp without it showing. Diagrams of every flow are in [the full project](docs/project.md#4-architecture).

## Contracts on testnet

| Contract | Id | What it holds |
|---|---|---|
| UMBRAL | [`CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) | Works, stamps, exhibitions, splits and balances of artists and venues |
| "I was there" seals | [`CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB) | One seal per person and per exhibition, which cannot be transferred |

Both run [contrato-10](https://github.com/jfacundoayala/umbral/releases/tag/contrato-10), installed on 18 Dec 2026 with two of the three admin signatures, and GitHub shows both builds as verified. Every code or split change is proposed on-chain first and shown in public. The notice period is 7 days on mainnet, and testnet has no wait so changes can be tested right away. [How to check the code yourself](docs/stellar-expert.md).

## Quality and security

- **Contracts.** 177 tests, 144 for the main contract and 33 for the seals, with property tests on the split.
- **Web.** 340 tests and 56 end-to-end runs in the browser, 40 of the site on desktop, Android and Safari's engine, and 16 of the whole visit with a phone account. All of it runs in [CI](.github/workflows/ci.yml).
- **Security.** Two written reviews with every finding and what was done about it, static analysis with Clippy and Scout, and a STRIDE threat model, all in [docs/audits](docs/audits/README.md). They are our own reviews. An external audit comes before real money.

## Live today and sample content

| Live on testnet | Sample content, labeled on screen |
|---|---|
| Both contracts, with every payment, split and seal | The money is test money. Nothing is charged in real dollars |
| 7 exhibitions open with the 35/35/30 split | The exhibitions, their works, their 29 seals and the attendance they show |
| Passkey accounts, with the network fee paid by UMBRAL | The museums and the Biennial. The exhibitions are designed for those places and ready for a pilot |

## Run it

**The web**, against the contracts already deployed on testnet. Nothing to configure.

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm test           # 340 tests
npx playwright install chromium webkit && npm run e2e:web   # 40 end-to-end runs of the site
npx playwright test -c playwright.celular.config.ts         # 16 of the whole visit with a phone account
```

**The contracts** (Rust with `wasm32v1-none` and [stellar-cli](https://developers.stellar.org/docs/tools/cli) 30)

```bash
cd contrato
cargo test                     # 177 tests across both contracts
stellar contract build --locked
```

Deployment, database and server functions are in [the contract](docs/contract.md) and [the architecture](docs/architecture.md).

## What comes next

Only the sprint has committed deliverables. The rest is our direction, and each stage will have its own plan and funding.

1. **The Instawards sprint on testnet**, described above.
2. **An external security audit**, and then the first exhibition with a museum.
3. **The 2028 Biennial**, its 40th anniversary edition, with stamps to every sculptor while they carve in the open.
4. **Night of Museums and gallery events** across Chaco and northeast Argentina, then Argentina's main art hubs and Latin America, city by city.

We do not launch a tradable token and we do not sell fractions of works.

## AI and prior work

All of UMBRAL was built for this project. The first commit is from 27 Nov 2026, during FLAT 2026, and every change since then is in the public history. The open-source libraries it uses are listed in `app/package.json` and `contrato/Cargo.toml`.

We work with paid subscriptions to AI tools from several companies and choose the best one for each task, and we review every change. For the Instawards deliverables we use [Claude Code](https://claude.com/claude-code), [Codex](https://openai.com/codex) and [Grokbot](https://grok.com). [Stellar Raven](https://raven.stellar.org) helps us with Stellar research. [Devin](https://devin.ai) did a read-only review on 5 Dec 2026, before the sprint.

## Team

Two people from Resistencia, Chaco, who build UMBRAL and talk to museums and artists themselves.

**Juan Facundo Ayala**, engineering and sales. Tier 1 Stellar Ambassador. He has competed and built across Stellar hackathons in Latin America and founded [chaco.dev](https://chaco.dev.ar), a developer community in Chaco.

**Lucía Paz**, design, art and sales. She drew the identity, every screen and every seal, and brings her own contacts in the art world.

UMBRAL is also on [Stellar Apex](https://stellarapex.org/projects/0d994f67-f13f-47eb-8e7d-9ab767ea9150). How we protect visitors and their data is in the [terms of use](docs/terms.md) and the [privacy policy](docs/privacy.md).

**Open source under the [MIT license](LICENSE).** Use it, copy it and improve it. Only the UMBRAL logo is reserved ([LOGO.md](LOGO.md)).
