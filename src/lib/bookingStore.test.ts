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
