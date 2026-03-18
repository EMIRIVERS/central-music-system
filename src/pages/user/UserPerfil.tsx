import { motion } from "framer-motion";
import { 
  Instagram, 
  Youtube, 
  Twitter, 
  Music, 
  Share2, 
  Download, 
  ExternalLink, 
  Play, 
  Globe,
  Camera,
  FileText,
  Mail,
  ChevronRight,
  Zap,
  Terminal,
  Activity,
  Layers,
  ArrowUpRight,
  Cpu,
  ShieldCheck,
  Fingerprint,
  Calendar,
  Settings
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EtherealShadow } from "@/components/ui/etheral-shadow";

// REFINED: Member Hero (Focus on Studio Usage)
const MemberHero = ({ displayName }: { displayName: string }) => (
  <section className="relative h-[85vh] flex flex-col justify-end p-8 lg:p-24 overflow-hidden border-b-4 border-border">
    {/* Cinematic Background */}
    <div className="absolute inset-0 z-0 overflow-hidden">
      <motion.img 
        initial={{ scale: 1.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.45 }}
        transition={{ duration: 2, ease: "easeOut" }}
        src="https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=2070&auto=format&fit=crop" 
        className="w-full h-full object-cover grayscale mix-blend-luminosity" 
        alt="Member Hero"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90" />
      <div className="absolute inset-0 bg-black/50 mix-blend-multiply" />
      
      {/* Technical Blueprint Overlays */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.08]" style={{ backgroundImage: 'linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
      <div className="absolute top-24 left-24 p-8 border border-white/10 hidden xl:block animate-pulse">
         <p className="text-[9px] font-mono text-white/40 font-black tracking-[0.5em] uppercase">MEMBER_ID // VH-A42-2026</p>
      </div>
      <div className="absolute bottom-1/2 right-12 h-64 w-px bg-white/10 hidden xl:block" />
    </div>

    {/* Content Container */}
    <div className="relative z-10 space-y-16">
      <motion.div 
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="space-y-6"
      >
        <div className="flex items-center gap-6">
           <Zap className="h-6 w-6 text-accent fill-accent" />
           <div className="h-px w-24 bg-accent/40" />
           <span className="text-[13px] font-mono text-accent font-black tracking-[0.6em] uppercase italic">ESTUDIO_VERIFICADO_LEVEL_042</span>
        </div>
        <h1 className="text-[clamp(5rem,15vw,12rem)] font-display font-black tracking-tighter leading-[0.7] italic uppercase text-foreground">
           {displayName}
        </h1>
      </motion.div>

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 pt-16 border-t-2 border-border/40">
         <div className="flex gap-20">
            <div className="space-y-2">
               <p className="text-[11px] font-mono text-muted-foreground tracking-[0.4em] uppercase italic font-black">HORAS_MES</p>
               <p className="text-4xl lg:text-5xl font-display font-black italic uppercase">48.5 HRS</p>
            </div>
            <div className="space-y-2">
               <p className="text-[11px] font-mono text-muted-foreground tracking-[0.4em] uppercase italic font-black">RESERVAS_ACT</p>
               <p className="text-4xl lg:text-5xl font-display font-black italic uppercase">03 SESIONES</p>
            </div>
         </div>
         <div className="flex gap-6 w-full lg:w-auto">
           <Button className="flex-1 lg:flex-none rounded-none h-24 px-16 bg-foreground text-background hover:bg-accent hover:text-accent-foreground font-mono text-[13px] font-black tracking-[0.5em] uppercase transition-all shadow-2xl relative group overflow-hidden" onClick={() => window.location.href = '/user/reservas'}>
              <span className="relative z-10">NUEVA_RESERVA</span>
              <Calendar className="relative z-10 ml-6 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              <div className="absolute inset-0 bg-accent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
           </Button>
           <Button variant="outline" className="rounded-none h-24 w-24 border-2 border-border hover:bg-foreground hover:text-background transition-all">
              <Settings className="h-8 w-8" />
           </Button>
         </div>
      </div>
    </div>

    {/* Metadata Floating Panel */}
    <div className="absolute top-12 right-12 text-right hidden lg:block opacity-40">
       <div className="flex items-center gap-4 justify-end mb-2">
          <p className="text-[10px] font-mono font-black tracking-[0.3em] uppercase italic">PROFILE_ACTIVE_VH_2026</p>
          <Cpu className="h-4 w-4" />
       </div>
       <div className="h-px w-32 bg-border ml-auto" />
    </div>
  </section>
);

