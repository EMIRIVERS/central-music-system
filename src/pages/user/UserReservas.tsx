// src/pages/user/UserReservas.tsx
import { useState, useMemo } from "react"
import { useCurrentUser } from "@/hooks/useCurrentUser"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from "sonner"
import { 
  CalendarDays,
  Timer,
  ChevronRight, 
  Lock, 
  Info, 
  CheckCircle2, 
  ArrowLeft,
  ChevronLeft,
  Users,
  MapPin
} from "lucide-react"
import type { Booking, Guest, SessionMode, StudioId } from "@/lib/bookingTypes"
import {
  generateBookingId,
  calculateExpiresAt,
  HOURLY_RATES,
  MONTHLY_HOUR_LIMIT,
  STUDIO_IDS,
  formatHour
} from "@/lib/bookingTypes"
import {
  checkConflict,
  createBooking,
  getMemberMonthlyHours,
} from "@/lib/bookingStore"
import { Button } from "@/components/ui/button"
import { DayPicker } from "react-day-picker"
import StepTicket from "@/components/booking/StepTicket"

// 3D Renders
import renderBeige from "@/assets/ESTUDIOS/RENDERS/BEIGE (2).png"
import renderNegro from "@/assets/ESTUDIOS/RENDERS/NEGRO.png"
import renderRojo from "@/assets/ESTUDIOS/RENDERS/ROJO.png"
import renderBlanco from "@/assets/ESTUDIOS/studio-blanco.jpg"
import renderPodcast from "@/assets/studio-podcast.jpg"

const STUDIO_RENDERS: Record<StudioId, string> = {
  BEIGE: renderBeige,
  NEGRO: renderNegro,
  ROJO: renderRojo,
  BLANCO: renderBlanco,
  PODCAST: renderPodcast,
  VERDE: renderBeige,
}

const STUDIO_COLORS: Record<StudioId, string> = {
  BEIGE:   "#D4C5A9",
  NEGRO:   "#000000",
  BLANCO:  "#F8FCFD",
  PODCAST: "#444444",
  VERDE:   "#10B981",
  ROJO:    "#EF4444",
}

const HOURS = Array.from({ length: 14 }, (_, i) => i + 8)

type WizardStep = "entrada" | "espacio" | "timing" | "comunidad" | "confirmacion"

const STEPS: { id: WizardStep; label: string }[] = [
  { id: "entrada", label: "ENTRADA" },
  { id: "espacio", label: "ESPACIO" },
  { id: "timing", label: "HORARIO" },
  { id: "comunidad", label: "GUESTS" },
  { id: "confirmacion", label: "DOSSIER" },
]

