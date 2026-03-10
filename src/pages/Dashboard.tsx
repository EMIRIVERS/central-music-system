import { Users, Clock, Music, TrendingUp } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";

const recentActivity = [
  { id: 1, action: "Nueva reserva", detail: "Estudio Negro — María López", time: "Hace 2h" },
  { id: 2, action: "Pago registrado", detail: "Membresía — Carlos Ruiz", time: "Hace 4h" },
  { id: 3, action: "Evento creado", detail: "Showcase Marzo 2026", time: "Ayer" },
  { id: 4, action: "Nuevo miembro", detail: "Ana Martínez — Producer", time: "Hace 2 días" },
  { id: 5, action: "Mantenimiento", detail: "Minilogue XD — Estudio Verde", time: "Hace 3 días" },
];

export default function Dashboard() {
  return (
    <div className="space-y-10 pt-4">
      <div className="animate-fade-in">
        <h1 className="text-[32px] font-display font-bold text-foreground tracking-tight">
          Buenos días
        </h1>
        <p className="text-muted-foreground mt-1 font-light">
          Vista general de tu espacio creativo
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <MetricCard title="Miembros activos" value={38} subtitle="de 50 lugares" icon={Users} />
        <MetricCard title="Cupos abiertos" value={12} subtitle="disponibles" icon={TrendingUp} />
        <MetricCard title="Horas usadas" value="624" subtitle="este mes" icon={Clock} />
        <MetricCard title="Eventos" value={5} subtitle="2 próximos" icon={Music} />
      </div>

      <div className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
        <h2 className="text-lg font-display font-semibold text-foreground mb-5">
          Actividad reciente
        </h2>
        <div className="bg-card rounded-2xl shadow-soft border border-border/50 overflow-hidden">
          {recentActivity.map((item, i) => (
            <div
              key={item.id}
              className={`px-7 py-5 flex items-center justify-between hover:bg-muted/30 transition-colors duration-200 ${
                i !== recentActivity.length - 1 ? "border-b border-border/50" : ""
              }`}
            >
              <div className="flex items-center gap-4">
                <div className="w-2 h-2 rounded-full bg-primary/60" />
                <div>
                  <p className="text-[14px] font-medium text-foreground">
                    {item.action}
                  </p>
                  <p className="text-[13px] text-muted-foreground font-light mt-0.5">{item.detail}</p>
                </div>
              </div>
              <span className="text-[12px] text-muted-foreground/70 font-light whitespace-nowrap">
                {item.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
