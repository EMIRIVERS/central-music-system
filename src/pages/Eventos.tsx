import { useState } from "react";
import { Plus, ArrowUpRight, Calendar, Users, MapPin, Clock, Ticket, CheckCircle2, History, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { EtherealShadow } from "@/components/ui/etheral-shadow";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type EventType = "showcase" | "workshop" | "residencia" | "listening";
type EventStatus = "draft" | "scheduled" | "live" | "completed" | "cancelled";

interface AgendaItem {
  time: string;
  activity: string;
}

interface Attendee {
  id: string;
  name: string;
  role: string;
  avatar: string;
}

interface Event {
  id: string;
  name: string;
  type: EventType;
  status: EventStatus;
  date: string;
  time: string;
  location: string;
  capacity: number;
  attendees: number;
  description: string;
  agenda: AgendaItem[];
  rsvpList: Attendee[];
  multimedia?: {
    photos: string[];
    videoUrl?: string;
  };
}

const mockEvents: Event[] = [
  { 
    id: "1", 
    name: "Camp de Rimas", 
    type: "workshop", 
    status: "scheduled",
    date: "2026-03-17", 
    time: "10:00", 
    location: "Galería / Lounge", 
    capacity: 20, 
    attendees: 15, 
    description: "Workshop intensivo de composición y rimas para artistas emergentes. 3 días de inmersión total.",
    agenda: [
      { time: "10:00", activity: "Apertura & Dinámicas de Grupo" },
      { time: "13:00", activity: "Técnicas de Punchline" },
      { time: "17:00", activity: "Sesión de Escritura Libre" }
    ],
    rsvpList: [
      { id: "m1", name: "Duki", role: "Mentor", avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop" },
      { id: "m2", name: "Bizarrap", role: "Beatmaker", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" }
    ]
  },
  { 
    id: "2", 
    name: "Artista Vs Productores / Central Sun", 
    type: "residencia", 
    status: "scheduled",
    date: "2026-05-02", 
    time: "12:00", 
    location: "Estudio Negro", 
    capacity: 10, 
    attendees: 0, 
    description: "Competencia de creación rápida: 1 Artista, 1 Productor, 1 Beat. Reto Central Sun.",
    agenda: [
      { time: "12:00", activity: "Sorteo de Parejas" },
      { time: "13:00", activity: "Inicio de Producción" },
      { time: "18:00", activity: "Presentación de Tracks" }
    ],
    rsvpList: []
  }
];

const statusStyles: Record<EventStatus, { color: string, label: string }> = {
  draft: { color: "text-muted-foreground border-muted-foreground/20 bg-muted-foreground/5", label: "BORRADOR" },
  scheduled: { color: "text-accent border-accent/20 bg-accent/5", label: "PROGRAMADO" },
  live: { color: "text-primary border-primary/20 bg-primary/5 dot-pulse", label: "EN VIVO" },
  completed: { color: "text-emerald-500 border-emerald-500/20 bg-emerald-500/5", label: "FINALIZADO" },
  cancelled: { color: "text-destructive border-destructive/20 bg-destructive/5", label: "CANCELADO" },
};

const typeDot: Record<EventType, string> = {
  showcase: "bg-primary dot-pulse",
  workshop: "bg-accent dot-pulse",
  residencia: "bg-emerald-400",
  listening: "bg-muted-foreground/40",
};

export default function Eventos() {
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [filter, setFilter] = useState<EventType | "all">("all");
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [formNombre, setFormNombre] = useState("");
  const [formTipo, setFormTipo] = useState<EventType | "">("");
  const [formFecha, setFormFecha] = useState("");
  const [formHora, setFormHora] = useState("");
  const [formLugar, setFormLugar] = useState("");
  const filtered = filter === "all" ? events : events.filter(e => e.type === filter);

  const updateEvent = (updated: Partial<Event>) => {
    if (!selectedEvent) return;
    const newEvents = events.map(e => e.id === selectedEvent.id ? { ...e, ...updated } : e);
    setEvents(newEvents);
    setSelectedEvent(prev => prev ? { ...prev, ...updated } : null);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1, delayChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } }
  };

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
      <motion.div variants={itemVariants} className="border-b border-border pb-6 sm:pb-10 relative">
        <div className="absolute top-0 right-0 text-[9px] font-mono tracking-[0.3em] text-muted-foreground/30 hidden sm:block">
          [SYS-PLN // EVENTS]
        </div>
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">PROGRAMAS</span>
        <h1 className="text-[clamp(2rem,5vw,4rem)] font-display font-bold tracking-tighter text-foreground leading-none mt-2">
          Eventos
        </h1>
        <p className="text-muted-foreground font-light mt-2 text-[15px]">
          Showcases · Workshops · Residencias · Listening Sessions
        </p>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 py-6 border-b border-border">
        <div className="flex flex-wrap gap-4 overflow-x-auto pb-2 sm:pb-0">
          {(["all", "showcase", "workshop", "residencia", "listening"] as const).map(type => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`text-[11px] font-mono tracking-[0.2em] transition-colors whitespace-nowrap ${
                filter === type ? "text-foreground" : "text-muted-foreground/30 hover:text-muted-foreground"
              }`}
            >
              {type === "all" ? "TODOS" : type.toUpperCase()}
            </button>
          ))}
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button className="w-full sm:w-auto sm:ml-auto rounded-none text-[10px] font-mono tracking-[0.2em] px-6 h-12 bg-foreground text-background hover:bg-foreground/90 shadow-2xl shrink-0">
              <Plus className="h-4 w-4 mr-2" />
              INICIAR PROGRAMA
            </Button>
          </SheetTrigger>
          <SheetContent className="bg-background border-l border-border w-full sm:max-w-md p-8 sm:p-12 overflow-y-auto">
            <SheetHeader className="mb-12">
              <SheetTitle className="text-[clamp(1.5rem,3vw,2.5rem)] font-display font-bold tracking-tighter text-foreground leading-none">
                NUEVO PROGRAMA
              </SheetTitle>
            </SheetHeader>
            <div className="space-y-8">
              <div className="space-y-3">
                <Label className="text-[10px] font-mono tracking-wider text-muted-foreground">TÍTULO DEL EVENTO</Label>
                <Input value={formNombre} onChange={(e) => setFormNombre(e.target.value)} className="rounded-none bg-transparent border-t-0 border-r-0 border-l-0 border-b-2 border-border focus-visible:border-foreground focus-visible:ring-0 px-0 font-display text-2xl h-14" placeholder="EJ. Showcase Mensual" />
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-mono tracking-wider text-muted-foreground">TIPO DE PROGRAMA</Label>
                <Select value={formTipo} onValueChange={(v) => setFormTipo(v as EventType)}>
                  <SelectTrigger className="rounded-none border-t-0 border-r-0 border-l-0 border-b-2 border-border focus:ring-0 px-0 font-mono text-sm h-12 bg-transparent text-foreground">
                    <SelectValue placeholder="Seleccionar formato" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none bg-background border-border">
                    <SelectItem value="showcase" className="font-mono text-xs rounded-none focus:bg-primary focus:text-primary-foreground">SHOWCASE</SelectItem>
                    <SelectItem value="workshop" className="font-mono text-xs rounded-none focus:bg-accent focus:text-accent-foreground">WORKSHOP</SelectItem>
                    <SelectItem value="residencia" className="font-mono text-xs rounded-none focus:bg-emerald-500 focus:text-emerald-950">RESIDENCIA</SelectItem>
                    <SelectItem value="listening" className="font-mono text-xs rounded-none focus:bg-foreground focus:text-background">LISTENING SESSION</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label className="text-[10px] font-mono tracking-wider text-muted-foreground">FECHA</Label>
                  <Input type="date" value={formFecha} onChange={(e) => setFormFecha(e.target.value)} className="rounded-none bg-transparent border-t-0 border-r-0 border-l-0 border-b-2 border-border focus-visible:border-foreground focus-visible:ring-0 px-0 font-mono text-sm h-12" />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-mono tracking-wider text-muted-foreground">HORA INICIO</Label>
                  <Input type="time" value={formHora} onChange={(e) => setFormHora(e.target.value)} className="rounded-none bg-transparent border-t-0 border-r-0 border-l-0 border-b-2 border-border focus-visible:border-foreground focus-visible:ring-0 px-0 font-mono text-sm h-12" />
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[10px] font-mono tracking-wider text-muted-foreground">ESPACIO REQUERIDO</Label>
                <Select value={formLugar} onValueChange={(v) => setFormLugar(v)}>
                  <SelectTrigger className="rounded-none border-t-0 border-r-0 border-l-0 border-b-2 border-border focus:ring-0 px-0 font-mono text-sm h-12 bg-transparent text-foreground">
                    <SelectValue placeholder="Seleccionar estudio/lounge" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none bg-background border-border">
                    <SelectItem value="Estudio Beige" className="font-mono text-xs rounded-none focus:bg-accent/10 focus:text-accent">ESTUDIO BEIGE</SelectItem>
                    <SelectItem value="Estudio Negro" className="font-mono text-xs rounded-none focus:bg-accent/10 focus:text-accent">ESTUDIO NEGRO</SelectItem>
                    <SelectItem value="Galería / Lounge" className="font-mono text-xs rounded-none focus:bg-accent/10 focus:text-accent">GALERÍA / LOUNGE</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => {
                  if (!formNombre.trim() || !formFecha) {
                    import('sonner').then(({ toast }) => {
                      toast.error("CAMPOS REQUERIDOS", {
                        description: "El título y la fecha del evento son obligatorios.",
                      });
                    });
                    return;
                  }
                  setEvents(prev => [{
                    id: Date.now().toString(),
                    name: formNombre.trim(),
                    type: (formTipo as EventType) || "showcase",
                    status: "draft",
                    date: formFecha,
                    time: formHora || "20:00",
                    location: formLugar || "Por asignar",
                    capacity: 50,
                    attendees: 0,
                    description: "Evento pendiente de detalles.",
                    agenda: [],
                    rsvpList: []
                  }, ...prev]);
                  setFormNombre("");
                  setFormTipo("");
                  setFormFecha("");
                  setFormHora("");
                  setFormLugar("");
                  import('sonner').then(({ toast }) => {
                    toast.success("PROGRAMA PUBLICADO", {
                      description: "El evento ya es visible en el calendario del venue.",
                    });
                  });
                }} className="w-full rounded-none h-14 text-[12px] font-mono tracking-[0.2em] bg-foreground text-background hover:bg-primary hover:text-primary-foreground transition-colors mt-8 shadow-2xl">
                PUBLICAR EVENTO
              </Button>
            </div>
          </SheetContent>
        </Sheet>
      </motion.div>

      {/* Events list */}
      <div className="grid grid-cols-1 gap-px bg-border mt-8">
        {filtered.map(event => (
          <motion.div 
            variants={itemVariants} 
            key={event.id} 
            onClick={() => setSelectedEvent(event)}
            className="group relative bg-background p-8 lg:p-12 hover:bg-foreground/[0.02] transition-all cursor-pointer overflow-hidden"
          >
            {/* Spotlight hover effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(1000px circle at left center, hsla(var(--primary), 0.04), transparent 50%)' }} />
            
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative z-10">
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-4">
                  <span className={`text-[9px] font-mono px-2 py-0.5 border ${statusStyles[event.status].color}`}>
                    {statusStyles[event.status].label}
                  </span>
                  <div className="flex items-center gap-2 text-muted-foreground/40 font-mono text-[9px] tracking-widest uppercase">
                    <Calendar className="h-3 w-3" />
                    {new Date(event.date).toLocaleDateString("es-MX", { day: "2-digit", month: "long" })}
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-3xl lg:text-4xl font-display font-bold tracking-tighter text-foreground group-hover:text-primary transition-colors leading-none">
                    {event.name}
                  </h3>
                  <p className="text-muted-foreground font-light text-[15px] lg:text-[16px] max-w-2xl leading-relaxed">
                    {event.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground tracking-widest uppercase bg-muted/30 px-3 py-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {event.location}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-muted-foreground tracking-widest uppercase">
                    <Clock className="h-3.5 w-3.5" />
                    {event.time} HRS
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-primary tracking-widest font-bold">
                    <Users className="h-3.5 w-3.5" />
                    {event.attendees}/{event.capacity} CAP
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-4 self-end lg:self-center">
                <div className="flex -space-x-3 overflow-hidden">
                  {event.rsvpList.slice(0, 3).map((attendee) => (
                    <img
                      key={attendee.id}
                      className="inline-block h-10 w-10 rounded-full border-2 border-background object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                      src={attendee.avatar}
                      alt={attendee.name}
                    />
                  ))}
                  {event.attendees > 3 && (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-background bg-muted text-[10px] font-mono font-bold">
                      +{event.attendees - 3}
                    </div>
                  )}
                </div>
                <div className="w-12 h-12 rounded-full border border-border group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-all duration-300">
                  <ArrowUpRight className="h-5 w-5" />
                </div>
              </div>
            </div>
            
            {/* Decorative bottom lines */}
            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-border transition-all group-hover:bg-primary/20" />
          </motion.div>
        ))}
      </div>

      {/* Event Detail Sheet */}
      <Sheet open={!!selectedEvent} onOpenChange={(open) => !open && setSelectedEvent(null)}>
        <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-[540px] xl:max-w-2xl flex flex-col h-screen overflow-hidden">
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {/* Header / Hero Section */}
            <div className="p-8 sm:p-12 border-b border-border bg-foreground/[0.02] relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:opacity-[0.05] transition-opacity">
                 <Calendar className="h-64 w-64 rotate-12" />
               </div>
               
               <div className="flex justify-between items-start mb-12 relative z-10">
                 <div className="flex-1 space-y-4">
                   <div className="flex items-center gap-3 mb-2">
                     <Select value={selectedEvent?.status} onValueChange={(v) => updateEvent({ status: v as EventStatus })}>
                       <SelectTrigger className="w-fit h-auto p-0 border-none bg-transparent hover:opacity-70 transition-opacity">
                          <span className={`text-[10px] font-mono px-2 py-0.5 border ${selectedEvent && statusStyles[selectedEvent.status].color}`}>
                            {selectedEvent && statusStyles[selectedEvent.status].label}
                          </span>
                       </SelectTrigger>
                       <SelectContent className="bg-background border-border rounded-none">
                         {(['draft', 'scheduled', 'live', 'completed', 'cancelled'] as const).map(s => (
                           <SelectItem key={s} value={s} className="font-mono text-[10px]">{statusStyles[s].label}</SelectItem>
                         ))}
                       </SelectContent>
                     </Select>
                     <span className="text-[10px] font-mono text-primary tracking-[0.3em] uppercase">{selectedEvent?.type}</span>
                   </div>
                   <Input 
                     value={selectedEvent?.name}
                     onChange={(e) => updateEvent({ name: e.target.value })}
                     className="text-4xl sm:text-5xl font-display font-bold tracking-tighter text-foreground leading-tight bg-transparent border-none p-0 h-auto focus-visible:ring-0 focus-visible:ring-offset-0"
                   />
                 </div>
               </div>

               <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 relative z-10 border-t border-foreground/5 pt-8">
                 <div className="space-y-1">
                   <Label className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">FECHA</Label>
                   <Input 
                     type="date"
                     value={selectedEvent?.date}
                     onChange={(e) => updateEvent({ date: e.target.value })}
                     className="text-[11px] font-mono font-bold text-foreground bg-transparent border-none p-0 h-auto focus-visible:ring-0"
                   />
                 </div>
                 <div className="space-y-1">
                   <Label className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">HORA</Label>
                   <Input 
                     type="time"
                     value={selectedEvent?.time}
                     onChange={(e) => updateEvent({ time: e.target.value })}
                     className="text-[11px] font-mono font-bold text-foreground bg-transparent border-none p-0 h-auto focus-visible:ring-0"
                   />
                 </div>
                 <div className="space-y-1">
                   <Label className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">LUGAR</Label>
                   <Input 
                     value={selectedEvent?.location}
                     onChange={(e) => updateEvent({ location: e.target.value })}
                     className="text-[11px] font-mono font-bold text-foreground bg-transparent border-none p-0 h-auto focus-visible:ring-0 uppercase placeholder:text-muted-foreground/30"
                     placeholder="ESTUDIO / LOUNGE"
                   />
                 </div>
                 <div className="space-y-1">
                   <Label className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">AFLUENCIA</Label>
                   <p className="text-[11px] font-mono font-bold text-foreground">{selectedEvent?.attendees}/{selectedEvent?.capacity} CONFIRMADOS</p>
                 </div>
               </div>
            </div>

            <div className="p-8 sm:p-12 space-y-16">
               {/* Description */}
               <div className="space-y-4">
                 <Label className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] uppercase">SINOPSIS DEL PROGRAMA</Label>
                 <textarea 
                   value={selectedEvent?.description}
                   onChange={(e) => updateEvent({ description: e.target.value })}
                   className="w-full text-[16px] lg:text-[18px] text-foreground/80 leading-relaxed font-light italic bg-transparent border-none p-0 h-auto focus:ring-0 resize-none min-h-[100px]"
                 />
               </div>

               {/* Agenda Timeline */}
               {selectedEvent?.agenda && selectedEvent.agenda.length > 0 && (
                 <div className="space-y-8">
                   <Label className="text-[10px] font-mono text-primary tracking-[0.2em] uppercase font-bold border-b border-primary/20 pb-2 block underline-offset-8">PROGRAMACIÓN / LINE-UP</Label>
                   <div className="space-y-8 ml-2 border-l border-border">
                     {selectedEvent.agenda.map((item, idx) => (
                       <div key={idx} className="relative pl-8 group">
                         <div className="absolute left-[-5px] top-1.5 w-2.5 h-2.5 rounded-none bg-background border border-border group-hover:bg-primary group-hover:border-primary transition-all" />
                         <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
                           <span className="text-[11px] font-mono font-bold tabular-nums text-primary">{item.time}</span>
                           <p className="text-[14px] font-display font-bold uppercase tracking-wide">{item.activity}</p>
                         </div>
                       </div>
                     ))}
                   </div>
                 </div>
               )}

               {/* RSVP List (Attendees) */}
               <div className="space-y-6">
                 <div className="flex justify-between items-baseline border-b border-foreground/10 pb-2">
                    <Label className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] uppercase">ASISTENTES CONFIRMADOS</Label>
                    <span className="text-[10px] font-mono text-muted-foreground tabular-nums">{selectedEvent?.attendees} / {selectedEvent?.capacity}</span>
                 </div>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border border border-border">
                   {selectedEvent?.rsvpList.map((person) => (
                     <div key={person.id} className="bg-background p-4 flex items-center gap-4 hover:bg-foreground/[0.02] transition-colors group">
                       <img src={person.avatar} className="h-10 w-10 rounded-full object-cover grayscale group-hover:grayscale-0 transition-all border border-border" />
                       <div>
                         <p className="text-[12px] font-display font-bold leading-none">{person.name}</p>
                         <p className="text-[9px] font-mono text-muted-foreground uppercase mt-1">{person.role}</p>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
            </div>
          </div>

          <div className="p-8 border-t border-border bg-foreground/[0.04] flex flex-col gap-4 relative z-20">
              <Button 
                onClick={() => setSelectedEvent(null)}
                className="w-full rounded-none h-16 text-[11px] font-mono tracking-[0.3em] bg-foreground text-background hover:bg-primary hover:text-primary-foreground transition-all font-bold shadow-lg"
               >
                CERRAR EXPEDIENTE DE PROGRAMA
              </Button>
          </div>
        </SheetContent>
      </Sheet>
      </motion.div>
    </div>
  );
}
