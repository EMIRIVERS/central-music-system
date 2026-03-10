import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const spaces = [
  { id: "estudio-beige", name: "Beige", color: "bg-[#D4C5A9]" },
  { id: "estudio-negro", name: "Negro", color: "bg-foreground" },
  { id: "estudio-blanco", name: "Blanco", color: "bg-white border border-border" },
  { id: "cabina-podcast", name: "Podcast", color: "bg-muted-foreground" },
  { id: "estudio-verde", name: "Verde", color: "bg-emerald-500" },
  { id: "estudio-rojo", name: "Rojo", color: "bg-red-500" },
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

const weekDays = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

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
    <div className="space-y-8 pt-4">
      <div className="flex items-end justify-between animate-fade-in">
        <div>
          <h1 className="text-[32px] font-display font-bold text-foreground tracking-tight">Reservas</h1>
          <p className="text-muted-foreground mt-1 font-light">Gestión de estudios y espacios</p>
        </div>
        <Button className="rounded-full px-5 gap-2 shadow-soft h-10">
          <Plus className="h-4 w-4" />
          Nueva reserva
        </Button>
      </div>

      {/* Space pills */}
      <div className="flex gap-2 flex-wrap animate-fade-in" style={{ animationDelay: "0.1s" }}>
        {spaces.map((space) => (
          <button
            key={space.id}
            onClick={() => setSelectedSpace(space.id)}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full text-[13px] font-medium transition-all duration-200 ${
              selectedSpace === space.id
                ? "bg-foreground text-background shadow-medium"
                : "bg-card text-muted-foreground border border-border/50 hover:border-border shadow-soft"
            }`}
          >
            <span className={`w-2.5 h-2.5 rounded-full ${space.color} shrink-0`} />
            {space.name}
          </button>
        ))}
      </div>

      {/* Week nav */}
      <div className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: "0.15s" }}>
        <button
          onClick={() => setWeekOffset((w) => w - 1)}
          className="w-8 h-8 rounded-full border border-border/50 flex items-center justify-center hover:bg-muted/50 transition-colors"
        >
          <ChevronLeft className="h-4 w-4 text-muted-foreground" />
        </button>
        <span className="text-[14px] font-medium text-foreground min-w-[200px] text-center">
          {getDateForDay(0).toLocaleDateString("es-MX", { month: "long", day: "numeric" })}
          {" — "}
          {getDateForDay(6).toLocaleDateString("es-MX", { month: "long", day: "numeric" })}
        </span>
        <button
          onClick={() => setWeekOffset((w) => w + 1)}
          className="w-8 h-8 rounded-full border border-border/50 flex items-center justify-center hover:bg-muted/50 transition-colors"
        >
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>
        {weekOffset !== 0 && (
          <button
            onClick={() => setWeekOffset(0)}
            className="text-[12px] text-primary font-medium hover:underline ml-1"
          >
            Hoy
          </button>
        )}
      </div>

      {/* Calendar */}
      <div className="bg-card rounded-2xl shadow-soft border border-border/50 overflow-auto animate-fade-in" style={{ animationDelay: "0.2s" }}>
        <div className="min-w-[800px]">
          <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-border/50">
            <div className="p-4" />
            {weekDays.map((day, i) => {
              const date = getDateForDay(i);
              const isToday = date.toDateString() === today.toDateString();
              return (
                <div key={day} className="p-4 text-center border-l border-border/30">
                  <p className="text-[11px] text-muted-foreground font-medium">{day}</p>
                  <div className={`mt-1 w-8 h-8 mx-auto rounded-full flex items-center justify-center ${
                    isToday ? "bg-primary text-primary-foreground" : ""
                  }`}>
                    <span className={`text-[15px] font-semibold ${isToday ? "" : "text-foreground"}`}>
                      {date.getDate()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {hours.map((hour) => (
            <div key={hour} className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-border/20 last:border-b-0">
              <div className="p-2 text-[11px] text-muted-foreground/60 text-right pr-3 pt-3 font-light">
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
                    className={`border-l border-border/20 p-0.5 min-h-[48px] transition-colors ${
                      booking ? "bg-primary/[0.03]" : "hover:bg-muted/20"
                    }`}
                  >
                    {isStart && (
                      <div className="bg-primary text-primary-foreground rounded-lg px-2.5 py-1.5 text-[12px] mx-0.5 shadow-soft">
                        <p className="font-medium truncate">{booking.member}</p>
                        <p className="opacity-70 text-[11px] font-light">{booking.duration}h</p>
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
