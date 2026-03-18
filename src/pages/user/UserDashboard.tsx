import { motion, AnimatePresence } from "framer-motion";
import { 
  Timer, 
  Settings, 
  ArrowUpRight, 
  Zap, 
  ShieldCheck, 
  History, 
  CreditCard,
  Music2,
  Calendar,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Box,
  Terminal,
  Activity,
  Layers,
  Cpu,
  Fingerprint,
  Clock
} from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EtherealShadow } from "@/components/ui/etheral-shadow";
import { useCurrentUser } from "@/hooks/useCurrentUser";

// REFINED: Technical VU-Meter (High Density)
const VUMeter = ({ label, value, displayValue, color = "accent" }: { label: string, value: number, displayValue?: string, color?: string }) => {
  return (
    <div className="space-y-4 group">
      <div className="flex justify-between items-end border-b border-white/10 pb-2">
         <p className="text-[10px] font-mono text-muted-foreground tracking-[0.4em] uppercase font-black italic">{label}</p>
         <p className="text-xl font-display font-black italic uppercase tracking-tighter text-foreground">{displayValue || `${value}%`}</p>
      </div>
      <div className="h-6 bg-foreground/5 border border-white/5 relative flex gap-px p-1 overflow-hidden">
        {[...Array(24)].map((_, i) => (
          <motion.div 
            key={i}
            initial={{ scaleY: 0.2 }}
            animate={{ 
              scaleY: (i / 24) * 100 <= value ? [1, 0.8, 1] : 0.2,
              opacity: (i / 24) * 100 <= value ? 1 : 0.2,
              backgroundColor: (i / 24) * 100 <= value 
                ? (i > 18 ? "hsla(var(--accent), 1)" : "hsla(var(--foreground), 0.8)")
                : "hsla(var(--foreground), 0.1)"
            }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.05 }}
            className="flex-1 origin-bottom"
          />
        ))}
        {/* Analog Glint */}
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/5 to-transparent pointer-events-none" />
      </div>
    </div>
  );
};

// REFINED: Technical Module Container
const TechModule = ({ children, title, id }: { children: React.ReactNode, title: string, id: string }) => (
  <div className="relative border-2 border-border bg-background hover:border-accent/40 transition-colors group">
     <div className="absolute -top-3 -left-3 px-3 py-1 bg-background border-2 border-border text-[9px] font-mono font-black italic tracking-widest z-20 group-hover:border-accent group-hover:text-accent transition-colors uppercase">
        MOD_{id} // {title}
     </div>
     <div className="p-8 lg:p-10 pt-12">
        {children}
     </div>
     {/* Corner Details */}
     <div className="absolute top-0 right-0 p-2 opacity-5">
        <Cpu className="h-12 w-12" strokeWidth={0.5} />
     </div>
  </div>
);

