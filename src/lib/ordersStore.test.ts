// src/lib/ordersStore.test.ts
import { describe, it, expect, beforeEach } from "vitest"
import {
  getOrders,
  getOrdersByClient,
  createOrder,
  advanceOrderStatus,
  cancelOrder,
  updateOrderNotes,
  getActiveCount,
  getCompletedMTD,
  getOverdueCount,
  nextStatus,
  generateOrderId,
} from "./ordersStore"
import type { Order } from "./ordersStore"

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    id: "ORD-TEST",
    client: "Test Artist",
    concept: "Mezcla profesional",
    status: "SOLICITADO",
    createdAt: "2026-03-11",
    timeline: [{ status: "SOLICITADO", date: "2026-03-11 10:00", actor: "admin" }],
    ...overrides,
  }
}

beforeEach(() => {
  localStorage.removeItem("1640_orders")
})

describe("createOrder", () => {
  it("returns ok:true and stores the order", () => {
    const result = createOrder(makeOrder())
    expect(result.ok).toBe(true)
    expect(getOrders().some((o) => o.id === "ORD-TEST")).toBe(true)
  })

  it("returns error when client is missing", () => {
    const result = createOrder(makeOrder({ client: "" }))
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/cliente/i)
  })

  it("returns error when concept is missing", () => {
    const result = createOrder(makeOrder({ concept: "" }))
    expect(result.ok).toBe(false)
    expect(result.error).toMatch(/concepto/i)
  })

  it("does not pollute seed data — only stored order returned", () => {
    createOrder(makeOrder())
    // After write, localStorage key exists, so seed is bypassed
    const all = getOrders()
    expect(all.length).toBe(1)
    expect(all[0].id).toBe("ORD-TEST")
  })
})

describe("advanceOrderStatus", () => {
  it("advances SOLICITADO → RECIBIDO and appends timeline event", () => {
    createOrder(makeOrder())
    advanceOrderStatus("ORD-TEST", "admin")
    const order = getOrders().find((o) => o.id === "ORD-TEST")!
    expect(order.status).toBe("RECIBIDO")
    expect(order.timeline.length).toBe(2)
    expect(order.timeline[1].actor).toBe("admin")
  })

  it("sets deliveryNote when advancing to ENTREGADO with a note", () => {
    createOrder(makeOrder({ status: "EN_PROCESO", timeline: [
      { status: "SOLICITADO", date: "2026-03-11 10:00", actor: "admin" },
      { status: "RECIBIDO",   date: "2026-03-11 11:00", actor: "admin" },
      { status: "EN_PROCESO", date: "2026-03-11 12:00", actor: "admin" },
    ] }))
    advanceOrderStatus("ORD-TEST", "admin", "Archivos en Drive")
    const order = getOrders().find((o) => o.id === "ORD-TEST")!
    expect(order.status).toBe("ENTREGADO")
    expect(order.deliveryNote).toBe("Archivos en Drive")
  })

  it("does not advance past ENTREGADO for admin (artist must confirm COMPLETADO)", () => {
    createOrder(makeOrder({ status: "ENTREGADO", timeline: [
      { status: "SOLICITADO", date: "2026-03-11 10:00", actor: "admin" },
      { status: "ENTREGADO", date: "2026-03-11 11:00", actor: "admin" },
    ] }))
    advanceOrderStatus("ORD-TEST", "admin")
    const order = getOrders().find((o) => o.id === "ORD-TEST")!
    expect(order.status).toBe("ENTREGADO") // unchanged
    expect(order.timeline.length).toBe(2) // no new event appended — timeline.length should still be 2
  })

  it("allows artist to advance ENTREGADO → COMPLETADO", () => {
    createOrder(makeOrder({ status: "ENTREGADO", timeline: [
      { status: "SOLICITADO", date: "2026-03-11 10:00", actor: "admin" },
      { status: "ENTREGADO", date: "2026-03-11 11:00", actor: "admin" },
    ] }))
    advanceOrderStatus("ORD-TEST", "artist")
    const order = getOrders().find((o) => o.id === "ORD-TEST")!
    expect(order.status).toBe("COMPLETADO")
    expect(order.timeline.at(-1)?.actor).toBe("artist")
  })

  it("does nothing for unknown id", () => {
    createOrder(makeOrder())
    advanceOrderStatus("ORD-NOPE", "admin")
    expect(getOrders().find((o) => o.id === "ORD-TEST")?.status).toBe("SOLICITADO")
  })
})

