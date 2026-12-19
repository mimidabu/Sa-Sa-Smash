# 0004. Endless loop with a Variant collection (v1)

Status: Accepted (2026-12-19)

## Context

Options considered for what drives continued play:
- A. Endless relaxing toy: no timer, no fail state, a packed-count counter.
- B. Timed rush: pack as many as possible in a fixed time; high score.
- C. Endless with a collection: A plus Shark Variants and a Sticker Book.
  (chosen)

## Decision

v1 is C. There is no timer and no fail state. Some Sharks on the Product Line
are Variants; packing a Variant for the first time adds its Sticker to the
Sticker Book. A running Packed Count is always shown.

Build order inside v1: the endless Pump → Vacuum-Packed → next Shark loop
first (playable on its own), then Variants and the Sticker Book on top.

## Consequences

- Needs persistence on the device (Packed Count, collected Stickers);
  localStorage is enough, no account or server.
- Variants can change Pumps-per-Shark (e.g. baby vs. big), so the Pump count
  is a property of the Variant, not a global constant.
- Timed rush (B) is not in v1; it could be added later as a separate mode.