export default function UserDashboard() {
  const { displayName } = useCurrentUser();
  // Split display name into two parts for the two-line hero heading
  const nameParts = displayName.trim().split(/\s+/);
  const nameFirst = nameParts[0] ?? displayName;
  const nameRest  = nameParts.slice(1).join(" ") || "";

  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-accent selection:text-accent-foreground overflow-hidden">
      {/* Brutalist Grid Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundSize: '40px 40px', backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)' }} />
      
      {/* GLOBAL GRAIN / NOISE LAYER (Explicit) */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[2] mix-blend-multiply" 
           style={{ backgroundImage: 'url("https://framerusercontent.com/images/g0QcWrxr87K0ufOxIUFBakwYA8.png")', backgroundSize: '100px 100px' }} />

      <div className="fixed inset-0 pointer-events-none z-[1]">
        <EtherealShadow 
          color="hsla(var(--foreground), 0.18)" 
          animation={{ scale: 80, speed: 40 }} 
          noise={{ opacity: 0.1, scale: 0.5 }}
        />
      </div>

      <div className="p-6 lg:p-16 max-w-[1800px] mx-auto w-full space-y-16 relative z-10">
        
        {/* ARTIST ENGINE HEADER (High Impact Tech) */}
        <header className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-12 border-b-2 border-border pb-12 lg:pb-24">
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <Zap className="h-5 w-5 text-accent fill-accent" />
              <div className="h-px w-24 bg-border" />
              <p className="text-[11px] font-mono text-muted-foreground tracking-[0.6em] uppercase italic font-black">
                 CORE_ENGINE // VIP_ACCESS
              </p>
            </div>
            <h2 className="text-[clamp(4rem,12vw,11rem)] font-display font-black tracking-tighter leading-[0.7] italic uppercase text-foreground">
               {nameFirst} {nameRest && <><br /><span className="text-outline-foreground text-transparent stroke-foreground stroke-2">{nameRest}</span></>}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-px bg-border border-2 border-border shadow-2xl w-full lg:w-auto overflow-hidden">
             <div className="p-10 bg-background space-y-2 group hover:bg-foreground hover:text-background transition-all cursor-crosshair">
                <p className="text-[10px] font-mono text-muted-foreground group-hover:text-background/40 tracking-widest uppercase italic font-black">SYSTEM_TIME</p>
                <p className="text-3xl font-display font-black italic uppercase tracking-tighter">
                   {currentTime.toLocaleTimeString([], { hour12: false })}
                </p>
             </div>
             <div className="p-10 bg-background space-y-2 group hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer">
                <p className="text-[10px] font-mono text-muted-foreground group-hover:text-accent-foreground/40 tracking-widest uppercase italic font-black">STATUS</p>
                <div className="flex items-center gap-3">
                   <div className="h-3 w-3 bg-accent animate-pulse" />
                   <p className="text-3xl font-display font-black italic uppercase tracking-tighter">ONLINE</p>
                </div>
             </div>
          </div>
        </header>
        
        {/* NEW: SYSTEM TIER & PROGRESSION BAR (High Fidelity Metrics) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border border-2 border-border shadow-2xl relative overflow-hidden group">
           {/* Scanline Detail */}
           <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-transparent via-white/[0.03] to-transparent h-20 animate-scanline z-20" />
           
           {[
             { label: "CATEGORIA_MIEMBRO", val: "DIAMOND_ELITE", icon: ShieldCheck, color: "text-accent" },
             { label: "HORAS_ACUMULADAS", val: "142.5 HR", icon: Clock, color: "text-foreground" },
             { label: "PROXIMO_NIVEL", val: "150 HRS", icon: Box, color: "text-foreground" },
             { label: "COBERTURA_ESTUDIO", val: "ESTUDIO_COMPLETO", icon: TrendingUp, color: "text-foreground" }
           ].map((stat, i) => (
             <div key={i} className="p-8 lg:p-12 bg-background space-y-4 hover:bg-foreground/[0.02] transition-colors relative">
                <div className="flex items-center gap-4 text-[9px] font-mono font-black text-muted-foreground/40 tracking-[0.4em] uppercase italic">
                   <stat.icon className="h-4 w-4" strokeWidth={1.5} /> {stat.label}
                </div>
                <div className={`text-3xl lg:text-5xl font-display font-black italic uppercase tracking-tighter ${stat.color}`}>
                   {stat.val}
                </div>
                {/* Visual Progress bar for the specific tier logic */}
                {i === 1 && (
                  <div className="h-1 w-full bg-border mt-4 relative overflow-hidden">
                    <motion.div 
                      className="absolute inset-y-0 left-0 bg-accent"
                      initial={{ width: 0 }}
                      animate={{ width: "95%" }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </div>
                )}
             </div>
           ))}
        </div>

        {/* MAIN ENGINE GRID (Balanced Density) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* LEFT COLUMN: PRIMARY METRICS (High Precision) */}
          <div className="lg:col-span-8 space-y-12">
             
             {/* SESSION LOCK: COUNTDOWN MODULE */}
             <TechModule id="001" title="NEXT_STUDIO_LOCK">
                <div className="flex flex-col md:flex-row items-center justify-between gap-12">
                   <div className="space-y-6 flex-1">
                      <div className="flex items-center gap-4 text-accent font-mono text-[11px] font-black tracking-[0.4em] uppercase italic">
                         <Timer className="h-5 w-5" /> T_MINUS_SESSION
                      </div>
                      <div className="flex gap-4 md:gap-8 items-end">
                         {[
                           { val: "02", unit: "HR" },
                           { val: "14", unit: "MIN" },
                           { val: "55", unit: "SEC" }
                         ].map((t, i) => (
                           <div key={i} className="flex flex-col items-center">
                              <p className="text-5xl md:text-8xl font-display font-black italic uppercase italic leading-none">{t.val}</p>
                              <p className="text-[9px] font-mono text-muted-foreground font-black tracking-[0.3em] uppercase mt-2">{t.unit}</p>
                           </div>
                         ))}
                      </div>
                   </div>
                   
                   <div className="w-full md:w-80 h-px md:h-24 bg-border hidden md:block" />

                   <div className="w-full md:w-[350px] space-y-6">
                      <div className="p-6 border border-border bg-foreground/[0.03] flex justify-between items-center group/item hover:border-accent transition-colors">
                         <div className="space-y-1">
                            <p className="text-[9px] font-mono text-muted-foreground uppercase font-black tracking-widest">ASSIGNED_UNIT</p>
                            <p className="text-xl font-display font-black italic uppercase">STUDIO_ONE</p>
                         </div>
                         <div className="h-10 w-10 border border-border flex items-center justify-center group-hover/item:bg-accent transition-all">
                            <Box className="h-5 w-5 group-hover/item:text-accent-foreground" strokeWidth={1.5} />
                         </div>
                      </div>
                      <Button className="w-full h-16 rounded-none bg-foreground text-background font-mono text-[11px] font-black tracking-[0.4em] uppercase hover:bg-accent hover:text-accent-foreground transition-all shadow-xl">
                         ACCESS_CONTROL_HUB <ChevronRight className="ml-3 h-5 w-5" />
                      </Button>
                   </div>
                </div>
             </TechModule>

             {/* SYSTEM BIOMETRICS (VU-Meters) */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                <TechModule id="002" title="DETALLES_MEMBRESIA">
                   {/* Fixed: Absolute units instead of percentages */}
                   <VUMeter label="HORAS_DISPONIBLES" value={85} displayValue="42.5 / 50 HRS" />
                   <div className="mt-8 pt-8 border-t border-border flex justify-between items-center text-[10px] font-mono font-bold tracking-widest text-muted-foreground italic">
                      <p>MEMBRECÍA_REF: VH_VIP_8492</p>
                      <p className="text-accent underline decoration-2 underline-offset-4">RENOVACIÓN_PENDIENTE</p>
                   </div>
                </TechModule>
                <TechModule id="003" title="ACCESO_Y_SEGURIDAD">
                   {/* Fixed: Status visualization instead of percentage meter */}
                   <div className="space-y-4 group">
                     <div className="flex justify-between items-end border-b border-white/10 pb-2">
                        <p className="text-[10px] font-mono text-muted-foreground tracking-[0.4em] uppercase font-black italic">ESTADO_ACCESO</p>
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
                          <p className="text-xl font-display font-black italic uppercase tracking-tighter text-emerald-500">SECURE_LEVEL_042</p>
                        </div>
                     </div>
                     <div className="p-6 bg-foreground/[0.03] border border-white/5 flex items-center justify-between">
                        <div className="flex gap-4 items-center">
                           <Fingerprint className="h-10 w-10 text-accent/40" strokeWidth={1} />
                           <div className="space-y-1">
                              <p className="text-[10px] font-mono font-black text-foreground tracking-widest uppercase italic leading-none">KEY_PROTOCOL_ACTIVE</p>
                              <p className="text-[8px] font-mono text-muted-foreground/60 uppercase tracking-widest font-black leading-none">BIOMETRIC_SYNC // ID_SALA: STUDIO_ONE</p>
                           </div>
                        </div>
                        <ShieldCheck className="h-5 w-5 text-accent animate-pulse" />
                     </div>
                   </div>
                </TechModule>
             </div>

          </div>

          {/* RIGHT COLUMN: SYSTEM FEED (Density & Context) */}
          <div className="lg:col-span-4 space-y-12">
             
             {/* QUICK ACCESS CONSOLE */}
             <div className="bg-foreground text-background p-10 space-y-10 shadow-2xl group border-l-8 border-accent">
                <div className="space-y-4">
                   <p className="text-[11px] font-mono text-accent font-black tracking-[0.5em] uppercase italic underline decoration-2 underline-offset-8">CMD_QUICK_ACTIONS</p>
                   <h3 className="text-4xl font-display font-black tracking-tighter uppercase italic leading-none">SYSTEM_LINKS</h3>
                </div>
                <div className="space-y-4 divide-y divide-background/10">
                   {[
                     { label: "VAULT_ACCESS", icon: ShieldCheck, ref: "/user/vault" },
                     { label: "BOOK_SESSION", icon: Calendar, ref: "/user/reservas" },
                     { label: "HARDWARE_INV", icon: Layers, ref: "/hardware" },
                     { label: "LEGAL_PORTAL", icon: History, ref: "/finance" }
                   ].map((link, i) => (
                     <button key={i} className="w-full flex justify-between items-center py-5 group/link hover:pl-4 transition-all duration-300">
                        <div className="flex items-center gap-5">
                           <link.icon className="h-4 w-4 text-accent" />
                           <span className="text-[11px] font-mono font-black tracking-[0.3em] uppercase">{link.label}</span>
                        </div>
                        <ArrowUpRight className="h-5 w-5 text-accent opacity-0 group-hover/link:opacity-100 transition-opacity" strokeWidth={3} />
                     </button>
                   ))}
                </div>
             </div>

             {/* LIVE LOG FEED (Industrial density) */}
             <div className="p-10 border-2 border-border bg-foreground/[0.02] space-y-10 group">
                <div className="flex justify-between items-center border-b-2 border-border pb-6">
                   <p className="text-[11px] font-mono text-muted-foreground tracking-[0.4em] uppercase italic font-black">LOG_SERVICE_FEED</p>
                   <Activity className="h-4 w-4 text-accent animate-pulse" />
                </div>
                <div className="space-y-6">
                   {[
                     { time: "18:04:22", msg: "SESSION_TICKET_GEN_VH392", type: "SYS" },
                     { time: "17:32:01", msg: "VAULT_DOC_V2_UPLOADED", type: "SEC" },
                     { time: "16:20:15", msg: "STUDIO_ONE_ENV_PREPED", type: "USR" },
                     { time: "14:10:00", msg: "MEMBERSHIP_RENEW_SYNC", type: "FIN" }
                   ].map((log, i) => (
                     <div key={i} className="flex gap-6 font-mono text-[10px] items-start opacity-40 group-hover:opacity-100 transition-opacity">
                        <span className="text-accent font-black">{log.time}</span>
                        <div className="flex flex-col">
                           <span className="font-black text-foreground tracking-widest">{log.msg}</span>
                           <span className="text-[8px] text-muted-foreground italic">TYPE:_{log.type}_AUTH_OK</span>
                        </div>
                     </div>
                   ))}
                </div>
             </div>

          </div>

        </div>
      </div>
    </div>
  );
}
