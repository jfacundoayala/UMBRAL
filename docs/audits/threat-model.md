# Threat model (STRIDE)

**What this is, in plain words:** an ordered list of "what could go wrong" in UMBRAL, who would try it and what stops it. STRIDE is six questions (its initials in English):

| Letter | Question | In plain words |
|---|---|---|
| **S** (Spoofing) | Can someone pretend to be someone else? | Sign as if they were the artist, the museum or UMBRAL. |
| **T** (Tampering) | Can someone change data they should not? | Touch a split, a price, someone else's stamp. |
| **R** (Repudiation) | Can someone deny that they did something? | "I did not propose that change", "I did not pay". |
| **I** (Information disclosure) | Does something private leak? | Visitor data, keys. |
| **D** (Denial of service) | Can someone jam the system? | So that nobody can leave stamps or withdraw. |
| **E** (Elevation of privilege) | Can someone get permissions they do not have? | Become admin, spend someone else's fund. |

**Status:** updated on 21 Dec 2026 with the passkey accounts, the [review of the server functions](week-2-review.md) and the fixes of contrato-11.

## Who takes part (actors)

- **Visitor:** enters free, receives the "I was there" seal, leaves stamps by paying (from 5 USDC up, any amount upward).
- **Artist:** exhibits works (10 USDC), accepts exhibitions with their signature, withdraws what is theirs.
- **Museum (room):** opens its room, approves artists, invites visitors, loads and withdraws its fund, issues seals at the door.
- **UMBRAL — admin:** 2-of-3 multisig (`GAEE…K5F7`), admin of both contracts since 17 Dec 2026 ([procedure](../multisig.md)). Prices, exhibitions, moderation and two-step changes.
- **UMBRAL — treasury:** the account that receives UMBRAL's share.
- **UMBRAL — the account that pays fees:** used by the `patrocinar` server function (fee bump) and, with passkeys, by the relayer.
- **External attacker:** anyone with a Stellar account and technical knowledge.

## Where the data moves

Each box with a dashed border is a zone under a different control. Every arrow that crosses a border is a place where the receiving side checks what arrives.

```mermaid
flowchart LR
  subgraph phone["Phone of the visitor, the artist or the museum"]
    web["UMBRAL web<br/>(browser)"]
    wallet["Wallet<br/>(holds the key)"]
  end

  subgraph vercel["Vercel"]
    site["Web files, cards of<br/>works and seals"]
  end

  subgraph supabase["Supabase"]
    db[("Database and files<br/>texts, photos, audio,<br/>favorites, contacts")]
    publicar["publicar"]
    retirar["retirar"]
    limpiar["limpiar<br/>(every hour)"]
    favoritos["favoritos"]
    patrocinar["patrocinar<br/>(holds the key of the<br/>account that pays fees)"]
  end

  subgraph stellar["Stellar network"]
    umbral["umbral contract<br/>payments, split, rooms"]
    sellos["sellos contract<br/>seals"]
  end

  subgraph team["UMBRAL team"]
    multisig["2-of-3 multisig<br/>(admin)"]
    watch["watch-proposals<br/>(GitHub, every 6 hours)"]
  end

  site -- "1 · web files" --> web
  web -- "2 · action to sign" --> wallet
  wallet -- "3 · signed action" --> web
  web -- "4 · invisible draft, opinions, contacts" --> db
  db -- "5 · only what is published" --> web
  db -- "5 · only what is published" --> site
  web -- "6 · signed action" --> patrocinar
  patrocinar -- "7 · same action, fee paid" --> umbral
  patrocinar -- "7 · same action, fee paid" --> sellos
  web -. "7b · if patrocinar does not answer" .-> umbral
  umbral -- "8 · prices, balances, rooms" --> web
  web -- "9 · id and receipt" --> publicar
  umbral -- "10 · is it paid?" --> publicar
  publicar -- "11 · makes it visible" --> db
  web -- "12 · id of a withdrawn stamp" --> retirar
  umbral -- "13 · is it withdrawn?" --> retirar
  retirar -- "14 · deletes the content" --> db
  web -- "15 · signed message" --> favoritos
  favoritos --> db
  umbral -- "16 · was it paid?" --> limpiar
  limpiar -- "17 · deletes unpaid drafts" --> db
  umbral -- "18 · who arrived?" --> sellos
  multisig -- "19 · propose and apply changes" --> umbral
  multisig -- "19 · propose and apply changes" --> sellos
  umbral -- "20 · what is proposed and installed" --> watch
  sellos -- "20 · what is proposed and installed" --> watch

  classDef zone stroke-dasharray: 5 5
  class phone,vercel,supabase,stellar,team zone
```

**What is checked at each border**

