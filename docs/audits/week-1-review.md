# Security review of the contracts — week 1

**Status:** complete for both contracts. The team started this line-by-line review on 15 Dec 2026, as Deliverable 1 of the Instaward asks. Every finding has its result in [the table below](#what-was-done-with-each-finding-16-dec-2026-contrato-10), and the fixes are live on testnet since 18 Dec 2026 with contrato-10. The [automated analysis](static-analysis.md) and the [threat model](threat-model.md) go with it.

**What was reviewed:** the branch `semana-1/contratos` at commit `4b3df23` (PR #4, merged on 15 Dec 2026):

- `contrato/contracts/umbral/src/lib.rs` (1,973 lines): the stamp record, the payments and splits, the rooms, the funds and the two-step changes.
- `contrato/contracts/sellos/src/lib.rs` (695 lines): the "I was there" seals (non-transferable NFT, SEP-50).

**How to read it:** the findings describe the code at that commit, before the fixes, and the line numbers belong to it.

## How it was done

1. A reading of each public function, asking: who can call it (what signature it requires), what happens if someone else calls it, what happens with odd amounts (0, negative, huge), what happens if it is called twice and what data it stores or renews.
2. A reading of the internal functions that move money (`cobrar_y_repartir`, `continuar`, `usar_patrocinio`, `sumar_saldo`) and of the ones that control changes (`proponer`, `tomar_propuesta`).
3. Tests: `cargo test` (117 for the main contract and 21 for the seal contract, all passing) and `cargo clippy --all-targets -- -W clippy::all` (8 style warnings, none about security; see below).
4. To confirm findings 1 and 3, temporary tests were run on a local copy (they did not stay in the repo). The tests suggested below are those same ones, ready to be added in week 2.

## What is sound (summary)

- **Signatures:** every action that moves money requires the signature of whoever pays (`require_auth`). What an artist collects is withdrawn only by the artist (`cobrar`). A room's fund is withdrawn only by its museum.
- **Amounts:** amounts are checked before charging (`monto <= 0` is rejected; `comentar_con_monto` rejects an amount below the price). The accounts use `checked_mul`/`checked_add` and the build has `overflow-checks = true`.
- **Split:** `cobrar_y_repartir` rounds each share down and sends the rest to UMBRAL; it checks that what goes to the contract never exceeds the amount. The property test `property_in_an_exhibition_the_split_adds_up_for_any_amount` covers it.
- **A price that changes:** `dejar_huella` and `comentar` receive `precio_max`; `comentar_con_monto` charges exactly the amount the person chose and fails if the price rises above it. Nobody pays more than what they saw.
- **Identifiers:** the contract calculates a stamp's id and a room's id from the author's or the museum's account, so nobody takes someone else's.
- **Sensitive changes in two steps:** code, the artist's share, admin and treasury are proposed, wait for the period and expire after 14 days. Changing the admin requires the new admin's signature.
- **A period of 0 only on testnet:** the constructor compares the network identifier with the testnet one; on any other network it requires at least 1 hour.
- **Seals:** `transfer`, `transfer_from`, `approve` and `approve_for_all` always fail: the seal cannot be passed to someone else. The `mint` event has the SEP-50 shape (topic `"mint"` + account, data `token_id`), compared with the official SEP-50 text (draft v0.1.0).

## Findings

Scale: **High** (money can be lost or stuck), **Medium** (something important can be misused or a promise of the system can be broken), **Low** (an edge case or something confusing), **Informational** (it is not a bug, but it is worth knowing or documenting).

### H-1 · Medium · When the museum reloads its fund, the pause (or the cap it chose) is lost

- **Where:** `umbral/src/lib.rs`, `patrocinar`, lines 939-941 (`if quien == museo { guardar_tope(..., max(huella, comentario)) }`).
- **What happens:** the museum can pause its fund with `fijar_tope_fondo(..., 0)` or choose a different cap. But if afterwards the same museum loads more money with `patrocinar`, the cap is overwritten with the current price. A paused room starts paying stamps again without the museum having asked for it, and a cap higher than the one the museum had accepted is lowered on its own.
- **Confirmed with:** temporary tests `recargar_el_fondo_quita_la_pausa` and `recargar_el_fondo_baja_un_tope_mas_alto` (they pass, which means the behavior exists).
- **Suggested fix:** set the automatic cap only if the room does not have a cap yet (`!has(TopeFondo)`); if it already has one, respect it. Or add a `tope` parameter to `patrocinar`.
- **Suggested regression test:** the museum sets the cap to 0, reloads the fund, invites an account and the stamp fails with `FondoInsuficiente`; `tope_fondo` stays at 0.

### H-2 · Medium (operational) · With a period of 0 on testnet, proposal monitoring no longer gives time to react, and it does not watch the seal contract

- **Where:** `.github/workflows/watch-proposals.yml` (every 6 hours, only the main contract) and the period of 0 that the constructor allows on testnet.
- **What happens:** with a period of 0, a proposal can be applied in the same transaction in which it is proposed. The workflow's warning arrives when the change could already have been applied. In addition, the seal contract (`sellos`) has its own admin and its own proposals (`propuesta_admin`, `propuesta_codigo`) that the workflow does not read.
- **Suggested fix:** on testnet, treat the workflow as a record and not as a defense (the defense is the 2-of-3 multisig); add the reading of `propuesta_admin` and `propuesta_codigo` of the seal contract; also watch the `CambioAplicado`/`AdminCambiado` events. On mainnet, with 7 days, the workflow works as an alarm again.
- **Suggested test:** run the workflow by hand after proposing a test change on each contract and see that both appear.

### H-3 · Low · A museum invitation can be spent on opening a work and those 10 USDC from the fund go entirely to UMBRAL

- **Where:** `dejar_huella`, lines 1061-1083, with `cobrar_y_repartir(..., artista: None, museo: None)`.
- **What happens:** the same invitation works for a stamp on a work (5 USDC, split with the artist and the room) or for opening a new work in the room (10 USDC, all to UMBRAL). Because the automatic cap is the highest price (10), an invited person can use the museum's fund to open a work. It is not a theft (the museum decides it by inviting and by setting the cap) but the museum probably does not expect it.
- **Confirmed with:** temporary test `invitado_usa_el_fondo_para_abrir_obra_y_todo_va_al_tesoro`.
- **Suggested fix:** decide the business rule. Options: (a) automatic cap = the price of the stamp on a work (`comentario`); (b) a different invitation for artists; (c) document it in "Cuentas claras" and in the museum guide.
- **Suggested test:** with the chosen rule, an invited person who opens a work pays out of their own pocket (or fails) and the fund does not go down.

### H-4 · Low · The "withdrawn chain" check looks at most 64 stamps upward

- **Where:** `exigir_activa`, lines 1570-1593 (`PROFUNDIDAD_MAX = 64`).
- **What happens:** if an intermediate stamp that is more than 64 steps from the one being continued is moderated or withdrawn, the chain keeps accepting payments below it. The root work is always checked. It is a very rare case (conversations of more than 64 chained replies).
- **Suggested fix:** document it as a known limit, or reject continuations with more than 64 levels (so there are never unchecked stamps).
- **Suggested test:** a chain of 66 stamps, moderate the second, try to continue the last.

### H-5 · Informational · In an exhibition, the artist's share is not the one "fixed per work"

- **Where:** `cobrar_y_repartir`, lines 1934-1945.
- **What happens:** the share fixed per work (`parte_obra`) is used outside an exhibition and on supports. Inside an exhibition the artist accepted, the split is 30% UMBRAL, the room's share and the rest to the artist (never less than 30%). It matches the plan (35/35/30), but it is worth saying it that way in the documentation so nobody understands that the share fixed per work also applies in an exhibition.

### H-6 · Informational · What the admin can do (centralization)

- Change prices on the spot (whoever pays is covered by `precio_max` or by the amount they chose), remove a currency (cuts new payments, not withdrawals), moderate any stamp (cuts new payments on it, the artist's balance remains), open exhibitions and **update the code**. A code update can change any rule, including the one for balances stored in the contract. That is why the notice period is the artists' protection: on mainnet 7 days so they can withdraw if they do not agree. On testnet, with a period of 0, that protection does not exist (there is no real money) and only the multisig remains.
- **Suggestion:** say it that way in the final report and in "Cuentas claras".

### H-7 · Informational · The museum controls the whole fund of its room, even if someone else loaded it

- `retirar_fondo` lets the museum take out any amount, including what another person put in with `patrocinar`. It is already said in "Cuentas claras" ("a room's fund is withdrawn only by its museum"); it is worth adding it to the guide for whoever wants to fund a room.

### H-8 · Informational · An artist who accepted a future exhibition can already exhibit in the room before it starts

- `acuerdo_vigente` checks that the exhibition has not ended (`ahora <= hasta`) but not that it has started. Stamps on those works are split outside the exhibition until the start date (`museo_en_muestra` does check `desde`). It seems acceptable; note it as a decision.

### H-9 · Low · An account's seal list grows without a limit in a single datum

- **Where:** `sellos/src/lib.rs`, `emitir`, lines 372-380 (`Clave::DeCuenta` is a `Vec<u32>`).
- **What happens:** each new seal of a person rewrites the whole list. With a great many seals (hundreds or thousands) issuing gets more expensive and could reach the maximum size of a datum. Reading is already by pages (`sellos_de_pagina`), but storage is not.
- **Suggested fix:** store a counter per account and an entry per position (`DeCuentaN(cuenta, i)`), the same as `EncuentroN`.
- **Suggested test:** issue N seals to the same account and measure the cost in the simulation.

### H-10 · Informational · The seal contract takes the notice period from the main contract

- `proponer_admin` and `proponer_actualizacion` of `sellos` read `plazo_aviso()` from the main contract. With a period of 0 on testnet, the seal contract is also left with no wait. In addition, the seal contract has **its own admin**: moving the admin to the multisig means doing it on both contracts.

### H-11 · Informational · Clippy warnings (style, no effect on security)

- `umbral/src/lib.rs:489` and `:586`: a range written by hand (`manual_range_contains`).
- `umbral/src/lib.rs:944` and `:1199`: an unnecessary borrow (`needless_borrows_for_generic_args`).
- `sellos/src/lib.rs:224` and `:269`: `len() == 0` instead of `is_empty()`.
- `sellos/src/lib.rs:489`: `update_current_contract_wasm` is marked as old in soroban-sdk 30; use `update_current_contract` like the main contract.
- `umbral/src/test.rs:3430`: an unused import.

## What was done with each finding (16 Dec 2026, contrato-10)

| Finding | Result | Test | Commit |
|---|---|---|---|
| H-1 | **Fixed.** Loading the fund never touches the cap: only the museum sets it, with its signature (see H-14) | `reloading_the_fund_respects_the_pause_and_the_cap_the_museum_chose` | [6056c1c](https://github.com/jfacundoayala/umbral/commit/6056c1c) |
| H-2 | **Fixed.** The workflow reads both contracts: what is proposed and also what is installed, so a change applied between two runs is seen too | `.github/scripts/watch-proposals.test.mjs` | [01a79d0](https://github.com/jfacundoayala/umbral/commit/01a79d0) |
| H-3 | **Fixed.** A room's fund pays stamps and never works. Exhibiting in a room requires being its museum or an artist who accepted its show | `guest_does_not_exhibit_in_the_room_or_spend_its_fund` | [b8336b6](https://github.com/jfacundoayala/umbral/commit/b8336b6) · [046c937](https://github.com/jfacundoayala/umbral/commit/046c937) |
| H-4 | **Fixed.** A chain with more than 64 replies between a stamp and its work is rejected (`CadenaMuyLarga`). The longest one touches 83 ledger entries; testnet and mainnet allow 400 per transaction | `chain_never_exceeds_the_length_that_can_be_checked` | [d705e6e](https://github.com/jfacundoayala/umbral/commit/d705e6e) |
| H-5 to H-8 | Documented behavior, no change | | |
| H-9 | **Accepted.** An account gets at most one seal per event and UMBRAL enables every event, so the list grows very slowly. With 1,000 seals, issuing another one writes less than 20 KB, and the network allows 132 KB per transaction. One entry per position would make every read more expensive | `account_with_a_thousand_seals_can_receive_another` | [a9853ce](https://github.com/jfacundoayala/umbral/commit/a9853ce) |
| H-10 | **Closed.** Both contracts share the same notice period by design, and the 2-of-3 multisig is the admin of both since 17 Dec 2026 ([main](https://stellar.expert/explorer/testnet/tx/960cf03eb55e7e13406a5fd5b014a3ce0e9d117097c5ef0ef218ab448dbcbe25), [seals](https://stellar.expert/explorer/testnet/tx/9d4de1f4e29c7e35a51cebbb5ceced696341460e97d722683023031caecff491)) | `watch-proposals.mjs` reads both admins on the network | |
| H-11 | **Fixed.** Clippy runs on both contracts with no warnings. The changes are style only, so what they do is covered by the tests that were already there | `cargo clippy --all-targets -- -D warnings` | [da5a33d](https://github.com/jfacundoayala/umbral/commit/da5a33d) |
| H-12 (new) | **Fixed.** Free exhibiting had no maximum and started as soon as the show was loaded, up to a year before. Now it starts 30 days before the show, with up to 200 works per show | `exhibition_has_a_cap_of_free_works`, `works_go_up_for_free_from_30_days_before_the_exhibition` | [ce889da](https://github.com/jfacundoayala/umbral/commit/ce889da) |
| H-13 (new) | **Fixed.** Found while reviewing `recibir`: a registration has no expiry, so an old one in the same room would have let someone receive the seal of an event they did not attend. The main contract now stores the arrival date (`llegada`) and the seal asks for one from that event, both when the visitor receives it (`recibir`) and when the museum issues it (`emitir`) | `old_arrival_is_not_enough_for_the_seal`, `arrival_saves_its_date_and_can_be_repeated_the_next_day` | [01c833d](https://github.com/jfacundoayala/umbral/commit/01c833d) · [5271a83](https://github.com/jfacundoayala/umbral/commit/5271a83) · [8870dcd](https://github.com/jfacundoayala/umbral/commit/8870dcd) |
| H-14 (new) | **Fixed.** The first load of a fund set its cap on its own, at the price of that day, so the museum had a limit it had not signed as such. Now the fund pays nothing until the museum signs its cap | `fund_pays_nothing_until_the_museum_signs_its_cap` | [4696e1c](https://github.com/jfacundoayala/umbral/commit/4696e1c) |
| H-15 (new) | **Fixed.** The museum could approve an artist but not undo it. Now it can (`revocar_artista`): the artist stops hanging works in the room and what was already credited stays theirs | `museum_revokes_and_the_artist_no_longer_joins_its_exhibitions`, `revoking_an_artist_does_not_touch_what_was_credited`, `only_the_room_museum_revokes_artists`, `revoking_someone_not_approved_fails` | [76d457f](https://github.com/jfacundoayala/umbral/commit/76d457f) |
| H-16 (new) | **Fixed.** The comment on the data version promised a migration when the code is updated, and none runs. The comment now says what really happens | It changes a comment and no code, so there is nothing to test | [0478176](https://github.com/jfacundoayala/umbral/commit/0478176) |
| H-17 (new) | **Accepted on testnet.** Every stamp sends UMBRAL's share to the treasury in the same payment. If that account could not receive USDC (no trustline, or frozen by the issuer), no stamp could be paid until the treasury changes. The current one was checked and receives USDC. Before any change, the new account receives a small test payment first | Operating procedure. Fixed in the [week 2 review](week-2-review.md) as H-20 | [40f110f](https://github.com/jfacundoayala/umbral/commit/40f110f) |

Besides, on testnet a sensitive change no longer waits, whatever period the contract was created with (`on_testnet_there_is_no_wait_even_if_created_with_one`). On any other network the stored period still applies.

The automated analysis with Clippy and Scout, with the review of each alert, is in [static-analysis.md](static-analysis.md).

**Accepted on purpose:** one artist can use all the free works of a show (the museum chooses who it approves); a reply chain longer than 64 created before contrato-10 takes no more stamps or gifts at its end, while its work still does; and a cap set before contrato-10 stays as it was until the museum changes it.

## What followed in week 2

- The passkey accounts and their relayer are in the [threat model](threat-model.md#accounts-opened-with-a-fingerprint-or-face).
- The server functions that touch money or signatures are in the [week 2 review](week-2-review.md).

## Network data read during the review (read only, 15 Dec 2026)

- The published contract `CDYPDVAV…HK72` has USDC prices of 10 (exhibit) and 5 (stamp on a work), a notice period of 86,400 seconds (24 hours) and admin `GBLY…PH6B` (a single signature).
- **It had the contrato-8 code proposal pending** when it was read, before contrato-9 replaced it (`9053e1f4…ddc2`): applicable since 7 Dec 2026 and it expires on **21 Dec 2026 at 04:39 (Argentina time)**. The `tope_fondo` function does not exist on the published contract, which confirms that **contrato-8 was never applied** and that contrato-7 is what runs on testnet. The 7 Dec notice in "Cuentas claras" and `docs/contract.md` present it as current: it has to be corrected or applied before it expires (or left to expire, if everything is replaced by contrato-9). **Resolved.** Contrato-9 replaced that proposal, and `docs/contract.md` says that contrato-8 was never installed.
