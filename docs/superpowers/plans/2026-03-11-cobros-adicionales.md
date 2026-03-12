# Cobros Adicionales — Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add full billing control to 1640 Estudio — admin can create additional charges (beyond memberships) for any artist, record payments via Stripe (mock)/SPEI/Efectivo, and artists see all charges in their portal.

**Architecture:** A new `finanzasStore.ts` (localStorage, same pattern as `bookingStore.ts`) provides the data layer. `Finanzas.tsx` is extended with a 4-KPI header, unified charge list with type badges, a "Nuevo Cargo" creation sheet, and a contextual payment-recording section in the detail sheet. `UserPagos.tsx` is fully rewritten to show the artist's complete charge history with inline payment actions.

**Tech Stack:** React 18, TypeScript, Tailwind CSS, framer-motion, Radix UI (Select, Sheet, Label, Input, Textarea), Lucide icons, Vitest (tests), localStorage (mock persistence)

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `src/lib/finanzasStore.ts` | CREATE | Types, mock seed data, localStorage CRUD, helper calculations |
| `src/lib/finanzasStore.test.ts` | CREATE | Unit tests for all store functions |
| `src/pages/Finanzas.tsx` | MODIFY | 4-KPI row, updated tabs, type badges in list, Nuevo Cargo sheet, payment-detail section |
| `src/pages/user/UserPagos.tsx` | REWRITE | Artist charge list (membership + additional), status badges, inline pay actions |

---

## Chunk 1: Data Store

### Task 1: Create `finanzasStore.ts` with types, mock data, and store API

**Files:**
- Create: `src/lib/finanzasStore.ts`

- [ ] **Step 1.1 — Write the file**

```ts
// src/lib/finanzasStore.ts

// ── Types ─────────────────────────────────────────────────────────────────────

export type ChargeType     = "MEMBRESÍA" | "CARGO_ADICIONAL"
export type PaymentMethod  = "STRIPE" | "SPEI" | "EFECTIVO"
export type ChargeStatus   = "PAGADO" | "PENDIENTE" | "VENCIDO"

export interface ChargeItem {
  description: string
  quantity:    number
  unitPrice:   number
  total:       number
}

export interface AuditEntry {
  date:   string   // "YYYY-MM-DD HH:mm"
  action: string
  user:   string
}

export interface FiscalData {
  rfc:               string
  razonSocial:       string
  usoCfdi:           string
  emailFacturacion:  string
}

export interface Charge {
  id:                   string          // "MBR-001" | "CHG-001"
  type:                 ChargeType
  client:               string
  concept:              string
  amount:               number
  status:               ChargeStatus
  date:                 string          // ISO date "YYYY-MM-DD"
  dueDate?:             string          // ISO date "YYYY-MM-DD"
  paymentMethod?:       PaymentMethod
  stripeLink?:          string
  stripeTransactionId?: string
  speiReference?:       string
  speiClabe?:           string
  speiBank?:            string
  receivedBy?:          string
  items:                ChargeItem[]
  fiscalData?:          FiscalData
  history:              AuditEntry[]
  notes?:               string
}

// ── Industry Presets ──────────────────────────────────────────────────────────

export const INDUSTRY_PRESETS: string[] = [
  "Horas extra de sala / Renta adicional de espacio",
  "Ingeniero de sonido Sr.",
  "Ingeniero de sonido Jr.",
  "Músico de sesión",
  "Mezcla profesional",
  "Masterización",
  "Invitados adicionales (fuera de membresía)",
  "Renta de equipo especial (sintetizador, pedalera, etc.)",
  "Grabación de podcast / Sesión de voz",
  "Producción / Arreglos musicales",
  "Material de consumo (cuerdas, baquetas, picks…)",
  "Acceso extendido (fuera de horario membresía)",
  "Sesión fotográfica / Videoclip en estudio",
  "Backup / Archivo digital de proyecto",
  "OTRO (libre)",
]

// ── Seed Data ─────────────────────────────────────────────────────────────────

const SEED_CHARGES: Charge[] = [
  {
    id: "MBR-001",
    type: "MEMBRESÍA",
    client: "Octavio Cuadras",
    concept: "Membresía Studio Pro",
    amount: 12500,
    status: "PAGADO",
    date: "2026-03-01",
    dueDate: "2026-03-07",
    paymentMethod: "SPEI",
    speiReference: "TRX-98231LLZ",
    speiClabe: "646180111888666666",
    speiBank: "STP",
    items: [
      { description: "Membresía Studio Pro (Mes Mar)", quantity: 1, unitPrice: 10775.86, total: 10775.86 },
      { description: "IVA (16%)", quantity: 1, unitPrice: 1724.14, total: 1724.14 },
    ],
    fiscalData: {
      rfc: "CUCO900101XYZ",
      razonSocial: "OCTAVIO CUADRAS PRODUCTIONS S.A. DE C.V.",
      usoCfdi: "G03 - Gastos en general",
      emailFacturacion: "octavio@cuadras.mx",
    },
    history: [
      { date: "2026-03-01 10:00", action: "CARGO GENERADO", user: "Sistema" },
      { date: "2026-03-01 10:05", action: "ENVIADO POR EMAIL", user: "Sistema" },
      { date: "2026-03-01 14:20", action: "PAGO REGISTRADO VÍA SPEI", user: "Admin" },
    ],
    notes: "Pago puntual vía SPEI. Referencia comprobada.",
  },
  {
    id: "MBR-002",
    type: "MEMBRESÍA",
    client: "Onyx OD",
    concept: "Membresía Studio Pro",
    amount: 12500,
    status: "VENCIDO",
    date: "2026-02-28",
    dueDate: "2026-03-07",
    items: [
      { description: "Renta Sala Beige (8 Horas)", quantity: 8, unitPrice: 1077.59, total: 8620.72 },
      { description: "Ingeniero de Sonido Senior", quantity: 8, unitPrice: 269.40, total: 2155.14 },
      { description: "IVA (16%)", quantity: 1, unitPrice: 1724.14, total: 1724.14 },
    ],
    fiscalData: {
      rfc: "XAXX010101000",
      razonSocial: "ONYX OD",
      usoCfdi: "S01 - Sin efectos fiscales",
      emailFacturacion: "onyx@music.com",
    },
    history: [
      { date: "2026-02-28 09:00", action: "CARGO GENERADO", user: "Sistema" },
      { date: "2026-03-05 12:00", action: "RECORDATORIO MANUAL", user: "Admin" },
    ],
    notes: "Prometió pago el viernes 5 de Marzo. Sigue debiendo saldo.",
  },
  {
    id: "MBR-003",
    type: "MEMBRESÍA",
    client: "Alak",
    concept: "Membresía Studio Pro",
    amount: 12500,
    status: "PAGADO",
    date: "2026-03-08",
    dueDate: "2026-03-15",
    paymentMethod: "SPEI",
    items: [
      { description: "Membresía Studio Pro (Mes Mar)", quantity: 1, unitPrice: 10775.86, total: 10775.86 },
      { description: "IVA (16%)", quantity: 1, unitPrice: 1724.14, total: 1724.14 },
    ],
    fiscalData: {
      rfc: "ALAK880101XYZ",
      razonSocial: "ALAK MUSIC LLC",
      usoCfdi: "G03 - Gastos en general",
      emailFacturacion: "info@alak.com",
    },
    history: [
      { date: "2026-03-08 09:00", action: "CARGO GENERADO", user: "Sistema" },
      { date: "2026-03-08 11:30", action: "PAGO REGISTRADO VÍA SPEI", user: "Sistema" },
    ],
  },
  {
    id: "MBR-004",
    type: "MEMBRESÍA",
    client: "Ana Martínez",
    concept: "Membresía Studio Pro",
    amount: 12500,
    status: "PENDIENTE",
    date: "2026-03-05",
    dueDate: "2026-03-15",
    items: [
      { description: "Membresía Studio Pro (Mes Mar)", quantity: 1, unitPrice: 12500, total: 12500 },
    ],
    fiscalData: {
      rfc: "MANA850505ABC",
      razonSocial: "ANA MARTINEZ",
      usoCfdi: "G03 - Gastos en general",
      emailFacturacion: "ana@martinez.mx",
    },
    history: [
      { date: "2026-03-05 10:00", action: "CARGO GENERADO", user: "Sistema" },
    ],
  },
  {
    id: "MBR-005",
    type: "MEMBRESÍA",
    client: "Rels B",
    concept: "Membresía Studio Pro",
    amount: 12500,
    status: "PENDIENTE",
    date: "2026-03-10",
    dueDate: "2026-03-17",
    items: [
      { description: "Membresía Studio Pro (Mes Mar)", quantity: 1, unitPrice: 12500, total: 12500 },
    ],
    fiscalData: {
      rfc: "RELS930101ABC",
      razonSocial: "RELS B PRODUCTIONS",
      usoCfdi: "G03 - Gastos en general",
      emailFacturacion: "management@relsb.es",
    },
    history: [
      { date: "2026-03-10 10:00", action: "CARGO GENERADO", user: "Sistema" },
    ],
  },
  {
    id: "MBR-006",
    type: "MEMBRESÍA",
    client: "Gabito Ballesteros",
    concept: "Membresía Studio Pro",
    amount: 12500,
    status: "PAGADO",
    date: "2026-03-10",
    dueDate: "2026-03-17",
    paymentMethod: "EFECTIVO",
    receivedBy: "Admin 1640",
    items: [
      { description: "Membresía Studio Pro (Mes Mar)", quantity: 1, unitPrice: 10775.86, total: 10775.86 },
      { description: "IVA (16%)", quantity: 1, unitPrice: 1724.14, total: 1724.14 },
    ],
    fiscalData: {
      rfc: "GABA990101ABC",
      razonSocial: "GABITO BALLESTEROS ENT",
      usoCfdi: "G03 - Gastos en general",
      emailFacturacion: "gabito@bb.mx",
    },
    history: [
      { date: "2026-03-10 14:00", action: "PAGO REGISTRADO EN EFECTIVO", user: "Sistema" },
    ],
  },
  {
    id: "MBR-007",
    type: "MEMBRESÍA",
    client: "JP-I",
    concept: "Membresía Studio Pro",
    amount: 12500,
    status: "PENDIENTE",
    date: "2026-03-11",
    dueDate: "2026-03-18",
    paymentMethod: "STRIPE",
    stripeLink: "https://pay.stripe.com/mock/MBR-007",
    items: [
      { description: "Membresía Studio Pro (Mes Mar)", quantity: 1, unitPrice: 12500, total: 12500 },
    ],
    fiscalData: {
      rfc: "JPI000101XYZ",
      razonSocial: "JP-I PRODUCTIONS",
      usoCfdi: "G03 - Gastos en general",
      emailFacturacion: "jp@pro.com",
    },
    history: [
      { date: "2026-03-11 08:00", action: "CARGO GENERADO", user: "Sistema" },
      { date: "2026-03-11 08:01", action: "LINK DE PAGO STRIPE GENERADO", user: "Admin" },
    ],
  },
  // Additional charges examples
  {
    id: "CHG-001",
    type: "CARGO_ADICIONAL",
    client: "Octavio Cuadras",
    concept: "Mezcla profesional",
    amount: 4500,
    status: "PAGADO",
    date: "2026-03-05",
    dueDate: "2026-03-10",
    paymentMethod: "STRIPE",
    stripeLink: "https://pay.stripe.com/mock/CHG-001",
    stripeTransactionId: "pi_3OqKL2ClCIhttps001",
    items: [
      { description: "Mezcla profesional — 1 sencillo", quantity: 1, unitPrice: 3879.31, total: 3879.31 },
      { description: "IVA (16%)", quantity: 1, unitPrice: 620.69, total: 620.69 },
    ],
    history: [
      { date: "2026-03-05 11:00", action: "CARGO ADICIONAL CREADO", user: "Admin" },
      { date: "2026-03-05 11:05", action: "LINK STRIPE GENERADO", user: "Admin" },
      { date: "2026-03-06 09:30", action: "PAGO CONFIRMADO VÍA STRIPE", user: "Sistema" },
    ],
    notes: "Sencillo 'Luna Llena'. Mezcla + stems entregados.",
  },
  {
    id: "CHG-002",
    type: "CARGO_ADICIONAL",
    client: "Onyx OD",
    concept: "Ingeniero de sonido Sr.",
    amount: 2800,
    status: "PENDIENTE",
    date: "2026-03-10",
    dueDate: "2026-03-17",
    paymentMethod: "SPEI",
    items: [
      { description: "Ingeniero de sonido Sr. (4 horas)", quantity: 4, unitPrice: 603.45, total: 2413.79 },
      { description: "IVA (16%)", quantity: 1, unitPrice: 386.21, total: 386.21 },
    ],
    history: [
      { date: "2026-03-10 15:00", action: "CARGO ADICIONAL CREADO", user: "Admin" },
    ],
    notes: "Sesión de grabación de voz — EP track 3.",
  },
]

// ── Persistence ───────────────────────────────────────────────────────────────

const CHARGES_KEY = "1640_charges"

function loadCharges(): Charge[] {
  try {
    const raw = localStorage.getItem(CHARGES_KEY)
    if (!raw) return SEED_CHARGES
    return JSON.parse(raw) as Charge[]
  } catch {
    return SEED_CHARGES
  }
}

function saveCharges(charges: Charge[]): void {
  localStorage.setItem(CHARGES_KEY, JSON.stringify(charges))
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function nowStr(): string {
  return new Date().toISOString().replace("T", " ").substring(0, 16)
}

export function generateChargeId(type: ChargeType): string {
  const prefix = type === "MEMBRESÍA" ? "MBR" : "CHG"
  const num = String(Math.floor(Math.random() * 9000) + 1000)
  return `${prefix}-${num}`
}

export function generateMockStripeLink(id: string): string {
  return `https://pay.stripe.com/mock/${id}`
}

