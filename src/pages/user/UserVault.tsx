import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, 
  Download, 
  Eye, 
  Search, 
  Lock, 
  ShieldCheck, 
  Clock, 
  ArrowRight,
  ChevronRight,
  Terminal,
  Activity,
  Layers, 
  Box,
  FileDigit,
  Cpu,
  Fingerprint,
  Timer
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EtherealShadow } from "@/components/ui/etheral-shadow";

// RE-BRUTALIZED: Ultra-Tactile Paper Simulation (Sophisticated Monochrome)
const PaperSimulation = ({ doc }: { doc: any }) => {
  return (
    <div className="relative w-full aspect-[1/1.414] bg-[#fcfcfc] shadow-[0_50px_100px_-30px_rgba(0,0,0,0.6)] border border-black/10 overflow-hidden group select-none flex flex-col mx-auto transition-transform duration-700">
      {/* Paper Texture Overlay */}
      <div className="absolute inset-0 opacity-[0.06] pointer-events-none mix-blend-multiply" style={{ backgroundImage: "url('https://www.transparenttextures.com/patterns/paper-fibers.png')" }} />
      
      {/* Document Fold Lines (Industrial refined detail) */}
      <div className="absolute inset-x-0 top-1/4 h-px bg-black/[0.04] shadow-[0_1px_0_rgba(255,255,255,0.8)]" />
      <div className="absolute inset-x-0 bottom-1/4 h-px bg-black/[0.04] shadow-[0_1px_0_rgba(255,255,255,0.8)]" />
      
      <div className="p-12 space-y-10 flex-1 flex flex-col relative z-10">
        <header className="flex justify-between items-start border-b-2 border-black pb-10">
           <div className="space-y-3">
              <div className="flex items-center gap-2">
                 <div className="h-1.5 w-1.5 bg-accent" />
                 <p className="text-[9px] font-mono font-black tracking-[0.5em] uppercase text-black">VH_PROTOCOL // SOURCE_LOG</p>
              </div>
              <h4 className="text-4xl font-display font-black uppercase italic tracking-tighter text-black leading-none">{doc.title}</h4>
           </div>
           <div className="text-right space-y-1">
              <p className="text-[8px] font-mono text-black/40 tracking-widest uppercase italic font-bold">ARC_SEQ_00{doc.id.slice(1)}</p>
              <div className="h-4 w-12 bg-black ml-auto mt-2" />
           </div>
        </header>

        {/* Content Body (Technical Blueprint Style) */}
        <div className="space-y-8 flex-1">
           <div className="flex justify-between items-center text-[10px] font-mono text-black font-black uppercase tracking-widest bg-black/[0.03] p-2 -mx-2">
              <span>STATUS_VERIFIED</span>
              <span className="text-accent">{doc.status}</span>
           </div>
           
           <div className="space-y-5 py-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="flex gap-4 items-center opacity-[0.15]">
                   <div className="h-[2px] bg-black flex-1" />
                   <div className={`h-[2px] bg-black ${i % 3 === 0 ? 'w-16' : 'w-4'}`} />
                </div>
              ))}
           </div>

           {/* Large Technical Icon Background */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
              <FileDigit className="h-64 w-64 text-black" strokeWidth={0.5} />
           </div>
           
           <div className="mt-auto space-y-10 relative z-20">
              <div className="grid grid-cols-2 gap-10 text-[10px] font-mono font-black border-t-2 border-black pt-10 uppercase">
                 <div className="space-y-3 border-l border-black/10 pl-6">
                    <p className="text-black/40 italic tracking-widest">ISSUED_DATE</p>
                    <p className="text-black text-xs">{doc.date}</p>
                 </div>
                 <div className="space-y-3 border-l border-black/10 pl-6">
                    <p className="text-black/40 italic tracking-widest">CLASS_FILE</p>
                    <p className="text-black text-xs">{doc.category} // INT</p>
                 </div>
              </div>

              {/* Holographic "VAULT SECURED" Stamp */}
              {doc.status === "FIRMADO" && (
                <div 
                  className="absolute bottom-4 right-0 w-36 h-36 border-8 border-accent/20 rounded-full flex items-center justify-center p-3 mix-blend-multiply rotate-[-15deg]"
                >
                  <div className="w-full h-full border-2 border-accent rounded-full border-dashed flex flex-col items-center justify-center text-center p-2 relative overflow-hidden group-hover:rotate-12 transition-transform duration-700">
                     <p className="text-[9px] font-mono font-black text-accent tracking-[0.2em] leading-tight uppercase">SYSTEM<br/>SECURED</p>
                     <p className="text-[7px] font-mono text-accent/60 mt-1 uppercase">ARCHIVE_V2</p>
                  </div>
                </div>
              )}
           </div>
        </div>
      </div>

      <footer className="bg-black text-white p-8 flex justify-between items-center relative z-20">
         <div className="flex items-center gap-6">
            <Cpu className="h-4 w-4 text-accent" />
            <div className="h-px w-20 bg-white/10" />
            <span className="text-[9px] font-mono text-white/40 tracking-[0.5em] uppercase font-black">LOCKED_SOURCE</span>
         </div>
         <div className="text-[10px] font-mono font-bold tracking-tighter">OCT_C_042</div>
      </footer>
    </div>
  );
};

