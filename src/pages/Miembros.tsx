import { useState } from "react";
import { Search, Plus, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

type MemberStatus = "activo" | "inactivo" | "pendiente";
type PaymentStatus = "pagado" | "pendiente" | "vencido";

interface Member {
  id: string;
  name: string;
  artistProfile: string;
  status: MemberStatus;
  paymentStatus: PaymentStatus;
  joinDate: string;
  hoursUsed: number;
  email: string;
  phone: string;
}

const mockMembers: Member[] = [
  { id: "1", name: "María López", artistProfile: "Vocalist / Songwriter", status: "activo", paymentStatus: "pagado", joinDate: "2025-01-15", hoursUsed: 28, email: "maria@email.com", phone: "+52 55 1234 5678" },
  { id: "2", name: "Carlos Ruiz", artistProfile: "Producer / DJ", status: "activo", paymentStatus: "pagado", joinDate: "2025-03-01", hoursUsed: 35, email: "carlos@email.com", phone: "+52 55 2345 6789" },
  { id: "3", name: "Ana Martínez", artistProfile: "Producer", status: "activo", paymentStatus: "pendiente", joinDate: "2026-02-20", hoursUsed: 12, email: "ana@email.com", phone: "+52 55 3456 7890" },
  { id: "4", name: "Diego Hernández", artistProfile: "Instrumentalist / Composer", status: "inactivo", paymentStatus: "vencido", joinDate: "2024-11-10", hoursUsed: 0, email: "diego@email.com", phone: "+52 55 4567 8901" },
  { id: "5", name: "Sofía Chen", artistProfile: "Sound Engineer", status: "activo", paymentStatus: "pagado", joinDate: "2025-06-01", hoursUsed: 40, email: "sofia@email.com", phone: "+52 55 5678 9012" },
  { id: "6", name: "Luis Morales", artistProfile: "Rapper / Lyricist", status: "pendiente", paymentStatus: "pendiente", joinDate: "2026-03-05", hoursUsed: 0, email: "luis@email.com", phone: "+52 55 6789 0123" },
];

const statusDot: Record<MemberStatus, string> = {
  activo: "bg-emerald-400",
  inactivo: "bg-muted-foreground/30",
  pendiente: "bg-accent",
};

const paymentDot: Record<PaymentStatus, string> = {
  pagado: "bg-emerald-400",
  pendiente: "bg-accent",
  vencido: "bg-destructive",
};

export default function Miembros() {
  const [search, setSearch] = useState("");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  const filtered = mockMembers.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.artistProfile.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 pt-4">
      <div className="flex items-end justify-between animate-fade-in">
        <div>
          <h1 className="text-[32px] font-display font-bold text-foreground tracking-tight">Miembros</h1>
          <p className="text-muted-foreground mt-1 font-light">
            {mockMembers.filter((m) => m.status === "activo").length} de 50 lugares ocupados
          </p>
        </div>
        <Button className="rounded-full px-5 gap-2 shadow-soft h-10">
          <Plus className="h-4 w-4" />
          Nuevo miembro
        </Button>
      </div>

      <div className="relative max-w-md animate-fade-in" style={{ animationDelay: "0.1s" }}>
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre o perfil artístico..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-11 h-11 rounded-xl bg-card border-border/50 shadow-soft text-sm"
        />
      </div>

      <div className="bg-card rounded-2xl shadow-soft border border-border/50 overflow-hidden animate-fade-in" style={{ animationDelay: "0.15s" }}>
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b border-border/50">
              <TableHead className="text-[12px] text-muted-foreground font-medium h-12 pl-7">Nombre</TableHead>
              <TableHead className="text-[12px] text-muted-foreground font-medium h-12">Perfil</TableHead>
              <TableHead className="text-[12px] text-muted-foreground font-medium h-12">Estado</TableHead>
              <TableHead className="text-[12px] text-muted-foreground font-medium h-12">Pago</TableHead>
              <TableHead className="text-[12px] text-muted-foreground font-medium h-12 text-right pr-7">Horas</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((member, i) => (
              <TableRow
                key={member.id}
                className={`cursor-pointer hover:bg-muted/30 transition-colors duration-200 ${
                  i !== filtered.length - 1 ? "border-b border-border/30" : "border-b-0"
                }`}
                onClick={() => setSelectedMember(member)}
              >
                <TableCell className="py-4 pl-7">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/8 flex items-center justify-center text-primary text-[13px] font-semibold">
                      {member.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <span className="font-medium text-[14px]">{member.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground text-[13px] font-light">{member.artistProfile}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${statusDot[member.status]}`} />
                    <span className="text-[13px] text-muted-foreground capitalize">{member.status}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full ${paymentDot[member.paymentStatus]}`} />
                    <span className="text-[13px] text-muted-foreground capitalize">{member.paymentStatus}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right pr-7">
                  <div className="flex items-center justify-end gap-3">
                    <span className="text-[14px] font-medium tabular-nums">{member.hoursUsed}<span className="text-muted-foreground font-light">/40</span></span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/40" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent className="max-w-lg rounded-2xl p-8">
          {selectedMember && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-primary/8 flex items-center justify-center text-primary text-xl font-bold">
                    {selectedMember.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div>
                    <DialogTitle className="font-display text-2xl tracking-tight">{selectedMember.name}</DialogTitle>
                    <p className="text-muted-foreground text-[14px] font-light mt-0.5">{selectedMember.artistProfile}</p>
                  </div>
                </div>
              </DialogHeader>
              <div className="space-y-6 mt-6">
                <div className="grid grid-cols-2 gap-5">
                  {[
                    { label: "Email", value: selectedMember.email },
                    { label: "Teléfono", value: selectedMember.phone },
                    { label: "Ingreso", value: new Date(selectedMember.joinDate).toLocaleDateString("es-MX", { year: "numeric", month: "long", day: "numeric" }) },
                    { label: "Estado", value: selectedMember.status },
                  ].map((field) => (
                    <div key={field.label}>
                      <p className="text-[12px] text-muted-foreground mb-1">{field.label}</p>
                      <p className="text-[14px] font-medium capitalize">{field.value}</p>
                    </div>
                  ))}
                </div>

                <div className="bg-muted/40 rounded-xl p-5">
                  <div className="flex items-end justify-between mb-3">
                    <p className="text-[13px] text-muted-foreground">Horas de estudio este mes</p>
                    <p className="text-[13px] font-medium">
                      {selectedMember.hoursUsed}<span className="text-muted-foreground font-light"> / 40h</span>
                    </p>
                  </div>
                  <div className="h-2 bg-border/60 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${Math.min((selectedMember.hoursUsed / 40) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
