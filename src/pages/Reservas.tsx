import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const spaces = [
  { id: "estudio-beige", name: "Estudio Beige", color: "bg-[#D4C5A9]" },
  { id: "estudio-negro", name: "Estudio Negro", color: "bg-foreground" },
  { id: "estudio-blanco", name: "Estudio Blanco", color: "bg-card border border-border" },
  { id: "cabina-podcast", name: "Cabina Podcast", color: "bg-muted-foreground" },
  { id: "estudio-verde", name: "Estudio Verde", color: "bg-emerald-600" },
  { id: "estudio-rojo", name: "Estudio Rojo", color: "bg-red-600" },
];

const hours = Array.from({ length: 14 }, (_, i) => i + 8);

interface Booking {
  id: string;
  spaceId: string;
  member: string;
  startHour: number;
  duration: number;
  day: number;
}

const mockBookings: Booking[] = [
  { id: "1", spaceId: "estudio-beige", member: "María López", startHour: 10, duration: 3, day: 0 },
  { id: "2", spaceId: "estudio-negro", member: "Carlos Ruiz", startHour: 14, duration: 2, day: 0 },
  { id: "3", spaceId: "estudio-beige", member: "Sofía Chen", startHour: 16, duration: 4, day: 1 },
  { id: "4", spaceId: "cabina-podcast", member: "Ana Martínez", startHour: 9, duration: 2, day: 2 },
  { id: "5", spaceId: "estudio-negro", member: "María López", startHour: 11, duration: 2, day: 3 },
  { id: "6", spaceId: "estudio-verde", member: "Carlos Ruiz", startHour: 18, duration: 2, day: 4 },
  { id: "7", spaceId: "estudio-rojo", member: "Ana Martínez", startHour: 8, duration: 3, day: 5 },
  { id: "8", spaceId: "estudio-blanco", member: "Sofía Chen", startHour: 13, duration: 3, day: 1 },
  { id: "9", spaceId: "estudio-verde", member: "Luis Morales", startHour: 10, duration: 4, day: 2 },
];

const weekDays = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];

export default function Reservas() {
  const [selectedSpace, setSelectedSpace] = useState<string>("estudio-beige");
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
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Reservas</h1>
          <p className="text-xs font-mono text-muted-foreground mt-2 tracking-wider uppercase">
            Gestión de estudios y espacios
          </p>
        </div>
        <Button className="gap-2 rounded-sm font-mono text-xs uppercase tracking-wider">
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
            className={`flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-mono uppercase tracking-wider transition-all border ${
              selectedSpace === space.id
                ? "bg-foreground text-background border-foreground"
                : "bg-card text-muted-foreground border-border hover:border-foreground/30"
            }`}
          >
            <span className={`w-2.5 h-2.5 rounded-full ${space.color} shrink-0`} />
            {space.name}
          </button>
        ))}
      </div>

      {/* Week Nav */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" className="rounded-sm h-8 w-8" onClick={() => setWeekOffset((w) => w - 1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="font-mono text-sm text-foreground tracking-wide">
          {getDateForDay(0).toLocaleDateString("es-MX", { month: "short", day: "numeric" })}
          {" — "}
          {getDateForDay(6).toLocaleDateString("es-MX", { month: "short", day: "numeric", year: "numeric" })}
        </span>
        <Button variant="outline" size="icon" className="rounded-sm h-8 w-8" onClick={() => setWeekOffset((w) => w + 1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        {weekOffset !== 0 && (
          <Button variant="ghost" size="sm" onClick={() => setWeekOffset(0)} className="text-[10px] font-mono uppercase tracking-wider">
            Hoy
          </Button>
        )}
      </div>

      {/* Calendar */}
      <div className="bg-card border border-border rounded-sm shadow-card overflow-auto">
        <div className="min-w-[800px]">
          <div className="grid grid-cols-[72px_repeat(7,1fr)] border-b-2 border-foreground/10">
            <div className="p-3" />
            {weekDays.map((day, i) => {
              const date = getDateForDay(i);
              const isToday = date.toDateString() === today.toDateString();
              return (
                <div key={day} className={`p-3 text-center border-l border-border ${isToday ? "bg-primary/5" : ""}`}>
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground">{day}</p>
                  <p className={`text-xl font-display font-bold mt-0.5 ${isToday ? "text-primary" : "text-foreground"}`}>
                    {date.getDate()}
                  </p>
                </div>
              );
            })}
          </div>

          {hours.map((hour) => (
            <div key={hour} className="grid grid-cols-[72px_repeat(7,1fr)] border-b border-border last:border-b-0">
              <div className="p-2 text-[11px] font-mono text-muted-foreground text-right pr-3 pt-3">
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
                    className={`border-l border-border p-0.5 min-h-[48px] ${
                      booking ? "bg-primary/5" : "hover:bg-muted/30"
                    }`}
                  >
                    {isStart && (
                      <div className="bg-foreground text-background rounded-sm px-2 py-1.5 text-[11px] font-mono">
                        <p className="font-bold truncate uppercase tracking-wider">{booking.member}</p>
                        <p className="opacity-60 text-[10px]">{booking.duration}h</p>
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
