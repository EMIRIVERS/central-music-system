import { useState } from "react";
import { Search, Plus, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type MemberStatus = "activo" | "inactivo" | "pendiente";
type PaymentStatus = "pagado" | "pendiente" | "vencido";

interface Member {
  id: string; name: string; artistProfile: string; status: MemberStatus;
  paymentStatus: PaymentStatus; joinDate: string; hoursUsed: number; email: string; phone: string;
}

const mockMembers: Member[] = [
  { id: "1", name: "María López", artistProfile: "Vocalist / Songwriter", status: "activo", paymentStatus: "pagado", joinDate: "2025-01-15", hoursUsed: 28, email: "maria@email.com", phone: "+52 55 1234 5678" },
  { id: "2", name: "Carlos Ruiz", artistProfile: "Producer / DJ", status: "activo", paymentStatus: "pagado", joinDate: "2025-03-01", hoursUsed: 35, email: "carlos@email.com", phone: "+52 55 2345 6789" },
  { id: "3", name: "Ana Martínez", artistProfile: "Producer", status: "activo", paymentStatus: "pendiente", joinDate: "2026-02-20", hoursUsed: 12, email: "ana@email.com", phone: "+52 55 3456 7890" },
  { id: "4", name: "Diego Hernández", artistProfile: "Instrumentalist", status: "inactivo", paymentStatus: "vencido", joinDate: "2024-11-10", hoursUsed: 0, email: "diego@email.com", phone: "+52 55 4567 8901" },
  { id: "5", name: "Sofía Chen", artistProfile: "Sound Engineer", status: "activo", paymentStatus: "pagado", joinDate: "2025-06-01", hoursUsed: 40, email: "sofia@email.com", phone: "+52 55 5678 9012" },
  { id: "6", name: "Luis Morales", artistProfile: "Rapper / Lyricist", status: "pendiente", paymentStatus: "pendiente", joinDate: "2026-03-05", hoursUsed: 0, email: "luis@email.com", phone: "+52 55 6789 0123" },
];

const statusDot: Record<MemberStatus, string> = { activo: "bg-primary dot-pulse", inactivo: "bg-muted-foreground/20", pendiente: "bg-accent dot-pulse" };
const paymentDot: Record<PaymentStatus, string> = { pagado: "bg-primary", pendiente: "bg-accent dot-pulse-fast", vencido: "bg-destructive dot-pulse-fast" };

export default function Miembros() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Member | null>(null);
  const filtered = mockMembers.filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.artistProfile.toLowerCase().includes(search.toLowerCase()));
  const activos = mockMembers.filter(m => m.status === "activo").length;

  return (
    <div className="px-8 py-10">
      {/* Hero */}
      <div className="border-b border-border pb-10">
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">MIEMBROS</span>
        <div className="flex items-baseline gap-3 mt-2">
          <span className="text-[clamp(3rem,7vw,6rem)] font-display font-bold tracking-tighter text-foreground leading-none">
            {activos}
          </span>
          <span className="text-[clamp(1.5rem,3vw,2.5rem)] text-muted-foreground font-light tracking-tighter">/50</span>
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
        <Button variant="ghost" className="text-[10px] font-mono tracking-[0.2em] text-primary hover:text-accent hover:bg-transparent gap-2 px-0">
          <Plus className="h-3 w-3" />
          NUEVO
        </Button>
      </div>

      {/* Member list — raw lines */}
      {filtered.map((m, i) => (
        <div
          key={m.id}
          onClick={() => setSelected(m)}
          className="flex items-center justify-between py-5 border-b border-border cursor-pointer group hover:border-primary/40 transition-colors"
        >
          <div className="flex items-center gap-5 flex-1 min-w-0">
            <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[m.status]}`} />
            <div className="min-w-0">
              <p className="text-[15px] font-medium text-foreground truncate group-hover:text-primary transition-colors">
                {m.name}
              </p>
              <p className="text-[12px] text-muted-foreground font-light mt-0.5">{m.artistProfile}</p>
            </div>
          </div>
          <div className="flex items-center gap-8 shrink-0">
            <div className="flex items-center gap-2">
              <div className={`w-1 h-1 rounded-full ${paymentDot[m.paymentStatus]}`} />
              <span className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase">{m.paymentStatus}</span>
            </div>
            <div className="text-right min-w-[60px]">
              <span className="text-[18px] font-display font-bold text-foreground tabular-nums">{m.hoursUsed}</span>
              <span className="text-[12px] text-muted-foreground font-light">/40h</span>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground/20 group-hover:text-primary transition-colors" />
          </div>
        </div>
      ))}

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="bg-background border border-border rounded-none p-0 max-w-lg">
          {selected && (
            <div className="p-8">
              <DialogHeader>
                <span className="text-[10px] font-mono text-primary tracking-[0.2em]">PERFIL</span>
                <DialogTitle className="text-3xl font-display font-bold tracking-tighter mt-1">{selected.name}</DialogTitle>
                <p className="text-muted-foreground font-light text-[14px]">{selected.artistProfile}</p>
              </DialogHeader>
              <div className="mt-8 space-y-0">
                {[
                  { l: "EMAIL", v: selected.email },
                  { l: "TEL", v: selected.phone },
                  { l: "INGRESO", v: selected.joinDate },
                  { l: "ESTADO", v: selected.status.toUpperCase() },
                  { l: "PAGO", v: selected.paymentStatus.toUpperCase() },
                ].map((f) => (
                  <div key={f.l} className="flex items-center justify-between py-3 border-b border-border">
                    <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">{f.l}</span>
                    <span className="text-[13px] text-foreground">{f.v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-8 border-t border-border pt-8">
                <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em]">HORAS ESTE MES</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-6xl font-display font-bold tracking-tighter">{selected.hoursUsed}</span>
                  <span className="text-xl text-muted-foreground font-light">/40h</span>
                </div>
                <div className="mt-4 h-[2px] bg-border">
                  <div className="h-full bg-primary transition-all" style={{ width: `${Math.min((selected.hoursUsed / 40) * 100, 100)}%` }} />
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
