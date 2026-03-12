// src/components/booking/StepEspacioTiempo.tsx
import { useState } from "react"
import { Lock } from "lucide-react"
import { DayPicker } from "react-day-picker"
import "react-day-picker/dist/style.css"
import type { SessionMode, StudioId } from "@/lib/bookingTypes"
import { STUDIO_IDS } from "@/lib/bookingTypes"
import { getBookingsForDateAndStudio, getBookingsForStudio } from "@/lib/bookingStore"

interface StepEspacioTiempoProps {
  mode: SessionMode
  studioId: StudioId | null
  date: string
  startHour: number | null
  duration: number | null
  isMember?: boolean            // false = lock ROJO (default: true for admin wizard)
  onStudioSelect: (id: StudioId) => void
  onDateSelect: (date: string) => void
  onSlotSelect: (startHour: number, duration: number) => void
  onNext: () => void
  onBack: () => void
}

type FilterMode = "dia" | "estudio"

const STUDIO_COLORS: Record<StudioId, string> = {
  BEIGE:   "#D4C5A9",
  NEGRO:   "#666",
  BLANCO:  "#ccc",
  PODCAST: "#888",
  VERDE:   "#22c55e",
  ROJO:    "#ef4444",
}

const START_HOURS = Array.from({ length: 13 }, (_, i) => i + 8) // 8..20

function formatHourBlock(h: number) {
  return `${String(h).padStart(2, "0")}:00`
}

function isoToDateStr(date: Date): string {
  return date.toISOString().slice(0, 10)
}

