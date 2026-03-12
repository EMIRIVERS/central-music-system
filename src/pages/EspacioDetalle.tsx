import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Save, Box, Layers, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EtherealShadow } from "@/components/ui/etheral-shadow";

// 3D mockups
import mockup3dBeige from "@/assets/ESTUDIOS/RENDERS/BEIGE (2).png";
import mockup3dNegro from "@/assets/ESTUDIOS/RENDERS/NEGRO.png";
import mockup3dRojo from "@/assets/ESTUDIOS/RENDERS/ROJO.png";

// Equipment images
import imgInterface from "@/assets/equip-interface.jpg";
import imgMonitor from "@/assets/equip-monitor.jpg";
import imgMic from "@/assets/equip-mic.jpg";
import imgDaw from "@/assets/equip-console.jpg"; // Using console as DAW representation
import imgDefault from "@/assets/equip-fx.jpg";

const spacesData = [
  { id: "01", name: "BEIGE", type: "GRABACIÓN", status: "en_uso", equipment: [{ category: "INTERFAZ", name: "Apollo x8" }, { category: "MONITORES", name: "Focal Twin6" }, { category: "MICROFONÍA", name: "U87 Ai" }, { category: "DAW", name: "Pro Tools Ultimate" }] },
  { id: "02", name: "NEGRO", type: "MEZCLA", status: "libre", equipment: [{ category: "INTERFAZ", name: "HD I/O" }, { category: "MONITORES", name: "ATC SCM45A" }, { category: "DAW", name: "Pro Tools HD" }] },
  { id: "03", name: "BLANCO", type: "MEZCLA", status: "libre", equipment: [{ category: "INTERFAZ", name: "Antelope Orion" }, { category: "MONITORES", name: "Adam A7X" }, { category: "MICROFONÍA", name: "C414 XLII" }, { category: "DAW", name: "Logic Pro" }] },
  { id: "04", name: "VERDE", type: "PRODUCCIÓN", status: "en_uso", equipment: [{ category: "INTERFAZ", name: "Apollo Twin X" }, { category: "MONITORES", name: "Genelec 8040" }, { category: "MICROFONÍA", name: "SM7B" }, { category: "DAW", name: "Ableton Live" }] },
  { id: "05", name: "ROJO", type: "MASTERING", status: "libre", equipment: [{ category: "INTERFAZ", name: "Crane Song" }, { category: "MONITORES", name: "PMC MB2S" }, { category: "DAW", name: "Sequoia" }] },
  { id: "06", name: "PODCAST", type: "CABINA", status: "en_uso", equipment: [{ category: "INTERFAZ", name: "RØDECaster" }, { category: "MONITORES", name: "KRK Rokit 5" }, { category: "MICROFONÍA", name: "4x SM7B" }, { category: "DAW", name: "Audition" }] },
];

