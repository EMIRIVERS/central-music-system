# Room Hue Lighting Simulation — Design Spec
**Date:** 2026-03-11
**Status:** Approved

## Summary

When a user taps a Room Hue button in the Studio Kiosk, the wall background in KioskPreview changes to simulate how the real room lighting would look. Light is projected from the edges using radial gradients with `mix-blend-mode: screen`, mimicking LED strip behavior.

## Architecture

### Communication: postMessage bridge
- `StudioKiosk.tsx` (runs in iframe) dispatches `window.parent.postMessage({ type: 'ROOM_HUE', hue }, '*')` inside `handleAtmosphere()`
- `KioskPreview.tsx` (parent) listens with `window.addEventListener('message', ...)` and updates `activeHue` state

### Lighting Overlay
A `<div>` positioned absolutely over the wall image, full container size, pointer-events none. Contains a CSS `background` of multiple radial-gradients from the edges. `mix-blend-mode: screen` blends light additively with the image.

CSS `transition: background 0.6s ease` provides smooth fade between presets.

## Presets

| Preset | Gradients | Effect |
|---|---|---|
| FOCUS | `#5ab4ff` from top + sides | Cool daylight/white LED |
| 1640 VIBE | `#f7a746` from left + right | Warm amber — brand color |
| CYBERPUNK | `#b400ff` left + `#ff0066` right | Dual neon — purple + magenta |
| OFF | `rgba(0,0,0,0.55)` flat | Oscurece la escena, sin luz |

OFF uses a plain dark overlay (no blend-mode screen) to simulate lights off.

## Files to Modify

1. `src/pages/StudioKiosk.tsx` — add `postMessage` call in `handleAtmosphere()`
2. `src/pages/KioskPreview.tsx` — add message listener + activeHue state + overlay div
