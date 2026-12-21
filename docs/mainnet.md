# Moving UMBRAL to mainnet

A guide to deploy the contract on the Stellar mainnet, where the funds are real. **None of this was executed on mainnet.** The script was tested in full on testnet and in simulation mode, which sends nothing.

## What `contrato/mainnet.sh` does

1. Checks that the wasm is the verified one, the same one that runs on testnet. Its sha256 is passed in `WASM_ESPERADO` (today `b35f473667222f5425f0fe5e81778e789fca0d4d2b29b0fbf6382969deebc833`, release contrato-9, see [contract.md](contract.md)). It does not recompile: if the file does not match, it stops.
2. Uploads the code and deploys the contract, with admin, treasury, the artist's share (65%) and the notice period for sensitive changes (7 days by default on mainnet, no wait on testnet; the contract running on testnet today was deployed with 24 hours).
3. Sets prices in XLM and in USDC.
4. Runs a small test in XLM, with cents: exhibits a work, continues it and the artist withdraws.

Before **each** step that spends, it shows what it is going to do and how much it costs, and it waits for you to type `SI`. On mainnet, in addition, at the start it asks you to type `MAINNET`. Any other answer stops it without sending anything.

The key is not read, not printed and not copied. The script only passes the alias `umbral-main` to stellar-cli so that it signs (`--source-account umbral-main`). To simulate it uses the public address, which does not need the key.

## Network data (checked on 27 Nov 2026)

