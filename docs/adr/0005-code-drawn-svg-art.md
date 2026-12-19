# 0005. Code-drawn SVG art with continuous compression

Status: Accepted (2026-12-19)

## Context

Options considered:
- A. Vector art built in code (SVG), compression as continuous deformation.
  (chosen)
- B. Hand-drawn or commissioned raster images, 3–4 Compression Stages per
  Variant (~20+ images).
- C. Ship A, swap to B later.

## Decision

Sharks and the Bag are SVG built from simple rounded shapes in a kawaii
sticker style (blush, sparkly eyes, soft outlines). Compression is a
continuous shape change driven by the Bag's remaining air (0–1), not a set
of discrete frames. Variants are parameter sets (colors, size, extras such as
nightcap or petals) over one shared Shark shape.

## Consequences

- "Compression Stage" is not a discrete art asset. Stages exist only as
  optional thresholds for sound/effects (e.g. wrinkles appear).
- All art can be produced and iterated in code, no artist dependency.
- Look is clean flat-sticker, not painterly.
- Shark drawing lives behind one module boundary, so switching to an
  original character (ADR 0002 fallback) or to drawn images (option B)
  replaces that module only.
