import { STATUS_FLOW } from "@/lib/ordersStore"
import type { OrderStatus } from "@/lib/ordersStore"

interface OrderProgressDotsProps {
  status: OrderStatus
  size?: "sm" | "lg"
}

export function OrderProgressDots({ status, size = "sm" }: OrderProgressDotsProps) {
  const isCancelled = status === "CANCELADO"
  const currentIdx  = STATUS_FLOW.indexOf(status)

  const dotSz = size === "sm" ? "w-2 h-2" : "w-3 h-3"

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center">
        {STATUS_FLOW.map((s, i) => {
          const reached = !isCancelled && i <= currentIdx
          const isCurrent = !isCancelled && i === currentIdx
          return (
            <div key={s} className="flex items-center flex-1 last:flex-none">
              {/* Dot */}
              {/* rounded-full intentional: dots are visually circular even though project uses --radius:0px */}
              <div
                className={[
                  dotSz,
                  "rounded-full shrink-0 transition-all",
                  reached
                    ? "bg-foreground"
                    : "border border-border bg-transparent",
                  isCurrent
                    ? "ring-1 ring-foreground ring-offset-1 ring-offset-background"
                    : "",
                ].join(" ")}
              />
              {/* Connector line (not after last dot) */}
              {i < STATUS_FLOW.length - 1 && (
                <div
                  className={[
                    "flex-1 h-px mx-1",
                    isCancelled
                      ? "border-t border-dashed border-border"
                      : reached && i < currentIdx
                      ? "bg-foreground"
                      : "bg-border",
                  ].join(" ")}
                />
              )}
            </div>
          )
        })}
      </div>

      {/* Labels — only in lg size */}
      {size === "lg" && (
        <div className="flex items-start">
          {STATUS_FLOW.map((s, i) => (
            <div key={s} className="flex flex-col items-center flex-1 last:flex-none">
              <span
                className={[
                  "text-[8px] font-mono tracking-widest text-center leading-tight",
                  !isCancelled && i === currentIdx
                    ? "text-foreground font-bold"
                    : "text-muted-foreground",
                ].join(" ")}
              >
                {s.replaceAll("_", " ")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
