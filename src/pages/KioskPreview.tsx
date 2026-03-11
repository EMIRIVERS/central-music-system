import React from "react";
import { useNavigate } from "react-router-dom";
import { useRef, useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import simulationImg from "@/assets/kiosk-greenscreen.png";

// Coordenadas exactas del área verde (pixel scan sobre imagen 2752x1536)
const OVERLAY = { left: 0.335, top: 0.285, width: 0.329, height: 0.456 };

// Tamaño virtual al que renderiza el kiosk (como si fuera la pantalla del iPad)
const KIOSK_W = 1180;
const KIOSK_H = 820;

// Aspect ratio de la imagen: 2752:1536
const IMG_RATIO = 2752 / 1536;

type Hue = "FOCUS" | "1640 VIBE" | "CYBERPUNK" | "OFF" | null;

const HUE_STYLES: Record<Exclude<Hue, null>, React.CSSProperties> = {
  FOCUS: {
    background: `
      radial-gradient(ellipse 120% 90% at top,    rgba(90,180,255,0.85) 0%, transparent 70%),
      radial-gradient(ellipse 80%  110% at left,  rgba(90,180,255,0.65) 0%, transparent 70%),
      radial-gradient(ellipse 80%  110% at right, rgba(90,180,255,0.65) 0%, transparent 70%),
      radial-gradient(ellipse 100% 80% at bottom, rgba(90,180,255,0.4)  0%, transparent 65%),
      radial-gradient(ellipse 100% 100% at center,rgba(90,180,255,0.25) 0%, transparent 75%)
    `,
    mixBlendMode: "screen",
  },
  "1640 VIBE": {
    background: `
      radial-gradient(ellipse 80%  110% at left,  rgba(247,167,70,0.9)  0%, transparent 70%),
      radial-gradient(ellipse 80%  110% at right, rgba(247,167,70,0.9)  0%, transparent 70%),
      radial-gradient(ellipse 120% 80%  at top,   rgba(247,167,70,0.6)  0%, transparent 65%),
      radial-gradient(ellipse 100% 80%  at bottom,rgba(247,167,70,0.5)  0%, transparent 65%),
      radial-gradient(ellipse 100% 100% at center,rgba(247,130,30,0.35) 0%, transparent 75%)
    `,
    mixBlendMode: "screen",
  },
  CYBERPUNK: {
    background: `
      radial-gradient(ellipse 80%  110% at left,  rgba(180,0,255,0.85)  0%, transparent 70%),
      radial-gradient(ellipse 80%  110% at right, rgba(255,0,102,0.85)  0%, transparent 70%),
      radial-gradient(ellipse 120% 80%  at top,   rgba(120,0,200,0.55)  0%, transparent 65%),
      radial-gradient(ellipse 100% 80%  at bottom,rgba(200,0,150,0.45)  0%, transparent 65%),
      radial-gradient(ellipse 100% 100% at center,rgba(140,0,180,0.3)   0%, transparent 75%)
    `,
    mixBlendMode: "screen",
  },
  OFF: {
    background: "rgba(0,0,0,0.72)",
    mixBlendMode: "normal",
  },
};

export default function KioskPreview() {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState({ x: 1, y: 1 });

  const [activeHue, setActiveHue] = useState<Hue>(null);

  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.type === "ROOM_HUE") {
        setActiveHue(e.data.hue as Hue);
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  useEffect(() => {
    const update = () => {
      const el = containerRef.current;
      if (!el) return;
      const { width, height } = el.getBoundingClientRect();
      const overlayW = width * OVERLAY.width;
      const overlayH = height * OVERLAY.height;
      setScale({ x: overlayW / KIOSK_W, y: overlayH / KIOSK_H });
    };

    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        backgroundColor: "#000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Contenedor con aspect ratio 2752:1536 */}
      <div
        ref={containerRef}
        style={{
          position: "relative",
          width: `min(100vw, calc(100vh * ${IMG_RATIO}))`,
          height: `min(100vh, calc(100vw / ${IMG_RATIO}))`,
          maxWidth: "100vw",
          maxHeight: "100vh",
        }}
      >
        {/* Fotografía del iPad en pared */}
        <img
          src={simulationImg}
          alt="Kiosk en pared"
          style={{ width: "100%", height: "100%", objectFit: "fill", display: "block" }}
        />

        {/* Lighting overlay */}
        {activeHue && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              transition: "background 0.6s ease",
              zIndex: 1,
              ...HUE_STYLES[activeHue],
            }}
          />
        )}

        {/* Wrapper del overlay: posición y clip exactos del área verde */}
        <div
          style={{
            position: "absolute",
            left: `${OVERLAY.left * 100}%`,
            top: `${OVERLAY.top * 100}%`,
            width: `${OVERLAY.width * 100}%`,
            height: `${OVERLAY.height * 100}%`,
            overflow: "hidden",
            zIndex: 2,
          }}
        >
          {/* Iframe a tamaño nativo, escalado para encajar en el área del iPad */}
          <iframe
            src="/kiosk"
            title="Studio Kiosk"
            style={{
              width: KIOSK_W,
              height: KIOSK_H,
              border: "none",
              transformOrigin: "top left",
              transform: `scale(${scale.x}, ${scale.y})`,
              pointerEvents: "auto",
            }}
            scrolling="no"
          />
        </div>
      </div>

      {/* Botón volver */}
      <button
        onClick={() => navigate(-1)}
        style={{
          position: "fixed",
          top: 16,
          right: 16,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 16px",
          background: "rgba(0,0,0,0.6)",
          color: "#fff",
          border: "1px solid rgba(255,255,255,0.2)",
          cursor: "pointer",
          fontFamily: "monospace",
          fontSize: 11,
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          backdropFilter: "blur(8px)",
          zIndex: 60,
        }}
      >
        <ArrowLeft size={12} />
        VOLVER
      </button>
    </div>
  );
}