export default function UserPerfil() {
  const { displayName } = useCurrentUser();
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState("TODAS");
  const navigate = useNavigate();

  return (
    <div className="bg-background text-foreground min-h-screen selection:bg-accent selection:text-accent-foreground relative overflow-x-hidden">
      {/* Brutalist Grid Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundSize: '40px 40px', backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)' }} />
      
      {/* GLOBAL GRAIN / NOISE LAYER (Explicit) */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] z-[2] mix-blend-multiply" 
           style={{ backgroundImage: 'url("https://framerusercontent.com/images/g0QcWrxr87K0ufOxIUFBakwYA8.png")', backgroundSize: '100px 100px' }} />

      <div className="fixed inset-0 pointer-events-none z-[1]">
        <EtherealShadow 
          color="hsla(var(--foreground), 0.18)" 
          animation={{ scale: 80, speed: 40 }} 
          noise={{ opacity: 0.1, scale: 0.5 }}
        />
      </div>
      
      <MemberHero displayName={displayName} />

      <main className="max-w-[1700px] mx-auto p-6 lg:p-24 space-y-40 py-40 relative z-10">
        
        {/* EDITORIAL SECTION (Refined Balance) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 lg:gap-40 items-start">
           <div className="lg:col-span-1 justify-center hidden lg:flex">
              <div className="h-64 w-px bg-border sticky top-40" />
           </div>
           
           <div className="lg:col-span-6 space-y-16">
              <div className="space-y-8">
                <div className="flex items-center gap-4 text-accent font-mono text-[12px] font-black tracking-[0.5em] uppercase italic">
                   <Activity className="h-5 w-5" /> MIEMBRO_ESTUDIO_VH
                </div>
                <h2 className="text-7xl lg:text-[10rem] font-display font-black tracking-[calc(-0.06em)] uppercase italic leading-[0.8]">
                   {displayName}
                </h2>
              </div>
              <div className="space-y-12 max-w-2xl">
                 <p className="text-2xl lg:text-3xl font-display font-bold text-foreground/90 leading-[1.2] uppercase italic tracking-tight">
                    Miembro oficial de Visual Harmony desde 2025. Productor enfocado en el desarrollo de texturas sonoras y arquitectura de mezcla.
                 </p>
                 <div className="h-px w-40 bg-accent/40" />
                 <p className="text-[13px] font-mono text-muted-foreground uppercase leading-loose tracking-[0.15em] opacity-60">
                    Como parte de la comunidad creativa de VH, {displayName} utiliza los espacios para prototipar ideas que desafían los estándares convencionales. Su flujo de trabajo integra hardware analógico con técnicas de procesamiento digital avanzado.
                 </p>
              </div>
           </div>

           <div className="lg:col-span-5 space-y-16 lg:sticky lg:top-40">
              <div className="space-y-8 bg-foreground/[0.02] border-2 border-border p-12 lg:p-16 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                     <Fingerprint className="h-32 w-32" strokeWidth={0.5} />
                  </div>
                  <p className="text-[12px] font-mono text-muted-foreground uppercase tracking-[0.5em] italic font-black border-b border-border pb-6">CANALES_MIEMBRO</p>
                 <div className="grid grid-cols-1 gap-6">
                    {[
                      { name: "INSTAGRAM", handle: `@${displayName.toLowerCase().replace(/\s+/g, "")}`, icon: Instagram, stats: "2.4M" },
                      { name: "YOUTUBE", handle: `/${displayName.toLowerCase().replace(/\s+/g, "")}`, icon: Youtube, stats: "1.8M" },
                      { name: "SPOTIFY", handle: displayName, icon: Music, stats: "12M ML" },
                      { name: "TIKTOK", handle: `@${displayName.toLowerCase().replace(/\s+/g, "")}`, icon: Activity, stats: "5.1M" }
                    ].map((app) => (
                      <button key={app.name} className="flex items-center justify-between p-8 border border-border bg-background hover:border-accent hover:bg-foreground hover:text-background transition-all group/btn relative overflow-hidden">
                         <div className="flex items-center gap-8 relative z-10">
                            <app.icon className="h-7 w-7" strokeWidth={1} />
                            <div className="text-left">
                               <p className="text-[11px] font-mono font-black tracking-[0.3em] uppercase">{app.name}</p>
                               <p className="text-lg font-display font-medium italic tracking-tighter uppercase opacity-50">{app.handle}</p>
                            </div>
                         </div>
                         <div className="text-right relative z-10">
                             <p className="text-2xl font-display font-black italic">{app.stats}</p>
                             <ArrowUpRight className="h-4 w-4 inline-block ml-3 opacity-0 group-hover/btn:opacity-100 transition-all translate-y-2 group-hover/btn:translate-y-0" />
                         </div>
                      </button>
                    ))}
                 </div>
              </div>
           </div>
        </div>

        {/* STUDIO ACTIVITY (Replacing Releases) */}
        <section className="space-y-24">
           <div className="flex flex-col lg:flex-row items-end justify-between border-b-2 border-border pb-12 gap-8">
              <div className="space-y-6">
                 <p className="text-[12px] font-mono text-accent font-black tracking-[0.6em] uppercase italic">STUDIO_ACTIVITY_LOG</p>
                 <h3 className="text-7xl lg:text-9xl font-display font-black tracking-tighter uppercase italic leading-none">SESIONES</h3>
              </div>
              <div className="flex flex-wrap gap-8 lg:gap-16 font-mono text-[12px] font-black tracking-[0.5em] text-muted-foreground uppercase italic px-2">
                 {["TODAS", "GRABACIÓN", "MEZCLA"].map(tab => (
                    <button 
                      key={tab} 
                      onClick={() => setActiveTab(tab)}
                      className={`hover:text-foreground transition-colors relative pb-2 ${activeTab === tab ? 'text-accent' : ''}`}
                    >
                      {tab}
                      {activeTab === tab && <motion.div layoutId="tab-active" className="absolute bottom-0 left-0 w-full h-1 bg-accent" />}
                    </button>
                 ))}
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-border border-2 border-border shadow-2xl">
              {[
                { title: "SALA BEIGE", type: "GRABACIÓN", date: "HOY", img: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=2070&auto=format&fit=crop" },
                { title: "SALA NEGRO", type: "MEZCLA", date: "MAR 08", img: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?q=80&w=2070&auto=format&fit=crop" },
                { title: "SALA BLANCO", type: "PRODUCCIÓN", date: "FEB 24", img: "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=2070&auto=format&fit=crop" },
                { title: "SALA PODCAST", type: "CABINA", date: "FEB 12", img: "https://images.unsplash.com/photo-1459749411177-042180ceea72?q=80&w=2070&auto=format&fit=crop" }
              ].map((session, i) => (
                <motion.div 
                  key={i} 
                  whileHover={{ backgroundColor: "rgba(0,0,0,0.02)" }}
                  className="bg-background p-12 space-y-10 group cursor-pointer relative overflow-hidden"
                >
                   <div className="aspect-square border-2 border-border bg-muted overflow-hidden relative shadow-2xl">
                      <img src={session.img} className="w-full h-full object-cover grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-1000 ease-out" alt={session.title} />
                      <div className="absolute inset-0 bg-accent/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]">
                         <div className="p-8 border-4 border-white rounded-full">
                            <ChevronRight className="h-10 w-10 text-white" />
                         </div>
                      </div>
                   </div>
                   <div className="space-y-3 relative z-10">
                      <div className="flex justify-between items-center text-[10px] font-mono font-black text-accent tracking-[0.3em] uppercase italic">
                         <span>{session.type}</span>
                         <span>{session.date}</span>
                      </div>
                      <h4 className="text-4xl font-display font-black uppercase italic tracking-tighter leading-none group-hover:text-accent transition-colors">{session.title}</h4>
                   </div>
                </motion.div>
              ))}
           </div>
        </section>

        {/* MEMBERSHIP HUB (Replacing Asset Hub) */}
        <section className="pt-40 border-t-2 border-border flex flex-col lg:flex-row gap-32">
           <div className="lg:w-1/3 space-y-12">
              <div className="space-y-8">
                 <p className="text-[12px] font-mono text-muted-foreground uppercase tracking-[0.6em] italic font-black">RECURSOS_MIEMBRO_V1</p>
                 <h3 className="text-6xl lg:text-8xl font-display font-black tracking-tighter uppercase italic leading-none">RECURSOS</h3>
              </div>
              <p className="text-[13px] font-mono text-muted-foreground uppercase leading-loose tracking-widest opacity-60">
                 Acceso a guías técnicas, reglamentos de convivencia y soporte para el uso de equipos en Visual Harmony.
              </p>
              <div className="pt-16 border-t-2 border-border/40">
                 <div className="flex items-center gap-6 text-[11px] font-mono font-black text-accent tracking-[0.5em] uppercase italic">
                    <ShieldCheck className="h-6 w-6" /> SOPORTE_TECNICO_ON
                 </div>
                 <div className="mt-8 space-y-4">
                    <div className="h-1 w-full bg-border" />
                    <p className="text-[9px] font-mono text-muted-foreground/30 uppercase tracking-[0.3em]">Si necesitas asistencia inmediata con equipos, contacta a soporte vía el canal de Slack o el intercom de sala.</p>
                 </div>
              </div>
           </div>

           <div className="lg:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-10">
              {[
                { title: "GUIA_EQUIPO_HIBRIDO", format: "PDF // TECH", size: "2.4MB", icon: Cpu },
                { title: "REGLAMENTO_COMUNIDAD", format: "PDF // LEVI", size: "0.8MB", icon: FileText },
                { title: "PRESETS_SALA_BEIGE", format: "ZIP // DAW", size: "15MB", icon: Layers },
                { title: "PROTOCOLOS_FUEGO", format: "PDF // SAFE", size: "1.1MB", icon: Activity }
              ].map((asset) => (
                <div key={asset.title} className="p-12 border-2 border-border bg-background hover:border-accent transition-all group relative overflow-hidden">
                   <div className="flex justify-between items-start mb-16">
                       <div className="p-6 bg-foreground/[0.04] border-2 border-border group-hover:border-accent transition-all text-muted-foreground group-hover:text-accent">
                          <asset.icon className="h-7 w-7" strokeWidth={1} />
                       </div>
                       <Badge variant="outline" className="rounded-none border-2 border-border text-foreground font-mono text-[9px] font-black tracking-[0.3em] uppercase py-1 px-4">
                          {asset.size}
                       </Badge>
                   </div>
                   <div className="space-y-2 relative z-10">
                      <p className="text-[11px] font-mono text-muted-foreground font-black tracking-[0.4em] uppercase italic">{asset.format}</p>
                      <h4 className="text-3xl font-display font-black uppercase italic tracking-tighter leading-none">{asset.title.split('_').join(' ')}</h4>
                   </div>
                   <div className="pt-12 flex justify-end relative z-10">
                      <Button variant="link" className="px-0 rounded-none font-mono text-[11px] font-black tracking-[0.4em] uppercase italic hover:text-accent group/btn transition-colors">
                         DESCARGAR <Download className="ml-4 h-5 w-5 group-hover/btn:translate-y-1 transition-transform" />
                      </Button>
                   </div>
                   
                   <div className="absolute -bottom-6 -right-6 text-9xl font-display font-black text-foreground/[0.01] uppercase italic select-none pointer-events-none group-hover:text-accent/[0.04] transition-colors">HELP</div>
                </div>
              ))}
           </div>
        </section>

      </main>

      {/* SYSTEM_FOOTER (Industrial Impact) */}
      <footer className="bg-foreground text-background p-12 lg:p-32 flex flex-col lg:flex-row justify-between items-start gap-24 border-t-[20px] border-accent">
         <div className="space-y-12 max-w-2xl">
            <h4 className="text-[clamp(2rem,6vw,5rem)] font-display font-black tracking-tighter uppercase italic leading-[0.8]">SUPPORT <br/> CHANNELS</h4>
            <div className="h-2 w-48 bg-accent" />
            <div className="aspect-[21/9] w-full bg-background/5 border-2 border-background/20 relative overflow-hidden group">
               <EtherealShadow color="hsla(var(--accent), 1)" animation={{ scale: 30, speed: 15 }} />
               <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-4xl lg:text-5xl font-display font-black uppercase italic tracking-[0.4em] relative z-10 opacity-40">VISUAL HARMONY</p>
               </div>
            </div>
         </div>
         <div className="space-y-16 flex-1 w-full lg:w-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
               <div className="space-y-6">
                  <p className="text-[12px] font-mono text-background/40 uppercase tracking-[0.6em] italic font-black">SUPPORT_SOURCE</p>
                  <p className="text-2xl lg:text-3xl font-display font-black italic uppercase underline decoration-accent decoration-8 underline-offset-[12px]">support@vh_intl.com</p>
               </div>
               <div className="space-y-6">
                  <p className="text-[12px] font-mono text-background/40 uppercase tracking-[0.6em] italic font-black">MEMBERSHIP_ENQUIRY</p>
                  <p className="text-2xl lg:text-3xl font-display font-black italic uppercase underline decoration-accent decoration-8 underline-offset-[12px]">members@vh_intl.com</p>
               </div>
            </div>
            <div className="pt-20 border-t-2 border-background/10 flex flex-col sm:flex-row justify-between items-center gap-12">
               <p className="text-[11px] font-mono text-background/20 uppercase tracking-[0.5em] italic font-bold"> VH_MEMBER_ID_A42_VH_INTL // 2026</p>
               <Button variant="outline" className="h-16 rounded-none border-2 border-background/20 text-background hover:bg-background hover:text-foreground font-mono text-[11px] tracking-[0.5em] font-black uppercase px-10 transition-all" onClick={signOut}>CERRAR_SESIÓN</Button>
            </div>
         </div>
      </footer>
    </div>
  );
}
