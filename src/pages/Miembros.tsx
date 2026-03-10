import { useState } from "react";
import { Search, Plus, MoreHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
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
  activo: "bg-primary/10 text-primary border-primary/20",
  inactivo: "bg-muted text-muted-foreground border-border",
  pendiente: "bg-yellow-50 text-yellow-700 border-yellow-200",
};

const paymentStyles: Record<PaymentStatus, string> = {
  pagado: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pendiente: "bg-yellow-50 text-yellow-700 border-yellow-200",
  vencido: "bg-destructive/10 text-destructive border-destructive/20",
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
          <h1 className="text-2xl font-mono font-bold text-foreground">Miembros</h1>
          <p className="text-muted-foreground mt-1">
            {mockMembers.filter((m) => m.status === "activo").length} activos de 50 lugares
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Nuevo miembro
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nombre o perfil..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 font-sans"
        />
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-lg shadow-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-mono text-xs uppercase tracking-widest">Nombre</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-widest">Perfil</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-widest">Estado</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-widest">Pago</TableHead>
              <TableHead className="font-mono text-xs uppercase tracking-widest text-right">Horas / 40</TableHead>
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
                <TableCell className="font-medium">{member.name}</TableCell>
                <TableCell className="text-muted-foreground">{member.artistProfile}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={statusStyles[member.status]}>
                    {member.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={paymentStyles[member.paymentStatus]}>
                    {member.paymentStatus}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-sm">
                  {member.hoursUsed}h
                </TableCell>
                <TableCell>
                  <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Member Detail Dialog */}
      <Dialog open={!!selectedMember} onOpenChange={() => setSelectedMember(null)}>
        <DialogContent className="max-w-lg">
          {selectedMember && (
            <>
              <DialogHeader>
                <DialogTitle className="font-mono text-xl">{selectedMember.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">Perfil artístico</p>
                    <p className="text-sm">{selectedMember.artistProfile}</p>
                  </div>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">Fecha de ingreso</p>
                    <p className="text-sm">{selectedMember.joinDate}</p>
                  </div>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">Email</p>
                    <p className="text-sm">{selectedMember.email}</p>
                  </div>
                  <div>
                    <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">Teléfono</p>
                    <p className="text-sm">{selectedMember.phone}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Badge variant="outline" className={statusStyles[selectedMember.status]}>
                    {selectedMember.status}
                  </Badge>
                  <Badge variant="outline" className={paymentStyles[selectedMember.paymentStatus]}>
                    Pago: {selectedMember.paymentStatus}
                  </Badge>
                </div>
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-2">Horas de estudio este mes</p>
                  <div className="flex items-end gap-2">
                    <span className="text-3xl font-mono font-bold">{selectedMember.hoursUsed}</span>
                    <span className="text-muted-foreground text-sm mb-1">/ 40 horas</span>
                  </div>
                  <div className="mt-2 h-2 bg-border rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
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
