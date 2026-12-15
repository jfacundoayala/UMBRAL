# Check it on Stellar Expert

This guide shows you, link by link, that everything UMBRAL says really happens on the Stellar testnet.

## The path

```mermaid
flowchart LR
    P[Public with their phone] --> W[Web in React, on Vercel]
    W --> B[Wallet with Stellar Wallets Kit]
    B --> U["UMBRAL contract<br/>CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72<br/>dejar_huella: exhibit a work<br/>comentar: leave a mark<br/>apoyar · cobrar<br/>split in the same payment · artist's balance"]
    S[The room at the door] --> Q[Scans the person's QR]
    Q --> M["Coin contract<br/>CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB<br/>habilitar: an UMBRAL ABIERTO<br/>emitir: the coin"]
    M --> C["'I was there' coin in the person's account"]
    M -. reads who registered the room .-> U
    W --> D[(Database: texts and photos)]
    D -. the content hash stays on the network .-> U
```

Texts and photos live in a database. The network keeps the code (hash) of each piece of content, so nobody can change it without it showing.

## What to look at

| What is being proved | Where to see it | What you will see |
|---|---|---|
| The UMBRAL contract exists and is used | [UMBRAL contract](https://stellar.expert/explorer/testnet/contract/CDYPDVAVSNZ7EQDBN44YN23H26WJP4FIUM5O5KW6RRTKLSPLIS7NHK72), History tab | Every work, mark and payment, one by one |
| The coin contract exists and is used | [Coin contract](https://stellar.expert/explorer/testnet/contract/CBHTT5RSWIPNSWBLVXO6B5EGX3JIE42WMPTTCSPM3XHVBXBDSC5EZIGB), History tab | Every UMBRAL ABIERTO enabled and every coin issued |
| A mark paid and split in the same payment | [tx c86ca354…](https://stellar.expert/explorer/testnet/tx/c86ca354db1c63b2bce7e77b50aadb1d32740ece669c59216bbf3ef097e8af57) | `comentar(...)` with 50 test XLM (CDLZ…CYSC is native XLM). In the same transaction 17.5 goes to UMBRAL (35%) and 32.5 stays in the artist's balance (65%) |
| A mark inside an exhibition, at 35/35/30 | [tx a890895a…](https://stellar.expert/explorer/testnet/tx/a890895a31404dbdbafe3e9efcd2e178347096e165a73ab0d599c1378a15d833) | `comentar(...)` with 50 XLM on a work exhibited in a museum's room: 17.5 to the museum, 17.5 to the artist and 15 to UMBRAL. Before that, the room was opened ([tx 6845273a…](https://stellar.expert/explorer/testnet/tx/6845273a101dd3a0e9811524f3e2424c2db34bdb68e9ce13ce2cc24efcd23c7c)), UMBRAL opened the exhibition ([tx 614f8a19…](https://stellar.expert/explorer/testnet/tx/614f8a199bb47befc397686356c474fb605f82ae4a83a5cee5e414679c772307)) and the artist accepted it ([tx 0b4cc284…](https://stellar.expert/explorer/testnet/tx/0b4cc2849c8f56b41b00ed7bded6c481b51cebb7c2bc54cfe8c1a831056f217a)) |
| The museum withdraws its share | [tx 7d27a29e…](https://stellar.expert/explorer/testnet/tx/7d27a29e1f8135cc611f15b906b6f9d5dec28e0389b357c008bc7ae1f6dad769) | `cobrar(...)` signed by the museum: it withdraws its 17.5 XLM |
| An UMBRAL ABIERTO is enabled | [tx 2771629a…](https://stellar.expert/explorer/testnet/tx/2771629a365a0afa120431d5d1bc885609632a9b0044f0452d20d17391684403) | `habilitar(...)` signed by UMBRAL: "Ejemplo pensado para el Archivo Histórico: cartas de puertas abiertas", theme `archivo` |
| The first 'I was there' coin | [tx d33618b0…](https://stellar.expert/explorer/testnet/tx/d33618b0f465f7a5030af7ac84d01293af80a6cf509de35ff8c38048748cb0ae) | `emitir(...)` signed by the museum of the room. Coin No. 1 reaches the person's account |
| A support for a work | [tx 7fb45eb5…](https://stellar.expert/explorer/testnet/tx/7fb45eb5cec53bd5020c10ed0af3794695e081744410772f4901d3f8403cfd1b) | `apoyar(..., CDLZ…CYSC, 20000000)` is 2 XLM. From contract `CBPXN2SA…V3TP`, with the same function |
| The artist withdraws whenever they want | [tx eb193725…](https://stellar.expert/explorer/testnet/tx/eb193725dfba15fbd1c13abc77c6233a4ba9afd590d9f8bae96356dd2c3836ef) | `cobrar(GDNB…Z5WU, CDLZ…CYSC)`: the artist withdraws their 32.5 test XLM and their balance goes to 0 |

All of them are from the current contracts, except the support, which is from an earlier contract with the same function. The marks and the withdrawals were made on 5 Dec 2026 with demo accounts: one outside an exhibition (65/35) and one inside a museum exhibition (35/35/30).

More receipts in [transactions.md](transactions.md).

## Why it says unverified

Stellar Expert can show "Source code: Unavailable" because it does not compile the code on its own. The check is done and it is public. Both contracts have code installed that was compiled in a verifiable way from a release of the repo ([contrato-5](https://github.com/jfacundoayala/umbral/releases/tag/contrato-5) for the coins, since 5 Dec 2026, and [contrato-7](https://github.com/jfacundoayala/umbral/releases/tag/contrato-7) for the UMBRAL contract, since 6 Dec 2026). Both came back "Verified" byte for byte: [coins, run 47490905747](https://github.com/jfacundoayala/umbral/actions/runs/47490905747) and [UMBRAL contract, run 47659931068](https://github.com/jfacundoayala/umbral/actions/runs/47659931068). Anyone can repeat it with the [verify-contract](../.github/workflows/verify-contract.yml) workflow.

## Why the contract is the central piece

- The payment and the split happen in the same transaction: 35% artist, 35% museum and 30% UMBRAL in an exhibition; 65% artist and 35% UMBRAL outside one. There is no step in between.
- Nobody holds the artist's money. It stays in their name in the contract and they withdraw it whenever they want.
- No function lets the admin move the artist's balance: only the artist signs `cobrar`. A code change is announced on the network before it is applied: with 7 days' notice on mainnet. On testnet, the new contracts (contrato-9) have no wait, so changes can be tested right away; the one running on testnet today has 24 hours.
- Only the museum of the room issues the 'I was there' coin, and only to the person it registered at the door.
- The coin is not transferred and it is not sold. `transfer` always fails.
