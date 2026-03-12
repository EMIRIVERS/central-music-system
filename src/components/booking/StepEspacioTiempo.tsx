// src/components/booking/StepEspacioTiempo.tsx
import { useState } from "react"
import { motion } from "framer-motion"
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
  isMember?: boolean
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

function fmtH(h: number) {
  return `${String(h).padStart(2, "0")}:00`
}

function isoToDateStr(date: Date): string {
  return date.toISOString().slice(0, 10)
}

// DayPicker styles using CSS variables — adapts to light/dark
const rdpStyles = {
  caption:   { color: "hsl(var(--foreground))", fontFamily: "'Apercu Mono Pro', monospace", fontSize: 12 },
  day:       { color: "hsl(var(--foreground))", fontFamily: "'Apercu Mono Pro', monospace" },
  head_cell: { color: "hsl(var(--muted-foreground))", fontFamily: "'Apercu Mono Pro', monospace", fontSize: 10, letterSpacing: "0.12em" },
  nav_button:{ color: "hsl(var(--foreground))" },
}
const rdpModifiers = {
  selected: { background: "hsl(var(--accent))", color: "hsl(var(--accent-foreground))", borderRadius: 0 },
  today:    { border: "1px solid hsl(var(--accent) / 0.5)", borderRadius: 0 },
  busy:     { border: "1px solid hsl(var(--destructive) / 0.6)", color: "hsl(var(--destructive))", borderRadius: 0 },
}

export default function StepEspacioTiempo({
  mode, studioId, date, startHour, duration,
  isMember = true,
  onStudioSelect, onDateSelect, onSlotSelect, onNext, onBack,
}: StepEspacioTiempoProps) {
  const [filterMode, setFilterMode] = useState<FilterMode>("dia")

  // ── Libre mode: studio only ─────────────────────────────────────────────
  if (mode === "libre") {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-6">
        <SLabel>SELECCIONA EL ESTUDIO</SLabel>
        <StudioGrid selected={studioId} onSelect={onStudioSelect} isMember={isMember} />
        <div className="flex gap-3 pt-2">
          <NavBtn onClick={onBack}>← ATRÁS</NavBtn>
          <NavBtn onClick={onNext} primary disabled={!studioId}>CONTINUAR →</NavBtn>
        </div>
      </motion.div>
    )
  }

  // ── Reserva: date + studio both selected → slot picker ──────────────────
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
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-6">
        <div className="text-[11px] font-mono text-muted-foreground tracking-[0.15em]">
          {studioId} / {date} — SELECCIONA HORARIO
        </div>

        {/* Hour grid */}
        <div className="flex flex-wrap gap-1.5">
          {START_HOURS.map((h) => {
            const isTaken    = takenSlots.includes(h)
            const isSelected = startHour !== null && duration !== null && h >= startHour && h < startHour + duration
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
                className={[
                  "w-16 h-10 text-[11px] font-mono border transition-all duration-150",
                  isTaken    ? "border-destructive/30 bg-destructive/10 text-destructive/50 cursor-not-allowed" :
                  isSelected ? "border-accent bg-accent/10 text-accent" :
                               "border-border text-foreground/70 hover:border-foreground/40 hover:text-foreground cursor-pointer",
                ].join(" ")}
              >
                {fmtH(h)}
              </button>
            )
          })}
        </div>

        {/* Duration controls */}
        {startHour !== null && (
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-mono text-muted-foreground tracking-[0.15em]">DURACIÓN</span>
            <button
              onClick={() => duration && duration > 1 && onSlotSelect(startHour, duration - 1)}
              className="w-8 h-8 border border-border text-foreground/70 hover:border-foreground/40 hover:text-foreground flex items-center justify-center font-mono text-base transition-colors cursor-pointer"
            >−</button>
            <span className="text-base font-mono text-accent w-8 text-center tabular-nums">
              {duration ?? 1}h
            </span>
            <button
              onClick={() => {
                const d = (duration ?? 1) + 1
                if (startHour + d <= 21) onSlotSelect(startHour, d)
              }}
              className="w-8 h-8 border border-border text-foreground/70 hover:border-foreground/40 hover:text-foreground flex items-center justify-center font-mono text-base transition-colors cursor-pointer"
            >+</button>
            {duration !== null && (
              <span className="text-[11px] font-mono text-muted-foreground tabular-nums">
                {fmtH(startHour)} — {fmtH(startHour + duration)}
              </span>
            )}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <NavBtn onClick={() => { onDateSelect(""); onStudioSelect(null as unknown as StudioId) }}>← CAMBIAR</NavBtn>
          <NavBtn onClick={onNext} primary disabled={!canContinue}>CONTINUAR →</NavBtn>
        </div>
      </motion.div>
    )
  }

  // ── Reserva: browse view (tabs) ──────────────────────────────────────────
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="space-y-6">
      {/* Tab toggle */}
      <div className="flex border-b border-border">
        {(["dia", "estudio"] as FilterMode[]).map((fm) => (
          <button
            key={fm}
            onClick={() => setFilterMode(fm)}
            className={[
              "px-6 py-2.5 text-[11px] font-mono tracking-[0.15em] border-b-2 -mb-px transition-colors duration-200 cursor-pointer",
              filterMode === fm
                ? "border-accent text-accent"
                : "border-transparent text-muted-foreground hover:text-foreground",
            ].join(" ")}
          >
            {fm === "dia" ? "POR DÍA" : "POR ESTUDIO"}
          </button>
        ))}
      </div>

      {filterMode === "dia" ? (
        <PorDiaView date={date} studioId={studioId} isMember={isMember} onDateSelect={onDateSelect} onStudioSelect={onStudioSelect} onBack={onBack} />
      ) : (
        <PorEstudioView date={date} studioId={studioId} onDateSelect={onDateSelect} onStudioSelect={onStudioSelect} onBack={onBack} />
      )}
    </motion.div>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function SLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] font-mono text-muted-foreground tracking-[0.2em] uppercase">
      {children}
    </span>
  )
}