| Data | Value | Source |
|---|---|---|
| Network passphrase | `Public Global Stellar Network ; September 2015` | [Stellar Docs](https://developers.stellar.org/docs/tools/cli/agent-cli/reference/troubleshooting) |
| Mainnet RPC | `https://mainnet.sorobanrpc.com` (public, no sign-up) | [RPC providers](https://developers.stellar.org/docs/data/apis/rpc/providers) and [Stellar Docs](https://developers.stellar.org/docs/tools/cli/agent-cli/reference/troubleshooting) |
| USDC, issuer | `GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN` | [Circle](https://developers.circle.com/stablecoins/usdc-contract-addresses) |
| USDC, contract (SAC) | `CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75` | [Stellar Docs](https://developers.stellar.org/docs/build/agentic-payments/x402/index#mainnet-usdc) |
| XLM, contract (SAC) | `CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA` | Derived with stellar-cli (below) |

- The Stellar Development Foundation does not offer a public RPC for mainnet ([Stellar Docs](https://developers.stellar.org/docs/learn/fundamentals/stellar-stack#rpc)).
- `mainnet.sorobanrpc.com` is enough to start. For production a provider with a service agreement is better, from the same list: Gateway, Nodies, OnFinality, Lightsail, Ankr and others.
- With the variable `RPC=…` another one is used.

There is no need to trust a copied address: the SACs are derived from the asset, with no account and with no spend.

```bash
stellar contract id asset --asset USDC:GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN \
  --rpc-url https://mainnet.sorobanrpc.com --network-passphrase "Public Global Stellar Network ; September 2015"
# CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75
stellar contract id asset --asset native \
  --rpc-url https://mainnet.sorobanrpc.com --network-passphrase "Public Global Stellar Network ; September 2015"
# CAS3J7GYLGXMF6TDJBBYYSE3HQ6BBSMLNUQ34T6TZMYMW2EVH34XOWMA
```

## How much it costs (estimate)

The figures were measured with an earlier version of the code, of 26 KB. The current code weighs 44.6 KB, so the upload costs more than the table says. Before deploying, simulate again with `SIMULAR=1`, which gives the number of the moment.

| Step | Testnet (measured) | Mainnet (estimate) |
|---|---|---|
| Upload the wasm (26 KB) | 3.07 XLM | **30.75 XLM** (simulated on mainnet) |
| Deploy | 0.005 XLM | ~0.1 XLM |
| Prices in XLM | 0.12 XLM | ~1.3 XLM |
| Prices in USDC | 0.04 XLM | ~0.5 XLM |
| Exhibit (fee) | 0.14 XLM | ~1.4 XLM |
| Continue (fee) | 0.22 XLM | ~2.2 XLM |
| Withdraw | 0.001 XLM | ~0.01 XLM |
| **Total** | **~3.6 XLM** | **~36 XLM** |

- The upload is the only step that could be simulated on mainnet before deploying. Uploading the same 26 KB costs 3.07 XLM on testnet and 30.75 XLM on mainnet, because on mainnet storing data costs about 10 times more.
- The other steps were estimated from what was measured on testnet multiplied by 10, to stay on the safe side.
- The test prices (0.05 + 0.02 XLM) return to the same account when admin, treasury and artist are the same.
- **It is wise to hold more than 60 XLM** in the account, plus the network's minimum reserve (1 XLM per account and 0.5 XLM for each accepted asset, such as USDC).
- Fees change with network use: the script shows the cost before each step, and the simulation gives the number of the moment.

## The fee UMBRAL pays

The `patrocinar` function pays the fee of each web action with a UMBRAL account of its own. On testnet that account was created and funded on its own. On mainnet:

1. Put the mainnet variables `UMBRAL_RPC`, `UMBRAL_HORIZON`, `UMBRAL_FRASE` ("Public Global Stellar Network ; September 2015"), `UMBRAL_CONTRATO` and `UMBRAL_SELLOS` in the function.
2. Raise `UMBRAL_TOPE_COMISION` to about 30000000 (3 XLM): on mainnet a stamp can cost up to ~2.2 XLM in fees.
3. Delete the test key (`delete from privado.ajustes where clave = 'clave_patrocinio'`). With `GET /functions/v1/patrocinar` the function creates a new account and says which one it is. XLM has to be sent to it, for example 100 XLM for about 50 stamps at the highest estimated price, and the balance is watched with that same GET.
4. While it has no balance, the web does not get stuck: if UMBRAL cannot pay, the person sends the action and pays the fee themselves.

## Steps

Everything runs on Linux or WSL, from the repo folder.

```bash
export ADMIN=G...   # the PUBLIC address of umbral-main (seen with: stellar keys address umbral-main)
export WASM_ESPERADO=b35f473667222f5425f0fe5e81778e789fca0d4d2b29b0fbf6382969deebc833
```

1. **Simulate** (sends nothing, does not use the key):
   ```bash
   SIMULAR=1 RED=mainnet ./contrato/mainnet.sh
   ```
   It says whether the upload can be built and how much it costs.
2. **Deploy and test** (asks for `MAINNET` and then `SI` at each step):
   ```bash
   RED=mainnet ./contrato/mainnet.sh
   ```
   At the end it prints the contract and the link to the account on Stellar Expert. The log stays in `~/umbral-mainnet-<fecha>.log`, and it only has public data.
3. **If it stops halfway**, continue from the prices without deploying again:
   ```bash
   CONTRATO=C... RED=mainnet ./contrato/mainnet.sh
   ```
4. **Simulate with the contract already created** (prices and exhibit):
   ```bash
   SIMULAR=1 CONTRATO=C... RED=mainnet ./contrato/mainnet.sh
   ```
5. **Real prices.** The test leaves prices of cents. To change them, in minimum units (1 XLM or 1 USDC = 10,000,000):
   ```bash
   stellar contract invoke --id C... --source-account umbral-main \
     --rpc-url https://mainnet.sorobanrpc.com --network-passphrase "Public Global Stellar Network ; September 2015" \
     -- fijar_precios --moneda CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75 \
     --precios '{"huella":"100000000","comentario":"50000000"}'    # 10 USDC to exhibit, 5 USDC the stamp
   ```

Other variables:
- `TESORO=G...`: where UMBRAL's share goes. By default, the same account.
- `PARTE_AUTOR_BPS=6500`: the artist's share outside an exhibition (65%, the same as on testnet; never less than 3000).
- `PLAZO_AVISO`: seconds between proposing and applying a sensitive change. By default 604800 (7 days) on mainnet and 259200 (3 days) on testnet.
- `PRECIO_XLM_HUELLA` and the other `PRECIO_…`: the test prices.
- `RPC=https://...`: another RPC provider.

## How it was tested

**On testnet**, with an earlier version of the code (70/30 split) and a new disposable account, without using `umbral-main`. The whole walkthrough succeeded, with contract [`CCHCSYFT…FB5D`](https://stellar.expert/explorer/testnet/contract/CCHCSYFTVJMTIJGAZ3YNCPFRIKTZE2NCTP7N4IA7Q5QO4T42XCPIFB5D):
- prices in XLM and USDC;
- exhibit (0.05 XLM);
- continue (0.02 XLM: 0.014 for the artist);
- withdraw (0.014 XLM; the balance went to 0).

The account spent 0.53 XLM in fees. The upload was not charged because that code was already on testnet.

**With `SIMULAR=1`:**
- on testnet, the account balance did not change;
- on mainnet, only the upload was simulated, with any public account as the source, without signing.

**Stop:** answering something other than `SI` stops the script before sending.

## What is left for the app to use mainnet (not done)

- `app/src/config.ts`:
  - `RED` points to testnet: RPC, passphrase, explorer and Horizon. They have to move to the mainnet ones and Friendbot has to be removed, because it does not exist on mainnet.
  - `XLM_ID` and the `USDC` issuer are also testnet ones.
  - `VITE_CONTRATO_ID` and `VITE_MONEDA_ID` are changed through environment variables.
- `supabase/functions/publicar` and `supabase/functions/retirar` read testnet to confirm the receipts.
- The app's "Red de pruebas de Stellar" notice.
- Before production, the admin account moves to several signatures: a Stellar account that requires 2 of 3 keys, held by different people (for example Facundo, Lucía and someone from the pilot institution), each on their own device. It is done with `proponer_admin` / `aplicar_admin`, which the new account signs. Two keys on the same computer do not add security, so it is set up only when the three people are there.
- On testnet the treasury has been separate from the admin account since 6 Dec 2026; on mainnet it is deployed that way from day one (`TESORO` different from `ADMIN`). The `watch-proposals` workflow already warns if a proposed change appears that was not announced. With the 7-day notice period that `mainnet.sh` uses on mainnet, there is plenty of time to stop it.
- `WASM_ESPERADO` is `b35f473667222f5425f0fe5e81778e789fca0d4d2b29b0fbf6382969deebc833` (release contrato-9), the version running on testnet since 16 Dec 2026.
- The account that pays the fees: on mainnet its key goes in a function secret (not in the database), with a balance for a few days, and it is topped up from an account that is not online. The daily caps are adjusted with `UMBRAL_TOPE_DIA` and `UMBRAL_TOPE_DIA_CUENTA`.
- `app/vercel.json`: the list of allowed servers (CSP) names the testnet ones. They are changed to the mainnet ones, one by one, and Friendbot is removed.
- The seal contract: `mainnet.sh` deploys the main contract today. The seal contract's deployment still has to be added and joined to the main one.
- In an incident: `quitar_moneda` for USDC and XLM cuts off all incoming money at once (stamps, comments, supports and funds) without blocking withdrawals of balances or of stamps. Then the fix is proposed with its notice period.
