# Booking Engine + QR Ticket Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 5-step booking wizard at `/reservas/nueva` supporting pre-scheduled reservations and walk-in Sesión Libre sessions, generating QR tickets confirmed by staff on the kiosk.

**Architecture:** Pure mock layer (`bookingStore.ts`) backed by localStorage provides all state with interfaces matching future Supabase schema; 5 focused step components compose into a wizard orchestrator (`ReservasNueva.tsx`); `StudioKiosk.tsx` gains a 4-state machine (idle → scanning → confirming → active) that calls the store to activate and close sessions.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, `qrcode.react` (QR generation), `html-to-image` (ticket PNG export), `react-day-picker` v8 (calendar, already installed), `vitest` + `@testing-library/react` (tests for store logic only).

---

## File Structure

**New files:**

| File | Responsibility |
|------|----------------|
| `src/lib/bookingTypes.ts` | All TypeScript interfaces, type aliases, constants, pure helper functions |
| `src/lib/bookingStore.ts` | localStorage-backed CRUD: create/activate/close/cancel bookings, conflict check, hours tracking |
| `src/lib/bookingStore.test.ts` | Unit tests for store functions (no UI) |
| `src/components/booking/WizardProgress.tsx` | Numbered 1–5 progress bar connected by border-top lines |
| `src/components/booking/StepModo.tsx` | Step 1: two full-width buttons — RESERVAR HORARIO vs SESIÓN LIBRE |
| `src/components/booking/StepEspacioTiempo.tsx` | Step 2: bidirectional studio+date filter + hour slot picker |
| `src/components/booking/StepInvitados.tsx` | Step 3: spinner 0–6 + expandable guest name/phone fields |
| `src/components/booking/StepResumen.tsx` | Step 4: full summary, member selector, monthly hours bar, extra cost, CONFIRMAR |
| `src/components/booking/StepTicket.tsx` | Step 5: QR code + ticket data + download PNG button |
| `src/pages/ReservasNueva.tsx` | Wizard orchestrator: shared state, step routing, member selector header |

**Modified files:**

| File | Change |
|------|--------|
| `src/App.tsx` | Add `/reservas/nueva` route inside AppLayout |
| `src/pages/Reservas.tsx` | Add `+ NUEVA RESERVA` button in page header that navigates to `/reservas/nueva` |
| `src/pages/StudioKiosk.tsx` | Full 4-state machine: idle / scanning / confirming / active |

**Hourly rates reference (from existing `Reservas.tsx` `spaces` array):**
BEIGE 350, NEGRO 400, BLANCO 300, PODCAST 200, VERDE 350, ROJO 350 (MXN/hr)

---

## Chunk 1: Data Layer

### Task 1: Install dependencies

**Files:**
- Modify: `package.json` (via bun add)

- [ ] **Step 1: Install qrcode.react and html-to-image**

```bash
cd C:\Users\emiri\visual-harmony-manager
bun add qrcode.react html-to-image
```

Expected: both packages added to `dependencies` in `package.json`. `qrcode.react` v3+ ships its own types; no `@types/` needed.

- [ ] **Step 2: Verify build still compiles**

```bash
bun run build
```

Expected: build completes with no errors.

- [ ] **Step 3: Commit**

```bash
git add package.json bun.lock
git commit -m "chore: add qrcode.react and html-to-image"
```

---

### Task 2: bookingTypes.ts

**Files:**
- Create: `src/lib/bookingTypes.ts`

- [ ] **Step 1: Write the file**

```typescript
// src/lib/bookingTypes.ts

export type SessionMode   = "reserva" | "libre"
export type BookingStatus = "pendiente" | "confirmada" | "activa" | "completada" | "cancelada"
export type StudioId      = "BEIGE" | "NEGRO" | "BLANCO" | "PODCAST" | "VERDE" | "ROJO"

export const STUDIO_IDS: StudioId[] = ["BEIGE", "NEGRO", "BLANCO", "PODCAST", "VERDE", "ROJO"]

export const HOURLY_RATES: Record<StudioId, number> = {
  BEIGE:   350,
  NEGRO:   400,
  BLANCO:  300,
  PODCAST: 200,
  VERDE:   350,
  ROJO:    350,
}

export const MONTHLY_HOUR_LIMIT = 40
export const MAX_GUESTS = 6

export interface Guest {
  name: string
  phone?: string
}

export interface QRPayload {
  reservation_id: string
  action: "activate_session"
  member_id: string
  studio_id: StudioId
  mode: SessionMode
  expires_at: string
}

export interface Booking {
  id: string
  mode: SessionMode
  studioId: StudioId
  memberId: string
  memberName: string
  guests: Guest[]
  date: string          // "YYYY-MM-DD"
  startHour: number | null
  duration: number | null
  status: BookingStatus
  hourlyRate: number
  extraCost: number
  qrPayload: QRPayload
  createdAt: string
  activatedAt: string | null
  closedAt: string | null
}

// --- Pure helper functions ---

/** Generate a unique booking ID: "REV-XXXX" (4 random digits) */
export function generateBookingId(): string {
  const digits = Math.floor(1000 + Math.random() * 9000)
  return `REV-${digits}`
}

/**
 * Calculate QR expiry:
 * - reserva: date + startHour + 2 hours
 * - libre:   createdAt + 24 hours
 */
export function calculateExpiresAt(
  mode: SessionMode,
  date: string,
  startHour: number | null,
  createdAt: string
): string {
  if (mode === "reserva" && startHour !== null) {
    const base = new Date(`${date}T${String(startHour).padStart(2, "0")}:00:00`)
    base.setHours(base.getHours() + 2)
    return base.toISOString()
  }
  const base = new Date(createdAt)
  base.setHours(base.getHours() + 24)
  return base.toISOString()
}

/** Format date string "YYYY-MM-DD" → "15 MAR 2025" (Spanish uppercase month) */
export function formatDateES(dateStr: string): string {
  const MONTHS = ["ENE","FEB","MAR","ABR","MAY","JUN","JUL","AGO","SEP","OCT","NOV","DIC"]
  const [year, month, day] = dateStr.split("-").map(Number)
  return `${day} ${MONTHS[month - 1]} ${year}`
}

/** Format hour number → "14:00" */
export function formatHour(h: number): string {
  return `${String(h).padStart(2, "0")}:00`
}

/** Extract "YYYY-MM" from an ISO date string */
export function isoToYearMonth(iso: string): string {
  return iso.slice(0, 7)
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
bun run build
```

Expected: no type errors.

---

### Task 3: Write failing tests for bookingStore

**Files:**
- Create: `src/lib/bookingStore.test.ts`

- [ ] **Step 1: Write the test file**