| Crossing | What could arrive | What checks it |
|---|---|---|
| Phone → `patrocinar` (6) | An action that is not from UMBRAL, or one built to waste the fee | A closed list of contracts and functions, the person's signature, a simulation, a fee cap and limits per IP, per account and per day. If the limits cannot be read, it does not pay |
| Phone → database (4) | A stamp that looks paid, or someone else's data | Database rules: from the browser a stamp can only enter as an invisible draft. Nobody can change or delete one |
| Phone → `publicar` (9) | A stamp that was never paid, or changed after signing | It does not trust the browser: it reads the stamp in the contract and recalculates the code of the text, the photo and the audio |
| Phone → `retirar` (12) | Someone withdrawing another person's stamp | It only acts if the contract already says the stamp is withdrawn, and only its author or moderation can do that |
| Phone → `favoritos` (15) | Favorites in someone else's name | A signed message that names the action, the stamp and the account, valid for a few minutes |
| Anyone → contracts (7, 7b) | Any call, with any value | `require_auth` of whoever the action affects. The contracts never depend on the web or on the server |
| `sellos` → `umbral` (18) | A seal for someone who did not arrive | It asks the main contract whether the room registered that account |
| Team → contracts (19) | A change by a single person | Two signatures out of three, two steps and a public notice. See [multisig.md](../multisig.md) |

**Where the secrets are**

