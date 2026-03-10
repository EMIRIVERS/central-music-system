import { Users, Clock, Music, Zap } from "lucide-react";

const activity = [
  { action: "RESERVA", detail: "Estudio Negro — María López", time: "2H", live: true },
  { action: "PAGO", detail: "Membresía — Carlos Ruiz", time: "4H", live: false },
  { action: "EVENTO", detail: "Showcase Marzo 2026", time: "1D", live: false },
  { action: "MIEMBRO", detail: "Ana Martínez — Producer", time: "2D", live: false },
  { action: "MANT.", detail: "Minilogue XD — Estudio Verde", time: "3D", live: false },
];

export default function Dashboard() {
  return (
    <div className="px-8 py-10">
      {/* Hero metrics — massive typography */}
      <div className="border-b border-border pb-10 mb-0">
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">OVERVIEW</span>
        <h1 className="text-[clamp(3rem,8vw,7rem)] font-display font-bold tracking-tighter text-foreground leading-[0.85] mt-2">
          1640
        </h1>
        <p className="text-[clamp(1rem,2vw,1.25rem)] text-muted-foreground font-light mt-2 tracking-tight">
          Casa Creativa de Resonancia Cultural
        </p>
      </div>

      {/* Key numbers — raw, massive, no boxes */}
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {[
          { label: "MIEMBROS", value: "43", sub: "/50", icon: Users, pulse: true },
          { label: "CUPOS", value: "07", sub: "", icon: Zap, pulse: false },
          { label: "HORAS", value: "624", sub: "h", icon: Clock, pulse: true },
          { label: "EVENTOS", value: "05", sub: "", icon: Music, pulse: false },
        ].map((m, i) => (
          <div key={m.label} className={`py-10 ${i < 3 ? "border-r border-border" : ""} border-b border-border px-6`}>
            <div className="flex items-center gap-2 mb-4">
              {m.pulse && <div className="w-1.5 h-1.5 rounded-full bg-primary dot-pulse" />}
              <span className="text-[10px] font-mono text-muted-foreground tracking-[0.25em]">{m.label}</span>
            </div>
            <div className="flex items-baseline">
              <span className="text-[clamp(2.5rem,5vw,4.5rem)] font-display font-bold text-foreground tracking-tighter leading-none">
                {m.value}
              </span>
              {m.sub && (
                <span className="text-[clamp(1rem,2vw,1.5rem)] text-muted-foreground font-light ml-1">{m.sub}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Activity feed — raw list */}
      <div className="pt-0">
        <div className="py-6 border-b border-border">
          <span className="text-[10px] font-mono text-muted-foreground tracking-[0.25em]">ACTIVIDAD</span>
        </div>
        {activity.map((item, i) => (
          <div key={i} className="flex items-center justify-between py-5 border-b border-border group hover:border-primary/30 transition-colors">
            <div className="flex items-center gap-4">
              <div className={`w-1.5 h-1.5 rounded-full ${item.live ? "bg-accent dot-pulse-fast" : "bg-muted-foreground/30"}`} />
              <div>
                <span className="text-[10px] font-mono text-primary tracking-[0.2em]">{item.action}</span>
                <p className="text-[14px] text-foreground/80 font-light mt-0.5">{item.detail}</p>
              </div>
            </div>
            <span className="text-[11px] font-mono text-muted-foreground/40 tracking-wider">{item.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