```typescript
// src/lib/bookingStore.test.ts
import { describe, it, expect, beforeEach } from "vitest"
import {
  getBookings,
  checkConflict,
  createBooking,
  activateBooking,
  closeBooking,
  cancelBooking,
  getMemberMonthlyHours,
} from "./bookingStore"
import type { Booking } from "./bookingTypes"

function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "REV-0001",
    mode: "reserva",
    studioId: "BEIGE",
    memberId: "member-01",
    memberName: "Test Member",
    guests: [],
    date: "2026-03-15",
    startHour: 10,
    duration: 2,
    status: "confirmada",
    hourlyRate: 350,
    extraCost: 0,
    qrPayload: {
      reservation_id: "REV-0001",
      action: "activate_session",
      member_id: "member-01",
      studio_id: "BEIGE",
      mode: "reserva",
      expires_at: "2026-03-15T12:00:00.000Z",
    },
    createdAt: "2026-03-11T00:00:00.000Z",
    activatedAt: null,
    closedAt: null,
    ...overrides,
  }
}

beforeEach(() => {
  localStorage.removeItem("1640_bookings")
  localStorage.removeItem("1640_member_hours")
})

describe("checkConflict", () => {
  it("returns false when store is empty", () => {
    expect(checkConflict("BEIGE", "2026-03-15", 10, 2)).toBe(false)
  })

  it("returns true for exact overlap", () => {
    createBooking(makeBooking())
    expect(checkConflict("BEIGE", "2026-03-15", 10, 2)).toBe(true)
  })

  it("returns true when new booking starts during existing", () => {
    createBooking(makeBooking()) // 10:00–12:00
    expect(checkConflict("BEIGE", "2026-03-15", 11, 2)).toBe(true)
  })

  it("returns true when new booking contains existing entirely", () => {
    createBooking(makeBooking()) // 10:00–12:00
    expect(checkConflict("BEIGE", "2026-03-15", 9, 4)).toBe(true)
  })

  it("returns false for adjacent booking (no actual overlap)", () => {
    createBooking(makeBooking()) // 10:00–12:00
    expect(checkConflict("BEIGE", "2026-03-15", 12, 2)).toBe(false)
  })

  it("returns false for different studio", () => {
    createBooking(makeBooking())
    expect(checkConflict("NEGRO", "2026-03-15", 10, 2)).toBe(false)
  })

  it("returns false for different date", () => {
    createBooking(makeBooking())
    expect(checkConflict("BEIGE", "2026-03-16", 10, 2)).toBe(false)
  })

  it("ignores cancelled bookings in conflict check", () => {
    createBooking(makeBooking({ id: "REV-0002", status: "cancelada" }))
    expect(checkConflict("BEIGE", "2026-03-15", 10, 2)).toBe(false)
  })

  it("ignores completed bookings in conflict check", () => {
    createBooking(makeBooking({ id: "REV-0003", status: "completada" }))
    expect(checkConflict("BEIGE", "2026-03-15", 10, 2)).toBe(false)
  })
})

describe("createBooking", () => {
  it("saves booking and returns ok:true", () => {
    const result = createBooking(makeBooking())
    expect(result.ok).toBe(true)
    expect(getBookings()).toHaveLength(1)
  })

  it("persists to localStorage", () => {
    createBooking(makeBooking())
    const raw = localStorage.getItem("1640_bookings")
    expect(raw).not.toBeNull()
    const parsed = JSON.parse(raw!)
    expect(parsed).toHaveLength(1)
  })

  it("rejects when guests exceed 6", () => {
    const result = createBooking(
      makeBooking({ id: "REV-0002", guests: Array(7).fill({ name: "G" }) })
    )
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/6/)
    expect(getBookings()).toHaveLength(0)
  })
})

describe("activateBooking", () => {
  it("sets status to activa and sets activatedAt", () => {
    createBooking(makeBooking())
    activateBooking("REV-0001")
    const booking = getBookings().find((b) => b.id === "REV-0001")
    expect(booking?.status).toBe("activa")
    expect(booking?.activatedAt).not.toBeNull()
  })
})

describe("closeBooking", () => {
  it("sets status to completada and sets closedAt", () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString()
    createBooking(makeBooking({ status: "activa", activatedAt: twoHoursAgo }))
    closeBooking("REV-0001")
    const booking = getBookings().find((b) => b.id === "REV-0001")
    expect(booking?.status).toBe("completada")
    expect(booking?.closedAt).not.toBeNull()
  })

  it("calculates duration from activatedAt for libre mode", () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString()
    createBooking(
      makeBooking({
        id: "REV-0002",
        mode: "libre",
        startHour: null,
        duration: null,
        status: "activa",
        activatedAt: twoHoursAgo,
      })
    )
    closeBooking("REV-0002")
    const booking = getBookings().find((b) => b.id === "REV-0002")
    expect(booking?.duration).toBeGreaterThanOrEqual(1)
  })

  it("deducts hours from member monthly balance", () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString()
    createBooking(
      makeBooking({
        mode: "libre",
        startHour: null,
        duration: null,
        status: "activa",
        activatedAt: twoHoursAgo,
        memberId: "member-01",
        createdAt: "2026-03-11T00:00:00.000Z",
      })
    )
    closeBooking("REV-0001")
    expect(getMemberMonthlyHours("member-01", "2026-03")).toBeGreaterThanOrEqual(1)
  })

  it("preserves pre-set duration for reserva mode (does not recalculate)", () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString()
    createBooking(
      makeBooking({
        id: "REV-0005",
        mode: "reserva",
        startHour: 10,
        duration: 4,
        status: "activa",
        activatedAt: twoHoursAgo,
      })
    )
    closeBooking("REV-0005")
    const booking = getBookings().find((b) => b.id === "REV-0005")
    expect(booking?.duration).toBe(4)
  })
})

describe("cancelBooking", () => {
  it("sets status to cancelada", () => {
    createBooking(makeBooking())
    cancelBooking("REV-0001")
    const booking = getBookings().find((b) => b.id === "REV-0001")
    expect(booking?.status).toBe("cancelada")
  })
})

describe("getMemberMonthlyHours", () => {
  it("returns 0 when no hours logged", () => {
    expect(getMemberMonthlyHours("member-01", "2026-03")).toBe(0)
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail (bookingStore.ts does not exist yet)**

```bash
bun test src/lib/bookingStore.test.ts
```

Expected: FAIL — "Cannot find module './bookingStore'"

---

### Task 4: Implement bookingStore.ts

**Files:**
- Create: `src/lib/bookingStore.ts`

- [ ] **Step 1: Write the implementation**

```typescript
// src/lib/bookingStore.ts
import type { Booking, StudioId } from "./bookingTypes"
import { isoToYearMonth } from "./bookingTypes"

const BOOKINGS_KEY    = "1640_bookings"
const MEMBER_HRS_KEY  = "1640_member_hours"

// ── Internal helpers ────────────────────────────────────────────────────────

function loadBookings(): Booking[] {
  try {
    return JSON.parse(localStorage.getItem(BOOKINGS_KEY) ?? "[]")
  } catch {
    return []
  }
}

function saveBookings(bookings: Booking[]): void {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings))
}

function loadMemberHours(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(MEMBER_HRS_KEY) ?? "{}")
  } catch {
    return {}
  }
}

function saveMemberHours(store: Record<string, number>): void {
  localStorage.setItem(MEMBER_HRS_KEY, JSON.stringify(store))
}

function deductMemberHours(memberId: string, yearMonth: string, hours: number): void {
  const store = loadMemberHours()
  const key = `${memberId}:${yearMonth}`
  store[key] = (store[key] ?? 0) + hours
  saveMemberHours(store)
}

// ── Public API ───────────────────────────────────────────────────────────────

export function getBookings(): Booking[] {
  return loadBookings()
}

export function getBookingsForDate(date: string): Booking[] {
  return loadBookings().filter((b) => b.date === date)
}

export function getBookingsForStudio(studioId: StudioId): Booking[] {
  return loadBookings().filter((b) => b.studioId === studioId)
}

export function getBookingsForDateAndStudio(date: string, studioId: StudioId): Booking[] {
  return loadBookings().filter((b) => b.date === date && b.studioId === studioId)
}

/**
 * Returns true if [startHour, startHour+duration) overlaps with any active booking
 * for the same studio+date. Ignores cancelled and completed bookings.
 */
export function checkConflict(
  studioId: StudioId,
  date: string,
  startHour: number,
  duration: number
): boolean {
  const bookings = loadBookings().filter(
    (b) =>
      b.studioId === studioId &&
      b.date === date &&
      b.startHour !== null &&
      b.duration !== null &&
      b.status !== "cancelada" &&
      b.status !== "completada"
  )
  const newStart = startHour
  const newEnd   = startHour + duration
  return bookings.some((b) => {
    const existStart = b.startHour!
    const existEnd   = existStart + b.duration!
    return newStart < existEnd && newEnd > existStart
  })
}

export function getMemberMonthlyHours(memberId: string, yearMonth: string): number {
  const store = loadMemberHours()
  return store[`${memberId}:${yearMonth}`] ?? 0
}

export function createBooking(booking: Booking): { ok: boolean; error?: string } {
  if (booking.guests.length > 6) {
    return { ok: false, error: "Máximo 6 invitados permitidos" }
  }
  const bookings = loadBookings()
  bookings.push(booking)
  saveBookings(bookings)
  return { ok: true }
}

export function activateBooking(id: string): void {
  const bookings = loadBookings()
  const idx = bookings.findIndex((b) => b.id === id)
  if (idx === -1) return
  bookings[idx] = {
    ...bookings[idx],
    status: "activa",
    activatedAt: new Date().toISOString(),
  }
  saveBookings(bookings)
}

export function closeBooking(id: string): void {
  const bookings = loadBookings()
  const idx = bookings.findIndex((b) => b.id === id)
  if (idx === -1) return
  const booking = bookings[idx]
  const closedAt = new Date().toISOString()

  let duration = booking.duration
  if (booking.mode === "libre" && booking.activatedAt) {
    const ms = new Date(closedAt).getTime() - new Date(booking.activatedAt).getTime()
    duration = Math.max(1, Math.round(ms / 3_600_000))
  }

  bookings[idx] = { ...booking, status: "completada", closedAt, duration }
  saveBookings(bookings)

  // Deduct from member monthly balance
  const yearMonth = isoToYearMonth(booking.createdAt)
  deductMemberHours(booking.memberId, yearMonth, duration ?? 0)
}

export function cancelBooking(id: string): void {
  const bookings = loadBookings()
  const idx = bookings.findIndex((b) => b.id === id)
  if (idx === -1) return
  bookings[idx] = { ...bookings[idx], status: "cancelada" }
  saveBookings(bookings)
}
```

- [ ] **Step 2: Run all tests and verify they pass**

```bash
bun test src/lib/bookingStore.test.ts
```

Expected: All tests PASS. Verify the output shows all describe blocks passing.

- [ ] **Step 3: Verify build**

```bash
bun run build
```

Expected: no type errors.

- [ ] **Step 4: Commit**

```bash
git add src/lib/bookingTypes.ts src/lib/bookingStore.ts src/lib/bookingStore.test.ts
git commit -m "feat: booking data layer — types, store, tests"
```

---

## Chunk 2: Wizard Steps 1–3

### Task 5: WizardProgress

**Files:**
- Create: `src/components/booking/WizardProgress.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/booking/WizardProgress.tsx
interface WizardProgressProps {
  currentStep: number  // 1–5
}

const STEP_LABELS = ["MODO", "ESPACIO", "INVITADOS", "RESUMEN", "TICKET"]

