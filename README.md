<p align="center">
  <img src="app/public/og-umbral-2026.png" alt="UMBRAL. Beyond the tangible" width="720" />
</p>

<p align="center">
  <a href="https://umbralmuseo.vercel.app"><img alt="Live demo" src="https://img.shields.io/badge/demo-live-3B3D28?style=for-the-badge" /></a>
  <a href="docs/instaward-sow.md"><img alt="Instawards 30-day sprint" src="https://img.shields.io/badge/Instawards-30--day%20sprint-A64F33?style=for-the-badge" /></a>
  <a href="https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72"><img alt="Contract on Stellar testnet" src="https://img.shields.io/badge/Stellar-testnet-D6CDB7?style=for-the-badge&labelColor=3B3D28" /></a>
  <a href="#contracts-on-testnet"><img alt="Two Soroban contracts" src="https://img.shields.io/badge/Soroban-2%20contracts-3B3D28?style=for-the-badge" /></a>
  <a href="#quality-and-security"><img alt="Tests" src="https://img.shields.io/badge/tests-211%20web%20%C2%B7%20158%20contracts%20%C2%B7%2027%20e2e-6E6A55?style=for-the-badge" /></a>
</p>

# UMBRAL. When a work of art moves you, its artist gets paid in seconds.

> A visitor stands in front of a work in a museum, writes a few words and leaves 5 USDC. Seconds later 1.75 USDC is in the artist's balance, 1.75 USDC in the museum's and 1.50 USDC in UMBRAL's, with a public receipt anyone can check. Entry is free, joining costs a museum nothing and the artist never gets less than 30%. It runs on Stellar, and nobody has to see it.

| Who | What they get |
|---|---|
| **The artist** | 1.75 USDC from every 5 USDC mark, in seconds, to withdraw whenever they want. Today a Biennial sculptor is paid once |
| **The museum** | 175 USDC for every 100 marks left in its exhibition, and joining costs nothing |
| **The visitor** | Free entry, a numbered "I was there" coin and their name next to the work they backed |
| **Every payment** | About 4 US cents in network fees, paid by UMBRAL, and a public receipt |

