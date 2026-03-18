// src/pages/ReservasNueva.tsx
import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { 
  Calendar, 
  Clock, 
  Users, 
  ChevronRight, 
  ArrowLeft,
  Search,
  Check,
  CreditCard,
  Zap,
  LayoutDashboard
} from "lucide-react"
import type { Booking, Guest, SessionMode, StudioId } from "@/lib/bookingTypes"
import {
  generateBookingId,
  calculateExpiresAt,
  HOURLY_RATES,
  MONTHLY_HOUR_LIMIT,
  STUDIO_IDS,
  formatDateES,
  formatHour
} from "@/lib/bookingTypes"
import {
  checkConflict,
  createBooking,
  getMemberMonthlyHours,
} from "@/lib/bookingStore"
import { mockMembers } from "@/pages/Miembros"
import { Button } from "@/components/ui/button"
import { DayPicker } from "react-day-picker"
import { useNavigate } from "react-router-dom"
import StepTicket from "@/components/booking/StepTicket"

const DEFAULT_MEMBER = mockMembers[0]

const STUDIO_COLORS: Record<StudioId, string> = {
  BEIGE:   "#D4C5A9",
  NEGRO:   "#000000",
  BLANCO:  "#F8FCFD",
  PODCAST: "#444444",
  VERDE:   "#10B981",
  ROJO:    "#EF4444",
}

const HOURS = Array.from({ length: 14 }, (_, i) => i + 8)

