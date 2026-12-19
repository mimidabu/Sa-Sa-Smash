# Sa Sa Pack

Plush sharks roll down a product line, each in a clear bag. Tap to pump the
air out until the shark is vacuum-packed flat, then the next one rolls in.
Cute Japanese cartoon style, runs in the browser, installable to a phone's
home screen.

## Run it

```sh
npm install
npm run dev       # local dev server
npm test          # unit tests (game state)
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

Open the dev server URL on your phone (same Wi-Fi) with
`npm run dev -- --host`.

## Code map

| File | What it does |
|---|---|
| `src/game.ts` | Shark state: Pumps, Air, Compression Stages, Vacuum-Packed. No DOM. |
| `src/render.ts` | Code-drawn SVG art: Shark, Bag, hose, backdrop, Product Line. |
| `src/audio.ts` | Synthesized sound effects (Web Audio). |
| `src/storage.ts` | Packed Count and mute setting saved on the device. |
| `src/main.ts` | Input, Product Line phases, animation loop. |
| `public/` | PWA manifest, service worker, icons. |

## Design docs

- `CONTEXT.md`: glossary of game terms and the Variant roster.
- `docs/adr/`: design decisions and the options that were rejected.

## Status

v0.1: Classic Shark only, endless loop, Packed Count, sound, offline
install. Next: the other Variants and the Sticker Book (ADR 0004).
