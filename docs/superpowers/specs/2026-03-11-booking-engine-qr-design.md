# Booking Engine + QR Ticket — Design Spec
**Date:** 2026-03-11
**Status:** Approved

---

## Goal

Replace the existing Reservas.tsx Gantt-only view with a full booking engine: a dedicated wizard at `/reservas/nueva` that supports pre-scheduled reservations and walk-in free sessions, generates a real QR ticket, and integrates with the Studio Kiosk for staff-confirmed access activation.

---

## Decisions Locked In

| Decision | Choice |
|---|---|
| Backend | Mock with TypeScript interfaces matching future Supabase SQL schema (1-function swap later) |
| QR activation | Staff confirms manually on Kiosk — `CONFIRMAR ACCESO` button |
| Hours overage | Extra hours = extra cost calculated at booking time, shown on ticket |
| Session modes | `reserva` (pre-scheduled) + `libre` (walk-in, timer counts up, deducts on close) |
| Wizard placement | New route `/reservas/nueva` — existing admin calendar untouched |

---

## Data Model

### TypeScript (mock layer)

```typescript
type SessionMode   = "reserva" | "libre"
type BookingStatus = "pendiente" | "confirmada" | "activa" | "completada" | "cancelada"
type StudioId      = "BEIGE" | "NEGRO" | "BLANCO" | "PODCAST" | "VERDE" | "ROJO"

interface Guest {
  name: string
  phone?: string
}

interface QRPayload {
  reservation_id: string        // "REV-8492"
  action: "activate_session"
  member_id: string
  studio_id: StudioId
  mode: SessionMode
  expires_at: string            // ISO — valid until date+startHour+2h (reserva) or createdAt+24h (libre)
}

interface Booking {
  id: string                    // "REV-XXXX" generated client-side
  mode: SessionMode
  studioId: StudioId
  memberId: string
  memberName: string
  guests: Guest[]               // max 6, hard-capped in UI
  date: string                  // "YYYY-MM-DD"
  startHour: number | null      // null in libre mode (set on kiosk activation)
  duration: number | null       // null in libre mode (set on session close)
  status: BookingStatus
  hourlyRate: number            // snapshot of studio rate at booking time
  extraCost: number             // hours over monthly limit × hourlyRate
  qrPayload: QRPayload
  createdAt: string
  activatedAt: string | null
  closedAt: string | null
}
```

### SQL (Supabase-ready — apply when connecting real DB)

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE bookings (
  id            TEXT PRIMARY KEY,
  mode          TEXT NOT NULL CHECK (mode IN ('reserva', 'libre')),
  studio_id     TEXT NOT NULL,
  member_id     TEXT NOT NULL REFERENCES members(id),
  date          DATE NOT NULL,
  start_hour    INTEGER CHECK (start_hour BETWEEN 8 AND 21),
  duration      INTEGER CHECK (duration > 0),
  status        TEXT NOT NULL DEFAULT 'pendiente'
                CHECK (status IN ('pendiente','confirmada','activa','completada','cancelada')),
  hourly_rate   NUMERIC(10,2) NOT NULL,
  extra_cost    NUMERIC(10,2) NOT NULL DEFAULT 0,
  guests        JSONB NOT NULL DEFAULT '[]',
  qr_payload    JSONB NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now(),
  activated_at  TIMESTAMPTZ,
  closed_at     TIMESTAMPTZ,

  -- Hard constraint: prevents double-booking same studio same day same time block
  CONSTRAINT no_overlap EXCLUDE USING gist (
    studio_id WITH =,
    date WITH =,
    int4range(start_hour, start_hour + duration) WITH &&
  ) WHERE (status NOT IN ('cancelada'))
);

CREATE INDEX idx_bookings_date_studio ON bookings(date, studio_id);
CREATE INDEX idx_bookings_member      ON bookings(member_id);
```

### Mock Store (`src/lib/bookingStore.ts`)

Single source of truth for mock state. Exposes:
- `getBookings(): Booking[]`
- `getBookingsForDate(date: string): Booking[]`
- `getBookingsForStudio(studioId: StudioId): Booking[]`
- `checkConflict(studioId, date, startHour, duration): boolean`
- `getMemberMonthlyHours(memberId: string, month: string): number`
- `createBooking(booking: Booking): { ok: boolean; error?: string }`
- `activateBooking(id: string): void`
- `closeBooking(id: string): void` — sets duration from activatedAt→now, deducts hours
- `cancelBooking(id: string): void`

State persists in `localStorage` under key `1640_bookings`.

Member monthly hour balances persist in `localStorage` under key `1640_member_hours` as:
```typescript
// key: "memberId:YYYY-MM", value: hours used (number)
interface MemberHoursStore {
  [key: string]: number   // e.g. { "member-01:2025-03": 28 }
}
```
`closeBooking()` calls an internal `deductMemberHours(memberId, month, hours)` that increments this store.

---

## File Structure

```
src/
  lib/
    bookingStore.ts         NEW — mock store, all booking state logic
    bookingTypes.ts         NEW — all TypeScript types and constants
  pages/
    Reservas.tsx            EXISTING — keep as-is (admin Gantt calendar)
    ReservasNueva.tsx       NEW — 5-step wizard
  components/
    booking/
      StepModo.tsx          NEW — step 1: reserva vs libre
      StepEspacioTiempo.tsx NEW — step 2: bidirectional filter + slot picker
      StepInvitados.tsx     NEW — step 3: guest input (0–6 hard cap)
      StepResumen.tsx       NEW — step 4: summary + hours bar + cost
      StepTicket.tsx        NEW — step 5: ticket + live QR code
      WizardProgress.tsx    NEW — top progress bar (1–5 indicator)
