import type { OrderStatus } from "@/lib/ordersStore"

const STATUS_STYLES: Record<OrderStatus, string> = {
  SOLICITADO: "border-border text-muted-foreground bg-transparent",
  RECIBIDO:   "border-border text-foreground bg-foreground/5",
  EN_PROCESO: "border-accent text-accent bg-accent/10",
  ENTREGADO:  "border-border text-foreground bg-foreground/10",
  COMPLETADO: "border-emerald-500 text-emerald-500 bg-emerald-500/10",
  CANCELADO:  "border-destructive/50 text-destructive/70 bg-destructive/5",
}

interface OrderStatusBadgeProps {
  status: OrderStatus
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  return (
    <span
      className={[
        "inline-flex items-center px-2 py-0.5 border text-[9px] font-mono tracking-widest",
        STATUS_STYLES[status],
      ].join(" ")}
    >
      {status.replaceAll("_", " ")}
    </span>
  )
}
