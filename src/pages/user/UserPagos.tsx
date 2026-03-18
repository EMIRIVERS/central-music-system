// src/pages/user/UserPagos.tsx
import { useState } from "react"
import { motion } from "framer-motion"
import {
  CheckCircle2, Clock, AlertCircle, TrendingUp,
  Banknote, ChevronRight, ExternalLink, MessageCircle,
} from "lucide-react"
import { Button }   from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Label }    from "@/components/ui/label"
import {
  getChargesByClient,
  type Charge,
} from "@/lib/finanzasStore"
import { useCurrentUser } from "@/hooks/useCurrentUser"

const SUPPORT_WHATSAPP  = "https://wa.me/525512345678"

export default function UserPagos() {
  const { displayName: CURRENT_ARTIST } = useCurrentUser()
  const charges = getChargesByClient(CURRENT_ARTIST)
  const [selectedCharge, setSelectedCharge] = useState<Charge | null>(null)

  const pendingCharges = charges.filter((c) => c.status !== "PAGADO")
  const pendingTotal   = pendingCharges.reduce((acc, c) => acc + c.amount, 0)

  // Upcoming membership charge — chronologically nearest PENDIENTE
  const nextMembership = [...charges]
    .filter((c) => c.type === "MEMBRESÍA" && c.status === "PENDIENTE")
    .sort((a, b) => a.date.localeCompare(b.date))[0] ?? null

  // Sorted by date desc
  const sorted = [...charges].sort((a, b) => b.date.localeCompare(a.date))

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
  }
  const itemVariants = {
    hidden:   { opacity: 0, y: 8 },
    visible:  { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <motion.div
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="px-4 lg:px-8 py-6 lg:py-10 space-y-12 max-w-[900px] w-full"
      >
        {/* Header */}
        <motion.header variants={itemVariants} className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 border-b border-border pb-10">
          <div>
            <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">PORTAL ARTISTA // PAGOS</span>
            <h1 className="text-[clamp(2.5rem,5vw,4rem)] font-display font-bold tracking-tighter leading-none mt-2 text-foreground">
              Mis Cobros
            </h1>
          </div>

          {/* Status pill */}
          <div className="flex flex-col items-start lg:items-end gap-2">
            {pendingTotal === 0 ? (
              <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/30">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span className="text-[11px] font-mono text-emerald-500 tracking-[0.2em] font-bold">AL CORRIENTE</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent/30">
                <AlertCircle className="h-4 w-4 text-accent" />
                <span className="text-[11px] font-mono text-accent tracking-[0.2em] font-bold">
                  SALDO PENDIENTE: ${pendingTotal.toLocaleString()} MXN
                </span>
              </div>
            )}
            {nextMembership && (
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest">
                PRÓXIMO COBRO:{" "}
                <span className="text-foreground font-bold">
                  {nextMembership.dueDate
                    ? new Date(nextMembership.dueDate).toLocaleDateString("es-MX", { month: "short", day: "numeric" }).toUpperCase()
                    : "—"}{" "}
                  — ${nextMembership.amount.toLocaleString()} MXN
                </span>
              </p>
            )}
          </div>
        </motion.header>

        {/* Plan Activo */}
        <motion.div variants={itemVariants} className="p-6 lg:p-8 border border-border bg-foreground/[0.01] flex flex-col md:flex-row justify-between gap-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
            <TrendingUp className="h-48 w-48" />
          </div>
          <div className="space-y-4 relative z-10">
            <div>
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">PLAN ACTUAL</p>
              <h3 className="text-3xl font-display font-bold uppercase tracking-tight mt-1">RESIDENTE VIP 001</h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-mono px-2 py-0.5 border border-emerald-500/30 text-emerald-500 bg-emerald-500/5">SUSCRIPCIÓN ACTIVA</span>
              <span className="text-[10px] font-mono text-muted-foreground">$12,500 MXN / MES</span>
            </div>
            {nextMembership?.dueDate && (
              <p className="text-[10px] font-mono text-muted-foreground tracking-widest">
                PRÓXIMO COBRO:{" "}
                <span className="text-foreground font-bold">
                  {new Date(nextMembership.dueDate).toLocaleDateString("es-MX", {
                    day: "numeric", month: "long", year: "numeric",
                  }).toUpperCase()}
                </span>
              </p>
            )}
          </div>
          <div className="space-y-4 relative z-10 min-w-[260px]">
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-mono text-muted-foreground uppercase">
                <span>CICLO DE PAGO</span>
                <span className="text-foreground">85% COMPLETADO</span>
              </div>
              <Progress value={85} className="h-1 bg-border rounded-none [&>div]:bg-foreground" />
            </div>
            <Button variant="outline" className="w-full rounded-none h-11 font-mono text-[10px] tracking-[0.2em] uppercase border-border hover:bg-foreground hover:text-background transition-all">
              ADMINISTRAR MÉTODO
            </Button>
          </div>
        </motion.div>

        {/* Charge List */}
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h2 className="text-[11px] font-mono font-bold tracking-[0.3em] uppercase text-foreground">
              HISTORIAL DE CARGOS
            </h2>
            <span className="text-[10px] font-mono text-muted-foreground">{sorted.length} REGISTROS</span>
          </div>

          <div className="space-y-px bg-border border border-border overflow-hidden">
            {sorted.map((charge, i) => (
              <motion.div
                key={charge.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setSelectedCharge(charge)}
                className="bg-background p-5 lg:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group hover:bg-foreground/[0.02] transition-all cursor-pointer"
              >
                {/* Left */}
                <div className="flex items-center gap-5">
                  <div className={`h-10 w-10 border flex items-center justify-center transition-colors shrink-0 ${
                    charge.status === "PAGADO"   ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-500" :
                    charge.status === "VENCIDO"  ? "border-destructive/20 bg-destructive/5 text-destructive" :
                                                   "border-accent/20 bg-accent/5 text-accent"
                  }`}>
                    <Banknote className="h-4 w-4" strokeWidth={1.5} />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[8px] font-mono px-1.5 py-0.5 border tracking-wider ${
                        charge.type === "MEMBRESÍA"
                          ? "border-primary/20 text-primary bg-primary/5"
                          : "border-accent/20 text-accent bg-accent/5"
                      }`}>
                        {charge.type === "MEMBRESÍA" ? "MEMBRESÍA" : "CARGO ADICIONAL"}
                      </span>
                      <p className="text-[13px] font-display font-bold leading-none">{charge.concept}</p>
                    </div>
                    <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                      {charge.id} — {new Date(charge.date).toLocaleDateString("es-MX", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}
                    </p>
                  </div>
                </div>

                {/* Right */}
                <div className="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right space-y-1">
                    <p className="text-base lg:text-lg font-display font-bold tracking-tight">${charge.amount.toLocaleString()}</p>
                    <div className="flex items-center justify-end gap-1.5">
                      <span className={`text-[9px] font-mono uppercase tracking-widest ${
                        charge.status === "PAGADO"  ? "text-emerald-500" :
                        charge.status === "VENCIDO" ? "text-destructive"  : "text-accent"
                      }`}>
                        {charge.status}
                      </span>
                      {charge.status === "PAGADO"    && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                      {charge.status === "PENDIENTE" && <Clock className="h-3 w-3 text-accent" />}
                      {charge.status === "VENCIDO"   && <AlertCircle className="h-3 w-3 text-destructive" />}
                    </div>
                  </div>

                  {/* CTA inline */}
                  {charge.status !== "PAGADO" && (
                    <div onClick={(e) => e.stopPropagation()}>
                      {charge.status === "PENDIENTE" && charge.paymentMethod === "STRIPE" && charge.stripeLink ? (
                        <a
                          href={charge.stripeLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-[9px] font-mono tracking-widest px-3 py-2 border border-accent/30 text-accent hover:bg-accent hover:text-accent-foreground transition-all"
                        >
                          PAGAR AHORA <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer"
                          className="text-[9px] font-mono tracking-widest text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1">
                          <MessageCircle className="h-3 w-3" /> COORDINAR CON STAFF
                        </a>
                      )}
                    </div>
                  )}

                  <ChevronRight className="h-4 w-4 text-foreground/20 group-hover:text-foreground transition-colors shrink-0" />
                </div>
              </motion.div>
            ))}

            {sorted.length === 0 && (
              <div className="bg-background p-12 text-center">
                <p className="text-[11px] font-mono text-muted-foreground tracking-widest">SIN CARGOS REGISTRADOS</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Fiscal Footer */}
        <motion.div variants={itemVariants} className="p-6 lg:p-8 border-2 border-dashed border-border flex flex-col sm:flex-row items-center justify-between gap-6 bg-foreground/[0.01]">
          <div className="flex items-center gap-4">
            <AlertCircle className="h-5 w-5 text-muted-foreground shrink-0" />
            <div>
              <p className="text-[11px] font-bold uppercase font-mono">¿REQUIERES FACTURA FISCAL?</p>
              <p className="text-[10px] font-mono text-muted-foreground mt-0.5">Tus datos del SAT no están configurados.</p>
            </div>
          </div>
          <Button className="rounded-none h-11 px-8 font-mono text-[10px] tracking-[0.2em] uppercase bg-foreground text-background hover:bg-foreground/90 shrink-0">
            CONFIGURAR CFDI
          </Button>
        </motion.div>
      </motion.div>

      {/* Charge detail sheet (read-only) */}
      <Sheet open={!!selectedCharge} onOpenChange={(o) => !o && setSelectedCharge(null)}>
        <SheetContent className="bg-background border-l border-border rounded-none p-0 w-full sm:max-w-[420px] flex flex-col h-screen overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            {/* Header */}
            <div className="p-8 border-b border-border bg-foreground/[0.02] relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Banknote className="h-24 w-24 rotate-12" />
              </div>
              <div className="flex justify-between items-start relative z-10">
                <div>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 border tracking-wider inline-block mb-3 ${
                    selectedCharge?.type === "MEMBRESÍA"
                      ? "border-primary/20 text-primary"
                      : "border-accent/20 text-accent"
                  }`}>
                    {selectedCharge?.type === "MEMBRESÍA" ? "MEMBRESÍA" : "CARGO ADICIONAL"}
                  </span>
                  <h2 className="text-2xl font-display font-bold tracking-tighter">{selectedCharge?.id}</h2>
                  <p className="text-[11px] font-mono text-muted-foreground mt-1">{selectedCharge?.concept}</p>
                  <p className="text-[10px] font-mono text-muted-foreground/60 mt-1 uppercase tracking-widest">
                    {selectedCharge?.date
                      ? new Date(selectedCharge.date).toLocaleDateString("es-MX", {
                          day: "numeric", month: "long", year: "numeric",
                        }).toUpperCase()
                      : ""}
                  </p>
                </div>
                <span className={`text-[9px] font-mono px-2 py-0.5 border ${
                  selectedCharge?.status === "PAGADO"   ? "text-emerald-500 border-emerald-500/30 bg-emerald-500/5" :
                  selectedCharge?.status === "VENCIDO"  ? "text-destructive border-destructive/30 bg-destructive/5" :
                                                          "text-accent border-accent/30 bg-accent/5"
                }`}>
                  {selectedCharge?.status}
                </span>
              </div>
            </div>

            <div className="p-8 space-y-10">
              {/* Items desglose */}
              <div className="space-y-4">
                <Label className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">DESGLOSE</Label>
                <div className="space-y-3">
                  {selectedCharge?.items.map((item, i) => (
                    <div key={i} className="flex justify-between items-start">
                      <div>
                        <p className="text-[12px] font-display font-bold">{item.description}</p>
                        <p className="text-[9px] font-mono text-muted-foreground/60 mt-0.5">
                          QTY {item.quantity} × ${item.unitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                      <span className="text-[12px] font-mono font-bold tabular-nums">
                        ${item.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t-2 border-foreground flex justify-between items-center">
                  <span className="text-[11px] font-mono text-primary uppercase tracking-widest font-bold">TOTAL MXN</span>
                  <span className="text-3xl font-display font-bold tracking-tight text-primary tabular-nums">
                    ${selectedCharge?.amount.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Payment info */}
              {selectedCharge?.paymentMethod && (
                <div className="space-y-4">
                  <Label className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">PAGO</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">MÉTODO</p>
                      <p className="text-[11px] font-mono font-bold uppercase">{selectedCharge.paymentMethod}</p>
                    </div>
                    {selectedCharge.stripeTransactionId && (
                      <div>
                        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">TX ID</p>
                        <p className="text-[10px] font-mono opacity-60 tabular-nums">{selectedCharge.stripeTransactionId}</p>
                      </div>
                    )}
                    {selectedCharge.speiReference && (
                      <div>
                        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">REF SPEI</p>
                        <p className="text-[10px] font-mono font-bold">{selectedCharge.speiReference}</p>
                      </div>
                    )}
                    {selectedCharge.receivedBy && (
                      <div>
                        <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">RECIBIDO POR</p>
                        <p className="text-[10px] font-mono font-bold">{selectedCharge.receivedBy}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* CTA for pending */}
              {selectedCharge?.status !== "PAGADO" && (
                <div className="space-y-3">
                  <Label className="text-[10px] font-mono text-muted-foreground tracking-widest uppercase">CÓMO PAGAR</Label>
                  {selectedCharge?.paymentMethod === "STRIPE" && selectedCharge.stripeLink ? (
                    <a
                      href={selectedCharge.stripeLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full h-12 bg-accent text-accent-foreground font-mono text-[10px] tracking-widest hover:bg-accent/90 transition-all"
                    >
                      PAGAR AHORA VÍA STRIPE <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <a href={SUPPORT_WHATSAPP} target="_blank" rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 w-full h-12 border border-border text-foreground font-mono text-[10px] tracking-widest hover:bg-foreground hover:text-background transition-all">
                      <MessageCircle className="h-4 w-4" /> COORDINAR CON STAFF (WHATSAPP)
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-border bg-foreground/[0.04]">
            <Button
              onClick={() => setSelectedCharge(null)}
              className="w-full rounded-none h-12 text-[10px] font-mono tracking-[0.3em] bg-foreground text-background hover:bg-foreground/90"
            >
              CERRAR
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
