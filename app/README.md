# umbral-app

UMBRAL web app: React 19, Vite and TypeScript. Exhibitions, works, stamps, seals and public accounts, read directly from the contracts and the database.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # builds and checks types
npm run lint
npm test         # unit tests (src/pruebas)
npm run e2e:web  # browser tests that only read (pw)
```

| File | What it does |
|---|---|
| `src/config.ts` | Network, contract, currencies and database. Public data only. |
| `src/billetera.ts` | Sign-in and signing with Stellar Wallets Kit. |
| `src/umbral.ts` | Contract actions and the content code of each stamp. |
| `src/contrato/cliente.ts` | Client generated from the compiled contract. Not edited by hand. |

The variables `VITE_CONTRATO_ID`, `VITE_MONEDA_ID`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_CLAVE_PUBLICA` override the defaults. None of them is secret.
