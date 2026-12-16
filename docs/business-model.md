# Business model and roadmap

The detail that the [README](../README.md) summarizes. The numbered project stages, and the ideas for a second Instaward, are in [ROADMAP.md](ROADMAP.md). What follows here is the business path.

## Business model

UMBRAL is offered to institutions, not to each person: museums, the Biennial and art galleries. It is designed for them. The examples are from testnet, designed for those places. The in-person visit is the center and the virtual side is the window, where people who cannot attend support from their phone. UMBRAL does not charge a subscription and does not sell advertising. It lives off a share of each participation.

**The split since 30 Nov 2026.** In an exhibition, UMBRAL has a fixed 30% of each mark. The institution agrees its share in each exhibition and the artist receives the rest. The base agreement is 35% for the institution, 35% for the artist and 30% for UMBRAL. Joining costs the institution nothing, it is a collaboration and UMBRAL earns only from its share. Artists join mostly through an institution, and they can also exhibit on their own (10 USDC). The testnet contract already allows this split with an exhibition (`abrir_muestra` and `aceptar_muestra`). The percentages are reviewed against the study of gallery, museum and platform commissions.

The table below is what the contract charges today. On 5 Dec 2026 a full exhibition ran at 35/35/30, with the museum and the artist withdrawing ([receipts](project.md#3-how-it-works-step-by-step)).

| Action | Price | Artist | UMBRAL | Room |
|---|---|---|---|---|
| Look and save favorites | Free | — | — | — |
| Enter the UMBRAL ABIERTO and take the "I was there" coin | Free | — | — | — |
| Exhibit a work on the web, outside an in-person UMBRAL ABIERTO (the artist pays) | 10 USDC | — | 100% | — |
| Exhibit a work in an in-person UMBRAL ABIERTO (the museum and its signing artists) | Free | — | — | — |
| Leave a mark in front of a work, outside an exhibition (each person pays) | 5 USDC | 65% (80% until 5 Dec 2026) | 35% | — |
| Support (a free-amount contribution, with no text) | Any amount | 65% (the same as a mark outside an exhibition) | 35% | — |
| A mark during an institution's exhibition | 5 USDC | 35% (the contract never goes below 30%) | 30% | 35% (the contract allows up to 40%) |

- **Prices are in USDC.** Whoever holds XLM can also pay: today the contract charges a fixed amount in XLM (100 to exhibit and 50 for each mark), which is adjusted by hand.
- **Whoever goes in enters free and pays for their own mark.** The museum's collaboration with UMBRAL is called UMBRAL ABIERTO, a short in-person exhibition, open to anyone who wants to go. On arrival, the room registers the visit and the person receives their "I was there" NFT for free, one per person and per UMBRAL ABIERTO, which is not transferred. If they leave a mark on a work, they pay for it (5 USDC) and it is split on the spot: 35% to the museum, 35% to the artist and 30% to UMBRAL. Each UMBRAL ABIERTO has its coin, with the design Lucía drew for that place (a camera, a vessel, a carved face, a branch, some letters, a leaf, stone arches) and the host's name. Each NFT carries its number, and turned over it says "Estuve ahí". UMBRAL pays the network fee, because it is cents: it already works with a sponsored transaction.
- **The public pays for their mark and does not get paid.** The artist who exhibited the work gets paid. The museum does not pay each person's mark.
- **Room and museum exhibitions:** UMBRAL opens the exhibition at the room's request, for up to 180 days. During the exhibition UMBRAL keeps 30%, the room keeps its share, which is set per exhibition according to what it contributes (promotion, place, audience), and the artist keeps the rest. The artist signs while seeing the percentage. Without their signature, their work does not enter the exhibition. The contract never leaves them below 30%. If the room takes nothing (0%), the outside-an-exhibition split applies: 65% and 35%.

**The base agreement with each institution:** 35% for the institution, 35% for the artist and 30% for UMBRAL. The institution is the main customer, so it takes the same as the artist.

**What an UMBRAL ABIERTO leaves** (marks of 5 USDC, 35% institution, 35% artists, 30% UMBRAL):

| Marks | Institution | Artists | UMBRAL | Total |
|---|---|---|---|---|
| 50 | 87.50 USDC | 87.50 USDC | 75 USDC | 250 USDC |
| 100 | 175 USDC | 175 USDC | 150 USDC | 500 USDC |
| 200 | 350 USDC | 350 USDC | 300 USDC | 1,000 USDC |
| 500 | 875 USDC | 875 USDC | 750 USDC | 2,500 USDC |

One person can leave several marks, one for each work that moves them.

**A sample account.** A room with 30 works that collect 300 marks in a month: inside an exhibition, 525 USDC for the institution, 525 USDC for the artists and 450 USDC for UMBRAL. Outside an exhibition, 975 USDC for the artists and 525 USDC for UMBRAL, plus 300 USDC for exhibiting the 30 works. Today the fixed costs are almost zero (database and web on free plans, and each action pays the network a few cents, up to 4 on testnet, which UMBRAL pays). The first customers to look for are the museums of Resistencia. The big one is Fundación Urunday, with the Museo de las Esculturas Urbanas del Mundo (MUSEUM) and the Biennial. Then come the art galleries, with their own UMBRAL ABIERTO. The public provides the volume with their marks and the institution provides the room, the works and the call.

## What the museum sees

What the museum looks for is attendance, and it has to be able to measure it. The [Exposiciones](https://umbralmuseo.vercel.app/#/exposiciones) page shows this for each one, calculated live and not written by hand.

| What it sees | Where it comes from |
|---|---|
| How many people went and how many coins were issued, since which date | The "I was there" NFT contract |
| Who went, by coin number. Each number opens its NFT and from there the public collection of that account | The NFT contract |
| How much their works collected and how much of that was for their artists | The marks published on those works, by the price of a mark and the split it reads from the main contract |
| What people said in front of each work | The marks on each page and their thread |

In the 7 testnet examples you can see, for example, "4 personas fueron · 4 monedas entregadas", together with what their works collected and how much of that was for their artists. They are sample data, from testnet, designed for those places.

## The incentive for whoever takes part

The public does not get paid. They take part to be part of it, and that has to be worth something concrete. We think of it in two layers.

**"Estuve ahí", for whoever goes.** It is the coin of each UMBRAL ABIERTO. It is free, unique per person and per UMBRAL ABIERTO, and it is not sold and not transferred. Its value is not in a price, it is in what it gives. Today it is the record that you were there. What it can still give is not built yet and is in the [roadmap below](#what-follows), for example:

- the person's name on the work's plaque,
- priority for the next UMBRAL ABIERTO,
- benefits in nearby shops,
- a vote on which new work gets funded.

**"Acompañé", for whoever is far away** (a proposal, not built yet). Most of the possible public cannot go to Resistencia. Whoever is far away contributes so that together they fund a new work, and their name stays on the plaque. It is patronage, not an investment. It does not promise gains.

**Why not an NFT to resell.** We looked at it and it does not pay off.

- If it can be sold, it stops proving that the person was there, because it can be bought.
- The best-known museum case went badly. The Belvedere in Vienna put 10,000 fragments of Klimt's "The Kiss" on sale at €1,850 each. It sold about 2,415 and raised close to €4.8 million. Today they resell for about €89 ([musermeku](https://musermeku.org/museums-nft/)).
- NFT programs based only on collecting closed. Starbucks Odyssey closed in 2024 for being complex and with little perceived value ([Econsultancy](https://econsultancy.com/starbucks-nft-loyalty-lessons)). Nike closed RTFKT in 2025 and the holders were left without what had been promised ([Crypton](https://www.cryptonnft.com/case-studies/nike-rtfkt-shutdown-case-study/)).
- Attendance badges that work, such as POAP, are a keepsake and not an investment.
- That is why the coin of whoever went is never sold. A collector's edition, separate and with a royalty for the artist, is left for later, with a legal review first.

**Why not tokenize works, for now.** Selling fractions of a work with an expectation of gain is probably a negotiable security. In Argentina the CNV regulates those who provide services with virtual assets, and the assets only if they are negotiable securities ([CNV](https://www.argentina.gob.ar/cnv/advertencia-al-publico-sobre-inversiones-en-activos-virtuales)). The tokenization regime is a one-year testing environment ([CNV, new regime](https://www.argentina.gob.ar/noticias/nuevo-regimen-de-tokenizacion)). It would need a registered intermediary and legal advice. It stays as a future stage.

## What sets us apart

UMBRAL is not a marketplace or a virtual museum to look at. **It does not sell works: it sells participation.** A mark is not bought to resell it: there is no speculation, only people who say something about a work and a payment that goes back to the person who made it.

| | Art and NFT marketplaces | Virtual museums | Tips and memberships | UMBRAL |
|---|---|---|---|---|
| What is paid for | The work, once | Nothing, or a ticket | Support for the person | Continuing a specific work |
| Works for art that is not sold (a sculpture in the street, a mural) | No | Only to look at it | It is not tied to the work | **Yes: that is the central case** |
| What the artist receives | A sale | Nothing | Tips | **65% of each mark and of each support, on the spot** (35% if it is in a museum exhibition; never under 30%) |
| What remains of whoever takes part | An owner | A visit | A payment | **Their words, signed and joined to the work** |

1. **Street art starts to get paid.** A sculpture in a square has no buyer. With the **QR plaque** stuck beside it, whoever stands in front of it scans, leaves their mark from their phone and 65% goes to the person who made it.
2. **The plaque cannot be faked.** The person who exhibited the work creates it and signs it with their wallet. When it is scanned, UMBRAL checks the signature and shows a code that has to match the one on the plaque. If someone sticks up a fake plaque, the page warns that it is not signed. And even if they copy the code, the contract always pays the work's registered account.
3. **The work shows what it makes people feel.** Each mark comes out of the one it continues and a thread of marks forms around the work. The artist sees what their work generated, not a count of likes.
4. **Real presence.** Each UMBRAL ABIERTO is open, whoever wants to goes. For the seal, the room scans the code of whoever is there on arrival: whoever arrives opens "Mi código para el UMBRAL ABIERTO" (a QR with their account) and the room, from "Registrar a quien llega", scans it and signs. With that registration, the person receives their "I was there" NFT, checkable on the network. If they leave a mark, they pay for it. Each UMBRAL ABIERTO is a room that UMBRAL enables with its name, and the NFT is issued only if the room registered that person, one per person and per UMBRAL ABIERTO. Because the registration is done face to face, neither the seal nor the NFT can be got from home. The "Exposiciones" page shows the history of each one: how many people went, which coins were issued and which works remained.
5. **Open books.** The "Cuentas claras" page and each work's page show the split read live from the contract, not written by hand: what % goes to the person who made the work, how much stays for UMBRAL, the prices, the links to the contract and to the UMBRAL account, and what can still change. We say it before someone finds it in the code.
6. **It is understood without explaining.** The home page opens with a sentence, "Abre una exposición con UMBRAL. La gente vuelve, tus artistas cobran y tu institución también.", the two paths (I came to look, or I have a museum or a gallery) and the UMBRAL ABIERTO events, each with its coin and its works inside. Nobody needs to know what a blockchain is.

## UMBRAL ABIERTO and the Biennial

> The exhibition is temporary. The experience can continue.

UMBRAL ABIERTO is a collaboration of UMBRAL with a museum. A short in-person exhibition, of one night or a few days, open to anyone who wants to go and that can also be lived from a phone. It has its works, its own coin with the museum's name, the list of who went, what people left in front of each work and what its artists collected. A gallery can do it too.

The Biennial is the dream: a collaboration of UMBRAL with the Biennial, where on the days of the Biennial people leave donations for the sculptors.

Each physical work carries its QR plaque, and whoever scans it sees its thread of marks with no account and can leave their mark. When the show is taken down, the collection and its marks stay in the digital museum.

## Roadmap

What works today on testnet and what is sample content is in the [README](../README.md#live-today-and-sample-content). On the home page, in addition, the people who went to each UMBRAL ABIERTO are simulated (120, 86, 143…) to show how it would look with real attendance, and the web says so. On the network only the coins we really issued remain.

### What follows

Each stage opens the next. These business stages sit next to the project stages in [ROADMAP.md](ROADMAP.md).

| Stage | What it is |
|---|---|
| 1. Pilot in two museums | A small UMBRAL ABIERTO in each one, with real people and authorized works, in two museums in Resistencia, on mainnet and with caps. The Instituto de Cultura del Chaco helps us, and it works with several museums in the province. The agreement is made with each museum, which has its name, its identity and authority over its pieces. We would like to start with the MUBA, the Museo de Medios de Comunicación or the Museo del Hombre Chaqueño. |
| 2. UMBRAL pays the fee (done) | Since 5 Dec 2026 UMBRAL pays the network fee of the public's actions and of the withdrawal (mark, support, coin, withdraw) with a sponsored transaction (fee bump), so nobody has to buy XLM for fees. A mark pays about 4 cents of a dollar in fees. Each person still pays for the mark. The other half is still missing: signing in with passkeys, with no wallet. |
| 3. Benefits of the coin | That the "I was there" coin gives something concrete, such as priority at the next UMBRAL ABIERTO, benefits in nearby shops or a vote on which work gets funded. It stays free and without a price. |
| 4. Collector's edition | A piece separate from the coin of whoever went, which can be sold and which leaves the artist a royalty on each resale. First, a legal review, because in Argentina the CNV regulates those who provide services with virtual assets. |
| 5. Fund a work together | "Acompañé". Whoever is far away contributes to a new work and their name stays on the plaque. It is patronage, not an investment. |
| 6. The dream, the Biennial | Offer UMBRAL to Fundación Urunday for the MUSEUM and the next Bienal Internacional de Escultura del Chaco. On the days of the Biennial, people leave donations for the sculptors. |
| 7. Real money | Stellar mainnet with a bounded pilot in two museums (a 30-day plan), with the admin key in several signatures and our own security review. The external Audit Bank audit comes before opening without caps. See [mainnet.md](mainnet.md). |
| More cities, the country and the world | More museums and galleries in Resistencia. Then Corrientes, across the bridge, and Mendoza, where the hackathon in which UMBRAL was born takes place. Later other provinces and all of Argentina, each UMBRAL ABIERTO with the identity of its place. And why not, later, museums, galleries and biennials all over the world. |

We do not launch a coin that trades and we do not sell fractions of works.

With communities and traditional knowledge, decisions are made with the people who carry them: authorship, consent and what is published are agreed beforehand.
