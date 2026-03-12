import { motion, AnimatePresence } from "framer-motion";
import { 
  FileText, 
  Folder, 
  Search, 
  Eye, 
  Download, 
  ShieldCheck, 
  Clock, 
  FileSignature, 
  ChevronRight,
  Plus,
  Wrench,
  Users,
  Banknote,
  Stamp,
  ArrowLeft,
  CheckCircle2
} from "lucide-react";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Import Shared Data
import { mockMembers } from "./Miembros";

interface Document {
  id: string;
  name: string;
  category: 'legal' | 'finanzas' | 'technical' | 'miembros';
  type: string;
  updatedAt: string;
  status: 'signed' | 'pending' | 'draft';
  size: string;
  versions?: { version: string; date: string; action: string }[];
  content?: {
    member?: string;
    amount?: string;
    terms?: string;
    date?: string;
  };
}

const initialDocs: Document[] = [
  { 
    id: "1", name: "NDA_RESIDENTE_2024.pdf", category: "legal", type: "Contrato", updatedAt: "2024-03-10", status: "signed", size: "1.2 MB",
    versions: [
      { version: "v1.0", date: "2024-03-01", action: "Creado por Legal" },
      { version: "v1.1", date: "2024-03-05", action: "Revisado por Admin" },
      { version: "v1.2", date: "2024-03-10", action: "Firmado Digitalmente" },
    ]
  },
  { id: "2", name: "FACTURA_PROD_B455.pdf", category: "finanzas", type: "Factura", updatedAt: "2024-03-09", status: "signed", size: "450 KB" },
  { id: "3", name: "MANUAL_CONSOLA_SSL.pdf", category: "technical", type: "Guía", updatedAt: "2024-02-15", status: "signed", size: "12.8 MB" },
  { id: "4", name: "TALENT_RELEASE_DUKI.pdf", category: "miembros", type: "Acuerdo", updatedAt: "2024-03-08", status: "pending", size: "890 KB" },
  { id: "5", name: "CONTRATO_RENTA_S1.pdf", category: "legal", type: "Contrato", updatedAt: "2024-03-01", status: "draft", size: "2.1 MB" },
];

const categories = [
  { id: 'all', name: 'TODOS', icon: FileText },
  { id: 'legal', name: 'LEGAL', icon: ShieldCheck },
  { id: 'finanzas', name: 'FINANZAS', icon: Folder },
  { id: 'technical', name: 'TÉCNICO', icon: Wrench },
  { id: 'miembros', name: 'MIEMBROS', icon: Users },
];

const templates = [
  { id: "nda", name: "NDA (Acuerdo de Confidencialidad)", type: "legal", icon: ShieldCheck, defaultType: "Contrato" },
  { id: "talent", name: "Talent Release Form", type: "legal", icon: FileSignature, defaultType: "Acuerdo" },
  { id: "renta", name: "Contrato de Renta de Estudio", type: "legal", icon: Folder, defaultType: "Contrato" },
  { id: "factura", name: "Factura de Producción", type: "finanzas", icon: Banknote, defaultType: "Factura" },
];

const statusStyles = {
  signed: "border-emerald-500/50 text-emerald-500 bg-emerald-500/5",
  pending: "border-amber-500/50 text-amber-500 bg-amber-500/5",
  draft: "border-muted-foreground/50 text-muted-foreground bg-muted-foreground/5",
};

