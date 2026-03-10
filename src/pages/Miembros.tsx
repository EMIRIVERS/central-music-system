import { useState } from "react";
import { Search, Plus, ChevronRight, Grid3X3, List } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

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
import memberOctavio from "@/assets/member-octavio.jpg";
import memberOnyx from "@/assets/member-onyx.jpg";

type MemberStatus = "activo" | "reservado" | "pendiente";
type PlanType = "VIP 001" | "VIP 003" | "VIP 005" | "PLAN 002" | "PLAN 003";

interface Member {
  id: string;
  name: string;
  artistProfile: string;
  status: MemberStatus;
  plan: PlanType;
  joinDate: string;
  hoursUsed: number;
  email: string;
  phone: string;
  img: string;
  spec: string;
}

const mockMembers: Member[] = [
  { id: "1", name: "Octavio Cuadras", artistProfile: "Producer / DJ", status: "activo", plan: "VIP 001", joinDate: "2025-01-15", hoursUsed: 28, email: "octavio@email.com", phone: "+52 55 1234 5678", img: memberOctavio, spec: "ARUE" },
  { id: "2", name: "Onyx OD", artistProfile: "Vocalist", status: "activo", plan: "VIP 001", joinDate: "2025-03-01", hoursUsed: 35, email: "onyx@email.com", phone: "+52 55 2345 6789", img: memberOnyx, spec: "ARUE" },
  { id: "3", name: "Ana Martínez", artistProfile: "Producer", status: "activo", plan: "VIP 001", joinDate: "2026-02-20", hoursUsed: 12, email: "ana@email.com", phone: "+52 55 3456 7890", img: member01, spec: "RES. NO." },
  { id: "4", name: "Carlos Ruiz", artistProfile: "Beatmaker", status: "activo", plan: "VIP 001", joinDate: "2025-06-01", hoursUsed: 40, email: "carlos@email.com", phone: "+52 55 4567 8901", img: member02, spec: "RES. NO. 15 V" },
  { id: "5", name: "Sofía Chen", artistProfile: "Sound Engineer", status: "activo", plan: "VIP 005", joinDate: "2025-08-10", hoursUsed: 22, email: "sofia@email.com", phone: "+52 55 5678 9012", img: member03, spec: "Test reconnect" },
  { id: "6", name: "Valentina Ríos", artistProfile: "DJ", status: "activo", plan: "VIP 001", joinDate: "2025-04-15", hoursUsed: 18, email: "valentina@email.com", phone: "+52 55 6789 0123", img: member04, spec: "ARUE" },
  { id: "7", name: "Diego Hernández", artistProfile: "Instrumentalist", status: "activo", plan: "VIP 001", joinDate: "2024-11-10", hoursUsed: 30, email: "diego@email.com", phone: "+52 55 7890 1234", img: member05, spec: "RES. NO." },
  { id: "8", name: "María López", artistProfile: "Vocalist / Songwriter", status: "reservado", plan: "PLAN 002", joinDate: "2025-02-20", hoursUsed: 15, email: "maria@email.com", phone: "+52 55 8901 2345", img: member06, spec: "Test reconnect" },
  { id: "9", name: "Luis Morales", artistProfile: "Rapper / Lyricist", status: "activo", plan: "VIP 003", joinDate: "2026-03-05", hoursUsed: 8, email: "luis@email.com", phone: "+52 55 9012 3456", img: member07, spec: "Test reconnect" },
  { id: "10", name: "Andrea Vega", artistProfile: "Singer", status: "activo", plan: "VIP 003", joinDate: "2025-09-01", hoursUsed: 25, email: "andrea@email.com", phone: "+52 55 0123 4567", img: member08, spec: "RES. NO. 15 V" },
  { id: "11", name: "Roberto Silva", artistProfile: "Mixing Engineer", status: "reservado", plan: "PLAN 002", joinDate: "2025-07-12", hoursUsed: 33, email: "roberto@email.com", phone: "+52 55 1234 0000", img: member09, spec: "CAT NO. 0.0 MB/s" },
  { id: "12", name: "Camila Torres", artistProfile: "Producer", status: "reservado", plan: "PLAN 003", joinDate: "2025-11-20", hoursUsed: 10, email: "camila@email.com", phone: "+52 55 2345 0000", img: member10, spec: "Test reconnect" },
  { id: "13", name: "Fernando Díaz", artistProfile: "Guitarist", status: "activo", plan: "VIP 001", joinDate: "2025-05-30", hoursUsed: 20, email: "fernando@email.com", phone: "+52 55 3456 0000", img: member11, spec: "RES. NO. 15 V" },
  { id: "14", name: "Isabela Rojas", artistProfile: "Vocalist", status: "activo", plan: "VIP 001", joinDate: "2025-10-05", hoursUsed: 16, email: "isabela@email.com", phone: "+52 55 4567 0000", img: member12, spec: "CAT NO. 0.0 MB/s" },
];

const statusBadge: Record<MemberStatus, { label: string; className: string }> = {
  activo: { label: "ACTIVO", className: "bg-primary text-primary-foreground" },
  reservado: { label: "RESERVADO", className: "bg-accent text-accent-foreground" },
  pendiente: { label: "PENDIENTE", className: "bg-muted-foreground/60 text-foreground" },
};

