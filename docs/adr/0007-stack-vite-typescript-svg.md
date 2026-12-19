# 0007. Vite + TypeScript + SVG, no UI framework

Status: Accepted (2026-12-19)

## Context

The app has one play screen and one Sticker Book screen, renders code-drawn
SVG (ADR 0005), and ships as a PWA (ADR 0001).

## Decision

TypeScript, built with Vite, rendering inline SVG and plain DOM. No UI
framework. Saved state in localStorage.

## Consequences

- Small bundle, fast load on phones.
- If the UI grows well beyond two screens, adding a light framework
  (e.g. Preact) is a contained change.
