// src/pages/Pedidos.tsx
import { useState } from "react"
import { motion } from "framer-motion"
import {
  Package, Plus, ChevronRight,
  AlertTriangle, TrendingUp,
} from "lucide-react"
import { Button }   from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { Input }    from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { EtherealShadow } from "@/components/ui/etheral-shadow"
import {
  getOrders, createOrder, advanceOrderStatus, cancelOrder,
  updateOrderNotes, getActiveCount, getCompletedMTD, getOverdueCount,
  generateOrderId, nextStatus,
  type Order, type OrderStatus,
} from "@/lib/ordersStore"
import { OrderProgressDots } from "@/components/orders/OrderProgressDots"
import { OrderStatusBadge }  from "@/components/orders/OrderStatusBadge"

// ── NuevoPedidoSheet ──────────────────────────────────────────────────────────

interface NuevoPedidoSheetProps {
  open: boolean
  onOpenChange: (v: boolean) => void
  onCreated: () => void
}

function NuevoPedidoSheet({ open, onOpenChange, onCreated }: NuevoPedidoSheetProps) {
  const [cliente,     setCliente]     = useState("")
  const [concepto,    setConcepto]    = useState("")
  const [descripcion, setDescripcion] = useState("")
  const [asignado,    setAsignado]    = useState("")
  const [fechaLimite, setFechaLimite] = useState("")
  const [chargeId,    setChargeId]    = useState("")
  const [notas,       setNotas]       = useState("")
  const [error,       setError]       = useState("")

  const handleCreate = () => {
    if (!cliente || !concepto) {
      setError("Cliente y concepto son requeridos.")
      return
    }
    const id = generateOrderId()
    const result = createOrder({
      id,
      client:      cliente,
      concept:     concepto,
      description: descripcion || undefined,
      assignedTo:  asignado    || undefined,
      status:      "SOLICITADO",
      createdAt:   new Date().toISOString().substring(0, 10),
      dueDate:     fechaLimite || undefined,
      chargeId:    chargeId   || undefined,
      notes:       notas      || undefined,
      timeline: [{ status: "SOLICITADO", date: new Date().toISOString().replace("T", " ").substring(0, 16), actor: "admin" }],
    })
    if (result.ok) {
      onCreated()
      onOpenChange(false)
      setCliente(""); setConcepto(""); setDescripcion(""); setAsignado("")
      setFechaLimite(""); setChargeId(""); setNotas(""); setError("")
      import("sonner").then(({ toast }) => toast.success("PEDIDO CREADO", { description: `${id} — ${concepto}` }))
    } else {
      setError(result.error ?? "Error desconocido")
    }
  }

  const field = (label: string, node: React.ReactNode) => (
    <div className="space-y-2">
      <p className="text-[9px] font-mono text-muted-foreground uppercase tracking-widest">{label}</p>
      {node}
    </div>
  )
  const inputCls = "rounded-none h-10 border-2 border-border font-mono text-xs bg-background focus-visible:ring-0 focus-visible:border-foreground"

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto border-l-0 bg-background p-0">
        <div className="p-8 space-y-8">
          <div className="space-y-1">
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">NUEVO PEDIDO</p>
            <h2 className="text-xl font-display tracking-tight">Crear orden de trabajo</h2>
          </div>

          <div className="space-y-6">
            {field("CLIENTE *", <Input value={cliente} onChange={(e) => setCliente(e.target.value)} placeholder="Nombre del artista" className={inputCls} />)}
            {field("CONCEPTO *", <Input value={concepto} onChange={(e) => setConcepto(e.target.value)} placeholder="Mezcla profesional, Masterización..." className={inputCls} />)}
            {field("DESCRIPCIÓN", <Textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} placeholder="Detalles adicionales..." className="rounded-none bg-background border-2 border-border focus-visible:border-foreground focus-visible:ring-0 p-4 font-mono text-xs min-h-[80px] resize-none" />)}
            {field("ASIGNADO A", <Input value={asignado} onChange={(e) => setAsignado(e.target.value)} placeholder="Ing. Ramírez / Sala Beige" className={inputCls} />)}
            {field("FECHA LÍMITE", <Input type="date" value={fechaLimite} onChange={(e) => setFechaLimite(e.target.value)} className={inputCls} />)}
            {field("VINCULAR A COBRO (OPCIONAL)", <Input value={chargeId} onChange={(e) => setChargeId(e.target.value)} placeholder="CHG-001" className={inputCls} />)}
            {field("NOTAS INTERNAS", <Textarea value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Notas privadas del admin..." className="rounded-none bg-background border-2 border-border focus-visible:border-foreground focus-visible:ring-0 p-4 font-mono text-xs min-h-[60px] resize-none" />)}
          </div>

          {error && <p className="text-[10px] font-mono text-destructive tracking-widest">{error}</p>}

          <Button onClick={handleCreate} className="w-full rounded-none h-12 text-[10px] font-mono tracking-widest bg-foreground text-background hover:bg-foreground/90">
            CREAR PEDIDO
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ── OrderDetailSheet ──────────────────────────────────────────────────────────

interface OrderDetailSheetProps {
  order: Order | null
  onClose: () => void
  onRefresh: () => void
}

function OrderDetailSheet({ order, onClose, onRefresh }: OrderDetailSheetProps) {
  const [showDeliveryNote, setShowDeliveryNote] = useState(false)
  const [deliveryNote,     setDeliveryNote]     = useState("")
  const [adminNotes,       setAdminNotes]        = useState(order?.notes ?? "")
  const [notesSaved,       setNotesSaved]        = useState(false)

  // Sync notes when order changes
  if (order && adminNotes !== (order.notes ?? "") && !notesSaved) {
    setAdminNotes(order.notes ?? "")
  }

  if (!order) return null

  const next = nextStatus(order.status, "admin")
  const canAdvance = next !== null && order.status !== "COMPLETADO" && order.status !== "CANCELADO"
  const advancingToEntregado = next === "ENTREGADO"

  const handleAdvance = () => {
    if (advancingToEntregado && !showDeliveryNote) {
      setShowDeliveryNote(true)
      return
    }
    advanceOrderStatus(order.id, "admin", advancingToEntregado ? deliveryNote : undefined)
    onRefresh()
    setShowDeliveryNote(false)
    setDeliveryNote("")
    import("sonner").then(({ toast }) => toast.success(`ESTADO: ${next?.replaceAll("_", " ")}`, { description: order.id }))
  }

  const handleCancel = () => {
    if (!confirm(`¿Cancelar ${order.id}?`)) return
    cancelOrder(order.id)
    onRefresh()
    onClose()
    import("sonner").then(({ toast }) => toast.success("PEDIDO CANCELADO", { description: order.id }))
  }

  const handleSaveNotes = () => {
    updateOrderNotes(order.id, adminNotes)
    setNotesSaved(true)
    setTimeout(() => setNotesSaved(false), 2000)
  }

  const today = new Date().toISOString().substring(0, 10)
  const isOverdue = order.dueDate && order.dueDate < today && !["COMPLETADO", "CANCELADO"].includes(order.status)

  return (
    <Sheet open={!!order} onOpenChange={(v) => { if (!v) onClose() }}>
      <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto border-l-0 bg-background p-0">
        <div className="p-8 space-y-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">{order.id}</p>
              <h2 className="text-lg font-display tracking-tight leading-snug">{order.concept}</h2>
              <OrderStatusBadge status={order.status} />
            </div>
            {order.status !== "CANCELADO" && order.status !== "COMPLETADO" && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                className="rounded-none text-[9px] font-mono tracking-widest h-8 border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground shrink-0"
              >
                CANCELAR
              </Button>
            )}
          </div>

          {/* Progress */}
          <div className="py-4 border-y border-border">
            <OrderProgressDots status={order.status} size="lg" />
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-4">
            {order.client && (
              <div>
                <p className="text-[9px] font-mono text-muted-foreground tracking-widest">CLIENTE</p>
                <p className="text-[11px] font-mono">{order.client}</p>
              </div>
            )}
            {order.assignedTo && (
              <div>
                <p className="text-[9px] font-mono text-muted-foreground tracking-widest">ASIGNADO A</p>
                <p className="text-[11px] font-mono">{order.assignedTo}</p>
              </div>
            )}
            {order.createdAt && (
              <div>
                <p className="text-[9px] font-mono text-muted-foreground tracking-widest">CREADO</p>
                <p className="text-[11px] font-mono">{order.createdAt}</p>
              </div>
            )}
            {order.dueDate && (
              <div>
                <p className="text-[9px] font-mono text-muted-foreground tracking-widest">FECHA LÍMITE</p>
                <p className={`text-[11px] font-mono ${isOverdue ? "text-destructive" : ""}`}>
                  {isOverdue ? "⚠ " : ""}{order.dueDate}
                </p>
              </div>
            )}
            {order.chargeId && (
              <div>
                <p className="text-[9px] font-mono text-muted-foreground tracking-widest">COBRO VINCULADO</p>
                <p className="text-[11px] font-mono">{order.chargeId}</p>
              </div>
            )}
          </div>

          {/* Delivery note (read) */}
          {order.deliveryNote && (
            <div className="p-4 border border-emerald-500/30 bg-emerald-500/[0.03] space-y-2">
              <p className="text-[9px] font-mono text-emerald-500 tracking-widest">NOTA DE ENTREGA</p>
              <p className="text-[11px] font-mono text-foreground">{order.deliveryNote}</p>
            </div>
          )}

          {/* Timeline */}
          <div className="space-y-4">
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">HISTORIAL</p>
            <div className="space-y-0">
              {order.timeline.map((event, i) => (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-2 h-2 rounded-full bg-foreground mt-1.5 shrink-0" />
                    {i < order.timeline.length - 1 && <div className="w-px flex-1 bg-border mt-1" />}
                  </div>
                  <div className="pb-5 space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <OrderStatusBadge status={event.status} />
                      <span className="text-[8px] font-mono text-muted-foreground">
                        {event.actor === "admin" ? "ESTUDIO" : "ARTISTA"}
                      </span>
                    </div>
                    <p className="text-[9px] font-mono text-muted-foreground">{event.date}</p>
                    {event.note && <p className="text-[10px] font-mono text-foreground/70 mt-1">{event.note}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Advance status */}
          {canAdvance && (
            <div className="space-y-4 border-t border-border pt-6">
              <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">AVANZAR ESTADO</p>
              {showDeliveryNote && (
                <div className="space-y-2">
                  <p className="text-[9px] font-mono text-muted-foreground tracking-widest">NOTA DE ENTREGA (para el artista)</p>
                  <Textarea
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    placeholder="Link de Drive, instrucciones de descarga..."
                    className="rounded-none bg-background border-2 border-border focus-visible:border-foreground focus-visible:ring-0 p-4 font-mono text-xs min-h-[80px] resize-none"
                  />
                </div>
              )}
              <Button
                onClick={handleAdvance}
                className="w-full rounded-none h-12 text-[10px] font-mono tracking-widest bg-foreground text-background hover:bg-foreground/90"
              >
                {showDeliveryNote ? "CONFIRMAR ENTREGA" : `MARCAR COMO ${next?.replaceAll("_", " ")}`}
              </Button>
            </div>
          )}

          {/* Admin notes */}
          <div className="space-y-3 border-t border-border pt-6">
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">NOTAS INTERNAS</p>
            <Textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Notas privadas del admin (no visibles para el artista)..."
              className="rounded-none bg-background border-2 border-border focus-visible:border-foreground focus-visible:ring-0 p-4 font-mono text-xs min-h-[80px] resize-none"
            />
            <Button
              variant="outline"
              onClick={handleSaveNotes}
              className="rounded-none text-[9px] font-mono tracking-widest h-8 border-border hover:bg-foreground/5"
            >
              {notesSaved ? "✓ GUARDADO" : "GUARDAR NOTAS"}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

type TabType = "ACTIVOS" | "COMPLETADOS" | "CANCELADOS" | "TODOS"

const ACTIVE_STATUSES: OrderStatus[] = ["SOLICITADO", "RECIBIDO", "EN_PROCESO", "ENTREGADO"]

export default function Pedidos() {
  const [orders,        setOrders]        = useState<Order[]>(getOrders())
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [activeTab,     setActiveTab]     = useState<TabType>("ACTIVOS")
  const [showNuevo,     setShowNuevo]     = useState(false)

  const refresh = () => setOrders(getOrders())

  const currentYM    = new Date().toISOString().substring(0, 7)
  const activeCount  = getActiveCount()
  const completedMTD = getCompletedMTD(currentYM)
  const overdueCount = getOverdueCount()

  const filtered = orders.filter((o) => {
    if (activeTab === "ACTIVOS")     return ACTIVE_STATUSES.includes(o.status)
    if (activeTab === "COMPLETADOS") return o.status === "COMPLETADO"
    if (activeTab === "CANCELADOS")  return o.status === "CANCELADO"
    return true
  })

  const today = new Date().toISOString().substring(0, 10)

  const kpis = [
    { label: "EN PROCESO",     value: activeCount,   icon: Package,       accent: false },
    { label: "ENTREGADOS MTD", value: completedMTD,  icon: TrendingUp,    accent: false },
    { label: "CON RETRASO",    value: overdueCount,  icon: AlertTriangle, accent: overdueCount > 0 },
  ]

  return (
    <div className="min-h-screen bg-background p-8 space-y-12 relative overflow-hidden">
      <EtherealShadow className="absolute inset-0 pointer-events-none opacity-30" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div className="space-y-1">
          <p className="text-[10px] font-mono text-muted-foreground tracking-[0.4em]">1640 · ESTUDIO</p>
          <h1 className="text-4xl font-display tracking-tight">PEDIDOS</h1>
        </div>
        <Button
          onClick={() => setShowNuevo(true)}
          className="rounded-none h-10 text-[10px] font-mono tracking-widest bg-foreground text-background hover:bg-foreground/90 gap-2"
        >
          <Plus className="h-4 w-4" />
          NUEVO PEDIDO
        </Button>
      </motion.div>

      {/* KPI row */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="grid grid-cols-3 gap-px bg-border border border-border"
      >
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-background p-6 space-y-2 relative">
            <div className="flex items-center gap-2">
              <kpi.icon className={`h-3 w-3 ${kpi.accent ? "text-destructive" : "text-muted-foreground"}`} strokeWidth={1.5} />
              <p className="text-[9px] font-mono text-muted-foreground tracking-[0.3em]">{kpi.label}</p>
            </div>
            <p className={`text-3xl font-display ${kpi.accent ? "text-destructive" : "text-foreground"}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-border">
        {(["ACTIVOS", "COMPLETADOS", "CANCELADOS", "TODOS"] as TabType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={[
              "px-6 py-3 text-[10px] font-mono tracking-widest transition-colors",
              activeTab === tab
                ? "border-b-2 border-foreground text-foreground"
                : "text-muted-foreground hover:text-foreground",
            ].join(" ")}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Order list */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="space-y-px"
      >
        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">SIN PEDIDOS</p>
          </div>
        )}
        {filtered.map((order, i) => {
          const isOverdue = order.dueDate && order.dueDate < today && ACTIVE_STATUSES.includes(order.status)
          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => setSelectedOrder(order)}
              className="flex items-center gap-6 p-5 border border-border hover:bg-foreground/[0.02] cursor-pointer transition-colors group"
            >
              {/* ID */}
              <span className="text-[9px] font-mono text-muted-foreground border border-border px-2 py-0.5 shrink-0">
                {order.id}
              </span>

              {/* Concept + client */}
              <div className="flex-1 min-w-0 space-y-0.5">
                <p className="text-[12px] font-display tracking-tight truncate">{order.concept}</p>
                <p className="text-[9px] font-mono text-muted-foreground">{order.client}</p>
              </div>

              {/* Progress dots */}
              <div className="shrink-0 w-32">
                <OrderProgressDots status={order.status} size="sm" />
              </div>

              {/* Due date */}
              {order.dueDate && (
                <span className={`text-[9px] font-mono shrink-0 ${isOverdue ? "text-destructive" : "text-muted-foreground"}`}>
                  {isOverdue ? "⚠ " : ""}{order.dueDate}
                </span>
              )}

              {/* Status badge */}
              <div className="shrink-0">
                <OrderStatusBadge status={order.status} />
              </div>

              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" strokeWidth={1} />
            </motion.div>
          )
        })}
      </motion.div>

      {/* Sheets */}
      <NuevoPedidoSheet
        open={showNuevo}
        onOpenChange={setShowNuevo}
        onCreated={refresh}
      />
      <OrderDetailSheet
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onRefresh={() => {
          refresh()
          if (selectedOrder) {
            setSelectedOrder(getOrders().find((o) => o.id === selectedOrder.id) ?? null)
          }
        }}
      />
    </div>
  )
}