// ── Public API ────────────────────────────────────────────────────────────────

export function getCharges(): Charge[] {
  return loadCharges()
}

export function getChargesByClient(client: string): Charge[] {
  return loadCharges().filter((c) => c.client === client)
}

export function createCharge(charge: Charge): { ok: boolean; error?: string } {
  if (!charge.client) return { ok: false, error: "Cliente requerido" }
  if (!charge.concept) return { ok: false, error: "Concepto requerido" }
  if (!charge.amount || charge.amount <= 0) return { ok: false, error: "Monto inválido" }
  const charges = loadCharges()
  charges.unshift(charge) // newest first
  saveCharges(charges)
  return { ok: true }
}

export function updateCharge(id: string, updates: Partial<Charge>, actor = "Admin"): void {
  const charges = loadCharges()
  const idx = charges.findIndex((c) => c.id === id)
  if (idx === -1) return

  const prev = charges[idx]
  const newHistory = [...prev.history]

  if (updates.status && updates.status !== prev.status) {
    newHistory.push({ date: nowStr(), action: `ESTADO → ${updates.status}`, user: actor })
  }
  if (updates.notes !== undefined && updates.notes !== prev.notes) {
    newHistory.push({ date: nowStr(), action: "NOTA ACTUALIZADA", user: actor })
  }

  charges[idx] = { ...prev, ...updates, history: newHistory }
  saveCharges(charges)
}

export interface PaymentData {
  method: PaymentMethod
  // STRIPE
  stripeTransactionId?: string
  // SPEI
  speiReference?: string
  speiClabe?: string
  speiBank?: string
  // EFECTIVO
  receivedBy?: string
  receivedDate?: string
  notes?: string
}

