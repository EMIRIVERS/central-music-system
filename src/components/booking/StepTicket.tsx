// src/components/booking/StepTicket.tsx
import { useRef } from "react"
import { QRCodeSVG } from "qrcode.react"
import { toPng } from "html-to-image"
import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { 
  Download, 
  ArrowLeft, 
  ShieldCheck, 
  Info, 
  Scan
} from "lucide-react"
import type { Booking } from "@/lib/bookingTypes"
import { formatDateES, formatHour } from "@/lib/bookingTypes"
import appleWalletBadge from "@/assets/badges/apple-wallet.png"
import googleWalletBadge from "@/assets/badges/google-wallet.png"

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
      const dataUrl = await toPng(ticketRef.current, { 
        backgroundColor: "#ffffff",
        style: {
          transform: "scale(1)",
          borderRadius: "0"
        }
      })
      const link = document.createElement("a")
      link.download = `pass-1640-${booking.id}.png`
      link.href = dataUrl
      link.click()
    } catch (err) {
      console.error("Error al generar ticket:", err)
      toast.error("ERROR AL GENERAR TICKET", { className: "font-mono text-xs tracking-widest" })
    }
  }

  const timeRange =
    booking.startHour !== null && booking.duration !== null
      ? `${formatHour(booking.startHour)} — ${formatHour(booking.startHour + booking.duration)}`
      : "ACCESO INMEDIATO"

  return (
    <div className="flex flex-col gap-12 items-center py-8">
      {/* Cinematic Ticket Container (White Theme) */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative group p-px bg-zinc-200 shadow-2xl overflow-hidden rounded-sm"
      >
        {/* Ticket Surface */}
        <div 
          ref={ticketRef}
          className="relative w-full max-w-[900px] bg-white text-zinc-950 p-0 overflow-hidden flex flex-col md:flex-row shadow-2xl"
        >
          {/* Subtle Grain Texture */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] bg-repeat" />
          
          {/* Left Panel: Branding & Data */}
          <div className="flex-[1.8] p-12 relative border-b md:border-b-0 md:border-r border-zinc-100 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-16">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="w-2 h-2 bg-primary animate-pulse" />
                    <span className="text-[10px] font-mono tracking-[0.6em] text-primary font-bold">1640 // PORTAL</span>
                  </div>
                  <h1 className="text-6xl font-display font-bold tracking-tighter italic text-zinc-950 leading-none">STUDIO PASS</h1>
                </div>
                <ShieldCheck className="w-8 h-8 text-primary shadow-sm" />
              </div>

              {/* Grid with Fixed Overflow - More balanced spacing */}
              <div className="grid grid-cols-2 gap-x-12 gap-y-12 mb-16 relative">
                <DataChunk label="ACCESS_REF"     value={booking.id} />
                <DataChunk label="CLIENT_NAME"    value={booking.memberName} />
                <DataChunk label="LOCATION"        value={`SALA ${booking.studioId}`} highlight />
                <DataChunk label="TIME_BLOCK"     value={timeRange} />
                <DataChunk label="DATE_STAMP"     value={formatDateES(booking.date)} />
                <DataChunk label="GUESTS"         value={`${booking.guests.length} PERS`} />
              </div>
            </div>

            {/* Bottom Footer Data */}
            <div className="flex items-end justify-between pt-10 border-t border-zinc-100 mt-auto">
               <div>
                  <div className="text-[8px] font-mono tracking-[0.5em] mb-1 text-zinc-400 font-bold">SESSION_ID</div>
                  <div className="text-[10px] font-mono break-all max-w-[240px] uppercase text-zinc-500 font-bold">{booking.qrPayload.reservation_id}</div>
               </div>
               <div className="text-right">
                  <div className="text-[8px] font-mono tracking-[0.5em] mb-1 text-zinc-400 font-bold">STATUS</div>
                  <div className="text-[11px] font-mono font-bold text-primary tracking-tighter">AUTHORIZED_OK</div>
               </div>
            </div>
          </div>

          {/* Right Panel: QR & Security */}
          <div className="flex-1 p-12 flex flex-col items-center justify-center bg-zinc-50/50 relative border-l border-zinc-50">
            {/* Scan Line Animation */}
            <motion.div 
               animate={{ top: ['0%', '100%', '0%'] }}
               transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
               className="absolute left-0 right-0 h-[2px] bg-primary/20 z-20 pointer-events-none"
            />

            <div className="relative p-8 bg-white shadow-xl mb-10 group/qr">
               <QRCodeSVG
                 value={qrValue}
                 size={240}
                 bgColor="#ffffff"
                 fgColor="#000000"
                 level="H"
                 className="relative z-10 transition-transform duration-500 group-hover/qr:scale-[1.02]"
               />
               {/* Border Accents - Pro Layout */}
               <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-zinc-200" />
               <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-zinc-200" />
               <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-zinc-200" />
               <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-zinc-200" />
            </div>

            <div className="space-y-6 text-center">
              <div className="flex items-center gap-2 justify-center text-primary font-mono text-[10px] tracking-[0.4em] font-bold">
                <Scan className="w-4 h-4" />
                <span>SYSTEM_READY</span>
              </div>
              <p className="text-[10px] font-mono text-zinc-400 tracking-widest max-w-[180px] uppercase leading-relaxed font-bold italic">
                Escanea en el Kiosk del lobby para liberar accesos.
              </p>
            </div>

            {/* Bottom Corner Accent */}
            <div className="absolute bottom-4 right-6 text-[8px] font-mono text-zinc-200 tracking-[0.5em] font-bold">
               V.1640.PRTC
            </div>
          </div>
        </div>
      </motion.div>

      {/* Wallet Real Integration */}
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex flex-col gap-8 w-full max-w-[900px]"
      >
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
           {/* Real Badge Mocks */}
           <button className="group relative transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]">
              <img src={appleWalletBadge} alt="Add to Apple Wallet" className="h-14 w-auto object-contain" />
              <div className="absolute inset-0 rounded-lg shadow-[0_0_20px_rgba(0,0,0,0.1)] opacity-0 group-hover:opacity-100 transition-opacity" />
           </button>
           <button className="group relative transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]">
              <img src={googleWalletBadge} alt="Add to Google Wallet" className="h-[52px] w-auto object-contain" />
              <div className="absolute inset-0 rounded-lg shadow-[0_0_20px_rgba(0,0,0,0.1)] opacity-0 group-hover:opacity-100 transition-opacity" />
           </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <button 
            onClick={handleDownload}
            className="flex-1 h-12 bg-zinc-100 text-zinc-900 font-mono text-[10px] font-bold tracking-[0.3em] hover:bg-zinc-200 transition-all flex items-center justify-center gap-3 uppercase"
          >
            <Download className="w-4 h-4" /> Bajar Imagen
          </button>
          <button 
            onClick={() => navigate(backPath)}
            className="flex-1 h-12 border border-zinc-200 font-mono text-[10px] font-bold tracking-[0.3em] hover:bg-zinc-50 transition-all flex items-center justify-center gap-3 uppercase"
          >
            <ArrowLeft className="w-4 h-4" /> Salir
          </button>
        </div>
      </motion.div>

      {/* Footer Info */}
      <div className="flex items-center gap-4 text-zinc-300 font-mono text-[9px] tracking-[0.4em] uppercase">
         <Info className="w-3 h-3" />
         <span>Reserva lista. Protocolo de seguridad activo.</span>
      </div>
    </div>
  )
}

function DataChunk({ label, value, highlight = false }: { label: string, value: string, highlight?: boolean }) {
  return (
    <div className="space-y-1 overflow-hidden">
      <div className="text-[9px] font-mono tracking-[0.5em] text-zinc-300 font-bold">{label}</div>
      <div className={`text-sm font-mono font-bold tracking-widest uppercase truncate ${highlight ? 'text-primary' : 'text-zinc-950'}`}>
        {value}
      </div>
    </div>
  )
}
