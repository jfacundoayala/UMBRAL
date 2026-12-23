# Coverage against the Soroban security guides

The review of Deliverable 1 is done against the Soroban security guides, on five topics. This page shows the coverage, rule by rule. It was checked on 23 Dec 2026 on the code of both contracts in the main branch (contrato-11), and a second reading then tried to prove each answer wrong. Testnet runs contrato-10 today. The single transfer per payment and the treasury share that waits reach it with contrato-11 ([week 2 review](week-2-review.md)).

Every test named here runs in [CI](https://github.com/jfacundoayala/umbral/actions/workflows/ci.yml?query=branch%3Amain) on every change.

## Authorization

Guides: [authorization](https://developers.stellar.org/docs/learn/fundamentals/contract-development/authorization), [contract authorization](https://developers.stellar.org/docs/build/guides/auth/contract-authorization), [testing authorization](https://developers.stellar.org/docs/build/guides/testing/test-contract-auth).

| What the guides ask | In UMBRAL | Test |
|---|---|---|
| Whatever spends or changes something needs a signature | Every such function asks for it. Only the ones that extend the life of a datum are open to anyone | `every_function_requires_the_right_signature` in both contracts |
| The signer comes from storage, not from the caller | The admin and the museum of a room are read from the contract | `admin_closes_an_upcoming_exhibition_and_others_cannot`, `nobody_receives_the_seal_of_someone_else` |
| A payment is signed at the entry point, not only in the transfer | The five functions that take a payment ask for the payer's signature first | `every_payment_requires_the_payers_signature` |
| Before paying out, check who asks | A balance goes only to its owner and a fund only to its museum | `nobody_collects_or_invites_with_the_signature_of_another` |
| The admin is set in the constructor | In both contracts. There is no `initialize` that someone else could call | `constructor_emits_its_event_and_saves_the_notice_period` |
| A new admin proves that it can sign | It has to sign the handover in both contracts | `new_admin_signs_when_applying_and_the_old_one_loses_control` in the main contract, `every_function_requires_the_right_signature` in the seal contract |

## Storage and TTL

Guides: [choosing the right storage](https://developers.stellar.org/docs/build/guides/storage/choosing-the-right-storage), [storage strategies](https://developers.stellar.org/docs/build/guides/storage/storage-strategies), [state archival](https://developers.stellar.org/docs/learn/fundamentals/contract-development/storage/state-archival), [network limits](https://developers.stellar.org/docs/networks/resource-limits-fees).

| What the guides ask | In UMBRAL | Test |
|---|---|---|
| Shared settings in the instance, each person's data in its own entry | Stamps, balances, funds, rooms and seals have their own persistent entry | `balances_funds_and_rooms_are_renewed_without_touching_the_data` |
| Nothing that must survive goes in temporary storage | Neither contract uses temporary storage. What is archived can be restored | `renewing_extends_the_life_without_touching_the_data` |
| A deadline is a stored date, never the life of an entry | Shows, arrivals and proposals compare a stored date with the time of the network | `proposal_expires_after_14_days_and_can_be_proposed_again` |
| Use extends the life of the data | Paying, collecting and receiving a seal extend what they write. Anyone can extend a stamp, a balance, a fund, a room or a seal | `renewing_extends_the_life_without_touching_the_data`, `anyone_can_extend_the_life_of_a_stamp`, `anyone_can_extend_the_life_of_a_seal` |
| Every loop and every list has a limit | Reply chains stop at 64 and pages at 100. The seal list grows by one per event (H-9) | `chain_never_exceeds_the_length_that_can_be_checked`, `account_with_a_thousand_seals_can_receive_another` |

## Arithmetic

Guide: [integer arithmetic](https://developers.stellar.org/docs/learn/fundamentals/contract-development/types/integer-arithmetic).

| What the guide asks | In UMBRAL | Test |
|---|---|---|
| Overflow stops the operation | `overflow-checks = true` in the release build, and amounts use checked operations | `absurd_amount_gives_a_clear_error` |
| The shares always add up to the amount | The last share is a subtraction, so not a cent is lost or created | `property_in_an_exhibition_the_split_adds_up_for_any_amount` |
| Rounding never favors whoever repeats a call | The credited shares are rounded down and the payer never gets anything back | The same property test, with 200 random cases |
| Zero, negative or out-of-range values are refused | At the start of each function, with an error of its own | `negative_price_is_rejected`, `zero_or_negative_gift_is_rejected` |

## Token calls

Guides: [the Stellar Asset Contract](https://developers.stellar.org/docs/build/guides/tokens/stellar-asset-contract), [paying out from a contract](https://developers.stellar.org/docs/build/guides/tokens/pay-out-from-a-contract), [cross-contract calls](https://developers.stellar.org/docs/learn/fundamentals/contract-development/contract-interactions/cross-contract).

| What the guides ask | In UMBRAL | Test |
|---|---|---|
| Only tokens from a trusted list | Only currencies that the admin gave a price to | `removing_a_token_stops_new_payments_but_not_collections` |
| The payer signs the exact amount and leaves no allowance | One transfer per payment. The contract never uses `approve` or `transfer_from` | `payer_signs_a_single_transfer_for_the_exact_amount` |
| The contract keeps its own record of what it owes | Balances and funds are stored per account or room, and per currency | `random_operations_custody_always_adds_up` |
| Whoever cannot receive does not block the rest | Shares are credited and collected one by one. If the treasury cannot receive, its share waits | `frozen_treasury_stops_nobody` |

## Upgrades

Guides: [upgrading contracts](https://developers.stellar.org/docs/build/guides/conventions/upgrading-contracts), [SEP-49](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0049.md), [verifying a deployed contract](https://developers.stellar.org/docs/build/guides/conventions/verify-deployed-contract).

| What the guides ask | In UMBRAL | Test or proof |
|---|---|---|
| Only the admin changes the code | It signs both the proposal and the installation, and the admin is a 2-of-3 multisig | `every_function_requires_the_right_signature` in both contracts |
| Several signatures and a notice period | Two signatures on testnet, plus 7 days of notice planned for mainnet | `upgrade_is_not_applied_before_the_notice_period` |
| The installed code can be traced to its source | Each installed contract names its release in its own metadata, and a public run compares them byte for byte | [Main](https://github.com/jfacundoayala/umbral/actions/runs/49965275665), [seals](https://github.com/jfacundoayala/umbral/actions/runs/49965292148) |
| An update keeps the data | The test installs another version and reads the same data | `real_upgrade_is_applied_after_the_notice_period_and_keeps_the_data` |

## What this comparison adds

The missing test on payments is already in: `every_payment_requires_the_payers_signature`. The rest are improvements of low or informational severity, and none of them puts money at risk.

| Improvement | Why |
|---|---|
| The seal contract also announces the code proposal that a change of admin deletes | The main contract already does |
| Extend the life of the root work, and of the room when exhibiting is free | Today those two are read without being extended. If they were archived they would be restored, not lost |
| Send UMBRAL's share as the last step of a payment | The network already blocks re-entry. This order makes it visible in the code |
| Add the version number that SEP-49 suggests (`binver`) | The release is already in the metadata. This is the standard key for it |
| Run the update from the installed version in CI, for both contracts | It was done by hand for the main contract, starting from the code installed on testnet ([week 2 review](week-2-review.md#how-it-was-checked)). The test in CI starts from today's code and installs an older version |
