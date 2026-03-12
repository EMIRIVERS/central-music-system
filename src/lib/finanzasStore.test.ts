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

  it("is idempotent — does not add duplicate audit entries if already PAGADO", () => {
    createCharge(makeCharge())
    markAsPaid("CHG-TEST", { method: "EFECTIVO", receivedBy: "Admin" })
    const histLen = getCharges().find((c) => c.id === "CHG-TEST")!.history.length
    markAsPaid("CHG-TEST", { method: "EFECTIVO", receivedBy: "Admin" })
    const histLen2 = getCharges().find((c) => c.id === "CHG-TEST")!.history.length
    expect(histLen2).toBe(histLen)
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
