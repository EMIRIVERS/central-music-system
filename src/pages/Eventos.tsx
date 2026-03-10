import { useState } from "react";
import { Plus, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type EventType = "showcase" | "workshop" | "residencia" | "listening";

interface Event {
  id: string; name: string; type: EventType; date: string; time: string;
  location: string; capacity: number; attendees: number; description: string;
}

const mockEvents: Event[] = [
  { id: "1", name: "Showcase Marzo", type: "showcase", date: "2026-03-15", time: "20:00", location: "Galería", capacity: 80, attendees: 54, description: "Showcase mensual de miembros con set en vivo." },
  { id: "2", name: "Workshop: Mezcla en Dolby Atmos", type: "workshop", date: "2026-03-18", time: "16:00", location: "Estudio Beige", capacity: 12, attendees: 10, description: "Taller práctico de mezcla inmersiva." },
  { id: "3", name: "Residencia: Colectivo Noche", type: "residencia", date: "2026-03-22", time: "10:00", location: "Estudio Negro", capacity: 4, attendees: 4, description: "Residencia de 5 días para producción de EP." },
  { id: "4", name: "Listening Session: Álbum Preview", type: "listening", date: "2026-03-28", time: "19:00", location: "Lounge", capacity: 30, attendees: 12, description: "Escucha privada del nuevo álbum." },
  { id: "5", name: "Workshop: Síntesis Modular", type: "workshop", date: "2026-04-02", time: "15:00", location: "Estudio Verde", capacity: 8, attendees: 3, description: "Introducción a síntesis modular." },
];

const typeDot: Record<EventType, string> = {
  showcase: "bg-primary dot-pulse",
  workshop: "bg-accent dot-pulse",
  residencia: "bg-emerald-400",
  listening: "bg-muted-foreground/40",
};

export default function Eventos() {
  const [filter, setFilter] = useState<EventType | "all">("all");
  const filtered = filter === "all" ? mockEvents : mockEvents.filter(e => e.type === filter);

  return (
    <div className="px-8 py-10">
      <div className="border-b border-border pb-10">
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">PROGRAMAS</span>
        <h1 className="text-[clamp(2rem,5vw,4rem)] font-display font-bold tracking-tighter text-foreground leading-none mt-2">
          Eventos
        </h1>
        <p className="text-muted-foreground font-light mt-2 text-[15px]">
          Showcases · Workshops · Residencias · Listening Sessions
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-6 py-6 border-b border-border">
        {(["all", "showcase", "workshop", "residencia", "listening"] as const).map(type => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`text-[11px] font-mono tracking-[0.2em] transition-colors ${
              filter === type ? "text-foreground" : "text-muted-foreground/30 hover:text-muted-foreground"
            }`}
          >
            {type === "all" ? "TODOS" : type.toUpperCase()}
          </button>
        ))}
        <Button variant="ghost" className="ml-auto text-[10px] font-mono tracking-[0.2em] text-primary hover:text-accent hover:bg-transparent gap-2 px-0">
          <Plus className="h-3 w-3" />
          NUEVO
        </Button>
      </div>

      {/* Events list */}
      {filtered.map(event => (
        <div key={event.id} className="py-8 border-b border-border group cursor-pointer hover:border-primary/30 transition-colors">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-1.5 h-1.5 rounded-full ${typeDot[event.type]}`} />
                <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">
                  {event.type.toUpperCase()}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground/30 tracking-wider">
                  {new Date(event.date).toLocaleDateString("es-MX", { day: "2-digit", month: "short" }).toUpperCase()} · {event.time}
                </span>
              </div>
              <h3 className="text-[22px] font-display font-semibold text-foreground tracking-tight group-hover:text-primary transition-colors">
                {event.name}
              </h3>
              <p className="text-[14px] text-muted-foreground font-light mt-2 max-w-xl leading-relaxed">
                {event.description}
              </p>
              <div className="flex items-center gap-6 mt-4">
                <span className="text-[11px] font-mono text-muted-foreground/40 tracking-wider">{event.location.toUpperCase()}</span>
                <span className="text-[11px] font-mono text-muted-foreground/40 tracking-wider">
                  {event.attendees}/{event.capacity} ASISTENTES
                </span>
              </div>
            </div>
            <ArrowUpRight className="h-5 w-5 text-muted-foreground/10 group-hover:text-primary transition-colors mt-1 shrink-0" />
          </div>
        </div>
      ))}
    </div>
  );
}
