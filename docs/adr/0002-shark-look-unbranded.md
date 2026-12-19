# 0002. Shark closely resembles the real plush, with no brand names

Status: Accepted (2026-12-19)

## Context

The game parodies a well-known retail shark plush. That retailer's name,
logo, colors and the plush's product name are trademarks; a close copy of the
plush's design is a further gray area.

Options considered:
- A. Original shark character with its own name and look.
- B. Close look-alike of the real plush, no brand names. (chosen)
- C. Use the retailer's and the product's names directly.

## Decision

The Shark is drawn to closely resemble the real plush (blue-gray back, white
belly, the plush's proportions), rendered in a kawaii cartoon style. The app
never uses the retailer's name, logo, signature color scheme, or the plush's
product name in UI, assets, metadata or store listings.

## Consequences

- Fine for private sharing among friends.
- Public distribution carries takedown risk. If the app goes public or onto
  an app store, revisit this ADR; the fallback is option A (an original
  character), which should only require redrawing assets, not code changes.
- Keep shark art isolated in its own asset set so a swap is cheap.