export function markAsPaid(id: string, data: PaymentData, actor = "Admin"): void {
  const charges = loadCharges()
  const idx = charges.findIndex((c) => c.id === id)
  if (idx === -1) return

  const prev = charges[idx]
  const actionLabel =
    data.method === "STRIPE"
      ? "PAGO CONFIRMADO VÍA STRIPE"
      : data.method === "SPEI"
      ? "PAGO REGISTRADO VÍA SPEI"
      : "PAGO REGISTRADO EN EFECTIVO"

  const updates: Partial<Charge> = {
    status: "PAGADO",
    paymentMethod: data.method,
    stripeTransactionId: data.stripeTransactionId,
    speiReference:       data.speiReference,
    speiClabe:           data.speiClabe,
    speiBank:            data.speiBank,
    receivedBy:          data.receivedBy,
    notes: data.notes ?? prev.notes,
    history: [
      ...prev.history,
      { date: nowStr(), action: actionLabel, user: actor },
    ],
  }

  charges[idx] = { ...prev, ...updates }
  saveCharges(charges)
}

// ── Analytics helpers ─────────────────────────────────────────────────────────

/** Sum of PAGADO membresías for a given "YYYY-MM" */
export function getMRR(yearMonth: string): number {
  return loadCharges()
    .filter((c) => c.type === "MEMBRESÍA" && c.status === "PAGADO" && c.date.startsWith(yearMonth))
    .reduce((acc, c) => acc + c.amount, 0)
}

/** Sum of PAGADO additional charges for a given "YYYY-MM" */
export function getAdditionalRevenueMTD(yearMonth: string): number {
  return loadCharges()
    .filter((c) => c.type === "CARGO_ADICIONAL" && c.status === "PAGADO" && c.date.startsWith(yearMonth))
    .reduce((acc, c) => acc + c.amount, 0)
}

/** Total pending + overdue across all types */
export function getPendingTotal(): number {
  return loadCharges()
    .filter((c) => c.status !== "PAGADO")
    .reduce((acc, c) => acc + c.amount, 0)
}

export function getPendingCount(): number {
  return loadCharges().filter((c) => c.status !== "PAGADO").length
}
```

- [ ] **Step 1.2 — Verify file was created**

```bash
cat src/lib/finanzasStore.ts | head -10
```
Expected: first lines of the TypeScript file.

- [ ] **Step 1.3 — Commit**

```bash
git add src/lib/finanzasStore.ts
git commit -m "feat: add finanzasStore with Charge types, seed data, and store API"
```

---

### Task 2: Write and pass tests for `finanzasStore`

**Files:**
- Create: `src/lib/finanzasStore.test.ts`

- [ ] **Step 2.1 — Write the test file**

```ts
// src/lib/finanzasStore.test.ts
import { describe, it, expect, beforeEach } from "vitest"
import {
  getCharges,
  createCharge,
  updateCharge,
  markAsPaid,
  getMRR,
  getAdditionalRevenueMTD,
  getPendingTotal,
  getPendingCount,
  getChargesByClient,
  generateChargeId,
  generateMockStripeLink,
} from "./finanzasStore"
import type { Charge } from "./finanzasStore"

function makeCharge(overrides: Partial<Charge> = {}): Charge {
  return {
    id: "CHG-TEST",
    type: "CARGO_ADICIONAL",
    client: "Test Artist",
    concept: "Mezcla profesional",
    amount: 3000,
    status: "PENDIENTE",
    date: "2026-03-11",
    items: [{ description: "Mezcla", quantity: 1, unitPrice: 3000, total: 3000 }],
    history: [],
    ...overrides,
  }
}

beforeEach(() => {
  localStorage.removeItem("1640_charges")
})

describe("createCharge", () => {
  it("returns ok:true and stores the charge", () => {
    const result = createCharge(makeCharge())
    expect(result.ok).toBe(true)
    // seed data is bypassed when key exists; only our 1 charge
    expect(getCharges().some((c) => c.id === "CHG-TEST")).toBe(true)
  })

  it("returns error when client is missing", () => {
    const result = createCharge(makeCharge({ client: "" }))
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/cliente/i)
  })

  it("returns error when amount is 0", () => {
    const result = createCharge(makeCharge({ amount: 0 }))
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/monto/i)
  })

  it("returns error when concept is empty", () => {
    const result = createCharge(makeCharge({ concept: "" }))
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/concepto/i)
  })
})

describe("updateCharge", () => {
  it("changes status and appends audit entry", () => {
    createCharge(makeCharge())
    updateCharge("CHG-TEST", { status: "VENCIDO" })
    const charge = getCharges().find((c) => c.id === "CHG-TEST")!
    expect(charge.status).toBe("VENCIDO")
    expect(charge.history.some((h) => h.action.includes("VENCIDO"))).toBe(true)
  })

  it("does nothing for unknown id", () => {
    createCharge(makeCharge())
    updateCharge("CHG-NOPE", { status: "PAGADO" })
    const charge = getCharges().find((c) => c.id === "CHG-TEST")!
    expect(charge.status).toBe("PENDIENTE")
  })
})

describe("markAsPaid", () => {
  it("sets status to PAGADO and records STRIPE payment", () => {
    createCharge(makeCharge())
    markAsPaid("CHG-TEST", { method: "STRIPE", stripeTransactionId: "pi_abc123" })
    const charge = getCharges().find((c) => c.id === "CHG-TEST")!
    expect(charge.status).toBe("PAGADO")
    expect(charge.paymentMethod).toBe("STRIPE")
    expect(charge.stripeTransactionId).toBe("pi_abc123")
    expect(charge.history.some((h) => h.action.includes("STRIPE"))).toBe(true)
  })

  it("sets status to PAGADO and records SPEI payment", () => {
    createCharge(makeCharge())
    markAsPaid("CHG-TEST", { method: "SPEI", speiReference: "REF-999", speiBank: "STP" })
    const charge = getCharges().find((c) => c.id === "CHG-TEST")!
    expect(charge.status).toBe("PAGADO")
    expect(charge.speiReference).toBe("REF-999")
    expect(charge.speiBank).toBe("STP")
  })

  it("sets status to PAGADO and records EFECTIVO payment", () => {
    createCharge(makeCharge())
    markAsPaid("CHG-TEST", { method: "EFECTIVO", receivedBy: "Recepción 1640" })
    const charge = getCharges().find((c) => c.id === "CHG-TEST")!
    expect(charge.status).toBe("PAGADO")
    expect(charge.receivedBy).toBe("Recepción 1640")
  })
})

describe("getMRR", () => {
  it("sums only PAGADO membresías for the given month", () => {
    createCharge(makeCharge({ id: "M1", type: "MEMBRESÍA", status: "PAGADO", amount: 12500, date: "2026-03-01" }))
    createCharge(makeCharge({ id: "M2", type: "MEMBRESÍA", status: "PENDIENTE", amount: 12500, date: "2026-03-02" }))
    createCharge(makeCharge({ id: "C1", type: "CARGO_ADICIONAL", status: "PAGADO", amount: 3000, date: "2026-03-05" }))
    expect(getMRR("2026-03")).toBe(12500)
  })

  it("returns 0 for a month with no paid memberships", () => {
    expect(getMRR("2025-01")).toBe(0)
  })
})

describe("getAdditionalRevenueMTD", () => {
  it("sums only PAGADO CARGO_ADICIONAL for the given month", () => {
    createCharge(makeCharge({ id: "C1", type: "CARGO_ADICIONAL", status: "PAGADO", amount: 4500, date: "2026-03-05" }))
    createCharge(makeCharge({ id: "C2", type: "CARGO_ADICIONAL", status: "PENDIENTE", amount: 2000, date: "2026-03-06" }))
    createCharge(makeCharge({ id: "M1", type: "MEMBRESÍA", status: "PAGADO", amount: 12500, date: "2026-03-01" }))
    expect(getAdditionalRevenueMTD("2026-03")).toBe(4500)
  })
})

describe("getPendingTotal / getPendingCount", () => {
  it("counts and sums non-PAGADO charges", () => {
    createCharge(makeCharge({ id: "A", status: "PENDIENTE", amount: 1000 }))
    createCharge(makeCharge({ id: "B", status: "VENCIDO",   amount: 2000 }))
    createCharge(makeCharge({ id: "C", status: "PAGADO",    amount: 9999 }))
    expect(getPendingTotal()).toBe(3000)
    expect(getPendingCount()).toBe(2)
  })
})

describe("getChargesByClient", () => {
  it("returns only charges for the given client", () => {
    createCharge(makeCharge({ id: "A", client: "Octavio" }))
    createCharge(makeCharge({ id: "B", client: "Onyx" }))
    expect(getChargesByClient("Octavio")).toHaveLength(1)
  })
})

