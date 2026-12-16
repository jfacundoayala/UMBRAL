# Test guide for people outside the team

Five people who are not on the team test the web. We want to know what they understand on their own, without us explaining it.

## Before starting (team)

- The web open at [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app), on testnet.
- The first part of the walkthrough needs no wallet and no account. The wallet is needed only to leave a mark and to exhibit (below, how to install it). The same web loads the funds with a button. They are test funds and have no real value.

## The walkthrough (for the person testing)

### First, without a wallet

All of this is free to see and needs no account.

1. **Exhibitions.** Open the web and look for the **"Exposiciones"** page. Pick one and tell us what the stamp at the top is. Try tapping it.
2. **A stamp.** Under **"Quiénes fueron y su moneda"**, tap one of the numbers, for example **#26**. The page of that NFT opens. Tell us which UMBRAL ABIERTO it belongs to and what it says about the person who received it.
3. **Their collection.** Right there, tap **"Ver su colección"**. Their collection opens, with where they were and which works they stood by (the address is `#/coleccion/G…`). Tell us what you see.
4. **A work.** Go back to **"Exposiciones"**, tap a work and tell us what it is about and what the dots around it are.

### Then, with a wallet

5. **Leave your mark.** On that work, say what you felt when you saw it and publish it. Before signing, tell us how much you are going to pay and who receives it.
6. **Exhibit a work.** Tap **"Subí lo tuyo"** and publish a photo of your own. Before signing, tell us how much it costs and what share of each mark will reach you.

At the end, one question only: "What would you use this for?"

## How to sign in with a wallet (step by step)

**On a computer (Chrome, Edge, Brave or Firefox):**

1. Install the **Freighter** extension (now called **Varial**) from its official page. xBull, Rabet, Hana or LOBSTR (the extension) also work.
2. Create a new account in the extension and save the recovery words. For the test it is enough to write them on paper.
3. In the extension settings, switch the network to **Testnet**. If it stays on mainnet, the web warns at signing time with "Tu billetera está en otra red".
4. Open the web and tap **"Entrar con billetera"** → pick the wallet → accept.
5. If the account is new, **"Cargar fondos de prueba"** appears at the top. Tap it once and it loads free test XLM.
6. Leave **"Pagar en: XLM"**. If someone picks USDC without holding it, the web warns and offers a **"Pagar en XLM"** button.

**On a phone:**

1. The simplest way is **Albedo**, which is not installed. Tapping **"Entrar con billetera"** → **Albedo** opens a window where the account is created with a password.
2. Another option is **xBull**, used from the phone's browser. We have not yet tested the LOBSTR and Freighter phone apps with UMBRAL.
3. Then the same steps 5 and 6 as on a computer: **"Cargar fondos de prueba"** and pay in **XLM**.
4. Before each round, the person accompanying them walks the whole path on a phone with Albedo, because the automated tests do not use real wallets.

**If something fails:**

- "Cancelaste la firma en tu billetera". The wallet window was closed without signing. Nothing was charged, and it can be tried again.
- "Tu billetera está en otra red". Switch the wallet to Testnet.
- "No te alcanza el saldo". Tap **"Cargar fondos de prueba"** if it appears. If it does not appear, create another account in the wallet.
- "No pudimos hablar con la red de pruebas". It is a connection or network problem. Wait a minute and try again.

**The person accompanying them:**

- **Does not explain and does not help**, only watches and takes notes. If the person gets stuck for more than a minute, only then they give a hint, and they write it down.
- They ask the person to think out loud: "tell me what you are thinking as you go".

## Receiving a stamp in person (the team sets this up)

A stamp is received only by going in person to an UMBRAL ABIERTO. Testing it needs someone with the museum account of an enabled room.

1. The person testing signs in with their wallet and opens **"Mi código para el UMBRAL ABIERTO"** (`#/codigo`). It shows the QR with their account.
2. The person playing the museum scans it from the door screen of their room and signs twice, once to register the arrival and once to give the stamp.
3. The person testing opens **"Mi colección"** and sees their new stamp.

## Results

| # | Who (age, what they do, whether they have used wallets) | What they did (steps 1 to 6: they managed it, with a hint or not) | What they did not understand | Verbatim quote |
|---|---|---|---|---|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
| 4 | | | | |
| 5 | | | | |

## After the five

- Whatever blocked 2 or more people is fixed before the next version.
- Whatever blocked only one person is written down and decided as a team.
- Verbatim quotes are used only with permission from the person who said them.
