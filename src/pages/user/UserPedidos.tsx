// src/pages/user/UserPedidos.tsx
import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ChevronRight } from "lucide-react"
import { Button }  from "@/components/ui/button"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { EtherealShadow } from "@/components/ui/etheral-shadow"
import {
  getOrdersByClient, advanceOrderStatus, ACTIVE_STATUSES,
  type Order, type OrderStatus,
} from "@/lib/ordersStore"
import { OrderProgressDots } from "@/components/orders/OrderProgressDots"
import { OrderStatusBadge }  from "@/components/orders/OrderStatusBadge"
import { useCurrentUser } from "@/hooks/useCurrentUser"

type TabType = "ACTIVOS" | "COMPLETADOS" | "TODOS"

// ── UserOrderDetail (read-only) ──────────────────────────────────────────────

interface UserOrderDetailProps {
  order: Order | null
  onClose: () => void
  onRefresh: () => void
}

function UserOrderDetail({ order, onClose, onRefresh }: UserOrderDetailProps) {
  const [confirming, setConfirming] = useState(false)

  // Reset state when order changes
  useEffect(() => {
    setConfirming(false)
  }, [order?.id, order?.status])

  if (!order) return null

  const canConfirm = order.status === "ENTREGADO"

  const handleConfirm = () => {
    setConfirming(true)
    advanceOrderStatus(order.id, "artist")
    onRefresh()
    import("sonner").then(({ toast }) =>
      toast.success("RECEPCIÓN CONFIRMADA", { description: `${order.id} marcado como COMPLETADO` })
    )
  }

  return (
    <Sheet open={!!order} onOpenChange={(v) => { if (!v) onClose() }}>
      <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto border-l-0 bg-background p-0">
        <div className="p-8 space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">{order.id}</p>
            <h2 className="text-lg font-display tracking-tight leading-snug">{order.concept}</h2>
            <OrderStatusBadge status={order.status} />
          </div>

          {/* Progress */}
          <div className="py-4 border-y border-border">
            <OrderProgressDots status={order.status} size="lg" />
          </div>

          {/* Info */}
          <div className="grid grid-cols-2 gap-4">
            {order.createdAt && (
              <div>
                <p className="text-[9px] font-mono text-muted-foreground tracking-widest">FECHA DE SOLICITUD</p>
                <p className="text-[11px] font-mono">{order.createdAt}</p>
              </div>
            )}
            {order.dueDate && (
              <div>
                <p className="text-[9px] font-mono text-muted-foreground tracking-widest">FECHA LÍMITE</p>
                <p className="text-[11px] font-mono">{order.dueDate}</p>
              </div>
            )}
          </div>

          {/* Delivery note — prominent */}
          {order.deliveryNote && (order.status === "ENTREGADO" || order.status === "COMPLETADO") && (
            <div className="p-4 border border-emerald-500/30 bg-emerald-500/[0.03] space-y-2">
              <p className="text-[9px] font-mono text-emerald-500 tracking-widest">ENTREGADO POR EL ESTUDIO</p>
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
                        {event.actor === "admin" ? "ESTUDIO" : "TÚ"}
                      </span>
                    </div>
                    <p className="text-[9px] font-mono text-muted-foreground">{event.date}</p>
                    {event.note && event.status !== "EN_PROCESO" && (
                      <p className="text-[10px] font-mono text-foreground/70 mt-1">{event.note}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Confirm receipt CTA */}
          {canConfirm && (
            <div className="space-y-3 border-t border-border pt-6">
              <p className="text-[9px] font-mono text-muted-foreground tracking-widest">
                El estudio ha marcado este pedido como entregado. Una vez que confirmes la recepción, el pedido quedará cerrado.
              </p>
              <Button
                onClick={handleConfirm}
                disabled={confirming}
                className="w-full rounded-none h-12 text-[10px] font-mono tracking-widest bg-emerald-600 text-white hover:bg-emerald-700"
              >
                CONFIRMAR RECEPCIÓN
              </Button>
            </div>
          )}

          {order.status === "COMPLETADO" && (
            <div className="flex items-center gap-2 py-2 border-t border-border pt-6">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-mono text-emerald-500 tracking-[0.2em]">PEDIDO COMPLETADO</span>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────

export default function UserPedidos() {
  const { displayName: CURRENT_ARTIST } = useCurrentUser()
  const [orders,        setOrders]        = useState<Order[]>([])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [activeTab,     setActiveTab]     = useState<TabType>("ACTIVOS")

  useEffect(() => {
    setOrders(getOrdersByClient(CURRENT_ARTIST))
  }, [CURRENT_ARTIST])

  const refresh = () => {
    const updated = getOrdersByClient(CURRENT_ARTIST)
    setOrders(updated)
    if (selectedOrder) {
      setSelectedOrder(updated.find((o) => o.id === selectedOrder.id) ?? null)
    }
  }

  const activeCount = orders.filter((o) => ACTIVE_STATUSES.includes(o.status)).length
  const filtered = orders.filter((o) => {
    if (activeTab === "ACTIVOS")     return ACTIVE_STATUSES.includes(o.status)
    if (activeTab === "COMPLETADOS") return o.status === "COMPLETADO"
    return true
  })

  return (
    <div className="min-h-screen bg-background p-8 space-y-12 relative overflow-hidden">
      <EtherealShadow className="absolute inset-0 pointer-events-none opacity-30" />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <p className="text-[10px] font-mono text-muted-foreground tracking-[0.4em]">PORTAL ARTISTA</p>
        <div className="flex items-center gap-4">
          <h1 className="text-4xl font-display tracking-tight">MIS PEDIDOS</h1>
          {activeCount > 0 && (
            <span className="text-[9px] font-mono tracking-widest border border-accent text-accent px-2 py-0.5">
              {activeCount} ACTIVO{activeCount > 1 ? "S" : ""}
            </span>
          )}
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-border">
        {(["ACTIVOS", "COMPLETADOS", "TODOS"] as TabType[]).map((tab) => (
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
        transition={{ delay: 0.05 }}
        className="space-y-px"
      >
        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">SIN PEDIDOS</p>
          </div>
        )}
        {filtered.map((order, i) => {
          const canConfirm = order.status === "ENTREGADO"
          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => setSelectedOrder(order)}
              className="flex items-center gap-6 p-5 border border-border hover:bg-foreground/[0.02] cursor-pointer transition-colors group"
            >
              {/* ID */}
              <span className="text-[9px] font-mono text-muted-foreground border border-border px-2 py-0.5 shrink-0">
                {order.id}
              </span>

              {/* Concept */}
              <div className="flex-1 min-w-0 space-y-0.5">
                <p className="text-[12px] font-display tracking-tight truncate">{order.concept}</p>
                {order.createdAt && (
                  <p className="text-[9px] font-mono text-muted-foreground">{order.createdAt}</p>
                )}
              </div>

              {/* Progress dots */}
              <div className="shrink-0 w-32">
                <OrderProgressDots status={order.status} size="sm" />
              </div>

              {/* Status badge */}
              <div className="shrink-0">
                <OrderStatusBadge status={order.status} />
              </div>

              {/* CONFIRMAR RECEPCIÓN inline CTA */}
              {canConfirm && (
                <Button
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    advanceOrderStatus(order.id, "artist")
                    refresh()
                    import("sonner").then(({ toast }) => toast.success("RECEPCIÓN CONFIRMADA"))
                  }}
                  className="rounded-none text-[9px] font-mono tracking-widest h-8 bg-emerald-600 text-white hover:bg-emerald-700 shrink-0"
                >
                  CONFIRMAR RECEPCIÓN
                </Button>
              )}

              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" strokeWidth={1} />
            </motion.div>
          )
        })}
      </motion.div>

      <UserOrderDetail
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onRefresh={refresh}
      />
    </div>
  )
}
