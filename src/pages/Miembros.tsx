import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, ChevronRight, Grid3X3, List, ExternalLink, Music2, FolderArchive, Link as LinkIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EtherealShadow } from "@/components/ui/etheral-shadow";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";

import member01 from "@/assets/member-01.jpg";
import member02 from "@/assets/member-02.jpg";
import member03 from "@/assets/member-03.jpg";
import member04 from "@/assets/member-04.jpg";
import memberAlak from "@/assets/member-alak.jpg";
import member06 from "@/assets/member-06.jpg";
import memberRelsb from "@/assets/member-relsb.jpg";
import member08 from "@/assets/member-08.jpg";
import memberGabito from "@/assets/member-gabito.jfif";
import member10 from "@/assets/member-10.jpg";
import memberJpi from "@/assets/member-jpi.jpg";
import member12 from "@/assets/member-12.jpg";
import memberOctavio from "@/assets/member-octavio.jpg";
import memberOnyx from "@/assets/member-onyx.jpg";

type MemberStatus = "activo" | "reservado" | "pendiente";
type PlanType = "VIP 001" | "VIP 003" | "VIP 005" | "PLAN 002" | "PLAN 003";

export interface Member {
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
  spotify?: string;
  demos?: { title: string; url: string }[];
  materials?: { title: string; size: string }[];
}

