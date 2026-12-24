# Business model

The detail that the [README](../README.md) summarizes. What comes next is [there too](../README.md#what-comes-next).

## Business model

UMBRAL is offered to institutions, not to each person: museums, the Biennial and art galleries. It is designed for them. The examples are from testnet, designed for those places. The in-person visit is the center and the virtual side is the window, where people who cannot attend support from their phone. UMBRAL does not charge a subscription and does not sell advertising. It lives off a share of each participation.

**The split since 30 Nov 2026.** In an exhibition, UMBRAL has a fixed 30% of each stamp. The institution agrees its share in each exhibition and the artist receives the rest. The base agreement is 35% for the institution, 35% for the artist and 30% for UMBRAL. Joining costs the institution nothing, it is a collaboration and UMBRAL earns only from its share. Artists join mostly through an institution, and they can also exhibit on their own (10 USDC). The testnet contract already allows this split with an exhibition (`abrir_muestra` and `aceptar_muestra`). The percentages are reviewed against the study of gallery, museum and platform commissions.

The table below is what the contract charges today. On 5 Dec 2026 a full exhibition ran at 35/35/30, with the museum and the artist withdrawing ([receipts](project.md#3-how-it-works-step-by-step)).

| Action | Price | Artist | UMBRAL | Room |
|---|---|---|---|---|
| Look and save favorites | Free | — | — | — |
| Enter the UMBRAL ABIERTO and take the "I was there" seal | Free | — | — | — |
| Exhibit a work on the web, outside an in-person UMBRAL ABIERTO (the artist pays) | 10 USDC | — | 100% | — |
| Exhibit a work in an in-person UMBRAL ABIERTO (the museum and its signing artists) | Free | — | — | — |
| Leave a stamp in front of a work, outside an exhibition (each person pays) | 5 USDC | 65% (80% until 5 Dec 2026) | 35% | — |
| Support (a free-amount contribution, with no text) | Any amount | 65% (the same as a stamp outside an exhibition) | 35% | — |
| A stamp during an institution's exhibition | 5 USDC | 35% (the contract never goes below 30%) | 30% | 35% (the contract allows up to 40%) |

- **Prices are in USDC.** Whoever holds XLM can also pay: today the contract charges a fixed amount in XLM (100 to exhibit and 50 for each stamp), which is adjusted by hand.
- **Whoever goes in enters free and pays for their own stamp.** The museum's collaboration with UMBRAL is called UMBRAL ABIERTO, a short in-person exhibition, open to anyone who wants to go. On arrival, the room registers the visit and the person receives their "I was there" seal for free, one per person and per UMBRAL ABIERTO, which is not transferred. If they leave a stamp on a work, they pay for it (5 USDC) and it is split on the spot: 35% to the museum, 35% to the artist and 30% to UMBRAL. Each UMBRAL ABIERTO has its seal, with the design Lucía drew for that place (a camera, a vessel, a carved face, a branch, some letters, a leaf, stone arches) and the host's name. Each seal carries its number, and turned over it says "Estuve ahí". UMBRAL pays the network fee, because it is cents: it already works with a sponsored transaction.
- **The public pays for their stamp and does not get paid.** The artist who exhibited the work gets paid. The museum does not pay each person's stamp.
- **Room and museum exhibitions:** UMBRAL opens the exhibition at the room's request, for up to 180 days. During the exhibition UMBRAL keeps 30%, the room keeps its share, which is set per exhibition according to what it contributes (promotion, place, audience), and the artist keeps the rest. The artist signs while seeing the percentage. Without their signature, their work does not enter the exhibition. The contract never leaves them below 30%. If the room takes nothing (0%), the outside-an-exhibition split applies: 65% and 35%.

**The base agreement with each institution:** 35% for the institution, 35% for the artist and 30% for UMBRAL. The institution is the main customer, so it takes the same as the artist.

**What an UMBRAL ABIERTO leaves** (stamps of 5 USDC, 35% institution, 35% artists, 30% UMBRAL):

| Stamps | Institution | Artists | UMBRAL | Total |
|---|---|---|---|---|
| 50 | 87.50 USDC | 87.50 USDC | 75 USDC | 250 USDC |
| 100 | 175 USDC | 175 USDC | 150 USDC | 500 USDC |
| 200 | 350 USDC | 350 USDC | 300 USDC | 1,000 USDC |
| 500 | 875 USDC | 875 USDC | 750 USDC | 2,500 USDC |

One person can leave several stamps, one for each work that moves them.

**A sample account.** A room with 30 works that collect 300 stamps in a month: inside an exhibition, 525 USDC for the institution, 525 USDC for the artists and 450 USDC for UMBRAL. Outside an exhibition, 975 USDC for the artists and 525 USDC for UMBRAL, plus 300 USDC for exhibiting the 30 works. Today the fixed costs are almost zero (database and web on free plans, and UMBRAL pays between 2 and 12 US cents in network fees for each stamp, as measured in [What a visit costs](costs.md)). The first customers to look for are the museums of Resistencia, and then the art galleries, with their own UMBRAL ABIERTO. The Biennial is the long-term goal. The public provides the volume with their stamps and the institution provides the room, the works and the call.

## What the museum sees

What the museum looks for is attendance, and it has to be able to measure it. The [Exposiciones](https://umbralmuseo.vercel.app/#/exposiciones) page shows this for each one, calculated live and not written by hand.

| What it sees | Where it comes from |
|---|---|
| How many people went and how many seals were issued, since which date | The "I was there" seal contract |
| Who went, by seal number. Each number opens its seal and from there the public collection of that account | The seal contract |
| How much their works collected and how much of that was for their artists | The stamps published on those works, by the price of a stamp and the split it reads from the main contract |
| What people said in front of each work | The stamps on each page and their thread |

In the 7 testnet examples you can see, for example, "4 personas fueron · 4 monedas entregadas", together with what their works collected and how much of that was for their artists. They are sample data, from testnet, designed for those places.

## The incentive for whoever takes part

The public does not get paid. They take part to be part of it, and that has to be worth something concrete. We think of it in two layers.

**"Estuve ahí", for whoever goes.** It is the seal of each UMBRAL ABIERTO. It is free, unique per person and per UMBRAL ABIERTO, and it is not sold and not transferred. Its value is not in a price, it is in what it gives. Today it is the record that you were there.

**Why not an NFT to resell.** We looked at it and it does not pay off.

- If it can be sold, it stops proving that the person was there, because it can be bought.
- The best-known museum case went badly. The Belvedere in Vienna put 10,000 fragments of Klimt's "The Kiss" on sale at €1,850 each. It sold about 2,415 and raised close to €4.8 million. Today they resell for about €89 ([musermeku](https://musermeku.org/museums-nft/)).
- NFT programs based only on collecting closed. Starbucks Odyssey closed in 2024 for being complex and with little perceived value ([Econsultancy](https://econsultancy.com/starbucks-nft-loyalty-lessons)). Nike closed RTFKT in 2025 and the holders were left without what had been promised ([Crypton](https://www.cryptonnft.com/case-studies/nike-rtfkt-shutdown-case-study/)).
- Attendance badges that work, such as POAP, are a keepsake and not an investment.
- That is why the seal of whoever went is never sold.

**Why not tokenize works, for now.** Selling fractions of a work with an expectation of gain is probably a negotiable security. In Argentina the CNV regulates those who provide services with virtual assets, and the assets only if they are negotiable securities ([CNV](https://www.argentina.gob.ar/cnv/advertencia-al-publico-sobre-inversiones-en-activos-virtuales)). The tokenization regime is a testing environment that runs until 31 December 2027 ([CNV, General Resolution 1150/2026](https://www.boletinoficial.gob.ar/detalleAviso/primera/343010/20260611)). It would need a registered intermediary and legal advice. It stays as a future stage.

## What sets us apart

UMBRAL is not a marketplace or a virtual museum to look at. **It does not sell works: it sells participation.** A stamp is not bought to resell it: there is no speculation, only people who say something about a work and a payment that goes back to the person who made it.

| | Art and NFT marketplaces | Virtual museums | Tips and memberships | UMBRAL |
|---|---|---|---|---|
| What is paid for | The work, once | Nothing, or a ticket | Support for the person | Continuing a specific work |
| Works for art that is not sold (a sculpture in the street, a mural) | No | Only to look at it | It is not tied to the work | **Yes: that is the central case** |
| What the artist receives | A sale | Nothing | Tips | **65% of each stamp and of each support, on the spot** (35% if it is in a museum exhibition; never under 30%) |
| What remains of whoever takes part | An owner | A visit | A payment | **Their words, signed and joined to the work** |

Next to what a museum may already use:

| | What it offers | What it lacks next to UMBRAL |
|---|---|---|
| **Smartify, Bloomberg Connects** | Museum guides for visitors | No income for the artist |
| **QR or card donations** | Visitors donate in the room | The money goes to the institution, the artist is not paid and the donor is not named |
| **POAP and similar** | Attendance badges | No payment and no split, neither the artist nor the venue earns |
| **Art NFT platforms** | Sales of digital works | They sell the work. UMBRAL sells neither the work nor the seal |

1. **Street art starts to get paid.** A sculpture in a square has no buyer. With the **artwork label** and its QR stuck beside it, whoever stands in front of it scans, leaves their stamp from their phone and 65% goes to the person who made it.
2. **The label cannot be faked.** The person who exhibited the work creates it and signs it with their wallet. When it is scanned, UMBRAL checks the signature and shows a code that has to match the one on the label. If someone sticks up a fake label, the page warns that it is not signed. And even if they copy the code, the contract always pays the work's registered account.
3. **The work shows what it makes people feel.** Each stamp comes out of the one it continues and a thread of stamps forms around the work. The artist sees what their work generated, not a count of likes.
4. **Real presence.** Each UMBRAL ABIERTO is open, whoever wants to goes. For the seal, the room scans the code of whoever is there on arrival: whoever arrives opens "Mi código para el UMBRAL ABIERTO" (a QR with their account) and the room, from "Registrar a quien llega", scans it and signs. With that registration, the person receives their "I was there" seal, checkable on the network. If they leave a stamp, they pay for it. Each UMBRAL ABIERTO is a room that UMBRAL enables with its name, and the seal is issued only if the room registered that person, one per person and per UMBRAL ABIERTO. Because the registration is done face to face, the seal cannot be got from home. The "Exposiciones" page shows the history of each one: how many people went, which seals were issued and which works remained.
5. **Open books.** The "Cuentas claras" page and each work's page show the split read live from the contract, not written by hand: what % goes to the person who made the work, how much stays for UMBRAL, the prices, the links to the contract and to the UMBRAL account, and what can still change. We say it before someone finds it in the code.
6. **It is understood without explaining.** The home page opens with a sentence, "Andá al museo. Dejá tu huella. El artista cobra.", the two paths (see the exhibitions, or open one in my museum or gallery) and the UMBRAL ABIERTO events, each with its seal and its works inside. Nobody needs to know what a blockchain is.

## UMBRAL ABIERTO and the Biennial

> The exhibition is temporary. The experience can continue.

UMBRAL ABIERTO is a collaboration of UMBRAL with a museum. A short in-person exhibition, of one night or a few days, open to anyone who wants to go and that can also be lived from a phone. It has its works, its own seal with the museum's name, the list of who went, what people left in front of each work and what its artists collected. A gallery can do it too.

The Biennial is the dream: a collaboration of UMBRAL with the Biennial, where on the days of the Biennial people leave donations for the sculptors.

Each physical work carries its artwork label with a QR, and whoever scans it sees its thread of stamps with no account and can leave their stamp. When the show is taken down, the collection and its stamps stay in the digital museum.

## What works today

What works today on testnet and what is sample content is in the [README](../README.md#live-today-and-sample-content). On the home page, in addition, the people who went to each UMBRAL ABIERTO are simulated (200, 86, 143…) to show how it would look with real attendance, and the web says so. On the network only the seals we really issued remain.

We do not launch a coin that trades and we do not sell fractions of works.

With communities and traditional knowledge, decisions are made with the people who carry them: authorship, consent and what is published are agreed beforehand.