export default function UserReservas() {
  const { displayName, email, userId } = useCurrentUser()
  const CURRENT_ARTIST = { id: userId || "guest", name: displayName || "USUARIO", email }

  const [step, setStep]           = useState<WizardStep>("entrada")
  const [mode, setMode]           = useState<SessionMode>("reserva")
  const [studioId, setStudioId]   = useState<StudioId | null>(null)
  const [date, setDate]           = useState<string>(new Date().toISOString().slice(0, 10))
  const [startHour, setStartHour] = useState<number | null>(null)
  const [duration, setDuration]   = useState<number>(2)
  const [guests, setGuests]       = useState<Guest[]>([])
  const [isConfirmed, setIsConfirmed] = useState(false)
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)

  // Calculations
  const extraHours = useMemo(() => {
    if (!studioId || mode === "libre") return 0
    const yearMonth = new Date().toISOString().slice(0, 7)
    const hoursUsed = getMemberMonthlyHours(CURRENT_ARTIST.id, yearMonth)
    const sessionHours = duration ?? 0
    const total = hoursUsed + sessionHours
    return Math.max(0, total - MONTHLY_HOUR_LIMIT)
  }, [studioId, mode, duration, userId])

  const cost = useMemo(() => {
    if (!studioId) return 0
    return extraHours * HOURLY_RATES[studioId]
  }, [studioId, extraHours])

  const handleNext = () => {
    if (step === "entrada") setStep("espacio")
    else if (step === "espacio") {
      if (!studioId) { toast.error("Selecciona un estudio"); return; }
      setStep(mode === "libre" ? "comunidad" : "timing")
    }
    else if (step === "timing") {
      if (startHour === null) { toast.error("Selecciona una hora de inicio"); return; }
      setStep("comunidad")
    }
    else if (step === "comunidad") setStep("confirmacion")
  }

  const handleBack = () => {
    if (step === "espacio") setStep("entrada")
    else if (step === "timing") setStep("espacio")
    else if (step === "comunidad") setStep(mode === "libre" ? "espacio" : "timing")
    else if (step === "confirmacion") setStep("comunidad")
  }

  const handleConfirm = () => {
    if (!studioId) return
    if (mode === "reserva" && startHour === null) { toast.error("Selecciona una hora de inicio"); return; }

    const id = generateBookingId()
    const createdAt = new Date().toISOString()
    const bookingDate = mode === "libre" ? new Date().toISOString().slice(0, 10) : date

    const booking: Booking = {
      id,
      mode,
      studioId,
      memberId: CURRENT_ARTIST.id,
      memberName: CURRENT_ARTIST.name,
      guests,
      date: bookingDate,
      startHour: mode === "libre" ? null : startHour,
      duration: mode === "libre" ? null : duration,
      status: "confirmada",
      hourlyRate: HOURLY_RATES[studioId],
      extraCost: cost,
      createdAt,
      activatedAt: null,
      closedAt: null,
      qrPayload: {
        reservation_id: id,
        action: "activate_session",
        member_id: CURRENT_ARTIST.id,
        studio_id: studioId,
        mode,
        expires_at: calculateExpiresAt(mode, bookingDate, startHour, createdAt),
      },
    }

    const result = createBooking(booking)
    if (result.ok) {
      setConfirmedBooking(booking)
      setIsConfirmed(true)
      toast.success("Reserva confirmada")
    } else {
      toast.error(result.error || "Error al crear la reserva")
    }
  }

  if (isConfirmed && confirmedBooking) {
    return (
      <div className="min-h-screen bg-background p-8 lg:p-12">
        <div className="max-w-2xl mx-auto">
          <button onClick={() => setIsConfirmed(false)} className="text-[10px] font-mono tracking-[0.3em] text-muted-foreground hover:text-foreground mb-12 flex items-center gap-2">
            <ArrowLeft className="w-3 h-3" /> VOLVER
          </button>
          <StepTicket booking={confirmedBooking} backPath="/user/dashboard" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 overflow-x-hidden flex flex-col">
      {/* HEADER */}
      <header className="relative z-30 border-b border-border bg-background/80 backdrop-blur-md px-8 py-6 h-20 flex items-center justify-between">
         <div className="flex items-center gap-12">
            <div className="text-[10px] font-mono tracking-[0.5em] text-primary font-bold italic">1640 // PORTAL</div>
            <div className="hidden lg:flex items-center gap-4">
               {STEPS.map((s, i) => {
                 const isActive = s.id === step;
                 const isPast = STEPS.findIndex(st => st.id === step) > i;
                 return (
                   <div key={s.id} className="flex items-center gap-3">
                      <div className={`text-[9px] font-mono tracking-widest transition-all ${
                        isActive ? 'text-foreground font-bold underline underline-offset-8 decoration-primary decoration-2' : isPast ? 'text-primary' : 'text-muted-foreground/30'
                      }`}>
                         {s.label}
                      </div>
                      {i < STEPS.length - 1 && <div className="w-2 h-[1px] bg-border" />}
                   </div>
                 )
               })}
            </div>
         </div>
         <button onClick={() => window.history.back()} className="text-[9px] font-mono tracking-widest text-muted-foreground hover:text-foreground uppercase">Cerrar</button>
      </header>

      {/* FULL FRAME RENDER (Steps after selection) */}
      {(step === "timing" || step === "comunidad" || step === "confirmacion") && studioId && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center p-20"
        >
           <img src={STUDIO_RENDERS[studioId]} className="max-w-full max-h-full object-contain opacity-20 dark:opacity-10" alt="" />
           <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
        </motion.div>
      )}

      {/* MAIN CONTENT */}
      <main className="flex-1 relative z-10 overflow-y-auto scrollbar-hide">
         <div className="max-w-6xl mx-auto px-8 py-12">
            
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="space-y-16"
              >
                
                {/* STEP 1: ENTRADA */}
                {step === "entrada" && (
                  <div className="space-y-12 py-12">
                     <header className="space-y-4">
                        <span className="text-[10px] font-mono text-primary font-bold tracking-[0.5em] uppercase">MODALIDAD_01</span>
                        <h2 className="text-7xl md:text-9xl font-display font-bold tracking-tighter italic">Acceso</h2>
                     </header>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl">
                        {[
                          { id: "reserva", title: "AGENDAR", desc: "HORARIO FIJO EN CALENDARIO", icon: CalendarDays },
                          { id: "libre", title: "ENTRADA LIBRE", desc: "ACCESO INMEDIATO SEGÚN DISP.", icon: Timer }
                        ].map((m) => (
                          <button
                            key={m.id}
                            onClick={() => { setMode(m.id as SessionMode); handleNext(); }}
                            className="group relative p-16 border border-border text-left hover:border-primary transition-all duration-500 bg-background/50 backdrop-blur-sm"
                          >
                             <div className="relative z-10 space-y-8">
                                <m.icon className="w-10 h-10 text-primary" />
                                <div>
                                   <h3 className="text-3xl font-display font-bold tracking-tighter uppercase italic">{m.title}</h3>
                                   <p className="text-[10px] font-mono text-muted-foreground tracking-widest mt-2">{m.desc}</p>
                                </div>
                             </div>
                             <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        ))}
                     </div>
                  </div>
                )}

                {/* STEP 2: ESPACIO (HORIZONTAL CARDS, NO FILTERS) */}
                {step === "espacio" && (
                  <div className="space-y-12">
                     <header className="space-y-4">
                        <span className="text-[10px] font-mono text-primary font-bold tracking-[0.5em] uppercase">SELECTOR_02</span>
                        <h2 className="text-7xl md:text-9xl font-display font-bold tracking-tighter italic leading-none">Espacio</h2>
                     </header>
                     <div className="flex flex-col gap-6 pt-4">
                        {STUDIO_IDS.map((sid) => {
                          const isLocked = sid === "ROJO";
                          const isSelected = studioId === sid;
                          const render = STUDIO_RENDERS[sid];

                          return (
                            <button
                              key={sid}
                              disabled={isLocked}
                              onClick={() => { setStudioId(sid); }}
                              className={`group relative flex flex-col md:flex-row items-stretch border transition-all duration-700 h-auto md:h-64 overflow-hidden ${
                                isLocked ? 'opacity-20 cursor-not-allowed grayscale' :
                                isSelected ? 'border-primary ring-2 ring-primary/20 translate-x-2' : 'border-border hover:border-foreground/40'
                              }`}
                            >
                              {/* Left side: Image (Full color, No filter, Full Visibility) */}
                              <div className="relative w-full md:w-3/5 overflow-hidden bg-muted/10 p-4 flex items-center justify-center">
                                 <img 
                                   src={render} 
                                   alt={sid} 
                                   className="w-full h-full object-contain transition-transform duration-1000 group-hover:scale-110" 
                                 />
                                 {isSelected && <div className="absolute inset-0 ring-4 ring-primary inset-0 pointer-events-none z-20" />}
                              </div>

                              {/* Right side: Info */}
                              <div className="relative flex-1 p-8 flex flex-col justify-between bg-background">
                                 <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                       <span className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase opacity-60">SALA_ID</span>
                                       <h3 className="text-4xl font-display font-bold tracking-tighter uppercase italic text-primary">{sid}</h3>
                                    </div>
                                    <div className="w-4 h-4 rounded-full shadow-lg" style={{ backgroundColor: STUDIO_COLORS[sid] }} />
                                 </div>
                                 <div className="flex items-end justify-between">
                                    <div className="text-[10px] font-mono text-muted-foreground/60 tracking-[0.3em] uppercase italic font-bold">1640 // PRODUCTION SUITE</div>
                                    {isLocked ? <Lock className="w-4 h-4 text-muted-foreground" /> : isSelected && <CheckCircle2 className="w-5 h-5 text-primary" />}
                                 </div>
                              </div>

                              {/* Hover Shine Effect */}
                              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                            </button>
                          );
                        })}
                     </div>
                  </div>
                )}

                {/* TIMING STEP (Edge-to-Edge feel) */}
                {step === "timing" && (
                  <div className="space-y-16">
                     <header className="space-y-4">
                        <span className="text-[10px] font-mono text-primary font-bold tracking-[0.5em] uppercase italic font-bold">{studioId} // CALENDARIO</span>
                        <h2 className="text-6xl md:text-8xl font-display font-bold tracking-tighter italic">Horario</h2>
                     </header>
                     <div className="flex flex-col lg:flex-row gap-20">
                        {/* Premium Redesigned Calendar */}
                        <div className="bg-background/20 backdrop-blur-md border border-border p-12 h-fit shadow-2xl relative">
                           <DayPicker
                             mode="single"
                             selected={date ? new Date(date + "T12:00:00") : undefined}
                             onSelect={(d) => d && setDate(d.toISOString().slice(0, 10))}
                             fromDate={new Date()}
                             classNames={{
                               day_selected: "bg-primary !text-primary-foreground font-bold shadow-[0_0_15px_hsla(var(--primary),1)] scale-110",
                               day: "hover:bg-primary/20 transition-all font-mono rounded-none h-12 w-12 text-sm",
                               head_cell: "text-[10px] font-mono font-bold text-muted-foreground pb-6 h-12 w-12 uppercase tracking-widest",
                               nav_button: "hover:bg-foreground/10 transition-colors border border-border rounded-none"
                             }}
                           />
                        </div>

                        {/* Clock & Duration */}
                        <div className="flex-1 space-y-16">
                           <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-4 gap-4">
                              {HOURS.map((h) => (
                                <button
                                  key={h}
                                  onClick={() => setStartHour(h)}
                                  className={`py-6 text-sm font-mono border transition-all duration-300 relative ${
                                    startHour === h ? 'border-primary bg-primary text-white font-bold shadow-xl scale-105' : 'border-border bg-background/50 hover:border-foreground/40'
                                  }`}
                                >
                                  {formatHour(h)}
                                </button>
                              ))}
                           </div>

                           {startHour !== null && (
                             <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="p-12 border-l-4 border-primary bg-background/60 backdrop-blur-md space-y-12">
                                <div className="flex items-center justify-between">
                                   <div className="space-y-4">
                                      <span className="text-[10px] font-mono text-muted-foreground tracking-[0.4em] uppercase font-bold">DURACIÓN Estimada</span>
                                      <div className="flex items-center gap-10">
                                         <button onClick={() => setDuration(Math.max(1, duration - 1))} className="text-4xl font-light hover:text-primary transition-all">−</button>
                                         <span className="text-7xl font-display font-bold text-primary italic leading-none">{duration}h</span>
                                         <button onClick={() => setDuration(Math.min(12, duration + 1))} className="text-4xl font-light hover:text-primary transition-all">+</button>
                                      </div>
                                   </div>
                                   <div className="text-right space-y-2">
                                      <span className="text-[10px] font-mono text-muted-foreground tracking-[0.4em] uppercase font-bold">SALIDA</span>
                                      <div className="text-4xl font-mono font-bold italic text-foreground">{formatHour(startHour + duration)}</div>
                                   </div>
                                </div>
                             </motion.div>
                           )}
                        </div>
                     </div>
                  </div>
                )}

                {/* GUESTS STEP */}
                {step === "comunidad" && (
                  <div className="space-y-12 max-w-4xl">
                     <header className="space-y-4">
                        <span className="text-[10px] font-mono text-primary font-bold tracking-[0.5em] uppercase italic">COMUNIDAD // {studioId}</span>
                        <h2 className="text-6xl md:text-8xl font-display font-bold tracking-tighter italic">Círculo</h2>
                     </header>
                     <div className="p-16 border border-border bg-background/40 backdrop-blur-md space-y-12">
                        <div className="flex flex-col md:flex-row gap-8">
                           <input 
                             type="text" 
                             placeholder="NOMBRAR INVITADO..." 
                             className="flex-1 bg-transparent border-b-2 border-border py-6 font-mono text-lg focus:outline-none focus:border-primary transition-colors uppercase placeholder:text-muted-foreground/10 italic font-bold"
                             onKeyDown={(e) => {
                               if (e.key === 'Enter') {
                                 const val = e.currentTarget.value.trim();
                                 if (val && guests.length < 6) {
                                   setGuests([...guests, { name: val }]);
                                   e.currentTarget.value = "";
                                 }
                               }
                             }}
                           />
                           <Button 
                             onClick={(e) => {
                               const input = e.currentTarget.previousElementSibling as HTMLInputElement;
                               const val = input.value.trim();
                               if (val && guests.length < 6) {
                                 setGuests([...guests, { name: val }]);
                                 input.value = "";
                               }
                             }}
                             className="rounded-none px-12 h-20 font-mono text-xs tracking-widest uppercase bg-foreground text-background hover:bg-primary transition-all duration-500"
                           >
                              AGREGAR
                           </Button>
                        </div>
                        <div className="flex flex-wrap gap-4 pt-4">
                           {guests.map((g, i) => (
                             <motion.div 
                               initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                               key={i} 
                               className="px-8 py-4 bg-background border border-border flex items-center gap-6 group hover:border-primary transition-all"
                             >
                               <span className="text-[10px] font-mono text-primary font-bold italic">{i+1}</span>
                               <span className="text-sm font-mono font-bold uppercase tracking-[0.2em]">{g.name}</span>
                               <button onClick={() => setGuests(guests.filter((_, idx) => idx !== i))} className="text-muted-foreground/30 hover:text-destructive transition-colors text-xs px-2">✕</button>
                             </motion.div>
                           ))}
                        </div>
                     </div>
                  </div>
                )}

                {/* DOSSIER / FINAL */}
                {step === "confirmacion" && (
                  <div className="space-y-12">
                     <header className="space-y-4">
                        <span className="text-[10px] font-mono text-primary font-bold tracking-[0.5em] uppercase italic font-bold">PROTOCOLO_FINAL</span>
                        <h2 className="text-6xl md:text-9xl font-display font-bold tracking-tighter italic text-glow leading-none">Dossier</h2>
                     </header>
                     <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] bg-border border border-border mt-12 overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.2)]">
                        <div className="bg-background/90 backdrop-blur-xl p-16 space-y-16">
                           <div className="flex items-start justify-between">
                              <div className="space-y-4">
                                 <span className="text-[10px] font-mono text-muted-foreground tracking-[0.5em] uppercase opacity-40 italic">ARTISTA_EXPEDIENTE</span>
                                 <div className="text-5xl font-display font-bold italic text-primary tracking-tighter">{CURRENT_ARTIST.name.toUpperCase()}</div>
                              </div>
                              <MapPin className="w-8 h-8 text-primary shadow-2xl" />
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-16 border-t border-border pt-16">
                              <div className="space-y-4">
                                 <span className="text-[10px] font-mono text-muted-foreground tracking-[0.5em] uppercase opacity-40 italic">ESPACIO_PHYSICAL</span>
                                 <div className="text-3xl font-mono font-bold tracking-widest uppercase italic">ESTUDIO {studioId}</div>
                              </div>
                              <div className="space-y-4">
                                 <span className="text-[10px] font-mono text-muted-foreground tracking-[0.5em] uppercase opacity-40 italic">TIEMPO_PROTOCOLO</span>
                                 <div className="text-3xl font-mono font-bold italic tracking-tight uppercase">
                                    {mode === "reserva" ? (startHour ? `${formatHour(startHour)} — ${formatHour(startHour+duration)}` : "—") : "ACCESO INMEDIATO"}
                                 </div>
                              </div>
                           </div>
                        </div>
                        <div className="bg-muted/80 backdrop-blur-xl p-16 flex flex-col justify-between border-l border-border relative">
                           <div className="space-y-10">
                              <div className="flex justify-between items-baseline border-b border-border/40 pb-8">
                                 <span className="text-xs font-mono tracking-widest opacity-40 uppercase font-bold">PLAN_DEDUCT</span>
                                 <span className="font-mono text-2xl font-bold text-accent italic">-{duration} HRS</span>
                              </div>
                              <div className="flex justify-between items-baseline border-b border-border/40 pb-8">
                                 <span className="text-xs font-mono tracking-widest opacity-40 uppercase font-bold">EXTRA_FEES</span>
                                 <span className="font-mono text-2xl font-bold">${cost.toLocaleString("es-MX")} MXN</span>
                              </div>
                              <div className="p-8 bg-primary/10 border border-primary/20 flex gap-6 italic shadow-inner">
                                 <Info className="w-5 h-5 text-primary shrink-0 mt-1" />
                                 <p className="text-[10px] font-mono text-muted-foreground leading-relaxed font-bold uppercase tracking-wider">Protocolo de seguridad: se generará una llave dinámica vinculada a tu identidad.</p>
                              </div>
                           </div>
                           <button 
                             onClick={handleConfirm}
                             className="group w-full h-24 bg-foreground text-background font-mono text-sm font-bold tracking-[0.4em] hover:bg-primary hover:text-primary-foreground transition-all duration-700 flex items-center justify-center gap-6 shadow-2xl uppercase mt-20"
                           >
                              CONFIRMAR RESERVA
                              <ChevronRight className="w-6 h-6 translate-x-0 group-hover:translate-x-4 transition-transform duration-500" />
                           </button>
                        </div>
                     </div>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>

         </div>
      </main>

      {/* FOOTER CONTROLS */}
      <footer className="relative z-30 border-t border-border bg-background/80 backdrop-blur-md px-12 h-24 flex items-center justify-between">
         <div className="w-40">
            {step !== "entrada" && (
               <button onClick={handleBack} className="group flex items-center gap-4 text-[10px] font-mono tracking-[0.4em] text-muted-foreground hover:text-foreground transition-all font-bold">
                  <ChevronLeft className="w-5 h-5 transition-transform group-hover:-translate-x-4 duration-500" /> ATRÁS
               </button>
            )}
         </div>
         
         <div className="flex items-center gap-12">
            <span className="hidden md:block text-[8px] font-mono tracking-[0.6em] text-muted-foreground/20 uppercase">ENGINE::RESERVA_SECURE_MODE</span>
            {step !== "confirmacion" && step !== "entrada" && (
               <button onClick={handleNext} className="group flex items-center gap-6 bg-foreground text-background px-16 h-14 text-[10px] font-mono font-bold tracking-[0.5em] hover:bg-primary hover:text-primary-foreground transition-all duration-700 shadow-2xl uppercase">
                  SIGUIENTE <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-4 duration-500" />
               </button>
            )}
         </div>
         <div className="w-40 hidden md:block" />
      </footer>
    </div>
  )
}
