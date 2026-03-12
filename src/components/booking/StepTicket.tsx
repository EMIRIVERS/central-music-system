// src/components/booking/StepTicket.tsx
import { useRef } from "react"
import { QRCodeSVG } from "qrcode.react"
import { toPng } from "html-to-image"
import { useNavigate } from "react-router-dom"
import type { Booking } from "@/lib/bookingTypes"
import { formatDateES, formatHour } from "@/lib/bookingTypes"

interface StepTicketProps {
  booking: Booking
  backPath?: string
}

export default function StepTicket({ booking, backPath = "/reservas" }: StepTicketProps) {
  const ticketRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const qrValue = JSON.stringify(booking.qrPayload)

  const handleDownload = async () => {
    if (!ticketRef.current) return
    try {
      const dataUrl = await toPng(ticketRef.current, { backgroundColor: "#000b13" })
      const link = document.createElement("a")
      link.download = `ticket-${booking.id}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error("Error al generar ticket:", err)
    }
  }

  const timeRange =
    booking.startHour !== null && booking.duration !== null
      ? `${formatHour(booking.startHour)} — ${formatHour(booking.startHour + booking.duration)}`
      : "AL ACTIVAR"

  const divider = "─────────────────────────"

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      {/* Ticket card (used for download) */}
      <div
        ref={ticketRef}
        style={{
          background: "#000b13",
          padding: 32,
          display: "flex",
          gap: 48,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {/* Left: ticket data */}
        <div style={{ fontFamily: "monospace", color: "#f8fcfd", fontSize: 13, lineHeight: 1.8, minWidth: 260 }}>
          <div style={{ color: "rgba(248,252,253,0.4)", fontSize: 11 }}>{divider}</div>
          <div style={{ fontSize: 16, fontWeight: "bold", letterSpacing: "0.2em", marginTop: 4 }}>
            1640 ESTUDIO
          </div>
          <div style={{ fontSize: 12, letterSpacing: "0.15em", color: "#f7a746" }}>
            TICKET DE RESERVA
          </div>
          <div style={{ color: "rgba(248,252,253,0.4)", fontSize: 11, marginTop: 4 }}>{divider}</div>

          <DataRow label="REF"      value={booking.id} />
          <DataRow label="MIEMBRO"  value={booking.memberName} />
          <DataRow label="ESTUDIO"  value={booking.studioId} />
          {booking.mode === "reserva" && (
            <>
              <DataRow label="FECHA"    value={formatDateES(booking.date)} />
              <DataRow label="HORA"     value={timeRange} />
              <DataRow label="DURACIÓN" value={`${booking.duration ?? "—"} HRS`} />
            </>
          )}
          <DataRow label="INVITADOS" value={String(booking.guests.length)} />
          <DataRow
            label="COSTO EXTRA"
            value={booking.extraCost > 0 ? `$${booking.extraCost.toLocaleString("es-MX")}` : "$0"}
            highlight={booking.extraCost > 0}
          />

          <div style={{ color: "rgba(248,252,253,0.4)", fontSize: 11, marginTop: 4 }}>{divider}</div>
          <div style={{ fontSize: 11, letterSpacing: "0.1em", color: "rgba(248,252,253,0.6)", marginTop: 4 }}>
            MODO: {booking.mode === "reserva" ? "RESERVA PRE-AGENDADA" : "SESIÓN LIBRE"}
          </div>
        </div>

        {/* Right: QR code */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
          <div style={{ background: "#fff", padding: 16 }}>
            <QRCodeSVG
              value={qrValue}
              size={200}
              bgColor="#ffffff"
              fgColor="#000000"
              level="M"
            />
          </div>
          <span style={{
            fontSize: 10,
            fontFamily: "monospace",
            color: "rgba(248,252,253,0.5)",
            letterSpacing: "0.12em",
            textAlign: "center",
          }}>
            ESCANEAR EN KIOSK PARA ACTIVAR
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
        <ActionBtn onClick={handleDownload}>DESCARGAR TICKET</ActionBtn>
        <ActionBtn onClick={() => navigate(backPath)} primary>VOLVER AL CALENDARIO</ActionBtn>
      </div>
    </div>
  )
}

function DataRow({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <span style={{ color: "rgba(248,252,253,0.4)", minWidth: 100 }}>{label.padEnd(12)}</span>
      <span style={{ color: highlight ? "#f7a746" : "#f8fcfd" }}>{value}</span>
    </div>
  )
}

function ActionBtn({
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
        padding: "14px 28px",
        border: `1px solid ${primary ? "#f7a746" : "rgba(255,255,255,0.25)"}`,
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
