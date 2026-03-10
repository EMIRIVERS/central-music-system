import { useState, useEffect } from "react";

const studios = [
  { id: "01", name: "BEIGE", type: "GRABACIÓN", status: "en_uso" as const, member: "María López", engineer: "INGENIERO", specs: { ingeniero: "2.4", engeniero: "18 V", arue: "1.2 MB/s", artist: "4800 KHz" } },
  { id: "02", name: "NEGRO", type: "MEZCLA", status: "libre" as const, member: null, engineer: null, specs: { ingeniero: "1.8", engeniero: "15 V", arue: "0.0 MB/s", artist: "2000 KHz" } },
  { id: "03", name: "BLANCO", type: "MEZCLA", status: "libre" as const, member: null, engineer: null, specs: { ingeniero: "1.8", engeniero: "12 V", arue: "0.6 MB/s", artist: "2600 KHz" } },
  { id: "04", name: "VERDE", type: "PRODUCCIÓN", status: "en_uso" as const, member: "Carlos Ruiz", engineer: "PRODUCTOR", specs: { ingeniero: "3.1", engeniero: "20 V", arue: "2.4 MB/s", artist: "4400 KHz" } },
  { id: "05", name: "ROJO", type: "MASTERING", status: "libre" as const, member: null, engineer: null, specs: { ingeniero: "1.2", engeniero: "10 V", arue: "0.0 MB/s", artist: "1800 KHz" } },
  { id: "06", name: "PODCAST", type: "CABINA", status: "en_uso" as const, member: "Ana Martínez", engineer: "LOCUTORA", specs: { ingeniero: "0.8", engeniero: "8 V", arue: "0.4 MB/s", artist: "1200 KHz" } },
];

const members = [
  { name: "María López", role: "Vocalist", status: "activo", verified: true, initials: "ML" },
  { name: "Carlos Ruiz", role: "Producer", status: "activo", verified: true, initials: "CR" },
  { name: "Ana Martínez", role: "Producer", status: "activo", verified: true, initials: "AM" },
  { name: "Sofía Chen", role: "Engineer", status: "activo", verified: true, initials: "SC" },
  { name: "Diego Hernández", role: "Instrumentalist", status: "inactivo", verified: false, initials: "DH" },
  { name: "Luis Morales", role: "Rapper", status: "pendiente", verified: false, initials: "LM" },
  { name: "Valentina Ríos", role: "DJ", status: "activo", verified: true, initials: "VR" },
  { name: "Pablo Serrano", role: "Beatmaker", status: "activo", verified: true, initials: "PS" },
  { name: "Camila Torres", role: "Vocalist", status: "activo", verified: true, initials: "CT" },
  { name: "Roberto Díaz", role: "Engineer", status: "activo", verified: true, initials: "RD" },
  { name: "Elena Fuentes", role: "Producer", status: "pendiente", verified: false, initials: "EF" },
  { name: "Marco Vega", role: "Guitarist", status: "activo", verified: true, initials: "MV" },
];