export default function Documentacion() {
  const [docs, setDocs] = useState<Document[]>(initialDocs);
  const [filter, setFilter] = useState('all');
  const [selectedDoc, setSelectedDoc] = useState<Document | null>(null);
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<typeof templates[0] | null>(null);
  const [search, setSearch] = useState("");

  // Editor State
  const [editorData, setEditorData] = useState({
    memberId: "",
    amount: "",
    customTerms: "Este acuerdo vincula a ambas partes bajo las leyes de propiedad intelectual vigentes para 1640 Estudios.",
    date: new Date().toISOString().split('T')[0]
  });

  const filtered = useMemo(() => docs
    .filter(doc => filter === 'all' || doc.category === filter)
    .filter(doc => doc.name.toLowerCase().includes(search.toLowerCase())), [docs, filter, search]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  const handleGenerate = () => {
    const member = mockMembers.find(m => m.id === editorData.memberId);
    const newDoc: Document = {
      id: Math.random().toString(36).substr(2, 9),
      name: `${selectedTemplate?.id.toUpperCase()}_${member?.name.toUpperCase().replace(/\s/g, '_')}_${new Date().getFullYear()}.pdf`,
      category: selectedTemplate?.type as any,
      type: selectedTemplate?.defaultType || "Documento",
      updatedAt: new Date().toISOString().split('T')[0],
      status: 'draft',
      size: '0.4 MB',
      content: {
        member: member?.name,
        amount: editorData.amount,
        terms: editorData.customTerms,
        date: editorData.date
      },
      versions: [{ version: "v1.0", date: new Date().toISOString().split('T')[0], action: "Borrador Generado" }]
    };
    
    setDocs([newDoc, ...docs]);
    setIsGeneratorOpen(false);
    setSelectedTemplate(null);
    import('sonner').then(({ toast }) => {
      toast.success("DOCUMENTO GENERADO", {
        description: `Se ha creado el borrador para ${member?.name}.`,
      });
    });
  };

  const handleSign = (id: string) => {
    let updated: Document | null = null;
    setDocs(prev => prev.map(doc => {
      if (doc.id === id) {
        updated = { 
          ...doc, 
          status: 'signed',
          versions: [...(doc.versions || []), { 
            version: `v1.${(doc.versions?.length || 0)}`, 
            date: new Date().toISOString().split('T')[0], 
            action: "Firmado Digitalmente" 
          }]
        };
        return updated;
      }
      return doc;
    }));
    
    if (updated) setSelectedDoc(updated);

    import('sonner').then(({ toast }) => {
      toast.success("DOCUMENTO FIRMADO", {
        description: "El sello digital ha sido aplicado con éxito.",
      });
    });
  };

  const PaperSimulation = ({ doc, isPreview = false }: { doc: Partial<Document>, isPreview?: boolean }) => {
    const content = doc.content || {};
    return (
      <div className="w-full aspect-[1/1.4] bg-white dark:bg-zinc-900 shadow-2xl border border-border/50 p-12 relative overflow-hidden group">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>
        
        <div className="space-y-8 relative z-10">
          <div className="flex justify-between items-start">
            <div className="text-[14px] font-display font-bold text-foreground/80 tracking-tighter uppercase">1640 STUDIOS // ARCHIVE</div>
            <div className="text-[10px] font-mono text-foreground/40">{content.date || doc.updatedAt}</div>
          </div>

          <div className="h-px bg-foreground/10 w-full" />

          <div className="space-y-4">
             <h2 className="text-2xl font-display font-bold tracking-tight text-foreground uppercase">{doc.type}: {doc.name?.split('.')[0]}</h2>
             <div className="space-y-6 text-[11px] font-mono leading-relaxed text-foreground/60">
                <p>Este documento oficial certifica la relación contractual entre 1640 ESTUDIOS y la parte interesada, reconociendo a: <span className="text-foreground font-bold underline px-1">{content.member || "[SIN ASIGNAR]"}</span></p>
                <div className="p-4 border border-foreground/5 bg-foreground/[0.02]">
                  <p className="uppercase font-bold text-foreground/80 mb-2">Términos y Condiciones:</p>
                  <p className="italic">"{content.terms || "Términos estándar de confidencialidad y propiedad industrial."}"</p>
                </div>
                {content.amount && <p>MONTO ACORDADO: <span className="text-foreground font-bold">${content.amount} MXN</span></p>}
             </div>
          </div>

          {/* Lines for aesthetic */}
          <div className="space-y-2 opacity-20">
            <div className="h-0.5 bg-foreground/30 w-full" />
            <div className="h-0.5 bg-foreground/30 w-3/4" />
          </div>

          <div className="pt-24 flex justify-between">
            <div className="w-32 border-t border-foreground/20 pt-4">
              <div className="text-[8px] font-mono text-foreground/30 uppercase">FIRMA AUTORIZADA 1640</div>
            </div>
            <div className="w-32 border-t border-primary/50 pt-4 relative">
               {doc.status === 'signed' ? (
                 <motion.div 
                   initial={{ scale: 3, opacity: 0, rotate: -30, y: -20 }}
                   animate={{ scale: 1, opacity: 1, rotate: -15, y: 0 }}
                   className="absolute -top-20 left-0 flex flex-col items-center pointer-events-none"
                 >
                    <div className="relative">
                       <Stamp className="h-20 w-20 text-primary/40" strokeWidth={0.5} />
                       {/* Holographic Glint */}
                       <motion.div 
                          animate={{ x: [-20, 100], opacity: [0, 0.5, 0] }}
                          transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12"
                       />
                    </div>
                    <div className="text-[9px] font-mono text-primary font-black tracking-tighter -mt-6 bg-background/80 border border-primary/40 px-3 py-0.5 transform rotate-6 backdrop-blur-md shadow-2xl">
                      VALIDATED ARCHIVE
                    </div>
                 </motion.div>
               ) : (
                 <div className="text-[8px] font-mono text-primary/30 uppercase tracking-widest">PENDIENTE DE FIRMA</div>
               )}
              <div className="text-[8px] font-mono text-foreground/30 uppercase">{content.member || "CLIENTE"}</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="p-4 lg:p-12 space-y-12 max-w-[1600px] mx-auto w-full"
      >
        {/* Header Section */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-border pb-12">
          <div className="space-y-4">
            <h1 className="text-[clamp(3.5rem,8vw,6rem)] font-display font-bold tracking-tighter leading-[0.85] text-foreground italic uppercase">
              Master<br />Vault
            </h1>
            <p className="text-muted-foreground font-mono text-sm tracking-[0.2em] uppercase max-w-xl">
              Repositorio centralizado de inteligencia operativa, legal y financiera.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
            <div className="relative w-full sm:w-80 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12 h-14 bg-foreground/[0.03] border-border rounded-none font-mono text-xs focus-visible:ring-0 focus-visible:border-primary transition-all uppercase" 
                placeholder="BUSCAR DOCUMENTO..." 
              />
            </div>
            <Button 
              onClick={() => setIsGeneratorOpen(true)}
              className="h-14 px-8 rounded-none bg-foreground text-background hover:bg-primary hover:text-primary-foreground font-mono text-[11px] tracking-[0.2em] w-full sm:w-auto shadow-2xl transition-all"
            >
              <Plus className="h-4 w-4 mr-2" />
              GENERAR DOCUMENTO
            </Button>
          </div>
        </header>

        {/* Categories Bar */}
        <div className="flex items-center gap-8 overflow-x-auto pb-4 scrollbar-hide border-b border-border/50">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`flex items-center gap-3 font-mono text-[10px] tracking-[0.2em] transition-all whitespace-nowrap pb-4 border-b-2 ${
                filter === cat.id ? "text-primary border-primary" : "text-muted-foreground/40 border-transparent hover:text-foreground"
              }`}
            >
              <cat.icon className="h-3.5 w-3.5" strokeWidth={1.5} />
              {cat.name}
            </button>
          ))}
        </div>

        {/* Document Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-border border border-border">
          {filtered.map((doc) => (
            <motion.div
              key={doc.id}
              variants={itemVariants}
              onClick={() => setSelectedDoc(doc)}
              className="group bg-background p-8 flex flex-col justify-between aspect-square hover:bg-foreground/[0.02] transition-all cursor-pointer relative overflow-hidden"
            >
              {/* Category Icon Watermark */}
              <div className="absolute -right-8 -bottom-8 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity duration-700">
                <FileText className="h-48 w-48" />
              </div>

              <div className="space-y-6 relative z-10">
                <div className="flex justify-between items-start">
                  <div className={`p-2 border ${statusStyles[doc.status]}`}>
                    <FileSignature className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <Badge variant="outline" className="rounded-none font-mono text-[9px] border-border/50 bg-muted/20">
                    {doc.type}
                  </Badge>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-display font-bold tracking-tight text-foreground group-hover:text-primary transition-colors leading-tight break-all">
                    {doc.name}
                  </h3>
                  <p className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase">
                    ACTUALIZADO: {doc.updatedAt}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between relative z-10 pt-8 border-t border-border/50">
                <span className="text-[10px] font-mono text-muted-foreground/40">{doc.size}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground/20 group-hover:text-primary transition-all" />
              </div>

              <div className="absolute inset-0 border-2 border-primary opacity-0 group-hover:opacity-10 pointer-events-none transition-opacity" />
            </motion.div>
          ))}
          
          <motion.div
            variants={itemVariants}
            onClick={() => setIsGeneratorOpen(true)}
            className="group bg-background p-8 flex flex-col items-center justify-center aspect-square border-2 border-dashed border-border hover:border-primary transition-all cursor-pointer bg-foreground/[0.01]"
          >
            <Plus className="h-12 w-12 text-muted-foreground group-hover:text-primary transition-colors mb-4" strokeWidth={0.5} />
            <span className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase text-center">GENERAR DESDE PLANTILLA</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Contract Generator Sheet */}
      <Sheet open={isGeneratorOpen} onOpenChange={(open) => {
          setIsGeneratorOpen(open);
          if (!open) setSelectedTemplate(null);
      }}>
        <SheetContent className="bg-background border-l border-border p-0 w-full sm:max-w-xl lg:max-w-2xl flex flex-col h-screen overflow-hidden">
          <AnimatePresence mode="wait">
            {!selectedTemplate ? (
              <motion.div 
                key="template-list"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col h-full"
              >
                <div className="p-8 sm:p-12 border-b border-border space-y-4">
                  <SheetTitle className="text-[clamp(2rem,4vw,3.5rem)] font-display font-bold tracking-tighter text-foreground leading-none">
                    ENGINE <br />GENERATOR
                  </SheetTitle>
                  <p className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] uppercase">Elegir una plantilla oficial para iniciar</p>
                </div>

                <div className="flex-1 overflow-y-auto p-8 sm:p-12 space-y-8">
                  <div className="grid grid-cols-1 gap-4">
                    {templates.map((temp) => (
                      <button 
                        key={temp.name}
                        onClick={() => setSelectedTemplate(temp)}
                        className="group flex items-center gap-6 p-6 border border-border hover:border-primary hover:bg-foreground/[0.02] transition-all text-left"
                      >
                        <div className="h-12 w-12 rounded-none border border-border flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors shrink-0">
                          <temp.icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-[14px] font-display font-bold uppercase tracking-wide group-hover:text-primary transition-colors">{temp.name}</p>
                          <p className="text-[9px] font-mono text-muted-foreground uppercase">{temp.type === 'legal' ? 'Acuerdo Vinculante' : 'Documento Financiero'}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 group-hover:text-primary transition-all" />
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="editor"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col h-full bg-background"
              >
                <div className="p-8 border-b border-border flex items-center gap-4">
                  <Button variant="ghost" size="icon" onClick={() => setSelectedTemplate(null)} className="h-10 w-10 text-muted-foreground hover:text-foreground">
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <div>
                    <h3 className="font-display font-bold text-xl tracking-tight uppercase">{selectedTemplate.name}</h3>
                    <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">Configuración de variables en vivo</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
                   {/* Form Sides */}
                   <div className="space-y-8">
                      <div className="space-y-3">
                         <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">PARTE INTERESADA (MIEMBRO)</Label>
                         <Select onValueChange={(v) => setEditorData({...editorData, memberId: v})}>
                            <SelectTrigger className="rounded-none border-border h-12 font-mono text-xs uppercase bg-foreground/[0.02]">
                               <SelectValue placeholder="SELECCIONAR ARTISTA" />
                            </SelectTrigger>
                            <SelectContent className="rounded-none border-border bg-background">
                               {mockMembers.map(m => (
                                 <SelectItem key={m.id} value={m.id} className="font-mono text-xs uppercase">{m.name}</SelectItem>
                               ))}
                            </SelectContent>
                         </Select>
                      </div>

                      <div className="space-y-3">
                         <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">MONTO DE OPERACIÓN (MXN)</Label>
                         <Input 
                            type="number"
                            placeholder="0.00"
                            onChange={(e) => setEditorData({...editorData, amount: e.target.value})}
                            className="rounded-none border-border h-12 font-mono text-xs bg-foreground/[0.02]"
                         />
                      </div>

                      <div className="space-y-3">
                         <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">FECHA DEL ACUERDO</Label>
                         <Input 
                            type="date"
                            value={editorData.date}
                            onChange={(e) => setEditorData({...editorData, date: e.target.value})}
                            className="rounded-none border-border h-12 font-mono text-xs bg-foreground/[0.02]"
                         />
                      </div>

                      <div className="space-y-3">
                         <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">TÉRMINOS ADICIONALES</Label>
                         <Textarea 
                            rows={6}
                            value={editorData.customTerms}
                            onChange={(e) => setEditorData({...editorData, customTerms: e.target.value})}
                            className="rounded-none border-border font-mono text-[10px] uppercase bg-foreground/[0.02] leading-relaxed"
                         />
                      </div>
                   </div>

                   {/* Live Preview Side */}
                   <div className="hidden lg:block space-y-4">
                      <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">VISTA PREVIA DE ALTA FIDELIDAD</Label>
                      <div className="scale-[0.6] origin-top border border-border/20 shadow-2xl">
                         <PaperSimulation doc={{ 
                           name: "PREVIEW_DRAFT.pdf", 
                           type: selectedTemplate.defaultType,
                           updatedAt: editorData.date,
                           content: {
                             member: mockMembers.find(m => m.id === editorData.memberId)?.name,
                             amount: editorData.amount,
                             terms: editorData.customTerms,
                             date: editorData.date
                           }
                         }} />
                      </div>
                   </div>
                </div>

                <div className="p-8 border-t border-border bg-foreground/[0.03]">
                   <Button 
                     onClick={handleGenerate}
                     disabled={!editorData.memberId}
                     className="w-full rounded-none h-16 text-[11px] font-mono tracking-[0.3em] font-bold bg-foreground text-background hover:bg-primary transition-all shadow-xl uppercase"
                   >
                     FINALIZAR Y GENERAR EXPEDIENTE
                   </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </SheetContent>
      </Sheet>

      {/* Document Detail Preview Sheet */}
      <Sheet open={!!selectedDoc} onOpenChange={(open) => !open && setSelectedDoc(null)}>
        <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-[600px] xl:max-w-2xl flex flex-col h-screen overflow-hidden">
          {selectedDoc && (
            <>
              <div className="flex-1 overflow-y-auto">
                {/* Header */}
                <div className="p-12 border-b border-border space-y-8 bg-foreground/[0.01]">
                  <div className="flex justify-between items-start">
                    <div className={`text-[10px] font-mono px-3 py-1 border flex items-center gap-2 ${statusStyles[selectedDoc.status]}`}>
                      {selectedDoc.status === 'signed' && <CheckCircle2 className="h-3 w-3" />}
                      {selectedDoc.status.toUpperCase()}
                    </div>
                    <div className="flex gap-4">
                      <Badge variant="outline" className="rounded-none font-mono text-xs border-border bg-muted/10">{selectedDoc.size}</Badge>
                      <Badge variant="outline" className="rounded-none font-mono text-xs border-border bg-muted/10">{selectedDoc.category.toUpperCase()}</Badge>
                    </div>
                  </div>
                  
                  <SheetTitle className="text-4xl sm:text-5xl font-display font-bold tracking-tighter text-foreground leading-none break-all">
                    {selectedDoc.name}
                  </SheetTitle>

                  <div className="grid grid-cols-2 gap-8 pt-8 border-t border-border/50">
                    <div className="space-y-1">
                      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">PROPÓSITO</p>
                      <p className="text-[12px] font-mono font-bold text-foreground">{selectedDoc.type}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">ÚLTIMA MODIFICACIÓN</p>
                      <p className="text-[12px] font-mono font-bold text-foreground">{selectedDoc.updatedAt}</p>
                    </div>
                  </div>
                </div>

                {/* Document "Paper" Simulation Preview */}
                <div className="p-12 bg-muted/20 min-h-[500px] flex items-center justify-center relative overflow-hidden">
                  <div className="scale-[0.85] origin-center w-full">
                    <PaperSimulation doc={selectedDoc} />
                  </div>
                </div>

                {/* Document Activity Log / Versions */}
                <div className="p-12 space-y-8 bg-background relative z-20">
                  <div className="flex justify-between items-end">
                    <h4 className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] uppercase">AUDIT LOG & VERSIONS</h4>
                    <span className="text-[9px] font-mono text-muted-foreground opacity-50 uppercase">Hash: 0x{selectedDoc.id.toUpperCase()}</span>
                  </div>
                  <div className="space-y-6">
                    {(selectedDoc.versions || []).map((v, idx) => (
                      <div key={idx} className="flex gap-4 items-start relative pl-6 before:absolute before:left-[5px] before:top-2 before:bottom-0 before:w-px before:bg-border last:before:hidden">
                        <div className="h-2.5 w-2.5 rounded-full border border-primary bg-background absolute left-0 top-1.5 z-10" />
                        <div className="flex-1 flex justify-between gap-4">
                          <div>
                            <p className="text-xs font-bold leading-tight uppercase text-foreground">{v.action}</p>
                            <p className="text-[10px] font-mono text-muted-foreground mt-1 uppercase">{v.date} • VERSION {v.version}</p>
                          </div>
                          <Button variant="ghost" size="sm" className="h-8 rounded-none text-[9px] font-mono border border-border/50 uppercase">Restaurar</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="p-8 border-t border-border bg-foreground/[0.03] grid grid-cols-2 gap-4">
                <Button variant="outline" className="rounded-none h-16 text-[11px] font-mono tracking-[0.2em] border-border hover:bg-muted font-bold uppercase transition-all">
                  <Download className="h-4 w-4 mr-2" />
                  DESCARGAR ARCHIVO
                </Button>
                {selectedDoc.status === 'signed' ? (
                  <Button disabled className="rounded-none h-16 text-[11px] font-mono tracking-[0.2em] bg-emerald-500/10 text-emerald-500 border border-emerald-500/50 font-bold shadow-xl uppercase">
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    DOCUMENTO FIRMADO
                  </Button>
                ) : (
                  <Button 
                    onClick={() => handleSign(selectedDoc.id)}
                    className="rounded-none h-16 text-[11px] font-mono tracking-[0.2em] bg-foreground text-background hover:bg-primary hover:text-primary-foreground font-bold shadow-xl uppercase transition-all"
                  >
                    <FileSignature className="h-4 w-4 mr-2" />
                    FIRMAR AHORA
                  </Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
