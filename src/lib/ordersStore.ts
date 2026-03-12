// src/lib/ordersStore.ts

import { nowStr } from "@/lib/finanzasStore"

// ── Types ─────────────────────────────────────────────────────────────────────

export type OrderStatus =
  | "SOLICITADO"
  | "RECIBIDO"
  | "EN_PROCESO"
  | "ENTREGADO"
  | "COMPLETADO"
  | "CANCELADO"

export interface OrderEvent {
  status: OrderStatus
  date: string        // "YYYY-MM-DD HH:mm"
  actor: "admin" | "artist"
  note?: string
}

export interface Order {
  id: string           // "ORD-001"
  client: string       // artist name
  concept: string
  description?: string
  assignedTo?: string
  status: OrderStatus
  createdAt: string    // ISO "YYYY-MM-DD"
  dueDate?: string     // ISO "YYYY-MM-DD"
  chargeId?: string    // optional link to finanzasStore charge
  deliveryNote?: string
  timeline: OrderEvent[]
  notes?: string       // admin-only internal notes
}

// ── Seed Data ─────────────────────────────────────────────────────────────────

const SEED_ORDERS: Order[] = [
  {
    id: "ORD-001",
    client: "Octavio Cuadras",
    concept: "Masterización álbum completo",
    description: "8 tracks, referencias entregadas. Formato 24-bit/96kHz.",
    assignedTo: "Ing. Ramírez",
    status: "EN_PROCESO",
    createdAt: "2026-03-01",
    dueDate: "2026-03-20",
    chargeId: "CHG-001",
    timeline: [
      { status: "SOLICITADO", date: "2026-03-01 10:00", actor: "admin" },
      { status: "RECIBIDO",   date: "2026-03-01 11:30", actor: "admin", note: "Archivos WAV recibidos en Drive." },
      { status: "EN_PROCESO", date: "2026-03-03 09:00", actor: "admin", note: "Iniciando mastering track 1/8." },
    ],
  },
  {
    id: "ORD-002",
    client: "Octavio Cuadras",
    concept: "Mezcla profesional — Sencillo 'Luna Llena'",
    assignedTo: "Ing. Ramírez",
    status: "ENTREGADO",
    createdAt: "2026-03-05",
    dueDate: "2026-03-12",
    deliveryNote: "Mezcla + stems entregados en Drive. Escucha y confirma recepción.",
    timeline: [
      { status: "SOLICITADO", date: "2026-03-05 11:00", actor: "admin" },
      { status: "RECIBIDO",   date: "2026-03-05 12:00", actor: "admin" },
      { status: "EN_PROCESO", date: "2026-03-06 10:00", actor: "admin" },
      { status: "ENTREGADO",  date: "2026-03-10 16:00", actor: "admin", note: "Link Drive compartido por WhatsApp." },
    ],
  },
  {
    id: "ORD-003",
    client: "Onyx OD",
    concept: "Grabación de voz — EP Track 3",
    assignedTo: "Sala Beige",
    status: "COMPLETADO",
    createdAt: "2026-03-07",
    dueDate: "2026-03-09",
    deliveryNote: "Stems de voz entregados. Sesión completada sin revisiones.",
    timeline: [
      { status: "SOLICITADO", date: "2026-03-07 09:00", actor: "admin" },
      { status: "RECIBIDO",   date: "2026-03-07 09:30", actor: "admin" },
      { status: "EN_PROCESO", date: "2026-03-09 14:00", actor: "admin" },
      { status: "ENTREGADO",  date: "2026-03-09 20:00", actor: "admin", note: "Stems enviados por Drive." },
      { status: "COMPLETADO", date: "2026-03-10 08:00", actor: "artist" },
    ],
  },
  {
    id: "ORD-004",
    client: "Alak",
    concept: "Producción / Arreglos musicales",
    description: "Arreglos de cuerdas para 3 tracks del EP. Estilo orquestal moderno.",
    status: "SOLICITADO",
    createdAt: "2026-03-11",
    timeline: [
      { status: "SOLICITADO", date: "2026-03-11 10:00", actor: "admin" },
    ],
    notes: "Revisar referencias de Kanye West — MBDTF era.",
  },
]

// ── Persistence ───────────────────────────────────────────────────────────────

const ORDERS_KEY = "1640_orders"

/** For reads: returns SEED_ORDERS when key is absent */
function loadOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY)
    if (!raw) return [...SEED_ORDERS]
    return JSON.parse(raw) as Order[]
  } catch {
    return [...SEED_ORDERS]
  }
}

