import { useState, useEffect } from "react";
import { motion } from "framer-motion";

export default function StudioKiosk() {
  const [timeLeft, setTimeLeft] = useState(3 * 3600 + 45 * 60); // 03:45:00 in seconds
  const [activeDoorStatus, setActiveDoorStatus] = useState<"OPEN" | "COLLAB" | "DND">("COLLAB");
  const [activeAtmosphere, setActiveAtmosphere] = useState<"FOCUS" | "1640 VIBE" | "CYBERPUNK" | "OFF">("1640 VIBE");

  // Timer logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Mock Handlers
  const handleDoorStatus = (status: "OPEN" | "COLLAB" | "DND") => {
    setActiveDoorStatus(status);
    console.log(`Mock: Puerta cambiada a [${status}]`);
  };

  const handleAtmosphere = (preset: "FOCUS" | "1640 VIBE" | "CYBERPUNK" | "OFF") => {
    setActiveAtmosphere(preset);
    window.parent.postMessage({ type: "ROOM_HUE", hue: preset }, "*");
    console.log(`Mock: Luces cambiadas a [${preset}]`);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#000b13] text-white overflow-hidden selection:bg-[#1036e7] selection:text-white">
      {/* 1. Header (Info del Artista) */}
      <header className="flex justify-between items-center px-12 py-8 border-b border-[#DDDDDD]/20 shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-[14px] font-sans font-bold tracking-[0.2em] uppercase text-[#DDDDDD]/70">
            STUDIO A // SESIÓN EN CURSO
          </span>
          {/* Blinking Dot */}
          <motion.div
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-2.5 h-2.5 rounded-full bg-[#f7a746]"
          />
        </div>
        <div className="text-[20px] font-sans font-bold tracking-[0.1em] uppercase">
          ARTIST X
        </div>
      </header>

      {/* 2. Centro (Cronómetro Activo) */}
      <main className="flex-1 flex items-center justify-center relative">
        <div className="text-[clamp(8rem,15vw,20rem)] font-mono font-bold leading-none tracking-tighter tabular-nums">
          {formatTime(timeLeft)}
        </div>
        {/* Optical Center Marker (Subtle crosshair) */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-10">
          <div className="w-[1px] h-32 bg-white absolute" />
          <div className="h-[1px] w-32 bg-white absolute" />
        </div>
      </main>

      {/* 3. Footer Dividido (Controles IoT - Mock) */}
      <footer className="h-[35vh] flex shrink-0 border-t border-[#DDDDDD]/20">
        
        {/* Izquierda: Semáforo de Puerta */}
        <div className="flex-1 flex flex-col border-r border-[#DDDDDD]/20 p-8 pt-6">
          <h2 className="text-[12px] font-sans tracking-[0.2em] text-[#DDDDDD]/50 mb-6 uppercase">
            DOOR STATUS
          </h2>
          <div className="flex-1 flex flex-col gap-4 justify-center">
            
            <button
              onClick={() => handleDoorStatus("OPEN")}
              className={`w-full h-16 border flex items-center justify-center text-[18px] font-sans font-bold tracking-[0.15em] transition-colors ${
                activeDoorStatus === "OPEN"
                  ? "border-green-500 text-green-500 bg-green-500/5"
                  : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
              }`}
            >
              OPEN
            </button>
            <button
              onClick={() => handleDoorStatus("COLLAB")}
              className={`w-full h-16 border flex items-center justify-center text-[18px] font-sans font-bold tracking-[0.15em] transition-colors ${
                activeDoorStatus === "COLLAB"
                  ? "border-[#f7a746] text-[#f7a746] bg-[#f7a746]/5"
                  : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
              }`}
            >
              COLLAB
            </button>
            <button
              onClick={() => handleDoorStatus("DND")}
              className={`w-full h-16 border flex items-center justify-center text-[18px] font-sans font-bold tracking-[0.15em] transition-colors ${
                activeDoorStatus === "DND"
                  ? "border-red-500 text-red-500 bg-red-500/5"
                  : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
              }`}
            >
              DO NOT ENTER
            </button>

          </div>
        </div>

        {/* Derecha: Atmósfera */}
        <div className="flex-1 flex flex-col p-8 pt-6">
          <h2 className="text-[12px] font-sans tracking-[0.2em] text-[#DDDDDD]/50 mb-6 uppercase">
            ROOM HUE
          </h2>
          <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-4">
            
            <button
              onClick={() => handleAtmosphere("FOCUS")}
              className={`border flex items-center justify-center text-[16px] font-sans font-bold tracking-[0.1em] transition-colors ${
                activeAtmosphere === "FOCUS"
                  ? "border-[#1036e7] text-[#1036e7] bg-[#1036e7]/5"
                  : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
              }`}
            >
              FOCUS
            </button>
            <button
              onClick={() => handleAtmosphere("1640 VIBE")}
              className={`border flex items-center justify-center text-[16px] font-sans font-bold tracking-[0.1em] transition-colors ${
                activeAtmosphere === "1640 VIBE"
                  ? "border-[#1036e7] text-[#1036e7] bg-[#1036e7]/5"
                  : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
              }`}
            >
              1640 VIBE
            </button>
            <button
              onClick={() => handleAtmosphere("CYBERPUNK")}
              className={`border flex items-center justify-center text-[16px] font-sans font-bold tracking-[0.1em] transition-colors ${
                activeAtmosphere === "CYBERPUNK"
                  ? "border-[#1036e7] text-[#1036e7] bg-[#1036e7]/5"
                  : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
              }`}
            >
              CYBERPUNK
            </button>
            <button
              onClick={() => handleAtmosphere("OFF")}
              className={`border flex items-center justify-center text-[16px] font-sans font-bold tracking-[0.1em] transition-colors ${
                activeAtmosphere === "OFF"
                  ? "border-[#1036e7] text-[#1036e7] bg-[#1036e7]/5"
                  : "border-[#DDDDDD]/20 text-[#DDDDDD]/50 hover:border-[#DDDDDD]/40 hover:text-white"
              }`}
            >
              OFF
            </button>

          </div>
        </div>

      </footer>
    </div>
  );
}
