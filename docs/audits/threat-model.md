# Threat model (STRIDE)

**What this is, in plain words:** an ordered list of "what could go wrong" in UMBRAL, who would try it and what stops it. STRIDE is six questions (its initials in English):

| Letter | Question | In plain words |
|---|---|---|
| **S** (Spoofing) | Can someone pretend to be someone else? | Sign as if they were the artist, the museum or UMBRAL. |
| **T** (Tampering) | Can someone change data they should not? | Touch a split, a price, someone else's mark. |
| **R** (Repudiation) | Can someone deny that they did something? | "I did not propose that change", "I did not pay". |
| **I** (Information disclosure) | Does something private leak? | Visitor data, keys. |
| **D** (Denial of service) | Can someone jam the system? | So that nobody can leave marks or withdraw. |
| **E** (Elevation of privilege) | Can someone get permissions they do not have? | Become admin, spend someone else's fund. |

**Status:** updated on 16 Dec 2026 with the data-flow diagram and the contrato-10 fixes. Week 2 adds the passkey accounts and the detailed review of the server functions.

## Who takes part (actors)

- **Visitor:** enters free, receives the "I was there" stamp, leaves marks by paying (from 5 USDC up, any amount upward).
- **Artist:** exhibits works (10 USDC), accepts exhibitions with their signature, withdraws what is theirs.
- **Museum (room):** opens its room, approves artists, invites visitors, loads and withdraws its fund, issues stamps at the door.
- **UMBRAL — admin:** 2-of-3 multisig (`GAEE…K5F7`), with the admin role proposed on both contracts ([procedure](../multisig.md)). Prices, exhibitions, moderation and two-step changes.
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
    site["Web files, cards of<br/>works and stamps"]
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
    sellos["sellos contract<br/>stamps"]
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
  web -- "12 · id of a withdrawn mark" --> retirar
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
| Phone → database (4) | A mark that looks paid, or someone else's data | Database rules: from the browser a mark can only enter as an invisible draft. Nobody can change or delete one |
| Phone → `publicar` (9) | A mark that was never paid, or changed after signing | It does not trust the browser: it reads the mark in the contract and recalculates the code of the text, the photo and the audio |
| Phone → `retirar` (12) | Someone withdrawing another person's mark | It only acts if the contract already says the mark is withdrawn, and only its author or moderation can do that |
| Phone → `favoritos` (15) | Favorites in someone else's name | A signed message that names the action, the mark and the account, valid for a few minutes |
| Anyone → contracts (7, 7b) | Any call, with any value | `require_auth` of whoever the action affects. The contracts never depend on the web or on the server |
| `sellos` → `umbral` (18) | A stamp for someone who did not arrive | It asks the main contract whether the room registered that account |
| Team → contracts (19) | A change by a single person | Two signatures out of three, two steps and a public notice. See [multisig.md](../multisig.md) |

**Where the secrets are**

| Secret | Where it lives | What it could do if it leaked |
|---|---|---|
| Each person's key | Their wallet. UMBRAL never sees it | Act as that person |
| The three admin keys | Three devices, one each | One alone, nothing |
| Key of the account that pays fees | The private part of the database, only for the server | Spend that account's balance. It has no permission in the contracts |
| Supabase service key | Supabase, only for the functions | Read the contacts and the fee account's key, and change the texts and photos shown. It cannot touch payments or balances, and a changed text would not match the code on the network |

## Threats, by letter

### S — Pretending to be someone else

| Threat | What stops it today | What is missing |
|---|---|---|
| Sign a withdrawal as if they were the artist | `cobrar` requires the artist's signature (`require_auth`). | — |
| A fake museum opens a room with a real one's name | Anyone can open a room, but its id depends on the museum's account and only the admin opens exhibitions. | The web should show only known rooms (a curated list); document it. |
| Theft of one of the 3 multisig keys | 2 of 3 are required, and a written procedure to change a signer ([multisig.md](../multisig.md)). | Each key on its own device. |
| Theft of the passkey (a stolen phone) | The passkey is protected by the phone's unlock. | Define in week 2 how an account is recovered or revoked (see `docs/passkeys-model.md`). |

### T — Changing data

| Threat | What stops it today | What is missing |
|---|---|---|
| Change the artist's share of works already exhibited | A share fixed per work (`ParteObra`), it does not change. | Make clear that in an exhibition the 35/35/30 split applies (H-5). |
| Raise the price between the person seeing it and signing | `precio_max` and, on the free-amount mark, the amount chosen. | — |
| Change the contract code | Two steps with a period; multisig. From contrato-10 on, testnet has no wait. Monitoring reads both contracts every 6 hours: what is proposed and what is installed (H-2). | 7 days on mainnet. |
| Change the text of a mark after it was paid | The network stores the SHA-256 of the text; `publicar` compares it. | Review `publicar` in week 2. |
| Reloading the fund overwrites the museum's pause | Since contrato-10, only the museum's signature on `fijar_tope_fondo` sets the cap; loading the fund never does (H-1). | — |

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
| Empty the account that pays fees | `patrocinar` only pays actions on the list, with a fee cap, limits per IP, per account and per day, and it simulates first. | Repeat it in the passkey relayer and add a general brake (see `docs/passkeys-model.md`). |
| Data that expires on the network (TTL) | Each action renews what it touches; anyone can call `renovar_*`. | A scheduled task that renews what matters. |
| A stamp list of an account that grows without a limit | Reading by pages, and at most one stamp per event. Tested with 1,000 stamps (H-9). | — |
| A very long chain of replies | Since contrato-10, a chain stops at 64 replies (H-4). | — |
| Removing USDC by mistake leaves no marks | `quitar_moneda` does not block withdrawals. | — |

### E — Getting permissions one does not have

| Threat | What stops it today | What is missing |
|---|---|---|
| Become admin | The current admin signs `proponer_admin` and the new one signs `aplicar_admin`. | — |
| Use a room's fund without an invitation | A single-use invitation the museum gives, and the cap the museum signs: without it the fund pays nothing (H-14). Since contrato-10, the fund pays marks and never works (H-3). | — |
| That UMBRAL's relayer pays actions of other contracts | A closed list of contracts and functions in `revisar.ts`. | The same in the passkey relayer. |
| An artist the museum no longer wants keeps hanging works in its room | Since contrato-10, the museum revokes the approval (`revocar_artista`), without touching what was already credited (H-15). | — |
| Get the stamp of an event with an arrival from another one | Both ways of giving the stamp ask for an arrival from that event (H-13). | — |
| Put a work in an exhibition without the artist accepting | `aceptar_muestra` requires the artist's signature and the museum's approval. | — |

## Next steps (week 2)

1. Review `supabase/functions/patrocinar` and `publicar` with this same table.
2. Add the passkey relayer when it exists.
3. Close each finding with its commit and its test, and publish the final report in this folder.
