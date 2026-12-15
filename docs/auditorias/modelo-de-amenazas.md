# Threat model (STRIDE) — week 1 draft

**What this is, in plain words:** an ordered list of "what could go wrong" in UMBRAL, who would try it and what stops it. STRIDE is six questions (its initials in English):

| Letter | Question | In plain words |
|---|---|---|
| **S** (Spoofing) | Can someone pretend to be someone else? | Sign as if they were the artist, the museum or UMBRAL. |
| **T** (Tampering) | Can someone change data they should not? | Touch a split, a price, someone else's mark. |
| **R** (Repudiation) | Can someone deny that they did something? | "I did not propose that change", "I did not pay". |
| **I** (Information disclosure) | Does something private leak? | Visitor data, keys. |
| **D** (Denial of service) | Can someone jam the system? | So that nobody can leave marks or withdraw. |
| **E** (Elevation of privilege) | Can someone get permissions they do not have? | Become admin, spend someone else's fund. |

**Status:** a draft to start week 2. The data-flow diagram still has to be drawn and the server functions still have to be reviewed in detail.

## Who takes part (actors)

- **Visitor:** enters free, receives the "I was there" coin, leaves marks by paying (from 5 USDC up, any amount upward).
- **Artist:** exhibits works (10 USDC), accepts exhibitions with their signature, withdraws what is theirs.
- **Museum (room):** opens its room, approves artists, invites visitors, loads and withdraws its fund, issues coins at the door.
- **UMBRAL — admin:** 2-of-3 multisig (`GAEE…K5F7`, already tested). Prices, exhibitions, moderation and two-step changes.
- **UMBRAL — treasury:** the account that receives UMBRAL's share.
- **UMBRAL — the account that pays fees:** used by the `patrocinar` server function (fee bump) and, with passkeys, by the relayer.
- **External attacker:** anyone with a Stellar account and technical knowledge.

## Where the data moves (flow summary)

1. The visitor's phone → web (React, Vercel) → simulation on the network (testnet RPC).
2. The person signs with their wallet (today) or with their passkey (weeks 2-3).
3. The signed transaction goes to the Supabase `patrocinar` function (UMBRAL pays the fee) or straight to the network.
4. The `umbral` contract charges and splits; the `sellos` contract issues the coin.
5. Supabase stores the text, the photo and the audio of the mark (the network stores only its SHA-256 code); `publicar` shows the mark only when it sees the payment on the network.

**Trust boundaries:** between the phone and the server; between the server and the network; between UMBRAL (admin) and artists/museums (the contract protects them from UMBRAL with the notice period and the fixed rules).

## Threats, by letter

### S — Pretending to be someone else

| Threat | What stops it today | What is missing |
|---|---|---|
| Sign a withdrawal as if they were the artist | `cobrar` requires the artist's signature (`require_auth`). | — |
| A fake museum opens a room with a real one's name | Anyone can open a room, but its id depends on the museum's account and only the admin opens exhibitions. | The web should show only known rooms (a curated list); document it. |
| Theft of one of the 3 multisig keys | 2 of 3 are required. | Keep each key on a different device; a procedure to rotate a signature. |
| Theft of the passkey (a stolen phone) | The passkey is protected by the phone's unlock. | Define in week 2 how an account is recovered or revoked (see `docs/passkeys-modelo.md`). |

### T — Changing data

| Threat | What stops it today | What is missing |
|---|---|---|
| Change the artist's share of works already exhibited | A share fixed per work (`ParteObra`), it does not change. | Make clear that in an exhibition the 35/35/30 split applies (H-5). |
| Raise the price between the person seeing it and signing | `precio_max` and, on the free-amount mark, the amount chosen. | — |
| Change the contract code | Two steps with a period; multisig. On testnet the period is 0. | On mainnet 7 days; monitoring that watches both contracts (H-2). |
| Change the text of a mark after it was paid | The network stores the SHA-256 of the text; `publicar` compares it. | Review `publicar` in week 2. |
| Reloading the fund overwrites the museum's pause | — | **H-1**: fix in week 2. |

### R — Denying what was done

| Threat | What stops it today |
|---|---|
| "I did not propose that change" | Each proposal and each application leaves a public event (`CambioPropuesto`, `CambioAplicado`) signed by the multisig. |
| "I did not pay that mark" | Each payment leaves events (`HuellaDejada`, `MarcaDejada`, `SaldoAcreditado`, `FondoUsado`) and the signed transaction. |

### I — Leaking information

| Threat | What stops it today | What is missing |
|---|---|---|
| Secret keys in the repo | Review of 15 Dec: there are no keys in the repo; the web uses only the Supabase public key. | Keep the rule; review the function secrets. |
| The visitor's account stays public on the network | It is inherent to the network: the account (G… or C…) and its marks are public. | Say so in the privacy policy (it already says the mark is public). |
| The passkey reveals biometric data | No: the finger or the face never leaves the phone; the network only sees a signature. | Explain it on the registration screen. |

### D — Jamming the system

| Threat | What stops it today | What is missing |
|---|---|---|
| Empty the account that pays fees | `patrocinar` only pays actions on the list, with a fee cap, limits per IP, per account and per day, and it simulates first. | Repeat it in the passkey relayer and add a general brake (see `docs/passkeys-modelo.md`). |
| Data that expires on the network (TTL) | Each action renews what it touches; anyone can call `renovar_*`. | A scheduled task that renews what matters. |
| A coin list of an account that grows without a limit | Reading by pages. | **H-9**: also store by position. |
| A very long chain of replies | A check up to 64 levels. | **H-4**. |
| Removing USDC by mistake leaves no marks | `quitar_moneda` does not block withdrawals. | — |

### E — Getting permissions one does not have

| Threat | What stops it today | What is missing |
|---|---|---|
| Become admin | The current admin signs `proponer_admin` and the new one signs `aplicar_admin`. | — |
| Use a room's fund without an invitation | A single-use invitation the museum gives, and the museum's cap. | **H-3** (the invitation can be used to open a work). |
| That UMBRAL's relayer pays actions of other contracts | A closed list of contracts and functions in `revisar.ts`. | The same in the passkey relayer. |
| Put a work in an exhibition without the artist accepting | `aceptar_muestra` requires the artist's signature and the museum's approval. | — |

## Next steps (week 2)

1. Draw the data-flow diagram (phone → web → server → network → database).
2. Review `supabase/functions/patrocinar` and `publicar` with this same table.
3. Add the passkey relayer when it exists.
4. Close each finding with its commit and its test, and publish the final report in this folder.
