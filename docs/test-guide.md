# Test guide for people outside the team

At least five people who are not on the team do the whole visit on their own phone. We want to know what they understand without us explaining it, and each of them leaves with a seal and a stamp on testnet.

## Before starting (team)

- The web open at [umbralmuseo.vercel.app](https://umbralmuseo.vercel.app), on testnet. Everything uses test funds with no real value.
- Each person uses their own phone, with the screen lock on (fingerprint, face or code), in Chrome or Safari. The browsers inside WhatsApp or Instagram cannot create the account, so the link is opened in the phone's browser.
- Nobody needs a wallet, an app or XLM.
- UMBRAL's test fund gives each account 10 test USDC a day, enough for two stamps. Before a round, check on the [demo helper](https://nznearthcpgbeyyeuhyy.supabase.co/functions/v1/dolares-prueba) that the fund has enough for everyone. It answers `quedan` in units of 0.0000001 USDC, and each person takes 100000000. For example, 1500000000 is enough for 15 people.

## The visit (for the person testing)

It takes about five minutes.

1. **Open the demo.** On your phone, open [umbralmuseo.vercel.app/demo](https://umbralmuseo.vercel.app/demo).
2. **Create your account.** Tap **"Entrar"** and then **"Crear mi cuenta"**. Your phone asks for your fingerprint, your face or your code. Tell us what you think just happened.
3. **Arrive.** Tap **"Llegué a la sala"**. In a real exhibition someone at the door scans your code. In this demo the button does it for you.
4. **Receive your seal.** Add your name or a pseudonym if you want to, it is optional. Tap **"Recibir mi moneda"** and confirm with your fingerprint or face. Tell us what you think that coin is.
5. **See a work.** Tap **"Ver la obra"**. Tell us what it is about and what the dots around it are.
6. **Load your balance.** Tap **"Cargar saldo gratis"**.
7. **Leave your stamp.** Write what you felt under **"Lo que sentiste"**, check your name or pseudonym and tick the permission box. Before you tap **"Firmar y pagar"**, tell us how much you are going to pay and who receives it.
8. **Check it.** Open the public receipt of your stamp. Tell us what you understand from that page.

At the end, one question only: "What would you use this for?"

**To come back later:** tap **"Entrar"** and then **"Ya tengo cuenta"**. It is the same account, with the same phone.

## At the door, with two phones (the team sets this up)

In a real exhibition the museum registers each arrival. Testing it needs the wallet account that opened the room.

1. The person playing the museum opens the door screen of their room (`/puerta/{room}`) and signs in with that wallet.
2. The person testing opens the room's link, creates their account and shows their code on screen.
3. The museum taps **"Escanear con la cámara"**, points at the code and taps **"Registrar a …"**.
4. On the visitor's phone, **"Recibir mi moneda"** appears on its own within a few seconds.

## The person accompanying them

- **Does not explain and does not help**, only watches and takes notes. If the person gets stuck for more than a minute, only then they give a hint, and they write it down.
- They ask the person to think out loud: "tell me what you are thinking as you go".
- At the end, on the same phone, they open [umbralmuseo.vercel.app/codigo](https://umbralmuseo.vercel.app/codigo), tap **"Mandá tu código por mensaje"** and send it to the team. That is the whole account. The one at the top of the screen is shortened and is not enough.

## If something fails

| What the person sees | What to do |
|---|---|
| The phone does not offer the fingerprint or the face | Turn on the phone's screen lock, or open the link in Chrome or Safari |
| "Cancelaste la confirmación. No se cobró nada." | The fingerprint window was closed. Nothing was charged. Try again |
| The seal does not appear after tapping "Llegué a la sala" | Wait a minute. If the screen offers **"Buscar mi moneda"**, tap it |
| "Ya cargaste saldo de prueba hoy" | That account already received its test balance today |
| "La red está ocupada", "Hay mucha gente a la vez" or "No pudimos registrarte ahora" | Usually several people tapped at the same moment. Nothing was charged. Wait a few seconds and tap again |
| A message that includes "no pudimos confirmar si salió" after signing a stamp | Do not repeat the stamp yet. Wait a minute and open UMBRAL again. If it went out, it is published on its own |
| "No pudimos conectarnos" | It is the connection or the test network. Wait a minute and try again |

## With a wallet (optional)

Artists and museums use a Stellar wallet, and a visitor who already has one can use it too. On the sign-in window, tap **"Entrá con ella"** or **"Elegir mi billetera"**. Varial (the new name of Freighter), xBull, Albedo, LOBSTR, Hana and Rabet work. The wallet has to be on **Testnet**. If it is not, the web says "Tu billetera está en otra red" before signing. With no wallet at all, choose **Albedo** in that window. It opens one in the browser, with nothing to install.

With a wallet a person can also exhibit: tap **"Subí lo tuyo"** and publish a photo of your own. Before signing, tell us how much it costs and what share of each stamp will reach you.

## Results

| # | Who (age, what they do, whether they have used crypto) | Phone and browser | What they did (steps 1 to 8: managed it, with a hint, or not) | Seal | Stamp | What they did not understand | Verbatim quote |
|---|---|---|---|---|---|---|---|
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 4 | | | | | | | |
| 5 | | | | | | | |

The Seal and Stamp columns carry the link to each transaction on Stellar Expert.

To get both links, save only the accounts in a text file, one per line and with no names, and run `node scripts/check-guests.mjs guests.txt` from `app/`. Run it the same day, and within 7 days at most. After that the network's public server no longer lists the event with the seal's receipt.

## After the round

- Whatever blocked 2 or more people is fixed before the next version.
- Whatever blocked only one person is written down and decided as a team.
- Verbatim quotes are used only with permission from the person who said them, and nobody's name is published without it.
