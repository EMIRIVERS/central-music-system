// src/components/booking/WizardProgress.tsx
interface WizardProgressProps {
  currentStep: number  // 1–5
}

const STEP_LABELS = ["MODO", "ESPACIO", "INVITADOS", "RESUMEN", "TICKET"]

export default function WizardProgress({ currentStep }: WizardProgressProps) {
  return (
    <div className="flex items-center w-full mb-10">
      {STEP_LABELS.map((label, i) => {
        const step = i + 1
        const isActive    = step === currentStep
        const isCompleted = step < currentStep
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            {/* Step circle + label */}
            <div className="flex flex-col items-center gap-1">
              <div
                style={{
                  width: 28,
                  height: 28,
                  border: `1px solid ${isActive || isCompleted ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 11,
                  fontFamily: "monospace",
                  color: isActive || isCompleted ? "#f7a746" : "rgba(255,255,255,0.4)",
                  backgroundColor: isActive ? "rgba(247,167,70,0.1)" : "transparent",
                }}
              >
                {step}
              </div>
              <span
                style={{
                  fontSize: 9,
                  letterSpacing: "0.15em",
                  color: isActive ? "#f7a746" : "rgba(255,255,255,0.3)",
                  fontFamily: "monospace",
                  whiteSpace: "nowrap",
                }}
              >
                {label}
              </span>
            </div>
            {/* Connecting line (not after last step) */}
            {step < 5 && (
              <div
                style={{
                  flex: 1,
                  height: 1,
                  marginBottom: 18,
                  backgroundColor: isCompleted ? "#f7a746" : "rgba(255,255,255,0.15)",
                  marginLeft: 6,
                  marginRight: 6,
                }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
