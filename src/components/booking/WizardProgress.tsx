// src/components/booking/WizardProgress.tsx
import { motion } from "framer-motion"

interface WizardProgressProps {
  currentStep: number  // 1–5
}

const STEP_LABELS = ["MODO", "ESPACIO", "INVITADOS", "RESUMEN", "TICKET"]

export default function WizardProgress({ currentStep }: WizardProgressProps) {
  return (
    <div className="flex items-center w-full mb-10">
      {STEP_LABELS.map((label, i) => {
        const step        = i + 1
        const isActive    = step === currentStep
        const isCompleted = step < currentStep

        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05, duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center gap-1.5"
            >
              <div
                className={[
                  "w-7 h-7 flex items-center justify-center text-[11px] font-mono border transition-all duration-300",
                  isActive    ? "border-accent text-accent bg-accent/10"        : "",
                  isCompleted ? "border-accent bg-accent text-accent-foreground" : "",
                  !isActive && !isCompleted ? "border-border text-foreground/30" : "",
                ].join(" ")}
              >
                {isCompleted ? "✓" : step}
              </div>
              <span
                className={[
                  "text-[9px] font-mono tracking-[0.2em] whitespace-nowrap transition-colors duration-300",
                  isActive || isCompleted ? "text-accent" : "text-foreground/30",
                ].join(" ")}
              >
                {label}
              </span>
            </motion.div>

            {step < 5 && (
              <div
                className={[
                  "flex-1 h-px mx-2 mb-5 transition-colors duration-500",
                  isCompleted ? "bg-accent/50" : "bg-border",
                ].join(" ")}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
