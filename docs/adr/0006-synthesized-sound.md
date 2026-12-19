# 0006. Sound effects synthesized in code

Status: Accepted (2026-12-19)

## Context

Options considered:
- A. Cartoon sound effects synthesized with the Web Audio API. (chosen)
- B. Recorded samples from free sound libraries.
- C. No sound in v1.

## Decision

All sounds are generated at runtime with the Web Audio API:
- Pump: soft "shff" whose pitch rises as Air drops.
- Crinkle: plastic crinkle at Compression Stage thresholds.
- Vacuum-Packed: a "pop" and a short jingle.
- New Sticker: sparkle chime.

Each Pump also triggers a short vibration where `navigator.vibrate` exists.
A mute toggle is always visible and its state is saved on device.
No background music in v1.

## Consequences

- No audio files to license, host or load.
- Audio can only start after the first user tap (browser autoplay rules);
  the first Pump unlocks it.
- Cartoony rather than realistic sound.
