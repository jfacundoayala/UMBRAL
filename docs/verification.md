# Verification guide

How to check each deliverable of the Instaward, in about fifteen minutes and with no code. Each step is a link to open and one thing to look at. Everything is on Stellar testnet, with test money.

On Stellar Expert, tap the small double arrow at the right of the operation to open its details. Amounts there have 7 decimals, so 35000000 is 3.50 USDC.

The plan says *coin* and *mark*. In English the project now calls them **seal** and **stamp**, and on the web, in Spanish, they are *moneda* and *huella*. They are the same thing ([glossary](glossary.md)).

## Deliverable 1. Contracts no single key can touch

| # | What to check | Open | What you should see |
|---|---|---|---|
| 1 | The release is the code on the network | [Release contrato-10](https://github.com/jfacundoayala/umbral/releases/tag/contrato-10), then the public runs of the [main contract](https://github.com/jfacundoayala/umbral/actions/runs/49965275665) and the [seal contract](https://github.com/jfacundoayala/umbral/actions/runs/49965292148) | Both runs in green. They compare the release with the network byte for byte |
| 2 | The admin needs two of three signatures | [The admin account](https://stellar.expert/explorer/testnet/account/GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7) | Three signers of weight 1 and a threshold of 2 |
| 3 | A sensitive change signed by two people | The new code of the main contract, [proposed](https://stellar.expert/explorer/testnet/tx/262d93c3afabc46c9a6f508764b521d777c996991cbd91c0ca9a05c55108912f) and [installed](https://stellar.expert/explorer/testnet/tx/3536fc06833f6e1f832405182827216310399fd03074cf9a2f408b16e713ea2b) | Two signatures on each one. The procedure is in [multisig.md](multisig.md) |
| 4 | A stamp above 5 USDC is split whole | [A 10 USDC stamp](https://stellar.expert/explorer/testnet/tx/6335cd2753a60e31950d3a7fe4872ec06f346d40d01eb0d6b2d2eb75143a5e07) | In the details, 35000000 credited to the artist, 35000000 to the venue and 3 USDC sent to UMBRAL, in one transaction |
| 5 | A venue signs its own cap | [The cap of a room's fund](https://stellar.expert/explorer/testnet/tx/3578299686bc874e5d007d92b511b45c48259b253d6af6d1d91f0c3b9a13eaa1) | `fijar_tope_fondo`, signed by the venue |
| 6 | A seal with its SEP-50 event | [Seal no. 30](https://stellar.expert/explorer/testnet/tx/9acb315fa67d30a078bed65f756f790c1b7949ca3533645484b58c4e02c42efb) | In the details, the `mint` event, with the visitor's account and the number 30 |
| 7 | The security report | [docs/audits](audits/README.md) | Two reviews, with the result of every finding and the commit of each fix, the [coverage of the Soroban security guides](audits/security-guides.md), the static analysis and the threat model |
| 8 | The contract tests pass in public | [CI on the main branch](https://github.com/jfacundoayala/umbral/actions/workflows/ci.yml?query=branch%3Amain) | The latest run in green, with the job "Contract (Soroban tests)" and its 177 tests |

## Deliverable 2. A Stellar account in one touch

| # | What to check | Open | What you should see |
|---|---|---|---|
| 1 | An account that never held XLM | [An account opened with a passkey](https://stellar.expert/explorer/testnet/contract/CCR4ILCMZLPC2UP5KOQLS7CUD4LIT4SBCFM5QXNVGZOJWGTKYQ3WMXXQ) | It is a contract, and its only balance is in USDC. It never held XLM |
| 2 | It received its seal | [The seal](https://stellar.expert/explorer/testnet/tx/d3c045b4bcf69a91e2ac6964d2a2f85967871ee8ef0e36338cb7df3191fd9ea9) | `recibir`, authorized by that account |
| 3 | It left a stamp, and UMBRAL paid the fee | [The stamp](https://stellar.expert/explorer/testnet/tx/426db3428773e508ffb6692f5434cd5271dc93b294ec2e94f7cd312282e5ced1) | In the details, 5 USDC leave the account. The fee comes out of UMBRAL's account `GDMJ…S3I3` |
| 4 | It works on a real phone | [A stamp left from an Android phone](https://stellar.expert/explorer/testnet/tx/a2386f4f6c8c1b19c4b9a8738cc790269de2f52a3cb5c0a32ca3de3bcd91b5a6) on 17 Dec 2026, signed with its owner's fingerprint | In the details, 5 USDC leave the account that the same phone had opened that day |
| 5 | Try it yourself | The steps of Deliverable 3, on your phone | You never need a wallet or a recovery phrase |

The recorded walkthrough of this deliverable is the demo video, planned for the last week, from 4 to 12 Jan 2027. The check on an iPhone is added here with its receipt.

## Deliverable 3. The whole visit, proven on a phone

On your phone, in Chrome or Safari, open [umbralmuseo.vercel.app/demo](https://umbralmuseo.vercel.app/demo). The buttons are in Spanish.

1. Tap the **"Entrar"** button in the middle of the screen and then **"Crear mi cuenta"**. Your phone asks for your fingerprint, face or code. That opens the account.
2. Tap **"Llegué a la sala"**. At a real door, someone from the museum scans your code.
3. Tap **"Recibir mi moneda"**. That is the seal.
4. Tap **"Ver la obra"** and then **"Cargar saldo gratis"**, which gives you 10 test USDC.
5. Write what you felt, add a name and tick the permission box. Tap **"Firmar y pagar"** and then **"Ver el comprobante"**, the public receipt. Its details show one payment split 35/35/30.

| # | What to check | Open | What you should see |
|---|---|---|---|
| 1 | The whole visit runs in CI | [CI on the main branch](https://github.com/jfacundoayala/umbral/actions/workflows/ci.yml?query=branch%3Amain) | The latest run in green, with the job "Browser walkthroughs (desktop and phone)". In CI the test answers what the visit sends, while the reads and the relayer rules are the real ones, and the real visits on testnet are the receipts in [transactions.md](transactions.md#openzeppelin-relayer-on-the-public-demo-23-dec-2026) |
| 2 | What a visit costs | [costs.md](costs.md) | Five whole visits with their receipts, and an exhibition with 100 visitors |
| 3 | Others can reuse it | [builder-guide.md](builder-guide.md) | The split contract and the sign-in with a fingerprint, step by step |
| 4 | A withdrawal through an anchor | [anchor.md](anchor.md) | SEP-10, SEP-45 and SEP-24, with the receipt of the 5 USDC |

The private test with invited visitors and the demo video belong to the last week of the plan, from 4 to 12 Jan 2027. Their receipts are added here when that test closes.
