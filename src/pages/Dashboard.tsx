import { useState, useEffect } from "react";

// Studio images
import studioBeige from "@/assets/studio-beige.jpg";
import studioNegro from "@/assets/studio-negro.jpg";
import studioBlanco from "@/assets/studio-blanco.jpg";
import studio04 from "@/assets/studio-04.jpg";
import studioRojo from "@/assets/studio-rojo.jpg";
import studioPodcast from "@/assets/studio-podcast.jpg";

// Member images
import member01 from "@/assets/member-01.jpg";
import member02 from "@/assets/member-02.jpg";
import member03 from "@/assets/member-03.jpg";
import member04 from "@/assets/member-04.jpg";
import member05 from "@/assets/member-05.jpg";
import member06 from "@/assets/member-06.jpg";
import member07 from "@/assets/member-07.jpg";
import member08 from "@/assets/member-08.jpg";
import member09 from "@/assets/member-09.jpg";
import member10 from "@/assets/member-10.jpg";
import member11 from "@/assets/member-11.jpg";
import member12 from "@/assets/member-12.jpg";

const studios = [
  { id: "01", name: "BEIGE", type: "GRABACIÓN", status: "en_uso" as const, member: "María López", role: "VOCALIST", image: studioBeige, specs: { INGENIERO: "2.4", ENGENIERO: "18 V", ARUE: "1.2 MB/s", ARTIST: "4800 KHz" } },
  { id: "02", name: "NEGRO", type: "MEZCLA", status: "libre" as const, member: null, role: null, image: studioNegro, specs: { INGENIERO: "1.8", ENGENIERO: "15 V", ARUE: "0.0 MB/s", ARTIST: "2000 KHz" } },
  { id: "03", name: "BLANCO", type: "MEZCLA", status: "libre" as const, member: null, role: null, image: studioBlanco, specs: { INGENIERO: "1.8", ENGENIERO: "12 V", ARUE: "0.6 MB/s", ARTIST: "2600 KHz" } },
  { id: "04", name: "VERDE", type: "PRODUCCIÓN", status: "en_uso" as const, member: "Carlos Ruiz", role: "PRODUCER", image: studio04, specs: { INGENIERO: "3.1", ENGENIERO: "20 V", ARUE: "2.4 MB/s", ARTIST: "4400 KHz" } },
  { id: "05", name: "ROJO", type: "MASTERING", status: "libre" as const, member: null, role: null, image: studioRojo, specs: { INGENIERO: "1.2", ENGENIERO: "10 V", ARUE: "0.0 MB/s", ARTIST: "1800 KHz" } },
  { id: "06", name: "PODCAST", type: "CABINA", status: "en_uso" as const, member: "Ana Martínez", role: "LOCUTORA", image: studioPodcast, specs: { INGENIERO: "0.8", ENGENIERO: "8 V", ARUE: "0.4 MB/s", ARTIST: "1200 KHz" } },
];

const members = [
  { name: "María López", role: "Vocalist", status: "activo" as const, verified: true, img: member02 },
  { name: "Carlos Ruiz", role: "Producer / DJ", status: "activo" as const, verified: true, img: member01 },
  { name: "Ana Martínez", role: "Producer", status: "activo" as const, verified: true, img: member06 },
  { name: "Sofía Chen", role: "Sound Engineer", status: "activo" as const, verified: true, img: member04 },
  { name: "Diego Hernández", role: "Instrumentalist", status: "inactivo" as const, verified: false, img: member05 },
  { name: "Luis Morales", role: "Rapper", status: "pendiente" as const, verified: false, img: member07 },
  { name: "Valentina Ríos", role: "DJ", status: "activo" as const, verified: true, img: member08 },
  { name: "Pablo Serrano", role: "Beatmaker", status: "activo" as const, verified: true, img: member09 },
  { name: "Camila Torres", role: "Vocalist", status: "activo" as const, verified: true, img: member10 },
  { name: "Roberto Díaz", role: "Engineer", status: "activo" as const, verified: true, img: member03 },
  { name: "Elena Fuentes", role: "Producer", status: "pendiente" as const, verified: false, img: member12 },
  { name: "Marco Vega", role: "Guitarist", status: "activo" as const, verified: true, img: member11 },
];

const statusConfig = {
  activo: { text: "ACTIVO / VERIFICADO", bg: "bg-accent text-accent-foreground" },
  inactivo: { text: "PENDIENTE / SIN REVISIÓN", bg: "bg-muted-foreground/60 text-foreground" },
  pendiente: { text: "PENDIENTE / VERIFICADO", bg: "bg-primary text-primary-foreground" },
};

function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 50);
    return () => clearInterval(t);
  }, []);
  const p = (n: number) => n.toString().padStart(2, "0");
  const ms = Math.floor(time.getMilliseconds() / 10).toString().padStart(2, "0");
  return (
    <div className="border border-foreground/30 px-4 py-2 font-mono text-foreground tracking-wider inline-flex items-baseline gap-0">
      <span className="text-[clamp(1.1rem,2vw,1.6rem)] font-bold">
        {p(time.getHours())}:{p(time.getMinutes())}:{p(time.getSeconds())}:{ms}
      </span>
      <span className="text-[11px] text-muted-foreground ml-1">ms</span>
    </div>
  );
}