export default function UserVault() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDoc, setSelectedDoc] = useState<any>(null);

  const documents = [
    { id: "v1", title: "CONTRATO_RESIDENCIA_2026", category: "LEGAL", date: "JAN 15, 2026", status: "FIRMADO", size: "2.4MB" },
    { id: "v2", title: "TALENT_RELEASE_OCT_26", category: "LEGAL", date: "FEB 02, 2026", status: "FIRMADO", size: "1.1MB" },
    { id: "v3", title: "FACTURA_PROD_S1_2026", category: "FINANCE", date: "MAR 01, 2026", status: "PENDIENTE", size: "0.8MB" },
    { id: "v4", title: "MASTER_USE_LICENSE_S1", category: "LEGAL", date: "MAR 05, 2026", status: "FIRMADO", size: "3.2MB" },
  ];

  const filteredDocs = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-background relative selection:bg-accent selection:text-accent-foreground overflow-x-hidden">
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

      <div className="p-4 lg:p-12 max-w-[1700px] mx-auto w-full space-y-12 lg:space-y-20 relative z-10">
        
        {/* HEADER (Refined & Balanced) */}
        <header className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-10 border-b-2 border-border pb-10 lg:pb-16">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <Activity className="h-5 w-5 text-accent" />
              <div className="h-px w-24 bg-border" />
              <Badge variant="outline" className="rounded-none font-mono text-[10px] tracking-[0.4em] bg-foreground/5 border-border text-foreground px-5 italic font-black">
                 S_ARCHIVE_DATA // VH_042
              </Badge>
            </div>
            <h2 className="text-[clamp(3.5rem,10vw,8.5rem)] font-display font-black tracking-tighter leading-[0.75] italic uppercase text-foreground">
               THE VAULT
            </h2>
          </div>

          <div className="w-full lg:w-[450px] space-y-4 border-l-2 border-border pl-10 py-2">
             <p className="text-[10px] font-mono text-muted-foreground tracking-[0.4em] uppercase italic font-black">CMD_SEARCH_ARCHIVE</p>
             <div className="relative group">
                <Input 
                   placeholder="SEARCH_LOGS..." 
                   className="rounded-none border-2 border-border bg-background h-16 font-mono text-[13px] tracking-[0.2em] focus:border-accent transition-all pl-14 placeholder:text-muted-foreground/30"
                   value={searchTerm}
                   onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground group-focus-within:text-accent transition-colors" />
             </div>
          </div>
        </header>

        {/* VAULT INTERFACE (Balanced Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-border border-2 border-border shadow-2xl">
          
          {/* LEFT: DOCUMENT NAV (Density & Precision) */}
          <div className="lg:col-span-4 bg-background border-r-2 border-border flex flex-col divide-y-2 divide-border max-h-[900px] overflow-y-auto custom-scrollbar">
             {filteredDocs.map((doc) => (
                <button 
                  key={doc.id}
                  onClick={() => setSelectedDoc(doc)}
                  className={`p-8 lg:p-10 text-left transition-all relative overflow-hidden group
                    ${selectedDoc?.id === doc.id ? 'bg-foreground text-background' : 'bg-background hover:bg-foreground/[0.03]'}`}
                >
                   <div className="flex justify-between items-start mb-8">
                      <div className={`p-5 border-2 transition-all ${selectedDoc?.id === doc.id ? 'bg-background text-foreground border-transparent shadow-[0_0_20px_rgba(255,255,255,0.1)]' : 'bg-foreground/[0.04] text-muted-foreground border-border group-hover:border-accent'}`}>
                         <FileText className="h-6 w-6" strokeWidth={1.5} />
                      </div>
                      <Badge className={`rounded-none font-mono text-[9px] tracking-[0.2em] font-black uppercase py-1 px-4 ${doc.status === 'PENDIENTE' ? 'bg-accent text-accent-foreground' : (selectedDoc?.id === doc.id ? 'bg-background text-foreground' : 'bg-foreground/10 text-foreground')}`}>
                         {doc.status}
                      </Badge>
                   </div>
                   
                   <div className="space-y-2 relative z-10 font-mono">
                      <div className="flex items-center gap-3">
                         <div className={`h-1.5 w-1.5 rounded-full ${doc.status === 'FIRMADO' ? 'bg-emerald-500' : 'bg-accent'} ${selectedDoc?.id === doc.id ? 'animate-pulse' : ''}`} />
                         <p className={`text-[10px] tracking-widest uppercase font-black ${selectedDoc?.id === doc.id ? 'opacity-50' : 'text-muted-foreground'}`}>{doc.category} // {doc.date}</p>
                      </div>
                      <h4 className="text-2xl font-display font-black uppercase italic tracking-tighter leading-tight group-hover:text-accent transition-colors">
                        {doc.title.split('_').join(' ')}
                      </h4>
                   </div>

                   {selectedDoc?.id === doc.id && (
                     <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Terminal className="h-20 w-20" strokeWidth={0.5} />
                     </div>
                   )}
                </button>
             ))}
             
             {filteredDocs.length === 0 && (
                <div className="p-20 text-center space-y-8 opacity-40 py-40">
                   <Activity className="h-16 w-16 mx-auto animate-pulse" strokeWidth={1} />
                   <p className="text-sm font-mono uppercase tracking-[0.8em] font-black italic">NO_VALID_RECORDS</p>
                </div>
             )}
          </div>

          {/* RIGHT: TECHNICAL PREVIEW AREA (Sophisticated Blueprint empty state) */}
          <div className="lg:col-span-8 bg-muted/[0.08] relative flex items-center justify-center p-8 lg:p-24 overflow-hidden min-h-[900px] border-l-2 border-border">
             
             {/* Architectural Grid overlay */}
             <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
             
             <AnimatePresence mode="wait">
               {selectedDoc ? (
                  <motion.div
                    key={selectedDoc.id}
                    initial={{ scale: 0.95, opacity: 0, y: 30 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 1.05, opacity: 0, y: -20 }}
                    transition={{ type: "spring", damping: 25, stiffness: 100 }}
                    className="w-full max-w-[620px] relative z-20 group"
                  >
                        <PaperSimulation doc={selectedDoc} />
                        
                        {/* Interactive Float Actions (Refined) */}
                        <div className="absolute top-1/2 -right-28 -translate-y-1/2 flex flex-col gap-4 opacity-0 group-hover:opacity-100 transition-all duration-700 translate-x-12 group-hover:translate-x-0 hidden xl:flex">
                           <Button size="icon" className="h-16 w-16 rounded-none bg-foreground text-background hover:bg-accent hover:text-accent-foreground shadow-2xl transition-all hover:scale-110 active:scale-95">
                              <Download className="h-7 w-7" />
                           </Button>
                           <Button size="icon" className="h-16 w-16 rounded-none bg-background text-foreground border-2 border-border hover:border-foreground shadow-2xl transition-all hover:scale-110 active:scale-95">
                              <Eye className="h-7 w-7" strokeWidth={1.5} />
                           </Button>
                        </div>
                  </motion.div>
               ) : (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="w-full max-w-2xl text-center space-y-12 relative z-10"
                  >
                     {/* Sophisticated Blueprint Empty State */}
                     <div className="relative inline-block p-16 border-2 border-border border-dashed bg-background/40 backdrop-blur-sm group">
                        <div className="absolute -top-4 -left-4 p-2 bg-background border-2 border-border text-[9px] font-mono font-black italic">VH_SYS_042</div>
                        <div className="absolute -bottom-4 -right-4 p-2 bg-accent text-accent-foreground text-[9px] font-mono font-black italic italic">READY_FOR_INPUT</div>
                        
                        <div className="space-y-10 relative">
                           <div className="flex justify-center gap-12 opacity-10 group-hover:opacity-20 transition-opacity">
                              <Layers className="h-20 w-20" strokeWidth={0.5} />
                              <Cpu className="h-20 w-20" strokeWidth={0.5} />
                              <ShieldCheck className="h-20 w-20" strokeWidth={0.5} />
                           </div>
                           <div className="space-y-3">
                              <h3 className="text-[12px] font-mono font-black text-muted-foreground uppercase tracking-[0.8em]">AWAITING_FILE_SELECTION</h3>
                              <p className="text-[10px] font-mono text-muted-foreground/30 uppercase tracking-[0.4em] italic font-bold leading-relaxed px-10">PROTOCOL_READY. ENCRYPTED_HANDSHAKE_ESTABLISHED. <br/> PLEASE_SELECT_A_RECORD_FROM_THE_SYSTEM_INDEX.</p>
                           </div>
                        </div>
                     </div>
                  </motion.div>
               )}
             </AnimatePresence>
             
             {/* Technical Corner Ornaments */}
             <div className="absolute top-8 left-8 h-12 w-12 border-l-2 border-t-2 border-border opacity-20" />
             <div className="absolute top-8 right-8 h-12 w-12 border-r-2 border-t-2 border-border opacity-20" />
             <div className="absolute bottom-8 left-8 h-12 w-12 border-l-2 border-b-2 border-border opacity-20" />
             <div className="absolute bottom-8 right-8 h-12 w-12 border-r-2 border-b-2 border-border opacity-20" />
          </div>

        </div>

        {/* VAULT ANALYTICS (Refined & Detailed) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pt-10 border-t-2 border-border/40">
           {[
             { label: "MEMORY_INDEX", val: "2.4 GB USED", sub: "VIRTUAL_DISK_A", icon: Box },
             { label: "SIGNATURES_STATUS", val: "01_AW_ACTION", sub: "CRITICAL_PATH", icon: Activity },
             { label: "ENCRYPTION_LAYER", val: "AES_256_ACTIVE", sub: "SYS_SECURITY", icon: ShieldCheck },
             { label: "LAST_INDEX_REF", val: "0.2ms_SYNC", sub: "REALTIME_DB", icon: Timer }
           ].map((stat, i) => (
             <div key={i} className="flex flex-col gap-6 p-10 border-2 border-border bg-foreground/[0.01] hover:bg-foreground/[0.03] transition-colors group">
                <div className="flex justify-between items-start">
                   <stat.icon className="h-6 w-6 text-accent/50 group-hover:text-accent transition-colors" strokeWidth={1.5} />
                   <p className="text-[9px] font-mono text-muted-foreground/40 font-black">STAT_ID_0{i+1}</p>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em] uppercase italic font-black">{stat.label}</p>
                   <p className="text-xl lg:text-3xl font-display font-black uppercase italic tracking-tighter text-foreground">{stat.val}</p>
                   <p className="text-[9px] font-mono text-accent font-bold tracking-[0.2em] uppercase opacity-40">{stat.sub}</p>
                </div>
             </div>
           ))}
        </div>

      </div>
    </div>
  );
}
