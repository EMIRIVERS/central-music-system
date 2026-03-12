# Room Hue Lighting Simulation Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** When a Room Hue button is tapped in the kiosk iframe, the wall background in KioskPreview renders a realistic radial-gradient light overlay simulating LED strip illumination.

**Architecture:** StudioKiosk posts a `ROOM_HUE` message via `window.parent.postMessage`. KioskPreview listens for it, updates `activeHue` state, and renders a `mix-blend-mode: screen` gradient overlay div over the wall image. OFF preset uses a plain dark overlay (no blend). Smooth crossfade via `transition: background 0.6s ease`.

**Tech Stack:** React, inline CSS gradients, `mix-blend-mode: screen`, `postMessage` API.

---

## Chunk 1: postMessage bridge + lighting overlay

### Task 1: Add postMessage in StudioKiosk

**Files:**
- Modify: `src/pages/StudioKiosk.tsx` — replace body of `handleAtmosphere`

- [ ] **Step 1: Replace the body of `handleAtmosphere`**

Find the `handleAtmosphere` function in `StudioKiosk.tsx` and replace it with:

```tsx
const handleAtmosphere = (preset: "FOCUS" | "1640 VIBE" | "CYBERPUNK" | "OFF") => {
  setActiveAtmosphere(preset);
  window.parent.postMessage({ type: "ROOM_HUE", hue: preset }, "*");
  console.log(`Mock: Luces cambiadas a [${preset}]`);
};
```

- [ ] **Step 2: Verify in browser console**

Open `/kiosk` standalone, open DevTools → Console, click any Room Hue button.
Expected output in console: `Mock: Luces cambiadas a [FOCUS]` (or whichever preset was clicked) — confirming the handler fires and the postMessage is dispatched without errors.

- [ ] **Step 3: Commit**

```bash
git add src/pages/StudioKiosk.tsx
git commit -m "feat: broadcast ROOM_HUE postMessage on atmosphere change"
```

---

### Task 2: Lighting overlay in KioskPreview

**Files:**
- Modify: `src/pages/KioskPreview.tsx`

- [ ] **Step 1: Add activeHue state and message listener**

`KioskPreview.tsx` already imports `useRef`, `useState`, `useEffect` — do not add a duplicate import. Inside the component body, add the following after the existing `scale` state:

```tsx
type Hue = "FOCUS" | "1640 VIBE" | "CYBERPUNK" | "OFF" | null;
const [activeHue, setActiveHue] = useState<Hue>(null);

useEffect(() => {
  const handler = (e: MessageEvent) => {
    if (e.data?.type === "ROOM_HUE") {
      setActiveHue(e.data.hue as Hue);
    }
  };
  window.addEventListener("message", handler);
  return () => window.removeEventListener("message", handler);
}, []);
```

- [ ] **Step 2: Define gradient map**

Add this constant outside the component, below the existing `IMG_RATIO` constant:

```tsx
const HUE_STYLES: Record<string, React.CSSProperties> = {
  FOCUS: {
    background: `
      radial-gradient(ellipse at top, rgba(90,180,255,0.45) 0%, transparent 65%),
      radial-gradient(ellipse at left, rgba(90,180,255,0.3) 0%, transparent 55%),
      radial-gradient(ellipse at right, rgba(90,180,255,0.3) 0%, transparent 55%)
    `,
    mixBlendMode: "screen",
  },
  "1640 VIBE": {
    background: `
      radial-gradient(ellipse at left, rgba(247,167,70,0.55) 0%, transparent 60%),
      radial-gradient(ellipse at right, rgba(247,167,70,0.55) 0%, transparent 60%),
      radial-gradient(ellipse at top, rgba(247,167,70,0.2) 0%, transparent 50%)
    `,
    mixBlendMode: "screen",
  },
  CYBERPUNK: {
    background: `
      radial-gradient(ellipse at left, rgba(180,0,255,0.5) 0%, transparent 60%),
      radial-gradient(ellipse at right, rgba(255,0,102,0.5) 0%, transparent 60%),
      radial-gradient(ellipse at top, rgba(100,0,200,0.2) 0%, transparent 50%)
    `,
    mixBlendMode: "screen",
  },
  OFF: {
    background: "rgba(0,0,0,0.55)",
    mixBlendMode: "normal",
  },
};
```

- [ ] **Step 3: Add zIndex to the iframe wrapper div**

In the existing iframe wrapper `<div>` (the one with `overflow: "hidden"` and the absolute position), add `zIndex: 2` to its style so it renders above the lighting overlay:

```tsx
<div
  style={{
    position: "absolute",
    left: `${OVERLAY.left * 100}%`,
    top: `${OVERLAY.top * 100}%`,
    width: `${OVERLAY.width * 100}%`,
    height: `${OVERLAY.height * 100}%`,
    overflow: "hidden",
    zIndex: 2,   // <-- add this
  }}
>
```

- [ ] **Step 4: Render the lighting overlay div**

Inside the image container div, after the `<img>` tag and before the iframe wrapper div, insert:

```tsx
{/* Lighting overlay */}
{activeHue && (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      transition: "background 0.6s ease",
      zIndex: 1,
      ...HUE_STYLES[activeHue],
    }}
  />
)}
```

- [ ] **Step 5: Verify visually**

Navigate to `/kiosk-preview`. Tap each Room Hue button inside the kiosk. Expected results:
- **FOCUS** → cool blue light radiates from top and sides of the wall
- **1640 VIBE** → warm amber glow from left and right edges
- **CYBERPUNK** → purple on left edge, magenta on right edge
- **OFF** → wall visibly darkens
- **Crossfade** — switch directly between two active presets (e.g. FOCUS → CYBERPUNK) and confirm a smooth 0.6s color transition, not a fade-to-black.

- [ ] **Step 6: Commit**

```bash
git add src/pages/KioskPreview.tsx
git commit -m "feat: room hue lighting overlay with radial gradients and postMessage bridge"
```
