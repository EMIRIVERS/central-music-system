import { useState } from "react";
import { Search, Grid3X3, List } from "lucide-react";
import { Input } from "@/components/ui/input";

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

type EquipmentStatus = "disponible" | "en_uso" | "mantenimiento";
type Category = "interfaces" | "midi" | "synths" | "mics" | "monitors" | "instruments" | "fx" | "preamps" | "headphones" | "console";

interface Equipment {
  id: string; name: string; brand: string; model: string; serial: string;
  category: Category; status: EquipmentStatus; assignedSpace: string;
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

const mockEquipment: Equipment[] = [
  { id: "1", name: "Apollo x4", brand: "Universal Audio", model: "Apollo x4", serial: "UA-001", category: "interfaces", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "2", name: "Apollo x8", brand: "Universal Audio", model: "Apollo x8", serial: "UA-002", category: "interfaces", status: "en_uso", assignedSpace: "Estudio Negro" },
  { id: "3", name: "Volt 276", brand: "Universal Audio", model: "Volt 276", serial: "UA-003", category: "interfaces", status: "disponible", assignedSpace: "Podcast" },
  { id: "4", name: "Apollo x8P", brand: "Universal Audio", model: "Apollo x8P", serial: "UA-004", category: "interfaces", status: "en_uso", assignedSpace: "Estudio Blanco" },
  { id: "5", name: "Keylab 61 MKII", brand: "Arturia", model: "Essential 61 MKII", serial: "AR-001", category: "midi", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "6", name: "Keylab 61 MKIII", brand: "Arturia", model: "Essential 61 MKIII", serial: "AR-002", category: "midi", status: "en_uso", assignedSpace: "Estudio Negro" },
  { id: "7", name: "Juno 106", brand: "Roland", model: "Juno 106", serial: "RL-001", category: "synths", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "8", name: "Prophet 5", brand: "Sequential", model: "Prophet 5", serial: "SQ-001", category: "synths", status: "en_uso", assignedSpace: "Estudio Negro" },
  { id: "9", name: "Matriarch", brand: "Moog", model: "Matriarch", serial: "MG-001", category: "synths", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "10", name: "Poly D", brand: "Behringer", model: "Poly D", serial: "BH-001", category: "synths", status: "disponible", assignedSpace: "Estudio Verde" },
  { id: "11", name: "UB Xa", brand: "Behringer", model: "UB Xa", serial: "BH-002", category: "synths", status: "mantenimiento", assignedSpace: "Estudio Verde" },
  { id: "12", name: "Model D", brand: "Behringer", model: "Model D", serial: "BH-003", category: "synths", status: "disponible", assignedSpace: "Estudio Rojo" },
  { id: "13", name: "DM2000", brand: "Yamaha", model: "DM2000", serial: "YM-001", category: "console", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "14", name: "1073 SPX", brand: "Neve", model: "1073 SPX", serial: "NV-001", category: "preamps", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "15", name: "C-1 Dual Valve", brand: "TL Audio", model: "C-1", serial: "TL-001", category: "preamps", status: "disponible", assignedSpace: "Estudio Negro" },
  { id: "16", name: "SM7B", brand: "Shure", model: "SM7B", serial: "SH-001", category: "mics", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "17", name: "SM7B", brand: "Shure", model: "SM7B", serial: "SH-002", category: "mics", status: "disponible", assignedSpace: "Estudio Negro" },
  { id: "18", name: "KM184", brand: "Neumann", model: "KM184", serial: "NM-001", category: "mics", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "19", name: "C414", brand: "AKG", model: "C414 Stereo", serial: "AK-001", category: "mics", status: "disponible", assignedSpace: "Estudio Negro" },
  { id: "20", name: "Reference", brand: "Manley", model: "Ref. Cardioid", serial: "ML-001", category: "mics", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "21", name: "RE 20", brand: "Electro-Voice", model: "RE 20", serial: "EV-001", category: "mics", status: "en_uso", assignedSpace: "Podcast" },
  { id: "22", name: "A8H", brand: "Adam Audio", model: "A8H", serial: "AA-001", category: "monitors", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "23", name: "T5V", brand: "Adam Audio", model: "T5V", serial: "AA-002", category: "monitors", status: "en_uso", assignedSpace: "Estudio Negro" },
  { id: "24", name: "A4V", brand: "Adam Audio", model: "A4V", serial: "AA-003", category: "monitors", status: "en_uso", assignedSpace: "Estudio Verde" },
  { id: "25", name: "Shape 40", brand: "Focal", model: "Shape 40", serial: "FC-001", category: "monitors", status: "en_uso", assignedSpace: "Podcast" },
  { id: "26", name: "M50x", brand: "Audio-Technica", model: "ATH-M50xA", serial: "AT-001", category: "headphones", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "27", name: "GT1000", brand: "Boss", model: "GT1000", serial: "BS-001", category: "fx", status: "disponible", assignedSpace: "Estudio Rojo" },
  { id: "28", name: "Space Echo", brand: "Roland", model: "RE-201", serial: "RL-002", category: "fx", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "29", name: "Les Paul", brand: "Gibson", model: "Les Paul", serial: "GB-001", category: "instruments", status: "disponible", assignedSpace: "Estudio Rojo" },
  { id: "30", name: "D-X2E", brand: "Martin", model: "D-X2E", serial: "MR-001", category: "instruments", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "31", name: "Jazzmaster", brand: "Fender", model: "Jazzmaster", serial: "FD-001", category: "instruments", status: "en_uso", assignedSpace: "Estudio Rojo" },
  { id: "32", name: "Docerola", brand: "Takamine", model: "Docerola", serial: "TK-001", category: "instruments", status: "disponible", assignedSpace: "Estudio Beige" },
];

export default function Equipamiento() {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const [view, setView] = useState<"gallery" | "table">("gallery");

  const filtered = mockEquipment.filter(e => {
    const ms = e.name.toLowerCase().includes(search.toLowerCase()) || e.brand.toLowerCase().includes(search.toLowerCase());
    return ms && (cat === "all" || e.category === cat);
  });

  const grouped = Object.entries(categoryLabels).reduce<Record<string, Equipment[]>>((a, [k]) => {
    const items = filtered.filter(e => e.category === k);
    if (items.length) a[k] = items;
    return a;
  }, {});

  const total = mockEquipment.length;
  const inUse = mockEquipment.filter(e => e.status === "en_uso").length;

  return (
    <div className="px-4 lg:px-8 py-10">
      {/* Hero */}
      <div className="border-b border-border pb-10">
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">INVENTARIO</span>
        <div className="flex items-baseline gap-4 mt-2">
          <span className="text-[clamp(3rem,7vw,6rem)] font-display font-bold tracking-tighter text-foreground leading-none">{total}</span>
          <span className="text-[clamp(1rem,2vw,1.5rem)] text-muted-foreground font-light tracking-tight">unidades</span>
        </div>
        <div className="flex items-center gap-3 mt-3">
          <div className="w-1.5 h-1.5 rounded-full bg-accent dot-pulse" />
          <span className="text-[12px] font-mono text-muted-foreground">{inUse} en uso ahora</span>
        </div>
      </div>

      {/* Search + view toggle */}
      <div className="flex items-center justify-between py-6 border-b border-border">
        <div className="relative max-w-sm">
          <Search className="absolute left-0 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar..."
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
      </div>

      {/* Category filters */}
      <div className="flex items-center gap-4 py-4 border-b border-border overflow-x-auto">
        <button onClick={() => setCat("all")} className={`text-[10px] font-mono tracking-[0.2em] whitespace-nowrap transition-colors ${cat === "all" ? "text-foreground" : "text-muted-foreground/30 hover:text-muted-foreground"}`}>
          TODOS
        </button>
        {Object.entries(categoryLabels).map(([k, l]) => (
          <button key={k} onClick={() => setCat(k as Category)} className={`text-[10px] font-mono tracking-[0.2em] whitespace-nowrap transition-colors ${cat === k ? "text-foreground" : "text-muted-foreground/30 hover:text-muted-foreground"}`}>
            {l}
          </button>
        ))}
      </div>

      {/* ═══ GALLERY VIEW ═══ */}
      {view === "gallery" && (
        <div className="mt-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="border border-foreground/15 group cursor-pointer hover:border-foreground/40 transition-colors"
              >
                {/* Category image */}
                <div className="w-full aspect-square overflow-hidden relative">
                  <img
                    src={categoryImages[item.category]}
                    alt={item.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                  {/* Brand overlay */}
                  <div className="absolute bottom-0 left-0 right-0 bg-background/70 backdrop-blur-sm px-2 py-1.5">
                    <p className="text-[10px] font-mono text-foreground truncate">{item.brand}</p>
                  </div>
                </div>

                {/* Status badge */}
                <div className={`w-full py-1 px-2 text-[8px] font-mono font-bold tracking-[0.1em] ${statusBadge[item.status].className}`}>
                  {statusBadge[item.status].label} — {item.assignedSpace.toUpperCase()}
                </div>

                {/* Info */}
                <div className="px-2 py-2 space-y-0.5">
                  <p className="text-[10px] font-mono text-foreground truncate">{item.name}</p>
                  <p className="text-[8px] font-mono text-muted-foreground tracking-wider">{item.serial}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══ TABLE VIEW ═══ */}
      {view === "table" && (
        <div className="mt-2">
          {Object.entries(grouped).map(([catKey, items]) => (
            <div key={catKey}>
              <div className="py-5 border-b border-border">
                <span className="text-[10px] font-mono text-primary tracking-[0.25em]">
                  {categoryLabels[catKey as Category]}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground/30 ml-3">{items.length}</span>
              </div>
              {items.map(item => (
                <div key={item.id} className="flex items-center justify-between py-4 border-b border-border/40 group hover:border-primary/20 transition-colors">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[item.status]}`} />
                    {/* Mini image */}
                    <div className="w-10 h-10 border border-foreground/20 overflow-hidden shrink-0">
                      <img src={categoryImages[item.category]} alt={item.name} className="w-full h-full object-cover grayscale" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[14px] text-foreground font-medium">{item.name}</span>
                      <span className="text-[12px] text-muted-foreground/40 ml-3">{item.brand}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-8 shrink-0">
                    <span className="text-[10px] font-mono text-muted-foreground/30 tracking-wider">{item.serial}</span>
                    <span className="text-[11px] font-mono text-muted-foreground/50 tracking-wider min-w-[100px] text-right">
                      {item.assignedSpace.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
