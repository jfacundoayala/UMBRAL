# What a visit costs

With UMBRAL a visitor never pays a network fee. This page measures how much that is, from the fee the network really charged in whole visits on Stellar testnet between 18 and 23 Dec 2026. To repeat it, run `node scripts/measure-visit-cost.mjs 100` from `app/`. It only reads.

**When UMBRAL pays all four steps, a whole visit costs it between 5 and 34 US cents. From each 5 USDC stamp in an exhibition, UMBRAL receives 1.50.**

## Five whole visits

In each one a visitor who never held XLM opened an account with a passkey, was registered at the door, received a seal and left a 5 USDC stamp. Every amount is in XLM.

| Visit | Account | Arrival | Seal | Stamp | Total | In USDC |
|---|---|---|---|---|---|---|
| 18 Dec | [0.0488](https://stellar.expert/explorer/testnet/tx/46cbcef993f4ee7bd5c897d45d3fa908fb8e3069f318f7111d05290cca2db9ee) | [0.3534](https://stellar.expert/explorer/testnet/tx/cf3e90550b6044ce5adc3050ffeb1f0a6aa6ecf7f66e18fa6d1e86e7ee5b73a3) | [0.6742](https://stellar.expert/explorer/testnet/tx/b0e5a48d3843b7c0057e9f8294ba4034e79f7560fb24c3f332c2358d5262170c) | [0.6477](https://stellar.expert/explorer/testnet/tx/7c90059c99583863bc1e275945f13e2c9e108f2296444fafb764d35af68977c8) | **1.7241** | 0.20 |
| 21 Dec | [0.0782](https://stellar.expert/explorer/testnet/tx/da17db0a77565388c2d5ba054e2decbfb9f5bb701b6f76317f9ee8540e9d5d37) | [0.4830](https://stellar.expert/explorer/testnet/tx/b8c65c769afa43c311566c70ad2d2b5b73d96890c7b6dfbf2274a673b14f97c9) | [1.0091](https://stellar.expert/explorer/testnet/tx/19771b4df58320aa4250f581766dbeca49691897803cf41737bf88fd14b14dc9) | [0.9060](https://stellar.expert/explorer/testnet/tx/b50d2f36069bee426ce1b3a59cc9cc1b51ba4d25750ff0b5b28bc1f8cb402760) | **2.4763** | 0.28 |
| 22 Dec | [0.0947](https://stellar.expert/explorer/testnet/tx/222be079cea2a1f3715d9615b25a022be9246f4e2f0fd8fe1a55e8b88c07bfda) | [0.5830](https://stellar.expert/explorer/testnet/tx/f79375413e633b27b0a19483cd014fbea94f59750ab27ef2091d3c41aac02335) | [1.2153](https://stellar.expert/explorer/testnet/tx/d99e7f2caaa77ea628b521bc95bffa9a84ebab74e6c5f137aba0a6e4dfb190bd) | [1.0679](https://stellar.expert/explorer/testnet/tx/e5262e58f166ce6ac03ed4e9c35402d9dda559655dc7c89d58b6971500a883b7) | **2.9609** | 0.34 |
| 23 Dec, 09:47 UTC | [0.0147](https://stellar.expert/explorer/testnet/tx/f71876e258b3a0553e86e1e7744805122b2fce90919b6f06014e78134e806b11) | [0.0800](https://stellar.expert/explorer/testnet/tx/ea8a8a206615c357e36bd0d293bc13ca39148d5261c971a36e760a780158038e) | [0.1671](https://stellar.expert/explorer/testnet/tx/d3c045b4bcf69a91e2ac6964d2a2f85967871ee8ef0e36338cb7df3191fd9ea9) | [0.1458](https://stellar.expert/explorer/testnet/tx/426db3428773e508ffb6692f5434cd5271dc93b294ec2e94f7cd312282e5ced1) | **0.4076** | 0.05 |
| 23 Dec, 20:01 UTC | [0.0234](https://stellar.expert/explorer/testnet/tx/6fbc3a48c5d05e96cfef8c329cebd09d9541666c34001b4f80f36b60a31985bb) | [0.1345](https://stellar.expert/explorer/testnet/tx/0f7f7f51d16bad46b6630653a56f3f47f13a6e03b369a34967d27a8569852b3f) | [0.2805](https://stellar.expert/explorer/testnet/tx/d1b849dc919bdd4f95fdea16c4f0396e042036daaffd270095d8bb625d6ad423) | [0.2443](https://stellar.expert/explorer/testnet/tx/d1c2a89f55d7ec483aeb978b116dfbc6568273aa078b8e08bb72397d3f03acb5) | **0.6827** | 0.08 |

Every row is converted at the rate of 23 Dec 2026, 0.1146 USDC per XLM. The account of the first visit was opened the day before. In these visits the arrival was paid by the account of the demo room, which UMBRAL runs. It is counted because at a museum's door [UMBRAL pays that fee](transactions.md#contrato-9-16-dec-2026) too. Withdrawing what a stamp paid costs about 0.001 XLM more.

The plan estimated about 4 US cents per stamp. Measured in these visits, the stamp alone cost between 2 and 12 cents, with the estimate inside that range. What moves it is testnet's storage rent, which went up and came back down within these days, as [explained below](#why-the-same-visit-changes-price). Mainnet is at the minimum price, the one testnet returned to right after the last visit.

## An exhibition with 100 visitors

If each visitor leaves one stamp of 5 USDC, with the 35/35/30 split.

| Who | Per stamp (USDC) | 100 visitors (USDC) |
|---|---|---|
| The artist | 1.75 | 175 |
| The museum | 1.75 | 175 |
| UMBRAL | 1.50 | 150 |
| **Total paid by visitors** | **5.00** | **500** |

UMBRAL pays the network out of its 150 USDC.

| Price of the network | 100 visits (XLM) | 100 visits (USDC) | What UMBRAL keeps (USDC) |
|---|---|---|---|
| The lowest measured, 23 Dec in the morning | 40.76 | 4.67 | 145.33 |
| The latest measured, 23 Dec in the evening | 68.27 | 7.82 | 142.18 |
| The highest measured, 22 Dec | 296.09 | 33.93 | 116.07 |

The artist and the museum receive the same in the three cases, because the split never touches the network fee.

## Why the same visit changes price

In these five visits at least 90% of what each step cost was storage rent, which pays for keeping the account, the seal and the stamp on the network. Stellar raises the price of that rent as its storage fills up. At the visit of 22 Dec 2026 testnet was at 99.6% of its target of 7 GB. It passed the target that morning, and the network raised it twice the same day, [to 9 GB in ledger 6388230](https://stellar.expert/explorer/testnet/ledger/6388230) and [to 11 GB in ledger 6391398](https://stellar.expert/explorer/testnet/ledger/6391398). By the next morning the same visit cost seven times less, with the same contracts. On 23 Dec at 20:10 UTC the target went up again, [to 13 GB in ledger 6406590](https://stellar.expert/explorer/testnet/ledger/6406590), and the rent went down to the minimum. The links show the date of each ledger. The raise itself is in the ledger's configuration upgrade, which Stellar's RPC returns with `getLedgers`.

| Network | Storage in use | Rent price (stroops per KB) |
|---|---|---|
| Testnet, at the visit of 23 Dec 2026, 20:01 UTC | 71% of its target | 2,277 |
| Testnet, after the raise of 20:10 UTC | 60% of its target | 1,000, the minimum |
| Mainnet, on 23 Dec 2026 | 59% of its target | 1,000, the minimum |

Mainnet stays at the minimum while its storage is under two thirds of the target. The script prints both prices every time it runs, so the number is checked again before launching.

**What protects UMBRAL's money.** For the accounts opened with a fingerprint or face, the server never pays more than 2 XLM for one action or 300 XLM in one day, and it simulates every action before paying. See [the relayer rules](passkeys-model.md#the-relayer-umbral-pays-how-not-to-lose-money).

## Keeping the contracts alive

A contract's code pays rent too. The contract renews itself for 120 days, and the network charges that renewal to whoever makes the first call that needs it. So that no visitor meets that bill, UMBRAL extends both contracts to the network's maximum, some 180 days, right after uploading new code and before installing it, and again every two months. It is done with the command `stellar contract extend`, once for the code and once for the data of each contract, with no change to the contract. The Stellar docs explain it in [Keep your contract's data alive](https://developers.stellar.org/docs/build/guides/archival/keep-data-alive).

| What it cost | XLM | Receipt |
|---|---|---|
| Main contract (contrato-10), 179 days, on 17 Dec 2026 | 344.19 | [96f2f039…](https://stellar.expert/explorer/testnet/tx/96f2f0399f479d16565a5ae543c617d35e6e4369ca4a4602c569f05ca33c1d51) |
| Seal contract (contrato-10), 179 days, on 17 Dec 2026 | 152.41 | [377a5487…](https://stellar.expert/explorer/testnet/tx/377a54878c2fb82764906d75c18d59afe0aab48b99e3d817a24a10b45dd15250) |
| **Both** | **496.60** | |

On mainnet the rent is cheaper. Simulated there on 17 Dec 2026 with the same code and without sending anything, putting both contracts on the network with 120 days of rent included costs 77.34 XLM, about 9 USDC (53.62 for the main one and 23.72 for the seals).