describe("generateChargeId", () => {
  it("starts with MBR for MEMBRESÍA", () => {
    expect(generateChargeId("MEMBRESÍA")).toMatch(/^MBR-/)
  })
  it("starts with CHG for CARGO_ADICIONAL", () => {
    expect(generateChargeId("CARGO_ADICIONAL")).toMatch(/^CHG-/)
  })
})

describe("generateMockStripeLink", () => {
  it("returns a URL with the charge id", () => {
    const link = generateMockStripeLink("CHG-001")
    expect(link).toContain("CHG-001")
    expect(link).toContain("stripe.com")
  })
})
```

- [ ] **Step 2.2 — Run tests (expect PASS)**

```bash
npx vitest run src/lib/finanzasStore.test.ts
```
Expected: All tests pass.

- [ ] **Step 2.3 — Commit**

```bash
git add src/lib/finanzasStore.test.ts
git commit -m "test: add finanzasStore unit tests — all passing"
```

---

## Chunk 2: Admin — Finanzas.tsx

### Task 3: KPIs, tabs, list with type badges

**Files:**
- Modify: `src/pages/Finanzas.tsx`

Context: The current `Finanzas.tsx` imports nothing from a store — all data is `useState(initialInvoices)`. We will replace that with `getCharges()` / `updateCharge()` / `markAsPaid()` from `finanzasStore`, and switch the `Invoice` type for `Charge`.

- [ ] **Step 3.1 — Replace imports at top of `Finanzas.tsx`**

Replace the entire import block and initial data:

```tsx
import { useState } from "react"
import { motion } from "framer-motion"
import {
  Banknote, Receipt, ArrowUpRight, Plus, Download,
  ChevronRight, Check, ArrowDown, Zap, TrendingUp,
} from "lucide-react"
import { Button }   from "@/components/ui/button"
import { EtherealShadow } from "@/components/ui/etheral-shadow"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Label }    from "@/components/ui/label"
import { Input }    from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  getCharges, updateCharge, markAsPaid, getMRR,
  getAdditionalRevenueMTD, getPendingTotal, getPendingCount,
  generateChargeId, generateMockStripeLink, INDUSTRY_PRESETS,
  type Charge, type ChargeStatus, type PaymentMethod,
} from "@/lib/finanzasStore"
import { mockMembers } from "@/pages/Miembros"
```

- [ ] **Step 3.2 — Replace component state with store-based state**

Replace `useState<Invoice[]>(initialInvoices)` with:

```tsx
export default function Finanzas() {
  const [charges, setCharges] = useState<Charge[]>(getCharges())
  const [selectedCharge, setSelectedCharge] = useState<Charge | null>(null)
  const [activeTab, setActiveTab] = useState<"PENDIENTES" | "MEMBRESÍAS" | "CARGOS ADICIONALES" | "TODOS">("PENDIENTES")
  const [showNuevoCargo, setShowNuevoCargo] = useState(false)

  const refreshCharges = () => setCharges(getCharges())
  const currentYM = new Date().toISOString().substring(0, 7) // "2026-03"

  const mrr            = getMRR(currentYM)
  const additionalMTD  = getAdditionalRevenueMTD(currentYM)
  const pendingTotal   = getPendingTotal()
  const pendingCount   = getPendingCount()
```

- [ ] **Step 3.3 — Replace updateInvoice with updateCharge wrapper**

```tsx
  const handleUpdateCharge = (id: string, updates: Partial<Charge>) => {
    updateCharge(id, updates)
    refreshCharges()
    if (selectedCharge?.id === id) {
      setSelectedCharge(getCharges().find((c) => c.id === id) ?? null)
    }
    import("sonner").then(({ toast }) => {
      toast.success("CARGO ACTUALIZADO", { description: `${id} guardado en el log.` })
    })
  }
```

- [ ] **Step 3.4 — Replace filteredInvoices with filteredCharges**

```tsx
  const filteredCharges = charges.filter((c) => {
    if (activeTab === "PENDIENTES")         return c.status !== "PAGADO"
    if (activeTab === "MEMBRESÍAS")         return c.type === "MEMBRESÍA"
    if (activeTab === "CARGOS ADICIONALES") return c.type === "CARGO_ADICIONAL"
    return true
  })
```

- [ ] **Step 3.5 — Replace the 3-KPI grid with a 4-KPI grid**

Replace the `{/* Analytics Grid */}` section:

```tsx
{/* Analytics Grid — 4 KPIs */}
<motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border-b border-border mb-12">
  {/* MRR */}
  <div className="bg-background p-6 lg:p-8 group relative overflow-hidden">
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
         style={{ background: "radial-gradient(400px circle at right top, hsla(var(--primary), 0.05), transparent 60%)" }} />
    <div className="relative z-10">
      <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] block mb-2">MRR MEMBRESÍAS</span>
      <span className="text-3xl lg:text-4xl font-display font-bold tracking-tighter">${mrr.toLocaleString()}</span>
    </div>
    <TrendingUp className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/20 group-hover:text-primary transition-colors" />
  </div>

  {/* Additional MTD */}
  <div className="bg-background p-6 lg:p-8 group relative overflow-hidden">
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
         style={{ background: "radial-gradient(400px circle at right top, hsla(var(--accent), 0.06), transparent 60%)" }} />
    <div className="relative z-10">
      <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] block mb-2">CARGOS ADICIONALES MTD</span>
      <span className="text-3xl lg:text-4xl font-display font-bold tracking-tighter text-accent">${additionalMTD.toLocaleString()}</span>
    </div>
    <Zap className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/20 group-hover:text-accent transition-colors" />
  </div>

  {/* Cuentas por cobrar */}
  <div className="bg-background p-6 lg:p-8 group relative overflow-hidden">
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
         style={{ background: "radial-gradient(400px circle at right top, hsla(var(--destructive), 0.05), transparent 60%)" }} />
    <div className="relative z-10">
      <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] block mb-2">CUENTAS POR COBRAR</span>
      <div className="flex items-end gap-3">
        <span className="text-3xl lg:text-4xl font-display font-bold tracking-tighter text-accent">${pendingTotal.toLocaleString()}</span>
        <span className="text-[10px] font-mono text-muted-foreground/50 tracking-[0.1em] mb-1.5">{pendingCount} PENDIENTES</span>
      </div>
    </div>
    <Receipt className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/20 group-hover:text-accent transition-colors" />
  </div>

  {/* Top estudio */}
  <div className="bg-background p-6 lg:p-8 group relative overflow-hidden">
    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
         style={{ background: "radial-gradient(400px circle at right top, hsla(200, 100%, 50%, 0.05), transparent 60%)" }} />
    <div className="relative z-10 flex h-full flex-col justify-end">
      <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] block mb-2">TOP ESTUDIO MTD</span>
      <div className="w-full flex justify-between items-end border-b border-border pb-1">
        <span className="text-xl font-display font-bold">BEIGE</span>
        <span className="text-[11px] font-mono text-muted-foreground/50 tracking-[0.1em]">65%</span>
      </div>
      <div className="w-full bg-border h-1 mt-1 overflow-hidden">
        <div className="h-full bg-foreground" style={{ width: "65%" }} />
      </div>
    </div>
    <Banknote className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/20 transition-colors group-hover:text-foreground" />
  </div>
</motion.div>
```

- [ ] **Step 3.6 — Replace header button label and add onClick**

Find the `NUEVA COTIZACIÓN` button and replace with:

```tsx
<Button
  onClick={() => setShowNuevoCargo(true)}
  className="w-full sm:w-auto rounded-none text-[10px] font-mono tracking-[0.2em] px-6 h-10 bg-foreground text-background hover:bg-foreground/90 shadow-md"
>
  <Plus className="h-3 w-3 mr-2" />
  NUEVO CARGO
