// src/pages/StudioKiosk.tsx
import { useState, useEffect, useRef } from "react"
import { motion } from "framer-motion"
import type { Booking } from "@/lib/bookingTypes"
import { getBookings, activateBooking, closeBooking } from "@/lib/bookingStore"

type KioskState = "idle" | "scanning" | "confirming" | "active"

export default function StudioKiosk() {
  const [kioskState, setKioskState] = useState<KioskState>("idle")
  const [scanInput, setScanInput]   = useState("")
  const [scanError, setScanError]   = useState("")
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  // Door & atmosphere (unchanged)
  const [activeDoorStatus,  setActiveDoorStatus]  = useState<"OPEN" | "COLLAB" | "DND">("COLLAB")
  const [activeAtmosphere,  setActiveAtmosphere]   = useState<"FOCUS" | "1640 VIBE" | "CYBERPUNK" | "OFF">("1640 VIBE")

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // ── Timer logic ────────────────────────────────────────────────────────
  const clearTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = null
  }

  const startTimer = (booking: Booking) => {
    clearTimer()
    if (booking.mode === "libre") {
      setElapsedSeconds(0)
      timerRef.current = setInterval(() => setElapsedSeconds((s) => s + 1), 1000)
    } else {
      // Countdown: (startHour + duration) - now
      const end = new Date(`${booking.date}T${String((booking.startHour ?? 0) + (booking.duration ?? 0)).padStart(2, "0")}:00:00`)
      const remaining = Math.max(0, Math.floor((end.getTime() - Date.now()) / 1000))
      setRemainingSeconds(remaining)
      timerRef.current = setInterval(() => setRemainingSeconds((s) => Math.max(0, s - 1)), 1000)
    }
  }

  useEffect(() => () => clearTimer(), [])

  // ── Handlers ───────────────────────────────────────────────────────────

  const handleScan = () => {
    setScanError("")
    const id = scanInput.trim().toUpperCase()
    const booking = getBookings().find((b) => b.id === id)
    if (!booking) {
      setScanError("RESERVA NO ENCONTRADA")
      return
    }
    if (booking.status !== "confirmada") {
      setScanError(`ESTADO INVÁLIDO: ${booking.status.toUpperCase()}`)
      return
    }
    const now = new Date()
    if (new Date(booking.qrPayload.expires_at) < now) {
      setScanError("QR EXPIRADO")
      return
    }
    setActiveBooking(booking)
    setKioskState("confirming")
  }

  const handleConfirmarAcceso = () => {
    if (!activeBooking) return
    activateBooking(activeBooking.id)
    // Re-fetch to get activatedAt
    const updated = getBookings().find((b) => b.id === activeBooking.id)!
    setActiveBooking(updated)
    setKioskState("active")
    startTimer(updated)
  }

  const handleCerrarSesion = () => {
    if (!activeBooking) return
    closeBooking(activeBooking.id)
    clearTimer()
    setActiveBooking(null)
    setScanInput("")
    setScanError("")
    setKioskState("idle")
  }

  const handleDoorStatus = (status: "OPEN" | "COLLAB" | "DND") => {
    setActiveDoorStatus(status)
    console.log(`Mock: Puerta cambiada a [${status}]`)
  }

  const handleAtmosphere = (preset: "FOCUS" | "1640 VIBE" | "CYBERPUNK" | "OFF") => {
    setActiveAtmosphere(preset)
    window.parent.postMessage({ type: "ROOM_HUE", hue: preset }, "*")
    console.log(`Mock: Luces cambiadas a [${preset}]`)
  }

  // ── Formatters ─────────────────────────────────────────────────────────

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  }

  // ── Main area content ──────────────────────────────────────────────────

  const renderMain = () => {
    if (kioskState === "idle") {
      return (
        <div className="flex flex-col items-center justify-center gap-8">
          <div className="text-[clamp(2rem,5vw,4rem)] font-mono font-bold tracking-widest text-[#f8fcfd]/30">
            STUDIO DISPONIBLE
          </div>
          <button
            onClick={() => setKioskState("scanning")}
            className="px-12 py-6 border border-[#f7a746]/70 text-[#f7a746] font-mono text-[16px] tracking-[0.2em] hover:bg-[#f7a746]/5 transition-colors"
          >
            ESCANEAR QR
          </button>
        </div>
      )
    }

    if (kioskState === "scanning") {
      return (
        <div className="flex flex-col items-center justify-center gap-6 w-full max-w-sm">
          <div className="text-[12px] font-mono tracking-[0.2em] text-[#f8fcfd]/50">
            INGRESA O ESCANEA ID DE RESERVA
          </div>
          <input
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === "Enter" && handleScan()}
            placeholder="REV-XXXX"
            autoFocus
            className="w-full bg-transparent border border-[#f8fcfd]/20 text-[#f8fcfd] font-mono text-[20px] tracking-[0.15em] px-6 py-4 text-center outline-none focus:border-[#f7a746]/60"
          />
          {scanError && (
            <div className="text-[#ff4444] font-mono text-[11px] tracking-[0.15em]">{scanError}</div>
          )}
          <div className="flex gap-4">
            <button
              onClick={() => { setKioskState("idle"); setScanInput(""); setScanError("") }}
              className="px-8 py-4 border border-[#f8fcfd]/20 text-[#f8fcfd]/60 font-mono text-[11px] tracking-[0.15em] hover:border-[#f8fcfd]/40 transition-colors"
            >
              CANCELAR
            </button>
            <button
              onClick={handleScan}
              className="px-8 py-4 border border-[#f7a746]/70 text-[#f7a746] font-mono text-[11px] tracking-[0.15em] hover:bg-[#f7a746]/5 transition-colors"
            >
              BUSCAR
            </button>
          </div>
        </div>
      )
    }

    if (kioskState === "confirming" && activeBooking) {
      const b = activeBooking
      return (
        <div className="flex flex-col items-center justify-center gap-6 w-full max-w-md">
          <div className="text-[11px] font-mono tracking-[0.2em] text-[#f8fcfd]/50">VERIFICANDO ACCESO</div>
          <div className="w-full border border-[#f8fcfd]/15 p-6 flex flex-col gap-3">
            <BookingRow label="REF"      value={b.id} />
            <BookingRow label="MIEMBRO"  value={b.memberName} />
            <BookingRow label="ESTUDIO"  value={b.studioId} />
            <BookingRow label="MODO"     value={b.mode === "reserva" ? "RESERVA" : "SESIÓN LIBRE"} />
            {b.mode === "reserva" && b.startHour !== null && b.duration !== null && (
              <BookingRow label="HORA" value={`${String(b.startHour).padStart(2,"0")}:00 — ${String(b.startHour + b.duration).padStart(2,"0")}:00`} />
            )}
            <BookingRow label="INVITADOS" value={String(b.guests.length)} />
          </div>
          <div className="flex gap-4">
            <button
              onClick={() => { setKioskState("idle"); setActiveBooking(null); setScanInput("") }}
              className="px-8 py-4 border border-[#f8fcfd]/20 text-[#f8fcfd]/60 font-mono text-[11px] tracking-[0.15em] hover:border-[#f8fcfd]/40"
            >
              CANCELAR
            </button>
            <button
              onClick={handleConfirmarAcceso}
              className="px-8 py-4 border border-[#22c55e]/70 text-[#22c55e] font-mono text-[14px] tracking-[0.15em] hover:bg-[#22c55e]/5 transition-colors"
            >
              CONFIRMAR ACCESO
            </button>
          </div>
        </div>
      )
    }

    if (kioskState === "active" && activeBooking) {
      const isLibre = activeBooking.mode === "libre"
      const displaySeconds = isLibre ? elapsedSeconds : remainingSeconds
      return (
        <div className="flex flex-col items-center justify-center gap-6">
          <div className="flex items-center gap-4">
            <span className="text-[14px] font-sans font-bold tracking-[0.2em] uppercase text-[#DDDDDD]/70">
              {activeBooking.studioId} // SESIÓN EN CURSO
            </span>
            <motion.div
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-2.5 h-2.5 rounded-full bg-[#f7a746]"
            />
          </div>
          <div className="text-[20px] font-sans font-bold tracking-[0.1em] uppercase">
            {activeBooking.memberName}
          </div>
          <div className="text-[clamp(6rem,12vw,16rem)] font-mono font-bold leading-none tracking-tighter tabular-nums">
            {formatTime(displaySeconds)}
          </div>
          {isLibre && (
            <div className="text-[11px] font-mono tracking-[0.2em] text-[#f8fcfd]/40">TIEMPO TRANSCURRIDO</div>
          )}
          <button
            onClick={handleCerrarSesion}
            className="mt-4 px-12 py-5 border border-[#ff4444]/60 text-[#ff4444] font-mono text-[13px] tracking-[0.15em] hover:bg-[#ff4444]/5 transition-colors"
          >
            CERRAR SESIÓN
          </button>
        </div>
      )
    }

    return null
  }

  // ── Full render ────────────────────────────────────────────────────────

  const headerLabel =
    kioskState === "idle"      ? "STUDIO A // EN ESPERA" :
    kioskState === "scanning"  ? "ESCANEAR QR" :
    kioskState === "confirming"? "VERIFICANDO ACCESO" :
    `${activeBooking?.studioId ?? "STUDIO A"} // SESIÓN EN CURSO`

  return (
    <div className="h-screen w-screen flex flex-col bg-[#000b13] text-white overflow-hidden selection:bg-[#1036e7] selection:text-white">
      {/* Header */}
      <header className="flex justify-between items-center px-12 py-8 border-b border-[#DDDDDD]/20 shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-[14px] font-sans font-bold tracking-[0.2em] uppercase text-[#DDDDDD]/70">
            {headerLabel}
          </span>
          {kioskState === "active" && (
            <motion.div
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-2.5 h-2.5 rounded-full bg-[#f7a746]"
            />
          )}
        </div>
        <div className="text-[20px] font-sans font-bold tracking-[0.1em] uppercase">
          {kioskState === "active" && activeBooking ? activeBooking.memberName : "1640 ESTUDIO"}
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center relative">
        {renderMain()}
        {/* Optical crosshair */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-5">
          <div className="w-[1px] h-32 bg-white absolute" />
          <div className="h-[1px] w-32 bg-white absolute" />
        </div>
      </main>

      {/* Footer: unchanged Door Status | Room Hue */}
      <footer className="h-[35vh] flex shrink-0 border-t border-[#DDDDDD]/20">
        {/* Door Status */}
        <div className="flex-1 flex flex-col border-r border-[#DDDDDD]/20 p-8 pt-6">
          <h2 className="text-[12px] font-sans tracking-[0.2em] text-[#DDDDDD]/50 mb-6 uppercase">DOOR STATUS</h2>
          <div className="flex-1 flex flex-col gap-4 justify-center">
            {(["OPEN", "COLLAB", "DND"] as const).map((status) => (
              <button
                key={status}
                onClick={() => handleDoorStatus(status)}
                className={`w-full h-16 border flex items-center justify-center text-[18px] font-sans font-bold tracking-[0.15em] transition-colors ${
                  activeDoorStatus === status
                    ? status === "OPEN"  ? "border-green-500 text-green-500 bg-green-500/5"
                    : status === "DND"   ? "border-red-500 text-red-500 bg-red-500/5"
                    :                      "border-[#f7a746] text-[#f7a746] bg-[#f7a746]/5"
                    : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
                }`}
              >
                {status === "DND" ? "DO NOT ENTER" : status}
              </button>
            ))}
          </div>
        </div>

        {/* Room Hue */}
        <div className="flex-1 flex flex-col p-8 pt-6">
          <h2 className="text-[12px] font-sans tracking-[0.2em] text-[#DDDDDD]/50 mb-6 uppercase">ROOM HUE</h2>
          <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-4">
            {(["FOCUS", "1640 VIBE", "CYBERPUNK", "OFF"] as const).map((preset) => (
              <button
                key={preset}
                onClick={() => handleAtmosphere(preset)}
                className={`border flex items-center justify-center text-[16px] font-sans font-bold tracking-[0.1em] transition-colors ${
                  activeAtmosphere === preset
                    ? "border-[#1036e7] text-[#1036e7] bg-[#1036e7]/5"
                    : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}

// ── Utility sub-component ──────────────────────────────────────────────────
function BookingRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between font-mono text-[12px]">
      <span className="text-[#f8fcfd]/40 tracking-[0.12em]">{label}</span>
      <span className="text-[#f8fcfd]">{value}</span>
    </div>
  )
}
