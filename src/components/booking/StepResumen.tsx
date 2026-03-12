// src/components/booking/StepResumen.tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Booking } from "@/lib/bookingTypes"
import { MONTHLY_HOUR_LIMIT } from "@/lib/bookingTypes"
import { getMemberMonthlyHours } from "@/lib/bookingStore"
import { formatDateES, formatHour } from "@/lib/bookingTypes"
import { mockMembers } from "@/pages/Miembros"
import type { Member } from "@/pages/Miembros"

interface StepResumenProps {
  booking: Omit<Booking, "id" | "qrPayload" | "createdAt" | "activatedAt" | "closedAt">
  selectedMemberId: string
  onMemberChange: (memberId: string, memberName: string) => void
  onConfirm: () => void
  onBack: () => void
  readonlyMember?: boolean
}

export default function StepResumen({
  booking,
  selectedMemberId,
  onMemberChange,
  onConfirm,
  onBack,
  readonlyMember = false,
}: StepResumenProps) {
  const yearMonth = new Date().toISOString().slice(0, 7)
  const hoursUsed = getMemberMonthlyHours(selectedMemberId, yearMonth)

  const sessionHours = booking.duration ?? 0
  const hoursAfter   = hoursUsed + sessionHours
  const extraHours   = Math.max(0, hoursAfter - MONTHLY_HOUR_LIMIT)
  const extraCost    = extraHours * booking.hourlyRate

  // Bar reflects post-session state so the member can see impact before confirming
  const hoursPercent = Math.min((hoursAfter / MONTHLY_HOUR_LIMIT) * 100, 100)
  const barColor =
    hoursAfter > MONTHLY_HOUR_LIMIT ? "#ff4444" :
    hoursAfter > 35                 ? "#f7a746" :
    "#22c55e"

  const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      padding: "10px 0",
      borderBottom: "1px solid rgba(255,255,255,0.07)",
      fontFamily: "monospace",
    }}>
      <span style={{ fontSize: 11, color: "rgba(248,252,253,0.4)", letterSpacing: "0.15em" }}>{label}</span>
      <span style={{ fontSize: 13, color: "#f8fcfd" }}>{value}</span>
    </div>
  )

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ fontSize: 11, color: "rgba(248,252,253,0.5)", fontFamily: "monospace", letterSpacing: "0.2em" }}>
        RESUMEN DE RESERVA
      </div>

      {/* Member selector / static name */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <label style={{ fontSize: 10, fontFamily: "monospace", letterSpacing: "0.15em", color: "rgba(248,252,253,0.4)" }}>
          MIEMBRO
        </label>
        {readonlyMember ? (
          <div style={{
            padding: "10px 12px",
            border: "1px solid rgba(255,255,255,0.12)",
            fontFamily: "monospace",
            fontSize: 13,
            color: "#f8fcfd",
            background: "rgba(255,255,255,0.03)",
          }}>
            {booking.memberName}
          </div>
        ) : (
          <Select
            value={selectedMemberId}
            onValueChange={(id) => {
              const m = mockMembers.find((m: Member) => m.id === id)
              if (m) onMemberChange(m.id, m.name)
            }}
          >
            <SelectTrigger style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)", color: "#f8fcfd", fontFamily: "monospace", fontSize: 13 }}>
              <SelectValue placeholder="Selecciona un miembro" />
            </SelectTrigger>
            <SelectContent style={{ background: "#000b13", border: "1px solid rgba(255,255,255,0.15)" }}>
              {mockMembers.map((m: Member) => (
                <SelectItem key={m.id} value={m.id} style={{ color: "#f8fcfd", fontFamily: "monospace", fontSize: 12 }}>
                  {m.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Booking details */}
      <div>
        <Row label="MODO" value={booking.mode === "reserva" ? "RESERVA PRE-AGENDADA" : "SESIÓN LIBRE"} />
        <Row label="ESTUDIO" value={booking.studioId} />
        {booking.mode === "reserva" && (
          <>
            <Row label="FECHA" value={formatDateES(booking.date)} />
            <Row label="HORA" value={
              booking.startHour !== null && booking.duration !== null
                ? `${formatHour(booking.startHour)} — ${formatHour(booking.startHour + booking.duration)}`
                : "—"
            } />
            <Row label="DURACIÓN" value={`${booking.duration ?? 0} HRS`} />
          </>
        )}
        <Row label="INVITADOS" value={booking.guests.length} />
      </div>

      {/* Monthly hours bar */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "monospace", fontSize: 11 }}>
          <span style={{ color: "rgba(248,252,253,0.4)", letterSpacing: "0.15em" }}>HORAS MENSUALES</span>
          <span style={{ color: barColor }}>{hoursAfter} / {MONTHLY_HOUR_LIMIT} HRS</span>
        </div>
        <div style={{ height: 6, background: "rgba(255,255,255,0.1)", position: "relative" }}>
          <div style={{ position: "absolute", left: 0, top: 0, height: "100%", width: `${hoursPercent}%`, background: barColor, transition: "width 0.3s" }} />
        </div>
      </div>

      {/* Extra cost warning */}
      {extraCost > 0 && (
        <div style={{
          padding: "16px",
          border: "1px solid rgba(247,167,70,0.4)",
          background: "rgba(247,167,70,0.06)",
          fontFamily: "monospace",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 11, color: "#f7a746", letterSpacing: "0.15em" }}>COSTO ADICIONAL</span>
            <span style={{ fontSize: 11, color: "rgba(248,252,253,0.5)" }}>
              {extraHours}h excedente × ${booking.hourlyRate}/hr
            </span>
          </div>
          <span style={{ fontSize: 20, color: "#f7a746", fontWeight: "bold" }}>
            ${extraCost.toLocaleString("es-MX")}
          </span>
        </div>
      )}

      {/* Nav */}
      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        <NavBtn onClick={onBack}>← ATRÁS</NavBtn>
        <NavBtn onClick={onConfirm} primary disabled={!selectedMemberId}>
          CONFIRMAR RESERVA
        </NavBtn>
      </div>
    </div>
  )
}

function NavBtn({ onClick, children, primary = false, disabled = false }: { onClick: () => void; children: React.ReactNode; primary?: boolean; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "12px 24px",
        border: `1px solid ${disabled ? "rgba(255,255,255,0.1)" : primary ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
        background: "transparent",
        color: disabled ? "rgba(248,252,253,0.2)" : primary ? "#f7a746" : "#f8fcfd",
        fontSize: 11,
        fontFamily: "monospace",
        letterSpacing: "0.15em",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  )
}