function StudioGrid({ selected, onSelect, isMember = true }: { selected: StudioId | null; onSelect: (id: StudioId) => void; isMember?: boolean }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {STUDIO_IDS.map((id) => {
        const isLocked   = id === "ROJO" && !isMember
        const isSelected = selected === id
        return (
          <button
            key={id}
            onClick={() => !isLocked && onSelect(id)}
            disabled={isLocked}
            className={[
              "p-5 flex items-center justify-between border transition-all duration-150",
              isLocked   ? "border-border/40 text-foreground/25 cursor-not-allowed" :
              isSelected ? "border-accent bg-accent/10 text-accent" :
                           "border-border text-foreground hover:border-foreground/40 cursor-pointer",
            ].join(" ")}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-2.5 h-2.5 flex-shrink-0"
                style={{ background: STUDIO_COLORS[id], border: id === "NEGRO" ? "1px solid rgba(128,128,128,0.5)" : "none" }}
              />
              <span className="text-[13px] font-mono tracking-[0.08em]">{id}</span>
            </div>
            {isLocked && <Lock size={11} className="text-foreground/30" />}
          </button>
        )
      })}
    </div>
  )
}

function PorDiaView({ date, studioId, isMember = true, onDateSelect, onStudioSelect, onBack }: {
  date: string; studioId: StudioId | null; isMember?: boolean
  onDateSelect: (d: string) => void; onStudioSelect: (s: StudioId) => void; onBack: () => void
}) {
  const selectedDate = date ? new Date(date + "T12:00:00") : undefined

  if (!date) {
    return (
      <div className="space-y-4">
        <SLabel>SELECCIONA UNA FECHA</SLabel>
        <DayPicker
          mode="single"
          selected={selectedDate}
          onSelect={(d) => d && onDateSelect(isoToDateStr(d))}
          fromDate={new Date()}
          styles={rdpStyles}
          modifiersStyles={rdpModifiers}
        />
        <NavBtn onClick={onBack}>← ATRÁS</NavBtn>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <SLabel>DISPONIBILIDAD — {date}</SLabel>
      <div className="space-y-2">
        {STUDIO_IDS.map((id) => {
          const isLocked = id === "ROJO" && !isMember
          const bookings = getBookingsForDateAndStudio(date, id)
            .filter((b) => b.startHour !== null && b.duration !== null && b.status !== "cancelada" && b.status !== "completada")
          return (
            <button
              key={id}
              onClick={() => !isLocked && onStudioSelect(id)}
              disabled={isLocked}
              className={[
                "w-full p-3.5 flex flex-col gap-2 border text-left transition-all duration-150",
                isLocked   ? "border-border/40 text-foreground/30 cursor-not-allowed" :
                studioId === id ? "border-accent bg-accent/5 cursor-pointer" :
                                  "border-border hover:border-foreground/30 cursor-pointer",
              ].join(" ")}
            >
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 flex-shrink-0" style={{ background: STUDIO_COLORS[id] }} />
                <span className="text-[12px] font-mono tracking-[0.1em] text-foreground">{id}</span>
              </div>
              <div className="flex gap-0.5 h-2">
                {START_HOURS.map((h) => {
                  const taken = bookings.some((b) => h >= b.startHour! && h < b.startHour! + b.duration!)
                  return <div key={h} className={`flex-1 ${taken ? "bg-destructive/50" : "bg-emerald-500/40"}`} />
                })}
              </div>
            </button>
          )
        })}
      </div>
      <NavBtn onClick={() => onDateSelect("")}>← CAMBIAR FECHA</NavBtn>
    </div>
  )
}

function PorEstudioView({ date, studioId, onDateSelect, onStudioSelect, onBack }: {
  date: string; studioId: StudioId | null
  onDateSelect: (d: string) => void; onStudioSelect: (s: StudioId) => void; onBack: () => void
}) {
  if (!studioId) {
    return (
      <div className="space-y-4">
        <SLabel>SELECCIONA EL ESTUDIO</SLabel>
        <StudioGrid selected={null} onSelect={onStudioSelect} />
        <NavBtn onClick={onBack}>← ATRÁS</NavBtn>
      </div>
    )
  }

  const today          = new Date()
  const studioBookings = getBookingsForStudio(studioId)
  const busyDates      = new Set(
    studioBookings
      .filter((b) => b.status !== "cancelada" && b.status !== "completada")
      .map((b) => b.date)
  )
  const selectedDate = date ? new Date(date + "T12:00:00") : undefined

  return (
    <div className="space-y-4">
      <SLabel>ESTUDIO {studioId} — SELECCIONA FECHA</SLabel>
      <DayPicker
        mode="single"
        selected={selectedDate}
        onSelect={(d) => d && onDateSelect(isoToDateStr(d))}
        fromDate={today}
        modifiers={{ busy: (d) => busyDates.has(isoToDateStr(d)) }}
        styles={rdpStyles}
        modifiersStyles={rdpModifiers}
      />
      <NavBtn onClick={() => onStudioSelect(null as unknown as StudioId)}>← CAMBIAR ESTUDIO</NavBtn>
    </div>
  )
}

function NavBtn({ onClick, children, primary = false, disabled = false }: {
  onClick: () => void; children: React.ReactNode; primary?: boolean; disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={[
        "px-6 py-3 text-[11px] font-mono tracking-[0.15em] border transition-all duration-200",
        primary
          ? disabled
            ? "border-accent/20 text-accent/30 cursor-not-allowed"
            : "border-accent text-accent hover:bg-accent/10 cursor-pointer"
          : "border-border text-foreground/70 hover:border-foreground/40 hover:text-foreground cursor-pointer",
      ].join(" ")}
    >
      {children}
    </button>
  )
}
