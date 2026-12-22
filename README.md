<p align="center">
  <img src="app/public/og-umbral-2026.png" alt="UMBRAL. Beyond the tangible" width="720" />
</p>

<p align="center">
  <a href="https://umbralmuseo.vercel.app"><img alt="Live demo" src="https://img.shields.io/badge/demo-live-3B3D28?style=for-the-badge" /></a>
  <a href="docs/instaward-sow.md"><img alt="Instawards 30-day sprint" src="https://img.shields.io/badge/Instawards-30--day%20sprint-A64F33?style=for-the-badge" /></a>
  <a href="https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72"><img alt="Contract on Stellar testnet" src="https://img.shields.io/badge/Stellar-testnet-D6CDB7?style=for-the-badge&labelColor=3B3D28" /></a>
  <a href="#contracts-on-testnet"><img alt="Two Soroban contracts" src="https://img.shields.io/badge/Soroban-2%20contracts-3B3D28?style=for-the-badge" /></a>
  <a href="#quality-and-security"><img alt="Tests" src="https://img.shields.io/badge/tests-309%20web%20%C2%B7%20176%20contracts%20%C2%B7%2027%20e2e-6E6A55?style=for-the-badge" /></a>
</p>

# UMBRAL. When a work of art moves you, its artist gets paid in seconds.

> A visitor stands in front of a work in a museum, writes a few words and leaves 5 USDC. Seconds later 1.75 USDC is in the artist's balance, 1.75 USDC in the museum's and 1.50 USDC in UMBRAL's, with a public receipt anyone can check. Entry is free, joining costs a museum nothing and the artist never gets less than 30%. It runs on Stellar, and nobody has to see it.

| Who | What they get |
|---|---|
| **The artist** | 1.75 USDC from every 5 USDC stamp, in seconds, to withdraw whenever they want. Today a Biennial sculptor is paid once |
| **The museum** | 175 USDC for every 100 stamps left in its exhibition, and joining costs nothing |
| **The visitor** | Free entry, a numbered "I was there" seal and their name next to the work they backed |
| **Every payment** | About 4 US cents in network fees, paid by UMBRAL, and a public receipt |

