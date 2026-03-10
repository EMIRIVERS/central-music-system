import { useState } from "react";
import { Plus, CalendarDays, MapPin, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type EventType = "showcase" | "workshop" | "residencia" | "listening";

interface Event {
  id: string;
  name: string;
  type: EventType;
  date: string;
  time: string;
  location: string;
  capacity: number;
  attendees: number;
  description: string;
}

const mockEvents: Event[] = [
  { id: "1", name: "Showcase Marzo", type: "showcase", date: "2026-03-15", time: "20:00", location: "Galería", capacity: 80, attendees: 54, description: "Showcase mensual de miembros con set en vivo." },
  { id: "2", name: "Workshop: Mezcla en Dolby Atmos", type: "workshop", date: "2026-03-18", time: "16:00", location: "Estudio Beige", capacity: 12, attendees: 10, description: "Taller práctico de mezcla inmersiva." },
  { id: "3", name: "Residencia: Colectivo Noche", type: "residencia", date: "2026-03-22", time: "10:00", location: "Estudio Negro", capacity: 4, attendees: 4, description: "Residencia de 5 días para producción de EP." },
  { id: "4", name: "Listening Session: Álbum Preview", type: "listening", date: "2026-03-28", time: "19:00", location: "Lounge", capacity: 30, attendees: 12, description: "Escucha privada del nuevo álbum de María López." },
  { id: "5", name: "Workshop: Síntesis Modular", type: "workshop", date: "2026-04-02", time: "15:00", location: "Estudio Verde", capacity: 8, attendees: 3, description: "Introducción a síntesis modular con equipo de la casa." },
];

const typeLabels: Record<EventType, string> = {
  showcase: "Showcase",
  workshop: "Workshop",
  residencia: "Residencia",
  listening: "Listening",
};

const typeDot: Record<EventType, string> = {
  showcase: "bg-primary",
  workshop: "bg-accent",
  residencia: "bg-emerald-400",
  listening: "bg-muted-foreground",
};

export default function Eventos() {
  const [filter, setFilter] = useState<EventType | "all">("all");
  const filtered = filter === "all" ? mockEvents : mockEvents.filter((e) => e.type === filter);

  return (
    <div className="space-y-8 pt-4">
      <div className="flex items-end justify-between animate-fade-in">
        <div>
          <h1 className="text-[32px] font-display font-bold text-foreground tracking-tight">Eventos</h1>
          <p className="text-muted-foreground mt-1 font-light">Showcases, workshops y programas</p>
        </div>
        <Button className="rounded-full px-5 gap-2 shadow-soft h-10">
          <Plus className="h-4 w-4" />
          Nuevo evento
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap animate-fade-in" style={{ animationDelay: "0.1s" }}>
        {(["all", "showcase", "workshop", "residencia", "listening"] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all duration-200 ${
              filter === type
                ? "bg-foreground text-background shadow-medium"
                : "bg-card text-muted-foreground border border-border/50 hover:border-border shadow-soft"
            }`}
          >
            {type === "all" ? "Todos" : typeLabels[type]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-fade-in" style={{ animationDelay: "0.15s" }}>
        {filtered.map((event) => (
          <div
            key={event.id}
            className="bg-card rounded-2xl border border-border/50 shadow-soft card-boutique cursor-pointer p-7 group"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className={`w-2 h-2 rounded-full ${typeDot[event.type]}`} />
              <span className="text-[12px] text-muted-foreground font-medium">
                {typeLabels[event.type]}
              </span>
              <span className="ml-auto text-[12px] text-muted-foreground/60 flex items-center gap-1">
                <Users className="h-3 w-3" />
                {event.attendees}/{event.capacity}
              </span>
            </div>

            <h3 className="font-display font-semibold text-[18px] text-foreground tracking-tight mb-2 group-hover:text-primary transition-colors">
              {event.name}
            </h3>
            <p className="text-[13px] text-muted-foreground font-light leading-relaxed mb-5 line-clamp-2">
              {event.description}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 text-[12px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {new Date(event.date).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} · {event.time}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
                  {event.location}
                </span>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
