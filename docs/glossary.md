# Glossary

What each UMBRAL word means. The app speaks Spanish, so each entry gives the word a visitor sees and the name the code uses.

| Term | In the app | In the code | What it is |
|---|---|---|---|
| **UMBRAL** | UMBRAL | `umbral` | The platform that connects artists, museums and visitors. It is also the name of the main contract. |
| **Work** | Obra | A `Huella` with no `padre` | What an artist exhibits: a piece or a memory, with its title and a photo or audio. |
| **Mark** | Huella | A `Huella` with a `padre` | The words a visitor leaves on a work, or on another mark, together with a payment from 5 USDC. The contract splits that payment the moment it is made. |
| **Gift** | Aporte | `apoyar` | A payment of any amount to the artist of a work, with no words attached. |
| **Split** | Reparto | `parte_autor`, `parte_sala_bps` | Who receives each payment. In a museum exhibition: 35% artist, 35% museum, 30% UMBRAL. Outside one: 65% artist, 35% UMBRAL. |
| **Room** | Sala | `sala` | A museum's or gallery's space inside UMBRAL. The museum opens it with its own account. |
| **Exhibition** | Exposición | `muestra` | A room's show, with its dates and its split. Each artist signs it before their works join. |
| **UMBRAL ABIERTO** | UMBRAL ABIERTO | `encuentro` | An in-person exhibition held with a museum, free to enter and free to exhibit in. |
| **Arrival** | Llegada | `registrar_llegada` | The museum's on-chain record that a person was at the door. It is what lets them receive their stamp. |
| **"I was there" stamp** | Moneda "Estuve ahí" | `sellos` | A free digital keepsake that proves a person attended. One per person and per exhibition, numbered, and it can never be sold or transferred. It is not money. |
| **Room fund** | Fondo de la sala | `patrocinar`, `fondo` | Money a museum sets aside to pay for its guests' marks, up to a cap it chooses. |
| **Label** | Etiqueta de obra | `Cartela` | The printed card next to a work, with its title, its artist and a QR that opens its work page on the phone. |
| **Work page** | Ficha de obra | `Ficha` | The page of a work in UMBRAL: its photo, its artist, its marks and its split. The label's QR leads here. |
| **Receipt** | Comprobante | Transaction hash | The public proof of a payment on Stellar, which anyone can open. |

**Stamp, coin and mark.** In English the "I was there" keepsake is always a **stamp**: like a passport stamp, it proves a visit and has no price. It is drawn as a coin, so the app calls it "moneda", and the approved [Instaward plan](instaward-sow.md) calls it a "coin". They are the same thing. "Stamp" is also the word event passports use for what people collect by scanning a QR, [Stellar Passport](https://stellarpassport.xyz/docs/stamps) among them. A **mark** is something else: the paid words a visitor leaves on a work.

## The two contracts

| Contract | What it does |
|---|---|
| **UMBRAL** (`contrato/contracts/umbral`) | Records works, marks, rooms, exhibitions and funds, and splits every payment. |
| **Stamps** (`contrato/contracts/sellos`) | Issues the "I was there" stamps. It asks the main contract whether the museum registered that person. |

They are separate so the code that hands out stamps never touches the code that holds money.

**In one line:** an artist exhibits a **work**, visitors leave their **mark** on it, and whoever attends takes home an **"I was there" stamp**.