export default function StepEspacioTiempo({
  mode,
  studioId,
  date,
  startHour,
  duration,
  isMember = true,
  onStudioSelect,
  onDateSelect,
  onSlotSelect,
  onNext,
  onBack,
}: StepEspacioTiempoProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>("dia")

  // ── Libre mode ──────────────────────────────────────────────────────────
  if (mode === "libre") {
    return (
      <div className="flex flex-col gap-6">
        <Label>SELECCIONA EL ESTUDIO</Label>
        <StudioGrid
          selected={studioId}
          onSelect={onStudioSelect}
          isMember={isMember}
        />
        <NavButtons
          canContinue={!!studioId}
          onNext={onNext}
          onBack={onBack}
        />
      </div>
    )
  }

  // ── Reserva mode ────────────────────────────────────────────────────────

  // When a date+studio are both chosen, show slot picker
  if (date && studioId) {
    const takenSlots = getBookingsForDateAndStudio(date, studioId)
      .filter((b) => b.startHour !== null && b.duration !== null && b.status !== "cancelada" && b.status !== "completada")
      .flatMap((b) => {
        const slots: number[] = []
        for (let h = b.startHour!; h < b.startHour! + b.duration!; h++) slots.push(h)
        return slots
      })

    const canContinue = startHour !== null && duration !== null && duration > 0

    return (
      <div className="flex flex-col gap-6">
        <div style={{ fontSize: 11, color: "rgba(248,252,253,0.5)", fontFamily: "monospace", letterSpacing: "0.15em" }}>
          {studioId} / {date} — SELECCIONA HORARIO
        </div>

        {/* Hour grid */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {START_HOURS.map((h) => {
            const isTaken   = takenSlots.includes(h)
            const isSelected = startHour !== null && duration !== null &&
              h >= startHour && h < startHour + duration
            return (
              <button
                key={h}
                disabled={isTaken}
                onClick={() => {
                  if (startHour === null) {
                    onSlotSelect(h, 1)
                  } else if (h > startHour) {
                    onSlotSelect(startHour, h - startHour)
                  } else {
                    onSlotSelect(h, 1)
                  }
                }}
                style={{
                  width: 64,
                  height: 40,
                  border: `1px solid ${isTaken ? "rgba(255,68,68,0.4)" : isSelected ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
                  background: isTaken ? "rgba(255,68,68,0.08)" : isSelected ? "rgba(247,167,70,0.12)" : "transparent",
                  color: isTaken ? "rgba(255,68,68,0.5)" : isSelected ? "#f7a746" : "rgba(248,252,253,0.7)",
                  fontSize: 11,
                  fontFamily: "monospace",
                  cursor: isTaken ? "not-allowed" : "pointer",
                }}
              >
                {formatHourBlock(h)}
              </button>
            )
          })}
        </div>

        {/* Duration controls */}
        {startHour !== null && (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(248,252,253,0.5)" }}>DURACIÓN</span>
            <button
              onClick={() => duration && duration > 1 && onSlotSelect(startHour, duration - 1)}
              style={spinnerBtnStyle}
            >−</button>
            <span style={{ fontSize: 16, fontFamily: "monospace", color: "#f7a746", width: 32, textAlign: "center" }}>
              {duration ?? 1}h
            </span>
            <button
              onClick={() => {
                const d = (duration ?? 1) + 1
                if (startHour + d <= 21) onSlotSelect(startHour, d)
              }}
              style={spinnerBtnStyle}
            >+</button>
            {startHour !== null && duration !== null && (
              <span style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(248,252,253,0.5)" }}>
                {formatHourBlock(startHour)} — {formatHourBlock(startHour + duration)}
              </span>
            )}
          </div>
        )}

        <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
          <NavButton onClick={() => { onDateSelect(""); onStudioSelect(null as unknown as StudioId) }} label="← CAMBIAR" />
          <NavButton onClick={onNext} label="CONTINUAR →" disabled={!canContinue} primary />
        </div>
      </div>
    )
  }

  // ── Filter toggle ────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      {/* Toggle */}
      <div style={{ display: "flex", gap: 0, borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
        {(["dia", "estudio"] as FilterMode[]).map((fm) => (
          <button
            key={fm}
            onClick={() => setFilterMode(fm)}
            style={{
              padding: "10px 24px",
              fontSize: 11,
              fontFamily: "monospace",
              letterSpacing: "0.15em",
              border: "none",
              borderBottom: filterMode === fm ? "2px solid #f7a746" : "2px solid transparent",
              background: "transparent",
              color: filterMode === fm ? "#f7a746" : "rgba(248,252,253,0.4)",
              cursor: "pointer",
            }}
          >
            {fm === "dia" ? "POR DÍA" : "POR ESTUDIO"}
          </button>
        ))}
      </div>

      {filterMode === "dia" ? (
        <PorDiaView
          date={date}
          studioId={studioId}
          isMember={isMember}
          onDateSelect={onDateSelect}
          onStudioSelect={onStudioSelect}
          onBack={onBack}
        />
      ) : (
        <PorEstudioView
          date={date}
          studioId={studioId}
          onDateSelect={onDateSelect}
          onStudioSelect={onStudioSelect}
          onBack={onBack}
        />
      )}
    </div>
  )
}

// ── Sub-components ───────────────────────────────────────────────────────────

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ fontSize: 11, letterSpacing: "0.2em", color: "rgba(248,252,253,0.5)", fontFamily: "monospace" }}>
      {children}
    </span>
  )
}

function StudioGrid({
  selected,
  onSelect,
  isMember = true,
}: {
  selected: StudioId | null
  onSelect: (id: StudioId) => void
  isMember?: boolean
}) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
      {STUDIO_IDS.map((id) => {
        const isLocked = id === "ROJO" && !isMember
        return (
          <button
            key={id}
            onClick={() => !isLocked && onSelect(id)}
            disabled={isLocked}
            style={{
              padding: "20px 12px",
              border: `1px solid ${isLocked ? "rgba(255,255,255,0.08)" : selected === id ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
              background: selected === id ? "rgba(247,167,70,0.08)" : "transparent",
              color: isLocked ? "rgba(248,252,253,0.25)" : selected === id ? "#f7a746" : "#f8fcfd",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: isLocked ? "not-allowed" : "pointer",
              fontSize: 13,
              fontFamily: "monospace",
              letterSpacing: "0.1em",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: STUDIO_COLORS[id],
                  border: id === "NEGRO" ? "1px solid rgba(255,255,255,0.4)" : "none",
                  flexShrink: 0,
                }}
              />
              {id}
            </div>
            {isLocked && <Lock size={12} style={{ color: "rgba(248,252,253,0.3)" }} />}
          </button>
        )
      })}
    </div>
  )
}

function PorDiaView({
  date,
  studioId,
  isMember = true,
  onDateSelect,
  onStudioSelect,
  onBack,
}: {
  date: string
  studioId: StudioId | null
  isMember?: boolean
  onDateSelect: (d: string) => void
  onStudioSelect: (s: StudioId) => void
  onBack: () => void
}) {
  const selectedDate = date ? new Date(date + "T12:00:00") : undefined

  if (!date) {
    return (
      <div className="flex flex-col gap-4">
        <Label>SELECCIONA UNA FECHA</Label>
        <div style={{ color: "#f8fcfd" }}>
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={(d) => d && onDateSelect(isoToDateStr(d))}
            fromDate={new Date()}
            styles={{
              caption: { color: "#f8fcfd", fontFamily: "monospace", fontSize: 12 },
              day: { color: "#f8fcfd", fontFamily: "monospace" },
              head_cell: { color: "rgba(248,252,253,0.4)", fontFamily: "monospace", fontSize: 10 },
            }}
            modifiersStyles={{
              selected: { background: "#f7a746", color: "#000b13", borderRadius: 0 },
              today: { border: "1px solid rgba(247,167,70,0.5)", borderRadius: 0 },
            }}
          />
        </div>
        <NavButton onClick={onBack} label="← ATRÁS" />
      </div>
    )
  }

  // Date selected — show studio cards with availability bars
  return (
    <div className="flex flex-col gap-4">
      <Label>DISPONIBILIDAD — {date}</Label>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {STUDIO_IDS.map((id) => {
          const isLocked = id === "ROJO" && !isMember
          const bookings = getBookingsForDateAndStudio(date, id)
            .filter((b) => b.startHour !== null && b.duration !== null && b.status !== "cancelada" && b.status !== "completada")
          return (
            <button
              key={id}
              onClick={() => !isLocked && onStudioSelect(id)}
              disabled={isLocked}
              style={{
                padding: "12px 16px",
                border: `1px solid ${studioId === id ? "#f7a746" : "rgba(255,255,255,0.15)"}`,
                background: studioId === id ? "rgba(247,167,70,0.05)" : "transparent",
                color: "#f8fcfd",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                textAlign: "left",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: STUDIO_COLORS[id] }} />
                <span style={{ fontSize: 12, fontFamily: "monospace", letterSpacing: "0.1em" }}>{id}</span>
              </div>
              {/* Availability bar 08–21 */}
              <div style={{ display: "flex", gap: 2, height: 12 }}>
                {START_HOURS.map((h) => {
                  const taken = bookings.some(
                    (b) => h >= b.startHour! && h < b.startHour! + b.duration!
                  )
                  return (
                    <div
                      key={h}
                      style={{
                        flex: 1,
                        background: taken ? "rgba(255,68,68,0.5)" : "rgba(34,197,94,0.35)",
                        border: "none",
                      }}
                    />
                  )
                })}
              </div>
            </button>
          )
        })}
      </div>
      <NavButton onClick={() => onDateSelect("")} label="← CAMBIAR FECHA" />
    </div>
  )
}

function PorEstudioView({
  date,
  studioId,
  onDateSelect,
  onStudioSelect,
  onBack,
}: {
  date: string
  studioId: StudioId | null
  onDateSelect: (d: string) => void
  onStudioSelect: (s: StudioId) => void
  onBack: () => void
}) {
  if (!studioId) {
    return (
      <div className="flex flex-col gap-4">
        <Label>SELECCIONA EL ESTUDIO</Label>
        <StudioGrid selected={null} onSelect={onStudioSelect} />
        <NavButton onClick={onBack} label="← ATRÁS" />
      </div>
    )
  }

  // Studio selected — show calendar with day modifiers
  const today = new Date()
  const studioBookings = getBookingsForStudio(studioId)

  // Build set of dates that have ANY active booking
  const busyDates = new Set(
    studioBookings
      .filter((b) => b.status !== "cancelada" && b.status !== "completada")
      .map((b) => b.date)
  )

  const selectedDate = date ? new Date(date + "T12:00:00") : undefined

  return (
    <div className="flex flex-col gap-4">
      <Label>ESTUDIO {studioId} — SELECCIONA FECHA</Label>
      <div style={{ color: "#f8fcfd" }}>
        <DayPicker
          mode="single"
          selected={selectedDate}
          onSelect={(d) => d && onDateSelect(isoToDateStr(d))}
          fromDate={today}
          modifiers={{
            busy: (d) => busyDates.has(isoToDateStr(d)),
          }}
          styles={{
            caption: { color: "#f8fcfd", fontFamily: "monospace", fontSize: 12 },
            day: { color: "#f8fcfd", fontFamily: "monospace" },
            head_cell: { color: "rgba(248,252,253,0.4)", fontFamily: "monospace", fontSize: 10 },
          }}
          modifiersStyles={{
            selected: { background: "#f7a746", color: "#000b13", borderRadius: 0 },
            today: { border: "1px solid rgba(247,167,70,0.5)", borderRadius: 0 },
            busy: { border: "1px solid rgba(255,68,68,0.6)", color: "rgba(255,100,100,0.9)", borderRadius: 0 },
          }}
        />
      </div>
      <NavButton onClick={() => onStudioSelect(null as unknown as StudioId)} label="← CAMBIAR ESTUDIO" />
    </div>
  )
}

function NavButtons({
  canContinue,
  onNext,
  onBack,
}: {
  canContinue: boolean
  onNext: () => void
  onBack: () => void
}) {
  return (
    <div style={{ display: "flex", gap: 12 }}>
      <NavButton onClick={onBack} label="← ATRÁS" />
      <NavButton onClick={onNext} label="CONTINUAR →" disabled={!canContinue} primary />
    </div>
  )
}

function NavButton({
  onClick,
  label,
  disabled = false,
  primary = false,
}: {
  onClick: () => void
  label: string
  disabled?: boolean
  primary?: boolean
}) {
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
      {label}
    </button>
  )
}

const spinnerBtnStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  border: "1px solid rgba(255,255,255,0.2)",
  background: "transparent",
  color: "#f8fcfd",
  fontSize: 16,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  // Note: display:flex + align/justify are required so +/− glyphs center in the box
}
