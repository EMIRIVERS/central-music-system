// src/pages/Reservas.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  User, 
  Clock, 
  Check, 
  X, 
  Building, 
  Info, 
  Calendar as CalendarIcon, 
  DollarSign, 
  Mail, 
  Phone,
  Search,
  Filter,
  MoreVertical,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const spaces = [
  { id: "estudio-beige", name: "BEIGE", dot: "bg-[#D4C5A9]", hourlyRate: 350 },
  { id: "estudio-negro", name: "NEGRO", dot: "bg-black", hourlyRate: 400 },
  { id: "estudio-blanco", name: "BLANCO", dot: "bg-[#F8FCFD] border border-foreground/20", hourlyRate: 300 },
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
  memberId?: string;
  memberName?: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  externalCost?: number;
  startHour: number; 
  duration: number; 
  day: number; 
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
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<"create" | "view">("view");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [form, setForm] = useState<Partial<Booking>>({ clientType: "miembro", spaceId: "estudio-beige", day: 0, startHour: 10, duration: 2, status: "pendiente" });

  const [search, setSearch] = useState("");

  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - (today.getDay() === 0 ? 6 : today.getDay() - 1) + weekOffset * 7);
  const getDate = (i: number) => { const d = new Date(startOfWeek); d.setDate(startOfWeek.getDate() + i); return d; };
  
  const searchLower = search.toLowerCase();
  const filteredBookings = search.trim()
    ? bookings.filter(b => {
        const clientName = getClientName(b).toLowerCase();
        const spaceId = b.spaceId.toLowerCase();
        const id = b.id.toLowerCase();
        return clientName.includes(searchLower) || spaceId.includes(searchLower) || id.includes(searchLower);
      })
    : bookings;

  const spaceBookings = filteredBookings.filter(b => b.spaceId === selectedSpace);

  const openCreateForm = (day: number, hour: number) => {
    setForm({ clientType: "miembro", spaceId: selectedSpace, day, startHour: hour, duration: 2, status: "pendiente", memberId: activeMembers[0].id });
    setSheetMode("create");
    setSelectedBooking(null);
    setIsSheetOpen(true);
  };

  const openBookingDetails = (booking: Booking) => {
    setSelectedBooking(booking);
    setForm(booking);
    setSheetMode("view");
    setIsSheetOpen(true);
  };

  const handleSaveBooking = () => {
    if (sheetMode === "create") {
      const newBooking: Booking = { ...form as Booking, id: Date.now().toString() };
      setBookings([...bookings, newBooking]);
    } else if (selectedBooking) {
      setBookings(bookings.map(b => b.id === selectedBooking.id ? { ...b, ...form } as Booking : b));
    }
    setIsSheetOpen(false);
    toast.success("SESIÓN GUARDADA", { className: "font-mono text-xs tracking-widest" });
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Brutalist Grid Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundSize: '40px 40px', backgroundImage: 'linear-gradient(to right, hsl(var(--foreground)/0.1) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--foreground)/0.1) 1px, transparent 1px)' }} />

      <div className="relative z-10 px-8 py-12">
        
        {/* HEADER AREA */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16 border-b border-border pb-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
               <Activity className="w-4 h-4 text-primary" />
               <span className="text-[10px] font-mono tracking-[0.4em] text-muted-foreground uppercase">CONTROL DE ACTIVIDAD // CALENDARIO</span>
            </div>
            <h1 className="text-6xl font-display font-bold tracking-tighter leading-tight flex items-center gap-4">
              Gantt <span className="text-muted-foreground/20 font-light text-5xl">/</span> <span className="italic font-medium">Ocupación</span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <span className="absolute left-3 top-1/2 -translate-y-1/2">
                <Search className="w-4 h-4 text-muted-foreground/40" />
              </span>
              <input
                type="text"
                placeholder="BUSCAR RESERVAS..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-muted/30 border-none px-10 py-3 text-[11px] font-mono tracking-wider focus:ring-1 focus:ring-primary/30 transition-all outline-none placeholder:text-muted-foreground/30 font-mono"
              />
            </div>
            <button className="p-3 bg-muted/30 text-muted-foreground hover:text-foreground transition-colors border border-transparent hover:border-border">
              <Filter className="w-4 h-4" />
            </button>
            <button 
               onClick={() => navigate("/reservas/nueva")}
               className="bg-primary text-primary-foreground p-3 px-6 text-[11px] font-mono font-bold tracking-[0.2em] flex items-center gap-2 hover:bg-primary/90 transition-colors shadow-2xl shadow-primary/20"
            >
              <Plus className="w-4 h-4" /> AGENDAR
            </button>
          </div>
        </div>

        {/* SPACE NAV & CALENDAR CONTROLS */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8 mb-8">
           <div className="flex items-center gap-2 p-1 bg-muted/20 border border-border w-fit overflow-x-auto scrollbar-hide">
              {spaces.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSelectedSpace(s.id)}
                  className={`px-4 py-2 text-[10px] font-mono tracking-[0.2em] whitespace-nowrap transition-all ${
                    selectedSpace === s.id ? "bg-background text-foreground shadow-sm font-bold" : "text-muted-foreground hover:text-foreground/60"
                  }`}
                >
                  {selectedSpace === s.id && <span className="inline-block w-1.5 h-1.5 rounded-full mr-2" style={{ backgroundColor: s.dot.match(/#\w+/) ? s.dot.match(/#\w+/)[0] : 'currentColor' }} />}
                  {s.name}
                </button>
              ))}
           </div>

           <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <button onClick={() => setWeekOffset(w => w - 1)} className="p-2 hover:bg-muted transition-colors rounded-full border border-border">
                   <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="px-6 py-2 bg-muted/10 border border-border font-mono text-xs tracking-widest font-bold">
                   {getDate(0).toLocaleDateString("es-MX", { month: "short", day: "numeric" }).toUpperCase()} 
                   <span className="mx-3 opacity-20">—</span>
                   {getDate(6).toLocaleDateString("es-MX", { month: "short", day: "numeric" }).toUpperCase()}
                </div>
                <button onClick={() => setWeekOffset(w => w + 1)} className="p-2 hover:bg-muted transition-colors rounded-full border border-border">
                   <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <button onClick={() => setWeekOffset(0)} className="text-[10px] font-mono tracking-[0.2em] text-primary hover:underline underline-offset-8 decoration-primary/40">ESTA SEMANA</button>
           </div>
        </div>

        {/* GANTT GRID */}
        <div className="bg-background border border-border overflow-hidden shadow-2xl shadow-black/5">
          <div className="overflow-x-auto">
            <div className="min-w-[1000px]">
              
              {/* Day Headers */}
              <div className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-border bg-muted/10">
                <div className="border-r border-border flex items-center justify-center">
                   <Clock className="w-3 h-3 opacity-20" />
                </div>
                {weekDays.map((day, i) => {
                  const d = getDate(i);
                  const isToday = d.toDateString() === today.toDateString();
                  return (
                    <div key={day} className={`py-6 text-center border-r border-border last:border-0 ${isToday ? 'bg-primary/5' : ''}`}>
                      <div className="text-[10px] font-mono text-muted-foreground/50 tracking-[0.3em] mb-1">{day}</div>
                      <div className={`text-2xl font-display font-bold ${isToday ? 'text-primary' : 'text-foreground'}`}>{d.getDate()}</div>
                    </div>
                  );
                })}
              </div>

              {/* Time Rows */}
              <div className="relative">
                {hours.map(hour => (
                  <div key={hour} className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-border/40 group relative hover:bg-muted/5 transition-colors">
                    <div className="py-4 text-center border-r border-border/60 text-[10px] font-mono text-muted-foreground/30 bg-muted/5">
                      {formatHour(hour)}
                    </div>
                    {weekDays.map((_, di) => {
                      const booking = spaceBookings.find(b => b.day === di && hour >= b.startHour && hour < b.startHour + b.duration);
                      const isStart = booking && hour === booking.startHour;
                      
                      return (
                        <div 
                          key={di} 
                          onClick={() => !booking && openCreateForm(di, hour)}
                          className={`border-r border-border/20 last:border-0 min-h-[64px] relative transition-all ${!booking ? 'cursor-pointer hover:bg-primary/[0.02]' : ''}`}
                        >
                          {/* Booking Block */}
                          {isStart && (
                            <motion.div 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              onClick={(e) => { e.stopPropagation(); openBookingDetails(booking); }}
                              className={`mx-1.5 mt-1.5 p-3 absolute left-0 right-0 z-20 cursor-pointer overflow-hidden transition-all hover:brightness-110 shadow-lg group/item
                                ${booking.status === 'confirmada' ? 'bg-primary text-primary-foreground border-white/10' : 
                                booking.status === 'pendiente' ? 'bg-accent text-accent-foreground border-black/10' : 
                                booking.status === 'cancelada' ? 'bg-destructive/40 text-foreground grayscale' : 
                                'bg-foreground text-background'}
                              `}
                              style={{ 
                                height: `${booking.duration * 64 - 8}px`,
                                borderLeft: '4px solid rgba(0,0,0,0.1)'
                              }}
                            >
                               <div className="flex flex-col h-full justify-between">
                                  <div className="space-y-0.5">
                                    <div className="text-[10px] font-mono font-bold tracking-wider uppercase truncate">{getClientName(booking)}</div>
                                    <div className="text-[8px] font-mono opacity-60 flex items-center gap-1">
                                      {formatHour(booking.startHour)} – {formatHour(booking.startHour + booking.duration)}
                                    </div>
                                  </div>
                                  {booking.status === 'pendiente' && (
                                    <div className="text-[8px] font-mono font-bold mt-2 opacity-50 flex items-center gap-1">
                                      <Info className="w-2 h-2" /> PENDIENTE PAGO
                                    </div>
                                  )}
                               </div>
                               <div className="absolute top-2 right-2 opacity-0 group-hover/item:opacity-100 transition-opacity">
                                  <MoreVertical className="w-3 h-3" />
                                </div>
                            </motion.div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="mt-8 flex items-center gap-8 px-4 py-2 text-[9px] font-mono tracking-widest text-muted-foreground/60 border-t border-border w-fit">
           <div className="flex items-center gap-2"><div className="w-2 h-2 bg-primary rounded-full" /> CONFIRMADA</div>
           <div className="flex items-center gap-2"><div className="w-2 h-2 bg-accent rounded-full" /> PENDIENTE</div>
           <div className="flex items-center gap-2"><div className="w-2 h-2 bg-foreground rounded-full opacity-20" /> COMPLETADA</div>
           <div className="flex items-center gap-2"><div className="w-2 h-2 bg-destructive/60 rounded-full" /> CANCELADA</div>
        </div>

      </div>

      {/* DETAIL SHEET */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-xl overflow-y-auto">
          <div className="p-12">
             <SheetHeader className="mb-12 border-b border-border pb-10">
                <div className="flex items-center gap-2 text-[10px] font-mono text-primary tracking-[0.4em] mb-4">
                   <Activity className="w-3 h-3" /> EXPEDIENTE // {selectedBooking?.id || "NUEVO Registro"}
                </div>
                <SheetTitle className="text-5xl font-display font-bold tracking-tighter leading-none italic">
                   {sheetMode === "create" ? "Agendar Sesión" : "Detalle Sesión"}
                </SheetTitle>
                {selectedBooking && (
                  <div className="mt-6 flex flex-wrap gap-2 text-[10px] font-mono">
                     <span className={`px-2 py-1 border ${selectedBooking.status === 'confirmada' ? 'border-primary text-primary' : 'border-muted-foreground/40 text-muted-foreground'}`}>
                        ESTADO: {selectedBooking.status.toUpperCase()}
                     </span>
                     <span className="px-2 py-1 border border-foreground text-foreground">
                        ESPACIO: {selectedBooking.spaceId.toUpperCase()}
                     </span>
                  </div>
                )}
             </SheetHeader>

             <div className="space-y-12 pb-20 font-mono">
                
                {/* 1. Cliente */}
                <section className="space-y-6">
                   <div className="text-[10px] font-mono tracking-[0.2em] text-muted-foreground/60 flex items-center gap-3">
                      <User className="w-3 h-3" /> INFORMACIÓN DEL CLIENTE
                   </div>
                   {sheetMode === "create" && (
                    <div className="flex border border-border bg-muted/10 p-1 mb-6">
                        <button onClick={() => setForm({ ...form, clientType: "miembro" })} className={`flex-1 py-3 text-[10px] font-mono ${form.clientType === 'miembro' ? 'bg-background shadow-sm font-bold' : 'opacity-40'}`}>MIEMBRO</button>
                        <button onClick={() => setForm({ ...form, clientType: "externo" })} className={`flex-1 py-3 text-[10px] font-mono ${form.clientType === 'externo' ? 'bg-background shadow-sm font-bold' : 'opacity-40'}`}>EXTERNO</button>
                    </div>
                   )}

                   {form.clientType === 'miembro' ? (
                      <div className="space-y-4">
                        <Label className="text-[10px] font-mono tracking-widest uppercase opacity-40">SELECCIONAR DEL ROSTER</Label>
                        <Select 
                           value={form.memberId} 
                           onValueChange={v => setForm({ ...form, memberId: v, memberName: activeMembers.find(m=>m.id===v)?.name })}
                           disabled={sheetMode === "view"}
                        >
                           <SelectTrigger className="rounded-none border-border h-14 bg-muted/5 font-mono text-xs uppercase px-6 focus:ring-1 focus:ring-primary/20">
                              <SelectValue placeholder="ELIGE UN ARTISTA..." />
                           </SelectTrigger>
                           <SelectContent className="rounded-none">
                              {activeMembers.map(m => (
                                 <SelectItem key={m.id} value={m.id} className="font-mono text-[10px] tracking-wider uppercase">{m.name}</SelectItem>
                              ))}
                           </SelectContent>
                        </Select>
                      </div>
                   ) : (
                      <div className="grid grid-cols-1 gap-6 bg-muted/5 p-6 border border-dashed border-border">
                         <div className="space-y-2">
                            <Label className="text-[9px] font-mono opacity-40">NOMBRE O CORPORATIVO</Label>
                            <Input value={form.clientName || ""} onChange={e => setForm({...form, clientName: e.target.value})} className="rounded-none border-x-0 border-t-0 border-b-border bg-transparent focus-visible:ring-0 px-0 h-10 font-mono text-sm uppercase placeholder:text-muted-foreground/20" />
                         </div>
                         <div className="grid grid-cols-2 gap-8">
                            <div className="space-y-2">
                               <Label className="text-[9px] font-mono opacity-40">EMAIL</Label>
                               <Input value={form.clientEmail || ""} onChange={e => setForm({...form, clientEmail: e.target.value})} className="rounded-none border-x-0 border-t-0 border-b-border bg-transparent focus-visible:ring-0 px-0 h-10 font-mono text-sm" />
                            </div>
                            <div className="space-y-2">
                               <Label className="text-[9px] font-mono opacity-40">TELÉFONO</Label>
                               <Input value={form.clientPhone || ""} onChange={e => setForm({...form, clientPhone: e.target.value})} className="rounded-none border-x-0 border-t-0 border-b-border bg-transparent focus-visible:ring-0 px-0 h-10 font-mono text-sm" />
                            </div>
                         </div>
                      </div>
                   )}
                </section>

                {/* 2. Sesión */}
                <section className="space-y-6">
                   <div className="text-[10px] font-mono tracking-[0.2em] text-muted-foreground/60 flex items-center gap-3">
                      <Clock className="w-3 h-3" /> PARÁMETROS DE LA SESIÓN
                   </div>
                   <div className="grid grid-cols-3 gap-px bg-border border border-border shadow-inner">
                      <div className="bg-background p-6 space-y-2">
                        <Label className="text-[9px] font-mono opacity-40 uppercase">Espacio</Label>
                        <Select value={form.spaceId} onValueChange={v => setForm({...form, spaceId: v})} disabled={sheetMode === "view"}>
                          <SelectTrigger className="border-0 p-0 h-auto bg-transparent focus:ring-0 font-display font-bold text-xl uppercase"><SelectValue /></SelectTrigger>
                          <SelectContent className="rounded-none">{spaces.map(s=><SelectItem key={s.id} value={s.id} className="font-mono text-xs">{s.name}</SelectItem>)}</SelectContent>
                        </Select>
                      </div>
                      <div className="bg-background p-6 space-y-2">
                        <Label className="text-[9px] font-mono opacity-40 uppercase">Inicio</Label>
                        <div className="font-display font-bold text-xl italic">{formatHour(form.startHour || 0)}</div>
                      </div>
                      <div className="bg-background p-6 space-y-2">
                        <Label className="text-[9px] font-mono opacity-40 uppercase">Horas</Label>
                        <Input type="number" value={form.duration} onChange={e=>setForm({...form, duration: parseInt(e.target.value)})} readOnly={sheetMode === "view"} className="border-0 p-0 h-auto bg-transparent focus-visible:ring-0 font-display font-bold text-xl" />
                      </div>
                   </div>
                </section>

                {/* 3. Notas */}
                <section className="space-y-4">
                   <Label className="text-[10px] font-mono tracking-[0.2em] text-muted-foreground flex items-center gap-3"><Info className="w-3 h-3"/> NOTAS TÉCNICAS Y RIDER</Label>
                   <Textarea 
                      placeholder="CUE LIST, SETUP DE MICROFONÍA, ETC..." 
                      value={form.notes || ""} 
                      onChange={e => setForm({...form, notes: e.target.value})}
                      className="rounded-none bg-muted/5 border-border min-h-[120px] font-mono text-[11px] p-4 focus-visible:ring-0" 
                   />
                </section>

                {/* Actions */}
                <div className="pt-10 border-t border-border flex flex-col gap-4">
                   <button 
                      onClick={handleSaveBooking}
                      className="group w-full h-16 bg-foreground text-background font-mono text-[11px] font-bold tracking-[0.3em] hover:bg-primary hover:text-primary-foreground transition-all duration-300 shadow-xl flex items-center justify-center gap-4"
                   >
                      <Check className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {sheetMode === "create" ? "CREAR REGISTRO" : "ACTUALIZAR DATOS"}
                   </button>
                   {sheetMode === "view" && selectedBooking && (
                     <div className="grid grid-cols-2 gap-4">
                        <button
                          onClick={() => {
                            setBookings(prev => prev.filter(b => b.id !== selectedBooking.id));
                            setIsSheetOpen(false);
                            toast.success("RESERVA REMOVIDA", { className: "font-mono text-xs tracking-widest" });
                          }}
                          className="h-12 border border-border text-[9px] font-mono tracking-widest hover:bg-muted/30 transition-all uppercase"
                        >
                          REMOVER
                        </button>
                        <button
                          onClick={() => {
                            toast.success("NOTIFICACIÓN ENVIADA", { description: "Cliente notificado", className: "font-mono text-xs tracking-widest" });
                          }}
                          className="h-12 border border-primary text-primary text-[9px] font-mono tracking-widest hover:bg-primary/5 transition-all uppercase"
                        >
                          NOTIFICAR CLIENTE
                        </button>
                     </div>
                   )}
                </div>

             </div>
          </div>
        </SheetContent>
      </Sheet>

    </div>
  );
}

function formatHour(h: number) {
  return `${String(h).padStart(2, "0")}:00`;
}
