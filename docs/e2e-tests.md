# End-to-end test

`npm run e2e` (in `app/`, with `npm run dev` running) walks through exhibiting, continuing, supporting, saving a favorite and withdrawing on testnet, in a headless browser. **It spends testnet XLM** (Friendbot loads it) and **creates real works and stamps** in the database, with the title "Prueba de punta a punta". It does not run with `npm test`.
It is configured with `UMBRAL_URL` (default `http://localhost:5173/?prueba#/`), `UMBRAL_NAVEGADOR` (path to Edge or Chrome) and `UMBRAL_PUERTO_CDP`. It leaves screenshots in `e2e-capturas/` and the receipts in `e2e-registro.json`.
**Cleanup is manual:** after the run, delete the works titled "Prueba de punta a punta" and their stamps from the Supabase dashboard.

Separately, `npm run e2e:web` runs 27 app flows in the browser (Playwright), on a phone and on desktop.
