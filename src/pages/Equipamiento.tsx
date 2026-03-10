import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type EquipmentStatus = "disponible" | "en_uso" | "mantenimiento";
type Category = "interfaces" | "midi" | "synths" | "mics" | "monitors" | "instruments" | "fx";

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
  monitors: "Monitores",
  instruments: "Instrumentos",
  fx: "Procesadores de Efectos",
};

const statusStyles: Record<EquipmentStatus, string> = {
  disponible: "bg-emerald-50 text-emerald-700 border-emerald-200",
  en_uso: "bg-primary/10 text-primary border-primary/20",
  mantenimiento: "bg-amber-50 text-amber-700 border-amber-200",
};

const statusLabels: Record<EquipmentStatus, string> = {
  disponible: "Disponible",
  en_uso: "En uso",
  mantenimiento: "Mantenimiento",
};

const mockEquipment: Equipment[] = [
  { id: "1", name: "Apollo x8p", brand: "Universal Audio", model: "Apollo x8p", serial: "UA-2024-001", category: "interfaces", status: "en_uso", assignedSpace: "Cabina A" },
  { id: "2", name: "Scarlett 18i20", brand: "Focusrite", model: "Scarlett 18i20 Gen4", serial: "FC-2024-002", category: "interfaces", status: "disponible", assignedSpace: "Cabina B" },
  { id: "3", name: "Push 3", brand: "Ableton", model: "Push 3", serial: "AB-2024-003", category: "midi", status: "en_uso", assignedSpace: "Cabina A" },
  { id: "4", name: "Launchpad Pro MK3", brand: "Novation", model: "Launchpad Pro MK3", serial: "NV-2024-004", category: "midi", status: "disponible", assignedSpace: "Cabina B" },
  { id: "5", name: "Moog Subsequent 37", brand: "Moog", model: "Subsequent 37", serial: "MG-2024-005", category: "synths", status: "disponible", assignedSpace: "Cabina A" },
  { id: "6", name: "Minilogue XD", brand: "Korg", model: "Minilogue XD", serial: "KG-2024-006", category: "synths", status: "mantenimiento", assignedSpace: "Cabina B" },
  { id: "7", name: "SM7B", brand: "Shure", model: "SM7B", serial: "SH-2024-007", category: "mics", status: "en_uso", assignedSpace: "Cabina A" },
  { id: "8", name: "U87 Ai", brand: "Neumann", model: "U87 Ai", serial: "NM-2024-008", category: "mics", status: "disponible", assignedSpace: "Cabina A" },
  { id: "9", name: "HS8", brand: "Yamaha", model: "HS8", serial: "YM-2024-009", category: "monitors", status: "en_uso", assignedSpace: "Cabina A" },
  { id: "10", name: "Stratocaster", brand: "Fender", model: "Player Stratocaster", serial: "FD-2024-010", category: "instruments", status: "disponible", assignedSpace: "Lounge" },
  { id: "11", name: "Space Echo", brand: "Roland", model: "RE-201 Space Echo", serial: "RL-2024-011", category: "fx", status: "disponible", assignedSpace: "Cabina B" },
];

export default function Equipamiento() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">("all");

  const filtered = mockEquipment.filter((e) => {
    const matchSearch =
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.brand.toLowerCase().includes(search.toLowerCase());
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
        <h1 className="text-2xl font-mono font-bold text-foreground">Equipamiento</h1>
        <p className="text-muted-foreground mt-1">Catálogo de equipo de la casa</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar equipo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors border ${
              selectedCategory === "all"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-border hover:border-primary/50"
            }`}
          >
            Todos
          </button>
          {Object.entries(categoryLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setSelectedCategory(key as Category)}
              className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors border ${
                selectedCategory === key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-border hover:border-primary/50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Equipment by Category */}
      {Object.entries(grouped).map(([catKey, items]) => (
        <div key={catKey}>
          <h2 className="text-sm font-mono font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            {categoryLabels[catKey as Category]}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-card border border-border rounded-lg shadow-card p-5 hover:shadow-card-focus transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-mono font-semibold text-foreground">{item.name}</h3>
                    <p className="text-sm text-muted-foreground">{item.brand} · {item.model}</p>
                  </div>
                  <Badge variant="outline" className={statusStyles[item.status]}>
                    {statusLabels[item.status]}
                  </Badge>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
                  <span>S/N: {item.serial}</span>
                  <span>{item.assignedSpace}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