**The problem.** Argentine art is running out of money. Spending on INCAA, the national film institute, fell 49.1% in real terms in 2024, and its support for film production fell 81.8% against 2023 ([Chequeado](https://chequeado.com/el-explicador/radiografia-del-cine-argentino-en-la-era-milei-4-datos-para-entender-el-tema/)). 58% of visual artists in Argentina cannot live on what their art earns ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)). Most artists work alone, and invoicing a client or getting paid from abroad is slow and costly. Visitors look, feel something and leave with no way to give anything back to the person who made the work.

**The city that proves it.** Resistencia, Chaco, is Argentina's National Capital of Sculpture by law ([Law 26,157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm)). More than 600 sculptures stand in its streets, and each Biennial sculptor is paid a fee once ([Chaco Biennial](https://bienaldelchaco.org/2026/en-el-dia-del-escultor-chaqueno-presentaron-museo-a-cielo-abierto-la-nueva-plataforma-digital-del-patrimonio-escultorico-de-resistencia/)). The 2026 Biennial drew [more than 1.6 million people](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). **If just 1% left a stamp, that is USD 80,000 in USDC on Stellar. USD 28,000 for the sculptors, USD 28,000 for the Foundation and USD 24,000 to run UMBRAL, split on the spot.** At 5% it is USD 400,000 and 80,000 USDC payments in one week.

**The Biennial in numbers** ([details and sources](docs/biennial-in-numbers.md))

| | |
|---|---|
| Audience 2026 | More than 1.6 million people, and 53.7 million digital impressions in 147 countries |
| Sculptors | 393 valid applications from 70 countries, 10 selected from 10 countries |
| Economy (2024) | ARS 7 billion in direct spending, hotels 100% full and 27.5% more revenue in related businesses |
| Hotels 2026 | 90% occupancy in Resistencia, with stays of 5 to 7 nights |
| What a sculptor earns | A USD 6,000 fee, paid once. With UMBRAL at 1% of the audience, 2,800 USDC more for each one |

![The UMBRAL home page: go to the museum, leave your stamp, the artist gets paid](docs/screenshots/home-2026-12.jpg)

**Built in Resistencia, Chaco, Argentina.** Built for FLAT 2026, the art and technology hackathon by BAF and Stellar. Selected for the Instawards (BAF × Stellar Argentina, December 2026).

**Contents** · [The visit in 30 seconds](#the-visit-in-30-seconds) · [Try the demo](#try-the-demo-in-one-minute) · [Links](#links) · [How it works](#how-it-works) · [Why Stellar](#why-stellar) · [Business model](#business-model) · [Architecture](#architecture) · [Run it](#run-it) · [Contracts](#contracts-on-testnet) · [Quality](#quality-and-security) · [Instawards sprint](#the-30-day-instawards-sprint) · [Roadmap](#what-comes-next) · [Glossary](docs/glossary.md) · [AI and prior work](#ai-and-prior-work) · [Team](#team)

## The visit in 30 seconds

<p align="center">
  <img src="docs/screenshots/walkthrough.gif" alt="The visit on a phone in six steps: a museum opens its exhibition, visitors walk in free, a work and the stamps it received, a public receipt for every step, the split read live from the contract and the I was there seal" width="320" />
</p>

<p align="center">
  <img src="docs/screenshots/label-in-room.jpg" alt="Design of the printed UMBRAL artwork label next to a textile work, with a QR that opens the work on the visitor's phone" width="820" />
</p>

<p align="center"><em>The artwork label: the museum prints it, the visitor scans it and leaves their stamp.</em></p>

## Try the demo in one minute

1. On your phone, open [the demo](https://umbralmuseo.vercel.app/demo). It is a room open on testnet, and everything in it uses test funds.
2. Tap "Entrar" (sign in) and then "Crear mi cuenta" (create my account). Your fingerprint or your face creates a Stellar account, with no wallet, no seed phrase and no XLM.
3. Tap "Llegué a la sala" (I arrived) and then "Recibir mi moneda" (receive my seal).
4. Tap "Ver la obra" (see the work) and "Cargar saldo gratis" (load free test balance), write a few words and tap "Firmar y pagar" (sign and pay). The public receipt shows one transaction that paid the artist, the venue and UMBRAL.

**With a wallet.** Open [the demo work](https://umbralmuseo.vercel.app/obra/ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e) and tap "Entrar y dejar mi huella" (sign in and leave my stamp). Albedo runs in the browser, and a new account gets free test funds with one tap. This work sits in an exhibition with a 35/35/30 split.

The app speaks Spanish because its first users are museums and visitors in Argentina. The home page has the same guide under "Probá la demo".

![UMBRAL on a phone. A work with its stamps, the exhibitions, what a museum earns and the split read live from the contract](docs/screenshots/phone-2026-12.jpg)

## Links

| | |
|---|---|
| **Live demo** | **[umbralmuseo.vercel.app](https://umbralmuseo.vercel.app)**. Home for venues → [UMBRAL ABIERTO exhibitions](https://umbralmuseo.vercel.app/umbral-abierto) → each work with its stamps → [Open books](https://umbralmuseo.vercel.app/cuentas), with the split read live from the contract. Free to browse, no account needed |
| Contracts | **UMBRAL** [`CDYPDVAV…HK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) and **"I was there" seals** [`CBHTT5RS…ZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB), Soroban on testnet. Reproducible builds verified with SEP-58 in public runs for the [UMBRAL contract](https://github.com/jfacundoayala/umbral/actions/runs/49965275665) and the [seals](https://github.com/jfacundoayala/umbral/actions/runs/49965292148), both "Verified" on GitHub, from release [contrato-10](https://github.com/jfacundoayala/umbral/releases/tag/contrato-10) |
| On-chain demo | **A full exhibition with the 35/35/30 split.** [The museum opens its room](https://stellar.expert/explorer/testnet/tx/6845273a101dd3a0e9811524f3e2424c2db34bdb68e9ce13ce2cc24efcd23c7c) → [UMBRAL opens the exhibition with 35% for the venue](https://stellar.expert/explorer/testnet/tx/614f8a199bb47befc397686356c474fb605f82ae4a83a5cee5e414679c772307) → [the artist signs the split](https://stellar.expert/explorer/testnet/tx/0b4cc2849c8f56b41b00ed7bded6c481b51cebb7c2bc54cfe8c1a831056f217a) → [exhibits the work](https://stellar.expert/explorer/testnet/tx/bc100a34b0cf07d2511d9447fd8c6c47b0b4b040e1e7f99b00e6ff235e4b7706) → [one stamp split in the same payment, 35% venue, 35% artist, 30% UMBRAL](https://stellar.expert/explorer/testnet/tx/a890895a31404dbdbafe3e9efcd2e178347096e165a73ab0d599c1378a15d833) → [the museum withdraws](https://stellar.expert/explorer/testnet/tx/7d27a29e1f8135cc611f15b906b6f9d5dec28e0389b357c008bc7ae1f6dad769) and [the artist withdraws](https://stellar.expert/explorer/testnet/tx/faad68eba5ce00cae9db74b1da5feee958a45945a7f7840cdb34e2323b6a6429). **Every sample exhibition is open with the 35/35/30 split**, approved by its museum and signed by each of its artists, including the demo work, *Trama de algodón*, at the Museo del Hombre Chaqueño ([UMBRAL opens it](https://stellar.expert/explorer/testnet/tx/df85b8b98a7a4fae5c0392b7f12566ef7a9179516c319219c1c1b999790b7ed5)). **The "I was there" seal.** [The event is enabled](https://stellar.expert/explorer/testnet/tx/2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403) → [the venue hands out seal No. 1](https://stellar.expert/explorer/testnet/tx/d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae). **Outside an exhibition**, [a stamp split 65/35](https://stellar.expert/explorer/testnet/tx/c86ca354db1c63b2bce7e77b50aadb1d32740ece669c59216bbf3ef097e8af57). Every transaction is listed in [`docs/transactions.md`](docs/transactions.md) |
| **Repository** | **[github.com/jfacundoayala/umbral](https://github.com/jfacundoayala/umbral)**, open source under the MIT license |
| A seal, no wallet needed | [Seal No. 1](https://umbralmuseo.vercel.app/sello/1) |
| **2-minute walkthrough** | **[umbralmuseo.vercel.app/recorrido](https://umbralmuseo.vercel.app/recorrido)**. The four steps of the visit, each with its page and its public receipt |
| **Instawards sprint** | The 30-day plan on testnet, three deliverables and USD 5,000: [`docs/instaward-sow.md`](docs/instaward-sow.md) |
| Stellar Apex | [UMBRAL on Stellar Apex](https://stellarapex.org/projects/0d994f67-f13f-47eb-8e7d-9ab767ea9150), approved |
| Full project | Problem, solution, architecture diagrams, contracts and roadmap in [`docs/project.md`](docs/project.md). Business model in [`docs/business-model.md`](docs/business-model.md) |

### Every page of the demo

| Page | What it shows |
|---|---|
| [Home](https://umbralmuseo.vercel.app/) | For museums, galleries and art events, with the one-minute demo |
| [For venues](https://umbralmuseo.vercel.app/instituciones) | What a museum or gallery earns, modeled from 50 to 500 stamps |
| [What UMBRAL is](https://umbralmuseo.vercel.app/que-es) | The full idea, for museums and the Biennial |
| [Exhibitions](https://umbralmuseo.vercel.app/exposiciones) | The UMBRAL ABIERTO exhibitions |
| [UMBRAL ABIERTO](https://umbralmuseo.vercel.app/umbral-abierto) | Each exhibition with its people, its seals and what its artists raised |
| [All works](https://umbralmuseo.vercel.app/obras) | The full collection |
| [A work with its stamps](https://umbralmuseo.vercel.app/obra/ce2ccaf6659922e2629a53f3c490a92ba564fef4b699db1f0b9ce8677e81437e) | One work, its thread of stamps and the split read live from the contract |
| [The artwork label with its QR](https://umbralmuseo.vercel.app/placa/26f86b5afed31f2c262a0ec9257cdb4885eec337fcbc797616034ef3e4eb1ad3) | The label that hangs next to the work in the room |
| [Exhibit a work](https://umbralmuseo.vercel.app/abrir) | An artist uploads a work |
| [Sign in](https://umbralmuseo.vercel.app/entrar) | Sign in with your fingerprint or a wallet and see your UMBRAL |
| [My earnings](https://umbralmuseo.vercel.app/cobrar) | The artist withdraws what they earned |
| [My collection](https://umbralmuseo.vercel.app/coleccion) | Each person's "I was there" seals |
| [Seal No. 1](https://umbralmuseo.vercel.app/sello/1) | One seal, no wallet needed |
| [Open books](https://umbralmuseo.vercel.app/cuentas) | Prices and split read live from the contract |
| [2-minute walkthrough](https://umbralmuseo.vercel.app/recorrido) | The whole visit in four steps, each with a public receipt |
| [Feedback](https://umbralmuseo.vercel.app/opinion) | Tell us what you think |
| [Terms of use](https://umbralmuseo.vercel.app/terminos) and [Privacy policy](https://umbralmuseo.vercel.app/privacidad) | |

## How it works

A museum, a gallery or the Biennial opens an **UMBRAL ABIERTO** with us. It is a short, in-person exhibition, open to anyone who walks in.

1. **The venue opens its room** (`abrir_sala`) and UMBRAL opens the exhibition with the agreed share (`abrir_muestra`). The venue approves its artists (`aprobar_artista`) and each artist signs the split before joining (`aceptar_muestra`). Nobody can add a work without its author's signature or join an exhibition the venue did not approve.
2. **Visitors walk in free.** At the door the venue scans the visitor's code and mints the **"I was there"** seal (`emitir`). One per person and per exhibition, numbered, with the venue's design. It cannot be sold or moved. It proves you were there.
3. **In front of a work, the visitor leaves a stamp** (`comentar`) on the work the artist exhibited (`dejar_huella`). A few words about what they felt and 5 USDC. One stamp on every work that moves them.
4. **The contract splits it in the same transaction.** Inside an exhibition, 35% to the venue, 35% to the artist and 30% to UMBRAL. Outside an exhibition, 65% to the artist and 35% to UMBRAL. The artist never gets less than 30%, and the contract enforces it.
5. **Everyone withdraws whenever they want**, straight to their own account. No function lets the admin move those balances, and every code change is announced on-chain first: 7 days ahead on mainnet. On testnet, since contrato-10, there is no wait, so changes can be tested right away.

People who cannot be there take part from their phone with a stamp or a free-amount gift (`apoyar`), 65% to the artist and 35% to UMBRAL. The server publishes a stamp only after it checks on-chain that it was paid and that the text is the one that was signed.

**Live on testnet today**
- **7 UMBRAL ABIERTO exhibitions** designed for museums in Resistencia, with **29 seals** handed out, each with its receipt.
- **All 7 exhibitions open with the 35/35/30 split**, each approved by its venue and signed by its artists, ready for anyone to try.
- The whole visit works from the web. Browse, exhibit, leave a stamp, give, withdraw and receive the seal at the door.
- **176 contract tests**, **309 web tests** and **27 end-to-end runs** in the browser, on phone and desktop.
- Split, prices and receipts **read live from the contract** in [Open books](https://umbralmuseo.vercel.app/cuentas).
- **Network fees paid by UMBRAL.** A server function sponsors every visitor action, capped at 3,000 actions a day and 60 per account. A stamp costs UMBRAL about 4 US cents.

## Why Stellar

| Question | Answer |
|---|---|
| Who distrusts whom? | An artist has no reason to trust that a museum or a platform will pay them their share. Today that share is negotiated behind closed doors and paid late |
| What event triggers something on-chain? | Every stamp, every gift, every arrival at an exhibition and every seal handed out is a signed transaction |
| What if someone lies? | Nobody can withdraw someone else's balance, publish without paying, add a work without its author's signature or get the seal of an exhibition they did not attend. A rule change is announced and applied only after the notice period |
| Who pays and how much? | The visitor pays 5 USDC per stamp. The contract splits it on the spot, 1.75 to the venue, 1.75 to the artist and 1.50 to UMBRAL |

Stellar is where a 5 USDC payment makes sense for an artist in Resistencia. It costs a few cents, settles in seconds, has USDC issued by Circle and a network of anchors to cash out into pesos across Latin America. Without Stellar, a stamp would be an anonymous card donation that pays fees, takes days and reaches the institution, not the artist.

### Why USDC

Every price in UMBRAL is in **USDC**, the digital dollar [issued by Circle](https://www.circle.com/usdc) and redeemable 1:1 for US dollars. A stamp is 5 USDC and exhibiting a work on the web is 10 USDC, so artists and museums know what they earn without following the price of XLM.

We chose it because it is the stablecoin people on Stellar already know. It is the largest one on the network, with about 443 million USDC in circulation, more than six times the next one ([DefiLlama](https://defillama.com/stablecoins/stellar), 16 Dec 2026). Circle has issued it natively on Stellar [since February 2021](https://stellar.org/press/usdc-is-live-on-the-stellar-network). On testnet, UMBRAL uses [Circle's test USDC](https://developers.circle.com/stablecoins/usdc-contract-addresses), which has no real value.

### What UMBRAL brings to Stellar

- **Real USDC volume, not speculation.** Every stamp is a dollar payment made by someone outside crypto. One Biennial at 1% is 16,000 payments and 80,000 USDC.
- **New users from the museum door.** Every "I was there" seal lives in a Stellar account and UMBRAL already pays the network fee. With passkeys, built in the Instawards sprint, every visitor leaves with a Stellar account without ever seeing a seed phrase.
- **Balances that stay on the network.** Artists and venues hold USDC in the contract and cash out through an anchor when they choose. More anchor use in Argentina and the region.
- **A reusable payment split.** An open-source Soroban contract that pays three parties in one transaction, ready for any builder to fork.
- **A model every city can copy.** Museums, galleries, fairs and festivals, each with its own seal and its own people. Resistencia first, then Latin America.

| Stellar component | What for |
|---|---|
| Soroban contract (soroban-sdk 30) | Charges every stamp and splits it in one transaction, with a 30% floor for the artist |
| Second Soroban contract | The "I was there" seal, one per person and per exhibition, minted only by the venue |
| USDC (and test XLM) | The payment, in digital dollars issued by Circle |
| Stellar Wallets Kit | Each person picks their wallet, with Spanish labels |
| Message signing (SEP-53) | Save favorites and sign the artwork label at no cost |
| Verifiable builds (SEP-58) | Anyone can check that the code on-chain is the code in this repository |

## Business model

![What a museum earns, from the page for institutions. Example of one month with simulated figures: 200 people, 300 stamps, 525 dollars for the museum and 525 for the artists](docs/screenshots/venues-2026-12.jpg)

**The customer is the venue.** Joining is free. The venue brings the audience, the room and the works. UMBRAL brings the seal, the payments and the split. Exhibiting a work in an in-person UMBRAL ABIERTO is free for the venue and its artists. An artist pays 10 USDC only to show a work on the web, outside an in-person exhibition.

| Stamps in one UMBRAL ABIERTO | Venue (35%) | Artists (35%) | UMBRAL (30%) | Total |
|---|---|---|---|---|
| 50 | 87.50 USDC | 87.50 USDC | 75 USDC | 250 USDC |
| 100 | 175 USDC | 175 USDC | 150 USDC | 500 USDC |
| 200 | 350 USDC | 350 USDC | 300 USDC | 1,000 USDC |
| 500 | 875 USDC | 875 USDC | 750 USDC | 2,500 USDC |

**A stamp is new money.** Today a sculpture in the street or a painting in a room earns its author nothing after the prize or the sale. With UMBRAL every person who is moved adds to it. A 5 USDC stamp leaves 1.50 USDC to UMBRAL and costs about 4 cents in network fees, so UMBRAL keeps over 35 times what the network charges. No ads and no selling data. More detail in [`docs/business-model.md`](docs/business-model.md).

## How we compare

| | What it offers | What it lacks next to UMBRAL |
|---|---|---|
| **Smartify, Bloomberg Connects** | Museum guides for visitors | No income for the artist |
| **QR or card donations** | Visitors donate in the room | The money goes to the institution, the artist is not paid and the donor is not named |
| **POAP and similar** | Attendance badges | No payment and no split, neither the artist nor the venue earns |
| **Art NFT platforms** | Sales of digital works | They sell the work. UMBRAL sells neither the work nor the seal |

**Only UMBRAL brings it all together.** A free attendance seal that only the venue hands out in person, a paid message that names who stood by the work, an automatic public split with a floor for the artist, and nothing to install to look around.

## The people we listened to

| Who | What happened | What we changed or confirmed |
|---|---|---|
| **Ariel Coronel González**, Centro Cultural Leopoldo Marechal, works with Resistencia's public museums and the Night of Museums | Told us visitors want a unique piece to keep from every visit, and pointed us to the Museo del Hombre Chaqueño and the Museo Chelaalapi as natural first venues | Every visitor gets a numbered seal, and each deal is with one museum, with its own identity and seal |
| An award-winning sculptor from Resistencia | Told us most prize-winning sculptors cannot live from their art | Confirms the problem and shapes the stamps to each sculptor at the Biennial |
| **[Daniela Oviedo](https://www.linkedin.com/in/danioviedo/)**, head of communications at Fundación arteba from 2017 to 2024, now general coordinator at MH Live (FUTCON) | Loved the idea at a time when artists need new income. Told us independent art fairs are growing, and that she can connect us with fairs in Buenos Aires and Chaco | Fairs join museums as venues for UMBRAL. A well-made artwork label with its QR and online support are enough, with no one from our team on site |
| Friends who tested the app | Found the first version hard to follow | The whole visit on a phone is Deliverable 3 of the Instawards sprint |
| **Daniela Henao** and **Darío Sánchez**, art and technology mentors from the chapter | Audited the project in two coaching sessions and told us to sell to museums and the Biennial, and to keep the technology out of sight | The venue became the customer and the web uses no technical words |

## Architecture

```mermaid
flowchart LR
  P["Visitor"] --> W["UMBRAL web<br/>React + Vite"]
  W -- "signs" --> K["Stellar Wallets Kit"]
  W --> R["Stellar RPC"]
  R --> U["UMBRAL contract<br/>charges and splits"]
  R --> S["Seal contract<br/>I was there"]
  U --> T["USDC / XLM"]
  S -- "who arrived" --> U
  W --> B[("Supabase<br/>texts and photos")]
  F["Server functions"] -- "check the payment" --> R
  F --> B
```

Every payment is split inside the contract in the same transaction. The database keeps the content and the network keeps its hash, so nobody can change a stamp without it showing. Diagrams of every flow in [`docs/project.md`](docs/project.md#4-architecture).

## Run it

**The web**, against the contracts already deployed on testnet. Nothing to configure.

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm test           # 309 tests
npx playwright install chromium && npm run e2e:web   # 27 end-to-end runs in the browser
```

**The contracts** (Rust with `wasm32v1-none` and [stellar-cli](https://developers.stellar.org/docs/tools/cli) 30)

```bash
cd contrato
cargo test                     # 176 tests across both contracts
stellar contract build --locked
```

Deployment, database and server functions in [`docs/contract.md`](docs/contract.md), [`docs/architecture.md`](docs/architecture.md) and [`docs/mainnet.md`](docs/mainnet.md).

## Live today and sample content

| Live on testnet | Sample content (and labeled on screen) |
|---|---|
| Both Soroban contracts, with every payment, split and seal on testnet | The money is test money. Nothing is charged in real dollars |
| The split in one transaction, all 7 exhibitions open with 35/35/30 on the current contract and the 30% floor for the artist | The 7 exhibitions, their works and their 29 seals |
| The "I was there" seal minted by the venue's account | The museums and the Biennial. The exhibitions are designed for those places and ready for a pilot |
| Interviews with a cultural manager, an art fair professional and a sculptor | The attendance shown in the exhibitions |

## Contracts on testnet

| Contract | Id | What it holds |
|---|---|---|
| UMBRAL | [`CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) | Works, stamps, exhibitions, splits and balances of artists and venues |
| "I was there" seals | [`CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB) | One seal per person and per exhibition, which cannot be transferred |

Every code or split change is proposed on-chain and applied only after the notice period, in full view: 7 days on mainnet. On testnet, since contrato-10, there is no wait, so changes can be tested right away. New versions are built reproducibly from their published code. [contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) for the seals and [contrato-6](https://github.com/jfacundoayala/umbral/releases/tag/contrato-6) for the main contract were installed on 5 Dec 2026 and verified byte for byte in public runs. Since that day the artist gets 65% outside an exhibition. On 6 Dec 2026 the next version, [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7), went live (the museum approves its artists) and UMBRAL's share moved to a treasury separate from the admin account. On 16 Dec 2026 [contrato-9](https://github.com/jfacundoayala/umbral/releases/tag/contrato-9) went live on both contracts: the artist's share is fixed per work, a stamp can be any amount from 5 USDC up and each museum caps what its fund pays. On 18 Dec 2026 [contrato-10](https://github.com/jfacundoayala/umbral/releases/tag/contrato-10) went live on both contracts with the fixes from the security review, signed by two of the three admin keys. An automated job checks every 6 hours that no unannounced proposal appears. Details in [`docs/contract.md`](docs/contract.md#build-it-the-same-way-it-was-deployed).

## Quality and security

- **Contracts.** 143 tests for the main contract (splits, the artist's floor, exhibitions, signatures, edge amounts, moderation, two-step changes) and 33 for the seal contract. [Static analysis](docs/audits/static-analysis.md) with Clippy and Scout: no warnings and no critical alerts.
- **Web.** 309 tests and 27 end-to-end runs in the browser. The browser cannot publish without paying, and cannot change or delete anything in the database.
- **Security review** of both contracts and the web with Stellar Raven, the Soroban security guides and the official docs, plus a read-only review by Devin on 5 Dec 2026. Findings were fixed in the code, and the mainnet items are in the plan.

## The 30-day Instawards sprint

USD 5,000, 30 days, all on testnet. Three deliverables remove the three things that keep UMBRAL out of a museum. The full plan is in [`docs/instaward-sow.md`](docs/instaward-sow.md).

1. **Contracts no single key can touch (USD 1,700).** Split stored per work, stamps of any amount from 5 USDC up, a 2-of-3 multisig admin, venue-signed caps, the seal contract to SEP-50 and SEP-47, property tests, a verifiable release, a line-by-line review, static analysis and a STRIDE threat model. Prepared for the Soroban Audit Bank.
2. **A Stellar account in one touch (USD 1,600).** Passkey sign-up with an OpenZeppelin Smart Account and a relayer that pays the fee. No seed phrase, no XLM, and the key never leaves the phone.
3. **The whole visit, proven on a phone (USD 1,700).** Door and gallery screens, a public demo, a private test with at least five invited visitors, real costs measured from on-chain fees and an anchor test with SEP-10, SEP-45 and SEP-24.

Whatever was small and ready to ship, we shipped, at no cost to the sprint. It is listed apart from the deliverables in [Improvements beyond the approved scope](docs/beyond-the-scope.md).

### Deliverable 1, the evidence

| What we promised | Where to check it |
|---|---|
| Split fixed per work | [How it works](docs/contract.md) and its tests in [`contrato/contracts/umbral`](contrato/contracts/umbral/src/test.rs) |
| Stamps of any amount from 5 USDC up | A 10 USDC stamp on testnet, 3.50 for the artist, 3.50 for the venue and 3.00 for UMBRAL in one transaction [6335cd27…](https://stellar.expert/explorer/testnet/tx/6335cd2753a60e31950d3a7fe4872ec06f346d40d01eb0d6b2d2eb75143a5e07) |
| 2-of-3 multisig admin | It took over the [main contract](https://stellar.expert/explorer/testnet/tx/960cf03eb55e7e13406a5fd5b014a3ce0e9d117097c5ef0ef218ab448dbcbe25) and the [seal contract](https://stellar.expert/explorer/testnet/tx/9d4de1f4e29c7e35a51cebbb5ceced696341460e97d722683023031caecff491) on 17 Dec 2026 |
| One full sensitive change signed by two of the three | contrato-10, installed on 18 Dec 2026 on the [main contract](https://stellar.expert/explorer/testnet/tx/3536fc06833f6e1f832405182827216310399fd03074cf9a2f408b16e713ea2b) and the [seal contract](https://stellar.expert/explorer/testnet/tx/6ca17f1382362807c8e788c00ceba6361b199e04923964e9e8844c8b6c211437) |
| The signing procedure in writing | [Signing with two of three](docs/multisig.md) |
| A cap on each fund, signed by its venue | [35782996…](https://stellar.expert/explorer/testnet/tx/3578299686bc874e5d007d92b511b45c48259b253d6af6d1d91f0c3b9a13eaa1) |
| Pending proposals in public view with their date | [Open books](https://umbralmuseo.vercel.app/cuentas) |
| Seal contract to SEP-50 and SEP-47 | [The seal contract](docs/contract.md#the-i-was-there-nft-contract) |
| Unit and property tests in CI | [The workflow](.github/workflows/ci.yml) |
| A release verified byte for byte | [contrato-10](https://github.com/jfacundoayala/umbral/releases/tag/contrato-10), [main contract run](https://github.com/jfacundoayala/umbral/actions/runs/49965275665) and [seal contract run](https://github.com/jfacundoayala/umbral/actions/runs/49965292148) |
| Security review, static analysis and threat model | [Review](docs/audits/week-1-review.md), [static analysis](docs/audits/static-analysis.md) and [STRIDE with its data-flow diagram](docs/audits/threat-model.md) |

### Deliverable 2, the evidence

| What we promised | Where to check it |
|---|---|
| Sign up and sign in with a fingerprint or a face, no seed phrase | [Live on the demo](https://umbralmuseo.vercel.app/demo) and described in [Passkey accounts](docs/passkeys-model.md) |
| An account that never held XLM, with the fee paid by UMBRAL | A phone account [created](https://stellar.expert/explorer/testnet/tx/da17db0a77565388c2d5ba054e2decbfb9f5bb701b6f76317f9ee8540e9d5d37), its [seal](https://stellar.expert/explorer/testnet/tx/19771b4df58320aa4250f581766dbeca49691897803cf41737bf88fd14b14dc9) and its [5 USDC stamp](https://stellar.expert/explorer/testnet/tx/b50d2f36069bee426ce1b3a59cc9cc1b51ba4d25750ff0b5b28bc1f8cb402760) |
| OpenZeppelin Relayer with Stellar Channels | [UMBRAL's own relayer](relayer/README.md) and [its receipts of 21 Dec 2026](docs/transactions.md#openzeppelin-relayer-with-channels-21-dec-2026), with five visitors at the same moment |
| Limits per connection, per account and per day | [The relayer rules](docs/passkeys-model.md#the-relayer-umbral-pays-how-not-to-lose-money) and their tests in [`app/src/pruebas`](app/src/pruebas) |
| The whole visit with a phone account in CI | [The workflow](.github/workflows/ci.yml), job "Browser walkthroughs (desktop and phone)" |

## What comes next

Stage 1 is the only one with committed deliverables. The others are our long-term direction, and each will have its own plan and funding.

1. **The Instawards sprint on testnet**, described above.
2. **An external security audit**, and then the first exhibition with a museum.
3. **The 2028 Biennial**, its 40th anniversary edition, with stamps to every sculptor while they carve in the open.
4. **Night of Museums and gallery events** across Chaco and northeast Argentina, then Argentina's main art hubs and Latin America, city by city.

**What we do not do.** We do not launch a tradable token and we do not sell fractions of works.

## AI and prior work

**All of UMBRAL was built for this project.** The first commit is from 27 Nov 2026, during FLAT 2026, and every change since then is in the public history. The open-source libraries it uses are listed in `app/package.json` and `contrato/Cargo.toml`.

**How we used AI.** Three tools, each with its own job, and every change reviewed by us.

| Tool | What it did |
|---|---|
| [Claude Code](https://claude.com/claude-code) | Our main coding partner. It wrote and refactored the web, the contracts and the tests with us, ran the builds and the browser checks, and drafted the docs |
| [Devin](https://devin.ai) | A read-only review of the contracts, the server functions and the docs on 5 Dec 2026. Its findings were fixed in the code |
| [Stellar Raven](https://raven.stellar.org) | With us from the idea to the audit. Splitting the payment inside the contract in one transaction came from there, along with charging small USDC amounts and signing messages with SEP-53. We also used it to study similar projects funded by the Stellar Community Fund and to review the security of both contracts |

Nothing ships unless it passes the 176 contract tests, the 309 web tests and the 27 browser runs.

## Team

Two people who build UMBRAL and sell it. Both of us talk to museums and artists ourselves.

**Facundo Ayala**, engineering and sales. Tier 1 Stellar Ambassador. He has competed and built across Stellar hackathons in Latin America and founded [chaco.dev](https://chaco.dev.ar), a developer community in Chaco that will bring workshops, hackathons and blockchain classes to schools in the north of Argentina.

**Lucía Paz**, design and sales. She drew the identity, every screen and every seal, and brings her own contacts in the art world.

Both from Resistencia, Chaco. How we look after people is in the [terms of use](docs/terms.md) and the [privacy policy](docs/privacy.md). The app shows visitors those texts in Spanish.

**Open source under the [MIT license](LICENSE).** Use it, copy it and improve it. Only the UMBRAL logo is reserved ([LOGO.md](LOGO.md)).
