import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const spaces = [
  { id: "estudio-beige", name: "BEIGE", dot: "bg-[#D4C5A9]" },
  { id: "estudio-negro", name: "NEGRO", dot: "bg-foreground" },
  { id: "estudio-blanco", name: "BLANCO", dot: "bg-foreground/40 border border-foreground/60" },
  { id: "cabina-podcast", name: "PODCAST", dot: "bg-muted-foreground" },
  { id: "estudio-verde", name: "VERDE", dot: "bg-emerald-500" },
  { id: "estudio-rojo", name: "ROJO", dot: "bg-red-500" },
];

const hours = Array.from({ length: 14 }, (_, i) => i + 8);
const weekDays = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"];

interface Booking { id: string; spaceId: string; member: string; startHour: number; duration: number; day: number; }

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

export default function Reservas() {
  const [selectedSpace, setSelectedSpace] = useState("estudio-beige");
  const [weekOffset, setWeekOffset] = useState(0);
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + 1 + weekOffset * 7);
  const getDate = (i: number) => { const d = new Date(startOfWeek); d.setDate(startOfWeek.getDate() + i); return d; };
  const spaceBookings = mockBookings.filter(b => b.spaceId === selectedSpace);

  return (
    <div className="px-8 py-10">
      <div className="border-b border-border pb-10">
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">RESERVAS</span>
        <h1 className="text-[clamp(2rem,5vw,4rem)] font-display font-bold tracking-tighter text-foreground leading-none mt-2">
          Estudios
        </h1>
      </div>

      {/* Spaces */}
      <div className="flex items-center gap-6 py-6 border-b border-border overflow-x-auto">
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
        <Button variant="ghost" className="ml-auto text-[10px] font-mono tracking-[0.2em] text-primary hover:text-accent hover:bg-transparent gap-2 px-0 shrink-0">
          <Plus className="h-3 w-3" />
          NUEVA
        </Button>
      </div>

      {/* Week nav */}
      <div className="flex items-center gap-4 py-6 border-b border-border">
        <button onClick={() => setWeekOffset(w => w - 1)} className="text-muted-foreground hover:text-foreground transition-colors">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-[13px] font-mono text-foreground tracking-wide">
          {getDate(0).toLocaleDateString("es-MX", { month: "short", day: "numeric" }).toUpperCase()}
          {" — "}
          {getDate(6).toLocaleDateString("es-MX", { month: "short", day: "numeric" }).toUpperCase()}
        </span>
        <button onClick={() => setWeekOffset(w => w + 1)} className="text-muted-foreground hover:text-foreground transition-colors">
          <ChevronRight className="h-4 w-4" />
        </button>
        {weekOffset !== 0 && (
          <button onClick={() => setWeekOffset(0)} className="text-[10px] font-mono text-primary tracking-[0.2em] hover:text-accent">HOY</button>
        )}
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Day headers */}
          <div className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-border">
            <div />
            {weekDays.map((day, i) => {
              const d = getDate(i);
              const isToday = d.toDateString() === today.toDateString();
              return (
                <div key={day} className="py-4 text-center border-l border-border">
                  <p className="text-[10px] font-mono text-muted-foreground/50 tracking-[0.2em]">{day}</p>
                  <p className={`text-[20px] font-display font-bold mt-1 ${isToday ? "text-primary" : "text-foreground/70"}`}>
                    {d.getDate()}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Time rows */}
          {hours.map(hour => (
            <div key={hour} className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-border/50">
              <div className="py-3 text-right pr-4 text-[10px] font-mono text-muted-foreground/30">{hour}:00</div>
              {weekDays.map((_, di) => {
                const booking = spaceBookings.find(b => b.day === di && hour >= b.startHour && hour < b.startHour + b.duration);
                const isStart = booking && hour === booking.startHour;
                return (
                  <div key={di} className={`border-l border-border/30 min-h-[44px] ${booking ? "bg-primary/[0.04]" : ""}`}>
                    {isStart && (
                      <div className="px-2 py-1.5 border-l-2 border-primary ml-0.5">
                        <p className="text-[11px] font-mono text-primary truncate">{booking.member.split(" ")[0].toUpperCase()}</p>
                        <p className="text-[10px] text-muted-foreground/50">{booking.duration}H</p>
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
