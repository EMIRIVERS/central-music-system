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