| Secret | Where it lives | What it could do if it leaked |
|---|---|---|
| Each person's key | Their wallet. UMBRAL never sees it | Act as that person |
| The three admin keys | With each signer, under the [signing rules](../multisig.md#rules-for-the-three-signers) | One alone, nothing |
| Key of the account that pays fees | The private part of the database, only for the server | Spend that account's balance. It has no permission in the contracts |
| Supabase service key | Supabase, only for the functions | Read the contacts and the fee account's key, and change the texts and photos shown. It cannot touch payments or balances, and a changed text would not match the code on the network |

## Threats, by letter

### S — Pretending to be someone else

| Threat | What stops it today | What is missing |
|---|---|---|
| Sign a withdrawal as if they were the artist | `cobrar` requires the artist's signature (`require_auth`). | — |
| A fake museum opens a room with a real one's name | Anyone can open a room, but its id depends on the museum's account and only the admin opens exhibitions. | The web should show only known rooms (a curated list); document it. |
| Theft of one of the 3 multisig keys | 2 of 3 are required, and a written procedure to change a signer ([multisig.md](../multisig.md)). | Each key on its own device. |
| Theft of the passkey (a stolen phone) | The passkey is protected by the phone's unlock. | Recovery with a second key on another device (see [below](#accounts-opened-with-a-fingerprint-or-face)). |

### T — Changing data

| Threat | What stops it today | What is missing |
|---|---|---|
| Change the artist's share of works already exhibited | A share fixed per work (`ParteObra`), it does not change. | Make clear that in an exhibition the 35/35/30 split applies (H-5). |
| Raise the price between the person seeing it and signing | `precio_max` and, on the free-amount stamp, the amount chosen. | — |
| Change the contract code | Two steps with a period; multisig. From contrato-10 on, testnet has no wait. Monitoring reads both contracts every 6 hours: what is proposed and what is installed (H-2). | 7 days on mainnet. |
| Change the text of a stamp after it was paid | The network stores the SHA-256 of the text; `publicar` compares it. Reviewed in [week 2](week-2-review.md). | — |
| Reloading the fund overwrites the museum's pause | Since contrato-10, only the museum's signature on `fijar_tope_fondo` sets the cap; loading the fund never does (H-1). | — |

### R — Denying what was done

| Threat | What stops it today |
|---|---|
| "I did not propose that change" | Each proposal and each application leaves a public event (`CambioPropuesto`, `CambioAplicado`) signed by the multisig. |
| "I did not pay that stamp" | Each payment leaves events (`HuellaDejada`, `MarcaDejada`, `SaldoAcreditado`, `FondoUsado`) and the signed transaction. |

### I — Leaking information

| Threat | What stops it today | What is missing |
|---|---|---|
| Secret keys in the repo | Review of 15 Dec: there are no keys in the repo; the web uses only the Supabase public key. | Keep the rule; review the function secrets. |
| The visitor's account stays public on the network | It is inherent to the network: the account (G… or C…) and its stamps are public. | Say so in the privacy policy (it already says the stamp is public). |
| The passkey reveals biometric data | No: the finger or the face never leaves the phone; the network only sees a signature. | — |

### D — Jamming the system

| Threat | What stops it today | What is missing |
|---|---|---|
| Empty the account that pays fees | `patrocinar` only pays actions on the list, with a fee cap, limits per IP, per account and per day, a ceiling of 150 XLM a day (H-24), and it simulates first. | — |
| UMBRAL's treasury cannot receive USDC | From contrato-11 on, its share waits in the contract and the payment goes through (H-20). | — |
| Data that expires on the network (TTL) | Each action renews what it touches; anyone can call `renovar_*`. | A scheduled task that renews what matters. |
| A seal list of an account that grows without a limit | Reading by pages, and at most one seal per event. Tested with 1,000 seals (H-9). | — |
| A very long chain of replies | Since contrato-10, a chain stops at 64 replies (H-4). | — |
| Removing USDC by mistake leaves no stamps | `quitar_moneda` does not block withdrawals. | — |

### E — Getting permissions one does not have

| Threat | What stops it today | What is missing |
|---|---|---|
| Become admin | The current admin signs `proponer_admin` and the new one signs `aplicar_admin`. | — |
| Use a room's fund without an invitation | A single-use invitation the museum gives, and the cap the museum signs: without it the fund pays nothing (H-14). Since contrato-10, the fund pays stamps and never works (H-3). From contrato-11 on, the invitation lasts 7 days (H-19). | — |
| Exhibit for free and take away the museum's share | From contrato-11 on, works exhibited for free keep the split until the show ends, even if the artist leaves (H-18). | — |
| That UMBRAL's relayer pays actions of other contracts | A closed list of contracts and functions, in `patrocinar/revisar.ts` and in `relayer-passkeys/reglas.ts`. | — |
| An artist the museum no longer wants keeps hanging works in its room | Since contrato-10, the museum revokes the approval (`revocar_artista`), without touching what was already credited (H-15). | — |
| Get the seal of an event with an arrival from another one | Both ways of giving the seal ask for an arrival from that event (H-13). | — |
| Put a work in an exhibition without the artist accepting | `aceptar_muestra` requires the artist's signature and the museum's approval. | — |

## Accounts opened with a fingerprint or face

**New pieces:** the visitor's account (an OpenZeppelin smart account, a contract `C…`), `relayer-passkeys` (sends their actions and pays the network fee) and, on testnet only, `dolares-prueba` (test USDC) and `puerta-demo` (registers whoever walks through the demo alone).

### What is checked at each new border

| Crossing | What could arrive | What checks it |
|---|---|---|
| Phone → `relayer-passkeys` | An action that is not from UMBRAL, or one built to waste the fee | A closed list of contracts, functions and account code. What was signed has to be exactly the action sent, with only accepted currencies inside. Then a simulation, a fee cap, and limits per connection, per account, per day and on the XLM spent in a day. If the database does not answer, it does not pay |
| `relayer-passkeys` → network | An action sent twice because the answer was lost | An unclear answer is never retried. The person is told to check, not to pay again |
| `relayer-passkeys` → OpenZeppelin Relayer | Someone else asking it to pay | It listens only on its own machine, behind HTTPS, and answers only with its key. It has its own ceiling of 300 XLM a day |
| Phone → `dolares-prueba` | Someone emptying the test money | Testnet only, only accounts with the approved code, 10 USDC per account and day, and a daily total |
| Phone → `puerta-demo` | Arrivals in bulk to collect seals of the demo | Testnet only, only that room, only accounts with the approved code, five tries per account and day, and a daily total. One seal per account, as in any event |

### The new secret

| Secret | Where it lives | What it could do if it leaked |
|---|---|---|
| The visitor's passkey | Their phone, or the password manager that syncs it. UMBRAL never sees it | Act as that visitor |
| Key of the demo room's museum | A secret of the `puerta-demo` function | Act as that sample room on testnet: register arrivals, set its cap and collect its test balance. It has no power over other rooms or the contracts |
| Key of the OpenZeppelin Relayer | A secret of `relayer-passkeys` and the relayer's `.env` | Spend up to the relayer's daily ceiling in fees. It cannot move the visitors' or the museums' money |
| Keys of the relayer's six accounts | Encrypted on the relayer's machine | Spend the small balance kept there for fees |
| Keys of the sending accounts | Derived from the key of the account that pays fees; none is stored apart | Use up those accounts' transaction numbers. They hold nothing of value and authorize nothing |

### Threats, by letter

| Letter | Threat | What stops it today | What is missing |
|---|---|---|---|
| S | Sign as another visitor | The account itself checks the signature on the network; the server also requires the author of the action to be the signer | — |
| S | A copy of the site asks for the fingerprint | The browser ties the passkey to UMBRAL's domain: on another address it does not appear | Choose the final domain before mainnet: the accounts do not move to a new one on their own |
| S | A stolen phone | The phone's lock | Recovery: a second key on another device. On testnet the accounts hold only test money |
| T | Change the action between the signature and the sending | The signature covers the action and its amount. The server compares both and the network checks it again | — |
| T | An account created with altered code | Only the exact code of the OpenZeppelin account v0.8.0 is accepted | Compare the code of the published signature verifier with the audited one |
| R | "I did not leave that stamp" | The account's signature and the event stay on the network | — |
| I | The fingerprint or the face leaks | They never leave the phone: UMBRAL and the network only see a signature. The sign-in screen says so | — |
| D | Empty the account that pays fees | The limits above, up to 300 XLM a day, and a pause switch that needs no deploy | — |
| D | Many visitors behind one Wi-Fi are blocked | Generous limits per connection and five sending accounts | Measure it in the closed test |
| D | A very expensive renewal falls on one visitor | UMBRAL extends both contracts to the maximum when it uploads new code, and every two months | — |
| E | Make the server authorize something as itself | No authorization from the sending account is ever accepted | — |
| E | Use the signature for something more than the stamp | Inside it there can only be transfers of accepted currencies | — |

## Week 2 report

The server functions, letter by letter, and every finding with its fix and its test are in the [week 2 review](week-2-review.md).
