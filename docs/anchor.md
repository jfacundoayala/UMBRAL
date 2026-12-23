# Withdrawing to a bank account: the flow with Stellar's test anchor

An anchor turns USDC into local money. This is the flow for an artist who withdraws from UMBRAL and wants it in their bank, tested against Stellar's public test anchor, `testanchor.stellar.org`. To repeat it, run `node scripts/test-anchor.mjs` from `app/`. The script signs in with SEP-10 using a key made on the spot, opens a withdrawal with SEP-24, and asks for a SEP-45 challenge and checks it. Signing that challenge takes a passkey, which a terminal script does not have, so that part and the payment were done in the browser on 17 Dec 2026. The script sends no payment.

| Step | Standard | Result on 16 and 17 Dec 2026 |
|---|---|---|
| Find the anchor's services and its key | SEP-1 | Works. It accepts the same test USDC as UMBRAL |
| Prove who you are, with a wallet (G…) | SEP-10 | Works. The session opens |
| Prove who you are, with a passkey account (C…) | SEP-45 | Works. On 17 Dec 2026 the account [`CDFU…MYFK`](https://stellar.expert/explorer/testnet/contract/CDFUGRJY7XNYK73RSCU5OVPUPQWL77Q6ZPVDJKNLX7GL23CWILWLMYFK), opened with a passkey, signed the challenge and got its session |
| Open the withdrawal, from 1 to 10 USDC | SEP-24 | Works. The anchor opens its own page |
| Fill in the bank details | SEP-24 | Works. Filled in by hand on 17 Dec 2026, with made-up details |
| Send the USDC and see it completed | SEP-24 | Works. The same account sent [5 test USDC](https://stellar.expert/explorer/testnet/tx/e156dacc6de17b46d340cd6c4660278de696a6240aea1341fd2eb016d2176289), UMBRAL paid the network fee, and the anchor marked the withdrawal completed, with 4.50 out and 0.50 as its fee. The anchor's number for it is `d3732853-4a21-4b1f-859b-0b2ad9115c31` |

**What we check before signing.** The challenge has to come from the key the anchor published, name this account and this anchor, call only the anchor's login contract, and authorize nothing else inside.
