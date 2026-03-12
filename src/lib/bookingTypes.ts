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