export const mockMembers: Member[] = [
  { id: "1", name: "Octavio Cuadras", artistProfile: "Producer / DJ", status: "activo", plan: "VIP 001", joinDate: "2025-01-15", hoursUsed: 28, email: "octavio@email.com", phone: "+52 55 1234 5678", img: memberOctavio, spec: "ARUE", spotify: "https://open.spotify.com/artist/dummy", demos: [{title: "Beat 01 - Draft", url: "#"}, {title: "Collab Idea", url: "#"}], materials: [{title: "Press Kit 2025", size: "15MB"}, {title: "Logo Pack", size: "4MB"}] },
  { id: "2", name: "Onyx OD", artistProfile: "Vocalist", status: "activo", plan: "VIP 001", joinDate: "2025-03-01", hoursUsed: 35, email: "onyx@email.com", phone: "+52 55 2345 6789", img: memberOnyx, spec: "ARUE", spotify: "https://open.spotify.com/artist/dummy", demos: [], materials: [] },
  { id: "3", name: "Alak", artistProfile: "Vocalist", status: "activo", plan: "VIP 001", joinDate: "2026-03-01", hoursUsed: 15, email: "alak@email.com", phone: "+52 55 9999 8888", img: memberAlak, spec: "NEW ARTIST" },
  { id: "4", name: "Rels B", artistProfile: "Vocalist / Writer", status: "activo", plan: "VIP 001", joinDate: "2026-03-05", hoursUsed: 20, email: "rels@email.com", phone: "+52 55 7777 6666", img: memberRelsb, spec: "NEW ARTIST" },
  { id: "5", name: "Gabito Ballesteros", artistProfile: "Artist", status: "activo", plan: "VIP 001", joinDate: "2026-03-08", hoursUsed: 10, email: "gabito@email.com", phone: "+52 55 5555 4444", img: memberGabito, spec: "NEW ARTIST" },
  { id: "6", name: "JP-I", artistProfile: "Producer", status: "activo", plan: "VIP 001", joinDate: "2026-03-10", hoursUsed: 5, email: "jp@email.com", phone: "+52 55 3333 2222", img: memberJpi, spec: "NEW ARTIST" },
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
  const [members, setMembers] = useState<Member[]>(mockMembers);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Member | null>(null);
  const [view, setView] = useState<"gallery" | "table">("gallery");
  const [formNombre, setFormNombre] = useState("");
  const [formRol, setFormRol] = useState("");
  const [formPlan, setFormPlan] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const filtered = members.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.artistProfile.toLowerCase().includes(search.toLowerCase())
  );
  const activos = members.filter((m) => m.status === "activo").length;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1, delayChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } }
  };

  return (
    <div className="px-4 lg:px-8 py-6 lg:py-10">
      <motion.div variants={containerVariants} initial="hidden" animate="visible">
      {/* Hero */}
      <motion.div variants={itemVariants} className="border-b border-border pb-10">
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
      </motion.div>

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

      {/* Controls */}
      <motion.div variants={itemVariants} className="flex items-center justify-between py-6 border-b border-border">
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
          <Sheet>
            <SheetTrigger asChild>
              <Button className="rounded-none text-[10px] font-mono tracking-[0.2em] px-6 h-10 bg-foreground text-background hover:bg-foreground/90 shadow-lg">
                <Plus className="h-4 w-4 mr-2" />
                NUEVO MIEMBRO
              </Button>
            </SheetTrigger>
            <SheetContent className="bg-background border-l border-border w-full sm:max-w-md p-8 sm:p-12 overflow-y-auto">
              <SheetHeader className="mb-12">
                <SheetTitle className="text-[clamp(1.5rem,3vw,2.5rem)] font-display font-bold tracking-tighter text-foreground leading-none">
                  NUEVO MIEMBRO
                </SheetTitle>
              </SheetHeader>
              <div className="space-y-8">
                <div className="space-y-3">
                  <Label className="text-[10px] font-mono tracking-wider text-muted-foreground">IDENTIFICACIÓN PRINCIPAL</Label>
                  <Input value={formNombre} onChange={(e) => setFormNombre(e.target.value)} className="rounded-none bg-transparent border-t-0 border-r-0 border-l-0 border-b-2 border-border focus-visible:border-foreground focus-visible:ring-0 px-0 font-display text-2xl h-14" placeholder="Nombre completo" />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-mono tracking-wider text-muted-foreground">ROL / DISCIPLINA</Label>
                  <Input value={formRol} onChange={(e) => setFormRol(e.target.value)} className="rounded-none bg-transparent border-t-0 border-r-0 border-l-0 border-b-2 border-border focus-visible:border-foreground focus-visible:ring-0 px-0 font-mono text-sm h-12" placeholder="Ej. Productor / Vocalista" />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-mono tracking-wider text-muted-foreground">PLAN ASIGNADO</Label>
                  <Input value={formPlan} onChange={(e) => setFormPlan(e.target.value)} className="rounded-none bg-transparent border-t-0 border-r-0 border-l-0 border-b-2 border-border focus-visible:border-foreground focus-visible:ring-0 px-0 font-mono text-sm h-12" placeholder="Ej. VIP 001" />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-mono tracking-wider text-muted-foreground">CORREO ELECTRÓNICO</Label>
                  <Input type="email" value={formEmail} onChange={(e) => setFormEmail(e.target.value)} className="rounded-none bg-transparent border-t-0 border-r-0 border-l-0 border-b-2 border-border focus-visible:border-foreground focus-visible:ring-0 px-0 font-mono text-sm h-12" placeholder="usuario@dominio.com" />
                </div>
                <Button onClick={() => {
                  if (!formNombre.trim() || !formEmail.trim()) {
                    import('sonner').then(({ toast }) => {
                      toast.error("CAMPOS REQUERIDOS", {
                        description: "Nombre y correo electrónico son obligatorios.",
                      });
                    });
                    return;
                  }
                  setMembers(prev => [{
                    id: Date.now().toString(),
                    name: formNombre.trim(),
                    artistProfile: formRol.trim() || "Pendiente",
                    status: "activo",
                    plan: (formPlan.trim() as PlanType) || "VIP 001",
                    joinDate: new Date().toISOString().split('T')[0],
                    hoursUsed: 0,
                    email: formEmail.trim(),
                    phone: "+52 00 0000 0000",
                    img: member01,
                    spec: "NUEVO"
                  }, ...prev]);
                  setFormNombre("");
                  setFormRol("");
                  setFormPlan("");
                  setFormEmail("");
                  import('sonner').then(({ toast }) => {
                    toast.success("MIEMBRO REGISTRADO", {
                      description: "El expediente se ha añadido al archivo.",
                    });
                  });
                }} className="w-full rounded-none h-14 text-[12px] font-mono tracking-[0.2em] bg-foreground text-background hover:bg-primary hover:text-primary-foreground transition-colors mt-8">
                  REGISTRAR EN ARCHIVO
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </motion.div>

      {/* ═══ GALLERY VIEW ═══ */}
      {view === "gallery" && (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mt-6">
          <motion.div variants={itemVariants} className="relative mb-4">
            <div className="absolute top-1/2 left-0 -translate-y-1/2 text-[8px] font-mono tracking-widest text-muted-foreground/30 hidden sm:block">
              [SYS-ID // ARCHIVE // GALLERY]
            </div>
            <h2 className="text-[13px] font-display font-bold tracking-[0.15em] text-foreground sm:ml-24">
              GESTIÓN DE MEMBRESÍAS — ARCHIVO DE IDENTIDADES
            </h2>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
            {filtered.map((m) => (
              <motion.div
                variants={itemVariants}
                key={m.id}
                onClick={() => setSelected(m)}
                className="border border-foreground/15 p-0 group cursor-pointer hover:border-foreground/40 transition-colors relative overflow-hidden bg-background flex flex-col h-full"
              >
                {/* Spotlight focus effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(400px circle at center, hsla(var(--primary), 0.05), transparent 40%)' }} />
                
                <div className="relative z-10 flex flex-col h-full">
                {/* Photo */}
                <div className="w-full aspect-square overflow-hidden relative">
                  <img
                    src={m.img}
                    alt={m.name}
                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                  />
                </div>

                {/* Status badge */}
                <div className={`w-full py-1.5 px-3 text-[9px] font-mono font-bold tracking-[0.1em] ${statusBadge[m.status].className}`}>
                  {statusBadge[m.status].label} — {m.plan}
                </div>

                {/* Details */}
                <div className="p-3 border-t border-foreground/10 flex-1 flex flex-col justify-center bg-background">
                  <h3 className="text-[13px] font-display font-bold text-foreground uppercase tracking-wider truncate">
                    {m.name}
                  </h3>
                  <p className="text-[10px] font-mono text-muted-foreground truncate mt-1">
                    {m.artistProfile}
                  </p>
                </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* ═══ TABLE VIEW ═══ */}
      {view === "table" && (
        <motion.div variants={containerVariants} initial="hidden" animate="visible" className="mt-6">
          <motion.div variants={itemVariants} className="relative mb-6">
            <div className="absolute top-1/2 left-0 -translate-y-1/2 text-[8px] font-mono tracking-widest text-muted-foreground/30 hidden sm:block">
              [SYS-ID // ARCHIVE // TABLE]
            </div>
            <h2 className="text-[13px] font-display font-bold tracking-[0.15em] text-foreground sm:ml-24">
              GESTIÓN DE MEMBRESÍAS — ARCHIVO DE IDENTIDADES
            </h2>
          </motion.div>
          {filtered.map((m) => (
            <motion.div
              variants={itemVariants}
              key={m.id}
              onClick={() => setSelected(m)}
              className="flex items-center justify-between py-5 border-b border-border cursor-pointer group hover:border-primary/40 transition-colors relative overflow-hidden -mx-4 px-4 bg-transparent"
            >
              {/* Spotlight focus effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(1000px circle at center, hsla(var(--primary), 0.05), transparent 60%)' }} />
              
              <div className="relative z-10 flex items-center justify-between w-full">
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
            </motion.div>
          ))}
        </motion.div>
      )}
      </motion.div>

      {/* Detail dialog */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="bg-background border border-border rounded-none p-0 max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
          {selected && (
            <ScrollArea className="flex-1 w-full h-full">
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
                <div className="mt-6 w-full aspect-[4/3] border border-foreground/15 overflow-hidden relative group">
                  <img src={selected.img} alt={selected.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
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

                {/* Material y Enlaces Section */}
                <div className="mt-8 pt-8 border-t border-border">
                  <h3 className="text-[11px] font-display font-bold tracking-[0.2em] text-foreground mb-4">
                    MATERIAL Y ENLACES
                  </h3>
                  
                  {/* Spotify */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <Label className="text-[9px] font-mono tracking-widest text-muted-foreground">SPOTIFY PROFILE</Label>
                        {!selected.spotify && <Button variant="link" className="h-auto p-0 text-[9px] font-mono tracking-widest text-primary">AÑADIR</Button>}
                    </div>
                    {selected.spotify ? (
                        <a href={selected.spotify} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 border border-border group hover:border-primary/50 transition-colors">
                            <div className="flex items-center gap-3">
                                <LinkIcon className="h-4 w-4 text-primary" />
                                <span className="text-[12px] font-mono text-foreground truncate max-w-[200px]">{selected.spotify}</span>
                            </div>
                            <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors" />
                        </a>
                    ) : (
                        <div className="p-3 border border-border border-dashed text-center">
                            <span className="text-[10px] font-mono tracking-widest text-muted-foreground">SIN PERFIL VINCULADO</span>
                        </div>
                    )}
                  </div>

                  {/* Demos */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <Label className="text-[9px] font-mono tracking-widest text-muted-foreground">DEMOS GUARDADOS</Label>
                        <Button variant="link" className="h-auto p-0 text-[9px] font-mono tracking-widest text-primary"><Plus className="h-3 w-3 mr-1"/> SUBIR</Button>
                    </div>
                    {selected.demos && selected.demos.length > 0 ? (
                        <div className="space-y-2">
                            {selected.demos.map((demo, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 border border-border hover:bg-foreground/5 transition-colors cursor-pointer group">
                                    <div className="flex items-center gap-3">
                                        <Music2 className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                        <span className="text-[12px] font-mono text-foreground">{demo.title}</span>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 rounded-none">
                                        <ChevronRight className="h-3 w-3" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-3 border border-border border-dashed text-center">
                            <span className="text-[10px] font-mono tracking-widest text-muted-foreground">SIN DEMOS EN ARCHIVO</span>
                        </div>
                    )}
                  </div>

                  {/* Materials */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                        <Label className="text-[9px] font-mono tracking-widest text-muted-foreground">OTROS MATERIALES</Label>
                        <Button variant="link" className="h-auto p-0 text-[9px] font-mono tracking-widest text-primary"><Plus className="h-3 w-3 mr-1"/> SUBIR</Button>
                    </div>
                    {selected.materials && selected.materials.length > 0 ? (
                        <div className="space-y-2">
                            {selected.materials.map((mat, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 border border-border hover:bg-foreground/5 transition-colors cursor-pointer group">
                                    <div className="flex items-center gap-3">
                                        <FolderArchive className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                        <div>
                                            <p className="text-[12px] font-mono text-foreground leading-none">{mat.title}</p>
                                            <p className="text-[9px] font-mono text-muted-foreground mt-1">{mat.size}</p>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 rounded-none">
                                        <ChevronRight className="h-3 w-3" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="p-3 border border-border border-dashed text-center">
                            <span className="text-[10px] font-mono tracking-widest text-muted-foreground">SIN MATERIALES EN ARCHIVO</span>
                        </div>
                    )}
                  </div>
                </div>

                {/* Hours Stats */}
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
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