export default function Dashboard() {
  return (
    <div className="p-4 lg:p-6">
      {/* ═══ HEADER ═══ */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">1640</span>
          <h1 className="text-[clamp(4rem,12vw,9rem)] font-display font-bold tracking-[-0.06em] text-foreground leading-[0.8] -mt-1">
            1640
          </h1>
        </div>
        <div className="text-right">
          <p className="text-[clamp(1.1rem,3vw,2.2rem)] font-display font-bold tracking-tight text-foreground leading-[1.1]">
            CASA CREATIVA DE
          </p>
          <p className="text-[clamp(1.1rem,3vw,2.2rem)] font-display font-bold tracking-tight text-foreground leading-[1.1]">
            PRODUCCIÓN CULTURAL ®
          </p>
          <p className="text-[clamp(0.75rem,1.5vw,1.1rem)] font-mono text-muted-foreground tracking-[0.4em] mt-3">
            EST. 2025 &nbsp;&nbsp; CDMX
          </p>
        </div>
      </div>

      {/* ═══ PANEL DE CONTROL DE ESTUDIOS ═══ */}
      <div className="border border-foreground/20">
        <div className="flex items-center justify-between px-5 py-3 border-b border-foreground/20">
          <h2 className="text-[13px] font-display font-bold tracking-[0.15em] text-foreground">
            PANEL DE CONTROL DE ESTUDIOS
          </h2>
          <Clock />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {studios.map((studio, i) => (
            <div
              key={studio.id}
              className={`p-4 ${
                i < 3 ? "border-b border-foreground/20" : ""
              } ${i % 3 !== 2 ? "lg:border-r border-foreground/20" : ""} ${
                i % 2 === 0 && i < 4 ? "md:border-r border-foreground/20" : ""
              }`}
            >
              {/* Title + Status */}
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-[12px] font-display font-bold text-foreground tracking-wide">
                  SALA {studio.id} — {studio.name}
                </h3>
                <span
                  className={`px-2 py-0.5 text-[9px] font-mono font-bold tracking-wider whitespace-nowrap ${
                    studio.status === "en_uso"
                      ? "bg-accent text-accent-foreground"
                      : "bg-primary text-primary-foreground"
                  }`}
                >
                  {studio.status === "en_uso" ? "EN USO / SESIÓN ACTIVA" : "LIBRE / DISPONIBLE"}
                </span>
              </div>

              {/* Studio image */}
              <div className="relative w-full aspect-[16/10] border border-foreground/15 mb-3 overflow-hidden">
                <img
                  src={studio.image}
                  alt={`Sala ${studio.name}`}
                  className="w-full h-full object-cover"
                />
                {/* Member overlay for active studios */}
                {studio.status === "en_uso" && studio.member && (
                  <div className="absolute bottom-0 left-0 right-0 bg-background/80 backdrop-blur-sm px-3 py-2 flex items-center gap-3">
                    <div className="w-8 h-8 border border-foreground/30 overflow-hidden">
                      <img
                        src={
                          studio.member === "María López" ? member02 :
                          studio.member === "Carlos Ruiz" ? member01 :
                          member06
                        }
                        alt={studio.member}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-mono text-foreground">{studio.member}</p>
                      <p className="text-[8px] font-mono text-muted-foreground tracking-wider">{studio.role}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Specs table */}
              <div className="space-y-1">
                {Object.entries(studio.specs).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center">
                    <span className="text-[10px] font-mono text-muted-foreground tracking-wider">{key}</span>
                    <span className="text-[11px] font-mono text-foreground tabular-nums">{value}</span>
                  </div>
                ))}
              </div>

              {studio.status === "en_uso" && (
                <div className="flex items-center gap-2 mt-3 pt-2 border-t border-foreground/10">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent dot-pulse-fast" />
                  <span className="text-[8px] font-mono text-accent tracking-[0.25em]">SEÑAL ACTIVA</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ═══ GESTIÓN DE MEMBRESÍAS ═══ */}
      <div className="border border-foreground/20 border-t-0">
        <div className="px-5 py-3 border-b border-foreground/20">
          <h2 className="text-[13px] font-display font-bold tracking-[0.15em] text-foreground">
            GESTIÓN DE MEMBRESÍAS — ARCHIVO DE IDENTIDADES
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {members.map((member) => (
            <div
              key={member.name}
              className="border-b border-r border-foreground/20 p-3 group cursor-pointer hover:bg-foreground/[0.03] transition-colors"
            >
              {/* Photo */}
              <div className="w-full aspect-square border border-foreground/15 mb-2 overflow-hidden relative">
                <img
                  src={member.img}
                  alt={member.name}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                />
              </div>

              {/* Status badge */}
              <div className={`w-full py-1 text-[7px] font-mono font-bold tracking-[0.15em] text-center mb-1.5 ${statusConfig[member.status].bg}`}>
                {statusConfig[member.status].text}
              </div>

              {/* Info */}
              <p className="text-[10px] font-mono text-foreground truncate">{member.name}</p>
              <p className="text-[8px] font-mono text-muted-foreground tracking-wider truncate">{member.role}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