describe("cancelOrder", () => {
  it("sets status to CANCELADO and appends event", () => {
    createOrder(makeOrder())
    cancelOrder("ORD-TEST", "Cliente canceló")
    const order = getOrders().find((o) => o.id === "ORD-TEST")!
    expect(order.status).toBe("CANCELADO")
    expect(order.timeline.at(-1)?.status).toBe("CANCELADO")
    expect(order.timeline.at(-1)?.note).toBe("Cliente canceló")
    expect(order.timeline.at(-1)?.actor).toBe("admin")
  })

  it("does not cancel a COMPLETADO order", () => {
    createOrder(makeOrder({ status: "COMPLETADO", timeline: [] }))
    cancelOrder("ORD-TEST")
    expect(getOrders().find((o) => o.id === "ORD-TEST")?.status).toBe("COMPLETADO")
  })

  it("does not cancel an already-CANCELADO order", () => {
    createOrder(makeOrder({ status: "CANCELADO", timeline: [
      { status: "CANCELADO", date: "2026-03-11 10:00", actor: "admin" },
    ] }))
    cancelOrder("ORD-TEST")
    const order = getOrders().find((o) => o.id === "ORD-TEST")!
    expect(order.timeline.length).toBe(1) // no new event appended
  })
})

describe("updateOrderNotes", () => {
  it("saves admin notes without adding timeline event", () => {
    createOrder(makeOrder())
    updateOrderNotes("ORD-TEST", "Nota interna del admin")
    const order = getOrders().find((o) => o.id === "ORD-TEST")!
    expect(order.notes).toBe("Nota interna del admin")
    expect(order.timeline.length).toBe(1) // unchanged
  })

  it("does nothing for unknown id", () => {
    createOrder(makeOrder())
    updateOrderNotes("ORD-NOPE", "should not save")
    const order = getOrders().find((o) => o.id === "ORD-TEST")!
    expect(order.notes).toBeUndefined()
  })
})

describe("getOrdersByClient", () => {
  it("returns only orders for the given client", () => {
    createOrder(makeOrder({ id: "ORD-A", client: "Artist A" }))
    createOrder(makeOrder({ id: "ORD-B", client: "Artist B" }))
    const results = getOrdersByClient("Artist A")
    expect(results.length).toBe(1)
    expect(results[0].id).toBe("ORD-A")
  })
})

describe("analytics", () => {
  it("getActiveCount returns count of active orders", () => {
    createOrder(makeOrder({ id: "O1", status: "SOLICITADO", timeline: [] }))
    createOrder(makeOrder({ id: "O2", status: "EN_PROCESO", timeline: [] }))
    createOrder(makeOrder({ id: "O3", status: "COMPLETADO", timeline: [] }))
    expect(getActiveCount()).toBe(2)
  })

  it("getCompletedMTD counts COMPLETADO orders by their completion event date", () => {
    createOrder(makeOrder({
      id: "O1",
      status: "COMPLETADO",
      createdAt: "2026-02-15",
      timeline: [
        { status: "SOLICITADO", date: "2026-02-15 10:00", actor: "admin" },
        { status: "COMPLETADO", date: "2026-03-01 09:00", actor: "artist" },
      ]
    }))
    createOrder(makeOrder({
      id: "O2",
      status: "COMPLETADO",
      createdAt: "2026-02-15",
      timeline: [
        { status: "SOLICITADO", date: "2026-02-15 10:00", actor: "admin" },
        { status: "COMPLETADO", date: "2026-02-28 09:00", actor: "artist" },
      ]
    }))
    // O1 was completed in March, O2 in February
    expect(getCompletedMTD("2026-03")).toBe(1)
    expect(getCompletedMTD("2026-02")).toBe(1)
  })

  it("getOverdueCount counts active orders past dueDate", () => {
    createOrder(makeOrder({ id: "O1", status: "EN_PROCESO", dueDate: "2025-01-01", timeline: [] }))
    createOrder(makeOrder({ id: "O2", status: "EN_PROCESO", dueDate: "2099-12-31", timeline: [] }))
    createOrder(makeOrder({ id: "O3", status: "COMPLETADO", dueDate: "2025-01-01", timeline: [] }))
    expect(getOverdueCount()).toBe(1) // only O1 is active + overdue
  })
})

describe("nextStatus", () => {
  it("returns RECIBIDO after SOLICITADO", () => {
    expect(nextStatus("SOLICITADO")).toBe("RECIBIDO")
  })
  it("returns null for admin at ENTREGADO (artist must confirm)", () => {
    expect(nextStatus("ENTREGADO", "admin")).toBeNull()
  })
  it("returns COMPLETADO for artist at ENTREGADO", () => {
    expect(nextStatus("ENTREGADO", "artist")).toBe("COMPLETADO")
  })
  it("returns null for COMPLETADO", () => {
    expect(nextStatus("COMPLETADO")).toBeNull()
  })
  it("returns null for CANCELADO", () => {
    expect(nextStatus("CANCELADO")).toBeNull()
  })
})

describe("generateOrderId", () => {
  it("generates ORD-XXXX format", () => {
    expect(generateOrderId()).toMatch(/^ORD-\d{4}$/)
  })
})
