# Sa Sa Smash — Domain Glossary

Living glossary. Terms are added and sharpened as design decisions are made.
Decisions with trade-offs live in `docs/adr/`.

## Core idea

Plush Sharks arrive one at a time on a Product Line, each inside a clear Bag.
The player Pumps air out of the Bag until the Shark is Vacuum-Packed flat. The
packed Shark moves off and the next one arrives. Repeat. (ADR 0003)

Reference image: a shark plush sold vacuum-packed flat in a clear bag at a
store in Japan.

## Terms

| Term | Meaning | Status |
|---|---|---|
| **Shark** | One plush shark on the Product Line. Look-alike of the real plush, no brand names (ADR 0002). | Agreed |
| **Bag** | Clear plastic bag the Shark sits in; air is drawn out of it. | Agreed |
| **Pump** | One tap anywhere on the play area; removes one chunk of air from the Bag. ~5–8 Pumps per Shark. Replaces "Smash" (ADR 0003). | Agreed |
| **Vacuum-Packed** | Terminal state: all air out, Shark flat and crinkly in the Bag. Replaces "Flat". | Agreed |
| **Product Line** | Conveyor that brings Sharks to the player one at a time. | Agreed |
| **Compression Stage** | Intermediate visual states between puffy and Vacuum-Packed. | Open: how many, fixed or varying? |

_Avoid:_ "smash", "flat" (as a state name).

## Art direction

Cute Japanese cartoon style (kawaii). Details open.

## Open questions

- ~~Target platform(s)~~ → web app / PWA (ADR 0001)
- ~~Naming / IP~~ → look-alike plush, no brand names anywhere (ADR 0002)
- ~~Core action~~ → vacuum-packing (ADR 0003)
- ~~Pump input~~ → tap to pump (rejected: hold-to-suck, drag plunger)
- Goal / progression: endless toy vs. scored game
- App name (does "Smash" still fit?)
