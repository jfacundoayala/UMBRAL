# Signing with two of three

UMBRAL's contracts are run by an account that needs two signatures out of three. No single person, phone or computer can change a rule, a price or the code. This page is the procedure the team follows.

**The account:** [`GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7`](https://stellar.expert/explorer/testnet/account/GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7) (testnet). Anyone can check on Stellar Expert that it has three signers of weight 1, thresholds of 2 and an original key with no power.

**Tested:** on 15 Dec 2026 two signers, each from their own wallet, signed [one transaction](https://stellar.expert/explorer/testnet/tx/5ffafa5df9ab7435f14130b84b6e5391a38d7678fc1e1e3f9cf0a8cfe2e71b16) together.

**Taking over the contracts:** the move of the admin role was proposed on 15 Dec 2026, and this account took it on 17 Dec 2026 (UTC) on the [main contract](https://stellar.expert/explorer/testnet/tx/960cf03eb55e7e13406a5fd5b014a3ce0e9d117097c5ef0ef218ab448dbcbe25) and on the [stamp contract](https://stellar.expert/explorer/testnet/tx/9d4de1f4e29c7e35a51cebbb5ceced696341460e97d722683023031caecff491).

**In use:** on 18 Dec 2026 two of the three signers installed contrato-10 on the [main contract](https://stellar.expert/explorer/testnet/tx/3536fc06833f6e1f832405182827216310399fd03074cf9a2f408b16e713ea2b) and on the [stamp contract](https://stellar.expert/explorer/testnet/tx/6ca17f1382362807c8e788c00ceba6361b199e04923964e9e8844c8b6c211437). Every receipt is in [contract.md](contract.md).

## Rules for the three signers

1. Each key lives on its own device, with its own recovery phrase on paper.
2. Nobody types a secret key (`S…`) or a recovery phrase into a website, a chat or a file. Only public addresses (`G…`) are shared.
3. Before signing, each signer reads the contract, the function and the values on their own screen and compares them with what was announced. A signature is a decision, not a formality.
4. One operation at a time. A prepared transaction uses the account's next sequence number, so a second one prepared at the same time would be rejected.
5. A transaction signed by two people can be sent by anyone, and it does not expire on its own. If the team changes its mind, it sends another operation from the account: that uses up the number and cancels the old one.

## A sensitive change, step by step

Sensitive changes are the code, the admin, the treasury and the artist's share. They always take two transactions: propose, then apply.

### 1. Announce it

Write the change in [contract.md](contract.md) and add its value to `next` in [watch-proposals.mjs](../.github/scripts/watch-proposals.mjs). This goes to `main` before proposing: anything not on that list opens an alert in the repo.

### 2. Prepare it, unsigned

Any team member can do this. It needs no key.

```bash
stellar contract invoke \
  --id <CONTRACT> --network testnet \
  --source-account GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7 \
  --build-only -- <function> --<argument> <value> > built.xdr

stellar tx simulate --network testnet \
  --source-account GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7 \
  < built.xdr > to-sign.xdr

stellar tx decode --output json-formatted < to-sign.xdr
```

The last command shows the transaction in readable form. Check the contract, the function, the values and that the source account is the multisig.

### 3. Collect two signatures

1. Open [refractor.space](https://refractor.space) and choose **Testnet** before saving.
2. Paste the content of `to-sign.xdr`, save it and send the link to the signers.
3. Each signer sets their wallet to testnet, opens the link, reads the operation and signs.
4. With the second signature, the transaction goes to the network.

### 4. Check it and record it

1. Open the receipt on Stellar Expert and check that it succeeded with two signatures.
2. Read the contract again: `propuesta` on the main contract, or `propuesta_codigo` and `propuesta_admin` on the stamp contract.
3. Write the receipt in [contract.md](contract.md).

### 5. Apply it

After the notice period (7 days on mainnet), repeat steps 2 to 4 with the matching `aplicar_…` function, within the 14 days a proposal lasts. Then move the value from `next` to `now` in `watch-proposals.mjs` and remove the old one.

**Order matters.** Applying a new admin on the main contract cancels its other pending proposals. If a code change is also pending, the code is applied first.

## Handing the admin role to the multisig

It is done once per contract, because each contract has its own admin. In both, the new admin signs, so the role cannot end up in an account nobody controls.

| Contract | `proponer_admin` | `aplicar_admin` |
|---|---|---|
| Main | The current admin | Two of the three signers |
| Stamps | The current admin | Two of the three signers **and** the current admin |

**Main contract.** Prepare `aplicar_admin` with the multisig as the source account and collect two signatures, as in any other change.

**Stamp contract.** The current admin adds its authorization inside the transaction, before the signers see it:

1. Prepare `aplicar_admin` as in step 2 and save it as `to-sign.xdr`.
2. On the computer that holds the current admin key, from `app/`:

   ```bash
   stellar keys secret <current-admin> | node scripts/sign-admin-handover.mjs to-sign.xdr <COIN_CONTRACT> > authorized.xdr
   ```

   The script only signs `aplicar_admin` of that contract, and the authorization lasts about a day. The key goes through the pipe and is never shown.
3. Check it against the network, without sending it:

   ```bash
   stellar tx simulate --auth-mode enforce --network testnet \
     --source-account GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7 \
     < authorized.xdr > ready.xdr
   ```

   If the authorization is wrong, it fails here, before anyone signs.
4. Collect two signatures on `ready.xdr`.

At the end, `administrador` (main) and `admin` (stamps) return the multisig. Both can be read with no signature.

## Changing a signer

It is one transaction with two operations, so the account always has three signers:

```bash
M=GAEEAKHMPLVP36SRH2AQJJOBZ5MGYNL5OWAQEJFY333VSSFPA3VKK5F7

stellar tx new set-options --source-account $M --network testnet \
  --signer <NEW_G> --signer-weight 1 --build-only \
| stellar tx op add set-options --source-account $M --network testnet \
  --signer <OLD_G> --signer-weight 0 > to-sign.xdr
```

It is signed as in step 3, by two of the current signers. Afterwards:

1. Check on Stellar Expert that there are three signers of weight 1 and thresholds of 2.
2. Make a test transaction that the **new** signer signs together with one of the others. Until that works, the old device is not erased.

A new signer does not need to wait for any notice period: the account changes, the contracts do not.

## If a key is lost or stolen

| What happened | What it means | What to do |
|---|---|---|
| One key was lost | The other two still sign | Change that signer the same day |
| One key was stolen | It cannot do anything alone | Change that signer right away, and check both contracts for unknown proposals |
| An unknown proposal appears | Two keys may be compromised | Two trusted signers send `cancelar_propuesta` (main) or `cancelar_propuestas` (stamps), then change the signers |
| Two keys were lost | The contracts keep working as they are, but nobody can change them | Artists and museums keep withdrawing what is theirs, because those withdrawals never depend on the admin |

No admin function moves the balance of an artist or the fund of a museum, whoever signs it.