```

---

## Wizard Flow — `/reservas/nueva`

### Step 1 — MODO
Two full-width buttons:
- `RESERVAR HORARIO` → sets `mode = "reserva"`, continues to step 2
- `SESIÓN LIBRE` → sets `mode = "libre"`, skips time selection in step 2

### Step 2 — ESPACIO + TIEMPO

**Mode: reserva**
- Toggle: `POR DÍA` / `POR ESTUDIO`
- **Por día:** mini calendar → select date → show 6 studios with horizontal availability bars. ROJO shows a lock icon for non-member users.
- **Por estudio:** studio selector first → calendar days marked green (available) / red (conflict)
- Slot picker: hour blocks 08:00–21:00, tap to select start + duration

**Mode: libre**
- Only studio selector shown (no date/time — starts on activation)
- ROJO lock rule still applies

### Step 3 — INVITADOS
- `−` / `+` spinner, range 0–6
- `+` button disabled at 6 (hard cap)
- If count > 0: expandable list of name + phone fields per guest

### Step 4 — RESUMEN + VALIDACIÓN
- Full snapshot: member, studio, date, time, duration, guests
- Monthly hours bar: `[████████░░░░] 28/40 hrs` (color turns amber > 35, red > 40)
- If session exceeds remaining hours: extra cost block appears in amber
- `CONFIRMAR RESERVA` triggers:
  1. `checkConflict()` — if conflict found, show error toast, stay on step 4
  2. `getMemberMonthlyHours()` — calculate extraCost
  3. Generate `id = "REV-" + random 4-digit`, generate `qrPayload`
  4. `createBooking()` — saves to store with `status = "confirmada"` (not "pendiente" — admin-initiated bookings are auto-confirmed)
  5. Advance to step 5

### Step 5 — TICKET + QR
Full black screen, two-column layout:

**Left column — ticket data (monospace)**
```
─────────────────────────
  1640 ESTUDIO
  TICKET DE RESERVA
─────────────────────────
  REF         REV-8492
  MIEMBRO     RELS B
  ESTUDIO     ROJO
  FECHA       15 MAR 2025
  HORA        14:00 — 18:00
  DURACIÓN    4 HRS
  INVITADOS   2
  COSTO EXTRA $0
─────────────────────────
  MODO: RESERVA PRE-AGENDADA
```

**Right column — QR**
- `<QRCodeSVG>` from `qrcode.react`
- White background, 200×200px minimum
- Encodes: `JSON.stringify(qrPayload)`
- Label below: `ESCANEAR EN KIOSK PARA ACTIVAR`

**Buttons:**
- `DESCARGAR TICKET` — renders ticket div to PNG via `html-to-image`
- `VOLVER AL CALENDARIO` → `/reservas`

---

## Business Rules

| Rule | Enforcement |
|---|---|
| ROJO = miembros only | Step 2 hides ROJO or shows locked state for non-members |
| Max 6 invitados | `+` button disabled at 6; `createBooking()` rejects if `guests.length > 6` |
| No double-booking | `checkConflict()` checks store before `createBooking()` |
| 40h monthly limit | `getMemberMonthlyHours()` calculates; overage → `extraCost = overage × hourlyRate` |
| QR expires 2h post-booking-date | `expires_at` field in payload; kiosk checks on scan |
| Libre session deduction | `closeBooking()` calculates `duration = (closedAt - activatedAt) / 3600`, deducts from member balance |

---

## Kiosk Integration (StudioKiosk.tsx)

Add a new "SCAN QR" state to the kiosk. When active:
1. Kiosk shows a manual input field for `reservation_id` (simulates QR scan result)
2. Looks up booking in `bookingStore`
3. Validates: status = `confirmada`, not expired
4. Shows booking details: member name, studio, mode, guests
5. Staff presses `CONFIRMAR ACCESO` → `activateBooking(id)` → status = `activa`
6. If `mode = "libre"`: kiosk timer switches to count-up mode, displaying elapsed time
7. `CERRAR SESIÓN` button → `closeBooking(id)` → duration calculated, hours deducted

---

## Visual Identity

- Background: `#000b13`
- Text: `#f8fcfd`
- Accent/primary: `#f7a746` (amber — brand color)
- Error: `#ff4444`
- Font headings: BB Torso (mapped to `font-display` in project)
- Font data/mono: Apercu Mono (mapped to `font-mono`)
- No rounded cards — use 1px border dividers
- Progress bar: 5 numbered steps connected by `border-t` lines
