import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { EtherealShadow } from "@/components/ui/etheral-shadow";
import { useTheme } from "@/components/theme-provider";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar, Users, DollarSign, ArrowRight, User, Settings, Info } from "lucide-react";
import logo1640 from "@/assets/logo-1640.png";

// Studio images
import studioBeige from "@/assets/ESTUDIOS/PORTADA/studio-beige.jpg";
import studioNegro from "@/assets/ESTUDIOS/PORTADA/studio-negro.jpg";
import studioBlanco from "@/assets/ESTUDIOS/studio-blanco.jpg";
import studioRojo from "@/assets/ESTUDIOS/PORTADA/studio-rojo.jpg";
import studioPodcast from "@/assets/studio-podcast.jpg";

// Member images
import memberOctavio from "@/assets/member-octavio.jpg";
import memberOnyx from "@/assets/member-onyx.jpg";
import member01 from "@/assets/member-01.jpg";
import member04 from "@/assets/member-04.jpg";
import member06 from "@/assets/member-06.jpg";
import member08 from "@/assets/member-08.jpg";
import memberGabito from "@/assets/member-gabito.jfif";
import memberJpi from "@/assets/member-jpi.jpg";
import member12 from "@/assets/member-12.jpg";
import memberAlak from "@/assets/member-alak.jpg";
import memberRelsb from "@/assets/member-relsb.jpg";

const members = [
  { name: "Octavio Cuadras", role: "Producer / DJ", status: "activo" as const, verified: true, img: memberOctavio },
  { name: "Onyx OD", role: "Vocalist", status: "activo" as const, verified: true, img: memberOnyx },
  { name: "Alak", role: "Vocalist", status: "activo" as const, verified: true, img: memberAlak },
  { name: "Rels B", role: "Vocalist / Writer", status: "activo" as const, verified: true, img: memberRelsb },
  { name: "Gabito Ballesteros", role: "Artist", status: "activo" as const, verified: true, img: memberGabito },
  { name: "JP-I", role: "Producer", status: "activo" as const, verified: true, img: memberJpi },
];

const studios = [
  { id: "01", name: "BEIGE", type: "GRABACIÓN", status: "en_uso" as const, member: "Onyx OD", role: "Vocalist", image: studioBeige, startTime: "10:30", duration: 6, specs: { INTERFAZ: "Apollo x8", MONITORES: "Focal Twin6", MICROFONÍA: "U87 Ai", DAW: "Pro Tools" } },
  { id: "02", name: "NEGRO", type: "MEZCLA", status: "libre" as const, member: null, role: null, image: studioNegro, startTime: null, duration: null, specs: { INTERFAZ: "HD I/O", MONITORES: "ATC SCM45A", MICROFONÍA: "N/A", DAW: "Pro Tools HD" } },
  { id: "03", name: "BLANCO", type: "MEZCLA", status: "libre" as const, member: null, role: null, image: studioBlanco, startTime: null, duration: null, specs: { INTERFAZ: "Antelope Orion", MONITORES: "Adam A7X", MICROFONÍA: "C414 XLII", DAW: "Logic Pro" } },
  { id: "04", name: "VERDE", type: "PRODUCCIÓN", status: "en_uso" as const, member: "Octavio Cuadras", role: "Producer / DJ", image: studioBlanco, startTime: "12:00", duration: 4, specs: { INTERFAZ: "Apollo Twin X", MONITORES: "Genelec 8040", MICROFONÍA: "SM7B", DAW: "Ableton Live" } },
  { id: "05", name: "ROJO", type: "MASTERING", status: "libre" as const, member: null, role: null, image: studioRojo, startTime: null, duration: null, specs: { INTERFAZ: "Crane Song", MONITORES: "PMC MB2S", MICROFONÍA: "N/A", DAW: "Sequoia" } },
  { id: "06", name: "PODCAST", type: "CABINA", status: "en_uso" as const, member: "Ana Martínez", role: "Producer", image: studioPodcast, startTime: "13:15", duration: 2, specs: { INTERFAZ: "RØDECaster", MONITORES: "KRK Rokit 5", MICROFONÍA: "4x SM7B", DAW: "Audition" } },
];

