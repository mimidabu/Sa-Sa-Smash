# Sa Sa Pack — Domain Glossary

App name: **Sa Sa Pack**. The repository keeps its original name, Sa-Sa-Smash.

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
| **Pump** | One tap anywhere on the play area; removes one chunk of air from the Bag. Pumps needed depends on the Variant (~5–8 for classic). Replaces "Smash" (ADR 0003). | Agreed |
| **Vacuum-Packed** | Terminal state: all air out, Shark flat and crinkly in the Bag. Replaces "Flat". | Agreed |
| **Product Line** | Conveyor that brings Sharks to the player one at a time. | Agreed |
| **Variant** | A kind of Shark (e.g. classic, baby, big, pink, shiny). Has its own look, Pump count and rarity (ADR 0004). See Variant roster. | Agreed |
| **Sticker** | Collection entry earned the first time a Variant is Vacuum-Packed. | Agreed |
| **Sticker Book** | Screen showing collected and missing Stickers. | Agreed |
| **Packed Count** | Running total of Sharks Vacuum-Packed, saved on device. | Agreed |
| **Air** | Fraction of air left in the Bag, 1 (puffy) → 0 (Vacuum-Packed). Each Pump lowers it by 1 / the Variant's Pumps. Drives the Shark's shape. | Agreed |
| **Compression Stage** | Not a discrete asset; optional Air thresholds that trigger effects (wrinkles, sounds) (ADR 0005). | Agreed |

_Avoid:_ "smash", "flat" (as a state name).

## Variant roster (v1)

Chances are per arriving Shark and sum to 100%. Tunable.

| Variant | Look | Pumps | Chance |
|---|---|---|---|
| Classic | Standard blue-gray look-alike | 6 | 70% |
| Baby | Tiny, big eyes | 3 | 12% |
| Big | Huge, barely fits the Bag | 12 | 8% |
| Sakura | Pink with petal pattern | 6 | 6% |
| Sleepy | Eyes closed, nightcap, "zzz" while being packed | 6 | 3% |
| Shiny | Gold sparkle, special pack effect | 6 | 1% |

## Art direction

Cute Japanese cartoon style (kawaii), flat-sticker look. Code-drawn SVG; Variants are parameter sets over one Shark shape (ADR 0005).

## Open questions

- ~~Target platform(s)~~ → web app / PWA (ADR 0001)
- ~~Naming / IP~~ → look-alike plush, no brand names anywhere (ADR 0002)
- ~~Core action~~ → vacuum-packing (ADR 0003)
- ~~Pump input~~ → tap to pump (rejected: hold-to-suck, drag plunger)
- ~~Goal / progression~~ → endless loop + Variant collection in v1 (ADR 0004)
- ~~Variant roster~~ → 6 Variants, see Variant roster
- ~~Art production~~ → code-drawn SVG (ADR 0005)
- ~~App name~~ → "Sa Sa Pack" (rejected: Sa Sa Smash, Shuu Shuu Shark)
- ~~Sound and haptics~~ → Web Audio synthesized SFX + vibration, mute toggle, no music (ADR 0006)
- ~~Stack~~ → Vite + TypeScript + SVG, no framework (ADR 0007)
