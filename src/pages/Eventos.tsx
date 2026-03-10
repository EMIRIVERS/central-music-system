import { useState } from "react";
import { Plus, CalendarDays, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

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
  { id: "2", name: "Workshop: Mezcla en Dolby Atmos", type: "workshop", date: "2026-03-18", time: "16:00", location: "Cabina A", capacity: 12, attendees: 10, description: "Taller práctico de mezcla inmersiva." },
  { id: "3", name: "Residencia: Colectivo Noche", type: "residencia", date: "2026-03-22", time: "10:00", location: "Cabina B", capacity: 4, attendees: 4, description: "Residencia de 5 días para producción de EP." },
  { id: "4", name: "Listening Session: Álbum Preview", type: "listening", date: "2026-03-28", time: "19:00", location: "Lounge", capacity: 30, attendees: 12, description: "Escucha privada del nuevo álbum de María López." },
  { id: "5", name: "Workshop: Síntesis Modular", type: "workshop", date: "2026-04-02", time: "15:00", location: "Cabina A", capacity: 8, attendees: 3, description: "Introducción a síntesis modular con equipo de la casa." },
];

const typeLabels: Record<EventType, string> = {
  showcase: "Showcase",
  workshop: "Workshop",
  residencia: "Residencia",
  listening: "Listening Session",
};

const typeStyles: Record<EventType, string> = {
  showcase: "bg-primary/10 text-primary border-primary/20",
  workshop: "bg-emerald-50 text-emerald-700 border-emerald-200",
  residencia: "bg-purple-50 text-purple-700 border-purple-200",
  listening: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function Eventos() {
  const [filter, setFilter] = useState<EventType | "all">("all");

  const filtered = filter === "all" ? mockEvents : mockEvents.filter((e) => e.type === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-mono font-bold text-foreground">Eventos</h1>
          <p className="text-muted-foreground mt-1">Showcases, workshops y programas</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo evento
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {(["all", "showcase", "workshop", "residencia", "listening"] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-md text-sm font-mono transition-colors border ${
              filter === type
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/50"
            }`}
          >
            {type === "all" ? "Todos" : typeLabels[type]}
          </button>
        ))}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((event) => (
          <div
            key={event.id}
            className="bg-card border border-border rounded-lg shadow-card p-6 hover:shadow-card-focus transition-shadow cursor-pointer"
          >
            <div className="flex items-start justify-between mb-3">
              <Badge variant="outline" className={typeStyles[event.type]}>
                {typeLabels[event.type]}
              </Badge>
              <div className="flex items-center gap-1 text-xs font-mono text-muted-foreground">
                <Users className="h-3 w-3" />
                {event.attendees}/{event.capacity}
              </div>
            </div>
            <h3 className="font-mono font-semibold text-lg text-foreground mb-2">{event.name}</h3>
            <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{event.description}</p>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {new Date(event.date).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} · {event.time}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {event.location}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