const calculateSessionInfo = (startTime: string | null, duration: number | null) => {
  if (!startTime || !duration) return { elapsed: "--:--", remaining: "--:--" };
  
  const [h, m] = startTime.split(':').map(Number);
  const start = new Date();
  start.setHours(h, m, 0);
  
  const now = new Date();
  const diffMs = now.getTime() - start.getTime();
  
  const elapsedH = Math.floor(diffMs / (1000 * 60 * 60));
  const elapsedM = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  const end = new Date(start.getTime() + duration * 60 * 60 * 1000);
  const remainMs = end.getTime() - now.getTime();
  
  const remainH = Math.max(0, Math.floor(remainMs / (1000 * 60 * 60)));
  const remainM = Math.max(0, Math.floor((remainMs % (1000 * 60 * 60)) / (1000 * 60)));
  
  return {
    elapsed: `${elapsedH.toString().padStart(2, '0')}:${elapsedM.toString().padStart(2, '0')}`,
    remaining: `${remainH.toString().padStart(2, '0')}:${remainM.toString().padStart(2, '0')}`
  };
};

const statusConfig = {
  activo: { text: "ACTIVO / VERIFICADO", bg: "bg-accent text-accent-foreground border-accent" },
  inactivo: { text: "PENDIENTE / SIN REVISIÓN", bg: "bg-muted-foreground/10 text-foreground border-border" },
  pendiente: { text: "PENDIENTE / VERIFICADO", bg: "bg-primary text-primary-foreground border-primary" },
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
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [studioList, setStudioList] = useState(studios);
  const [selectedStudio, setSelectedStudio] = useState<typeof studios[0] | null>(null);
  const [occupancy, setOccupancy] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [nextSession, setNextSession] = useState("14:30");

  const sessionInfo = selectedStudio && selectedStudio.status === "en_uso" 
    ? calculateSessionInfo(selectedStudio.startTime, selectedStudio.duration)
    : { elapsed: "00:00", remaining: "00:00" };

  useEffect(() => {
    const active = studioList.filter(s => s.status === "en_uso").length;
    setOccupancy(Math.round((active / studioList.length) * 100));
    setTotalRevenue(12450); // Mock daily revenue
  }, [studioList]);

  const isDark = theme === "dark" || (theme === "system" && typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1, delayChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } }
  };

  return (
    <div className="p-4 lg:p-6 relative">
      {/* Brutalist Grid Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundSize: '40px 40px', backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)' }} />
      
      {/* GLOBAL GRAIN / NOISE LAYER (Explicit) */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] z-[2] mix-blend-multiply" 
           style={{ backgroundImage: 'url("https://framerusercontent.com/images/g0QcWrxr87K0ufOxIUFBakwYA8.png")', backgroundSize: '100px 100px' }} />

      <div className="fixed inset-0 pointer-events-none z-[1]">
        <EtherealShadow
          color={isDark ? "hsla(var(--foreground), 0.18)" : "rgba(16, 54, 231, 0.08)"}
          animation={{ scale: 80, speed: 40 }}
          noise={{ opacity: 0.1, scale: 0.5 }}
          sizing="fill"
        />
      </div>
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10">
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center sm:items-start justify-between mb-8 gap-6">
        <div>
          <img src={logo1640} alt="1640" className="h-[clamp(3.5rem,10vw,8rem)] w-auto dark:invert-0 invert" />
        </div>
        <div className="text-center sm:text-right">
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
      </motion.div>

      {/* ═══ REAL-TIME METRICS BAR ═══ */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-foreground/10 border border-foreground/20 mb-8">
        <div className="bg-background p-6 flex items-center justify-between group hover:bg-foreground/[0.02] transition-colors relative cursor-default">
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(150px circle at left, hsla(var(--primary), 0.05), transparent 70%)' }} />
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] mb-1">OCUPACIÓN REAL</p>
            <p className="text-3xl font-display font-bold tracking-tighter text-foreground">{occupancy}%</p>
          </div>
          <Users className="h-8 w-8 text-foreground/10 group-hover:text-primary/40 transition-colors" />
        </div>
        <div className="bg-background p-6 flex items-center justify-between group hover:bg-foreground/[0.02] transition-colors relative cursor-default">
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(150px circle at left, hsla(var(--accent), 0.05), transparent 70%)' }} />
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] mb-1">INGRESOS HOY</p>
            <p className="text-3xl font-display font-bold tracking-tighter text-foreground">${totalRevenue.toLocaleString()}</p>
          </div>
          <DollarSign className="h-8 w-8 text-foreground/10 group-hover:text-accent/40 transition-colors" />
        </div>
        <div className="bg-background p-6 flex items-center justify-between group hover:bg-foreground/[0.02] transition-colors relative cursor-pointer" onClick={() => navigate('/reservas')}>
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(150px circle at left, hsla(var(--primary), 0.05), transparent 70%)' }} />
          <div>
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] mb-1">PRÓXIMA SESIÓN</p>
            <p className="text-3xl font-display font-bold tracking-tighter text-foreground">{nextSession} <span className="text-[10px] font-mono text-muted-foreground tracking-normal font-normal">HRS</span></p>
          </div>
          <Calendar className="h-8 w-8 text-foreground/10 group-hover:text-primary/40 transition-colors" />
        </div>
      </motion.div>

      {/* ═══ PANEL DE CONTROL DE ESTUDIOS ═══ */}
      <motion.div variants={itemVariants} className="border border-foreground/20 bg-background relative z-10 shadow-sm">
        <div className="flex items-center justify-between px-5 py-3 border-b border-foreground/20 relative">
          <div className="absolute top-1/2 left-4 -translate-y-1/2 text-[8px] font-mono tracking-widest text-muted-foreground/30 hidden sm:block">
            [SYS-CTL // DASH]
          </div>
          <h2 className="text-[13px] font-display font-bold tracking-[0.15em] text-foreground sm:ml-24">
            PANEL DE CONTROL DE ESTUDIOS
          </h2>
          <Clock />
        </div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {studioList.map((studio, i) => (
            <motion.div
              variants={itemVariants}
              key={studio.id}
              onClick={() => {
                if (studio.status === "libre") {
                   navigate(`/reservas?studio=${studio.id}`);
                } else {
                   setSelectedStudio(studio);
                }
              }}
              className={`p-4 group relative overflow-hidden bg-background cursor-pointer ${
                i < 3 ? "border-b border-foreground/20" : ""
              } ${i % 3 !== 2 ? "lg:border-r border-foreground/20" : ""} ${
                i % 2 === 0 && i < 4 ? "md:border-r border-foreground/20" : ""
              } hover:bg-foreground/[0.02] transition-colors`}
            >
              {/* Spotlight focus effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(800px circle at center, hsla(var(--primary), 0.05), transparent 40%)' }} />
              <div className="relative z-10 flex flex-col h-full">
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
              <div className="relative w-full aspect-[16/9] border border-foreground/15 mb-4 overflow-hidden group-hover:border-foreground/40 transition-colors">
                <img
                  src={studio.image}
                  alt={`Sala ${studio.name}`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                
                {/* Action Overlay */}
                <div className="absolute inset-0 bg-background/0 group-hover:bg-background/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 duration-300">
                  <div className="bg-foreground text-background px-4 py-2 font-mono text-[10px] tracking-widest flex items-center gap-2">
                    {studio.status === "libre" ? (
                      <>RESERVAR AHORA <ArrowRight className="h-3 w-3" /></>
                    ) : (
                        <>GESTIONAR SESIÓN <Settings className="h-3 w-3" /></>
                    )}
                  </div>
                </div>

                {/* Member overlay for active studios */}
                {studio.status === "en_uso" && studio.member && (
                  (() => {
                    const activeMember = members.find(m => m.name === studio.member);
                    const { elapsed, remaining } = calculateSessionInfo(studio.startTime, studio.duration);
                    return activeMember ? (
                      <div className="absolute bottom-0 left-0 right-0 bg-background/90 backdrop-blur-sm px-3 py-2 flex items-center gap-3 border-t border-foreground/10">
                        <div className="w-8 h-8 border border-foreground/30 overflow-hidden shrink-0">
                          <img
                            src={activeMember.img}
                            alt={activeMember.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="overflow-hidden flex-1">
                          <div className="flex justify-between items-baseline">
                            <p className="text-[10px] font-mono text-foreground truncate">{activeMember.name}</p>
                            <span className="text-[8px] font-mono text-muted-foreground whitespace-nowrap">INI: {studio.startTime}</span>
                          </div>
                          <div className="flex items-center justify-between gap-2 mt-0.5">
                            <span className="text-[8px] font-mono text-accent tracking-widest uppercase">Activo</span>
                            <div className="flex gap-2">
                               <span className="text-[8px] font-mono text-muted-foreground tabular-nums tracking-tighter">ELAPSED: {elapsed}</span>
                               <span className="text-[9px] font-mono text-primary tabular-nums tracking-tighter font-bold">-{remaining}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : null;
                  })()
                )}
              </div>

              {/* Specs table */}
              <div className="space-y-1 mb-4 flex-1">
                {Object.entries(studio.specs).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-center border-b border-foreground/[0.03] pb-1">
                    <span className="text-[9px] font-mono text-muted-foreground tracking-wider uppercase">{key}</span>
                    <span className="text-[10px] font-mono text-foreground tabular-nums">{value}</span>
                  </div>
                ))}
              </div>

              {studio.status === "en_uso" && (
                <div className="flex items-center gap-3 mt-auto">
                  <div className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full opacity-75 bg-accent"></span>
                    <span className="relative inline-flex h-1.5 w-1.5 bg-accent shadow-[0_0_8px_hsla(var(--accent),1)]"></span>
                  </div>
                  <span className="text-[8px] font-mono text-accent tracking-[0.25em] uppercase">Señal Activa</span>
                </div>
              )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* ═══ GESTIÓN DE MEMBRESÍAS ═══ */}
      <motion.div variants={itemVariants} className="border border-foreground/20 border-t-0 mt-8 bg-background relative z-10 shadow-sm">
        <div className="px-5 py-3 border-b border-foreground/20 relative">
          <div className="absolute top-1/2 left-4 -translate-y-1/2 text-[8px] font-mono tracking-widest text-muted-foreground/30 hidden sm:block">
            [SYS-ID // ARCHIVE]
          </div>
          <h2 className="text-[13px] font-display font-bold tracking-[0.15em] text-foreground sm:ml-24">
            GESTIÓN DE MEMBRESÍAS — ARCHIVO DE IDENTIDADES
          </h2>
        </div>

        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {members.map((member) => (
            <motion.div
              variants={itemVariants}
              key={member.name}
              onClick={() => navigate('/miembros')}
              className="border-b border-r border-foreground/20 p-3 group cursor-pointer hover:bg-foreground/[0.03] transition-colors relative overflow-hidden"
            >
              {/* Spotlight focus effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(400px circle at center, hsla(var(--primary), 0.05), transparent 40%)' }} />
              
              <div className="relative z-10">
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
              <p className="text-[8px] font-mono text-muted-foreground tracking-wider truncate uppercase">{member.role}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
      </motion.div>

      {/* ═══ QUICK-ACTION SHEET ═══ */}
      <Sheet open={!!selectedStudio} onOpenChange={(open) => !open && setSelectedStudio(null)}>
        <SheetContent className="bg-background border-l border-border w-full sm:max-w-md p-8 sm:p-12 overflow-y-auto">
          {selectedStudio && (
            <>
              <SheetHeader className="mb-12">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent dot-pulse" />
                  <span className="text-[10px] font-mono text-accent tracking-[0.3em] uppercase">Control de Sesión Activa</span>
                </div>
                <SheetTitle className="text-[clamp(1.5rem,3vw,2.5rem)] font-display font-bold tracking-tighter text-foreground leading-none">
                  SALA {selectedStudio.id} / {selectedStudio.name}
                </SheetTitle>
                <div className="flex flex-col gap-1 mt-3">
                  <p className="font-mono text-[11px] text-muted-foreground tracking-widest uppercase">
                    {selectedStudio.type} — INICIO: {selectedStudio.startTime || "N/A"}
                  </p>
                  <div className="flex items-center gap-4 mt-2 border border-foreground/10 p-3 bg-foreground/[0.02]">
                    <div className="flex-1">
                      <p className="text-[9px] font-mono text-muted-foreground uppercase mb-1">Transcurrido</p>
                      <p className="text-xl font-display font-bold text-foreground tabular-nums">{sessionInfo.elapsed} HRS</p>
                    </div>
                    <div className="w-px h-8 bg-foreground/10" />
                    <div className="flex-1 text-right">
                      <p className="text-[9px] font-mono text-primary uppercase mb-1">Restante</p>
                      <p className="text-xl font-display font-bold text-primary tabular-nums">-{sessionInfo.remaining} HRS</p>
                    </div>
                  </div>
                </div>
              </SheetHeader>

              <div className="space-y-10">
                <div className="space-y-4">
                  <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">Artista en Cabina</Label>
                  <div className="flex items-center gap-4 bg-foreground/5 p-4 border border-foreground/10 group cursor-pointer hover:border-foreground/30 transition-colors" onClick={() => navigate('/miembros')}>
                    <div className="w-12 h-12 border border-foreground/20 overflow-hidden">
                      <img src={members.find(m => m.name === selectedStudio.member)?.img} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                    </div>
                    <div>
                      <p className="text-sm font-display font-bold text-foreground tracking-wide">{selectedStudio.member}</p>
                      <p className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">Ver expediente completo <ArrowUpRight className="inline h-3 w-3" /></p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">Configuración de Hardware</Label>
                  <div className="grid grid-cols-1 gap-2">
                    {Object.entries(selectedStudio.specs).map(([k, v]) => (
                      <div key={k} className="flex justify-between items-center py-2 border-b border-foreground/[0.05]">
                        <span className="text-[10px] font-mono text-muted-foreground uppercase">{k}</span>
                        <span className="text-[11px] font-mono text-foreground font-bold">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 pt-6">
                  <Button
                    onClick={() => {
                      const newStatus = selectedStudio.status === "en_uso" ? "libre" : "en_uso";
                      setStudioList(prev =>
                        prev.map(s => s.id === selectedStudio.id ? { ...s, status: newStatus } : s)
                      );
                      setSelectedStudio(prev => prev ? { ...prev, status: newStatus } : prev);
                      toast.success(
                        newStatus === "libre" ? "SALA LIBERADA" : "SALA EN USO",
                        { description: `Sala ${selectedStudio.name} marcada como ${newStatus.replace("_", " ").toUpperCase()}`, className: "font-mono text-xs tracking-widest" }
                      );
                    }}
                    className="w-full rounded-none h-14 text-[11px] font-mono tracking-[0.2em] bg-foreground text-background hover:bg-accent hover:text-accent-foreground transition-colors overflow-hidden relative group"
                  >
                    <div className="absolute inset-x-0 bottom-0 h-0.5 bg-accent scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                    MODIFICAR STATUS DE SALA
                  </Button>
                  <Button variant="outline" className="w-full rounded-none h-14 text-[11px] font-mono tracking-[0.2em] border-border text-foreground hover:bg-foreground/5" onClick={() => navigate('/reservas')}>
                    IR AL CALENDARIO DE RESERVAS
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

const ArrowUpRight = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
);
