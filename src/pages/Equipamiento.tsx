import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type EquipmentStatus = "disponible" | "en_uso" | "mantenimiento";
type Category = "interfaces" | "midi" | "synths" | "mics" | "monitors" | "instruments" | "fx" | "preamps" | "headphones" | "console";

interface Equipment {
  id: string;
  name: string;
  brand: string;
  model: string;
  serial: string;
  category: Category;
  status: EquipmentStatus;
  assignedSpace: string;
}

const categoryLabels: Record<Category, string> = {
  interfaces: "Interfaces de Audio",
  midi: "Controladores MIDI",
  synths: "Sintetizadores",
  mics: "Micrófonos",
  monitors: "Monitores de Audio",
  instruments: "Instrumentos",
  fx: "Procesadores de Efectos",
  preamps: "Preamplificadores",
  headphones: "Audífonos",
  console: "Consola Digital",
};

const statusStyles: Record<EquipmentStatus, string> = {
  disponible: "bg-emerald-50 text-emerald-800 border-emerald-300",
  en_uso: "bg-primary/10 text-primary border-primary/30",
  mantenimiento: "bg-accent/15 text-accent-foreground border-accent/30",
};

const statusLabels: Record<EquipmentStatus, string> = {
  disponible: "Disponible",
  en_uso: "En uso",
  mantenimiento: "Mantenimiento",
};

// Real equipment from the membership deck
const mockEquipment: Equipment[] = [
  { id: "1", name: "Apollo x4", brand: "Universal Audio", model: "Apollo x4", serial: "UA-001", category: "interfaces", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "2", name: "Apollo x8", brand: "Universal Audio", model: "Apollo x8", serial: "UA-002", category: "interfaces", status: "en_uso", assignedSpace: "Estudio Negro" },
  { id: "3", name: "Volt 276", brand: "Universal Audio", model: "Volt 276", serial: "UA-003", category: "interfaces", status: "disponible", assignedSpace: "Cabina Podcast" },
  { id: "4", name: "Apollo x8P", brand: "Universal Audio", model: "Apollo x8P", serial: "UA-004", category: "interfaces", status: "en_uso", assignedSpace: "Estudio Blanco" },
  { id: "5", name: "Keylab Essential 61 MKII", brand: "Arturia", model: "Keylab Essential 61 MKII", serial: "AR-001", category: "midi", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "6", name: "Keylab Essential 61 MKIII", brand: "Arturia", model: "Keylab Essential 61 MKIII", serial: "AR-002", category: "midi", status: "en_uso", assignedSpace: "Estudio Negro" },
  { id: "7", name: "Juno 106", brand: "Roland", model: "Juno 106", serial: "RL-001", category: "synths", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "8", name: "Prophet 5", brand: "Sequential", model: "Prophet 5", serial: "SQ-001", category: "synths", status: "en_uso", assignedSpace: "Estudio Negro" },
  { id: "9", name: "Moog Matriarch", brand: "Moog", model: "Matriarch", serial: "MG-001", category: "synths", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "10", name: "Poly D", brand: "Behringer", model: "Poly D", serial: "BH-001", category: "synths", status: "disponible", assignedSpace: "Estudio Verde" },
  { id: "11", name: "UB Xa", brand: "Behringer", model: "UB Xa", serial: "BH-002", category: "synths", status: "mantenimiento", assignedSpace: "Estudio Verde" },
  { id: "12", name: "Model D", brand: "Behringer", model: "Model D", serial: "BH-003", category: "synths", status: "disponible", assignedSpace: "Estudio Rojo" },
  { id: "13", name: "DM2000", brand: "Yamaha", model: "DM2000", serial: "YM-001", category: "console", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "14", name: "1073 SPX", brand: "Neve", model: "1073 SPX", serial: "NV-001", category: "preamps", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "15", name: "C-1 Dual Valve", brand: "TL Audio", model: "C-1 Dual Valve Pre-amp & Compressor", serial: "TL-001", category: "preamps", status: "disponible", assignedSpace: "Estudio Negro" },
  { id: "16", name: "SM7B", brand: "Shure", model: "SM7B", serial: "SH-001", category: "mics", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "17", name: "SM7B", brand: "Shure", model: "SM7B", serial: "SH-002", category: "mics", status: "disponible", assignedSpace: "Estudio Negro" },
  { id: "18", name: "SM57", brand: "Shure", model: "SM57", serial: "SH-003", category: "mics", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "19", name: "KM184", brand: "Neumann", model: "KM184", serial: "NM-001", category: "mics", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "20", name: "C414 Stereo Pair", brand: "AKG", model: "C414", serial: "AK-001", category: "mics", status: "disponible", assignedSpace: "Estudio Negro" },
  { id: "21", name: "Manley Reference Cardioid", brand: "Manley", model: "Reference Cardioid", serial: "ML-001", category: "mics", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "22", name: "RE 20", brand: "Electro-Voice", model: "RE 20", serial: "EV-001", category: "mics", status: "en_uso", assignedSpace: "Cabina Podcast" },
  { id: "23", name: "Symetrix S28E", brand: "Symetrix", model: "S28E", serial: "SY-001", category: "mics", status: "disponible", assignedSpace: "Estudio Negro" },
  { id: "24", name: "A8H", brand: "Adam Audio", model: "A8H", serial: "AA-001", category: "monitors", status: "en_uso", assignedSpace: "Estudio Beige" },
  { id: "25", name: "T5V", brand: "Adam Audio", model: "T5V", serial: "AA-002", category: "monitors", status: "en_uso", assignedSpace: "Estudio Negro" },
  { id: "26", name: "A4V", brand: "Adam Audio", model: "A4V", serial: "AA-003", category: "monitors", status: "en_uso", assignedSpace: "Estudio Verde" },
  { id: "27", name: "Shape 40", brand: "Focal", model: "Shape 40", serial: "FC-001", category: "monitors", status: "en_uso", assignedSpace: "Cabina Podcast" },
  { id: "28", name: "ATH-M50x", brand: "Audio-Technica", model: "ATH-M50xA", serial: "AT-001", category: "headphones", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "29", name: "ATH-M50x", brand: "Audio-Technica", model: "ATH-M50xA", serial: "AT-002", category: "headphones", status: "disponible", assignedSpace: "Estudio Negro" },
  { id: "30", name: "GT1000", brand: "Boss", model: "GT1000", serial: "BS-001", category: "fx", status: "disponible", assignedSpace: "Estudio Rojo" },
  { id: "31", name: "Space Echo RE-201", brand: "Roland", model: "RE-201 Space Echo", serial: "RL-002", category: "fx", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "32", name: "Les Paul", brand: "Gibson", model: "Les Paul", serial: "GB-001", category: "instruments", status: "disponible", assignedSpace: "Estudio Rojo" },
  { id: "33", name: "D-X2E", brand: "Martin", model: "D-X2E", serial: "MR-001", category: "instruments", status: "disponible", assignedSpace: "Estudio Beige" },
  { id: "34", name: "Jazzmaster", brand: "Fender", model: "Jazzmaster", serial: "FD-001", category: "instruments", status: "en_uso", assignedSpace: "Estudio Rojo" },
  { id: "35", name: "Docerola", brand: "Takamine", model: "Docerola", serial: "TK-001", category: "instruments", status: "disponible", assignedSpace: "Estudio Beige" },
];