**The problem.** Argentine art is running out of money. Spending on INCAA, the national film institute, fell 49.1% in real terms in 2024, and its support for film production fell 81.8% against 2023 ([Chequeado](https://chequeado.com/el-explicador/radiografia-del-cine-argentino-en-la-era-milei-4-datos-para-entender-el-tema/)). 58% of visual artists in Argentina cannot live on what their art earns ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)). Most artists work alone, and invoicing a client or getting paid from abroad is slow and costly. Visitors look, feel something and leave with no way to give anything back to the person who made the work.

**The city that proves it.** Resistencia, Chaco, is Argentina's National Capital of Sculpture by law ([Law 26,157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm)). More than 600 sculptures stand in its streets, and each Biennial sculptor is paid a fee once ([Chaco Biennial](https://bienaldelchaco.org/2026/en-el-dia-del-escultor-chaqueno-presentaron-museo-a-cielo-abierto-la-nueva-plataforma-digital-del-patrimonio-escultorico-de-resistencia/)). The 2026 Biennial drew [more than 1.6 million people](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). **If just 1% left a mark, that is USD 80,000 in USDC on Stellar. USD 28,000 for the sculptors, USD 28,000 for the Foundation and USD 24,000 to run UMBRAL, split on the spot.** At 5% it is USD 400,000 and 80,000 USDC payments in one week.

**The Biennial in numbers** ([details and sources](docs/biennial-in-numbers.md))

| | |
|---|---|
| Audience 2026 | More than 1.6 million people, and 53.7 million digital impressions in 147 countries |
| Sculptors | 393 valid applications from 70 countries, 10 selected from 10 countries |
| Economy (2024) | ARS 7 billion in direct spending, hotels 100% full and 27.5% more revenue in related businesses |
| Hotels 2026 | 90% occupancy in Resistencia, with stays of 5 to 7 nights |
| What a sculptor earns | A USD 6,000 fee, paid once. With UMBRAL at 1% of the audience, 2,800 USDC more for each one |

![The UMBRAL home page. A venue opens its exhibition, visitors walk in free with the "I was there" coin and every mark pays the artist](docs/screenshots/home-2026-12.jpg)

**Built in Resistencia, Chaco, Argentina.** Built for FLAT 2026, the art and technology hackathon by BAF and Stellar. Applying to the Instawards (BAF × Stellar Argentina, December 2026).

**Contents** · [The visit in 30 seconds](#the-visit-in-30-seconds) · [Try the demo](#try-the-demo-in-one-minute) · [Links](#links) · [How it works](#how-it-works) · [Why Stellar](#why-stellar) · [Business model](#business-model) · [Architecture](#architecture) · [Run it](#run-it) · [Contracts](#contracts-on-testnet) · [Quality](#quality-and-security) · [Instawards sprint](#the-30-day-instawards-sprint) · [Roadmap](#what-comes-next) · [Glossary](docs/glossary.md) · [AI and prior work](#ai-and-prior-work) · [Team](#team)

## The visit in 30 seconds

<p align="center">
  <img src="docs/screenshots/walkthrough.gif" alt="The visit on a phone in six steps: a museum opens its exhibition, visitors walk in free, a work and the marks it received, a public receipt for every step, the split read live from the contract and the I was there coin" width="320" />
</p>

<p align="center">
  <img src="docs/screenshots/label-in-room.jpg" alt="Design of the printed UMBRAL label next to a textile work, with a QR that opens the work on the visitor's phone" width="820" />
</p>

<p align="center"><em>The label design: the museum prints it, the visitor scans it and leaves their mark.</em></p>

## Try the demo in one minute

1. Open [the demo work](https://umbralmuseo.vercel.app/obra/ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e). It sits in an exhibition that is open on testnet with a 35/35/30 split.
2. Tap "Entrar y dejar mi huella" (sign in and leave my mark). With no wallet, pick Albedo, which runs in the browser. A new account gets free test funds with one tap.
3. Write a few words, pick "Saldo de prueba (gratis)" (free test balance) and confirm.
4. Tap "Ver el comprobante público" (see the public receipt). One transaction paid 35% to the artist, 35% to the venue and 30% to UMBRAL.

The app speaks Spanish because its first users are museums and visitors in Argentina. The home page has the same guide under "Probá la demo".

![UMBRAL on a phone. A work with its marks, the exhibitions, what a museum earns and the split read live from the contract](docs/screenshots/phone-2026-12.jpg)

## Links

| | |
|---|---|
| **Live demo** | **[umbralmuseo.vercel.app](https://umbralmuseo.vercel.app)**. Home for venues → [UMBRAL ABIERTO exhibitions](https://umbralmuseo.vercel.app/umbral-abierto) → each work with its marks → [Open books](https://umbralmuseo.vercel.app/cuentas), with the split read live from the contract. Free to browse, no account needed |
| Contracts | **UMBRAL** [`CDYPDVAV…HK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) and **"I was there" coins** [`CBHTT5RS…ZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB), Soroban on testnet. Reproducible builds verified with SEP-58 in public runs for the [UMBRAL contract](https://github.com/jfacundoayala/umbral/actions/runs/47659931068) and the [coins](https://github.com/jfacundoayala/umbral/actions/runs/47490905747), both "Verified" on GitHub, from releases [contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) and [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) |
| On-chain demo | **A full exhibition with the 35/35/30 split.** [The museum opens its room](https://stellar.expert/explorer/testnet/tx/6845273a101dd3a0e9811524f3e2424c2db34bdb68e9ce13ce2cc24efcd23c7c) → [UMBRAL opens the exhibition with 35% for the venue](https://stellar.expert/explorer/testnet/tx/614f8a199bb47befc397686356c474fb605f82ae4a83a5cee5e414679c772307) → [the artist signs the split](https://stellar.expert/explorer/testnet/tx/0b4cc2849c8f56b41b00ed7bded6c481b51cebb7c2bc54cfe8c1a831056f217a) → [exhibits the work](https://stellar.expert/explorer/testnet/tx/bc100a34b0cf07d2511d9447fd8c6c47b0b4b040e1e7f99b00e6ff235e4b7706) → [one mark split in the same payment, 35% venue, 35% artist, 30% UMBRAL](https://stellar.expert/explorer/testnet/tx/a890895a31404dbdbafe3e9efcd2e178347096e165a73ab0d599c1378a15d833) → [the museum withdraws](https://stellar.expert/explorer/testnet/tx/7d27a29e1f8135cc611f15b906b6f9d5dec28e0389b357c008bc7ae1f6dad769) and [the artist withdraws](https://stellar.expert/explorer/testnet/tx/faad68eba5ce00cae9db74b1da5feee958a45945a7f7840cdb34e2323b6a6429). **Every sample exhibition is open with the 35/35/30 split**, approved by its museum and signed by each of its artists, including the demo work, *Trama de algodón*, at the Museo del Hombre Chaqueño ([UMBRAL opens it](https://stellar.expert/explorer/testnet/tx/df85b8b98a7a4fae5c0392b7f12566ef7a9179516c319219c1c1b999790b7ed5)). **The "I was there" coin.** [The event is enabled](https://stellar.expert/explorer/testnet/tx/2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403) → [the venue hands out coin No. 1](https://stellar.expert/explorer/testnet/tx/d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae). **Outside an exhibition**, [a mark split 65/35](https://stellar.expert/explorer/testnet/tx/c86ca354db1c63b2bce7e77b50aadb1d32740ece669c59216bbf3ef097e8af57). Every transaction is listed in [`docs/transactions.md`](docs/transactions.md) |
| **Repository** | **[github.com/jfacundoayala/umbral](https://github.com/jfacundoayala/umbral)**, open source under the MIT license |
| A coin, no wallet needed | [Coin No. 1](https://umbralmuseo.vercel.app/sello/1) |
| **2-minute walkthrough** | **[umbralmuseo.vercel.app/recorrido](https://umbralmuseo.vercel.app/recorrido)**. The four steps of the visit, each with its page and its public receipt |
| **Instawards sprint** | The 30-day plan on testnet, three deliverables and USD 5,000: [`docs/instaward-sow.md`](docs/instaward-sow.md) |
| Stellar Apex | [UMBRAL on Stellar Apex](https://stellarapex.org/projects/0d994f67-f13f-47eb-8e7d-9ab767ea9150), approved |
| Full project | Problem, solution, architecture diagrams, contracts and roadmap in [`docs/project.md`](docs/project.md). Business model in [`docs/business-model.md`](docs/business-model.md) |

### Every page of the demo

| Page | What it shows |
|---|---|
| [Home](https://umbralmuseo.vercel.app/) | For museums, galleries and art events, with the one-minute demo |
| [For venues](https://umbralmuseo.vercel.app/instituciones) | What a museum or gallery earns, modeled from 50 to 500 marks |
| [What UMBRAL is](https://umbralmuseo.vercel.app/que-es) | The full idea, for museums and the Biennial |
| [Exhibitions](https://umbralmuseo.vercel.app/exposiciones) | The UMBRAL ABIERTO exhibitions |
| [UMBRAL ABIERTO](https://umbralmuseo.vercel.app/umbral-abierto) | Each exhibition with its people, its coins and what its artists raised |
| [All works](https://umbralmuseo.vercel.app/obras) | The full collection |
| [A work with its marks](https://umbralmuseo.vercel.app/obra/ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e) | One work, its thread of marks and the split read live from the contract |
| [The QR plaque](https://umbralmuseo.vercel.app/placa/26f86b5afed31f2c262a0ec9257cdb4885eec337fcbc797616034ef3e4eb1ad3) | The plaque that hangs next to the work in the room |
| [Exhibit a work](https://umbralmuseo.vercel.app/abrir) | An artist uploads a work |
| [Sign in](https://umbralmuseo.vercel.app/entrar) | Connect a wallet and see your UMBRAL |
| [My earnings](https://umbralmuseo.vercel.app/cobrar) | The artist withdraws what they earned |
| [My collection](https://umbralmuseo.vercel.app/coleccion) | Each person's "I was there" coins |
| [Coin No. 1](https://umbralmuseo.vercel.app/sello/1) | One coin, no wallet needed |
| [Open books](https://umbralmuseo.vercel.app/cuentas) | Prices and split read live from the contract |
| [2-minute walkthrough](https://umbralmuseo.vercel.app/recorrido) | The whole visit in four steps, each with a public receipt |
| [Feedback](https://umbralmuseo.vercel.app/opinion) | Tell us what you think |
| [Terms of use](https://umbralmuseo.vercel.app/terminos) and [Privacy policy](https://umbralmuseo.vercel.app/privacidad) | |

## How it works

A museum, a gallery or the Biennial opens an **UMBRAL ABIERTO** with us. It is a short, in-person exhibition, open to anyone who walks in.

1. **The venue opens its room** (`abrir_sala`) and UMBRAL opens the exhibition with the agreed share (`abrir_muestra`). The venue approves its artists (`aprobar_artista`) and each artist signs the split before joining (`aceptar_muestra`). Nobody can add a work without its author's signature or join an exhibition the venue did not approve.
2. **Visitors walk in free.** At the door the venue scans the visitor's code and mints the **"I was there"** coin (`emitir`). One per person and per exhibition, numbered, with the venue's design. It cannot be sold or moved. It proves you were there.
3. **In front of a work, the visitor leaves a mark** (`comentar`) on the work the artist exhibited (`dejar_huella`). A few words about what they felt and 5 USDC. One mark on every work that moves them.
4. **The contract splits it in the same transaction.** Inside an exhibition, 35% to the venue, 35% to the artist and 30% to UMBRAL. Outside an exhibition, 65% to the artist and 35% to UMBRAL. The artist never gets less than 30%, and the contract enforces it.
5. **Everyone withdraws whenever they want**, straight to their own account. No function lets the admin move those balances, and every code change is announced on-chain first: 7 days ahead on mainnet. On testnet the new contracts (contrato-9) are deployed with no wait, so changes can be tested right away; the contract running on testnet today still has a 24-hour notice until it is replaced.

People who cannot be there take part from their phone with a mark or a free-amount gift (`apoyar`), 65% to the artist and 35% to UMBRAL. The server publishes a mark only after it checks on-chain that it was paid and that the text is the one that was signed.

**Live on testnet today**
- **7 UMBRAL ABIERTO exhibitions** designed for museums in Resistencia, with **29 coins** handed out, each with its receipt.
- **All 7 exhibitions open with the 35/35/30 split**, each approved by its venue and signed by its artists, ready for anyone to try.
- The whole visit works from the web. Browse, exhibit, leave a mark, give, withdraw and receive the coin at the door.
- **128 contract tests**, **174 web tests** and **27 end-to-end runs** in the browser, on phone and desktop.
- Split, prices and receipts **read live from the contract** in [Open books](https://umbralmuseo.vercel.app/cuentas).
- **Network fees paid by UMBRAL.** A server function sponsors every visitor action, capped at 3,000 actions a day and 60 per account. A mark costs UMBRAL about 4 US cents.

## Why Stellar

| Question | Answer |
|---|---|
| Who distrusts whom? | An artist has no reason to trust that a museum or a platform will pay them their share. Today that share is negotiated behind closed doors and paid late |
| What event triggers something on-chain? | Every mark, every gift, every arrival at an exhibition and every coin handed out is a signed transaction |
| What if someone lies? | Nobody can withdraw someone else's balance, publish without paying, add a work without its author's signature or get the coin of an exhibition they did not attend. A rule change is announced and applied only after the notice period |
| Who pays and how much? | The visitor pays 5 USDC per mark. The contract splits it on the spot, 1.75 to the venue, 1.75 to the artist and 1.50 to UMBRAL |

Stellar is where a 5 USDC payment makes sense for an artist in Resistencia. It costs a fraction of a cent, settles in seconds, has USDC issued by Circle and a network of anchors to cash out into pesos across Latin America. Without Stellar, a mark would be an anonymous card donation that pays fees, takes days and reaches the institution, not the artist.

### Why USDC

Every price in UMBRAL is in **USDC**, the digital dollar [issued by Circle](https://www.circle.com/usdc) and redeemable 1:1 for US dollars. A mark is 5 USDC and exhibiting a work on the web is 10 USDC, so artists and museums know what they earn without following the price of XLM.

We chose it because it is the stablecoin people on Stellar already know. It is the largest one on the network, with about 443 million USDC in circulation, more than six times the next one ([DefiLlama](https://defillama.com/stablecoins/stellar), 16 Dec 2026). Circle has issued it natively on Stellar [since February 2021](https://stellar.org/press/usdc-is-live-on-the-stellar-network). On testnet, UMBRAL uses [Circle's test USDC](https://developers.circle.com/stablecoins/usdc-contract-addresses), which has no real value.

### What UMBRAL brings to Stellar

- **Real USDC volume, not speculation.** Every mark is a dollar payment made by someone outside crypto. One Biennial at 1% is 16,000 payments and 80,000 USDC.
- **New users from the museum door.** Every "I was there" coin lives in a Stellar account and UMBRAL already pays the network fee. With passkeys, part of the Instawards sprint, every visitor leaves with a Stellar account without ever seeing a seed phrase.
- **Balances that stay on the network.** Artists and venues hold USDC in the contract and cash out through an anchor when they choose. More anchor use in Argentina and the region.
- **A reusable payment split.** An open-source Soroban contract that pays three parties in one transaction, ready for any builder to fork.
- **A model every city can copy.** Museums, galleries, fairs and festivals, each with its own coin and its own people. Resistencia first, then Latin America.

| Stellar component | What for |
|---|---|
| Soroban contract (soroban-sdk 30) | Charges every mark and splits it in one transaction, with a 30% floor for the artist |
| Second Soroban contract | The "I was there" coin, one per person and per exhibition, minted only by the venue |
| USDC (and test XLM) | The payment, in digital dollars issued by Circle |
| Stellar Wallets Kit | Each person picks their wallet, with Spanish labels |
| Message signing (SEP-53) | Save favorites and sign the QR plaque at no cost |
| Verifiable builds (SEP-58) | Anyone can check that the code on-chain is the code in this repository |

## Business model

**The customer is the venue.** Joining is free. The venue brings the audience, the room and the works. UMBRAL brings the coin, the payments and the split. Exhibiting a work in an in-person UMBRAL ABIERTO is free for the venue and its artists. An artist pays 10 USDC only to show a work on the web, outside an in-person exhibition.

| Marks in one UMBRAL ABIERTO | Venue (35%) | Artists (35%) | UMBRAL (30%) | Total |
|---|---|---|---|---|
| 50 | 87.50 USDC | 87.50 USDC | 75 USDC | 250 USDC |
| 100 | 175 USDC | 175 USDC | 150 USDC | 500 USDC |
| 200 | 350 USDC | 350 USDC | 300 USDC | 1,000 USDC |
| 500 | 875 USDC | 875 USDC | 750 USDC | 2,500 USDC |

**A mark is new money.** Today a sculpture in the street or a painting in a room earns its author nothing after the prize or the sale. With UMBRAL every person who is moved adds to it. A 5 USDC mark leaves 1.50 USDC to UMBRAL and costs about 4 cents in network fees, so UMBRAL keeps over 35 times what the network charges. No ads and no selling data. More detail in [`docs/business-model.md`](docs/business-model.md).

## How we compare

| | What it offers | What it lacks next to UMBRAL |
|---|---|---|
| **Smartify, Bloomberg Connects** | Museum guides for visitors | No income for the artist |
| **QR or card donations** | Visitors donate in the room | The money goes to the institution, the artist is not paid and the donor is not named |
| **POAP and similar** | Attendance badges | No payment and no split, neither the artist nor the venue earns |
| **Art NFT platforms** | Sales of digital works | They sell the work. UMBRAL sells neither the work nor the coin |

**Only UMBRAL brings it all together.** A free attendance coin that only the venue hands out in person, a paid message that names who stood by the work, an automatic public split with a floor for the artist, and nothing to install to look around.

## We listened before we built

| Who | What happened | What we changed or confirmed |
|---|---|---|
| A cultural manager who works with Resistencia's public museums and the Night of Museums | Told us visitors want a unique piece to keep from every visit, and pointed us to the Museo del Hombre Chaqueño and the Museo Chelaalapi as natural first venues | Every visitor gets a numbered coin, and each deal is with one museum, with its own identity and coin |
| An award-winning sculptor from Resistencia | Told us most prize-winning sculptors cannot live from their art | Confirms the problem and shapes the marks to each sculptor at the Biennial |
| Friends who tested the app | Found the first version hard to follow | The whole visit on a phone is Deliverable 3 of the Instawards sprint |
| Art and technology mentors from the chapter | Audited the project in two coaching sessions and told us to sell to museums and the Biennial, and to keep the technology out of sight | The venue became the customer and the web uses no technical words |

## Architecture

```mermaid
flowchart LR
  P["Visitor"] --> W["UMBRAL web<br/>React + Vite"]
  W -- "signs" --> K["Stellar Wallets Kit"]
  W --> R["Stellar RPC"]
  R --> U["UMBRAL contract<br/>charges and splits"]
  R --> S["Coin contract<br/>I was there"]
  U --> T["USDC / XLM"]
  S -- "who arrived" --> U
  W --> B[("Supabase<br/>texts and photos")]
  F["Server functions"] -- "check the payment" --> R
  F --> B
```

Every payment is split inside the contract in the same transaction. The database keeps the content and the network keeps its hash, so nobody can change a mark without it showing. Diagrams of every flow in [`docs/project.md`](docs/project.md#4-architecture).

## Run it

**The web**, against the contracts already deployed on testnet. Nothing to configure.

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm test           # 174 tests
npx playwright install chromium && npm run e2e:web   # 27 end-to-end runs in the browser
```

**The contracts** (Rust with `wasm32v1-none` and [stellar-cli](https://developers.stellar.org/docs/tools/cli) 30)

```bash
cd contrato
cargo test                     # 128 tests across both contracts
stellar contract build --locked
```

Deployment, database and server functions in [`docs/contract.md`](docs/contract.md), [`docs/architecture.md`](docs/architecture.md) and [`docs/mainnet.md`](docs/mainnet.md).

## Live today and sample content

| Live on testnet | Sample content (and labeled on screen) |
|---|---|
| Both Soroban contracts, with every payment, split and coin on testnet | The money is test money. Nothing is charged in real dollars |
| The split in one transaction, all 7 exhibitions open with 35/35/30 on the current contract and the 30% floor for the artist | The 7 exhibitions, their works and their 29 coins |
| The "I was there" coin minted by the venue's account | The museums and the Biennial. The exhibitions are designed for those places and ready for a pilot |
| Interviews with a cultural manager and a sculptor | The attendance shown in the exhibitions |

## Contracts on testnet

| Contract | Id | What it holds |
|---|---|---|
| UMBRAL | [`CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) | Works, marks, exhibitions, splits and balances of artists and venues |
| "I was there" coins | [`CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB) | One coin per person and per exhibition, which cannot be transferred |

Every code or split change is proposed on-chain and applied only after the notice period, in full view: 7 days on mainnet. On testnet, from contrato-10 on, there is no wait, so changes can be tested right away; until it is installed, the testnet contracts keep their 24-hour notice. New versions are built reproducibly from their published code. [contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) for the coins and [contrato-6](https://github.com/jfacundoayala/umbral/releases/tag/contrato-6) for the main contract were installed on 5 Dec 2026 and verified byte for byte in public runs. Since that day the artist gets 65% outside an exhibition. On 6 Dec 2026 the next version, [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7), went live (the museum approves its artists) and UMBRAL's share moved to a treasury separate from the admin account. An automated job checks every 6 hours that no unannounced proposal appears. Details in [`docs/contract.md`](docs/contract.md#build-it-the-same-way-it-was-deployed).

## Quality and security

- **Contracts.** 130 tests for the main contract (splits, the artist's floor, exhibitions, signatures, edge amounts, moderation, two-step changes) and 28 for the coin contract. [Static analysis](docs/audits/static-analysis.md) with Clippy and Scout: no warnings and no critical alerts.
- **Web.** 211 tests and 27 end-to-end runs in the browser. The browser cannot publish without paying, and cannot change or delete anything in the database.
- **Security review** of both contracts and the web with Stellar Raven, the Soroban security guides and the official docs, plus a read-only review by Devin on 5 Dec 2026. Findings were fixed in the code, and the mainnet items are in the plan.

## The 30-day Instawards sprint

USD 5,000, 30 days, all on testnet. Three deliverables remove the three things that keep UMBRAL out of a museum. The full plan is in [`docs/instaward-sow.md`](docs/instaward-sow.md).

1. **Contracts no single key can touch (USD 1,700).** Split stored per work, any mark from 5 USDC up, a 2-of-3 multisig admin, venue-signed caps, the coin contract to SEP-50 and SEP-47, property tests, a verifiable release, a line-by-line review, static analysis and a STRIDE threat model. Ready for the Soroban Audit Bank.
2. **A Stellar account in one touch (USD 1,600).** Passkey sign-up with an OpenZeppelin Smart Account and a relayer that pays the fee. No seed phrase, no XLM, and the key never leaves the phone.
3. **The whole visit, proven on a phone (USD 1,700).** Door and gallery screens, a public demo, a private test with at least five invited visitors, real costs measured from on-chain fees and an anchor test with SEP-10, SEP-45 and SEP-24.

## What comes next

1. **The Instawards sprint on testnet**, described above.
2. **The Soroban Audit Bank**, with the security report and the threat model from Deliverable 1.
3. **A pilot with a museum in Resistencia**, on mainnet with real USDC, after the audit.
4. **Cash out to pesos** through a local anchor, for museums and artists.
5. **The 2028 Biennial**, its 40th anniversary edition, with marks to every sculptor while they carve in the open.
6. **Night of Museums and gallery events** across Chaco and northeast Argentina, then Argentina's main art hubs and Latin America, city by city.
7. **Ideas for a second Instaward** (outside the approved sprint; notes we keep adding as we find them):
   - **Earnings report per work.** *Change:* add a screen, or a report, that shows how much each work generated, instead of only the artist's total balance. It is calculated from the marks recorded on-chain for each work, with no contract change. *Improvement:* the artist and the venue can see which works bring in the most, and the artist can check that every mark reached them. *Effect:* more trust and clearer numbers for museums and artists, and useful data for reporting to funders.
   - **The life story of every work (provenance).** *Change:* each work's page shows its full history, read from the network: who created it, where and when it was exhibited, who has owned it and what visitors left on it. The creator, the first exhibition and the marks are already on-chain today. What is new is a separate contract, linked to each work, that adds two records: a change of owner, signed by whoever hands the work over and by whoever receives it, and each later exhibition, signed by the venue. A new owner is shown by name only if they choose to; the price is never stored. *Improvement:* a work arrives at a museum or at a buyer with a history anyone can check, and the artist's authorship travels with it. *Effect:* culture as the base of the innovation: museums, collectors and artists get a reason to use UMBRAL that lasts after the exhibition closes. The contract that holds the money is not touched. The network proves who signed each record and when; the people who sign answer for what it says.
   - **UMBRAL collects and sends crypto.** *Change:* instead of each artist and venue withdrawing from the contract with their own wallet, UMBRAL collects the payments and sends each artist and each venue their share in crypto, in XLM or in USDC. *Improvement:* museums and artists who do not want to use a wallet still get paid. *Effect:* more venues can join. It needs a legal review first, because UMBRAL would hold other people's money before sending it.
   - **One wallet per artist.** *Change:* make sure each artist has a single wallet that receives the marks of all their works, instead of a separate wallet for each work. Today the contract already keeps one balance per artist and per payment currency, and the artist withdraws it all at once with `cobrar`. The work is to check the web and the payout flow follow the same rule. *Improvement:* the artist manages one account only. *Effect:* fewer mistakes and less confusion when collecting.
   - **Remove the venue fund that pays visitors' marks.** *Change:* remove the contract and server code where a venue loads a fund (`patrocinar`) that pays the mark of a person the venue registered, and that can pay an artist's exhibiting cost. *Improvement:* museums do not use wallets and do not load funds, so this is unused code that still has to be reviewed and secured. *Effect:* fewer functions, fewer security risks and simpler rules. If it is removed, the old names left from "invitar" (`invitada`, `YaInvitada`, `VisitanteInvitado`, `Invitacion`) should be renamed in the same change.
   - **Clarify "withdraw my mark".** *Change:* the web shows the same button, "Retirar mi huella", on an artist's work and on a visitor's mark. Show "Retirar mi obra" on a work and "Retirar mi comentario" on a visitor's mark, and explain what is deleted: the content is deleted from the database, while the payment record and the content code stay on-chain. Withdrawing a work also stops new marks and gifts on that work. *Improvement:* people understand what they are withdrawing and what remains. *Effect:* fewer mistakes, and privacy texts that match what really happens.
   - **The visitor scans the entrance QR, and UMBRAL hands out the coin.** *Change:* today the visitor shows a QR with their account and the venue scans it from the event screen, then signs the registration (`registrar_llegada`) and the coin (`emitir`). Change it so the visitor scans a QR placed at the entrance: if they have no account, the web sends them to create one; if they have one, they receive the coin. The "I was there" coin is UMBRAL's, a special edition in collaboration with each museum, so UMBRAL should be the one handing it out, not the museum. *Improvement:* the venue does not need a person, a screen or a wallet at the door, and the visit is faster. *Effect:* a door that works with nobody attending it. It changes the web and probably the coin contract, which today lets the venue sign the coin.
   - **Only UMBRAL can open a venue on mainnet.** *Change:* today `abrir_sala` lets any account open a venue in its own name, because it only asks for the signature of whoever opens it. On mainnet, require the admin signature (the 2-of-3 multisig), so only UMBRAL can open venues. On testnet it can stay as it is. *Improvement:* nobody outside UMBRAL can create venues that look official. *Effect:* the list of venues on mainnet is controlled by UMBRAL.
   - **Move the coin contract admin to the 2-of-3 multisig.** *Change:* the coin contract has its own admin, separate from the main contract. Move it to the same 2-of-3 multisig. *Improvement:* today, if the coin contract stayed on a single key, that one key could change its code or its admin, for example to stop handing out coins or to change how they work. *Effect:* neither contract can be changed by one person alone. The approved deliverable speaks of the multisig admin; moving the coin contract too closes that gap.

**What we do not do.** We do not launch a tradable token and we do not sell fractions of works.

## AI and prior work

**All of UMBRAL was built for this project.** The first commit is from 27 Nov 2026, during FLAT 2026, and every change since then is in the public history. The open-source libraries it uses are listed in `app/package.json` and `contrato/Cargo.toml`.

**How we used AI.** Three tools, each with its own job, and every change reviewed by us.

| Tool | What it did |
|---|---|
| [Claude Code](https://claude.com/claude-code) | Our main coding partner. It wrote and refactored the web, the contracts and the tests with us, ran the builds and the browser checks, and drafted the docs |
| [Devin](https://devin.ai) | A read-only review of the contracts, the server functions and the docs on 5 Dec 2026. Its findings were fixed in the code |
| [Stellar Raven](https://raven.stellar.org) | With us from the idea to the audit. Splitting the payment inside the contract in one transaction came from there, along with charging small USDC amounts and signing messages with SEP-53. We also used it to study similar projects funded by the Stellar Community Fund and to review the security of both contracts |

Nothing ships unless it passes the 158 contract tests, the 211 web tests and the 27 browser runs.

## Team

Two people who build UMBRAL and sell it. Both of us talk to museums and artists ourselves.

**Facundo Ayala**, engineering and sales. Tier 1 Stellar Ambassador. He has competed and built across Stellar hackathons in Latin America and founded [chaco.dev](https://chaco.dev.ar), a developer community in Chaco that will bring workshops, hackathons and blockchain classes to schools in the north of Argentina.

**Lucía Paz**, design and sales. She drew the identity, every screen and every coin, and brings her own contacts in the art world.

Both from Resistencia, Chaco. How we look after people is in the [terms of use](docs/terms.md) and the [privacy policy](docs/privacy.md). The app shows visitors those texts in Spanish.

**Open source under the [MIT license](LICENSE).** Use it, copy it and improve it. Only the UMBRAL logo is reserved ([LOGO.md](LOGO.md)).
