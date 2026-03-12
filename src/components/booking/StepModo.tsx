// src/components/booking/StepModo.tsx
import type { SessionMode } from "@/lib/bookingTypes"

interface StepModoProps {
  onSelect: (mode: SessionMode) => void
}

export default function StepModo({ onSelect }: StepModoProps) {
  return (
    <div className="flex flex-col gap-4 w-full max-w-xl mx-auto">
      <h2
        style={{
          fontSize: 11,
          letterSpacing: "0.2em",
          color: "rgba(248,252,253,0.5)",
          fontFamily: "monospace",
          marginBottom: 24,
          textTransform: "uppercase",
        }}
      >
        SELECCIONA EL TIPO DE SESIÓN
      </h2>

      {/* RESERVAR HORARIO */}
      <button
        onClick={() => onSelect("reserva")}
        style={{
          width: "100%",
          padding: "32px 24px",
          border: "1px solid rgba(248,252,253,0.2)",
          background: "transparent",
          color: "#f8fcfd",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          textAlign: "left",
          transition: "border-color 0.15s, background 0.15s",
        }}
        onMouseEnter={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "#f7a746"
          ;(e.currentTarget as HTMLButtonElement).style.background = "rgba(247,167,70,0.04)"
        }}
        onMouseLeave={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(248,252,253,0.2)"
          ;(e.currentTarget as HTMLButtonElement).style.background = "transparent"
        }}
      >
        <span style={{ fontSize: 18, fontFamily: "monospace", fontWeight: "bold", letterSpacing: "0.1em" }}>
          RESERVAR HORARIO
        </span>
        <span style={{ fontSize: 12, color: "rgba(248,252,253,0.4)", fontFamily: "monospace" }}>
          Agenda un estudio en fecha y hora específica
        </span>
      </button>

      {/* SESIÓN LIBRE */}
      <button
        onClick={() => onSelect("libre")}
        style={{
          width: "100%",
          padding: "32px 24px",
          border: "1px solid rgba(248,252,253,0.2)",
          background: "transparent",
          color: "#f8fcfd",
          cursor: "pointer",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          textAlign: "left",
          transition: "border-color 0.15s, background 0.15s",
        }}
        onMouseEnter={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "#f7a746"
          ;(e.currentTarget as HTMLButtonElement).style.background = "rgba(247,167,70,0.04)"
        }}
        onMouseLeave={(e) => {
          ;(e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(248,252,253,0.2)"
          ;(e.currentTarget as HTMLButtonElement).style.background = "transparent"
        }}
      >
        <span style={{ fontSize: 18, fontFamily: "monospace", fontWeight: "bold", letterSpacing: "0.1em" }}>
          SESIÓN LIBRE
        </span>
        <span style={{ fontSize: 12, color: "rgba(248,252,253,0.4)", fontFamily: "monospace" }}>
          Sin horario fijo — el contador inicia al activar el kiosk. Se descuenta al cerrar.
        </span>
      </button>
    </div>
  )
}
