# Withdrawing to a bank account: the flow with Stellar's test anchor

An anchor turns USDC into local money. This is the flow for an artist who withdraws from UMBRAL and wants it in their bank, tested against Stellar's public test anchor, `testanchor.stellar.org`. To repeat it, run `node scripts/test-anchor.mjs` from `app/`. The script uses a throwaway key generated on the spot and sends no payment.

| Step | Standard | Result on 16 and 17 Dec 2026 |
|---|---|---|
| Find the anchor's services and its key | SEP-1 | Works. It accepts the same test USDC as UMBRAL |
| Prove who you are, with a wallet (G…) | SEP-10 | Works. The session opens |
| Prove who you are, with a passkey account (C…) | SEP-45 | Works. On 17 Dec 2026 the account [`CDRM…GPLK`](https://stellar.expert/explorer/testnet/contract/CDRMBIT36WDCJXVPUO7DQ4SKVW4NI6T6VZZNLCVH7UMIXAL36B3FGPLK), opened with a passkey, signed the challenge, got its session and opened a withdrawal |
| Open the withdrawal, from 1 to 10 USDC | SEP-24 | Works. The anchor opens its own page |
| Fill in the bank details | SEP-24 | Works. Filled in by hand on 17 Dec 2026, with made-up details |
| Send the USDC and see it completed | SEP-24 | Works. A passkey account sent [5 test USDC](https://stellar.expert/explorer/testnet/tx/e156dacc6de17b46d340cd6c4660278de696a6240aea1341fd2eb016d2176289), UMBRAL paid the network fee, and the anchor marked the withdrawal completed, with 4.50 out and 0.50 as its fee |

**What we check before signing.** The challenge has to come from the key the anchor published, name this account and this anchor, call only the anchor's login contract, and authorize nothing else inside.