export default function WizardProgress({ currentStep }: WizardProgressProps) {
  return (
    <div className="flex items-center w-full mb-10">
      {STEP_LABELS.map((label, i) => {
        const step = i + 1
        const isActive    = step === currentStep
        const isCompleted = step < currentStep
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            {/* Step circle + label */}
            <div className="flex flex-col items-center gap-1">
              <div
                style={{
                  width: 28,
                  height: 28,
                  border: `1px solid ${isActive || isCompleted ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontFamily: "monospace",
                  color: isActive || isCompleted ? "#f7a746" : "rgba(255,255,255,0.4)",
                  backgroundColor: isActive ? "rgba(247,167,70,0.1)" : "transparent",
                }}
              >
                {step}
              </div>
              <span
                style={{
                  fontSize: 9,
                  letterSpacing: "0.15em",
                  color: isActive ? "#f7a746" : "rgba(255,255,255,0.3)",
                  fontFamily: "monospace",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </span>
            </div>
            {/* Connecting line (not after last step) */}
            {step < 5 && (
              <div
                style={{
                  flex: 1,
                  height: 1,
                  marginBottom: 18,
                  backgroundColor: isCompleted ? "#f7a746" : "rgba(255,255,255,0.15)",
                  marginLeft: 6,
                  marginRight: 6,
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
```

---

### Task 6: StepModo

**Files:**
- Create: `src/components/booking/StepModo.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/booking/StepModo.tsx
import type { SessionMode } from "@/lib/bookingTypes"

interface StepModoProps {
  onSelect: (mode: SessionMode) => void
}

export default function StepModo({ onSelect }: StepModoProps) {
  return (
    <div className="flex flex-col gap-4 w-full max-w-xl mx-auto">
      <h2
        style={{
          fontSize: 11,
          letterSpacing: "0.2em",
          color: "rgba(248,252,253,0.5)",
          fontFamily: "monospace",
          marginBottom: 24,
          textTransform: "uppercase",
        }}
      >
        SELECCIONA EL TIPO DE SESIÓN
      </h2>

      {/* RESERVAR HORARIO */}
      <button
        onClick={() => onSelect("reserva")}
        style={{
          width: "100%",
          padding: "32px 24px",
          border: "1px solid rgba(248,252,253,0.2)",
          background: "transparent",
          color: "#f8fcfd",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          textAlign: "left",
          transition: "border-color 0.15s, background 0.15s",
        }}
        onMouseEnter={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "#f7a746"
          ;(e.currentTarget as HTMLButtonElement).style.background = "rgba(247,167,70,0.04)"
        }}
        onMouseLeave={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(248,252,253,0.2)"
          ;(e.currentTarget as HTMLButtonElement).style.background = "transparent"
        }}
      >
        <span style={{ fontSize: 18, fontFamily: "monospace", fontWeight: "bold", letterSpacing: "0.1em" }}>
          RESERVAR HORARIO
        </span>
        <span style={{ fontSize: 12, color: "rgba(248,252,253,0.4)", fontFamily: "monospace" }}>
          Agenda un estudio en fecha y hora específica
        </span>
      </button>

      {/* SESIÓN LIBRE */}
      <button
        onClick={() => onSelect("libre")}
        style={{
          width: "100%",
          padding: "32px 24px",
          border: "1px solid rgba(248,252,253,0.2)",
          background: "transparent",
          color: "#f8fcfd",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          textAlign: "left",
          transition: "border-color 0.15s, background 0.15s",
        }}
        onMouseEnter={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "#f7a746"
          ;(e.currentTarget as HTMLButtonElement).style.background = "rgba(247,167,70,0.04)"
        }}
        onMouseLeave={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(248,252,253,0.2)"
          ;(e.currentTarget as HTMLButtonElement).style.background = "transparent"
        }}
      >
        <span style={{ fontSize: 18, fontFamily: "monospace", fontWeight: "bold", letterSpacing: "0.1em" }}>
          SESIÓN LIBRE
        </span>
        <span style={{ fontSize: 12, color: "rgba(248,252,253,0.4)", fontFamily: "monospace" }}>
          Sin horario fijo — el contador inicia al activar el kiosk. Se descuenta al cerrar.
        </span>
      </button>
    </div>
  )
}
```

---

### Task 7: StepEspacioTiempo

**Files:**
- Create: `src/components/booking/StepEspacioTiempo.tsx`

This is the most complex step. It has three modes internally:
1. **Libre mode**: Only shows studio selector (no date/time needed)
2. **Reserva — Por Día**: Calendar → date → 6 studio availability cards → slot picker
3. **Reserva — Por Estudio**: Studio selector → calendar with green/red days → slot picker

The slot picker shows hour blocks 08–20 (start hour), unavailable blocks highlighted, user picks start then uses +/- for duration.

- [ ] **Step 1: Write the component**

```tsx
// src/components/booking/StepEspacioTiempo.tsx
import { useState } from "react"
import { Lock } from "lucide-react"
import { DayPicker } from "react-day-picker"
import "react-day-picker/dist/style.css"
import type { SessionMode, StudioId } from "@/lib/bookingTypes"
import { STUDIO_IDS } from "@/lib/bookingTypes"
import { getBookingsForDateAndStudio, getBookingsForStudio } from "@/lib/bookingStore"

interface StepEspacioTiempoProps {
  mode: SessionMode
  studioId: StudioId | null
  date: string
  startHour: number | null
  duration: number | null
  isMember?: boolean            // false = lock ROJO (default: true for admin wizard)
  onStudioSelect: (id: StudioId) => void
  onDateSelect: (date: string) => void
  onSlotSelect: (startHour: number, duration: number) => void
  onNext: () => void
  onBack: () => void
}

type FilterMode = "dia" | "estudio"

const STUDIO_COLORS: Record<StudioId, string> = {
  BEIGE:   "#D4C5A9",
  NEGRO:   "#666",
  BLANCO:  "#ccc",
  PODCAST: "#888",
  VERDE:   "#22c55e",
  ROJO:    "#ef4444",
}

const START_HOURS = Array.from({ length: 13 }, (_, i) => i + 8) // 8..20

function formatHourBlock(h: number) {
  return `${String(h).padStart(2, "0")}:00`
}

function isoToDateStr(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export default function StepEspacioTiempo({
  mode,
  studioId,
  date,
  startHour,
  duration,
  isMember = true,
  onStudioSelect,
  onDateSelect,
  onSlotSelect,
  onNext,
  onBack,
}: StepEspacioTiempoProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>("dia")

  // ── Libre mode ──────────────────────────────────────────────────────────
  if (mode === "libre") {
    return (
      <div className="flex flex-col gap-6">
        <Label>SELECCIONA EL ESTUDIO</Label>
        <StudioGrid
          selected={studioId}
          onSelect={onStudioSelect}
          isMember={isMember}
        />
        <NavButtons
          canContinue={!!studioId}
          onNext={onNext}
          onBack={onBack}
        />
      </div>
    )
  }

  // ── Reserva mode ────────────────────────────────────────────────────────

  // When a date+studio are both chosen, show slot picker
  if (date && studioId) {
    const takenSlots = getBookingsForDateAndStudio(date, studioId)
      .filter((b) => b.startHour !== null && b.duration !== null && b.status !== "cancelada" && b.status !== "completada")
      .flatMap((b) => {
        const slots: number[] = []
        for (let h = b.startHour!; h < b.startHour! + b.duration!; h++) slots.push(h)
        return slots
      })

    const canContinue = startHour !== null && duration !== null && duration > 0

    return (
      <div className="flex flex-col gap-6">
        <div style={{ fontSize: 11, color: "rgba(248,252,253,0.5)", fontFamily: "monospace", letterSpacing: "0.15em" }}>
          {studioId} / {date} — SELECCIONA HORARIO
        </div>

        {/* Hour grid */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {START_HOURS.map((h) => {
            const isTaken   = takenSlots.includes(h)
            const isSelected = startHour !== null && duration !== null &&
              h >= startHour && h < startHour + duration
            return (
              <button
                key={h}
                disabled={isTaken}
                onClick={() => {
                  if (startHour === null) {
                    onSlotSelect(h, 1)
                  } else if (h > startHour) {
                    onSlotSelect(startHour, h - startHour)
                  } else {
                    onSlotSelect(h, 1)
                  }
                }}
                style={{
                  width: 64,
                  height: 40,
                  border: `1px solid ${isTaken ? "rgba(255,68,68,0.4)" : isSelected ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
                  background: isTaken ? "rgba(255,68,68,0.08)" : isSelected ? "rgba(247,167,70,0.12)" : "transparent",
                  color: isTaken ? "rgba(255,68,68,0.5)" : isSelected ? "#f7a746" : "rgba(248,252,253,0.7)",
                  fontSize: 11,
                  fontFamily: "monospace",
                  cursor: isTaken ? "not-allowed" : "pointer",
                }}
              >
                {formatHourBlock(h)}
              </button>
            )
          })}
        </div>

        {/* Duration controls */}
        {startHour !== null && (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(248,252,253,0.5)" }}>DURACIÓN</span>
            <button
              onClick={() => duration && duration > 1 && onSlotSelect(startHour, duration - 1)}
              style={spinnerBtnStyle}
            >−</button>
            <span style={{ fontSize: 16, fontFamily: "monospace", color: "#f7a746", width: 32, textAlign: "center" }}>
              {duration ?? 1}h
            </span>
            <button
              onClick={() => {
                const d = (duration ?? 1) + 1
                if (startHour + d <= 21) onSlotSelect(startHour, d)
              }}
              style={spinnerBtnStyle}
            >+</button>
            {startHour !== null && duration !== null && (
              <span style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(248,252,253,0.5)" }}>
                {formatHourBlock(startHour)} — {formatHourBlock(startHour + duration)}
              </span>
            )}
          </div>
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
          <NavButton onClick={() => { onDateSelect(""); onStudioSelect(null as unknown as StudioId) }} label="← CAMBIAR" />
          <NavButton onClick={onNext} label="CONTINUAR →" disabled={!canContinue} primary />
        </div>
      </div>
    )
  }

  // ── Filter toggle ────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      {/* Toggle */}
      <div style={{ display: "flex", gap: 0, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        {(["dia", "estudio"] as FilterMode[]).map((fm) => (
          <button
            key={fm}
            onClick={() => setFilterMode(fm)}
            style={{
              padding: "10px 24px",
              fontSize: 11,
              fontFamily: "monospace",
              letterSpacing: "0.15em",
              border: "none",
              borderBottom: filterMode === fm ? "2px solid #f7a746" : "2px solid transparent",
              background: "transparent",
              color: filterMode === fm ? "#f7a746" : "rgba(248,252,253,0.4)",
              cursor: "pointer",
            }}
          >
            {fm === "dia" ? "POR DÍA" : "POR ESTUDIO"}
          </button>
        ))}
      </div>

      {filterMode === "dia" ? (
        <PorDiaView
          date={date}
          studioId={studioId}
          isMember={isMember}
          onDateSelect={onDateSelect}
          onStudioSelect={onStudioSelect}
          onBack={onBack}
        />
      ) : (
        <PorEstudioView
          date={date}
          studioId={studioId}
          onDateSelect={onDateSelect}
          onStudioSelect={onStudioSelect}
          onBack={onBack}
        />
      )}
    </div>
  )
}

// ── Sub-components ───────────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ fontSize: 11, letterSpacing: "0.2em", color: "rgba(248,252,253,0.5)", fontFamily: "monospace" }}>
      {children}
    </span>
  )
}

