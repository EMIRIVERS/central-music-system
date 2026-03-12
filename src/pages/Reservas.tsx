import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, User, Clock, Check, X, Building, Info, Calendar as CalendarIcon, DollarSign, Mail, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { EtherealShadow } from "@/components/ui/etheral-shadow";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const spaces = [
  { id: "estudio-beige", name: "BEIGE", dot: "bg-[#D4C5A9]", hourlyRate: 350 },
  { id: "estudio-negro", name: "NEGRO", dot: "bg-foreground", hourlyRate: 400 },
  { id: "estudio-blanco", name: "BLANCO", dot: "bg-foreground/40 border border-foreground/60", hourlyRate: 300 },
  { id: "cabina-podcast", name: "PODCAST", dot: "bg-muted-foreground", hourlyRate: 200 },
  { id: "estudio-verde", name: "VERDE", dot: "bg-emerald-500", hourlyRate: 350 },
  { id: "estudio-rojo", name: "ROJO", dot: "bg-red-500", hourlyRate: 350 },
];

const activeMembers = [
  { id: "1", name: "Octavio Cuadras" },
  { id: "2", name: "Onyx OD" },
  { id: "3", name: "Ana Martínez" },
  { id: "4", name: "Carlos Ruiz" },
  { id: "5", name: "Sofía Chen" },
  { id: "6", name: "Valentina Ríos" }
];

const hours = Array.from({ length: 14 }, (_, i) => i + 8);
const weekDays = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];

type BookingStatus = "pendiente" | "confirmada" | "cancelada" | "completada";
type ClientType = "miembro" | "externo";

interface Booking { 
  id: string; 
  spaceId: string; 
  clientType: ClientType;
  memberId?: string; // If member
  clientName?: string; // If external
  clientEmail?: string;
  clientPhone?: string;
  externalCost?: number;
  startHour: number; 
  duration: number; 
  day: number; // 0-6 relative to current week view for simplicity in this demo
  status: BookingStatus;
  notes?: string;
}

const mockBookings: Booking[] = [
  { id: "1", spaceId: "estudio-beige", clientType: "miembro", memberId: "1", startHour: 10, duration: 3, day: 0, status: "confirmada", notes: "Grabación de voces. Requieren U87 y pre de bulbos." },
  { id: "2", spaceId: "estudio-negro", clientType: "miembro", memberId: "4", startHour: 14, duration: 2, day: 0, status: "confirmada" },
  { id: "3", spaceId: "estudio-beige", clientType: "externo", clientName: "Productora Gamma", clientEmail: "contacto@gamma.tv", clientPhone: "555-0102", externalCost: 1500, startHour: 16, duration: 4, day: 1, status: "pendiente", notes: "Renta comercial. Traen su propio ingeniero." },
  { id: "4", spaceId: "cabina-podcast", clientType: "miembro", memberId: "3", startHour: 9, duration: 2, day: 2, status: "completada" },
  { id: "5", spaceId: "estudio-negro", clientType: "miembro", memberId: "2", startHour: 11, duration: 2, day: 3, status: "confirmada" },
  { id: "6", spaceId: "estudio-verde", clientType: "miembro", memberId: "5", startHour: 18, duration: 2, day: 4, status: "cancelada" },
];

const getClientName = (b: Booking) => b.clientType === 'miembro' ? activeMembers.find(m => m.id === b.memberId)?.name || "Miembro" : b.clientName || "Cliente Externo";

