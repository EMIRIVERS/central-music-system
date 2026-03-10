import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const spaces = [
  { id: "cabina-a", name: "Cabina A", type: "Grabación" },
  { id: "cabina-b", name: "Cabina B", type: "Grabación" },
  { id: "sala-juntas", name: "Sala de Juntas", type: "Reunión" },
  { id: "lounge", name: "Lounge", type: "Convivencia" },
  { id: "galeria", name: "Galería", type: "Exhibición" },
];

const hours = Array.from({ length: 14 }, (_, i) => i + 8); // 8am - 9pm

interface Booking {
  id: string;
  spaceId: string;
  member: string;
  startHour: number;
  duration: number; // in hours
  day: number; // 0-6
}

const mockBookings: Booking[] = [
  { id: "1", spaceId: "cabina-a", member: "María López", startHour: 10, duration: 3, day: 0 },
  { id: "2", spaceId: "cabina-b", member: "Carlos Ruiz", startHour: 14, duration: 2, day: 0 },
  { id: "3", spaceId: "cabina-a", member: "Sofía Chen", startHour: 16, duration: 4, day: 1 },
  { id: "4", spaceId: "sala-juntas", member: "Ana Martínez", startHour: 9, duration: 1, day: 2 },
  { id: "5", spaceId: "cabina-b", member: "María López", startHour: 11, duration: 2, day: 3 },
  { id: "6", spaceId: "lounge", member: "Carlos Ruiz", startHour: 18, duration: 2, day: 4 },
  { id: "7", spaceId: "cabina-a", member: "Ana Martínez", startHour: 8, duration: 3, day: 5 },
];

const weekDays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export default function Reservas() {
  const [selectedSpace, setSelectedSpace] = useState<string>("cabina-a");
  const [weekOffset, setWeekOffset] = useState(0);

  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + 1 + weekOffset * 7);

  const getDateForDay = (dayIndex: number) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + dayIndex);
    return d;
  };

  const spaceBookings = mockBookings.filter((b) => b.spaceId === selectedSpace);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-mono font-bold text-foreground">Reservas</h1>
          <p className="text-muted-foreground mt-1">Gestión de espacios y cabinas</p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva reserva
        </Button>
      </div>

      {/* Space Tabs */}
      <div className="flex gap-2 flex-wrap">
        {spaces.map((space) => (
          <button
            key={space.id}
            onClick={() => setSelectedSpace(space.id)}
            className={`px-4 py-2 rounded-md text-sm font-mono transition-colors border ${
              selectedSpace === space.id
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/50"
            }`}
          >
            {space.name}
          </button>
        ))}
      </div>

      {/* Week Navigation */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => setWeekOffset((w) => w - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="font-mono text-sm text-foreground">
          {getDateForDay(0).toLocaleDateString("es-MX", { month: "short", day: "numeric" })}
          {" — "}
          {getDateForDay(6).toLocaleDateString("es-MX", { month: "short", day: "numeric", year: "numeric" })}
        </span>
        <Button variant="outline" size="icon" onClick={() => setWeekOffset((w) => w + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        {weekOffset !== 0 && (
          <Button variant="ghost" size="sm" onClick={() => setWeekOffset(0)} className="text-xs font-mono">
            Hoy
          </Button>
        )}
      </div>

      {/* Calendar Grid */}
      <div className="bg-card border border-border rounded-lg shadow-card overflow-auto">
        <div className="min-w-[800px]">
          {/* Header */}
          <div className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-border">
            <div className="p-3 text-xs font-mono text-muted-foreground uppercase tracking-widest">
              Hora
            </div>
            {weekDays.map((day, i) => {
              const date = getDateForDay(i);
              const isToday = date.toDateString() === today.toDateString();
              return (
                <div
                  key={day}
                  className={`p-3 text-center border-l border-border ${isToday ? "bg-primary/5" : ""}`}
                >
                  <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground">{day}</p>
                  <p className={`text-lg font-mono font-bold ${isToday ? "text-primary" : "text-foreground"}`}>
                    {date.getDate()}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Time Slots */}
          {hours.map((hour) => (
            <div key={hour} className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-border last:border-b-0">
              <div className="p-3 text-xs font-mono text-muted-foreground text-right pr-4">
                {hour}:00
              </div>
              {weekDays.map((_, dayIndex) => {
                const booking = spaceBookings.find(
                  (b) => b.day === dayIndex && hour >= b.startHour && hour < b.startHour + b.duration
                );
                const isStart = booking && hour === booking.startHour;

                return (
                  <div
                    key={dayIndex}
                    className={`border-l border-border p-1 min-h-[48px] ${
                      booking ? "bg-primary/5" : "hover:bg-muted/30"
                    }`}
                  >
                    {isStart && (
                      <div className="bg-primary text-primary-foreground rounded px-2 py-1 text-xs font-sans">
                        <p className="font-medium truncate">{booking.member}</p>
                        <p className="opacity-80">{booking.duration}h</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