function StudioGrid({
  selected,
  onSelect,
  isMember = true,
}: {
  selected: StudioId | null
  onSelect: (id: StudioId) => void
  isMember?: boolean
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
      {STUDIO_IDS.map((id) => {
        const isLocked = id === "ROJO" && !isMember
        return (
          <button
            key={id}
            onClick={() => !isLocked && onSelect(id)}
            disabled={isLocked}
            style={{
              padding: "20px 12px",
              border: `1px solid ${isLocked ? "rgba(255,255,255,0.08)" : selected === id ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
              background: selected === id ? "rgba(247,167,70,0.08)" : "transparent",
              color: isLocked ? "rgba(248,252,253,0.25)" : selected === id ? "#f7a746" : "#f8fcfd",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: isLocked ? "not-allowed" : "pointer",
              fontSize: 13,
              fontFamily: "monospace",
              letterSpacing: "0.1em",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: STUDIO_COLORS[id],
                  border: id === "NEGRO" ? "1px solid rgba(255,255,255,0.4)" : "none",
                  flexShrink: 0,
                }}
              />
              {id}
            </div>
            {isLocked && <Lock size={12} style={{ color: "rgba(248,252,253,0.3)" }} />}
          </button>
        )
      })}
    </div>
  )
}

function PorDiaView({
  date,
  studioId,
  isMember = true,
  onDateSelect,
  onStudioSelect,
  onBack,
}: {
  date: string
  studioId: StudioId | null
  isMember?: boolean
  onDateSelect: (d: string) => void
  onStudioSelect: (s: StudioId) => void
  onBack: () => void
}) {
  const selectedDate = date ? new Date(date + "T12:00:00") : undefined

  if (!date) {
    return (
      <div className="flex flex-col gap-4">
        <Label>SELECCIONA UNA FECHA</Label>
        <div style={{ color: "#f8fcfd" }}>
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={(d) => d && onDateSelect(isoToDateStr(d))}
            fromDate={new Date()}
            styles={{
              caption: { color: "#f8fcfd", fontFamily: "monospace", fontSize: 12 },
              day: { color: "#f8fcfd", fontFamily: "monospace" },
              head_cell: { color: "rgba(248,252,253,0.4)", fontFamily: "monospace", fontSize: 10 },
            }}
            modifiersStyles={{
              selected: { background: "#f7a746", color: "#000b13", borderRadius: 0 },
              today: { border: "1px solid rgba(247,167,70,0.5)", borderRadius: 0 },
            }}
          />
        </div>
        <NavButton onClick={onBack} label="← ATRÁS" />
      </div>
    )
  }

  // Date selected — show studio cards with availability bars
  return (
    <div className="flex flex-col gap-4">
      <Label>DISPONIBILIDAD — {date}</Label>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {STUDIO_IDS.map((id) => {
          const isLocked = id === "ROJO" && !isMember
          const bookings = getBookingsForDateAndStudio(date, id)
            .filter((b) => b.startHour !== null && b.duration !== null && b.status !== "cancelada" && b.status !== "completada")
          return (
            <button
              key={id}
              onClick={() => !isLocked && onStudioSelect(id)}
              disabled={isLocked}
              style={{
                padding: "12px 16px",
                border: `1px solid ${studioId === id ? "#f7a746" : "rgba(255,255,255,0.15)"}`,
                background: studioId === id ? "rgba(247,167,70,0.05)" : "transparent",
                color: "#f8fcfd",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                textAlign: "left",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: STUDIO_COLORS[id] }} />
                <span style={{ fontSize: 12, fontFamily: "monospace", letterSpacing: "0.1em" }}>{id}</span>
              </div>
              {/* Availability bar 08–21 */}
              <div style={{ display: "flex", gap: 2, height: 12 }}>
                {START_HOURS.map((h) => {
                  const taken = bookings.some(
                    (b) => h >= b.startHour! && h < b.startHour! + b.duration!
                  )
                  return (
                    <div
                      key={h}
                      style={{
                        flex: 1,
                        background: taken ? "rgba(255,68,68,0.5)" : "rgba(34,197,94,0.35)",
                        border: "none",
                      }}
                    />
                  )
                })}
              </div>
            </button>
          )
        })}
      </div>
      <NavButton onClick={() => onDateSelect("")} label="← CAMBIAR FECHA" />
    </div>
  )
}

function PorEstudioView({
  date,
  studioId,
  onDateSelect,
  onStudioSelect,
  onBack,
}: {
  date: string
  studioId: StudioId | null
  onDateSelect: (d: string) => void
  onStudioSelect: (s: StudioId) => void
  onBack: () => void
}) {
  if (!studioId) {
    return (
      <div className="flex flex-col gap-4">
        <Label>SELECCIONA EL ESTUDIO</Label>
        <StudioGrid selected={null} onSelect={onStudioSelect} />
        <NavButton onClick={onBack} label="← ATRÁS" />
      </div>
    )
  }

  // Studio selected — show calendar with day modifiers
  const today = new Date()
  const studioBookings = getBookingsForStudio(studioId)

  // Build set of dates that have ANY active booking
  const busyDates = new Set(
    studioBookings
      .filter((b) => b.status !== "cancelada" && b.status !== "completada")
      .map((b) => b.date)
  )

  const selectedDate = date ? new Date(date + "T12:00:00") : undefined

  return (
    <div className="flex flex-col gap-4">
      <Label>ESTUDIO {studioId} — SELECCIONA FECHA</Label>
      <div style={{ color: "#f8fcfd" }}>
        <DayPicker
          mode="single"
          selected={selectedDate}
          onSelect={(d) => d && onDateSelect(isoToDateStr(d))}
          fromDate={today}
          modifiers={{
            busy: (d) => busyDates.has(isoToDateStr(d)),
          }}
          styles={{
            caption: { color: "#f8fcfd", fontFamily: "monospace", fontSize: 12 },
            day: { color: "#f8fcfd", fontFamily: "monospace" },
            head_cell: { color: "rgba(248,252,253,0.4)", fontFamily: "monospace", fontSize: 10 },
          }}
          modifiersStyles={{
            selected: { background: "#f7a746", color: "#000b13", borderRadius: 0 },
            today: { border: "1px solid rgba(247,167,70,0.5)", borderRadius: 0 },
            busy: { border: "1px solid rgba(255,68,68,0.6)", color: "rgba(255,100,100,0.9)", borderRadius: 0 },
          }}
        />
      </div>
      <NavButton onClick={() => onStudioSelect(null as unknown as StudioId)} label="← CAMBIAR ESTUDIO" />
    </div>
  )
}

function NavButtons({
  canContinue,
  onNext,
  onBack,
}: {
  canContinue: boolean
  onNext: () => void
  onBack: () => void
}) {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <NavButton onClick={onBack} label="← ATRÁS" />
      <NavButton onClick={onNext} label="CONTINUAR →" disabled={!canContinue} primary />
    </div>
  )
}

function NavButton({
  onClick,
  label,
  disabled = false,
  primary = false,
}: {
  onClick: () => void
  label: string
  disabled?: boolean
  primary?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "12px 24px",
        border: `1px solid ${disabled ? "rgba(255,255,255,0.1)" : primary ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
        background: "transparent",
        color: disabled ? "rgba(248,252,253,0.2)" : primary ? "#f7a746" : "#f8fcfd",
        fontSize: 11,
        fontFamily: "monospace",
        letterSpacing: "0.15em",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {label}
    </button>
  )
}

const spinnerBtnStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  border: "1px solid rgba(255,255,255,0.2)",
  background: "transparent",
  color: "#f8fcfd",
  fontSize: 16,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  // Note: display:flex + align/justify are required so +/− glyphs center in the box
}
```

- [ ] **Step 2: Verify build**

```bash
bun run build
```

Expected: no type errors. (DayPicker styles may produce a minor CSS warning — acceptable.)

---

### Task 8: StepInvitados

**Files:**
- Create: `src/components/booking/StepInvitados.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/booking/StepInvitados.tsx
import { useState } from "react"
import type { Guest } from "@/lib/bookingTypes"
import { MAX_GUESTS } from "@/lib/bookingTypes"

interface StepInvitadosProps {
  guests: Guest[]
  onChange: (guests: Guest[]) => void
  onNext: () => void
  onBack: () => void
}

export default function StepInvitados({ guests, onChange, onNext, onBack }: StepInvitadosProps) {
  const count = guests.length

  const setCount = (n: number) => {
    if (n < 0 || n > MAX_GUESTS) return
    if (n < count) {
      onChange(guests.slice(0, n))
    } else {
      onChange([...guests, ...Array.from({ length: n - count }, () => ({ name: "", phone: "" }))])
    }
  }

  const updateGuest = (idx: number, field: keyof Guest, value: string) => {
    const updated = guests.map((g, i) => (i === idx ? { ...g, [field]: value } : g))
    onChange(updated)
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ fontSize: 11, color: "rgba(248,252,253,0.5)", fontFamily: "monospace", letterSpacing: "0.2em" }}>
        INVITADOS — MÁXIMO {MAX_GUESTS}
      </div>

      {/* Spinner */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button
          onClick={() => setCount(count - 1)}
          disabled={count === 0}
          style={spinnerStyle(count === 0)}
        >
          −
        </button>
        <span style={{ fontSize: 32, fontFamily: "monospace", color: "#f7a746", width: 40, textAlign: "center" }}>
          {count}
        </span>
        <button
          onClick={() => setCount(count + 1)}
          disabled={count === MAX_GUESTS}
          style={spinnerStyle(count === MAX_GUESTS)}
        >
          +
        </button>
        <span style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(248,252,253,0.4)" }}>
          {count === 0 ? "Sin invitados" : count === MAX_GUESTS ? "Límite alcanzado" : ""}
        </span>
      </div>

      {/* Guest fields */}
      {count > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {guests.map((g, i) => (
            <div
              key={i}
              style={{
                padding: "16px",
                border: "1px solid rgba(255,255,255,0.1)",
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 1 200px" }}>
                <label style={labelStyle}>NOMBRE {i + 1}</label>
                <input
                  value={g.name}
                  onChange={(e) => updateGuest(i, "name", e.target.value)}
                  placeholder="Nombre del invitado"
                  style={inputStyle}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 1 160px" }}>
                <label style={labelStyle}>TELÉFONO</label>
                <input
                  value={g.phone ?? ""}
                  onChange={(e) => updateGuest(i, "phone", e.target.value)}
                  placeholder="+52 55..."
                  style={inputStyle}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Nav */}
      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        <NavBtn onClick={onBack}>← ATRÁS</NavBtn>
        <NavBtn onClick={onNext} primary>CONTINUAR →</NavBtn>
      </div>
    </div>
  )
}

function spinnerStyle(disabled: boolean): React.CSSProperties {
  return {
    width: 44,
    height: 44,
    border: `1px solid ${disabled ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.25)"}`,
    background: "transparent",
    color: disabled ? "rgba(248,252,253,0.2)" : "#f8fcfd",
    fontSize: 20,
    cursor: disabled ? "not-allowed" : "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }
}

const labelStyle: React.CSSProperties = {
  fontSize: 10,
  fontFamily: "monospace",
  letterSpacing: "0.15em",
  color: "rgba(248,252,253,0.4)",
}

const inputStyle: React.CSSProperties = {
  background: "rgba(248,252,253,0.04)",
  border: "1px solid rgba(248,252,253,0.15)",
  color: "#f8fcfd",
  padding: "8px 12px",
  fontSize: 13,
  fontFamily: "monospace",
  outline: "none",
  width: "100%",
}

function NavBtn({
  onClick,
  children,
  primary = false,
}: {
  onClick: () => void
  children: React.ReactNode
  primary?: boolean
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "12px 24px",
        border: `1px solid ${primary ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
        background: "transparent",
        color: primary ? "#f7a746" : "#f8fcfd",
        fontSize: 11,
        fontFamily: "monospace",
        letterSpacing: "0.15em",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
bun run build
```

Expected: no errors.

- [ ] **Step 3: Commit Chunk 2**

```bash
git add src/components/booking/
git commit -m "feat: wizard steps 1-3 — WizardProgress, StepModo, StepEspacioTiempo, StepInvitados"
```

---

## Chunk 3: Steps 4–5 + Orchestrator + Routing

### Task 9: StepResumen

**Files:**
- Create: `src/components/booking/StepResumen.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/booking/StepResumen.tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Booking, Guest } from "@/lib/bookingTypes"
import { MONTHLY_HOUR_LIMIT } from "@/lib/bookingTypes"
import { getMemberMonthlyHours } from "@/lib/bookingStore"
import { formatDateES, formatHour } from "@/lib/bookingTypes"
import { mockMembers } from "@/pages/Miembros"
import type { Member } from "@/pages/Miembros"

interface StepResumenProps {
  booking: Omit<Booking, "id" | "qrPayload" | "createdAt" | "activatedAt" | "closedAt">
  selectedMemberId: string
  onMemberChange: (memberId: string, memberName: string) => void
  onConfirm: () => void
  onBack: () => void
}

export default function StepResumen({
  booking,
  selectedMemberId,
  onMemberChange,
  onConfirm,
  onBack,
}: StepResumenProps) {
  const yearMonth = new Date().toISOString().slice(0, 7)
  const hoursUsed = getMemberMonthlyHours(selectedMemberId, yearMonth)

  const sessionHours = booking.duration ?? 0
  const hoursAfter   = hoursUsed + sessionHours
  const extraHours   = Math.max(0, hoursAfter - MONTHLY_HOUR_LIMIT)
  const extraCost    = extraHours * booking.hourlyRate

  // Bar reflects post-session state so the member can see impact before confirming
  const hoursPercent = Math.min((hoursAfter / MONTHLY_HOUR_LIMIT) * 100, 100)
  const barColor =
    hoursAfter > MONTHLY_HOUR_LIMIT ? "#ff4444" :
    hoursAfter > 35                 ? "#f7a746" :
    "#22c55e"

  const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      padding: "10px 0",
      borderBottom: "1px solid rgba(255,255,255,0.07)",
      fontFamily: "monospace",
    }}>
      <span style={{ fontSize: 11, color: "rgba(248,252,253,0.4)", letterSpacing: "0.15em" }}>{label}</span>
      <span style={{ fontSize: 13, color: "#f8fcfd" }}>{value}</span>
    </div>
  )

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ fontSize: 11, color: "rgba(248,252,253,0.5)", fontFamily: "monospace", letterSpacing: "0.2em" }}>
        RESUMEN DE RESERVA
      </div>

      {/* Member selector */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <label style={{ fontSize: 10, fontFamily: "monospace", letterSpacing: "0.15em", color: "rgba(248,252,253,0.4)" }}>
          MIEMBRO
        </label>
        <Select
          value={selectedMemberId}
          onValueChange={(id) => {
            const m = mockMembers.find((m: Member) => m.id === id)
            if (m) onMemberChange(m.id, m.name)
          }}
        >
          <SelectTrigger style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#f8fcfd", fontFamily: "monospace", fontSize: 13 }}>
            <SelectValue placeholder="Selecciona un miembro" />
          </SelectTrigger>
          <SelectContent style={{ background: "#000b13", border: "1px solid rgba(255,255,255,0.15)" }}>
            {mockMembers.map((m: Member) => (
              <SelectItem key={m.id} value={m.id} style={{ color: "#f8fcfd", fontFamily: "monospace", fontSize: 12 }}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Booking details */}
      <div>
        <Row label="MODO" value={booking.mode === "reserva" ? "RESERVA PRE-AGENDADA" : "SESIÓN LIBRE"} />
        <Row label="ESTUDIO" value={booking.studioId} />
        {booking.mode === "reserva" && (
          <>
            <Row label="FECHA" value={formatDateES(booking.date)} />
            <Row label="HORA" value={
              booking.startHour !== null && booking.duration !== null
                ? `${formatHour(booking.startHour)} — ${formatHour(booking.startHour + booking.duration)}`
                : "—"
            } />
            <Row label="DURACIÓN" value={`${booking.duration ?? 0} HRS`} />
          </>
        )}
        <Row label="INVITADOS" value={booking.guests.length} />
      </div>

      {/* Monthly hours bar */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "monospace", fontSize: 11 }}>
          <span style={{ color: "rgba(248,252,253,0.4)", letterSpacing: "0.15em" }}>HORAS MENSUALES</span>
          <span style={{ color: barColor }}>{hoursAfter} / {MONTHLY_HOUR_LIMIT} HRS</span>
        </div>
        <div style={{ height: 6, background: "rgba(255,255,255,0.1)", position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${hoursPercent}%`, background: barColor, transition: "width 0.3s" }} />
        </div>
      </div>

      {/* Extra cost warning */}
      {extraCost > 0 && (
        <div style={{
          padding: "16px",
          border: "1px solid rgba(247,167,70,0.4)",
          background: "rgba(247,167,70,0.06)",
          fontFamily: "monospace",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 11, color: "#f7a746", letterSpacing: "0.15em" }}>COSTO ADICIONAL</span>
            <span style={{ fontSize: 11, color: "rgba(248,252,253,0.5)" }}>
              {extraHours}h excedente × ${booking.hourlyRate}/hr
            </span>
          </div>
          <span style={{ fontSize: 20, color: "#f7a746", fontWeight: "bold" }}>
            ${extraCost.toLocaleString("es-MX")}
          </span>
        </div>
      )}

      {/* Nav */}
      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        <NavBtn onClick={onBack}>← ATRÁS</NavBtn>
        <NavBtn onClick={onConfirm} primary disabled={!selectedMemberId}>
          CONFIRMAR RESERVA
        </NavBtn>
      </div>
    </div>
  )
}

function NavBtn({ onClick, children, primary = false, disabled = false }: { onClick: () => void; children: React.ReactNode; primary?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "12px 24px",
        border: `1px solid ${disabled ? "rgba(255,255,255,0.1)" : primary ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
        background: "transparent",
        color: disabled ? "rgba(248,252,253,0.2)" : primary ? "#f7a746" : "#f8fcfd",
        fontSize: 11,
        fontFamily: "monospace",
        letterSpacing: "0.15em",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  )
}
```

---

### Task 10: StepTicket

**Files:**
- Create: `src/components/booking/StepTicket.tsx`

- [ ] **Step 1: Write the component**

```tsx
// src/components/booking/StepTicket.tsx
import { useRef } from "react"
import { QRCodeSVG } from "qrcode.react"
import { toPng } from "html-to-image"
import { useNavigate } from "react-router-dom"
import type { Booking } from "@/lib/bookingTypes"
import { formatDateES, formatHour } from "@/lib/bookingTypes"

interface StepTicketProps {
  booking: Booking
}

export default function StepTicket({ booking }: StepTicketProps) {
  const ticketRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const qrValue = JSON.stringify(booking.qrPayload)

  const handleDownload = async () => {
    if (!ticketRef.current) return
    try {
      const dataUrl = await toPng(ticketRef.current, { backgroundColor: "#000b13" })
      const link = document.createElement("a")
      link.download = `ticket-${booking.id}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error("Error al generar ticket:", err)
    }
  }

  const timeRange =
    booking.startHour !== null && booking.duration !== null
      ? `${formatHour(booking.startHour)} — ${formatHour(booking.startHour + booking.duration)}`
      : "AL ACTIVAR"

  const divider = "─────────────────────────"

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      {/* Ticket card (used for download) */}
      <div
        ref={ticketRef}
        style={{
          background: "#000b13",
          padding: 32,
          display: "flex",
          gap: 48,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {/* Left: ticket data */}
        <div style={{ fontFamily: "monospace", color: "#f8fcfd", fontSize: 13, lineHeight: 1.8, minWidth: 260 }}>
          <div style={{ color: "rgba(248,252,253,0.4)", fontSize: 11 }}>{divider}</div>
          <div style={{ fontSize: 16, fontWeight: "bold", letterSpacing: "0.2em", marginTop: 4 }}>
            1640 ESTUDIO
          </div>
          <div style={{ fontSize: 12, letterSpacing: "0.15em", color: "#f7a746" }}>
            TICKET DE RESERVA
          </div>
          <div style={{ color: "rgba(248,252,253,0.4)", fontSize: 11, marginTop: 4 }}>{divider}</div>

          <DataRow label="REF"      value={booking.id} />
          <DataRow label="MIEMBRO"  value={booking.memberName} />
          <DataRow label="ESTUDIO"  value={booking.studioId} />
          {booking.mode === "reserva" && (
            <>
              <DataRow label="FECHA"    value={formatDateES(booking.date)} />
              <DataRow label="HORA"     value={timeRange} />
              <DataRow label="DURACIÓN" value={`${booking.duration ?? "—"} HRS`} />
            </>
          )}
          <DataRow label="INVITADOS" value={String(booking.guests.length)} />
          <DataRow
            label="COSTO EXTRA"
            value={booking.extraCost > 0 ? `$${booking.extraCost.toLocaleString("es-MX")}` : "$0"}
            highlight={booking.extraCost > 0}
          />

          <div style={{ color: "rgba(248,252,253,0.4)", fontSize: 11, marginTop: 4 }}>{divider}</div>
          <div style={{ fontSize: 11, letterSpacing: "0.1em", color: "rgba(248,252,253,0.6)", marginTop: 4 }}>
            MODO: {booking.mode === "reserva" ? "RESERVA PRE-AGENDADA" : "SESIÓN LIBRE"}
          </div>
        </div>

        {/* Right: QR code */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ background: "#fff", padding: 16 }}>
            <QRCodeSVG
              value={qrValue}
              size={200}
              bgColor="#ffffff"
              fgColor="#000000"
              level="M"
            />
          </div>
          <span style={{
            fontSize: 10,
            fontFamily: "monospace",
            color: "rgba(248,252,253,0.5)",
            letterSpacing: "0.12em",
            textAlign: "center",
          }}>
            ESCANEAR EN KIOSK PARA ACTIVAR
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <ActionBtn onClick={handleDownload}>DESCARGAR TICKET</ActionBtn>
        <ActionBtn onClick={() => navigate("/reservas")} primary>VOLVER AL CALENDARIO</ActionBtn>
      </div>
    </div>
  )
}

function DataRow({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <span style={{ color: "rgba(248,252,253,0.4)", minWidth: 100 }}>{label.padEnd(12)}</span>
      <span style={{ color: highlight ? "#f7a746" : "#f8fcfd" }}>{value}</span>
    </div>
  )
}

function ActionBtn({
  onClick,
  children,
  primary = false,
}: {
  onClick: () => void
  children: React.ReactNode
  primary?: boolean
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "14px 28px",
        border: `1px solid ${primary ? "#f7a746" : "rgba(255,255,255,0.25)"}`,
        background: "transparent",
        color: primary ? "#f7a746" : "#f8fcfd",
        fontSize: 11,
        fontFamily: "monospace",
        letterSpacing: "0.15em",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  )
}
```

---

### Task 11: ReservasNueva orchestrator

**Files:**
- Create: `src/pages/ReservasNueva.tsx`

- [ ] **Step 1: Write the orchestrator**

```tsx
// src/pages/ReservasNueva.tsx
import { useState } from "react"
import { toast } from "sonner"
import type { Booking, Guest, SessionMode, StudioId } from "@/lib/bookingTypes"
import {
  generateBookingId,
  calculateExpiresAt,
  HOURLY_RATES,
  MONTHLY_HOUR_LIMIT,
} from "@/lib/bookingTypes"
import {
  checkConflict,
  createBooking,
  getMemberMonthlyHours,
} from "@/lib/bookingStore"
import { mockMembers } from "@/pages/Miembros"
import WizardProgress from "@/components/booking/WizardProgress"
import StepModo from "@/components/booking/StepModo"
import StepEspacioTiempo from "@/components/booking/StepEspacioTiempo"
import StepInvitados from "@/components/booking/StepInvitados"
import StepResumen from "@/components/booking/StepResumen"
import StepTicket from "@/components/booking/StepTicket"

const DEFAULT_MEMBER = mockMembers[0]

export default function ReservasNueva() {
  const [step, setStep] = useState(1)

  // Booking state
  const [mode, setMode]             = useState<SessionMode>("reserva")
  const [studioId, setStudioId]     = useState<StudioId | null>(null)
  const [date, setDate]             = useState<string>("")
  const [startHour, setStartHour]   = useState<number | null>(null)
  const [duration, setDuration]     = useState<number | null>(null)
  const [guests, setGuests]         = useState<Guest[]>([])
  const [memberId, setMemberId]     = useState(DEFAULT_MEMBER.id)
  const [memberName, setMemberName] = useState(DEFAULT_MEMBER.name)
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)

  // ── Step transitions ─────────────────────────────────────────────────────

  const handleModoSelect = (m: SessionMode) => {
    setMode(m)
    setStep(2)
  }

  const handleConfirm = () => {
    if (!studioId) return

    // 1. Conflict check (only for reserva)
    if (mode === "reserva" && startHour !== null && duration !== null) {
      if (checkConflict(studioId, date, startHour, duration)) {
        toast.error("Conflicto de horario — ese espacio ya está reservado en ese bloque.")
        return
      }
    }

    // 2. Calculate extra cost
    const yearMonth = new Date().toISOString().slice(0, 7)
    const hoursUsed = getMemberMonthlyHours(memberId, yearMonth)
    const sessionHours = duration ?? 0
    const hoursAfter   = hoursUsed + sessionHours
    const extraHours   = Math.max(0, hoursAfter - MONTHLY_HOUR_LIMIT)
    const hourlyRate   = HOURLY_RATES[studioId]
    const extraCost    = extraHours * hourlyRate

    // 3. Build booking
    const id        = generateBookingId()
    const createdAt = new Date().toISOString()
    const bookingDate = mode === "libre" ? new Date().toISOString().slice(0, 10) : date

    const booking: Booking = {
      id,
      mode,
      studioId,
      memberId,
      memberName,
      guests,
      date: bookingDate,
      startHour: mode === "libre" ? null : startHour,
      duration: mode === "libre" ? null : duration,
      status: "confirmada",
      hourlyRate,
      extraCost,
      createdAt,
      activatedAt: null,
      closedAt: null,
      qrPayload: {
        reservation_id: id,
        action: "activate_session",
        member_id: memberId,
        studio_id: studioId,
        mode,
        expires_at: calculateExpiresAt(mode, bookingDate, startHour, createdAt),
      },
    }

    // 4. Save
    const result = createBooking(booking)
    if (!result.ok) {
      toast.error(result.error ?? "Error al crear la reserva.")
      return
    }

    setConfirmedBooking(booking)
    setStep(5)
  }

  // ── Layout ───────────────────────────────────────────────────────────────

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#000b13",
        color: "#f8fcfd",
        padding: "48px 32px",
        fontFamily: "monospace",
      }}
    >
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.3em", color: "rgba(248,252,253,0.4)", marginBottom: 8 }}>
            1640 ESTUDIO
          </div>
          <h1 style={{ fontSize: 22, fontWeight: "bold", letterSpacing: "0.15em" }}>
            NUEVA RESERVA
          </h1>
        </div>

        <WizardProgress currentStep={step} />

        {/* Steps */}
        {step === 1 && <StepModo onSelect={handleModoSelect} />}

        {step === 2 && (
          <StepEspacioTiempo
            mode={mode}
            studioId={studioId}
            date={date}
            startHour={startHour}
            duration={duration}
            isMember={true}   // admin wizard always books for a member → ROJO unlocked
            onStudioSelect={setStudioId}
            onDateSelect={setDate}
            onSlotSelect={(sh, dur) => { setStartHour(sh); setDuration(dur) }}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}

        {step === 3 && (
          <StepInvitados
            guests={guests}
            onChange={setGuests}
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
          />
        )}

        {step === 4 && studioId && (
          <StepResumen
            booking={{
              mode,
              studioId,
              memberId,
              memberName,
              guests,
              date,
              startHour,
              duration,
              status: "confirmada",
              hourlyRate: HOURLY_RATES[studioId],
              extraCost: 0,
            }}
            selectedMemberId={memberId}
            onMemberChange={(id, name) => { setMemberId(id); setMemberName(name) }}
            onConfirm={handleConfirm}
            onBack={() => setStep(3)}
          />
        )}

        {step === 5 && confirmedBooking && (
          <StepTicket booking={confirmedBooking} />
        )}
      </div>
    </div>
  )
}
```

---

### Task 12: Add route and entry point

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/pages/Reservas.tsx`

- [ ] **Step 1: Add route in App.tsx**

In `src/App.tsx`, add the import and route. Find the existing `import Reservas` line and add after it:

```tsx
import ReservasNueva from "./pages/ReservasNueva";
```

Inside the `<Route element={<AppLayout />}>` block, after the `/reservas` route, add:

```tsx
<Route path="/reservas/nueva" element={<ReservasNueva />} />
```

- [ ] **Step 2: Add NUEVA RESERVA button to Reservas.tsx**

In `src/pages/Reservas.tsx`, add `useNavigate` import at the top (it already imports from react-router-dom via the existing imports — check and add if missing):

Find the page's top-level return. Locate the first `<div>` or header section of the page and add a `+ NUEVA RESERVA` button that calls `navigate("/reservas/nueva")`. The button should use the same amber accent style. Example pattern — find where the page heading is rendered and add:

```tsx
import { useNavigate } from "react-router-dom";
// inside component:
const navigate = useNavigate();
// in JSX near the page header:
<button
  onClick={() => navigate("/reservas/nueva")}
  className="flex items-center gap-2 px-4 py-2 text-[11px] font-mono tracking-widest border border-[#f7a746]/60 text-[#f7a746] hover:bg-[#f7a746]/5 transition-colors"
>
  <Plus size={12} />
  NUEVA RESERVA
</button>
```

(The `Plus` icon is already imported in Reservas.tsx.)

- [ ] **Step 3: Verify build**

```bash
bun run build
```

Expected: no type errors. Check for TypeScript complaints from the `Omit<Booking, ...>` type in StepResumen.

- [ ] **Step 4: Commit**

```bash
git add src/components/booking/ src/pages/ReservasNueva.tsx src/App.tsx src/pages/Reservas.tsx
git commit -m "feat: booking wizard steps 4-5, ReservasNueva orchestrator, routing"
```

---

## Chunk 4: Kiosk QR Scan Integration

### Task 13: StudioKiosk — 4-state machine

**Files:**
- Modify: `src/pages/StudioKiosk.tsx` (full rewrite of component logic, preserve all existing UI tokens)

The kiosk gains 4 states:
- **`idle`**: Studio available — shows "ESCANEAR QR" button
- **`scanning`**: Input for reservation_id + "BUSCAR" button
- **`confirming`**: Shows booking details + "CONFIRMAR ACCESO" button
- **`active`**: Live session — artist name + timer (countup for libre, countdown for reserva) + "CERRAR SESIÓN"

The footer (Door Status | Room Hue) stays unchanged across all states.

- [ ] **Step 1: Full rewrite of StudioKiosk.tsx**

```tsx
// src/pages/StudioKiosk.tsx
import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import type { Booking } from "@/lib/bookingTypes"
import { getBookings, activateBooking, closeBooking } from "@/lib/bookingStore"

type KioskState = "idle" | "scanning" | "confirming" | "active"

export default function StudioKiosk() {
  const [kioskState, setKioskState] = useState<KioskState>("idle")
  const [scanInput, setScanInput]   = useState("")
  const [scanError, setScanError]   = useState("")
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  // Door & atmosphere (unchanged)
  const [activeDoorStatus,  setActiveDoorStatus]  = useState<"OPEN" | "COLLAB" | "DND">("COLLAB")
  const [activeAtmosphere,  setActiveAtmosphere]   = useState<"FOCUS" | "1640 VIBE" | "CYBERPUNK" | "OFF">("1640 VIBE")

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ── Timer logic ────────────────────────────────────────────────────────
  const clearTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = null
  }

  const startTimer = (booking: Booking) => {
    clearTimer()
    if (booking.mode === "libre") {
      setElapsedSeconds(0)
      timerRef.current = setInterval(() => setElapsedSeconds((s) => s + 1), 1000)
    } else {
      // Countdown: (startHour + duration) - now
      const end = new Date(`${booking.date}T${String((booking.startHour ?? 0) + (booking.duration ?? 0)).padStart(2, "0")}:00:00`)
      const remaining = Math.max(0, Math.floor((end.getTime() - Date.now()) / 1000))
      setRemainingSeconds(remaining)
      timerRef.current = setInterval(() => setRemainingSeconds((s) => Math.max(0, s - 1)), 1000)
    }
  }

  useEffect(() => () => clearTimer(), [])

  // ── Handlers ───────────────────────────────────────────────────────────

  const handleScan = () => {
    setScanError("")
    const id = scanInput.trim().toUpperCase()
    const booking = getBookings().find((b) => b.id === id)
    if (!booking) {
      setScanError("RESERVA NO ENCONTRADA")
      return
    }
    if (booking.status !== "confirmada") {
      setScanError(`ESTADO INVÁLIDO: ${booking.status.toUpperCase()}`)
      return
    }
    const now = new Date()
    if (new Date(booking.qrPayload.expires_at) < now) {
      setScanError("QR EXPIRADO")
      return
    }
    setActiveBooking(booking)
    setKioskState("confirming")
  }

  const handleConfirmarAcceso = () => {
    if (!activeBooking) return
    activateBooking(activeBooking.id)
    // Re-fetch to get activatedAt
    const updated = getBookings().find((b) => b.id === activeBooking.id)!
    setActiveBooking(updated)
    setKioskState("active")
    startTimer(updated)
  }

  const handleCerrarSesion = () => {
    if (!activeBooking) return
    closeBooking(activeBooking.id)
    clearTimer()
    setActiveBooking(null)
    setScanInput("")
    setScanError("")
    setKioskState("idle")
  }

  const handleDoorStatus = (status: "OPEN" | "COLLAB" | "DND") => {
    setActiveDoorStatus(status)
    console.log(`Mock: Puerta cambiada a [${status}]`)
  }

  const handleAtmosphere = (preset: "FOCUS" | "1640 VIBE" | "CYBERPUNK" | "OFF") => {
    setActiveAtmosphere(preset)
    window.parent.postMessage({ type: "ROOM_HUE", hue: preset }, "*")
    console.log(`Mock: Luces cambiadas a [${preset}]`)
  }

  // ── Formatters ─────────────────────────────────────────────────────────

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  }

  // ── Main area content ──────────────────────────────────────────────────

  const renderMain = () => {
    if (kioskState === "idle") {
      return (
        <div className="flex flex-col items-center justify-center gap-8">
          <div className="text-[clamp(2rem,5vw,4rem)] font-mono font-bold tracking-widest text-[#f8fcfd]/30">
            STUDIO DISPONIBLE
          </div>
          <button
            onClick={() => setKioskState("scanning")}
            className="px-12 py-6 border border-[#f7a746]/70 text-[#f7a746] font-mono text-[16px] tracking-[0.2em] hover:bg-[#f7a746]/5 transition-colors"
          >
            ESCANEAR QR
          </button>
        </div>
      )
    }

    if (kioskState === "scanning") {
      return (
        <div className="flex flex-col items-center justify-center gap-6 w-full max-w-sm">
          <div className="text-[12px] font-mono tracking-[0.2em] text-[#f8fcfd]/50">
            INGRESA O ESCANEA ID DE RESERVA
          </div>
          <input
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && handleScan()}
            placeholder="REV-XXXX"
            autoFocus
            className="w-full bg-transparent border border-[#f8fcfd]/20 text-[#f8fcfd] font-mono text-[20px] tracking-[0.15em] px-6 py-4 text-center outline-none focus:border-[#f7a746]/60"
          />
          {scanError && (
            <div className="text-[#ff4444] font-mono text-[11px] tracking-[0.15em]">{scanError}</div>
          )}
          <div className="flex gap-4">
            <button
              onClick={() => { setKioskState("idle"); setScanInput(""); setScanError("") }}
              className="px-8 py-4 border border-[#f8fcfd]/20 text-[#f8fcfd]/60 font-mono text-[11px] tracking-[0.15em] hover:border-[#f8fcfd]/40 transition-colors"
            >
              CANCELAR
            </button>
            <button
              onClick={handleScan}
              className="px-8 py-4 border border-[#f7a746]/70 text-[#f7a746] font-mono text-[11px] tracking-[0.15em] hover:bg-[#f7a746]/5 transition-colors"
            >
              BUSCAR
            </button>
          </div>
        </div>
      )
    }

    if (kioskState === "confirming" && activeBooking) {
      const b = activeBooking
      return (
        <div className="flex flex-col items-center justify-center gap-6 w-full max-w-md">
          <div className="text-[11px] font-mono tracking-[0.2em] text-[#f8fcfd]/50">VERIFICANDO ACCESO</div>
          <div className="w-full border border-[#f8fcfd]/15 p-6 flex flex-col gap-3">
            <BookingRow label="REF"      value={b.id} />
            <BookingRow label="MIEMBRO"  value={b.memberName} />
            <BookingRow label="ESTUDIO"  value={b.studioId} />
            <BookingRow label="MODO"     value={b.mode === "reserva" ? "RESERVA" : "SESIÓN LIBRE"} />
            {b.mode === "reserva" && b.startHour !== null && b.duration !== null && (
              <BookingRow label="HORA" value={`${String(b.startHour).padStart(2,"0")}:00 — ${String(b.startHour + b.duration).padStart(2,"0")}:00`} />
            )}
            <BookingRow label="INVITADOS" value={String(b.guests.length)} />
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => { setKioskState("idle"); setActiveBooking(null); setScanInput("") }}
              className="px-8 py-4 border border-[#f8fcfd]/20 text-[#f8fcfd]/60 font-mono text-[11px] tracking-[0.15em] hover:border-[#f8fcfd]/40"
            >
              CANCELAR
            </button>
            <button
              onClick={handleConfirmarAcceso}
              className="px-8 py-4 border border-[#22c55e]/70 text-[#22c55e] font-mono text-[14px] tracking-[0.15em] hover:bg-[#22c55e]/5 transition-colors"
            >
              CONFIRMAR ACCESO
            </button>
          </div>
        </div>
      )
    }

    if (kioskState === "active" && activeBooking) {
      const isLibre = activeBooking.mode === "libre"
      const displaySeconds = isLibre ? elapsedSeconds : remainingSeconds
      return (
        <div className="flex flex-col items-center justify-center gap-6">
          <div className="flex items-center gap-4">
            <span className="text-[14px] font-sans font-bold tracking-[0.2em] uppercase text-[#DDDDDD]/70">
              {activeBooking.studioId} // SESIÓN EN CURSO
            </span>
            <motion.div
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-2.5 h-2.5 rounded-full bg-[#f7a746]"
            />
          </div>
          <div className="text-[20px] font-sans font-bold tracking-[0.1em] uppercase">
            {activeBooking.memberName}
          </div>
          <div className="text-[clamp(6rem,12vw,16rem)] font-mono font-bold leading-none tracking-tighter tabular-nums">
            {formatTime(displaySeconds)}
          </div>
          {isLibre && (
            <div className="text-[11px] font-mono tracking-[0.2em] text-[#f8fcfd]/40">TIEMPO TRANSCURRIDO</div>
          )}
          <button
            onClick={handleCerrarSesion}
            className="mt-4 px-12 py-5 border border-[#ff4444]/60 text-[#ff4444] font-mono text-[13px] tracking-[0.15em] hover:bg-[#ff4444]/5 transition-colors"
          >
            CERRAR SESIÓN
          </button>
        </div>
      )
    }

    return null
  }

  // ── Full render ────────────────────────────────────────────────────────

  const headerLabel =
    kioskState === "idle"      ? "STUDIO A // EN ESPERA" :
    kioskState === "scanning"  ? "ESCANEAR QR" :
    kioskState === "confirming"? "VERIFICANDO ACCESO" :
    `${activeBooking?.studioId ?? "STUDIO A"} // SESIÓN EN CURSO`

  return (
    <div className="h-screen w-screen flex flex-col bg-[#000b13] text-white overflow-hidden selection:bg-[#1036e7] selection:text-white">
      {/* Header */}
      <header className="flex justify-between items-center px-12 py-8 border-b border-[#DDDDDD]/20 shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-[14px] font-sans font-bold tracking-[0.2em] uppercase text-[#DDDDDD]/70">
            {headerLabel}
          </span>
          {kioskState === "active" && (
            <motion.div
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-2.5 h-2.5 rounded-full bg-[#f7a746]"
            />
          )}
        </div>
        <div className="text-[20px] font-sans font-bold tracking-[0.1em] uppercase">
          {kioskState === "active" && activeBooking ? activeBooking.memberName : "1640 ESTUDIO"}
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center relative">
        {renderMain()}
        {/* Optical crosshair */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-5">
          <div className="w-[1px] h-32 bg-white absolute" />
          <div className="h-[1px] w-32 bg-white absolute" />
        </div>
      </main>

      {/* Footer: unchanged Door Status | Room Hue */}
      <footer className="h-[35vh] flex shrink-0 border-t border-[#DDDDDD]/20">
        {/* Door Status */}
        <div className="flex-1 flex flex-col border-r border-[#DDDDDD]/20 p-8 pt-6">
          <h2 className="text-[12px] font-sans tracking-[0.2em] text-[#DDDDDD]/50 mb-6 uppercase">DOOR STATUS</h2>
          <div className="flex-1 flex flex-col gap-4 justify-center">
            {(["OPEN", "COLLAB", "DND"] as const).map((status) => (
              <button
                key={status}
                onClick={() => handleDoorStatus(status)}
                className={`w-full h-16 border flex items-center justify-center text-[18px] font-sans font-bold tracking-[0.15em] transition-colors ${
                  activeDoorStatus === status
                    ? status === "OPEN"  ? "border-green-500 text-green-500 bg-green-500/5"
                    : status === "DND"   ? "border-red-500 text-red-500 bg-red-500/5"
                    :                      "border-[#f7a746] text-[#f7a746] bg-[#f7a746]/5"
                    : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
                }`}
              >
                {status === "DND" ? "DO NOT ENTER" : status}
              </button>
            ))}
          </div>
        </div>

        {/* Room Hue */}
        <div className="flex-1 flex flex-col p-8 pt-6">
          <h2 className="text-[12px] font-sans tracking-[0.2em] text-[#DDDDDD]/50 mb-6 uppercase">ROOM HUE</h2>
          <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-4">
            {(["FOCUS", "1640 VIBE", "CYBERPUNK", "OFF"] as const).map((preset) => (
              <button
                key={preset}
                onClick={() => handleAtmosphere(preset)}
                className={`border flex items-center justify-center text-[16px] font-sans font-bold tracking-[0.1em] transition-colors ${
                  activeAtmosphere === preset
                    ? "border-[#1036e7] text-[#1036e7] bg-[#1036e7]/5"
                    : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}

// ── Utility sub-component ──────────────────────────────────────────────────
function BookingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between font-mono text-[12px]">
      <span className="text-[#f8fcfd]/40 tracking-[0.12em]">{label}</span>
      <span className="text-[#f8fcfd]">{value}</span>
    </div>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
bun run build
```

Expected: no type errors.

- [ ] **Step 3: Run all tests**

```bash
bun test
```

Expected: All tests pass.

- [ ] **Step 4: Start dev server and verify manually**

```bash
bun run dev
```

Manual checks:
1. Navigate to `/reservas` — confirm `+ NUEVA RESERVA` button appears in the header
2. Click it → `/reservas/nueva` opens with the 5-step wizard and WizardProgress bar
3. Step 1: both buttons appear, clicking one advances to step 2
4. Step 2 (reserva mode): `POR DÍA` / `POR ESTUDIO` toggle works; calendar renders; selecting date shows studio availability bars
5. Step 2 (libre mode): Only studio selector shown
6. Step 3: Spinner at 0; `+` increments to 6 and disables; guest fields expand
7. Step 4: Member dropdown populated from mockMembers; hours bar visible; `CONFIRMAR RESERVA` works
8. Step 5: QR code renders; `DESCARGAR TICKET` downloads PNG; `VOLVER AL CALENDARIO` navigates to `/reservas`
9. Navigate to `/kiosk` — verify idle state shows "STUDIO DISPONIBLE" + "ESCANEAR QR" button
10. Click "ESCANEAR QR" → input appears; type the REV-XXXX from a booking created in step 4 → booking details appear → `CONFIRMAR ACCESO` activates session → timer starts → `CERRAR SESIÓN` ends it

- [ ] **Step 5: Commit final chunk**

```bash
git add src/pages/StudioKiosk.tsx
git commit -m "feat: kiosk QR scan state machine — idle/scanning/confirming/active"
```

---

## Post-Implementation Checklist

After all chunks are complete:

- [ ] All unit tests pass: `bun test`
- [ ] Build succeeds: `bun run build`
- [ ] `/reservas/nueva` wizard completes end-to-end creating a booking in localStorage
- [ ] `/kiosk` can scan that booking's REV-XXXX and activate a session
- [ ] QR ticket PNG downloads correctly
- [ ] Libre session timer counts up; on CERRAR SESIÓN hours are deducted from member balance
- [ ] No double-booking possible (conflict check toast appears on duplicate)
