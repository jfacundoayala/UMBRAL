# Static analysis of the contracts

**Tools:** Clippy (`cargo clippy --all-targets -- -D warnings`) and [Scout](https://github.com/CoinFabrik/scout-audit) 0.3.19, the static analyzer for Soroban, over both contracts.
**Date:** 16 Dec 2026, on the final contrato-10 code. Repeated on 21 Dec 2026 on contrato-11, with the same result and no new critical or medium alert.

| Tool | Before | Now |
|---|---|---|
| Clippy warnings | 8 | 0 |
| Scout, critical | 12 | 0 |
| Scout, medium | 15 | 2, both reviewed below |
| Scout, minor | 8 | 8, reviewed below |
| Scout, enhancement | 39 | 43, reviewed below |

## The 12 critical alerts

All twelve were the same type, *integer overflow or underflow*: an addition or a subtraction written with a plain `+` or `-`. None of them could be exploited, because a check before each one kept the numbers in range and the release build stops any operation that overflows (`overflow-checks = true`). Even so, all twelve now use checked arithmetic, so the safety can be read on the line itself.

| Where | What it calculates | What already protected it | Now |
|---|---|---|---|
| `umbral`, `retirar_fondo` | What is left in the fund | The fund has to cover the amount | `checked_sub` |
| `umbral`, `usar_patrocinio` | What is left in the fund | The fund has to cover the price | `checked_sub` |
| `umbral`, `apoyar` | UMBRAL's share of a gift | The artist's share is never above 100% | `checked_sub` |
| `umbral`, `continuar` | What the visitor adds to the fund's payment | Runs only if the amount is higher | `checked_sub` |
| `umbral`, `cobrar_y_repartir` | UMBRAL's share of a stamp | The shares cannot add up to more than the amount | `checked_sub` |
| `umbral`, `contar_obra_gratis` | Free works in a show | Stops at 200 | `saturating_add` |
| `sellos`, `entregar` (2) | Seal number and attendance | One seal per person and event | `checked_add` |
| `sellos`, `habilitar` | Number of events | Only UMBRAL enables events | `checked_add` |
| `sellos`, `encuentros` | Position in the page | At most 100 per page | A bounded loop |
| `sellos`, `token_uri` (2) | Digits of the seal's number | Ten places hold any number | A bounded loop |

The property tests on the split (200 random cases each, inside and outside an exhibition) keep checking that not a single cent is lost or created.

## The medium alerts

| Alert | Before | Now | What was done |
|---|---|---|---|
| Unsafe unwrap | 12 | 0 | They read data the constructor always writes (admin, treasury, artist's share, notice period, main contract, link address). They now go through one function that stops with a clear error (`FaltaDato`) if the datum were missing |
| Storage operation without access control | 2 | 1 | The list of events is now built with an iterator. The one left is the list of seals below |
| Dynamic storage | 1 | 1 | The list of seals below |

**The two that remain point at the same place:** the list of seals of an account, in `entregar`. Adding to it requires the museum's registration and the signature of the museum or the visitor. It grows by one seal per event at most, and UMBRAL enables every event. A test issues another seal to an account with 1,000 (H-9).

## The rest

The 51 minor and enhancement alerts are suggestions, and none of them affects security. Each one was read on the contrato-11 code.

| Alert | Level | How many | Where | Result |
|---|---|---|---|---|
| Storage change events | Enhancement | 38 | 29 functions of `umbral` and 9 of `sellos` | Nothing to change. All 38 already publish an event, in the function itself or in the internal one it calls. Scout reads one function at a time and does not follow the call |
| Assert violation | Enhancement | 4 | The tests | An assert is how a test fails. No contract function uses one |
| Token interface inference | Enhancement | 1 | `name` in `sellos` | The seal follows SEP-50, the standard for unique tokens, and not the one for currencies |
| Unused return enum | Minor | 8 | 4 functions that change a setting, and `transfer_from`, `approve`, `approve_for_all` and `get_approved` | The first four fail earlier, through the check they call. Of the others, three always fail on purpose, because a seal cannot be passed on, and `get_approved` always answers that nobody is approved |

## How to repeat it

```bash
cd contrato
cargo clippy --all-targets -- -D warnings
cargo scout-audit
```