export default function Equipamiento() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">("all");

  const filtered = mockEquipment.filter((e) => {
    const matchSearch =
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.brand.toLowerCase().includes(search.toLowerCase()) ||
      e.assignedSpace.toLowerCase().includes(search.toLowerCase());
    const matchCategory = selectedCategory === "all" || e.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const grouped = Object.entries(categoryLabels).reduce<Record<string, Equipment[]>>((acc, [key]) => {
    const items = filtered.filter((e) => e.category === key);
    if (items.length > 0) acc[key] = items;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Equipamiento</h1>
        <p className="text-xs font-mono text-muted-foreground mt-2 tracking-wider uppercase">
          Catálogo de equipo — {mockEquipment.length} unidades
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar equipo o espacio..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 rounded-sm font-mono text-sm" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-sm text-[10px] font-mono uppercase tracking-wider transition-all border ${
              selectedCategory === "all"
                ? "bg-foreground text-background border-foreground"
                : "bg-card text-muted-foreground border-border hover:border-foreground/30"
            }`}
          >
            Todos
          </button>
          {Object.entries(categoryLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key as Category)}
              className={`px-3 py-1.5 rounded-sm text-[10px] font-mono uppercase tracking-wider transition-all border ${
                selectedCategory === key
                  ? "bg-foreground text-background border-foreground"
                  : "bg-card text-muted-foreground border-border hover:border-foreground/30"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {Object.entries(grouped).map(([catKey, items]) => (
        <div key={catKey}>
          <h2 className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-muted-foreground mb-3 pb-2 border-b border-border">
            {categoryLabels[catKey as Category]} — {items.length}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-card border border-border rounded-sm shadow-card p-4 hover:shadow-card-hover transition-shadow"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-mono font-bold text-sm text-foreground">{item.name}</h3>
                    <p className="text-xs text-muted-foreground">{item.brand} · {item.model}</p>
                  </div>
                  <Badge variant="outline" className={`${statusStyles[item.status]} rounded-sm font-mono text-[9px] uppercase tracking-wider`}>
                    {statusLabels[item.status]}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-[10px] text-muted-foreground font-mono tracking-wider mt-3 pt-2 border-t border-border">
                  <span>{item.serial}</span>
                  <span className="uppercase">{item.assignedSpace}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
