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