const paymentDot: Record<string, string> = {
  "VIP 001": "bg-primary",
  "VIP 003": "bg-primary",
  "VIP 005": "bg-primary",
  "PLAN 002": "bg-accent",
  "PLAN 003": "bg-accent",
};

export default function Miembros() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Member | null>(null);
  const [view, setView] = useState<"gallery" | "table">("gallery");
  const filtered = mockMembers.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.artistProfile.toLowerCase().includes(search.toLowerCase())
  );
  const activos = mockMembers.filter((m) => m.status === "activo").length;

  return (
    <div className="px-4 lg:px-8 py-10">
      {/* Hero */}
      <div className="border-b border-border pb-10">
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">
          MIEMBROS
        </span>
        <div className="flex items-baseline gap-3 mt-2">
          <span className="text-[clamp(3rem,7vw,6rem)] font-display font-bold tracking-tighter text-foreground leading-none">
            {activos}
          </span>
          <span className="text-[clamp(1.5rem,3vw,2.5rem)] text-muted-foreground font-light tracking-tighter">
            /50
          </span>
        </div>
      </div>

      {/* Controls */}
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
        <div className="flex items-center gap-4">
          {/* View toggle */}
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
          <Button
            variant="ghost"
            className="text-[10px] font-mono tracking-[0.2em] text-primary hover:text-accent hover:bg-transparent gap-2 px-0"
          >
            <Plus className="h-3 w-3" />
            NUEVO
          </Button>
        </div>
      </div>

      {/* ═══ GALLERY VIEW ═══ */}
      {view === "gallery" && (
        <div className="mt-6">
          <h2 className="text-[13px] font-display font-bold tracking-[0.15em] text-foreground mb-4">
            GESTIÓN DE MEMBRESÍAS — ARCHIVO DE IDENTIDADES
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
            {filtered.map((m) => (
              <div
                key={m.id}
                onClick={() => setSelected(m)}
                className="border border-foreground/15 p-0 group cursor-pointer hover:border-foreground/40 transition-colors"
              >
                {/* Photo */}
                <div className="w-full aspect-square overflow-hidden relative">
                  <img
                    src={m.img}
                    alt={m.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                </div>

                {/* Status badge */}
                <div className={`w-full py-1 px-2 text-[8px] font-mono font-bold tracking-[0.1em] ${statusBadge[m.status].className}`}>
                  {statusBadge[m.status].label} — {m.plan}
                </div>

                {/* Spec line */}
                <div className="px-2 py-1.5 border-t border-foreground/10">
                  <p className="text-[9px] font-mono text-muted-foreground truncate">{m.spec}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══ TABLE VIEW ═══ */}
      {view === "table" && (
        <div className="mt-6">
          {filtered.map((m) => (
            <div
              key={m.id}
              onClick={() => setSelected(m)}
              className="flex items-center justify-between py-5 border-b border-border cursor-pointer group hover:border-primary/40 transition-colors"
            >
              <div className="flex items-center gap-5 flex-1 min-w-0">
                {/* Mini avatar */}
                <div className="w-10 h-10 border border-foreground/20 overflow-hidden shrink-0">
                  <img src={m.img} alt={m.name} className="w-full h-full object-cover grayscale" />
                </div>
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-foreground truncate group-hover:text-primary transition-colors">
                    {m.name}
                  </p>
                  <p className="text-[12px] text-muted-foreground font-light mt-0.5">
                    {m.artistProfile}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-8 shrink-0">
                <span className={`px-2 py-0.5 text-[8px] font-mono font-bold tracking-wider ${statusBadge[m.status].className}`}>
                  {statusBadge[m.status].label} — {m.plan}
                </span>
                <div className="text-right min-w-[60px]">
                  <span className="text-[18px] font-display font-bold text-foreground tabular-nums">
                    {m.hoursUsed}
                  </span>
                  <span className="text-[12px] text-muted-foreground font-light">/40h</span>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground/20 group-hover:text-primary transition-colors" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="bg-background border border-border rounded-none p-0 max-w-lg">
          {selected && (
            <div className="p-8">
              <DialogHeader>
                <span className="text-[10px] font-mono text-primary tracking-[0.2em]">PERFIL</span>
                <DialogTitle className="text-3xl font-display font-bold tracking-tighter mt-1">
                  {selected.name}
                </DialogTitle>
                <p className="text-muted-foreground font-light text-[14px]">
                  {selected.artistProfile}
                </p>
              </DialogHeader>

              {/* Photo in dialog */}
              <div className="mt-6 w-full aspect-[4/3] border border-foreground/15 overflow-hidden">
                <img src={selected.img} alt={selected.name} className="w-full h-full object-cover" />
              </div>

              <div className="mt-6 space-y-0">
                {[
                  { l: "EMAIL", v: selected.email },
                  { l: "TEL", v: selected.phone },
                  { l: "INGRESO", v: selected.joinDate },
                  { l: "ESTADO", v: `${statusBadge[selected.status].label} — ${selected.plan}` },
                ].map((f) => (
                  <div key={f.l} className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">{f.l}</span>
                    <span className="text-[13px] text-foreground">{f.v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-8 border-t border-border pt-8">
                <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">
                  HORAS ESTE MES
                </span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-6xl font-display font-bold tracking-tighter">{selected.hoursUsed}</span>
                  <span className="text-xl text-muted-foreground font-light">/40h</span>
                </div>
                <div className="mt-4 h-[2px] bg-border">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${Math.min((selected.hoursUsed / 40) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
