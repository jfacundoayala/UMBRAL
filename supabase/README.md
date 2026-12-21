# Database and server functions

UMBRAL's server side runs on Supabase. The network is the source of truth: a stamp is shown only after its payment is confirmed on Stellar.

| What | What it does |
|---|---|
| [`esquema.sql`](esquema.sql) | The whole database: tables, public views, access rules and usage limits. It holds no keys. |
| [`functions/publicar`](functions/publicar) | Publishes a stamp or a work once its payment is on the network. It reads the contract and compares. |
| [`functions/patrocinar`](functions/patrocinar) | Pays the network fee for the person, after checking that the action is one of UMBRAL's. |
| [`functions/retirar`](functions/retirar) | Deletes the content of a stamp its author withdrew, once the contract shows it. |
| [`functions/favoritos`](functions/favoritos) | Saves or removes a favorite, checking the wallet's signature. |
| [`functions/limpiar`](functions/limpiar) | Cleans up unpaid drafts and unused files every hour. |
| [`functions/relayer-passkeys`](functions/relayer-passkeys) | The rules that decide which actions UMBRAL pays for in accounts opened with a passkey. |