/** For writes: returns [] when key is absent (prevents seed pollution in tests) */
function loadStoredOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY)
    if (!raw) return []
    return JSON.parse(raw) as Order[]
  } catch {
    return []
  }
}

function saveOrders(orders: Order[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders))
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function generateOrderId(): string {
  const num = String(Math.floor(Math.random() * 9000) + 1000)
  return `ORD-${num}`
}

/** Returns the next logical status after current, or null if terminal.
 *  Artists can advance ENTREGADO → COMPLETADO (confirmation of delivery).
 *  Admins cannot advance past ENTREGADO — only the artist can confirm receipt. */
export function nextStatus(
  status: OrderStatus,
  actor: "admin" | "artist" = "admin"
): OrderStatus | null {
  if (actor === "artist" && status === "ENTREGADO") return "COMPLETADO"
  const flow: OrderStatus[] = ["SOLICITADO", "RECIBIDO", "EN_PROCESO", "ENTREGADO"]
  const idx = flow.indexOf(status)
  if (idx === -1 || idx === flow.length - 1) return null
  return flow[idx + 1]
}

/** Ordered list of statuses for progress visualization (excludes CANCELADO) */
export const STATUS_FLOW: OrderStatus[] = [
  "SOLICITADO",
  "RECIBIDO",
  "EN_PROCESO",
  "ENTREGADO",
  "COMPLETADO",
]

// ── Public API ────────────────────────────────────────────────────────────────

export function getOrders(): Order[] {
  return loadOrders()
}

export function getOrdersByClient(client: string): Order[] {
  return loadOrders().filter((o) => o.client === client)
}

export function createOrder(order: Order): { ok: boolean; error?: string } {
  if (!order.client)  return { ok: false, error: "Cliente requerido" }
  if (!order.concept) return { ok: false, error: "Concepto requerido" }
  const orders = loadStoredOrders()
  orders.unshift(order)
  saveOrders(orders)
  return { ok: true }
}

export function advanceOrderStatus(
  id: string,
  actor: "admin" | "artist" = "admin",
  note?: string
): void {
  const orders = loadOrders()
  const idx = orders.findIndex((o) => o.id === id)
  if (idx === -1) return
  const order = orders[idx]
  const next = nextStatus(order.status, actor)
  if (!next) return

  const event: OrderEvent = { status: next, date: nowStr(), actor, note }
  const updates: Partial<Order> = {
    status: next,
    timeline: [...order.timeline, event],
    ...(next === "ENTREGADO" && note ? { deliveryNote: note } : {}),
  }
  orders[idx] = { ...order, ...updates }
  saveOrders(orders)
}

export function cancelOrder(id: string, note?: string, actor: "admin" | "artist" = "admin"): void {
  const orders = loadOrders()
  const idx = orders.findIndex((o) => o.id === id)
  if (idx === -1) return
  const order = orders[idx]
  if (order.status === "CANCELADO" || order.status === "COMPLETADO") return
  const event: OrderEvent = { status: "CANCELADO", date: nowStr(), actor, note }
  orders[idx] = { ...order, status: "CANCELADO", timeline: [...order.timeline, event] }
  saveOrders(orders)
}

export function updateOrderNotes(id: string, notes: string): void {
  const orders = loadOrders()
  const idx = orders.findIndex((o) => o.id === id)
  if (idx === -1) return
  orders[idx] = { ...orders[idx], notes }
  saveOrders(orders)
}

// ── Analytics helpers ─────────────────────────────────────────────────────────

export const ACTIVE_STATUSES: OrderStatus[] = ["SOLICITADO", "RECIBIDO", "EN_PROCESO", "ENTREGADO"]

export function getActiveCount(): number {
  return loadOrders().filter((o) => ACTIVE_STATUSES.includes(o.status)).length
}

export function getCompletedMTD(yearMonth: string): number {
  return loadOrders().filter((o) => {
    if (o.status !== "COMPLETADO") return false
    const completedEvent = [...o.timeline].reverse().find((e) => e.status === "COMPLETADO")
    return completedEvent ? completedEvent.date.startsWith(yearMonth) : false
  }).length
}

export function getOverdueCount(): number {
  const today = new Date().toISOString().substring(0, 10)
  return loadOrders().filter(
    (o) => ACTIVE_STATUSES.includes(o.status) && o.dueDate && o.dueDate < today
  ).length
}
