import { useState } from "react";
import { Search, Grid3X3, List, DollarSign, Calendar, Info, QrCode, ArrowRightLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { EtherealShadow } from "@/components/ui/etheral-shadow";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Category images
import equipInterface from "@/assets/equip-interface.jpg";
import equipSynth from "@/assets/equip-synth.jpg";
import equipMic from "@/assets/equip-mic.jpg";
import equipMonitor from "@/assets/equip-monitor.jpg";
import equipMidi from "@/assets/equip-midi.jpg";
import equipInstrument from "@/assets/equip-instrument.jpg";
import equipFx from "@/assets/equip-fx.jpg";
import equipPreamp from "@/assets/equip-preamp.jpg";
import equipHeadphones from "@/assets/equip-headphones.jpg";
import equipConsole from "@/assets/equip-console.jpg";

// Real Product Photos
import imgApolloX4 from "@/assets/equipment/apollo-x4.jpg";
import imgApolloX8 from "@/assets/equipment/universal-audio-apollo-x8-rack.jpg";
import imgVolt276 from "@/assets/equipment/volt-276.jpg";
import imgApolloX8P from "@/assets/equipment/apollo-x8p.png";
import imgKeylab61MKII from "@/assets/equipment/keylab-61-mkii.jpg";
import imgJuno106 from "@/assets/equipment/roland-juno-106-synthesizer.jpg";
import imgProphet5 from "@/assets/equipment/sequential-prophet-5-synthesizer.jpg";
import imgMatriarch from "@/assets/equipment/moog-matriarch-synthesizer.jpg";
import imgPolyD from "@/assets/equipment/poly-d.jpg";
import imgUBXa from "@/assets/equipment/ub-xa.jpg";
import imgModelD from "@/assets/equipment/model-d.jpg";
import imgDM2000 from "@/assets/equipment/dm2000.jpg";
import img1073SPX from "@/assets/equipment/universal-audio-apollo-x8-rack.jpg"; // Fallback for 1073 which failed
import imgSM7B from "@/assets/equipment/shure-sm7b-microphone.jpg";
import imgKM184 from "@/assets/equipment/km184.jpg";
import imgC414 from "@/assets/equipment/c414-stereo.jpg";
import imgReference from "@/assets/equipment/manley-reference.jpg";
import imgRE20 from "@/assets/equipment/re20.jpg";
import imgA8H from "@/assets/equipment/a8h.jpg";
import imgT5V from "@/assets/equipment/t5v.jpg";
import imgA4V from "@/assets/equipment/a4v.jpg";
import imgShape40 from "@/assets/equipment/shape40.jpg";
import imgM50x from "@/assets/equipment/m50x.jpg";
import imgGT1000 from "@/assets/equipment/gt1000.jpg";
import imgLesPaul from "@/assets/equip-instrument.jpg"; // Fallback because les-paul.jpg is missing
import imgDX2E from "@/assets/equip-instrument.jpg";
import imgJazzmaster from "@/assets/equip-instrument.jpg";
import imgDocerola from "@/assets/equip-instrument.jpg";

type EquipmentStatus = "disponible" | "en_uso" | "mantenimiento";
type Category = "interfaces" | "midi" | "synths" | "mics" | "monitors" | "instruments" | "fx" | "preamps" | "headphones" | "console";

interface Equipment {
  id: string; name: string; brand: string; model: string; serial: string;
  category: Category; status: EquipmentStatus; assignedSpace: string;
  cost?: number; purchaseDate?: string; notes?: string;
  image?: string;
}

const categoryLabels: Record<Category, string> = {
  interfaces: "INTERFACES", midi: "MIDI", synths: "SINTETIZADORES", mics: "MICRÓFONOS",
  monitors: "MONITORES", instruments: "INSTRUMENTOS", fx: "EFECTOS", preamps: "PREAMPS",
  headphones: "AUDÍFONOS", console: "CONSOLA",
};

const categoryImages: Record<Category, string> = {
  interfaces: equipInterface, midi: equipMidi, synths: equipSynth, mics: equipMic,
  monitors: equipMonitor, instruments: equipInstrument, fx: equipFx, preamps: equipPreamp,
  headphones: equipHeadphones, console: equipConsole,
};

const statusDot: Record<EquipmentStatus, string> = {
  disponible: "bg-primary", en_uso: "bg-accent dot-pulse", mantenimiento: "bg-destructive dot-pulse-fast",
};

const statusBadge: Record<EquipmentStatus, { label: string; className: string }> = {
  disponible: { label: "DISPONIBLE", className: "bg-primary text-primary-foreground" },
  en_uso: { label: "EN USO", className: "bg-accent text-accent-foreground" },
  mantenimiento: { label: "MANT.", className: "bg-destructive text-destructive-foreground" },
};

const initialEquipment: Equipment[] = [
  { id: "1", name: "Apollo x4", brand: "Universal Audio", model: "Apollo x4", serial: "UA-001", category: "interfaces", status: "en_uso", assignedSpace: "Estudio Beige", cost: 38000, purchaseDate: "2024-01-15", notes: "Uso rudo.", image: imgApolloX4 },
  { id: "2", name: "Apollo x8", brand: "Universal Audio", model: "Apollo x8", serial: "UA-002", category: "interfaces", status: "en_uso", assignedSpace: "Estudio Negro", cost: 58000, purchaseDate: "2023-11-20", image: imgApolloX8 },
  { id: "3", name: "Volt 276", brand: "Universal Audio", model: "Volt 276", serial: "UA-003", category: "interfaces", status: "disponible", assignedSpace: "Bodega", cost: 5500, purchaseDate: "2024-06-10", image: imgVolt276 },
  { id: "4", name: "Apollo x8P", brand: "Universal Audio", model: "Apollo x8P", serial: "UA-004", category: "interfaces", status: "en_uso", assignedSpace: "Estudio Blanco", cost: 68000, purchaseDate: "2025-02-05", image: imgApolloX8P },
  { id: "5", name: "Keylab 61 MKII", brand: "Arturia", model: "Essential 61 MKII", serial: "AR-001", category: "midi", status: "disponible", assignedSpace: "Bodega", cost: 9500, purchaseDate: "2024-03-12", image: imgKeylab61MKII },
  { id: "6", name: "Keylab 61 MKIII", brand: "Arturia", model: "Essential 61 MKIII", serial: "AR-002", category: "midi", status: "en_uso", assignedSpace: "Estudio Negro", cost: 11000, purchaseDate: "2025-01-20", image: imgKeylab61MKII }, // Fallback
  { id: "7", name: "Juno 106", brand: "Roland", model: "Juno 106", serial: "RL-001", category: "synths", status: "disponible", assignedSpace: "Bodega", cost: 45000, purchaseDate: "2022-09-15", notes: "Vintage, requiere mantenimiento anual.", image: imgJuno106 },
  { id: "8", name: "Prophet 5", brand: "Sequential", model: "Prophet 5", serial: "SQ-001", category: "synths", status: "en_uso", assignedSpace: "Estudio Negro", cost: 70000, purchaseDate: "2024-08-30", image: imgProphet5 },
  { id: "9", name: "Matriarch", brand: "Moog", model: "Matriarch", serial: "MG-001", category: "synths", status: "disponible", assignedSpace: "Bodega", cost: 42000, purchaseDate: "2023-05-18", notes: "Cables patch incompletos.", image: imgMatriarch },
  { id: "10", name: "Poly D", brand: "Behringer", model: "Poly D", serial: "BH-001", category: "synths", status: "disponible", assignedSpace: "Bodega", cost: 13500, purchaseDate: "2024-11-11", image: imgPolyD },
  { id: "11", name: "UB Xa", brand: "Behringer", model: "UB Xa", serial: "BH-002", category: "synths", status: "mantenimiento", assignedSpace: "Bodega", cost: 24000, purchaseDate: "2025-02-01", notes: "Falla en salida L.", image: imgUBXa },
  { id: "12", name: "Model D", brand: "Behringer", model: "Model D", serial: "BH-003", category: "synths", status: "disponible", assignedSpace: "Bodega", cost: 5800, purchaseDate: "2023-12-10", image: imgModelD },
  { id: "13", name: "DM2000", brand: "Yamaha", model: "DM2000", serial: "YM-001", category: "console", status: "en_uso", assignedSpace: "Estudio Beige", cost: 85000, purchaseDate: "2021-04-20", image: imgDM2000 },
  { id: "14", name: "1073 SPX", brand: "Neve", model: "1073 SPX", serial: "NV-001", category: "preamps", status: "en_uso", assignedSpace: "Estudio Beige", cost: 42000, purchaseDate: "2024-07-22", image: img1073SPX },
  { id: "15", name: "C-1 Dual Valve", brand: "TL Audio", model: "C-1", serial: "TL-001", category: "preamps", status: "disponible", assignedSpace: "Bodega", cost: 22000, purchaseDate: "2022-11-05", image: img1073SPX }, // Fallback
  { id: "16", name: "SM7B", brand: "Shure", model: "SM7B", serial: "SH-001", category: "mics", status: "en_uso", assignedSpace: "Podcast", cost: 7500, purchaseDate: "2023-08-14", image: imgSM7B },
  { id: "17", name: "SM7B", brand: "Shure", model: "SM7B", serial: "SH-002", category: "mics", status: "disponible", assignedSpace: "Bodega", cost: 7500, purchaseDate: "2024-02-19", image: imgSM7B },
  { id: "18", name: "KM184", brand: "Neumann", model: "KM184", serial: "NM-001", category: "mics", status: "en_uso", assignedSpace: "Estudio Beige", cost: 16500, purchaseDate: "2023-10-30", image: imgKM184 },
  { id: "19", name: "C414", brand: "AKG", model: "C414 Stereo", serial: "AK-001", category: "mics", status: "disponible", assignedSpace: "Bodega", cost: 22000, purchaseDate: "2024-05-15", image: imgC414 },
  { id: "20", name: "Reference", brand: "Manley", model: "Ref. Cardioid", serial: "ML-001", category: "mics", status: "disponible", assignedSpace: "Bodega", cost: 62000, purchaseDate: "2025-01-10", notes: "Uso exclusivo VIP.", image: imgReference },
  { id: "21", name: "RE 20", brand: "Electro-Voice", model: "RE 20", serial: "EV-001", category: "mics", status: "en_uso", assignedSpace: "Podcast", cost: 8500, purchaseDate: "2024-04-12", image: imgRE20 },
  { id: "22", name: "A8H", brand: "Adam Audio", model: "A8H", serial: "AA-001", category: "monitors", status: "en_uso", assignedSpace: "Estudio Beige", cost: 28000, purchaseDate: "2024-09-01", image: imgA8H },
  { id: "23", name: "T5V", brand: "Adam Audio", model: "T5V", serial: "AA-002", category: "monitors", status: "en_uso", assignedSpace: "Estudio Negro", cost: 4200, purchaseDate: "2023-01-15", image: imgT5V },
  { id: "24", name: "A4V", brand: "Adam Audio", model: "A4V", serial: "AA-003", category: "monitors", status: "en_uso", assignedSpace: "Estudio Verde", cost: 8500, purchaseDate: "2024-12-05", image: imgA4V },
  { id: "25", name: "Shape 40", brand: "Focal", model: "Shape 40", serial: "FC-001", category: "monitors", status: "en_uso", assignedSpace: "Podcast", cost: 12000, purchaseDate: "2023-06-25", image: imgShape40 },
  { id: "26", name: "M50x", brand: "Audio-Technica", model: "ATH-M50xA", serial: "AT-001", category: "headphones", status: "disponible", assignedSpace: "Bodega", cost: 3500, purchaseDate: "2024-08-11", image: imgM50x },
  { id: "27", name: "GT1000", brand: "Boss", model: "GT1000", serial: "BS-001", category: "fx", status: "disponible", assignedSpace: "Bodega", cost: 18000, purchaseDate: "2023-03-22", image: imgGT1000 },
  { id: "28", name: "Space Echo", brand: "Roland", model: "RE-201", serial: "RL-002", category: "fx", status: "disponible", assignedSpace: "Bodega", cost: 25000, purchaseDate: "2022-05-18", notes: "Cinta reemplazada en Oct 2024.", image: imgRE20 }, // Fallback
  { id: "29", name: "Les Paul", brand: "Gibson", model: "Les Paul", serial: "GB-001", category: "instruments", status: "disponible", assignedSpace: "Bodega", cost: 55000, purchaseDate: "2022-01-10", image: imgLesPaul },
  { id: "30", name: "D-X2E", brand: "Martin", model: "D-X2E", serial: "MR-001", category: "instruments", status: "disponible", assignedSpace: "Bodega", cost: 14000, purchaseDate: "2024-02-28", image: imgDX2E },
  { id: "31", name: "Jazzmaster", brand: "Fender", model: "Jazzmaster", serial: "FD-001", category: "instruments", status: "en_uso", assignedSpace: "Estudio Rojo", cost: 32000, purchaseDate: "2023-07-07", image: imgJazzmaster },
  { id: "32", name: "Docerola", brand: "Takamine", model: "Docerola", serial: "TK-001", category: "instruments", status: "disponible", assignedSpace: "Bodega", cost: 19500, purchaseDate: "2025-01-05", image: imgDocerola },
];

export default function Equipamiento() {
  const [equipmentList, setEquipmentList] = useState<Equipment[]>(initialEquipment);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const [view, setView] = useState<"gallery" | "table">("gallery");
  const [selectedEquip, setSelectedEquip] = useState<Equipment | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Equipment | null>(null);

  const spacesList = ["Bodega", "Estudio Beige", "Estudio Negro", "Estudio Blanco", "Estudio Verde", "Estudio Rojo", "Podcast", "Mantenimiento Externo"];

  const calculateCurrentValue = (cost: number | undefined, purchaseDate: string | undefined, category: Category) => {
    if (!cost || !purchaseDate) return cost || 0;
    
    // Pro Audio Realistic Lifespans
    let lifespanYears = 20; // Analogue gear, mics, pristine synths last decades
    if (['interfaces', 'midi', 'console'].includes(category)) lifespanYears = 8; // Digital deprecation
    if (category === 'headphones') lifespanYears = 4; // High wear and tear
    if (category === 'monitors') lifespanYears = 12; // Speaker cones degrade slowly

    const purchase = new Date(purchaseDate);
    const now = new Date();
    const ageInYears = (now.getTime() - purchase.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    
    // Residual value (min value it will ever hit is 20% of original, except vintage which might appreciate but we cap depreciation)
    const minResidual = cost * 0.2;
    const yearlyDepreciation = (cost - minResidual) / lifespanYears;
    
    let currentValue = cost - (yearlyDepreciation * ageInYears);
    return Math.max(minResidual, currentValue);
  };

  const filtered = equipmentList.filter(e => {
    const ms = e.name.toLowerCase().includes(search.toLowerCase()) || e.brand.toLowerCase().includes(search.toLowerCase());
    return ms && (cat === "all" || e.category === cat);
  });

  const grouped = Object.entries(categoryLabels).reduce<Record<string, Equipment[]>>((a, [k]) => {
    const items = filtered.filter(e => e.category === k);
    if (items.length) a[k] = items;
    return a;
  }, {});

  const total = equipmentList.length;
  const inUse = equipmentList.filter(e => e.status === "en_uso").length;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.05, delayChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } }
  };

  return (
    <div className="px-4 lg:px-8 py-10 relative">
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
          sizing="fill"
        />
      </div>
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10">
        {/* Hero */}
        <motion.div variants={itemVariants} className="border-b border-border pb-10 relative">
          <div className="absolute top-0 right-0 text-[10px] font-mono tracking-[0.3em] text-muted-foreground/30 hidden sm:block">
            [SYS-EQP // INVENTORY]
          </div>
          <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">INVENTARIO</span>
          <div className="flex items-baseline gap-4 mt-2">
            <span className="text-[clamp(3rem,7vw,6rem)] font-display font-bold tracking-tighter text-foreground leading-none">{total}</span>
            <span className="text-[clamp(1rem,2vw,1.5rem)] text-muted-foreground font-light tracking-tight">unidades activas</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Search + view toggle */}
      <motion.div variants={itemVariants} className="flex items-center justify-between py-6 border-b border-border">
        <div className="relative max-w-sm">
          <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar equipo o marca..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-6 bg-transparent border-0 border-b border-border rounded-none text-foreground font-mono text-sm focus-visible:ring-0 focus-visible:border-primary h-9"
          />
        </div>
        <div className="flex items-center border border-border">
          <button
            onClick={() => setView("gallery")}
            className={`p-2 transition-colors ${view === "gallery" ? "bg-foreground/10 text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView("table")}
            className={`p-2 transition-colors border-l border-border ${view === "table" ? "bg-foreground/10 text-foreground" : "text-muted-foreground hover:text-foreground"}`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </motion.div>

      {/* Category filters */}
      <motion.div variants={itemVariants} className="flex items-center gap-4 py-4 border-b border-border overflow-x-auto">
        <button onClick={() => setCat("all")} className={`text-[10px] font-mono tracking-[0.2em] whitespace-nowrap transition-colors ${cat === "all" ? "text-foreground" : "text-muted-foreground/30 hover:text-muted-foreground"}`}>
          TODOS
        </button>
        {Object.entries(categoryLabels).map(([k, l]) => (
          <button key={k} onClick={() => setCat(k as Category)} className={`text-[10px] font-mono tracking-[0.2em] whitespace-nowrap transition-colors ${cat === k ? "text-foreground" : "text-muted-foreground/30 hover:text-muted-foreground"}`}>
            {l}
          </button>
        ))}
      </motion.div>

      {/* ═══ GALLERY VIEW ═══ */}
      {view === "gallery" && (
        <motion.div variants={itemVariants} className="mt-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-[1px] bg-border border border-border">
            {filtered.map((item) => (
              <motion.div
                variants={itemVariants}
                key={item.id}
                onClick={() => setSelectedEquip(item)}
                className="bg-background group cursor-pointer hover:bg-foreground/[0.02] transition-colors relative overflow-hidden"
              >
                {/* Spotlight hover effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(400px circle at center, hsla(var(--primary), 0.08), transparent 40%)' }} />
                
                {/* Category image */}
                <div className="w-full aspect-square overflow-hidden relative">
                  <img
                    src={item.image || categoryImages[item.category]}
                    alt={item.name}
                    className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all duration-500 p-2"
                  />
                  {/* Brand overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-background/70 backdrop-blur-sm px-2 py-1.5 flex justify-between items-center">
                    <p className="text-[10px] font-mono text-foreground truncate">{item.brand}</p>
                  </div>
                </div>

                {/* Status badge */}
                <div className={`w-full py-1 px-2 text-[8px] font-mono font-bold tracking-[0.1em] ${statusBadge[item.status].className} truncate`}>
                  {statusBadge[item.status].label} — {item.assignedSpace.toUpperCase()}
                </div>

                {/* Info */}
                <div className="px-2 py-2 space-y-0.5 relative z-10 border-t border-border/50">
                  <p className="text-[10px] font-mono text-foreground truncate font-semibold">{item.name}</p>
                  <p className="text-[8px] font-mono text-muted-foreground tracking-wider group-hover:text-primary transition-colors">VH-AST-{item.id.padStart(3, '0')}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ═══ TABLE VIEW ═══ */}
      {view === "table" && (
        <motion.div variants={itemVariants} className="mt-2">
          {Object.entries(grouped).map(([catKey, items]) => (
            <motion.div variants={itemVariants} key={catKey}>
              <div className="py-5 border-b border-border">
                <span className="text-[10px] font-mono text-primary tracking-[0.25em]">
                  {categoryLabels[catKey as Category]}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground/30 ml-3">{items.length}</span>
              </div>
              {items.map(item => (
                <div key={item.id} onClick={() => setSelectedEquip(item)} className="flex items-center justify-between py-4 border-b border-border/40 group hover:border-primary/20 transition-colors relative overflow-hidden bg-background px-2 cursor-pointer">
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(1000px circle at left center, hsla(var(--primary), 0.05), transparent 30%)' }} />
                  <div className="flex flex-1 items-center gap-4 min-w-0 relative z-10">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[item.status]}`} />
                    {/* Mini image */}
                    <div className="w-10 h-10 border border-foreground/20 overflow-hidden shrink-0 bg-muted/20">
                      <img 
                        src={item.image || categoryImages[item.category]} 
                        alt={item.name} 
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[14px] text-foreground font-medium">{item.name}</span>
                      <span className="text-[12px] text-muted-foreground/50 ml-3 hidden sm:inline">{item.brand}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 sm:gap-8 shrink-0 relative z-10">
                    <span className="text-[10px] font-mono text-muted-foreground/50 tracking-wider hidden sm:block">VH-AST-{item.id.padStart(3, '0')}</span>
                    <span className={`text-[10px] font-mono tracking-wider min-w-[120px] text-right ${item.status === 'en_uso' ? 'text-accent' : item.status === 'mantenimiento' ? 'text-destructive' : 'text-primary'}`}>
                      {item.assignedSpace.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Equipment Detailed Property Sheet */}
      <Sheet open={!!selectedEquip} onOpenChange={(open) => {
        if (!open) {
          setSelectedEquip(null);
          setIsEditing(false);
          setEditForm(null);
        }
      }}>
        <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-md xl:max-w-xl overflow-y-auto">
          {selectedEquip && (
            <div className="p-8">
              <SheetHeader className="text-left mb-8">
                <div className="flex justify-between items-start">
                  <div className="flex-1 mr-4">
                    {/* Category & Serial */}
                    {isEditing ? (
                       <div className="flex gap-2 mb-2">
                         <Select value={editForm?.category} onValueChange={(val: Category) => setEditForm(prev => prev ? {...prev, category: val} : null)}>
                           <SelectTrigger className="h-8 text-[10px] font-mono rounded-none"><SelectValue /></SelectTrigger>
                           <SelectContent className="rounded-none text-[10px] font-mono">
                             {Object.entries(categoryLabels).map(([k,v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                           </SelectContent>
                         </Select>
                         <Input 
                           value={editForm?.serial || ""} 
                           onChange={e => setEditForm(prev => prev ? {...prev, serial: e.target.value} : null)}
                           placeholder="Número de Serie"
                           className="h-8 text-[10px] font-mono rounded-none placeholder:text-muted-foreground/50"
                         />
                       </div>
                    ) : (
                      <span className="text-[10px] font-mono text-primary tracking-[0.2em] uppercase">
                        {categoryLabels[selectedEquip.category]} // {selectedEquip.serial}
                      </span>
                    )}

                    {/* Name */}
                    {isEditing ? (
                      <Input 
                        value={editForm?.name || ""} 
                        onChange={e => setEditForm(prev => prev ? {...prev, name: e.target.value} : null)}
                        className="text-2xl h-12 font-display font-bold tracking-tighter mt-1 rounded-none border-border focus-visible:ring-0"
                      />
                    ) : (
                      <SheetTitle className="text-3xl font-display font-bold tracking-tighter mt-1 leading-none">
                        {selectedEquip.name}
                      </SheetTitle>
                    )}

                    {/* Brand & Model */}
                    {isEditing ? (
                      <div className="flex gap-2 mt-2">
                        <Input 
                           value={editForm?.brand || ""} 
                           onChange={e => setEditForm(prev => prev ? {...prev, brand: e.target.value} : null)}
                           placeholder="Marca"
                           className="h-8 text-xs font-mono rounded-none uppercase placeholder:text-muted-foreground/50"
                         />
                         <Input 
                           value={editForm?.model || ""} 
                           onChange={e => setEditForm(prev => prev ? {...prev, model: e.target.value} : null)}
                           placeholder="Modelo"
                           className="h-8 text-xs font-mono rounded-none uppercase placeholder:text-muted-foreground/50"
                         />
                      </div>
                    ) : (
                      <p className="text-muted-foreground font-mono text-sm tracking-widest mt-2 uppercase">
                        {selectedEquip.brand} {selectedEquip.model}
                      </p>
                    )}
                  </div>
                  {/* Asset ID Visual */}
                  <div className="border border-border p-2 bg-background flex flex-col items-center justify-center gap-1 shadow-sm shrink-0">
                    <QrCode className="w-8 h-8 text-foreground" strokeWidth={1.5} />
                    <span className="text-[8px] font-mono text-muted-foreground tracking-widest mt-1 uppercase">
                      VH-AST-{selectedEquip.id.padStart(3, '0')}
                    </span>
                  </div>
                </div>
                <div className="mt-4 gap-2 flex flex-wrap items-center">
                  <span className={`px-3 py-1 text-[10px] font-mono font-bold tracking-widest ${statusBadge[selectedEquip.status].className}`}>
                    {statusBadge[selectedEquip.status].label}
                  </span>
                  <span className="px-3 py-1 text-[10px] font-mono font-bold tracking-widest bg-muted text-muted-foreground uppercase border border-border">
                    LOC: {selectedEquip.assignedSpace}
                  </span>
                  {!isEditing && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-7 text-[9px] font-mono rounded-none ml-auto"
                      onClick={() => {
                        setEditForm({ ...selectedEquip });
                        setIsEditing(true);
                      }}
                    >
                      MODIFICAR DATOS
                    </Button>
                  )}
                </div>
              </SheetHeader>

              <div className="space-y-8">
                {/* Real Product Photo / Category Image */}
                <div className="w-full aspect-[21/9] bg-muted/10 border border-border relative overflow-hidden group">
                  <img 
                    src={selectedEquip.image || categoryImages[selectedEquip.category]} 
                    alt={selectedEquip.name}
                    className="w-full h-full object-contain grayscale opacity-80 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700 p-4" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent pointer-events-none" />
                </div>

                {/* Operations: Check In/Out */}
                <div className="space-y-4 pt-4 border-t border-border">
                  <Label className="text-[10px] font-mono tracking-wider text-foreground font-bold flex items-center gap-2">
                      <ArrowRightLeft className="w-3 h-3 text-primary" /> ASIGNACIÓN DE CUSTODIA (CHECK IN/OUT)
                  </Label>
                  <div className="flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                        <Select 
                          value={isEditing ? editForm?.assignedSpace : selectedEquip.assignedSpace} 
                          onValueChange={(val) => {
                            const newStatus = val === "Bodega" ? "disponible" : val === "Mantenimiento Externo" ? "mantenimiento" : "en_uso";
                            if (isEditing && editForm) {
                                setEditForm({ ...editForm, assignedSpace: val, status: newStatus });
                            } else {
                                setEquipmentList(prev => prev.map(item => item.id === selectedEquip.id ? { ...item, assignedSpace: val, status: newStatus } : item));
                                setSelectedEquip(prev => prev ? { ...prev, assignedSpace: val, status: newStatus } : null);
                            }
                          }}
                        >
                          <SelectTrigger className="w-full h-12 rounded-none bg-background border-border font-mono text-xs tracking-wider ring-offset-background focus:ring-0">
                            <SelectValue placeholder="Ubicación Física" />
                          </SelectTrigger>
                          <SelectContent className="rounded-none font-mono text-xs tracking-wider">
                            {spacesList.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                    </div>
                  </div>
                </div>

                {/* Financial and Inventory Details */}
                <div className="grid grid-cols-2 gap-px bg-border border border-border mt-4">
                  <div className="bg-background p-5 relative group overflow-hidden">
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(circle at center, hsla(var(--primary), 0.05), transparent 70%)' }} />
                    <DollarSign className="w-4 h-4 text-muted-foreground/30 absolute top-4 right-4" />
                    <span className="text-[10px] font-mono text-muted-foreground tracking-widest block mb-1 relative z-10">VALOR AUDITADO</span>
                    <span className="text-[8px] font-mono text-muted-foreground/50 tracking-widest block mb-2 relative z-10">(AJUSTADO X DEPRECIACIÓN)</span>
                    
                    {isEditing ? (
                       <Input 
                         type="number"
                         value={editForm?.cost || ""}
                         onChange={e => setEditForm(prev => prev ? {...prev, cost: Number(e.target.value)} : null)}
                         className="h-10 text-xl font-display font-bold tracking-tighter rounded-none border-border relative z-10 bg-background"
                       />
                    ) : (
                      <>
                        <p className="text-2xl font-display font-bold tracking-tighter relative z-10 text-foreground">
                          {selectedEquip.cost ? `$${Math.round(calculateCurrentValue(selectedEquip.cost, selectedEquip.purchaseDate, selectedEquip.category)).toLocaleString("es-MX")}` : "N/A"}
                        </p>
                        <span className="text-[9px] font-mono text-muted-foreground/50 tracking-widest block mt-1 line-through">
                          COMPRA: {selectedEquip.cost ? `$${selectedEquip.cost.toLocaleString("es-MX")}` : "N/A"}
                        </span>
                      </>
                    )}
                  </div>
                  
                  <div className="bg-background p-5 relative group overflow-hidden">
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(circle at center, hsla(var(--accent), 0.05), transparent 70%)' }} />
                    <Calendar className="w-4 h-4 text-muted-foreground/30 absolute top-4 right-4" />
                    <span className="text-[10px] font-mono text-muted-foreground tracking-widest block mb-4 relative z-10">FECHA COMPRA</span>
                    
                    {isEditing ? (
                       <Input 
                         type="date"
                         value={editForm?.purchaseDate || ""}
                         onChange={e => setEditForm(prev => prev ? {...prev, purchaseDate: e.target.value} : null)}
                         className="h-10 text-sm font-mono tracking-tighter rounded-none border-border relative z-10 bg-background"
                       />
                    ) : (
                      <>
                        <p className="text-2xl font-display font-bold tracking-tighter relative z-10">
                          {selectedEquip.purchaseDate ? new Date(selectedEquip.purchaseDate).toLocaleDateString("es-MX", { month: "short", year: "numeric" }).toUpperCase() : "N/A"}
                        </p>
                        <span className="text-[9px] font-mono text-muted-foreground/50 tracking-widest block mt-1">
                           AÑO: {selectedEquip.purchaseDate ? new Date(selectedEquip.purchaseDate).getFullYear() : ""}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Interactive Fields */}
                <div className="space-y-6 pt-4 border-t border-border">
                  <div className="space-y-3">
                    <Label className="text-[10px] font-mono tracking-wider text-muted-foreground flex items-center gap-2">
                       <Info className="w-3 h-3" /> NOTAS DE USO Y MANTENIMIENTO
                    </Label>
                    <Textarea 
                      placeholder="Historial de calibración, garantías, fallas conocidas o reglas de uso..."
                      value={(isEditing ? editForm?.notes : selectedEquip.notes) || ""}
                      onChange={(e) => {
                         if (isEditing && editForm) {
                            setEditForm({ ...editForm, notes: e.target.value });
                         } else {
                            setEquipmentList(prev => prev.map(item => item.id === selectedEquip.id ? { ...item, notes: e.target.value } : item));
                            setSelectedEquip(prev => prev ? { ...prev, notes: e.target.value } : null);
                         }
                      }}
                      className="rounded-none bg-background border-border focus-visible:border-foreground focus-visible:ring-0 p-3 font-mono text-xs min-h-[120px] resize-none"
                    />
                  </div>
                </div>

                <div className="pt-2 flex gap-4">
                  {isEditing && editForm && (
                     <Button 
                     variant="outline"
                     onClick={() => {
                         setIsEditing(false);
                         setEditForm(null);
                     }}
                     className="flex-1 rounded-none h-14 text-[12px] font-mono tracking-[0.2em] border-border hover:bg-muted transition-colors"
                   >
                     CANCELAR
                   </Button>
                  )}

                  <Button 
                    onClick={() => {
                        if (isEditing && editForm) {
                            setEquipmentList(prev => prev.map(item => item.id === editForm.id ? { ...editForm } : item));
                            setSelectedEquip(editForm);
                            setIsEditing(false);
                            setEditForm(null);
                            import('sonner').then(({ toast }) => toast.success("DATOS GUARDADOS", { description: "Los cambios de equipo han sido registrados completos." }));
                        } else {
                            import('sonner').then(({ toast }) => toast.success("EXPEDIENTE GUARDADO", { description: "Los cambios de notas/inventario han sido registrados." }));
                            setSelectedEquip(null);
                        }
                    }}
                    className="flex-[2] rounded-none h-14 text-[12px] font-mono tracking-[0.2em] bg-foreground text-background hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    {isEditing ? "GUARDAR EDICIÓN" : "CERRAR EXPEDIENTE"}
                  </Button>
                </div>

              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
