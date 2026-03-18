import { useState } from "react"
import { motion } from "framer-motion"
import {
  Banknote, Receipt, ArrowUpRight, Plus, Download,
  ChevronRight, Check, Zap, TrendingUp,
} from "lucide-react"
import { Button }   from "@/components/ui/button"
import { EtherealShadow } from "@/components/ui/etheral-shadow"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Label }    from "@/components/ui/label"
import { Input }    from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import {
  getCharges, updateCharge, markAsPaid, getMRR,
  getAdditionalRevenueMTD, getPendingTotal, getPendingCount,
  generateChargeId, generateMockStripeLink, INDUSTRY_PRESETS,
  nowStr, createCharge,
  type Charge, type ChargeStatus, type PaymentMethod, type PaymentData,
} from "@/lib/finanzasStore"
import { mockMembers } from "@/pages/Miembros"

// ── PaymentRecordSection ──────────────────────────────────────────────────────

interface PaymentRecordSectionProps {
  charge: Charge
  onSave: (data: PaymentData) => void
}

function PaymentRecordSection({ charge, onSave }: PaymentRecordSectionProps) {
  const [method, setMethod]   = useState<PaymentMethod>(charge.paymentMethod ?? "SPEI")
  const [txId, setTxId]       = useState(charge.stripeTransactionId ?? "")
  const [ref, setRef]         = useState(charge.speiReference ?? "")
  const [clabe, setClabe]     = useState(charge.speiClabe ?? "")
  const [bank, setBank]       = useState(charge.speiBank ?? "")
  const [recBy, setRecBy]     = useState(charge.receivedBy ?? "")
  const [recDate, setRecDate] = useState(charge.receivedDate ?? "")
  const [notes, setNotes]     = useState("")
  const [saved, setSaved]     = useState(charge.status === "PAGADO" && !!charge.paymentMethod)

  const stripeLink = charge.stripeLink ?? generateMockStripeLink(charge.id)

  const handleSave = () => {
    onSave({ method, stripeTransactionId: txId, speiReference: ref, speiClabe: clabe, speiBank: bank, receivedBy: recBy, receivedDate: recDate, notes })
    setSaved(true)
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 border-l-2 border-emerald-500 pl-6 py-2 bg-emerald-500/[0.02]">
      <div className="flex items-center gap-2">
        <Check className="h-4 w-4 text-emerald-500" />
        <span className="text-[10px] font-mono text-emerald-500 tracking-[0.2em] font-bold uppercase">REGISTRAR MÉTODO DE PAGO</span>
      </div>

      {/* Method toggles */}
      <div className="grid grid-cols-3 gap-px bg-border border border-border">
        {(["STRIPE", "SPEI", "EFECTIVO"] as PaymentMethod[]).map((m) => (
          <button
            key={m}
            onClick={() => setMethod(m)}
            className={`py-2 text-[9px] font-mono tracking-widest transition-all ${
              method === m ? "bg-foreground text-background font-bold" : "bg-background text-muted-foreground hover:text-foreground"
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {/* STRIPE fields */}
      {method === "STRIPE" && (
        <div className="space-y-4">
          <div className="p-4 bg-foreground/[0.03] border border-border space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">LINK DE PAGO (MOCK)</p>
            <p className="text-[10px] font-mono text-accent break-all">{stripeLink}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigator.clipboard?.writeText(stripeLink)}
              className="rounded-none text-[9px] font-mono tracking-widest h-8 border-border hover:bg-accent hover:text-accent-foreground"
            >
              COPIAR LINK
            </Button>
          </div>
          <div className="space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">ID TRANSACCIÓN STRIPE</p>
            <Input value={txId} onChange={(e) => setTxId(e.target.value)} placeholder="pi_3Oq..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
          </div>
        </div>
      )}

      {/* SPEI fields */}
      {method === "SPEI" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">REFERENCIA SPEI</p>
            <Input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="TRX-..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">CLABE ORIGEN</p>
              <Input value={clabe} onChange={(e) => setClabe(e.target.value)} placeholder="646180..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
            </div>
            <div className="space-y-2">
              <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">BANCO</p>
              <Input value={bank} onChange={(e) => setBank(e.target.value)} placeholder="STP / BBVA..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
            </div>
          </div>
        </div>
      )}

      {/* EFECTIVO fields */}
      {method === "EFECTIVO" && (
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">RECIBIDO POR</p>
            <Input value={recBy} onChange={(e) => setRecBy(e.target.value)} placeholder="Admin 1640 / Recepción..." className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
          </div>
          <div className="space-y-2">
            <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">FECHA DE RECEPCIÓN</p>
            <Input type="date" value={recDate} onChange={(e) => setRecDate(e.target.value)} className="rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground" />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">NOTAS DEL RECIBO</p>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Comprobante recibido..." className="rounded-none bg-background border-2 border-border focus-visible:border-foreground focus-visible:ring-0 p-4 font-mono text-xs min-h-[80px] resize-none" />
      </div>

      {!saved && (
        <Button onClick={handleSave} className="w-full rounded-none h-12 text-[10px] font-mono tracking-widest bg-emerald-600 text-white hover:bg-emerald-700">
          GUARDAR PAGO
        </Button>
      )}
      {saved && (
        <div className="flex items-center gap-2 py-2">
          <Check className="h-4 w-4 text-emerald-500" />
          <span className="text-[10px] font-mono text-emerald-500 tracking-[0.2em]">PAGO GUARDADO EN LOG</span>
        </div>
      )}
    </motion.div>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function Finanzas() {
  const [charges, setCharges]               = useState<Charge[]>(getCharges())
  const [selectedCharge, setSelectedCharge] = useState<Charge | null>(null)
  const [activeTab, setActiveTab]           = useState<"PENDIENTES" | "MEMBRESÍAS" | "CARGOS ADICIONALES" | "TODOS">("PENDIENTES")
  const [showNuevoCargo, setShowNuevoCargo] = useState(false)

  // Nuevo Cargo form state
  const [ncArtist,   setNcArtist]   = useState("")
  const [ncPreset,   setNcPreset]   = useState("")
  const [ncConcepto, setNcConcepto] = useState("")
  const [ncMonto,    setNcMonto]    = useState("")
  const [ncMetodo,   setNcMetodo]   = useState<PaymentMethod>("SPEI")
  const [ncVence,    setNcVence]    = useState("")
  const [ncNotas,    setNcNotas]    = useState("")

  const refreshCharges = () => setCharges(getCharges())
  const currentYM = new Date().toISOString().substring(0, 7)

  const mrr           = getMRR(currentYM)
  const additionalMTD = getAdditionalRevenueMTD(currentYM)
  const pendingTotal  = getPendingTotal()
  const pendingCount  = getPendingCount()

  const handleUpdateCharge = (id: string, updates: Partial<Charge>) => {
    updateCharge(id, updates)
    refreshCharges()
    if (selectedCharge?.id === id) {
      setSelectedCharge(getCharges().find((c) => c.id === id) ?? null)
    }
    import("sonner").then(({ toast }) => {
      toast.success("CARGO ACTUALIZADO", { description: `${id} guardado en el log.` })
    })
  }

  const handleMarkAsPaid = (data: PaymentData) => {
    if (!selectedCharge) return
    markAsPaid(selectedCharge.id, data)
    refreshCharges()
    setSelectedCharge(getCharges().find((c) => c.id === selectedCharge.id) ?? null)
    import("sonner").then(({ toast }) => {
      toast.success("PAGO REGISTRADO", { description: `${selectedCharge.id} marcado como PAGADO` })
    })
  }

  const handleCreateCharge = () => {
    const conceptFinal = ncPreset === "OTRO (libre)" ? ncConcepto : ncPreset
    const id = generateChargeId("CARGO_ADICIONAL")
    const stripeLink = ncMetodo === "STRIPE" ? generateMockStripeLink(id) : undefined
    const result = createCharge({
      id,
      type: "CARGO_ADICIONAL",
      client: ncArtist,
      concept: conceptFinal,
      amount: parseFloat(ncMonto),
      status: "PENDIENTE",
      date: new Date().toISOString().substring(0, 10),
      dueDate: ncVence || undefined,
      paymentMethod: ncMetodo,
      stripeLink,
      items: [{ description: conceptFinal, quantity: 1, unitPrice: parseFloat(ncMonto), total: parseFloat(ncMonto) }],
      history: [{ date: nowStr(), action: "CARGO ADICIONAL CREADO", user: "Admin" }],
      notes: ncNotas || undefined,
    })
    if (result.ok) {
      refreshCharges()
      setShowNuevoCargo(false)
      setNcArtist(""); setNcPreset(""); setNcConcepto(""); setNcMonto("")
      setNcMetodo("SPEI"); setNcVence(""); setNcNotas("")
      import("sonner").then(({ toast }) => {
        toast.success("CARGO CREADO", { description: `${id} — ${conceptFinal}` })
      })
    } else {
      import("sonner").then(({ toast }) => {
        toast.error("ERROR", { description: result.error })
      })
    }
  }

  const exportCSV = () => {
    const headers = ["ID", "CLIENTE", "TIPO", "CONCEPTO", "MONTO", "ESTADO", "FECHA", "VENCIMIENTO"]
    const rows = charges.map(c => [
      c.id,
      c.client,
      c.type,
      c.concept,
      c.amount.toString(),
      c.status,
      c.date,
      c.dueDate ?? "",
    ])
    const csv = [headers, ...rows]
      .map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "cobros-1640.csv"
    a.click()
    URL.revokeObjectURL(url)
    import("sonner").then(({ toast }) => {
      toast.success("CSV EXPORTADO", { description: `${charges.length} registros descargados`, className: "font-mono text-xs tracking-widest" })
    })
  }

  const filteredCharges = charges.filter((c) => {
    if (activeTab === "PENDIENTES")         return c.status !== "PAGADO"
    if (activeTab === "MEMBRESÍAS")         return c.type === "MEMBRESÍA"
    if (activeTab === "CARGOS ADICIONALES") return c.type === "CARGO_ADICIONAL"
    return true
  })

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } }
  }
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } }
  }

  return (
    <div className="px-4 lg:px-8 py-6 lg:py-10 relative">
      {/* Brutalist Grid Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundSize: "40px 40px", backgroundImage: "linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)" }} />
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] z-[2] mix-blend-multiply"
           style={{ backgroundImage: 'url("https://framerusercontent.com/images/g0QcWrxr87K0ufOxIUFBakwYA8.png")', backgroundSize: "100px 100px" }} />
      <div className="fixed inset-0 pointer-events-none z-[1]">
        <EtherealShadow color="hsla(var(--foreground), 0.18)" animation={{ scale: 80, speed: 40 }} noise={{ opacity: 0.1, scale: 0.5 }} sizing="fill" />
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10 flex-1 flex flex-col">
        {/* Header */}
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-border pb-6 sm:pb-10 relative">
          <div className="absolute top-0 right-0 text-[10px] font-mono tracking-[0.3em] text-muted-foreground/30 hidden sm:block">
            [SYS-FIN // BILLING]
          </div>
          <div className="flex-1">
            <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">FINANZAS</span>
            <h1 className="text-[clamp(2rem,5vw,4rem)] font-display font-bold tracking-tighter text-foreground leading-none mt-2">
              Ingresos
            </h1>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 mt-6 sm:mt-0">
            <Button
              onClick={() => setShowNuevoCargo(true)}
              className="w-full sm:w-auto rounded-none text-[10px] font-mono tracking-[0.2em] px-6 h-10 bg-foreground text-background hover:bg-foreground/90 shadow-md"
            >
              <Plus className="h-3 w-3 mr-2" />
              NUEVO CARGO
            </Button>
            <Button variant="outline" onClick={exportCSV} className="w-full sm:w-auto rounded-none border-border text-[10px] font-mono tracking-[0.2em] h-10 bg-transparent hover:bg-muted/10">
              <Download className="h-3 w-3 mr-2" />
              EXPORTAR CSV
            </Button>
          </div>
        </motion.div>

        {/* Analytics Grid — 4 KPIs */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border-b border-border mb-12">
          {/* MRR */}
          <div className="bg-background p-6 lg:p-8 group relative overflow-hidden">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
                 style={{ background: "radial-gradient(400px circle at right top, hsla(var(--primary), 0.05), transparent 60%)" }} />
            <div className="relative z-10">
              <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] block mb-2">MRR MEMBRESÍAS</span>
              <span className="text-3xl lg:text-4xl font-display font-bold tracking-tighter">${mrr.toLocaleString()}</span>
            </div>
            <TrendingUp className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/20 group-hover:text-primary transition-colors" />
          </div>

          {/* Additional MTD */}
          <div className="bg-background p-6 lg:p-8 group relative overflow-hidden">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
                 style={{ background: "radial-gradient(400px circle at right top, hsla(var(--accent), 0.06), transparent 60%)" }} />
            <div className="relative z-10">
              <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] block mb-2">CARGOS ADICIONALES MTD</span>
              <span className="text-3xl lg:text-4xl font-display font-bold tracking-tighter text-accent">${additionalMTD.toLocaleString()}</span>
            </div>
            <Zap className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/20 group-hover:text-accent transition-colors" />
          </div>

          {/* Cuentas por cobrar */}
          <div className="bg-background p-6 lg:p-8 group relative overflow-hidden">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
                 style={{ background: "radial-gradient(400px circle at right top, hsla(var(--destructive), 0.05), transparent 60%)" }} />
            <div className="relative z-10">
              <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] block mb-2">CUENTAS POR COBRAR</span>
              <div className="flex items-end gap-3">
                <span className="text-3xl lg:text-4xl font-display font-bold tracking-tighter text-accent">${pendingTotal.toLocaleString()}</span>
                <span className="text-[10px] font-mono text-muted-foreground/50 tracking-[0.1em] mb-1.5">{pendingCount} PENDIENTES</span>
              </div>
            </div>
            <Receipt className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/20 group-hover:text-accent transition-colors" />
          </div>

          {/* Top estudio */}
          <div className="bg-background p-6 lg:p-8 group relative overflow-hidden">
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0"
                 style={{ background: "radial-gradient(400px circle at right top, hsla(200, 100%, 50%, 0.05), transparent 60%)" }} />
            <div className="relative z-10 flex h-full flex-col justify-end">
              <span className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] block mb-2">TOP ESTUDIO MTD</span>
              <div className="w-full flex justify-between items-end border-b border-border pb-1">
                <span className="text-xl font-display font-bold">BEIGE</span>
                <span className="text-[11px] font-mono text-muted-foreground/50 tracking-[0.1em]">65%</span>
              </div>
              <div className="w-full bg-border h-1 mt-1 overflow-hidden">
                <div className="h-full bg-foreground" style={{ width: "65%" }} />
              </div>
            </div>
            <Banknote className="absolute top-6 right-6 h-5 w-5 text-muted-foreground/20 transition-colors group-hover:text-foreground" />
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div variants={itemVariants} className="flex gap-6 border-b border-border mb-6 overflow-x-auto">
          {(["PENDIENTES", "MEMBRESÍAS", "CARGOS ADICIONALES", "TODOS"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 text-[10px] font-mono tracking-[0.2em] pb-3 transition-all ${
                activeTab === tab
                  ? "text-foreground border-b-2 border-foreground font-semibold"
                  : "text-muted-foreground border-b-2 border-transparent hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </motion.div>

        {/* Charge List */}
        <motion.div variants={itemVariants} className="flex-1 overflow-auto">
          <div className="min-w-[800px]">
            {filteredCharges.map((charge) => (
              <div
                key={charge.id}
                onClick={() => setSelectedCharge(charge)}
                className="group flex items-center justify-between py-4 border-b border-border/40 hover:border-foreground/30 transition-colors relative bg-background px-4 cursor-pointer"
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-0"
                     style={{ background: "linear-gradient(90deg, hsla(var(--primary), 0.03), transparent)" }} />

                {/* Client + ID */}
                <div className="flex items-center gap-4 relative z-10 w-1/3">
                  <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    charge.status === "VENCIDO"  ? "bg-destructive dot-pulse-fast" :
                    charge.status === "PAGADO"   ? "bg-emerald-500" : "bg-accent dot-pulse"
                  }`} />
                  <div>
                    <p className="text-[14px] font-display font-bold tracking-tight text-foreground">{charge.client}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <p className="text-[10px] font-mono text-muted-foreground/50 tracking-wider font-semibold">{charge.id}</p>
                      <span className={`text-[8px] font-mono px-1 py-0.5 border tracking-wider ${
                        charge.type === "MEMBRESÍA"
                          ? "border-primary/20 text-primary bg-primary/5"
                          : "border-accent/20 text-accent bg-accent/5"
                      }`}>
                        {charge.type === "MEMBRESÍA" ? "MEMBRESÍA" : "CARGO"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Concept */}
                <div className="flex-1 text-[11px] font-mono text-muted-foreground tracking-widest relative z-10 truncate pr-4">
                  {charge.concept}
                </div>

                {/* Date */}
                <div className="w-32 text-[11px] font-mono text-muted-foreground tracking-widest relative z-10">
                  {new Date(charge.date).toLocaleDateString("es-MX", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}
                </div>

                {/* Amount */}
                <div className="w-32 text-right text-[16px] font-mono text-foreground tracking-widest relative z-10 font-bold">
                  ${charge.amount.toLocaleString()}
                </div>

                {/* Status badge */}
                <div className="w-24 text-right ml-4 relative z-10 flex justify-end">
                  <span className={`text-[9px] font-mono px-2 py-1 tracking-wider ${
                    charge.status === "VENCIDO" ? "bg-destructive/10 text-destructive border border-destructive/20" :
                    charge.status === "PAGADO"  ? "text-emerald-500" : "bg-accent/10 text-accent border border-accent/20"
                  }`}>
                    {charge.status}
                  </span>
                </div>

                {/* Arrow */}
                <div className="w-10 ml-4 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight className="h-4 w-4 text-foreground/50" />
                </div>
              </div>
            ))}

            {filteredCharges.length === 0 && (
              <div className="py-16 text-center">
                <p className="text-[11px] font-mono text-muted-foreground tracking-widest">SIN CARGOS EN ESTA VISTA</p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* ─── Sheet: Charge Detail ─────────────────────────────────────────── */}
      <Sheet open={!!selectedCharge} onOpenChange={(open) => !open && setSelectedCharge(null)}>
        <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-[480px] xl:max-w-xl flex flex-col h-screen overflow-hidden">
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            {/* Receipt Header */}
            <div className="p-8 sm:p-12 border-b border-border bg-foreground/[0.02] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Receipt className="h-32 w-32 rotate-12" />
              </div>
              <div className="flex justify-between items-start mb-10 relative z-10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span className="text-[10px] font-mono text-primary tracking-[0.3em] uppercase">
                      {selectedCharge?.type === "MEMBRESÍA" ? "MEMBRESÍA" : "CARGO ADICIONAL"}
                    </span>
                  </div>
                  <h2 className="text-3xl font-display font-bold tracking-tighter">{selectedCharge?.id}</h2>
                  <p className="text-[11px] font-mono text-muted-foreground mt-1">{selectedCharge?.concept}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-mono text-muted-foreground uppercase">
                    {selectedCharge && new Date(selectedCharge.date).toLocaleDateString("es-MX", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}
                  </p>
                  <span className={`text-[9px] font-mono px-2 py-0.5 mt-2 inline-block border ${
                    selectedCharge?.status === "PAGADO"  ? "text-emerald-500 border-emerald-500/30 bg-emerald-500/5" :
                    selectedCharge?.status === "VENCIDO" ? "text-destructive border-destructive/30 bg-destructive/5" :
                    "text-accent border-accent/30 bg-accent/5"
                  }`}>
                    {selectedCharge?.status}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-8 relative z-10">
                <div>
                  <Label className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">EMISOR</Label>
                  <p className="text-[11px] font-display font-bold mt-1">1640 ESTUDIO</p>
                  <p className="text-[9px] font-mono text-muted-foreground leading-tight mt-1 opacity-70">CDMX, MÉXICO</p>
                </div>
                <div className="text-right">
                  <Label className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest text-right block">RECEPTOR</Label>
                  <p className="text-[11px] font-display font-bold mt-1 uppercase">{selectedCharge?.client}</p>
                  <p className="text-[9px] font-mono text-muted-foreground leading-tight mt-1 opacity-70">{selectedCharge?.fiscalData?.emailFacturacion}</p>
                </div>
              </div>
            </div>

            <div className="p-8 sm:p-12 space-y-12">
              {/* Items */}
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b border-foreground/10 pb-2">
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">CONCEPTO / DESGLOSE</span>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">TOTAL</span>
                </div>
                <div className="space-y-4">
                  {selectedCharge?.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-start group">
                      <div className="max-w-[70%]">
                        <p className="text-[12px] font-display font-bold text-foreground leading-none">{item.description}</p>
                        <p className="text-[9px] font-mono text-muted-foreground mt-1 tabular-nums opacity-60 italic">
                          QTY: {item.quantity} × ${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <span className="text-[13px] font-mono font-bold tabular-nums text-foreground">
                        ${item.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-6 border-t-2 border-foreground space-y-2">
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-[11px] font-mono text-primary uppercase tracking-[0.2em] font-bold">TOTAL MXN</span>
                    <span className="text-4xl font-display font-bold tracking-tight text-primary tabular-nums">
                      ${selectedCharge?.amount.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Fiscal Data */}
              {selectedCharge?.fiscalData && (
                <div className="space-y-6 bg-foreground/[0.03] p-8 border border-border relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-5">
                    <Receipt className="h-12 w-12" />
                  </div>
                  <Label className="text-[10px] font-mono text-foreground tracking-[0.2em] uppercase font-bold border-b border-foreground/10 pb-2 block underline underline-offset-4 decoration-primary">
                    DATOS FISCALES (MÉXICO)
                  </Label>
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-1">
                      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">RFC / TAX ID</p>
                      <p className="text-[11px] font-mono font-bold text-foreground">{selectedCharge.fiscalData.rfc}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">RAZÓN SOCIAL</p>
                      <p className="text-[11px] font-display font-bold text-foreground uppercase tracking-wide leading-tight">{selectedCharge.fiscalData.razonSocial}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">USO DE CFDI</p>
                      <p className="text-[11px] font-mono font-bold text-foreground">{selectedCharge.fiscalData.usoCfdi}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Payment management */}
              <div className="space-y-6">
                <Label className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] uppercase">GESTIÓN DE PAGO</Label>
                <Select
                  value={selectedCharge?.status}
                  onValueChange={(val: ChargeStatus) =>
                    selectedCharge && handleUpdateCharge(selectedCharge.id, { status: val })
                  }
                >
                  <SelectTrigger className="w-full h-14 rounded-none bg-background border-2 border-border font-mono text-xs tracking-widest hover:border-foreground transition-colors">
                    <SelectValue placeholder="CAMBIAR ESTADO" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none font-mono text-xs tracking-wider border-2 border-foreground">
                    <SelectItem value="PENDIENTE">MARCAR COMO PENDIENTE</SelectItem>
                    <SelectItem value="PAGADO" className="text-emerald-500 font-bold">MARCAR COMO PAGADO</SelectItem>
                    <SelectItem value="VENCIDO" className="text-destructive font-bold">MARCAR COMO VENCIDO</SelectItem>
                  </SelectContent>
                </Select>

                {selectedCharge?.status === "PAGADO" && (
                  <PaymentRecordSection
                    charge={selectedCharge}
                    onSave={handleMarkAsPaid}
                  />
                )}
              </div>

              {/* Audit Log */}
              <div className="space-y-6">
                <Label className="text-[10px] font-mono text-muted-foreground tracking-[0.2em] uppercase">LOG DE ACTIVIDAD (AUDITORÍA)</Label>
                <div className="border-l border-border space-y-6 ml-2">
                  {selectedCharge?.history.map((entry, idx) => (
                    <div key={idx} className="relative pl-6">
                      <div className="absolute left-[-4.5px] top-1.5 w-2 h-2 rounded-full bg-border border border-background" />
                      <div className="flex justify-between items-start">
                        <p className="text-[11px] font-display font-bold leading-none uppercase tracking-wide">{entry.action}</p>
                        <span className="text-[9px] font-mono text-muted-foreground tabular-nums opacity-60">{entry.date.split(" ")[1]}</span>
                      </div>
                      <p className="text-[9px] font-mono text-muted-foreground mt-2 uppercase tracking-tighter">
                        FECHA: {entry.date.split(" ")[0]} — OPERADOR: {entry.user}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Admin Notes */}
              <div className="space-y-4 pt-4 pb-12">
                <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">ADMINISTRACIÓN: NOTAS PRIVADAS</Label>
                <Textarea
                  placeholder="Detalles del pago, comprobantes, seguimiento telefónico..."
                  value={selectedCharge?.notes || ""}
                  onChange={(e) => selectedCharge && handleUpdateCharge(selectedCharge.id, { notes: e.target.value })}
                  className="rounded-none bg-background border-2 border-border focus-visible:border-foreground focus-visible:ring-0 p-5 font-mono text-xs min-h-[120px] resize-none leading-relaxed transition-all"
                />
              </div>
            </div>
          </div>

          {/* Sheet Footer */}
          <div className="p-8 border-t border-border bg-foreground/[0.04] flex flex-col gap-4 relative z-20">
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-none h-14 text-[10px] font-mono tracking-[0.2em] border-2 border-border bg-background hover:bg-foreground hover:text-background transition-all">
                <Download className="h-4 w-4 mr-2" /> DESCARGAR PDF
              </Button>
            </div>
            <Button
              onClick={() => setSelectedCharge(null)}
              className="w-full rounded-none h-16 text-[11px] font-mono tracking-[0.3em] bg-foreground text-background hover:bg-primary hover:text-primary-foreground transition-all font-bold"
            >
              CERRAR EXPEDIENTE
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* ─── Sheet: Nuevo Cargo ───────────────────────────────────────────── */}
      <Sheet open={showNuevoCargo} onOpenChange={setShowNuevoCargo}>
        <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-[440px] flex flex-col h-screen overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            <div className="p-8 border-b border-border bg-foreground/[0.02]">
              <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">FINANZAS // ADMIN</span>
              <h2 className="text-2xl font-display font-bold tracking-tighter mt-2">Nuevo Cargo</h2>
              <p className="text-[11px] font-mono text-muted-foreground mt-1">Cargo adicional a membresía existente</p>
            </div>

            <div className="p-8 space-y-8">
              {/* Artista */}
              <div className="space-y-3">
                <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">ARTISTA</Label>
                <Select value={ncArtist} onValueChange={setNcArtist}>
                  <SelectTrigger className="w-full h-12 rounded-none bg-background border-2 border-border font-mono text-xs tracking-widest hover:border-foreground transition-colors">
                    <SelectValue placeholder="SELECCIONAR ARTISTA" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none font-mono text-xs tracking-wider border-2 border-foreground">
                    {mockMembers.map((m) => (
                      <SelectItem key={m.id} value={m.name}>{m.name.toUpperCase()}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Concepto */}
              <div className="space-y-3">
                <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">CONCEPTO</Label>
                <Select value={ncPreset} onValueChange={setNcPreset}>
                  <SelectTrigger className="w-full h-12 rounded-none bg-background border-2 border-border font-mono text-xs tracking-widest hover:border-foreground transition-colors">
                    <SelectValue placeholder="SELECCIONAR CONCEPTO" />
                  </SelectTrigger>
                  <SelectContent className="rounded-none font-mono text-xs tracking-wider border-2 border-foreground max-h-64">
                    {INDUSTRY_PRESETS.map((p) => (
                      <SelectItem key={p} value={p}>{p.toUpperCase()}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {ncPreset === "OTRO (libre)" && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                    <Input
                      placeholder="DESCRIBE EL CONCEPTO..."
                      value={ncConcepto}
                      onChange={(e) => setNcConcepto(e.target.value)}
                      className="rounded-none h-12 border-2 border-accent font-mono text-xs tracking-widest bg-background focus-visible:ring-0 focus-visible:border-foreground"
                    />
                  </motion.div>
                )}
              </div>

              {/* Monto */}
              <div className="space-y-3">
                <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">MONTO (MXN)</Label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[13px] font-mono text-muted-foreground">$</span>
                  <Input
                    type="number"
                    min="1"
                    placeholder="0.00"
                    value={ncMonto}
                    onChange={(e) => setNcMonto(e.target.value)}
                    className="rounded-none h-12 border-2 border-border font-mono text-sm tracking-widest bg-background pl-8 focus-visible:ring-0 focus-visible:border-foreground"
                  />
                </div>
              </div>

              {/* Método */}
              <div className="space-y-3">
                <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">MÉTODO DE COBRO</Label>
                <div className="grid grid-cols-3 gap-px bg-border border border-border">
                  {(["STRIPE", "SPEI", "EFECTIVO"] as PaymentMethod[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setNcMetodo(m)}
                      className={`py-3 text-[10px] font-mono tracking-widest transition-all ${
                        ncMetodo === m
                          ? "bg-foreground text-background font-bold"
                          : "bg-background text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                {ncMetodo === "STRIPE"   && <p className="text-[9px] font-mono text-muted-foreground/60">Se generará un link de pago al crear el cargo</p>}
                {ncMetodo === "SPEI"     && <p className="text-[9px] font-mono text-muted-foreground/60">El artista recibirá instrucciones de transferencia</p>}
                {ncMetodo === "EFECTIVO" && <p className="text-[9px] font-mono text-muted-foreground/60">Se coordinará el pago en físico con el staff</p>}
              </div>

              {/* Vencimiento */}
              <div className="space-y-3">
                <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">FECHA DE VENCIMIENTO</Label>
                <Input
                  type="date"
                  value={ncVence}
                  onChange={(e) => setNcVence(e.target.value)}
                  className="rounded-none h-12 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground"
                />
              </div>

              {/* Notas */}
              <div className="space-y-3">
                <Label className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase">NOTAS INTERNAS</Label>
                <Textarea
                  placeholder="Detalle del servicio, sesión, acuerdo..."
                  value={ncNotas}
                  onChange={(e) => setNcNotas(e.target.value)}
                  className="rounded-none bg-background border-2 border-border focus-visible:border-foreground focus-visible:ring-0 p-4 font-mono text-xs min-h-[100px] resize-none"
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-8 border-t border-border bg-foreground/[0.04] flex flex-col gap-3">
            <Button
              onClick={handleCreateCharge}
              disabled={!ncArtist || !ncPreset || !ncMonto}
              className="w-full rounded-none h-14 text-[11px] font-mono tracking-[0.3em] bg-foreground text-background hover:bg-accent hover:text-accent-foreground transition-all font-bold disabled:opacity-30"
            >
              <Plus className="h-4 w-4 mr-2" />
              CREAR CARGO
            </Button>
            <Button
              variant="ghost"
              onClick={() => setShowNuevoCargo(false)}
              className="w-full rounded-none h-10 text-[10px] font-mono tracking-widest text-muted-foreground hover:text-foreground"
            >
              CANCELAR
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
