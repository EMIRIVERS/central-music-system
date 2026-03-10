import { Users, Clock, Music, TrendingUp } from "lucide-react";
import { MetricCard } from "@/components/MetricCard";

const recentActivity = [
  { id: 1, action: "NUEVA RESERVA", detail: "Estudio Negro — María López", time: "2h" },
  { id: 2, action: "PAGO REGISTRADO", detail: "Membresía — Carlos Ruiz", time: "4h" },
  { id: 3, action: "EVENTO CREADO", detail: "Showcase Marzo 2026", time: "1d" },
  { id: 4, action: "NUEVO MIEMBRO", detail: "Ana Martínez — Producer", time: "2d" },
  { id: 5, action: "MANTENIMIENTO", detail: "Minilogue XD — Estudio Verde", time: "3d" },
];

export default function Dashboard() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-xs font-mono text-muted-foreground mt-2 tracking-wider uppercase">
          Vista general — 1640
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Miembros activos" value={38} subtitle="de 50 lugares" icon={Users} />
        <MetricCard title="Cupos abiertos" value={12} subtitle="disponibles" icon={TrendingUp} />
        <MetricCard title="Horas usadas" value="624" subtitle="este mes" icon={Clock} />
        <MetricCard title="Eventos" value={5} subtitle="2 próximos" icon={Music} />
      </div>

      {/* Activity */}
      <div className="bg-card border border-border rounded-sm shadow-card">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-foreground">
            Actividad reciente
          </h2>
        </div>
        <div className="divide-y divide-border">
          {recentActivity.map((item) => (
            <div key={item.id} className="px-6 py-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
              <div>
                <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-foreground">
                  {item.action}
                </p>
                <p className="text-sm text-muted-foreground mt-0.5">{item.detail}</p>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground tracking-wider">
                {item.time}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