const statusLabel: Record<string, { text: string; color: string }> = {
  activo: { text: "ACTIVO / VERIFICADO", color: "bg-accent text-accent-foreground" },
  inactivo: { text: "PENDIENTE / SIN REVISIÓN", color: "bg-muted-foreground/40 text-foreground" },
  pendiente: { text: "PENDIENTE / VERIFICADO", color: "bg-primary text-primary-foreground" },
};

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 100);
    return () => clearInterval(t);
  }, []);
  const pad = (n: number) => n.toString().padStart(2, "0");
  const ms = Math.floor(time.getMilliseconds() / 10).toString().padStart(2, "0");
  return (
    <div className="border border-border px-4 py-2 font-mono text-foreground tracking-wider">
      <span className="text-[clamp(1rem,2vw,1.5rem)]">
        {pad(time.getHours())}:{pad(time.getMinutes())}:{pad(time.getSeconds())}:
      </span>
      <span className="text-[clamp(0.8rem,1.5vw,1.2rem)] text-muted-foreground">{ms}</span>
      <span className="text-[10px] text-muted-foreground ml-1">ms</span>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-[clamp(4rem,10vw,8rem)] font-display font-bold tracking-tighter text-foreground leading-[0.85]">
            1640
          </h1>
        </div>
        <div className="text-right">
          <p className="text-[clamp(1rem,2.5vw,2rem)] font-display font-bold tracking-tight text-foreground leading-tight">
            CASA CREATIVA DE
          </p>
          <p className="text-[clamp(1rem,2.5vw,2rem)] font-display font-bold tracking-tight text-foreground leading-tight">
            PRODUCCIÓN CULTURAL ®
          </p>
          <p className="text-[clamp(0.8rem,1.5vw,1.25rem)] font-mono text-muted-foreground tracking-[0.3em] mt-2">
            EST. 2025 &nbsp; CDMX
          </p>
        </div>
      </div>

      {/* PANEL DE CONTROL DE ESTUDIOS */}
      <div className="border border-border">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="text-[14px] font-display font-bold tracking-[0.1em] text-foreground">
            PANEL DE CONTROL DE ESTUDIOS
          </h2>
          <Clock />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {studios.map((studio, i) => (
            <div
              key={studio.id}
              className={`border-b border-border p-5 ${
                i % 3 !== 2 ? "lg:border-r" : ""
              } ${i % 2 !== 1 ? "md:border-r lg:border-r-0" : "md:border-r-0"} ${
                i % 3 !== 2 ? "lg:border-r" : ""
              }`}
            >
              {/* Studio header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-[13px] font-display font-bold text-foreground tracking-wide">
                    SALA {studio.id} — {studio.name}
                  </h3>
                  <p className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] mt-0.5">
                    {studio.type}
                  </p>
                </div>
                <div
                  className={`px-3 py-1 text-[10px] font-mono font-bold tracking-wider ${
                    studio.status === "en_uso"
                      ? "bg-accent text-accent-foreground"
                      : "bg-primary text-primary-foreground"
                  }`}
                >
                  {studio.status === "en_uso" ? "EN USO / SESIÓN ACTIVA" : "LIBRE / DISPONIBLE"}
                </div>
              </div>

              {/* Avatar placeholder */}
              <div className="w-full aspect-[16/9] bg-secondary/50 border border-border mb-4 flex items-center justify-center">
                {studio.status === "en_uso" ? (
                  <div className="text-center">
                    <div className="w-12 h-12 bg-muted-foreground/20 border border-border mx-auto mb-2 flex items-center justify-center">
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {studio.member?.split(" ").map(n => n[0]).join("")}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-foreground">{studio.member}</p>
                    <p className="text-[9px] font-mono text-muted-foreground tracking-wider">{studio.engineer}</p>
                  </div>
                ) : (
                  <span className="text-[11px] font-mono text-muted-foreground/30 tracking-[0.3em]">SIN SESIÓN</span>
                )}
              </div>

              {/* Tech specs */}
              <div className="space-y-1.5">
                {Object.entries(studio.specs).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase">{key}</span>
                    <span className="text-[11px] font-mono text-foreground">{value}</span>
                  </div>
                ))}
              </div>

              {/* Activity indicator */}
              {studio.status === "en_uso" && (
                <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent dot-pulse-fast" />
                  <span className="text-[9px] font-mono text-accent tracking-[0.2em]">SEÑAL ACTIVA</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* GESTIÓN DE MEMBRESÍAS */}
      <div className="border border-border border-t-0">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-[14px] font-display font-bold tracking-[0.1em] text-foreground">
            GESTIÓN DE MEMBRESÍAS — ARCHIVO DE IDENTIDADES
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {members.map((member, i) => (
            <div
              key={member.name}
              className="border-b border-r border-border p-4 group cursor-pointer hover:bg-secondary/30 transition-colors"
            >
              {/* Avatar */}
              <div className="w-full aspect-square bg-secondary/50 border border-border mb-3 flex items-center justify-center relative">
                <span className="text-[clamp(1.2rem,3vw,2rem)] font-display font-bold text-muted-foreground/30">
                  {member.initials}
                </span>
                {member.status === "activo" && (
                  <div className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-primary dot-pulse" />
                )}
              </div>

              {/* Status badge */}
              <div
                className={`w-full py-1 px-2 text-[8px] font-mono font-bold tracking-wider text-center mb-2 ${
                  statusLabel[member.status].color
                }`}
              >
                {statusLabel[member.status].text}
              </div>

              {/* Name */}
              <p className="text-[11px] font-mono text-foreground truncate">{member.name}</p>
              <p className="text-[9px] font-mono text-muted-foreground tracking-wider">{member.role}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
