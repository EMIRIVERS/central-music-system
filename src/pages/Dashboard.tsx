import { Users, CalendarDays, Music, Clock } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";

const recentActivity = [
  { id: 1, action: "Nueva reserva", detail: "Cabina A — María López", time: "Hace 2h" },
  { id: 2, action: "Pago registrado", detail: "Membresía Performer — Carlos Ruiz", time: "Hace 4h" },
  { id: 3, action: "Evento creado", detail: "Showcase Marzo 2026", time: "Ayer" },
  { id: 4, action: "Nuevo miembro", detail: "Ana Martínez — Producer", time: "Hace 2 días" },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-mono font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Vista general del sistema 1640</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Miembros activos" value={38} subtitle="de 50 lugares" icon={Users} />
        <MetricCard title="Lugares disponibles" value={12} subtitle="cupos abiertos" icon={Users} />
        <MetricCard title="Horas usadas" value="624" subtitle="este mes" icon={Clock} />
        <MetricCard title="Eventos este mes" value={5} subtitle="2 próximos" icon={Music} />
      </div>

      {/* Recent Activity */}
      <div className="bg-card border border-border rounded-lg shadow-card">
        <div className="p-6 border-b border-border">
          <h2 className="text-sm font-mono font-semibold uppercase tracking-widest text-foreground">
            Actividad reciente
          </h2>
        </div>
        <div className="divide-y divide-border">
          {recentActivity.map((item) => (
            <div key={item.id} className="px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-foreground">{item.action}</p>
                <p className="text-sm text-muted-foreground">{item.detail}</p>
              </div>
              <span className="text-xs font-mono text-muted-foreground whitespace-nowrap">
                {item.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