</Button>
```

- [ ] **Step 3.7 — Replace tabs**

Replace the `{/* Content Tabs */}` section:

```tsx
<motion.div variants={itemVariants} className="flex gap-6 border-b border-border mb-6 overflow-x-auto">
  {(["PENDIENTES", "MEMBRESÍAS", "CARGOS ADICIONALES", "TODOS"] as const).map((tab) => (
    <button
      key={tab}
      onClick={() => setActiveTab(tab)}
      className={`shrink-0 text-[10px] font-mono tracking-[0.2em] pb-3 transition-all ${
        activeTab === tab
          ? "text-foreground border-b-2 border-foreground font-semibold"
          : "text-muted-foreground border-b-2 border-transparent hover:text-foreground"
      }`}
    >
      {tab}
    </button>
  ))}
</motion.div>
```

- [ ] **Step 3.8 — Replace list rows to use Charge + type badge**

Replace the `filteredInvoices.map(...)` with `filteredCharges.map(...)`. Key changes per row:

1. Change `inv` → `charge`
2. After the ID line, add a type badge:

```tsx
{/* Type badge */}
<span className={`text-[8px] font-mono px-1.5 py-0.5 tracking-wider border ${
  charge.type === "MEMBRESÍA"
    ? "border-primary/20 text-primary bg-primary/5"
    : "border-accent/20 text-accent bg-accent/5"
}`}>
  {charge.type === "MEMBRESÍA" ? "MEMBRESÍA" : "CARGO"}
</span>
```

3. Replace `inv.studio` → `charge.concept`
4. Replace `inv.date` → `charge.date`
5. Replace `inv.amount` → `charge.amount`
6. Replace `inv.status` → `charge.status`
7. Replace `onClick={() => setSelectedInvoice(inv)}` → `onClick={() => setSelectedCharge(charge)}`

- [ ] **Step 3.9 — Commit**

```bash
git add src/pages/Finanzas.tsx
git commit -m "feat: update Finanzas KPIs, tabs, and charge list with type badges"
```

---

### Task 4: "Nuevo Cargo" Sheet + contextual payment detail

**Files:**
- Modify: `src/pages/Finanzas.tsx` (continued)

- [ ] **Step 4.1 — Add NuevoCargo state variables**

Inside the component, add after existing state:

```tsx
// Nuevo Cargo form state
const [ncArtist,    setNcArtist]    = useState("")
const [ncPreset,    setNcPreset]    = useState("")
const [ncConcepto,  setNcConcepto]  = useState("")
const [ncMonto,     setNcMonto]     = useState("")
const [ncMetodo,    setNcMetodo]    = useState<PaymentMethod>("SPEI")
const [ncVence,     setNcVence]     = useState("")
const [ncNotas,     setNcNotas]     = useState("")
const [ncLoading,   setNcLoading]   = useState(false)

const handleCreateCharge = () => {
  const conceptFinal = ncPreset === "OTRO (libre)" ? ncConcepto : ncPreset
  const id = generateChargeId("CARGO_ADICIONAL")
  const stripeLink = ncMetodo === "STRIPE" ? generateMockStripeLink(id) : undefined
  const result = createCharge({
    id,
    type: "CARGO_ADICIONAL",
    client: ncArtist,
    concept: conceptFinal,
    amount: parseFloat(ncMonto),
    status: "PENDIENTE",
    date: new Date().toISOString().substring(0, 10),
    dueDate: ncVence || undefined,
    paymentMethod: ncMetodo,
    stripeLink,
    items: [{ description: conceptFinal, quantity: 1, unitPrice: parseFloat(ncMonto), total: parseFloat(ncMonto) }],
    history: [{ date: nowStr(), action: "CARGO ADICIONAL CREADO", user: "Admin" }],
    notes: ncNotas || undefined,
  })
  if (result.ok) {
    refreshCharges()
    setShowNuevoCargo(false)
    // reset form
    setNcArtist(""); setNcPreset(""); setNcConcepto(""); setNcMonto("")
    setNcMetodo("SPEI"); setNcVence(""); setNcNotas("")
    import("sonner").then(({ toast }) => {
      toast.success("CARGO CREADO", { description: `${id} — ${conceptFinal}` })
    })
  } else {
    import("sonner").then(({ toast }) => {
      toast.error("ERROR", { description: result.error })
    })
  }
}

