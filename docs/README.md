# UMBRAL documentation

The project presentation is in the [main README](../README.md). The detail is here, ordered by what you need.

## What it is and how it is built

| Document | What it has |
|---|---|
| [project.md](project.md) | **Start here.** The full project: problem, solution, how it works, architecture with diagrams, contracts, why Stellar and the business model. |
| [architecture.md](architecture.md) | The pieces (contract, app, database and server), how they talk to each other and what happens when someone leaves a stamp. |
| [business-model.md](business-model.md) | Who pays what, the split, and what the museum sees. |
| [contract.md](contract.md) | The Soroban contract: functions, the split, a room's exhibitions and rules not even the admin can skip. |
| [costs.md](costs.md) | What a visit costs UMBRAL in network fees, measured on testnet, and what 100 visitors leave to each side. |
| [builder-guide.md](builder-guide.md) | How to reuse the split contract and the sign-in with a fingerprint, step by step. |
| [passkeys-model.md](passkeys-model.md) | The account a visitor opens with a fingerprint or a face: the model chosen, what was built, what it costs and the rules of the relayer that pays the fee. |
| [multisig.md](multisig.md) | How the team signs a change with two of three signatures, and what to do if a key is lost. |
| [biennial-in-numbers.md](biennial-in-numbers.md) | The Chaco Biennial in numbers, each one with its source: the audience UMBRAL wants to add stamps to. |
| [glossary.md](glossary.md) | What each UMBRAL word means: work, stamp, room, exhibition and the "I was there" seal. |

## Evidence

| Document | What it has |
|---|---|
| [verification.md](verification.md) | **Start here to review the Instaward.** What to open and what to look at for each deliverable, with no code. |
| [audits/README.md](audits/README.md) | The security reviews: two passes over the contracts, a review of the server functions, the Soroban security guides, static analysis and the threat model. |
| [transactions.md](transactions.md) | Every transaction on Stellar testnet, with its receipt. |
| [test-guide.md](test-guide.md) | A guide for people outside the team to test the app. |
| [anchor.md](anchor.md) | Withdrawing to a bank account with Stellar's test anchor: SEP-1, SEP-10, SEP-45 and SEP-24, step by step with its receipt. |
| [screenshots/](screenshots/) | Screenshots of the main screens. |

## People and rules

| Document | What it has |
|---|---|
| [care.md](care.md) | How we look after memories and people: what goes on-chain, what does not, and how a stamp is withdrawn. |
| [terms.md](terms.md) | Terms of use, in English. The app shows visitors the Spanish text in `app/src/legal/terminos.md`. |
| [privacy.md](privacy.md) | Privacy policy, in English. The app shows visitors the Spanish text in `app/src/legal/privacidad.md`. |

## Design and identity

| Document | What it has |
|---|---|
| [identity/identity.jpg](identity/identity.jpg) | The current visual identity. |
| [design/logo-umbral-2026-11-28.png](design/logo-umbral-2026-11-28.png) | The UMBRAL logo. |

## The Instaward

| Document | What it has |
|---|---|
| [instaward-sow.md](instaward-sow.md) | The 30-day plan for the Stellar Instaward, in English and in the official template: deliverables, tasks with their amounts, schedule and evidence. |
| [stellar-expert.md](stellar-expert.md) | How to check that the code on the network is the code in the repository. |
| [beyond-the-scope.md](beyond-the-scope.md) | The improvements made during the sprint that belong to none of the three deliverables, listed apart. |