export default function Reservas() {
  const navigate = useNavigate();
  const [selectedSpace, setSelectedSpace] = useState("estudio-beige");
  const [weekOffset, setWeekOffset] = useState(0);
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  
  // Sheet states
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<"create" | "view">("view");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  
  // Form State
  const [form, setForm] = useState<Partial<Booking>>({
    clientType: "miembro",
    spaceId: "estudio-beige",
    day: 0,
    startHour: 10,
    duration: 2,
    status: "pendiente"
  });

  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + 1 + weekOffset * 7);
  const getDate = (i: number) => { const d = new Date(startOfWeek); d.setDate(startOfWeek.getDate() + i); return d; };
  
  const spaceBookings = bookings.filter(b => b.spaceId === selectedSpace);

  const openCreateForm = (day: number, hour: number) => {
    setForm({
      clientType: "miembro",
      spaceId: selectedSpace,
      day,
      startHour: hour,
      duration: 2,
      status: "pendiente",
      memberId: activeMembers[0].id
    });
    setSheetMode("create");
    setSelectedBooking(null);
    setIsSheetOpen(true);
  };

  const openBookingDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setForm(booking); // Pre-fill for potential edits
    setSheetMode("view");
    setIsSheetOpen(true);
  };

  const handleSaveBooking = () => {
    if (sheetMode === "create") {
      const newBooking: Booking = {
        ...form as Booking,
        id: Date.now().toString(),
      };
      setBookings([...bookings, newBooking]);
    } else if (selectedBooking) {
      // Update existing
      setBookings(bookings.map(b => b.id === selectedBooking.id ? { ...b, ...form } as Booking : b));
    }
    
    import('sonner').then(({ toast }) => toast.success(sheetMode === "create" ? "RESERVA CREADA" : "RESERVA ACTUALIZADA", { description: "Los horarios han sido guardados." }));
    setIsSheetOpen(false);
  };

  const updateBookingStatus = (id: string, newStatus: BookingStatus) => {
      setBookings(bookings.map(b => b.id === id ? { ...b, status: newStatus } : b));
      if (selectedBooking && selectedBooking.id === id) {
          setSelectedBooking({ ...selectedBooking, status: newStatus });
          setForm({ ...form, status: newStatus });
      }
      import('sonner').then(({ toast }) => toast.success("ESTADO ACTUALIZADO", { description: `Reserva movida a ${newStatus.toUpperCase()}` }));
  };

  const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } } };
  const itemVariants = { hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } } };

  return (
    <div className="px-4 lg:px-8 py-6 lg:py-10 relative">
      {/* Brutalist Grid Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundSize: '40px 40px', backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)' }} />
      
      {/* GLOBAL GRAIN / NOISE LAYER (Explicit) */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] z-[2] mix-blend-multiply" 
           style={{ backgroundImage: 'url("https://framerusercontent.com/images/g0QcWrxr87K0ufOxIUFBakwYA8.png")', backgroundSize: '100px 100px' }} />

      <div className="fixed inset-0 pointer-events-none z-[1]">
        <EtherealShadow
          color="hsla(var(--foreground), 0.18)"
          animation={{ scale: 80, speed: 40 }}
          noise={{ opacity: 0.1, scale: 0.5 }}
          sizing="fill"
        />
      </div>
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10">
      
      {/* HEADER */}
      <motion.div variants={itemVariants} className="border-b border-border pb-10 relative">
        <div className="absolute top-0 right-0 text-[10px] font-mono tracking-[0.3em] text-muted-foreground/30 hidden sm:block">
          [SYS-BKG // CALENDAR]
        </div>
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">RESERVAS</span>
            <h1 className="text-[clamp(2rem,5vw,4rem)] font-display font-bold tracking-tighter text-foreground leading-none mt-2">
              Gantt & Ocupación
            </h1>
          </div>
          <button
            onClick={() => navigate("/reservas/nueva")}
            className="flex items-center gap-2 px-4 py-2 text-[11px] font-mono tracking-widest border border-[#f7a746]/60 text-[#f7a746] hover:bg-[#f7a746]/5 transition-colors"
          >
            <Plus size={12} />
            NUEVA RESERVA
          </button>
        </div>
      </motion.div>

      {/* SPACE SELECTOR & ACTIONS */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center gap-6 py-6 border-b border-border">
        <div className="flex items-center gap-6 overflow-x-auto flex-1">
            {spaces.map((s) => (
            <button
                key={s.id}
                onClick={() => setSelectedSpace(s.id)}
                className={`flex items-center gap-2 text-[11px] font-mono tracking-[0.2em] transition-colors whitespace-nowrap ${
                selectedSpace === s.id ? "text-foreground" : "text-muted-foreground/40 hover:text-muted-foreground"
                }`}
            >
                <div className={`w-2 h-2 rounded-full ${s.dot} ${selectedSpace === s.id ? "dot-pulse" : ""}`} />
                {s.name}
            </button>
            ))}
        </div>
        <Button 
            onClick={() => openCreateForm(0, 10)}
            className="rounded-none text-[10px] font-mono tracking-[0.2em] px-6 h-10 bg-foreground text-background hover:bg-foreground/90 shrink-0 shadow-lg"
        >
            <Plus className="h-3 w-3 mr-2" /> NUEVA RESERVA
        </Button>
      </motion.div>

      {/* WEEK NAVIGATION */}
      <motion.div variants={itemVariants} className="flex items-center justify-between py-6 border-b border-border">
        <div className="flex items-center gap-4">
            <button onClick={() => setWeekOffset(w => w - 1)} className="text-muted-foreground hover:text-foreground transition-colors p-1 border border-transparent hover:border-border">
            <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-[13px] font-mono text-foreground tracking-wide bg-background px-3 py-1 border border-border">
            {getDate(0).toLocaleDateString("es-MX", { month: "short", day: "numeric" }).toUpperCase()}
            {" — "}
            {getDate(6).toLocaleDateString("es-MX", { month: "short", day: "numeric" }).toUpperCase()}
            </span>
            <button onClick={() => setWeekOffset(w => w + 1)} className="text-muted-foreground hover:text-foreground transition-colors p-1 border border-transparent hover:border-border">
            <ChevronRight className="h-4 w-4" />
            </button>
            {weekOffset !== 0 && (
            <button onClick={() => setWeekOffset(0)} className="text-[10px] font-mono text-primary tracking-[0.2em] hover:text-accent ml-2">HOY</button>
            )}
        </div>
        
        {/* Legend */}
        <div className="hidden lg:flex items-center gap-4 text-[9px] font-mono tracking-widest text-muted-foreground/60">
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 bg-primary" /> CONFIRMADA</div>
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 bg-accent opacity-50" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 5px, rgba(0,0,0,0.1) 5px, rgba(0,0,0,0.1) 10px)' }} /> PENDIENTE</div>
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 bg-destructive/80" /> CANCELADA</div>
        </div>
      </motion.div>

      {/* THE GRID */}
      <motion.div variants={itemVariants} className="overflow-x-auto mt-2 pb-10">
        <div className="min-w-[900px] bg-background border border-border">
          {/* Day headers */}
          <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-border bg-muted/10 sticky top-0 z-20">
            <div />
            {weekDays.map((day, i) => {
              const d = getDate(i);
              const isToday = d.toDateString() === today.toDateString();
              return (
                <div key={day} className={`py-4 text-center border-l border-border ${isToday ? 'bg-primary/5' : ''}`}>
                  <p className="text-[10px] font-mono text-muted-foreground/70 tracking-[0.2em]">{day}</p>
                  <p className={`text-[24px] font-display font-bold mt-0.5 ${isToday ? "text-primary" : "text-foreground"}`}>
                    {d.getDate()}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Time rows */}
          <div className="relative">
            {hours.map(hour => (
                <div key={hour} className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-border/40 group">
                <div className="py-2 text-right pr-3 text-[10px] font-mono text-muted-foreground/50 bg-background z-10 relative">
                    {hour}:00
                </div>
                {weekDays.map((_, di) => {
                    const booking = spaceBookings.find(b => b.day === di && hour >= b.startHour && hour < b.startHour + b.duration);
                    const isStart = booking && hour === booking.startHour;
                    
                    return (
                    <div 
                        key={di} 
                        onClick={() => !booking ? openCreateForm(di, hour) : null}
                        className={`border-l border-border/40 min-h-[48px] relative transition-colors ${
                            !booking ? "hover:bg-primary/5 cursor-crosshair" : ""
                        } ${getDate(di).toDateString() === today.toDateString() && !booking ? 'bg-primary/[0.02]' : ''}`}
                    >
                        {/* Empty slot interaction hint */}
                        {!booking && (
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Plus className="w-4 h-4 text-primary/30" />
                            </div>
                        )}

                        {/* Booking Block */}
                        {isStart && (
                        <div 
                            onClick={(e) => { e.stopPropagation(); openBookingDetails(booking); }}
                            className={`mx-1 mt-1 p-2 border-l-[3px] transition-all cursor-pointer flex flex-col justify-between absolute left-0 right-0 hover:brightness-110 shadow-sm
                                ${booking.status === 'confirmada' ? 'border-primary bg-primary/20 text-foreground' : 
                                booking.status === 'pendiente' ? 'border-accent bg-accent/20 text-foreground' : 
                                booking.status === 'cancelada' ? 'border-destructive bg-destructive/20 text-foreground opacity-60' : 
                                'border-foreground bg-foreground/10 text-foreground'}
                            `} 
                            style={{ 
                                height: `${booking.duration * 48 - 8}px`, 
                                minHeight: '40px', 
                                zIndex: 20,
                                backgroundImage: booking.status === 'pendiente' ? 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(0,0,0,0.03) 10px, rgba(0,0,0,0.03) 20px)' : 'none'
                            }}
                        >
                            <div>
                                <p className="text-[10px] font-mono font-bold tracking-wider uppercase truncate">
                                    {booking.clientType === 'externo' && <span className="mr-1 opacity-70">★</span>}
                                    {getClientName(booking)}
                                </p>
                                <p className="text-[8px] font-mono opacity-70 mt-0.5 flex items-center gap-1">
                                    <Clock className="w-2 h-2" />
                                    {booking.startHour}:00 - {booking.startHour + booking.duration}:00
                                </p>
                            </div>
                        </div>
                        )}
                    </div>
                    );
                })}
                </div>
            ))}
          </div>
        </div>
      </motion.div>
      </motion.div>

      {/* MANAGEMENT SHEET */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-md xl:max-w-xl overflow-y-auto">
          <div className="p-8">
            <SheetHeader className="text-left mb-8">
              <span className="text-[10px] font-mono text-primary tracking-[0.2em] uppercase">
                {spaces.find(s => s.id === (form.spaceId || selectedSpace))?.name} // {sheetMode === "create" ? "NUEVA RESERVA" : `RES-${selectedBooking?.id?.slice(-4) || '0000'}`}
              </span>
              <SheetTitle className="text-3xl font-display font-bold tracking-tighter mt-1 leading-none">
                {sheetMode === "create" ? "Agendar Sesión" : (selectedBooking ? getClientName(selectedBooking) : "Detalles")}
              </SheetTitle>
              {sheetMode === "view" && selectedBooking && (
                <div className="flex gap-2 mt-4">
                  <span className={`px-2 py-1 text-[9px] font-mono font-bold tracking-widest uppercase border ${
                      selectedBooking.status === 'confirmada' ? 'bg-primary/10 text-primary border-primary/20' : 
                      selectedBooking.status === 'cancelada' ? 'bg-destructive/10 text-destructive border-destructive/20' : 
                      selectedBooking.status === 'completada' ? 'bg-foreground/10 text-foreground border-foreground/20' : 
                      'bg-accent/10 text-accent border-accent/20'
                  }`}>
                      {selectedBooking.status}
                  </span>
                  {selectedBooking.clientType === 'externo' && (
                       <span className="px-2 py-1 text-[9px] font-mono font-bold tracking-widest uppercase bg-muted text-muted-foreground border border-border">
                       CLIENTE EXTERNO
                     </span>
                  )}
                </div>
              )}
            </SheetHeader>

            <div className="space-y-8">
                
              {/* Type Toggle (Only on create) */}
              {sheetMode === "create" && (
                <div className="flex bg-muted/30 p-1 border border-border rounded-none">
                    <button 
                        onClick={() => setForm({ ...form, clientType: "miembro" })}
                        className={`flex-1 py-3 text-[10px] font-mono tracking-widest transition-colors ${form.clientType === 'miembro' ? 'bg-background shadow-sm border border-border font-bold text-foreground' : 'text-muted-foreground'}`}
                    >
                        MIEMBRO ACTIVO
                    </button>
                    <button 
                         onClick={() => setForm({ ...form, clientType: "externo" })}
                         className={`flex-1 py-3 text-[10px] font-mono tracking-widest transition-colors ${form.clientType === 'externo' ? 'bg-background shadow-sm border border-border font-bold text-foreground' : 'text-muted-foreground'}`}
                    >
                        CLIENTE EXTERNO
                    </button>
                </div>
              )}

              {/* Client Info Form */}
              <div className="space-y-4">
                  <h4 className="text-[10px] font-mono tracking-widest text-muted-foreground border-b border-border pb-2">1. DATOS DEL CLIENTE</h4>
                  
                  {form.clientType === "miembro" ? (
                      <div className="space-y-2">
                        <Label className="text-[10px] font-mono">SELECCIONAR ARTISTA</Label>
                        <Select 
                            value={form.memberId} 
                            onValueChange={v => setForm({ ...form, memberId: v })}
                            disabled={sheetMode === "view"}
                        >
                            <SelectTrigger className="rounded-none border-input text-xs font-mono h-12 bg-transparent focus:ring-0">
                                <SelectValue placeholder="Elegir del roster..." />
                            </SelectTrigger>
                            <SelectContent className="rounded-none bg-background border-border">
                                {activeMembers.map(m => (
                                    <SelectItem key={m.id} value={m.id} className="text-xs font-mono rounded-none"><User className="w-3 h-3 inline mr-2 opacity-50"/>{m.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                      </div>
                  ) : (
                      <div className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-mono">NOMBRE O PRODUCTORA</Label>
                            <Input 
                                value={form.clientName || ""} 
                                onChange={e => setForm({ ...form, clientName: e.target.value })}
                                readOnly={sheetMode === "view"}
                                className="rounded-none h-12 text-xs font-mono bg-transparent border-input focus-visible:ring-0 focus-visible:border-foreground" 
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-mono flex items-center gap-2"><Mail className="w-3 h-3"/> EMAIL</Label>
                                <Input 
                                    value={form.clientEmail || ""} 
                                    onChange={e => setForm({ ...form, clientEmail: e.target.value })}
                                    readOnly={sheetMode === "view"}
                                    placeholder="contacto@..."
                                    className="rounded-none h-10 text-xs font-mono bg-transparent border-input focus-visible:ring-0" 
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-mono flex items-center gap-2"><Phone className="w-3 h-3"/> TELÉFONO</Label>
                                <Input 
                                    value={form.clientPhone || ""} 
                                    onChange={e => setForm({ ...form, clientPhone: e.target.value })}
                                    readOnly={sheetMode === "view"}
                                    placeholder="+52..."
                                    className="rounded-none h-10 text-xs font-mono bg-transparent border-input focus-visible:ring-0" 
                                />
                            </div>
                        </div>
                      </div>
                  )}
              </div>

              {/* Timing Form */}
              <div className="space-y-4">
                  <h4 className="text-[10px] font-mono tracking-widest text-muted-foreground border-b border-border pb-2">2. HORARIOS Y UBICACIÓN</h4>
                  <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-mono">DÍA MÁS PRÓXIMO</Label>
                        <Select value={form.day?.toString()} onValueChange={v => setForm({ ...form, day: parseInt(v) })} disabled={sheetMode === "view"}>
                            <SelectTrigger className="rounded-none border-input text-xs font-mono h-12 bg-transparent focus:ring-0"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-none bg-background border-border">
                                {weekDays.map((d, i) => <SelectItem key={i} value={i.toString()} className="text-xs font-mono rounded-none"><CalendarIcon className="w-3 h-3 inline mr-2 opacity-50"/>{d}</SelectItem>)}
                            </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-mono">ESPACIO</Label>
                        <Select value={form.spaceId} onValueChange={v => setForm({ ...form, spaceId: v })} disabled={sheetMode === "view"}>
                            <SelectTrigger className="rounded-none border-input text-xs font-mono h-12 bg-transparent focus:ring-0"><SelectValue /></SelectTrigger>
                            <SelectContent className="rounded-none bg-background border-border">
                                {spaces.map(s => <SelectItem key={s.id} value={s.id} className="text-xs font-mono rounded-none"><Building className="w-3 h-3 inline mr-2 opacity-50"/>{s.name}</SelectItem>)}
                            </SelectContent>
                        </Select>
                      </div>
                  </div>

                  <div className="flex items-center gap-4 bg-muted/20 p-4 border border-border">
                       <Clock className="w-5 h-5 text-muted-foreground shrink-0"/>
                       <div className="flex-1">
                           <Label className="text-[9px] font-mono text-muted-foreground tracking-widest block mb-1">INICIO</Label>
                           {sheetMode === "create" ? (
                               <select 
                                  value={form.startHour} 
                                  onChange={e => setForm({...form, startHour: parseInt(e.target.value)})}
                                  className="w-full bg-transparent text-xl font-display font-bold outline-none appearance-none"
                               >
                                  {hours.map(h => <option key={h} value={h} className="text-sm">{h}:00</option>)}
                               </select>
                           ) : (
                               <p className="text-xl font-display font-bold">{form.startHour}:00</p>
                           )}
                       </div>
                       <span className="text-muted-foreground/30 text-2xl font-light">—</span>
                       <div className="flex-1 text-right">
                            <Label className="text-[9px] font-mono text-muted-foreground tracking-widest block mb-1">DURACIÓN</Label>
                             {sheetMode === "create" ? (
                               <select 
                                  value={form.duration} 
                                  onChange={e => setForm({...form, duration: parseInt(e.target.value)})}
                                  className="w-full bg-transparent text-xl font-display font-bold outline-none appearance-none text-right"
                               >
                                  {[1,2,3,4,5,6,8,12].map(h => <option key={h} value={h} className="text-sm">{h} HRS</option>)}
                               </select>
                           ) : (
                               <p className="text-xl font-display font-bold">{form.duration} HRS</p>
                           )}
                       </div>
                  </div>
              </div>

              {/* Financial & Notes */}
              <div className="space-y-4 pt-4 border-t border-border">
                 {form.clientType === "externo" && (
                    <div className="bg-background border border-border p-4 mb-4 relative overflow-hidden group">
                        <DollarSign className="w-4 h-4 text-primary/30 absolute top-4 right-4" />
                        <span className="text-[10px] font-mono text-primary tracking-widest block mb-1">COTIZACIÓN EXTERNA</span>
                        <div className="flex items-baseline gap-1 mt-2">
                            <span className="text-sm font-mono text-muted-foreground">$</span>
                            {sheetMode === "create" ? (
                                <Input 
                                    type="number"
                                    value={form.externalCost || (spaces.find(s=>s.id===form.spaceId)?.hourlyRate || 0) * (form.duration || 2)}
                                    onChange={e => setForm({...form, externalCost: Number(e.target.value)})}
                                    className="bg-transparent border-0 border-b border-border rounded-none text-2xl font-display font-bold px-0 h-10 w-32 focus-visible:ring-0 focus-visible:border-primary"
                                />
                            ) : (
                                <span className="text-3xl font-display font-bold">{form.externalCost?.toLocaleString("es-MX") || 0}</span>
                            )}
                            <span className="text-[10px] font-mono text-muted-foreground ml-2">MXN</span>
                        </div>
                    </div>
                 )}

                 <div className="space-y-2">
                    <Label className="text-[10px] font-mono tracking-widest text-muted-foreground flex items-center gap-2">
                        <Info className="w-3 h-3" /> SOLICITUDES Y NOTAS TÉCNICAS
                    </Label>
                    <Textarea 
                      placeholder="Ej. Rider técnico, setup de microfonería, requerimientos de hospitality..."
                      value={form.notes || ""}
                      onChange={(e) => setForm({...form, notes: e.target.value})}
                      className="rounded-none bg-background border-border focus-visible:border-foreground focus-visible:ring-0 p-3 font-mono text-xs min-h-[100px] resize-none"
                    />
                 </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-8 border-t border-border space-y-3">
                  {sheetMode === "view" && selectedBooking && (
                      <div className="flex gap-2 mb-6 p-4 bg-muted/20 border border-border items-center justify-between">
                          <span className="text-[10px] font-mono tracking-wider">ESTADO DE RESERVA:</span>
                          <div className="flex gap-2">
                              {selectedBooking.status !== 'confirmada' && (
                                  <Button onClick={() => updateBookingStatus(selectedBooking.id, "confirmada")} size="sm" variant="outline" className="h-8 rounded-none text-[9px] font-mono border-primary text-primary hover:bg-primary/10 hover:text-primary"><Check className="w-3 h-3 mr-1"/> CONFIRMAR</Button>
                              )}
                              {selectedBooking.status !== 'cancelada' && (
                                  <Button onClick={() => updateBookingStatus(selectedBooking.id, "cancelada")} size="sm" variant="outline" className="h-8 rounded-none text-[9px] font-mono border-destructive text-destructive hover:bg-destructive/10 hover:text-destructive"><X className="w-3 h-3 mr-1"/> CANCELAR</Button>
                              )}
                          </div>
                      </div>
                  )}

                  <Button 
                    onClick={handleSaveBooking}
                    className="w-full rounded-none h-14 text-[12px] font-mono tracking-[0.2em] bg-foreground text-background hover:bg-primary hover:text-primary-foreground transition-colors shadow-lg"
                  >
                    {sheetMode === "create" ? "AGENDAR Y BLOQUEAR HORARIO" : "GUARDAR CAMBIOS EN EXPEDIENTE"}
                  </Button>
              </div>

            </div>
          </div>
        </SheetContent>
      </Sheet>

    </div>
  );
}
