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
  receivedDate?:        string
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
    if (!raw) return [...SEED_CHARGES]
    return JSON.parse(raw) as Charge[]
  } catch {
    return [...SEED_CHARGES]
  }
}

/** Like loadCharges but returns [] instead of SEED_CHARGES when no key exists.
 *  Used by write operations so seed data is not persisted on first write. */
function loadStoredCharges(): Charge[] {
  try {
    const raw = localStorage.getItem(CHARGES_KEY)
    if (!raw) return []
    return JSON.parse(raw) as Charge[]
  } catch {
    return []
  }
}

function saveCharges(charges: Charge[]): void {
  localStorage.setItem(CHARGES_KEY, JSON.stringify(charges))
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function nowStr(): string {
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
  const charges = loadStoredCharges()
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
  if (prev.status === "PAGADO") return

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
    receivedDate:        data.receivedDate,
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
