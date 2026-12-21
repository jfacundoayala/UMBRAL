# Week 2 review, contracts and server functions

**Scope.** A second pass over both contracts, this time against the rules a museum and an artist sign, and a first full review of the server functions that touch money or signatures. The team did it. An external audit is requested before opening with real money.

**Result.** Seven findings, all fixed, each one with its test. The six in the contracts have one commit each and go out together in the next contract version, contrato-11.

| Finding | Severity | What it was | How it was fixed | Test |
|---|---|---|---|---|
| H-18 | Medium | An artist could exhibit for free in a show, leave it the same day and keep the room's share | Works exhibited for free keep the split the artist signed until the show ends. The museum can still give up its share | `salir_de_la_muestra_no_le_saca_su_parte_al_museo_en_las_obras_gratis`, `al_salir_solo_quedan_comprometidas_las_obras_gratis_de_esa_muestra`, `salir_volver_y_salir_no_cambia_el_reparto_de_la_obra_gratis` |
| H-19 | Medium | An unused invitation never expired, so a room's fund could pay a stamp months after the visit | The invitation lasts 7 days from the arrival the museum registered | `la_invitacion_vale_siete_dias_desde_la_llegada` |
| H-20 | Medium | If the treasury account could not receive USDC, nobody could leave a stamp. It was H-17 in the [week 1 review](week-1-review.md), accepted on testnet | UMBRAL's share waits as a balance in the contract and the visitor's payment goes through | `el_tesoro_congelado_no_frena_a_nadie`, `quien_paga_firma_un_solo_movimiento_por_el_monto_exacto` |
| H-21 | Low | Some functions had no test proving whose signature they ask for | Every function that needs a signature is called without it and has to fail. A second test runs random operations and checks that the money in custody always adds up | `cada_funcion_exige_la_firma_que_corresponde` in both contracts, `operaciones_al_azar_la_custodia_siempre_cierra` |
| H-22 | Low | Changing the address of the seals' links did not tell wallets to read them again, and `get_approved` answered for a seal that does not exist | The contract emits `batch_metadata` and fails on a seal that does not exist, as SEP-50 asks | `cambiar_el_enlace_avisa_a_las_billeteras_con_batch_metadata`, `get_approved_de_una_moneda_que_no_existe_falla` |
| H-23 | Low | A new admin of the seal contract inherited a code proposal made by the previous one | Applying the new admin deletes it | `el_admin_nuevo_no_hereda_una_propuesta_de_codigo` |
| H-24 | Medium | `patrocinar` limited how many actions it pays per day but not how much XLM, so the worst day had no ceiling in money | 150 XLM a day, counted apart from the phone accounts. If the database does not answer, it does not pay | `patrocinar.test.ts` |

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

- 176 contract tests, 143 of the main contract and 33 of the seal contract.
- 47 faults introduced on purpose, 36 on signatures and 11 on the fixes. The tests caught all of them.
- The main contract was updated in a test from the version installed today to the new one, with data already loaded. Everything read the same.
- Clippy and Scout on the final code, with the detail in [static-analysis.md](static-analysis.md).
