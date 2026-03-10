import { useState } from "react";
import { Search, Plus, MoreHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

const statusStyles: Record<MemberStatus, string> = {
  activo: "bg-primary/10 text-primary border-primary/30",
  inactivo: "bg-secondary text-muted-foreground border-border",
  pendiente: "bg-accent/15 text-accent-foreground border-accent/30",
};

const paymentStyles: Record<PaymentStatus, string> = {
  pagado: "bg-emerald-50 text-emerald-800 border-emerald-300",
  pendiente: "bg-accent/15 text-accent-foreground border-accent/30",
  vencido: "bg-destructive/10 text-destructive border-destructive/30",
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">Miembros</h1>
          <p className="text-xs font-mono text-muted-foreground mt-2 tracking-wider uppercase">
            {mockMembers.filter((m) => m.status === "activo").length}/50 activos
          </p>
        </div>
        <Button className="gap-2 rounded-sm font-mono text-xs uppercase tracking-wider">
          <Plus className="h-4 w-4" />
          Nuevo miembro
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 rounded-sm font-mono text-sm"
        />
      </div>

      <div className="bg-card border border-border rounded-sm shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent border-b-2 border-foreground/10">
              <TableHead className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold">Nombre</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold">Perfil</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold">Estado</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold">Pago</TableHead>
              <TableHead className="font-mono text-[10px] uppercase tracking-[0.2em] font-bold text-right">Horas</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((member) => (
              <TableRow
                key={member.id}
                className="cursor-pointer"
                onClick={() => setSelectedMember(member)}
              >
                <TableCell className="font-mono font-bold text-sm">{member.name}</TableCell>
                <TableCell className="text-muted-foreground text-sm">{member.artistProfile}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={`${statusStyles[member.status]} rounded-sm font-mono text-[10px] uppercase tracking-wider`}>
                    {member.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={`${paymentStyles[member.paymentStatus]} rounded-sm font-mono text-[10px] uppercase tracking-wider`}>
                    {member.paymentStatus}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-bold">
                  {member.hoursUsed}/40
                </TableCell>
                <TableCell>
                  <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent className="max-w-lg rounded-sm">
          {selectedMember && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl tracking-tight">{selectedMember.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Perfil artístico", value: selectedMember.artistProfile },
                    { label: "Fecha de ingreso", value: selectedMember.joinDate },
                    { label: "Email", value: selectedMember.email },
                    { label: "Teléfono", value: selectedMember.phone },
                  ].map((field) => (
                    <div key={field.label}>
                      <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground mb-1">{field.label}</p>
                      <p className="text-sm">{field.value}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <Badge variant="outline" className={`${statusStyles[selectedMember.status]} rounded-sm font-mono text-[10px] uppercase`}>
                    {selectedMember.status}
                  </Badge>
                  <Badge variant="outline" className={`${paymentStyles[selectedMember.paymentStatus]} rounded-sm font-mono text-[10px] uppercase`}>
                    Pago: {selectedMember.paymentStatus}
                  </Badge>
                </div>
                <div className="border border-border rounded-sm p-4">
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted-foreground mb-3">
                    Horas de estudio — Mes actual
                  </p>
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-display font-bold">{selectedMember.hoursUsed}</span>
                    <span className="text-muted-foreground text-sm font-mono mb-1">/ 40h</span>
                  </div>
                  <div className="mt-3 h-1.5 bg-secondary rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-sm transition-all"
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