export default function EspacioDetalle() {
  const { id } = useParams();

  // Find the exact space by ID, default to 01 if not found.
  const space = spacesData.find(s => s.id === id) || spacesData[0];

  const getMockupImage = (spaceId: string) => {
    switch (spaceId) {
      case "01":
        return mockup3dBeige;
      case "02":
        return mockup3dNegro;
      case "05":
        return mockup3dRojo;
      default:
        return mockup3dBeige;
    }
  };

  const getEquipmentImage = (category: string) => {
    switch (category) {
      case "INTERFAZ": return imgInterface;
      case "MONITORES": return imgMonitor;
      case "MICROFONÍA": return imgMic;
      case "DAW": return imgDaw;
      default: return imgDefault;
    }
  };

  const currentMockup = getMockupImage(space.id);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1, delayChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } }
  };

  return (
    <div className="min-h-full bg-background relative selection:bg-primary selection:text-primary-foreground overflow-hidden">
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10">
      {/* Hero Header without 3D image block */}
      <motion.div variants={itemVariants} className="p-8 border-b border-border flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-background relative">
          <div className="absolute top-4 right-8 hidden md:block text-[9px] font-mono tracking-[0.3em] text-muted-foreground/40">
            [SYS-0{space.id} // RNDR.ACT // UI-10]
          </div>
          <div>
            <Link to="/espacios">
              <Button variant="link" className="text-[10px] font-mono tracking-widest text-muted-foreground hover:text-foreground p-0 h-auto mb-6 gap-2">
                  <ArrowLeft className="h-3 w-3" /> VOLVER A ESPACIOS
              </Button>
            </Link>
            <h1 className="text-[clamp(3rem,8vw,6rem)] font-display font-bold tracking-tighter text-foreground leading-none drop-shadow-2xl">
              {space.name}
            </h1>
            <p className="text-[12px] font-mono text-primary tracking-[0.3em] mt-2">
              SALA {space.id} // {space.type}
            </p>
          </div>
          
          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <Button variant="outline" className="rounded-none border-foreground/20 text-[10px] font-mono tracking-widest h-12 px-6 hover:bg-foreground/5 backdrop-blur-md w-full sm:w-auto">
              MODO DIAGNÓSTICO <Zap className="h-3 w-3 ml-2" />
            </Button>
            <Button className="rounded-none text-[10px] font-mono tracking-widest bg-primary text-primary-foreground h-12 px-8 hover:bg-primary/90 shadow-2xl shadow-primary/20 w-full sm:w-auto">
              GUARDAR CAMBIOS <Save className="h-4 w-4 ml-2" />
            </Button>
          </div>
      </motion.div>

      {/* Prominent 3D Render Section */}
      <motion.div variants={itemVariants} className="w-full p-8 border-b border-border bg-foreground/[0.02] relative">
          {/* Subtle directional glow behind the render */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-primary/20 blur-[120px] rounded-full pointer-events-none opacity-50" />

          <div className="relative aspect-[21/9] max-h-[60vh] min-h-[400px] w-full border border-border group overflow-hidden bg-background flex text-center justify-center items-center shadow-2xl">
              <EtherealShadow color="hsla(var(--primary), 0.2)" animation={{ scale: 30, speed: 20 }} />
              
              <img 
                src={currentMockup} 
                alt={`3D Render of ${space.name}`} 
                className="absolute inset-0 w-full h-full object-contain dark:mix-blend-screen opacity-70 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000"
              />

              {/* Status Indicator over image */}
              <div className="absolute top-4 right-4 flex items-center gap-3 bg-background/90 backdrop-blur-md py-2 px-4 pr-5 border border-border shadow-2xl">
                <div className="relative flex h-2 w-2">
                  <span className={`animate-ping absolute inline-flex h-full w-full opacity-75 ${space.status === 'en_uso' ? 'bg-primary' : space.status === 'libre' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                  <span className={`relative inline-flex h-2 w-2 ${space.status === 'en_uso' ? 'bg-primary shadow-[0_0_8px_hsla(var(--primary),1)]' : space.status === 'libre' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,1)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,1)]'}`}></span>
                </div>
                <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-foreground">
                    {space.status.replace('_', ' ')}
                </span>
              </div>
          </div>
      </motion.div>

      {/* Editor Content */}
      <motion.div variants={itemVariants} className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-[1800px] mx-auto">
        
        {/* Left Column: Specs & Status */}
        <div className="lg:col-span-4 space-y-10">
          <div className="bg-foreground/[0.01] border border-border p-6 shadow-sm">
            <h3 className="text-[11px] font-display font-bold tracking-[0.25em] text-foreground mb-8 pb-4 border-b border-border flex items-center gap-3 uppercase">
              <Layers className="h-4 w-4 text-primary" /> PARÁMETROS PRINCIPALES
            </h3>
            
            <div className="space-y-8">
                <div className="grid gap-3 group">
                    <Label className="text-[10px] font-mono tracking-widest text-muted-foreground group-focus-within:text-primary transition-colors">NOMBRE DEL ESPACIO</Label>
                    <Input defaultValue={space.name} className="h-14 bg-background border-border rounded-none text-[15px] font-display font-medium px-4 focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary transition-all shadow-inner" />
                </div>
                
                <div className="grid gap-3 group">
                    <Label className="text-[10px] font-mono tracking-widest text-muted-foreground group-focus-within:text-primary transition-colors">TIPO DE SALA</Label>
                    <Select defaultValue={space.type}>
                        <SelectTrigger className="h-14 bg-background border-border rounded-none text-[13px] font-mono px-4 focus:ring-1 focus:ring-primary transition-all shadow-inner">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-background border-border rounded-none shadow-xl">
                            {["GRABACIÓN", "MEZCLA", "MASTERING", "PRODUCCIÓN", "CABINA"].map(t => (
                                <SelectItem key={t} value={t} className="text-[12px] font-mono rounded-none focus:bg-primary/10 focus:text-foreground py-3 cursor-pointer transition-colors">{t}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                
                <div className="grid gap-3 group">
                    <Label className="text-[10px] font-mono tracking-widest text-muted-foreground group-focus-within:text-primary transition-colors">ESTADO OPERATIVO</Label>
                    <Select defaultValue={space.status}>
                        <SelectTrigger className="h-14 bg-background border-border rounded-none text-[13px] font-mono px-4 focus:ring-1 focus:ring-primary transition-all shadow-inner">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-background border-border rounded-none shadow-xl">
                            <SelectItem value="libre" className="text-[12px] font-mono rounded-none py-3 cursor-pointer focus:bg-green-500/10 focus:text-green-500 transition-colors">■ LIBRE / DISPONIBLE</SelectItem>
                            <SelectItem value="en_uso" className="text-[12px] font-mono rounded-none py-3 cursor-pointer focus:bg-primary/20 focus:text-primary transition-colors">■ EN USO / SESIÓN ACTIVA</SelectItem>
                            <SelectItem value="mantenimiento" className="text-[12px] font-mono rounded-none py-3 cursor-pointer text-red-500 focus:bg-red-500/10 focus:text-red-500 transition-colors">■ MANTENIMIENTO</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
          </div>
        </div>

        {/* Right Column: Dynamic Hardware Inventory */}
        <div className="lg:col-span-8">
          <div className="bg-background border border-border shadow-sm">
            <div className="p-6 border-b border-border bg-foreground/[0.01]">
              <h3 className="text-[11px] font-display font-bold tracking-[0.25em] text-foreground flex items-center gap-3 uppercase">
                <Box className="h-4 w-4 text-primary" /> RACK & HARDWARE INVENTORY
              </h3>
            </div>
            
            <div className="divide-y divide-border">
                {/* Table Header */}
                <div className="hidden sm:grid grid-cols-[80px_1.5fr_2fr_auto] gap-6 px-6 py-4 bg-foreground/[0.02]">
                    <span className="text-[9px] font-mono tracking-widest text-muted-foreground">PREVIEW</span>
                    <span className="text-[9px] font-mono tracking-widest text-muted-foreground">CATEGORÍA</span>
                    <span className="text-[9px] font-mono tracking-widest text-muted-foreground">ESPECIFICACIÓN / MODELO</span>
                    <span className="text-[9px] font-mono tracking-widest text-muted-foreground text-right w-[80px]">ACCIÓN</span>
                </div>
                
                {/* Inventory Rows */}
                {space.equipment.map((eq, i) => (
                    <motion.div variants={itemVariants} key={i} className="group flex flex-col sm:grid sm:grid-cols-[80px_1.5fr_2fr_auto] gap-4 sm:gap-6 px-6 py-5 hover:bg-foreground/[0.03] transition-colors items-start sm:items-center relative overflow-hidden">
                        {/* Spotlight hover effect (simulated with radial gradient on hover) */}
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(1200px circle at center, hsla(var(--primary), 0.05), transparent 40%)' }} />
                        
                        <div className="w-20 h-12 overflow-hidden border border-border bg-muted relative shrink-0 z-10 shadow-sm">
                            <img src={getEquipmentImage(eq.category)} alt={eq.category} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500 group-hover:scale-110" />
                            {/* Overlay subtil */}
                            <div className="absolute inset-0 bg-primary/10 mix-blend-overlay opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        
                        <div className="w-full z-10">
                          <Label className="sm:hidden text-[9px] font-mono text-muted-foreground mb-1 block">CATEGORÍA</Label>
                          <Input defaultValue={eq.category} className="h-10 bg-transparent border-transparent hover:border-border hover:bg-background focus:bg-background focus:border-primary rounded-none text-[12px] font-mono shadow-none transition-all px-3 w-full" />
                        </div>
                        
                        <div className="w-full z-10">
                          <Label className="sm:hidden text-[9px] font-mono text-muted-foreground mb-1 block">MODELO</Label>
                          <Input defaultValue={eq.name} className="h-10 bg-transparent border-transparent hover:border-border hover:bg-background focus:bg-background focus:border-primary rounded-none text-[13px] font-display font-medium shadow-none transition-all px-3 w-full" />
                        </div>
                        
                        <Button variant="ghost" className="h-10 w-full sm:w-[80px] rounded-none text-[10px] font-mono tracking-wider text-muted-foreground hover:text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all mt-2 sm:mt-0 z-10">
                          QUITAR
                        </Button>
                    </motion.div>
                ))}
            </div>

            <div className="p-6 bg-foreground/[0.01] border-t border-border">
              <Button variant="outline" className="w-full h-14 rounded-none border-dashed border-border text-[11px] font-mono tracking-[0.2em] text-muted-foreground hover:border-foreground/50 hover:text-foreground hover:bg-foreground/5 transition-all">
                  + AÑADIR NUEVO COMPONENTE AL RACK
              </Button>
            </div>
          </div>
        </div>

      </motion.div>
      </motion.div>
    </div>
  );
}
