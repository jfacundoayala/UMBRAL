# Static analysis of the contracts

**Tools:** Clippy (`cargo clippy --all-targets -- -D warnings`) and [Scout](https://github.com/CoinFabrik/scout-audit) 0.3.19, the static analyzer for Soroban, over both contracts.
**Date:** 16 Dec 2026, on the final contrato-10 code. Repeated on 21 Dec 2026 on contrato-11, with the same result and no new critical or medium alert.

| Tool | Before | Now |
|---|---|---|
| Clippy warnings | 8 | 0 |
| Scout, critical | 12 | 0 |
| Scout, medium | 15 | 2, both reviewed below |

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

Minor and enhancement alerts are suggestions with no effect on security: functions that always return the same result on purpose (a seal is never transferred), events for every storage change, and the type of `name`.

## How to repeat it

```bash
cd contrato
cargo clippy --all-targets -- -D warnings
cargo scout-audit
```