export default function ReservasNueva() {
  const navigate = useNavigate()
  const [mode, setMode]             = useState<SessionMode>("reserva")
  const [studioId, setStudioId]   = useState<StudioId | null>("BEIGE")
  const [date, setDate]           = useState<string>(new Date().toISOString().slice(0, 10))
  const [startHour, setStartHour] = useState<number | null>(null)
  const [duration, setDuration]   = useState<number>(2)
  const [memberId, setMemberId]   = useState(DEFAULT_MEMBER.id)
  const [memberName, setMemberName] = useState(DEFAULT_MEMBER.name)
  const [guests, setGuests]       = useState<Guest[]>([])
  const [memberSearch, setMemberSearch] = useState("")
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)

  const filteredMembers = memberSearch.trim()
    ? mockMembers.filter(m => m.name.toLowerCase().includes(memberSearch.toLowerCase()))
    : mockMembers

  const handleConfirm = () => {
    if (!studioId) return
    if (mode === "reserva" && startHour === null) {
      toast.error("Selecciona una hora de inicio")
      return
    }

    if (mode === "reserva" && startHour !== null) {
      if (checkConflict(studioId, date, startHour, duration)) {
        toast.error("Conflicto de horario")
        return
      }
    }

    const id = generateBookingId()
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
      hourlyRate: HOURLY_RATES[studioId],
      extraCost: 0,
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

    const result = createBooking(booking)
    if (result.ok) {
      setConfirmedBooking(booking)
      setIsConfirmed(true)
      toast.success("RESERVA AGENDADA")
    }
  }

  if (isConfirmed && confirmedBooking) {
    return (
      <div className="min-h-screen bg-background p-8">
        <div className="max-w-2xl mx-auto">
          <StepTicket booking={confirmedBooking} />
          <Button onClick={() => navigate("/reservas")} variant="outline" className="w-full mt-8 rounded-none h-14 font-mono tracking-widest uppercase gap-3">
             <LayoutDashboard className="w-4 h-4" /> VOLVER AL GANTT
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr_350px] h-screen overflow-hidden">
        
        {/* LEFT: MEMBER SELECTION */}
        <aside className="border-r border-border bg-muted/5 p-8 flex flex-col">
           <div className="mb-12">
             <button onClick={() => navigate("/reservas")} className="text-[10px] font-mono tracking-widest text-muted-foreground hover:text-foreground flex items-center gap-2 mb-8">
                <ArrowLeft className="w-3 h-3" /> VOLVER AL PANEL
             </button>
             <h2 className="text-2xl font-display font-bold tracking-tight mb-2 italic">Asignar Cliente</h2>
             <p className="text-[10px] font-mono text-muted-foreground leading-relaxed uppercase tracking-wider">PASO 01 // SELECCIONAR MIEMBRO O ENTIDAD</p>
           </div>

           <div className="relative mb-6">
             <span className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search className="w-4 h-4 text-muted-foreground/30" />
             </span>
             <input
               type="text"
               placeholder="BUSCAR EN ROSTER..."
               value={memberSearch}
               onChange={(e) => setMemberSearch(e.target.value)}
               className="w-full bg-background border border-border p-3 pl-10 text-[11px] font-mono tracking-wider focus:border-primary outline-none transition-all uppercase"
             />
           </div>

           <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-hide">
              {filteredMembers.map(m => (
                <button
                  key={m.id}
                  onClick={() => { setMemberId(m.id); setMemberName(m.name); }}
                  className={`w-full p-4 text-left border transition-all ${
                    memberId === m.id ? 'border-primary bg-primary/5' : 'border-transparent hover:border-border hover:bg-foreground/5'
                  }`}
                >
                  <div className="text-[11px] font-mono font-bold tracking-widest uppercase flex items-center justify-between">
                    {m.name}
                    {memberId === m.id && <Check className="w-3 h-3 text-primary" />}
                  </div>
                  <div className="text-[9px] font-mono text-muted-foreground mt-1 uppercase tracking-widest opacity-60 italic">{m.id} // ACTIVE MEMBER</div>
                </button>
              ))}
           </div>

           <div className="mt-8 pt-8 border-t border-border">
              <Button variant="outline" className="w-full rounded-none border-dashed text-[10px] font-mono tracking-widest h-12 uppercase">
                + AGREGAR CLIENTE EXTERNO
              </Button>
           </div>
        </aside>

        {/* MIDDLE: PARAMETERS */}
        <main className="overflow-y-auto p-12 lg:p-16 scrollbar-hide">
           <header className="mb-16">
              <span className="text-[9px] font-mono text-primary tracking-[0.5em] font-bold block mb-4 uppercase italic">1640 STUDIO // NEW SESSION PROTOCOL</span>
              <h1 className="text-6xl font-display font-bold tracking-tighter leading-none italic">Agendar <br/>Sesión</h1>
           </header>

           <div className="space-y-20">
              
              {/* Studio Grid */}
              <section className="space-y-8">
                 <div className="flex items-center gap-4 text-[10px] font-mono tracking-[0.3em] font-bold text-muted-foreground/40 uppercase">
                    <span className="text-primary italic">02</span> SELECCIÓN DE ESPACIO
                 </div>
                 <div className="grid grid-cols-3 gap-3">
                   {STUDIO_IDS.map(sid => (
                     <button
                       key={sid}
                       onClick={() => setStudioId(sid)}
                       className={`aspect-[4/3] border p-6 flex flex-col justify-between transition-all ${
                         studioId === sid ? 'border-primary bg-primary/5 ring-1 ring-primary/20' : 'border-border hover:border-foreground/40'
                       }`}
                     >
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: STUDIO_COLORS[sid] }} />
                        <div className="text-xs font-mono font-bold tracking-[0.2em]">{sid}</div>
                     </button>
                   ))}
                 </div>
              </section>

              {/* Timing */}
              <section className="space-y-8">
                 <div className="flex items-center gap-4 text-[10px] font-mono tracking-[0.3em] font-bold text-muted-foreground/40 uppercase">
                    <span className="text-primary italic">03</span> CALENDARIO Y DISPONIBILIDAD
                 </div>
                 <div className="flex flex-col xl:flex-row gap-12">
                   <div className="bg-muted/5 border border-border p-4 h-fit">
                      <DayPicker
                        mode="single"
                        selected={date ? new Date(date + "T12:00:00") : undefined}
                        onSelect={(d) => d && setDate(d.toISOString().slice(0, 10))}
                        fromDate={new Date()}
                        className="!m-0"
                      />
                   </div>
                   <div className="flex-1 space-y-8">
                      <div className="grid grid-cols-4 sm:grid-cols-5 xl:grid-cols-4 gap-2">
                        {HOURS.map(h => (
                          <button
                            key={h}
                            onClick={() => setStartHour(h)}
                            className={`py-3 text-[11px] font-mono border transition-all ${
                              startHour === h ? 'border-primary bg-primary text-primary-foreground font-bold' : 'border-border hover:bg-muted/30'
                            }`}
                          >
                            {formatHour(h)}
                          </button>
                        ))}
                      </div>

                      {startHour !== null && (
                        <div className="p-6 bg-muted/20 border border-border space-y-6">
                           <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono tracking-widest uppercase opacity-40">DURACIÓN (HRS)</span>
                              <div className="flex items-center gap-6">
                                 <button onClick={() => setDuration(Math.max(1, duration - 1))} className="text-xl font-light opacity-40 hover:opacity-100 transition-opacity">−</button>
                                 <span className="text-3xl font-display font-bold w-8 text-center">{duration}h</span>
                                 <button onClick={() => setDuration(Math.min(12, duration + 1))} className="text-xl font-light opacity-40 hover:opacity-100 transition-opacity">+</button>
                              </div>
                           </div>
                           <div className="h-px bg-border w-full" />
                           <div className="flex items-center justify-between font-mono italic">
                              <span className="text-[10px] tracking-widest opacity-40 uppercase">BLOQUE DE TIEMPO</span>
                              <span className="text-xs font-bold text-primary tracking-widest">{formatHour(startHour)} — {formatHour(startHour + duration)}</span>
                           </div>
                        </div>
                      )}
                   </div>
                 </div>
              </section>

           </div>
           <div className="h-40" />
        </main>

        {/* RIGHT: SUMMARY */}
        <aside className="border-l border-border bg-background p-8 lg:p-12 flex flex-col relative">
           <div className="flex-1 space-y-12">
              <header>
                <div className="text-[10px] font-mono tracking-[0.3em] text-muted-foreground/40 mb-2 uppercase italic">Dossier // Summary</div>
                <h3 className="text-2xl font-display font-bold tracking-tight">Protocolo Sesión</h3>
              </header>

              <div className="space-y-px bg-border border border-border shadow-2xl">
                 <div className="bg-background p-6 space-y-1">
                    <span className="text-[9px] font-mono text-muted-foreground tracking-[0.2em] uppercase opacity-40 italic block mb-2">Cliente / Artista</span>
                    <span className="text-sm font-mono font-bold tracking-widest uppercase text-primary">{memberName}</span>
                 </div>
                 <div className="bg-background p-6 space-y-1">
                    <span className="text-[9px] font-mono text-muted-foreground tracking-[0.2em] uppercase opacity-40 italic block mb-2">Ubicación</span>
                    <span className="text-sm font-mono font-bold tracking-widest uppercase">1640 // ESTUDIO {studioId || "×"}</span>
                 </div>
                 <div className="grid grid-cols-2 gap-px bg-border">
                    <div className="bg-background p-6">
                      <span className="text-[9px] font-mono text-muted-foreground tracking-[0.2em] uppercase opacity-40 italic block mb-2">Fecha</span>
                      <span className="text-[11px] font-mono font-bold italic">{date}</span>
                    </div>
                    <div className="bg-background p-6">
                      <span className="text-[9px] font-mono text-muted-foreground tracking-[0.2em] uppercase opacity-40 italic block mb-2">Bloque</span>
                      <span className="text-[11px] font-mono font-bold">{startHour !== null ? `${formatHour(startHour)} — ${formatHour(startHour + duration)}` : "—:—"}</span>
                    </div>
                 </div>
              </div>

              <div className="p-6 bg-muted/20 border border-border flex items-start gap-4 italic leading-relaxed">
                 <Zap className="w-4 h-4 text-primary shrink-0 opacity-40 mt-1" />
                 <p className="text-[9px] font-mono text-muted-foreground/60">Este registro bloquea automáticamente el horario en el Gantt oficial y notifica al cliente vía correo electrónico vinculado.</p>
              </div>
           </div>

           <div className="mt-auto space-y-4">
              <div className="flex items-center gap-3 justify-center opacity-20 mb-4">
                 <CreditCard className="w-3 h-3" />
                 <span className="text-[8px] font-mono tracking-[0.4em]">SYSTEM ENGINE // SECURE CHECKOUT</span>
              </div>
              <button
                disabled={!studioId || !memberId || (mode === "reserva" && startHour === null)}
                onClick={handleConfirm}
                className="group w-full h-16 bg-foreground text-background font-mono text-[11px] font-bold tracking-[0.3em] hover:bg-primary hover:text-primary-foreground transition-all duration-300 flex items-center justify-center gap-4 disabled:opacity-30 disabled:grayscale disabled:cursor-not-allowed"
              >
                CONFIRMAR REGISTRO
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
           </div>
        </aside>

      </div>
    </div>
  )
}
