# UMBRAL, the full project

**The museum that pays its artists.** Each person who is moved in front of a work leaves a few words and 5 dollars. In the same payment, the artist, the museum and UMBRAL collect their share on Stellar, with no intermediaries and with a public receipt.

| | |
|---|---|
| Live demo | [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app) |
| 2-minute walkthrough | [umbralmuseo.vercel.app/recorrido](https://umbralmuseo.vercel.app/recorrido) |
| UMBRAL contract | [`CDYPDVAV…HK72`](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72) (Soroban, testnet) |
| "I was there" seal contract | [`CBHTT5RS…ZIGB`](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB) (Soroban, testnet) |
| Code | [github.com/jfacundoayala/umbral](https://github.com/jfacundoayala/umbral), MIT license |
| Origin | Built in Resistencia, Chaco, Argentina, for FLAT 2026, the art and technology hackathon by BAF and Stellar. Selected for the Instawards (BAF × Stellar Argentina, December 2026). |

---

## 1. The problem

- **Artists do not live from their work.** 58% of visual artists in Argentina cannot live on what they earn from their art ([AVAA](https://artishockrevista.com/2021/01/11/avaa-avances-y-proyectos-para-el-2021)).
- **Museums open for free and keep nothing.** In the 2020 ICOM survey, 82.6% of museums expected to cut programs and 12.8% feared closing for good ([ICOM](https://icom.museum/en/?p=38553)).
- **The public is moved and leaves.** They have no simple way to give something back to the person who made the work.

**The case we take as an example.** Resistencia, Chaco, is the National Capital of Sculpture ([Law 26,157](https://servicios.infoleg.gob.ar/infolegInternet/anexos/120000-124999/121593/norma.htm)): more than 700 sculptures in the street whose authors were paid once. Its Biennial brought together [more than 1.6 million people in 2026](https://prensa.bienaldelchaco.org/1-600-000-de-personas-en-el-corazon-del-arte/). If 1% left a stamp, that would be 80,000 dollars: 28,000 for the sculptors, 28,000 for the venue and 24,000 to run UMBRAL, split on the spot. Detail and sources in [biennial-in-numbers.md](biennial-in-numbers.md).

## 2. The solution

UMBRAL is offered to institutions: museums, galleries and the Biennial. The institution builds an in-person, open exhibition, the **UMBRAL ABIERTO**. The in-person visit is the center and the web is the window, where people who cannot attend also take part.

| Who | What they do on UMBRAL | What they gain |
|---|---|---|
| **The museum or the gallery** | Opens its room, builds the exhibition and receives the public at the event | 35% of each stamp left in its exhibition, and the count of how many people received their seal at the door |
| **The artist** | Exhibits their work and withdraws whenever they want | 35% of each stamp in an exhibition, or 65% outside one. The contract never leaves them below 30% |
| **The public** | Enters free, receives their "I was there" seal and leaves a stamp in front of the work that moved them | Their name stays next to the work, and the seal is the record that they were there |
| **UMBRAL** | Enables each event and maintains the platform | 30% of each stamp in an exhibition. No subscriptions and no advertising |

**The stamp.** A few words (text, photo or audio) and a payment of 5 USDC or more. The contract splits the payment in the same transaction and records it in each party's name. The content stays in the database; only its code goes to the network, and that code proves that nobody changed it.

**The "I was there" seal.** A free keepsake, one per person and per exhibition, which is not sold and is not transferred. Only the room hands it out, face to face, at the event. Each exhibition has its own seal, drawn for that place.

## 3. How it works, step by step

The full circuit already ran on testnet, and each step has its public receipt:

| Step | What happens | Receipt |
|---|---|---|
| 1. An exhibition opens | The museum opens its room and UMBRAL enables the event in the seal contract | [`2771629a…`](https://stellar.expert/explorer/testnet/tx/2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403) |
| 2. The room hands out the seal | Whoever arrives shows a QR; the room registers them and hands them seal No. 1 | [`d33618b0…`](https://stellar.expert/explorer/testnet/tx/d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae) |
| 3. A stamp paid and split | The person leaves their stamp; the contract charges and splits in the same payment | [`c86ca354…`](https://stellar.expert/explorer/testnet/tx/c86ca354db1c63b2bce7e77b50aadb1d32740ece669c59216bbf3ef097e8af57) |
| 4. The artist withdraws | The artist withdraws their whole balance with one signature | [`eb193725…`](https://stellar.expert/explorer/testnet/tx/eb193725dfba15fbd1c13abc77c6233a4ba9afd590d9f8bae96356dd2c3836ef) |

**A full exhibition, with the 35/35/30 split.** On 5 Dec 2026 it ran from start to finish on the current contract:

| Step | What happens | Receipt |
|---|---|---|
| The museum opens its room | The room is in the museum account's name | [`6845273a…`](https://stellar.expert/explorer/testnet/tx/6845273a101dd3a0e9811524f3e2424c2db34bdb68e9ce13ce2cc24efcd23c7c) |
| UMBRAL opens the exhibition | 30 days, with 35% for the room | [`614f8a19…`](https://stellar.expert/explorer/testnet/tx/614f8a199bb47befc397686356c474fb605f82ae4a83a5cee5e414679c772307) |
| The artist accepts | Signs while seeing the dates and the percentage | [`0b4cc284…`](https://stellar.expert/explorer/testnet/tx/0b4cc2849c8f56b41b00ed7bded6c481b51cebb7c2bc54cfe8c1a831056f217a) |
| The artist exhibits their work in the room | | [`bc100a34…`](https://stellar.expert/explorer/testnet/tx/bc100a34b0cf07d2511d9447fd8c6c47b0b4b040e1e7f99b00e6ff235e4b7706) |
| A stamp of 50 XLM | 17.5 to the museum, 17.5 to the artist and 15 to UMBRAL, in the same payment | [`a890895a…`](https://stellar.expert/explorer/testnet/tx/a890895a31404dbdbafe3e9efcd2e178347096e165a73ab0d599c1378a15d833) |
| The museum withdraws | Withdraws its 17.5 XLM | [`7d27a29e…`](https://stellar.expert/explorer/testnet/tx/7d27a29e1f8135cc611f15b906b6f9d5dec28e0389b357c008bc7ae1f6dad769) |
| The artist withdraws | Withdraws their 17.5 XLM | [`faad68eb…`](https://stellar.expert/explorer/testnet/tx/faad68eba5ce00cae9db74b1da5feee958a45945a7f7840cdb34e2323b6a6429) |

A link-by-link guide is in [stellar-expert.md](stellar-expert.md) and every transaction is in [transactions.md](transactions.md).

## 4. Architecture

### The pieces

```mermaid
flowchart LR
  P["Person<br/>(phone or computer)"] --> W["UMBRAL web<br/>React + Vite + TypeScript"]
  W -- "fingerprint or face" --> A["Passkey account<br/>(Smart Account Kit and<br/>OpenZeppelin Smart Account)"]
  W -- "wallet" --> K["Stellar Wallets Kit<br/>(Albedo, xBull, Lobstr…)"]
  W -- "simulate and send" --> R["Stellar RPC"]
  R --> U["UMBRAL contract<br/>(Soroban)"]
  R --> S["Seal contract<br/>'I was there' (Soroban)"]
  U -- "charges and splits" --> T["USDC and XLM<br/>(Stellar asset contract)"]
  S -- "checks who arrived" --> U
  W -- "texts, photos and audio" --> B[("Database<br/>Supabase")]
  F["Server functions<br/>publicar · retirar · patrocinar · relayer-passkeys · favoritos · limpiar"] -- "check on the network" --> R
  F --> B
  W --> F
  F -- "actions signed with a passkey" --> O["OpenZeppelin Relayer<br/>with Stellar Channels"]
  O -- "pays the fee and sends" --> R
  M["Admin account<br/>2-of-3 multisig"] -- "signs sensitive changes" --> U
  M --> S
```

| Piece | Where it is | What it does |
|---|---|---|
| UMBRAL contract | [`contrato/contracts/umbral/`](../contrato/contracts/umbral/) | Charges, splits and records each stamp. Stores each museum's rooms, its exhibitions and who arrived at each event |
| Seal contract | [`contrato/contracts/sellos/`](../contrato/contracts/sellos/) | Issues the "I was there" seal of each event, one per person, non-transferable |
| Web | [`app/`](../app/) | Home, exhibitions, works, each work's page with its thread of stamps, exhibit, leave a stamp, support, withdraw, Mi colección and the event screen |
| Database | [`supabase/esquema.sql`](../supabase/esquema.sql) | Texts, photos, audio and favorites. The browser cannot publish, change or delete anything on its own |
| Server functions | [`supabase/functions/`](../supabase/functions/) | `publicar` shows a stamp only if its payment is on the network. `retirar` reflects a withdrawal made on the network. `patrocinar` pays the network fee of people who sign with a wallet (sponsored transaction). `relayer-passkeys` checks and sends the actions of accounts opened with a phone, and pays their fee. `dolares-prueba` gives test USDC and `puerta-demo` registers arrivals in the demo room, both on testnet only. `favoritos` checks the signature. `limpiar` tidies drafts and only answers the database itself |
| Relayer | [`relayer/`](../relayer/) | OpenZeppelin Relayer with Stellar Channels. Sends the actions of phone accounts and pays the fee from a UMBRAL account |
| Admin account | [multisig.md](multisig.md) | A 2-of-3 multisig account runs both contracts. No single key can change a rule, a price or the code |

### What happens when someone leaves a stamp

```mermaid
sequenceDiagram
  actor Person
  participant Web
  participant Base as Database
  participant Contrato as UMBRAL contract
  participant Relayer as relayer-passkeys and OpenZeppelin Relayer
  participant Publicar as publicar function
  Person->>Web: signs in with their fingerprint or face and writes their stamp
  Web->>Base: saves an invisible draft
  Web->>Contrato: simulates the action and shows the price
  Person->>Web: signs with their fingerprint or face
  Web->>Relayer: sends the signed action
  Relayer->>Contrato: checks it, pays the network fee and sends comentar(author, code, work, precio_max)
  Contrato->>Contrato: charges 5 USDC and splits (artist, museum, UMBRAL)
  Web->>Publicar: sends the receipt
  Publicar->>Contrato: reads the stamp on the network
  Publicar->>Base: if the payment and the code match, publishes it
  Web->>Person: the stamp appears in the work's thread
```

Nobody trusts the browser: the `publicar` function reads the contract and compares the content code with the one that stayed on the network. Without a payment, no stamp is published.

UMBRAL pays the network fee either way. An action signed with a fingerprint or a face goes to `relayer-passkeys`, which checks it and passes it to OpenZeppelin Relayer with Stellar Channels. Whoever already has a wallet signs with it, and `patrocinar` wraps the action in a sponsored transaction.

### What happens at an in-person event

1. The museum opens its room in the main contract (`abrir_sala`).
2. UMBRAL enables the event in the seal contract (`habilitar`), with its name and its design.
3. Whoever arrives shows a QR with their account on their phone.
4. The room scans it from the event screen and signs their registration (`registrar_llegada`). Two phones can work the same door at once. Whoever opened their account with a phone then receives the seal with their own signature (`recibir`). For a wallet account, the museum signs the seal too (`emitir`).
5. The seal contract checks in the main contract that the room registered that person and that they do not already have a seal for that event.
6. The seal appears in Mi colección and the person's name stays next to the works in the exhibition.

More detail in [architecture.md](architecture.md).

## 5. The contracts

| Function | Who signs | What it does |
|---|---|---|
| `dejar_huella` | The artist | Exhibits a work. It costs 10 USDC on the web; in an in-person UMBRAL ABIERTO it is free for the museum and for the artists who signed their show (see `expone_gratis`) |
| `comentar` | Whoever leaves the stamp | Leaves a stamp on a work and splits the payment in the same transaction |
| `apoyar` | Whoever supports | A contribution of any amount, split like a stamp |
| `cobrar` | The artist | Withdraws their whole balance in one currency |
| `abrir_sala`, `registrar_llegada` | The museum | Registers its room and whoever arrived at the event |
| `abrir_muestra`, `aprobar_artista`, `aceptar_muestra` | UMBRAL, the museum and the artist | Sets the split of an exhibition. The museum chooses its artists (since 6 Dec 2026, with contrato-7) and each one signs: without both, the work does not enter |
| `habilitar`, `emitir`, `recibir` | UMBRAL, the room and the visitor | Enables an event and hands out the "I was there" seal. From contrato-10 on, the visitor can receive it with their own signature |

The full list of functions, events and storage is in [contract.md](contract.md).

**Rules the contract itself enforces:**

- **A floor for the artist.** They never receive less than 30% of a stamp, even if the split changes.
- **Changes in the open.** Sensitive changes (the artist's share, the code, the UMBRAL account and the admin) are proposed on the network and applied only after the notice period: 7 days on mainnet. On testnet, since contrato-10, there is no wait, so changes can be tested right away.
- **No overcharging.** Every action that charges carries `precio_max`: if the price went up, the action is not charged.
- **Verifiable code.** The code running on the network is compiled from this repository and verified byte for byte in public runs: [UMBRAL contract](https://github.com/jfacundoayala/umbral/actions/runs/49965275665) and [seals](https://github.com/jfacundoayala/umbral/actions/runs/49965292148), both "Verified". Stellar Expert still does not show it because it does not compile on its own ([why](stellar-expert.md#why-it-says-unverified)).

## 6. Why Stellar

- **Small payments that are worth it.** A 5 dollar stamp pays cents in fees and confirms in seconds.
- **The split lives in the contract.** Soroban splits each payment in the same transaction, with no intermediary holding the money.
- **Digital dollars ready.** USDC on Stellar, and local anchors to move to pesos.
- **A public receipt for every action.** Each museum and each artist sees on Stellar Expert what came in and to whom.
- **Simple sign-in.** A visitor creates an account with the phone's fingerprint or face, with nothing to install. Stellar Wallets Kit connects the wallets of people who already use one.

| Stellar component | What we use it for |
|---|---|
| Soroban (soroban-sdk 30) | The two contracts |
| Stellar asset contract (USDC, XLM) | The payments |
| Contract accounts with passkeys (Smart Account Kit and OpenZeppelin Smart Account) | Accounts opened with a fingerprint or a face, with no wallet and no XLM ([design](passkeys-model.md)) |
| OpenZeppelin Relayer with Stellar Channels | Sends the actions of those accounts and pays their fee from a UMBRAL account |
| Stellar Wallets Kit | Sign-in and signing with a wallet |
| Sponsored transactions (fee bump) | UMBRAL pays the network fee of wallet accounts |
| Multisig accounts | The 2-of-3 admin account of both contracts ([multisig.md](multisig.md)) |
| Stellar JavaScript SDK | Build, simulate and send each action |
| Stellar CLI | Compile, generate the clients and deploy |
| SEP-50 non-fungible token | The "I was there" seal contract, with its standard `mint` event |
| SEP-48 contract interface, and SEP-46 and SEP-47 metadata | Both contracts publish how to call them. The seal contract also declares the standard it follows |
| SEP-53 | Sign messages at no cost: favorites and each work's label |
| SEP-58 | Verifiable compilation of the contracts |
| Stellar Expert | The public receipt of each action |

## 7. What already works

| On testnet, for real | Sample, and labeled on screen |
|---|---|
| Both contracts, with each payment, split and seal | The money: it is testnet money |
| The split in the same transaction and the 30% floor | The 7 sample exhibitions on the web and their works |
| The "I was there" seal handed out by the room's account | The attendance the exhibitions show |
| A full exhibition at 35/35/30, with the museum and the artist withdrawing | |

**Quality.** 177 contract tests and 340 web tests, which run on their own on every change, and 56 full walkthroughs in the browser, 40 of the site and 16 of the visit with a phone account, on desktop, Android and Safari's engine. The contracts were reviewed with Stellar Raven, the Soroban security guides and the official documentation.

## 8. Business model

UMBRAL lives off a share of each stamp. It does not charge a subscription and it does not sell advertising, and joining costs the institution nothing.

| Action | Price | Split |
|---|---|---|
| Look and save favorites | Free | |
| Enter the UMBRAL ABIERTO and take the seal | Free | |
| Leave a stamp in an exhibition | 5 USDC | 35% institution, 35% artist, 30% UMBRAL |
| Leave a stamp outside an exhibition | 5 USDC | 65% artist, 35% UMBRAL |
| Exhibit a work on the web | 10 USDC | UMBRAL |
| Exhibit a work in an in-person UMBRAL ABIERTO | Free | |

**What an UMBRAL ABIERTO leaves:**

| Stamps | Institution | Artists | UMBRAL |
|---|---|---|---|
| 100 | USD 175 | USD 175 | USD 150 |
| 500 | USD 875 | USD 875 | USD 750 |

Detail, customers and scale in [business-model.md](business-model.md).

## 9. Where we are going

Stage 1 is the only one with committed deliverables. The others are our long-term direction, and each will have its own plan and funding.

| Stage | What | Goal |
|---|---|---|
| 1 | The Instawards sprint on testnet | The three deliverables described in the [README](../README.md#the-30-day-instawards-sprint) |
| 2 | An external security audit | Then the first exhibition with a museum |
| 3 | The 2028 Biennial | Its 40th anniversary edition, with stamps to every sculptor while they carve in the open |
| 4 | Night of Museums and gallery events | Across Chaco and northeast Argentina, then Argentina's main art hubs and Latin America, city by city |

**What we do not do.** We do not launch a tradable token and we do not sell fractions of works.

## 10. Team

**Facundo Ayala** (engineering and sales) and **Lucía Paz** (design, art and sales), from Resistencia, Chaco, Argentina. Lucía drew the identity and each seal.

## 11. More material

| | |
|---|---|
| [README](../README.md) | The project presentation and how to run it |
| [architecture.md](architecture.md) | The pieces and the folders, in detail |
| [contract.md](contract.md) | Every function of the contract, events and storage |
| [transactions.md](transactions.md) | Every transaction on testnet, with its receipt |
| [business-model.md](business-model.md) | Customer, prices, split and scale |
| [care.md](care.md), [terms.md](terms.md), [privacy.md](privacy.md) | How we look after people |
