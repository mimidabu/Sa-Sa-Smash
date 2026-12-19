# 0001. Ship as a web app (PWA)

Status: Accepted (2026-12-19)

## Context

The core interaction is fast repeated tapping on one target, best on a phone
held in one hand. We want the app easy to share and quick to iterate on.

## Decision

Build Sa Sa Smash as a browser-based Progressive Web App: one codebase for
phone and desktop, installable to the home screen, shared by link.

## Consequences

- No app store accounts or review needed to ship.
- Haptics limited to the Vibration API (Android browsers; not iOS Safari).
- Store distribution stays possible later by wrapping the web app
  (e.g. Capacitor) without a rewrite.
