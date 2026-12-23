# Week 2 review, contracts and server functions

**Scope.** A second pass over both contracts, this time against the rules a museum and an artist sign, and a first full review of the server functions that touch money or signatures. The team did it. An external audit is requested before opening with real money.

**Result.** Seven findings, all fixed, each one with its test. The six in the contracts are in the code of this repository and reach testnet together in the next contract version, contrato-11. The one in the server (H-24) is already running.

| Finding | Severity | What it was | How it was fixed | Test | Commit |
|---|---|---|---|---|---|
| H-18 | Medium | An artist could exhibit for free in a show, leave it the same day and keep the room's share | Works exhibited for free keep the split the artist signed until the show ends. The museum can still give up its share | `leaving_the_exhibition_does_not_take_the_museum_share_of_free_works`, `after_leaving_only_the_free_works_of_that_exhibition_stay_committed`, `leaving_returning_and_leaving_does_not_change_the_free_work_split` | [5acb0fd](https://github.com/jfacundoayala/umbral/commit/5acb0fd) |
| H-19 | Medium | An unused invitation never expired, so a room's fund could pay a stamp months after the visit | The invitation lasts 7 days from the arrival the museum registered | `invitation_lasts_seven_days_from_the_arrival` | [bcb8b0d](https://github.com/jfacundoayala/umbral/commit/bcb8b0d) |
| H-20 | Medium | If the treasury account could not receive USDC, nobody could leave a stamp. It was H-17 in the [week 1 review](week-1-review.md), accepted on testnet | UMBRAL's share waits as a balance in the contract and the visitor's payment goes through | `frozen_treasury_stops_nobody`, `payer_signs_a_single_transfer_for_the_exact_amount` | [40f110f](https://github.com/jfacundoayala/umbral/commit/40f110f) |
| H-21 | Low | Some functions had no test proving whose signature they ask for | Every function that needs a signature is called without it and has to fail, and so are the five that take a payment. Another test runs random operations and checks that the money in custody always adds up | `every_function_requires_the_right_signature` in both contracts, `every_payment_requires_the_payers_signature`, `random_operations_custody_always_adds_up` | [645b670](https://github.com/jfacundoayala/umbral/commit/645b670) · [d74eff5](https://github.com/jfacundoayala/umbral/commit/d74eff5) |
| H-22 | Low | Changing the address of the seals' links did not tell wallets to read them again, and `get_approved` answered for a seal that does not exist | The contract emits `batch_metadata` and fails on a seal that does not exist, as SEP-50 asks | `changing_the_link_tells_wallets_with_batch_metadata`, `get_approved_of_a_missing_seal_fails` | [a780bb8](https://github.com/jfacundoayala/umbral/commit/a780bb8) |
| H-23 | Low | A new admin of the seal contract inherited a code proposal made by the previous one | Applying the new admin deletes it | `new_admin_does_not_inherit_a_code_proposal` | [838dfc6](https://github.com/jfacundoayala/umbral/commit/838dfc6) |
| H-24 | Medium | `patrocinar` limited how many actions it pays per day but not how much XLM, so the worst day had no ceiling in money | 150 XLM a day, counted apart from the phone accounts. If the database does not answer, it does not pay | `patrocinar.test.ts` | [0d30814](https://github.com/jfacundoayala/umbral/commit/0d30814) |

H-18 protects works exhibited for free from contrato-11 on.

## The server functions, letter by letter

| Letter | `patrocinar` (pays the network fee) | `publicar` (makes a stamp visible) |
|---|---|---|
| S | Checks that the signature is from the account that sends the action | Trusts only what the contract says about the author |
| T | Pays the action exactly as it was signed and compares what it declares with a new simulation | Recalculates the code of the text, the photo and the audio, and compares it with the one on the network |
| R | Every payment is a public transaction | Keeps the receipt, after checking that it belongs to that stamp. One receipt never serves two stamps |
| I | Its key lives in the private part of the database and never reaches the browser | Reads only the draft it was asked for and returns none of its content |
| D | Limits per connection, per account and per day, and a daily ceiling in XLM (H-24) | Asks the network first, so an unpaid stamp costs one query and downloads no files |
| E | A closed list of contracts and functions | A single step, from draft to published, and only if the network says it was paid |

The limit per connection was tried on the published function on 21 Dec 2026. Sending a made-up address in the `X-Forwarded-For` header does not get around it.

## How it was checked

- 177 contract tests, 144 of the main contract and 33 of the seal contract.
- 47 faults introduced on purpose, 36 on signatures and 11 on the fixes. The tests caught all of them.
- The main contract was updated in a test from the version installed today to the new one, with data already loaded. Everything read the same.
- Clippy and Scout on the final code, with the detail in [static-analysis.md](static-analysis.md).
