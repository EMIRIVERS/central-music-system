// src/components/booking/StepModo.tsx
import { motion } from "framer-motion"
import type { SessionMode } from "@/lib/bookingTypes"

interface StepModoProps {
  onSelect: (mode: SessionMode) => void
}

const MODES = [
  {
    id: "reserva" as SessionMode,
    badge: "AGENDA",
    title: "RESERVAR HORARIO",
    desc: "Agenda un estudio en fecha y hora específica",
  },
  {
    id: "libre" as SessionMode,
    badge: "WALK-IN",
    title: "SESIÓN LIBRE",
    desc: "Sin horario fijo — el contador inicia al activar el kiosk. Se descuenta al cerrar.",
  },
]

export default function StepModo({ onSelect }: StepModoProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="text-[10px] font-mono text-muted-foreground tracking-[0.3em] uppercase mb-6">
        Selecciona el tipo de sesión
      </p>

      <div className="space-y-3">
        {MODES.map((m, i) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.08, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onSelect(m.id)}
            className="group border border-border hover:border-foreground/40 bg-background hover:bg-foreground/[0.025] transition-all duration-200 cursor-pointer p-6 flex items-center justify-between"
          >
            <div>
              <div className="mb-3">
                <span className="text-[9px] font-mono tracking-[0.25em] text-muted-foreground border border-border px-2 py-0.5">
                  {m.badge}
                </span>
              </div>
              <h3 className="font-display font-bold text-xl tracking-tight text-foreground mb-1.5">
                {m.title}
              </h3>
              <p className="text-[12px] font-mono text-muted-foreground leading-relaxed max-w-sm">
                {m.desc}
              </p>
            </div>
            <span className="text-foreground/20 group-hover:text-accent transition-colors duration-200 text-2xl font-display font-bold ml-8 flex-shrink-0">
              →
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  )
}
