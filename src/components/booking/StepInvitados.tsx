// src/components/booking/StepInvitados.tsx
import { useState } from "react"
import type { Guest } from "@/lib/bookingTypes"
import { MAX_GUESTS } from "@/lib/bookingTypes"

interface StepInvitadosProps {
  guests: Guest[]
  onChange: (guests: Guest[]) => void
  onNext: () => void
  onBack: () => void
}

export default function StepInvitados({ guests, onChange, onNext, onBack }: StepInvitadosProps) {
  const count = guests.length

  const setCount = (n: number) => {
    if (n < 0 || n > MAX_GUESTS) return
    if (n < count) {
      onChange(guests.slice(0, n))
    } else {
      onChange([...guests, ...Array.from({ length: n - count }, () => ({ name: "", phone: "" }))])
    }
  }

  const updateGuest = (idx: number, field: keyof Guest, value: string) => {
    const updated = guests.map((g, i) => (i === idx ? { ...g, [field]: value } : g))
    onChange(updated)
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ fontSize: 11, color: "rgba(248,252,253,0.5)", fontFamily: "monospace", letterSpacing: "0.2em" }}>
        INVITADOS — MÁXIMO {MAX_GUESTS}
      </div>

      {/* Spinner */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <button
          onClick={() => setCount(count - 1)}
          disabled={count === 0}
          style={spinnerStyle(count === 0)}
        >
          −
        </button>
        <span style={{ fontSize: 32, fontFamily: "monospace", color: "#f7a746", width: 40, textAlign: "center" }}>
          {count}
        </span>
        <button
          onClick={() => setCount(count + 1)}
          disabled={count === MAX_GUESTS}
          style={spinnerStyle(count === MAX_GUESTS)}
        >
          +
        </button>
        <span style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(248,252,253,0.4)" }}>
          {count === 0 ? "Sin invitados" : count === MAX_GUESTS ? "Límite alcanzado" : ""}
        </span>
      </div>

      {/* Guest fields */}
      {count > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {guests.map((g, i) => (
            <div
              key={i}
              style={{
                padding: "16px",
                border: "1px solid rgba(255,255,255,0.1)",
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 1 200px" }}>
                <label style={labelStyle}>NOMBRE {i + 1}</label>
                <input
                  value={g.name}
                  onChange={(e) => updateGuest(i, "name", e.target.value)}
                  placeholder="Nombre del invitado"
                  style={inputStyle}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: "1 1 160px" }}>
                <label style={labelStyle}>TELÉFONO</label>
                <input
                  value={g.phone ?? ""}
                  onChange={(e) => updateGuest(i, "phone", e.target.value)}
                  placeholder="+52 55..."
                  style={inputStyle}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Nav */}
      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        <NavBtn onClick={onBack}>← ATRÁS</NavBtn>
        <NavBtn onClick={onNext} primary>CONTINUAR →</NavBtn>
      </div>
    </div>
  )
}

function spinnerStyle(disabled: boolean): React.CSSProperties {
  return {
    width: 44,
    height: 44,
    border: `1px solid ${disabled ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.25)"}`,
    background: "transparent",
    color: disabled ? "rgba(248,252,253,0.2)" : "#f8fcfd",
    fontSize: 20,
    cursor: disabled ? "not-allowed" : "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }
}

const labelStyle: React.CSSProperties = {
  fontSize: 10,
  fontFamily: "monospace",
  letterSpacing: "0.15em",
  color: "rgba(248,252,253,0.4)",
}

const inputStyle: React.CSSProperties = {
  background: "rgba(248,252,253,0.04)",
  border: "1px solid rgba(248,252,253,0.15)",
  color: "#f8fcfd",
  padding: "8px 12px",
  fontSize: 13,
  fontFamily: "monospace",
  outline: "none",
  width: "100%",
}

function NavBtn({
  onClick,
  children,
  primary = false,
}: {
  onClick: () => void
  children: React.ReactNode
  primary?: boolean
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "12px 24px",
        border: `1px solid ${primary ? "#f7a746" : "rgba(255,255,255,0.2)"}`,
        background: "transparent",
        color: primary ? "#f7a746" : "#f8fcfd",
        fontSize: 11,
        fontFamily: "monospace",
        letterSpacing: "0.15em",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  )
}