// Import nowStr for client-side use
function nowStr() {
  return new Date().toISOString().replace("T", " ").substring(0, 16)
}
```

- [ ] **Step 4.2 — Add the "Nuevo Cargo" Sheet JSX**

After the closing tag of the detail Sheet (before the final `</div>`), add:

```tsx
{/* ─── Sheet: Nuevo Cargo ─────────────────────────────────────── */}
<Sheet open={showNuevoCargo} onOpenChange={setShowNuevoCargo}>
  <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-[440px] flex flex-col h-screen overflow-hidden">
    <div className="flex-1 overflow-y-auto">
      <div className="p-8 border-b border-border bg-foreground/[0.02]">
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">FINANZAS // ADMIN</span>
        <h2 className="text-2xl font-display font-bold tracking-tighter mt-2">Nuevo Cargo</h2>
        <p className="text-[11px] font-mono text-muted-foreground mt-1">Cargo adicional a membresía existente</p>
      </div>

      <div className="p-8 space-y-8">
        {/* 1. Artista */}
        <div className="space-y-3">
          <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">ARTISTA</Label>
          <Select value={ncArtist} onValueChange={setNcArtist}>
            <SelectTrigger className="w-full h-12 rounded-none bg-background border-2 border-border font-mono text-xs tracking-widest hover:border-foreground transition-colors">
              <SelectValue placeholder="SELECCIONAR ARTISTA" />
            </SelectTrigger>
            <SelectContent className="rounded-none font-mono text-xs tracking-wider border-2 border-foreground">
              {mockMembers.map((m) => (
                <SelectItem key={m.id} value={m.name}>{m.name.toUpperCase()}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* 2. Concepto */}
        <div className="space-y-3">
          <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">CONCEPTO</Label>
          <Select value={ncPreset} onValueChange={setNcPreset}>
            <SelectTrigger className="w-full h-12 rounded-none bg-background border-2 border-border font-mono text-xs tracking-widest hover:border-foreground transition-colors">
              <SelectValue placeholder="SELECCIONAR CONCEPTO" />
            </SelectTrigger>
            <SelectContent className="rounded-none font-mono text-xs tracking-wider border-2 border-foreground max-h-64">
              {INDUSTRY_PRESETS.map((p) => (
                <SelectItem key={p} value={p}>{p.toUpperCase()}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {ncPreset === "OTRO (libre)" && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
              <Input
                placeholder="DESCRIBE EL CONCEPTO..."
                value={ncConcepto}
                onChange={(e) => setNcConcepto(e.target.value)}
                className="rounded-none h-12 border-2 border-accent font-mono text-xs tracking-widest bg-background focus-visible:ring-0 focus-visible:border-foreground"
              />
            </motion.div>
          )}
        </div>

        {/* 3. Monto */}
        <div className="space-y-3">
          <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">MONTO (MXN)</Label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[13px] font-mono text-muted-foreground">$</span>
            <Input
              type="number"
              min="1"
              placeholder="0.00"
              value={ncMonto}
              onChange={(e) => setNcMonto(e.target.value)}
              className="rounded-none h-12 border-2 border-border font-mono text-sm tracking-widest bg-background pl-8 focus-visible:ring-0 focus-visible:border-foreground"
            />
          </div>
        </div>

        {/* 4. Método de cobro */}
        <div className="space-y-3">
          <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">MÉTODO DE COBRO</Label>
          <div className="grid grid-cols-3 gap-px bg-border border border-border">
            {(["STRIPE", "SPEI", "EFECTIVO"] as PaymentMethod[]).map((m) => (
              <button
                key={m}
                onClick={() => setNcMetodo(m)}
                className={`py-3 text-[10px] font-mono tracking-widest transition-all ${
                  ncMetodo === m
                    ? "bg-foreground text-background font-bold"
                    : "bg-background text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          {ncMetodo === "STRIPE" && (
            <p className="text-[9px] font-mono text-muted-foreground/60 tracking-wider">
              Se generará un link de pago al crear el cargo
            </p>
          )}
          {ncMetodo === "SPEI" && (
            <p className="text-[9px] font-mono text-muted-foreground/60 tracking-wider">
              El artista recibirá instrucciones de transferencia
            </p>
          )}
          {ncMetodo === "EFECTIVO" && (
            <p className="text-[9px] font-mono text-muted-foreground/60 tracking-wider">
              Se coordinará el pago en físico con el staff
            </p>
          )}
        </div>

        {/* 5. Fecha de vencimiento */}
        <div className="space-y-3">
          <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">FECHA DE VENCIMIENTO</Label>
          <Input
            type="date"
            value={ncVence}
            onChange={(e) => setNcVence(e.target.value)}
            className="rounded-none h-12 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground"
          />
        </div>

        {/* 6. Notas */}
        <div className="space-y-3">
          <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">NOTAS INTERNAS</Label>
          <Textarea
            placeholder="Detalle del servicio, sesión, acuerdo..."
            value={ncNotas}
            onChange={(e) => setNcNotas(e.target.value)}
            className="rounded-none bg-background border-2 border-border focus-visible:border-foreground focus-visible:ring-0 p-4 font-mono text-xs min-h-[100px] resize-none"
          />
        </div>
      </div>
    </div>

    {/* Footer */}
    <div className="p-8 border-t border-border bg-foreground/[0.04] flex flex-col gap-3">
      <Button
        onClick={handleCreateCharge}
        disabled={!ncArtist || !ncPreset || !ncMonto}
        className="w-full rounded-none h-14 text-[11px] font-mono tracking-[0.3em] bg-foreground text-background hover:bg-accent hover:text-accent-foreground transition-all font-bold disabled:opacity-30"
      >
        <Plus className="h-4 w-4 mr-2" />
        CREAR CARGO
      </Button>
      <Button
        variant="ghost"
        onClick={() => setShowNuevoCargo(false)}
        className="w-full rounded-none h-10 text-[10px] font-mono tracking-widest text-muted-foreground hover:text-foreground"
      >
        CANCELAR
      </Button>
    </div>
  </SheetContent>
</Sheet>
```

- [ ] **Step 4.3 — Update the detail Sheet to use `selectedCharge` and add contextual payment section**

In the existing detail Sheet, replace all `selectedInvoice` references with `selectedCharge` and `setSelectedInvoice(null)` with `setSelectedCharge(null)`.

Then replace the existing `{/* Payment Info & Status Change */}` section with:

```tsx
{/* Payment Info & Status Change */}
<div className="space-y-6">
  <Label className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] uppercase">GESTIÓN DE PAGO</Label>

  {/* Status selector */}
  <Select
    value={selectedCharge?.status}
    onValueChange={(val: ChargeStatus) =>
      selectedCharge && handleUpdateCharge(selectedCharge.id, { status: val })
    }
  >
    <SelectTrigger className="w-full h-14 rounded-none bg-background border-2 border-border font-mono text-xs tracking-widest hover:border-foreground transition-colors">
      <SelectValue placeholder="CAMBIAR ESTADO" />
    </SelectTrigger>
    <SelectContent className="rounded-none font-mono text-xs tracking-wider border-2 border-foreground">
      <SelectItem value="PENDIENTE">MARCAR COMO PENDIENTE</SelectItem>
      <SelectItem value="PAGADO" className="text-emerald-500 font-bold">MARCAR COMO PAGADO</SelectItem>
      <SelectItem value="VENCIDO" className="text-destructive font-bold">MARCAR COMO VENCIDO</SelectItem>
    </SelectContent>
  </Select>

  {/* Contextual payment recording */}
  {selectedCharge?.status === "PAGADO" && <PaymentRecordSection charge={selectedCharge} onSave={handleMarkAsPaid} />}
</div>
```

Add the `handleMarkAsPaid` function inside the component (before `return`):

```tsx
const handleMarkAsPaid = (data: import("@/lib/finanzasStore").PaymentData) => {
  if (!selectedCharge) return
  markAsPaid(selectedCharge.id, data)
  refreshCharges()
  setSelectedCharge(getCharges().find((c) => c.id === selectedCharge.id) ?? null)
  import("sonner").then(({ toast }) => {
    toast.success("PAGO REGISTRADO", { description: `${selectedCharge.id} marcado como PAGADO` })
  })
}
```

Add the `PaymentRecordSection` component at the top of the file (after imports, before `export default`):

```tsx
interface PaymentRecordSectionProps {
  charge: import("@/lib/finanzasStore").Charge
  onSave: (data: import("@/lib/finanzasStore").PaymentData) => void
}

function PaymentRecordSection({ charge, onSave }: PaymentRecordSectionProps) {
  const [method, setMethod]   = useState<PaymentMethod>(charge.paymentMethod ?? "SPEI")
  const [txId, setTxId]       = useState(charge.stripeTransactionId ?? "")
  const [ref, setRef]         = useState(charge.speiReference ?? "")
  const [clabe, setClabe]     = useState(charge.speiClabe ?? "")
  const [bank, setBank]       = useState(charge.speiBank ?? "")
  const [recBy, setRecBy]     = useState(charge.receivedBy ?? "")
  const [recDate, setRecDate] = useState("")
  const [notes, setNotes]     = useState("")
  const [saved, setSaved]     = useState(charge.status === "PAGADO" && !!charge.paymentMethod)

  const stripeLink = charge.stripeLink ?? generateMockStripeLink(charge.id)

  const handleSave = () => {
    onSave({ method, stripeTransactionId: txId, speiReference: ref, speiClabe: clabe, speiBank: bank, receivedBy: recBy, receivedDate: recDate, notes })
    setSaved(true)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 border-l-2 border-emerald-500 pl-6 py-2 bg-emerald-500/[0.02]">
      <div className="flex items-center gap-2">
        <Check className="h-4 w-4 text-emerald-500" />
        <span className="text-[10px] font-mono text-emerald-500 tracking-[0.2em] font-bold uppercase">REGISTRAR MÉTODO DE PAGO</span>
      </div>

      {/* Method toggles */}
      <div className="grid grid-cols-3 gap-px bg-border border border-border">
        {(["STRIPE", "SPEI", "EFECTIVO"] as PaymentMethod[]).map((m) => (
          <button
            key={m}
            onClick={() => setMethod(m)}
            className={`py-2 text-[9px] font-mono tracking-widest transition-all ${
              method === m ? "bg-foreground text-background font-bold" : "bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* STRIPE fields */}
      {method === "STRIPE" && (
        <div className="space-y-4">
          <div className="p-4 bg-foreground/[0.03] border border-border space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">LINK DE PAGO (MOCK)</p>
            <p className="text-[10px] font-mono text-accent break-all">{stripeLink}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigator.clipboard?.writeText(stripeLink)}
              className="rounded-none text-[9px] font-mono tracking-widest h-8 border-border hover:bg-accent hover:text-accent-foreground"
            >
              COPIAR LINK
            </Button>
          </div>
          <div className="space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">ID TRANSACCIÓN STRIPE</p>
            <Input value={txId} onChange={(e) => setTxId(e.target.value)} placeholder="pi_3Oq..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
          </div>
        </div>
      )}

      {/* SPEI fields */}
      {method === "SPEI" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">REFERENCIA SPEI</p>
            <Input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="TRX-..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">CLABE ORIGEN</p>
              <Input value={clabe} onChange={(e) => setClabe(e.target.value)} placeholder="646180..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
            </div>
            <div className="space-y-2">
              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">BANCO</p>
              <Input value={bank} onChange={(e) => setBank(e.target.value)} placeholder="STP / BBVA..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
            </div>
          </div>
        </div>
      )}

      {/* EFECTIVO fields */}
      {method === "EFECTIVO" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">RECIBIDO POR</p>
            <Input value={recBy} onChange={(e) => setRecBy(e.target.value)} placeholder="Admin 1640 / Recepción..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
          </div>
          <div className="space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">FECHA DE RECEPCIÓN</p>
            <Input type="date" value={recDate} onChange={(e) => setRecDate(e.target.value)} className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">NOTAS DEL RECIBO</p>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Comprobante recibido..." className="rounded-none bg-background border-2 border-border focus-visible:border-foreground focus-visible:ring-0 p-4 font-mono text-xs min-h-[80px] resize-none" />
      </div>

      {!saved && (
        <Button onClick={handleSave} className="w-full rounded-none h-12 text-[10px] font-mono tracking-widest bg-emerald-600 text-white hover:bg-emerald-700">
          GUARDAR PAGO
        </Button>
      )}
      {saved && (
        <div className="flex items-center gap-2 py-2">
          <Check className="h-4 w-4 text-emerald-500" />
          <span className="text-[10px] font-mono text-emerald-500 tracking-[0.2em]">PAGO GUARDADO EN LOG</span>
        </div>
      )}
    </motion.div>
  )
}
```

- [ ] **Step 4.4 — Add `useState` import for `PaymentRecordSection` (it uses local state)**

The `PaymentRecordSection` component uses `useState` — ensure `useState` is imported from `"react"` (it already should be, as the main component uses it).

- [ ] **Step 4.5 — Commit**

```bash
git add src/pages/Finanzas.tsx
git commit -m "feat: add Nuevo Cargo sheet and contextual payment recording in Finanzas"
```

---

## Chunk 3: Artist Portal — UserPagos.tsx

### Task 5: Rewrite `UserPagos.tsx` with unified charge list

**Files:**
- Rewrite: `src/pages/user/UserPagos.tsx`

- [ ] **Step 5.1 — Write the new `UserPagos.tsx`**

```tsx
// src/pages/user/UserPagos.tsx
import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  CheckCircle2, Clock, AlertCircle, TrendingUp,
  Banknote, ChevronRight, X, ExternalLink,
} from "lucide-react"
import { Button }   from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Label }    from "@/components/ui/label"
import {
  getChargesByClient,
  type Charge,
} from "@/lib/finanzasStore"

// The logged-in artist — will be replaced with auth context
const CURRENT_ARTIST = "Octavio Cuadras"
const WHATSAPP_MOCK  = "https://wa.me/525512345678"

export default function UserPagos() {
  const charges = getChargesByClient(CURRENT_ARTIST)
  const [selectedCharge, setSelectedCharge] = useState<Charge | null>(null)

  const pendingCharges = charges.filter((c) => c.status !== "PAGADO")
  const pendingTotal   = pendingCharges.reduce((acc, c) => acc + c.amount, 0)

  // Upcoming membership charge
  const nextMembership = charges.find(
    (c) => c.type === "MEMBRESÍA" && c.status === "PENDIENTE"
  )

  // Sorted by date desc
  const sorted = [...charges].sort((a, b) => b.date.localeCompare(a.date))

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
  }
  const itemVariants = {
    hidden:   { opacity: 0, y: 8 },
    visible:  { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="px-4 lg:px-8 py-6 lg:py-10 space-y-12 max-w-[900px] w-full"
      >
        {/* Header */}
        <motion.header variants={itemVariants} className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-border pb-10">
          <div>
            <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">PORTAL ARTISTA // PAGOS</span>
            <h1 className="text-[clamp(2.5rem,5vw,4rem)] font-display font-bold tracking-tighter leading-none mt-2 text-foreground">
              Mis Cobros
            </h1>
          </div>

          {/* Status pill */}
          <div className="flex flex-col items-start lg:items-end gap-2">
            {pendingTotal === 0 ? (
              <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-[11px] font-mono text-emerald-500 tracking-[0.2em] font-bold">AL CORRIENTE</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent/30">
                <AlertCircle className="h-4 w-4 text-accent" />
                <span className="text-[11px] font-mono text-accent tracking-[0.2em] font-bold">
                  SALDO PENDIENTE: ${pendingTotal.toLocaleString()} MXN
                </span>
              </div>
            )}
            {nextMembership && (
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest">
                PRÓXIMO COBRO:{" "}
                <span className="text-foreground font-bold">
                  {nextMembership.dueDate
                    ? new Date(nextMembership.dueDate).toLocaleDateString("es-MX", { month: "short", day: "numeric" }).toUpperCase()
                    : "—"}{" "}
                  — ${nextMembership.amount.toLocaleString()} MXN
                </span>
              </p>
            )}
          </div>
        </motion.header>

        {/* Plan Activo */}
        <motion.div variants={itemVariants} className="p-6 lg:p-8 border border-border bg-foreground/[0.01] flex flex-col md:flex-row justify-between gap-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
            <TrendingUp className="h-48 w-48" />
          </div>
          <div className="space-y-4 relative z-10">
            <div>
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">PLAN ACTUAL</p>
              <h3 className="text-3xl font-display font-bold uppercase tracking-tight mt-1">RESIDENTE VIP 001</h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-mono px-2 py-0.5 border border-emerald-500/30 text-emerald-500 bg-emerald-500/5">SUSCRIPCIÓN ACTIVA</span>
              <span className="text-[10px] font-mono text-muted-foreground">$12,500 MXN / MES</span>
            </div>
          </div>
          <div className="space-y-4 relative z-10 min-w-[260px]">
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-mono text-muted-foreground uppercase">
                <span>CICLO DE PAGO</span>
                <span className="text-foreground">85% COMPLETADO</span>
              </div>
              <Progress value={85} className="h-1 bg-border rounded-none [&>div]:bg-foreground" />
            </div>
            <Button variant="outline" className="w-full rounded-none h-11 font-mono text-[10px] tracking-[0.2em] uppercase border-border hover:bg-foreground hover:text-background transition-all">
              ADMINISTRAR MÉTODO
            </Button>
          </div>
        </motion.div>

        {/* Charge List */}
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h2 className="text-[11px] font-mono font-bold tracking-[0.3em] uppercase text-foreground">
              HISTORIAL DE CARGOS
            </h2>
            <span className="text-[10px] font-mono text-muted-foreground">{sorted.length} REGISTROS</span>
          </div>

          <div className="space-y-px bg-border border border-border overflow-hidden">
            {sorted.map((charge, i) => (
              <motion.div
                key={charge.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setSelectedCharge(charge)}
                className="bg-background p-5 lg:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group hover:bg-foreground/[0.02] transition-all cursor-pointer"
              >
                {/* Left */}
                <div className="flex items-center gap-5">
                  <div className={`h-10 w-10 border flex items-center justify-center transition-colors shrink-0 ${
                    charge.status === "PAGADO"   ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-500" :
                    charge.status === "VENCIDO"  ? "border-destructive/20 bg-destructive/5 text-destructive" :
                                                   "border-accent/20 bg-accent/5 text-accent"
                  }`}>
                    <Banknote className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[8px] font-mono px-1.5 py-0.5 border tracking-wider ${
                        charge.type === "MEMBRESÍA"
                          ? "border-primary/20 text-primary bg-primary/5"
                          : "border-accent/20 text-accent bg-accent/5"
                      }`}>
                        {charge.type === "MEMBRESÍA" ? "MEMBRESÍA" : "CARGO ADICIONAL"}
                      </span>
                      <p className="text-[13px] font-display font-bold leading-none">{charge.concept}</p>
                    </div>
                    <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                      {charge.id} — {new Date(charge.date).toLocaleDateString("es-MX", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}
                    </p>
                  </div>
                </div>

                {/* Right */}
                <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right space-y-1">
                    <p className="text-base lg:text-lg font-display font-bold tracking-tight">${charge.amount.toLocaleString()}</p>
                    <div className="flex items-center justify-end gap-1.5">
                      <span className={`text-[9px] font-mono uppercase tracking-widest ${
                        charge.status === "PAGADO"  ? "text-emerald-500" :
                        charge.status === "VENCIDO" ? "text-destructive"  : "text-accent"
                      }`}>
                        {charge.status}
                      </span>
                      {charge.status === "PAGADO"  && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                      {charge.status === "PENDIENTE" && <Clock className="h-3 w-3 text-accent" />}
                      {charge.status === "VENCIDO"  && <AlertCircle className="h-3 w-3 text-destructive" />}
                    </div>
                  </div>

                  {/* CTA inline */}
                  {charge.status !== "PAGADO" && (
                    <div onClick={(e) => e.stopPropagation()}>
                      {charge.paymentMethod === "STRIPE" && charge.stripeLink ? (
                        <a
                          href={charge.stripeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[9px] font-mono tracking-widest px-3 py-2 border border-accent/30 text-accent hover:bg-accent hover:text-accent-foreground transition-all"
                        >
                          PAGAR AHORA <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <a
                          href={WHATSAPP_MOCK}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[9px] font-mono tracking-widest text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                        >
                          COORDINAR CON STAFF
                        </a>
                      )}
                    </div>
                  )}

                  <ChevronRight className="h-4 w-4 text-foreground/20 group-hover:text-foreground transition-colors shrink-0" />
                </div>
              </motion.div>
            ))}

            {sorted.length === 0 && (
              <div className="bg-background p-12 text-center">
                <p className="text-[11px] font-mono text-muted-foreground tracking-widest">SIN CARGOS REGISTRADOS</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Fiscal Footer */}
        <motion.div variants={itemVariants} className="p-6 lg:p-8 border-2 border-dashed border-border flex flex-col sm:flex-row items-center justify-between gap-6 bg-foreground/[0.01]">
          <div className="flex items-center gap-4">
            <AlertCircle className="h-5 w-5 text-muted-foreground shrink-0" />
            <div>
              <p className="text-[11px] font-bold uppercase font-mono">¿REQUIERES FACTURA FISCAL?</p>
              <p className="text-[10px] font-mono text-muted-foreground mt-0.5">Tus datos del SAT no están configurados.</p>
            </div>
          </div>
          <Button className="rounded-none h-11 px-8 font-mono text-[10px] tracking-[0.2em] uppercase bg-foreground text-background hover:bg-foreground/90 shrink-0">
            CONFIGURAR CFDI
          </Button>
        </motion.div>
      </motion.div>

      {/* Charge detail sheet (read-only) */}
      <Sheet open={!!selectedCharge} onOpenChange={(o) => !o && setSelectedCharge(null)}>
        <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-[420px] flex flex-col h-screen overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            {/* Header */}
            <div className="p-8 border-b border-border bg-foreground/[0.02] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Banknote className="h-24 w-24 rotate-12" />
              </div>
              <div className="flex justify-between items-start relative z-10">
                <div>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 border tracking-wider inline-block mb-3 ${
                    selectedCharge?.type === "MEMBRESÍA"
                      ? "border-primary/20 text-primary"
                      : "border-accent/20 text-accent"
                  }`}>
                    {selectedCharge?.type === "MEMBRESÍA" ? "MEMBRESÍA" : "CARGO ADICIONAL"}
                  </span>
                  <h2 className="text-2xl font-display font-bold tracking-tighter">{selectedCharge?.id}</h2>
                  <p className="text-[11px] font-mono text-muted-foreground mt-1">{selectedCharge?.concept}</p>
                </div>
                <span className={`text-[9px] font-mono px-2 py-0.5 border ${
                  selectedCharge?.status === "PAGADO"   ? "text-emerald-500 border-emerald-500/30 bg-emerald-500/5" :
                  selectedCharge?.status === "VENCIDO"  ? "text-destructive border-destructive/30 bg-destructive/5" :
                                                          "text-accent border-accent/30 bg-accent/5"
                }`}>
                  {selectedCharge?.status}
                </span>
              </div>
            </div>

            <div className="p-8 space-y-10">
              {/* Items desglose */}
              <div className="space-y-4">
                <Label className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">DESGLOSE</Label>
                <div className="space-y-3">
                  {selectedCharge?.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-start">
                      <div>
                        <p className="text-[12px] font-display font-bold">{item.description}</p>
                        <p className="text-[9px] font-mono text-muted-foreground/60 mt-0.5">
                          QTY {item.quantity} × ${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <span className="text-[12px] font-mono font-bold tabular-nums">
                        ${item.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t-2 border-foreground flex justify-between items-center">
                  <span className="text-[11px] font-mono text-primary uppercase tracking-widest font-bold">TOTAL MXN</span>
                  <span className="text-3xl font-display font-bold tracking-tight text-primary tabular-nums">
                    ${selectedCharge?.amount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Payment info */}
              {selectedCharge?.status === "PAGADO" && selectedCharge.paymentMethod && (
                <div className="space-y-4">
                  <Label className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">PAGO</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">MÉTODO</p>
                      <p className="text-[11px] font-mono font-bold uppercase">{selectedCharge.paymentMethod}</p>
                    </div>
                    {selectedCharge.stripeTransactionId && (
                      <div>
                        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">TX ID</p>
                        <p className="text-[10px] font-mono opacity-60 tabular-nums">{selectedCharge.stripeTransactionId}</p>
                      </div>
                    )}
                    {selectedCharge.speiReference && (
                      <div>
                        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">REF SPEI</p>
                        <p className="text-[10px] font-mono font-bold">{selectedCharge.speiReference}</p>
                      </div>
                    )}
                    {selectedCharge.receivedBy && (
                      <div>
                        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">RECIBIDO POR</p>
                        <p className="text-[10px] font-mono font-bold">{selectedCharge.receivedBy}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* CTA for pending */}
              {selectedCharge?.status !== "PAGADO" && (
                <div className="space-y-3">
                  <Label className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">CÓMO PAGAR</Label>
                  {selectedCharge?.paymentMethod === "STRIPE" && selectedCharge.stripeLink ? (
                    <a
                      href={selectedCharge.stripeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full h-12 bg-accent text-accent-foreground font-mono text-[10px] tracking-widest hover:bg-accent/90 transition-all"
                    >
                      PAGAR AHORA VÍA STRIPE <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <a
                      href={WHATSAPP_MOCK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full h-12 border border-border text-foreground font-mono text-[10px] tracking-widest hover:bg-foreground hover:text-background transition-all"
                    >
                      COORDINAR CON STAFF (WHATSAPP)
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-border bg-foreground/[0.04]">
            <Button
              onClick={() => setSelectedCharge(null)}
              className="w-full rounded-none h-12 text-[10px] font-mono tracking-[0.3em] bg-foreground text-background hover:bg-foreground/90"
            >
              CERRAR
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
```

- [ ] **Step 5.2 — Run dev server and verify at `/user/pagos`**

```bash
npm run dev
```

Check:
- Header shows "AL CORRIENTE" or "SALDO PENDIENTE: $X" based on mock data
- Charge list shows all charges for Octavio Cuadras (membresías + cargos)
- Type badges distinguish MEMBRESÍA vs CARGO ADICIONAL
- Click on a charge opens a read-only detail sheet
- PENDIENTE + STRIPE shows "PAGAR AHORA" link
- PENDIENTE + SPEI/EFECTIVO shows "COORDINAR CON STAFF"

- [ ] **Step 5.3 — Verify at `/finanzas`**

Check:
- 4 KPIs visible: MRR | Cargos MTD | Cuentas por cobrar | Top Estudio
- "NUEVO CARGO" button opens the creation sheet
- All 4 preset members appear in the artista dropdown
- Creating a charge adds it to the list
- Click on any charge opens detail sheet
- Changing status to PAGADO reveals the payment recording section
- STRIPE / SPEI / EFECTIVO each show their own fields

- [ ] **Step 5.4 — Verify light + dark mode**

Toggle theme at both `/finanzas` and `/user/pagos`. Check:
- No hardcoded dark colors visible in light mode
- All borders, text, backgrounds adapt correctly
- Badges remain readable in both modes

- [ ] **Step 5.5 — Commit**

```bash
git add src/pages/user/UserPagos.tsx
git commit -m "feat: rewrite UserPagos with unified charge list and payment CTAs"
```

---

## Final Verification

- [ ] Run full test suite: `npx vitest run`
- [ ] All tests pass (especially `finanzasStore.test.ts`)
- [ ] Light mode + dark mode visual check at `/finanzas` and `/user/pagos`
- [ ] Creating a new additional charge at `/finanzas` and verifying it appears at `/user/pagos` for the same artist
- [ ] Final commit:

```bash
git add -A
git commit -m "feat: complete cobros adicionales system — store, admin UI, artist portal"
```
