import { motion } from "framer-motion";
import {
  Timer,
  ChevronRight,
  ShieldCheck,
  Calendar,
  CreditCard,
  Vault,
  Activity,
  Circle,
  ArrowUpRight,
  Zap,
  Clock,
  Box,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCurrentUser } from "@/hooks/useCurrentUser";

// ─── Mock data ────────────────────────────────────────────────────────────────

const SESSION = {
  studio: "ESTUDIO_UNO (VERDE)",
  targetMs: Date.now() + 2 * 3600_000 + 14 * 60_000 + 55_000,
};

const MEMBERSHIP = {
  status: "ACTIVA",
  hoursUsed: 28.5,
  hoursTotal: 40,
  renewDate: "01_ABR_2026",
  ref: "VH_VIP_8492",
};

const ORDERS = [
  { id: "ORD-014", concept: "MEZCLA PROFESIONAL", status: "EN_PROCESO" as const },
  { id: "ORD-013", concept: "MASTERIZACIÓN",      status: "ENTREGADO"  as const },
  { id: "ORD-011", concept: "GRABACIÓN VOZ",       status: "EN_PROCESO" as const },
];

const LOG_FEED = [
  { time: "18:04", event: "RESERVA_CONFIRMADA: ESTUDIO_UNO" },
  { time: "17:32", event: "VAULT_DOC_V2_CARGADO" },
  { time: "14:10", event: "MEMBRESÍA_SYNC_OK" },
];

const STATUS_COLOR: Record<"EN_PROCESO" | "ENTREGADO", string> = {
  EN_PROCESO: "#F7A746",
  ENTREGADO:  "#22c55e",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function pad(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function useCountdown(targetMs: number) {
  const [remaining, setRemaining] = useState(Math.max(0, targetMs - Date.now()));
  useEffect(() => {
    const id = setInterval(() => setRemaining(Math.max(0, targetMs - Date.now())), 1000);
    return () => clearInterval(id);
  }, [targetMs]);
  const totalSec = Math.floor(remaining / 1000);
  return {
    hh: pad(Math.floor(totalSec / 3600)),
    mm: pad(Math.floor((totalSec % 3600) / 60)),
    ss: pad(totalSec % 60),
  };
}

function useSystemTime() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now.toLocaleTimeString([], { hour12: false });
}

// ─── Shared primitives ────────────────────────────────────────────────────────

const SectionLabel = ({ children }: { children: string }) => (
  <p className="font-mono text-[9px] font-black tracking-[0.5em] uppercase text-muted-foreground italic">
    {children}
  </p>
);

const ModuleShell = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`border-2 border-border bg-background ${className}`}>
    {children}
  </div>
);

// ─── Module: T-MINUS ─────────────────────────────────────────────────────────

function TMinusModule({ navigate }: { navigate: ReturnType<typeof useNavigate> }) {
  const { hh, mm, ss } = useCountdown(SESSION.targetMs);
  return (
    <ModuleShell>
      <div className="px-6 pt-5 pb-2 flex items-center justify-between border-b border-border">
        <SectionLabel>MOD_001 // T_MINUS_SESSION</SectionLabel>
        <Timer className="h-3.5 w-3.5 text-accent" strokeWidth={2.5} />
      </div>
      <div className="px-6 py-6 space-y-5">
        {/* Countdown digits */}
        <div className="flex items-end gap-2 md:gap-4">
          {[{ val: hh, unit: "HRS" }, { val: mm, unit: "MIN" }, { val: ss, unit: "SEC" }].map(({ val, unit }, i) => (
            <div key={i} className="flex flex-col items-center flex-1">
              <motion.span
                key={val}
                initial={{ opacity: 0.4, y: -3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.15 }}
                className="font-display font-black italic tracking-tighter leading-none tabular-nums
                           text-[clamp(2.8rem,10vw,5.5rem)] text-foreground"
              >
                {val}
              </motion.span>
              <span className="font-mono text-[8px] font-black tracking-[0.4em] uppercase text-muted-foreground mt-1">
                {unit}
              </span>
            </div>
          ))}
        </div>

        {/* Studio tag */}
        <div className="flex items-center gap-3 border border-border bg-foreground/[0.03] px-4 py-3">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-mono text-[9px] font-black text-muted-foreground tracking-widest uppercase">
              ESTUDIO_ASIGNADO
            </p>
            <p className="font-mono text-sm font-black tracking-widest uppercase text-foreground truncate">
              {SESSION.studio}
            </p>
          </div>
          <Box className="h-4 w-4 text-muted-foreground/40" strokeWidth={1.5} />
        </div>

        {/* CTA */}
        <button
          onClick={() => navigate("/user/reservas")}
          className="w-full h-14 flex items-center justify-between px-6
                     bg-foreground text-background font-mono text-[11px] font-black tracking-[0.45em] uppercase
                     hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          ENTRAR_AL_ESTUDIO
          <ChevronRight className="h-5 w-5" strokeWidth={3} />
        </button>
      </div>
    </ModuleShell>
  );
}

// ─── Module: Membresía ────────────────────────────────────────────────────────

function MembershipModule() {
  const pct = Math.min(100, (MEMBERSHIP.hoursUsed / MEMBERSHIP.hoursTotal) * 100);
  const hoursLeft = (MEMBERSHIP.hoursTotal - MEMBERSHIP.hoursUsed).toFixed(1);
  return (
    <ModuleShell>
      <div className="px-6 pt-5 pb-2 flex items-center justify-between border-b border-border">
        <SectionLabel>MOD_002 // RESUMEN_MEMBRESÍA</SectionLabel>
        <ShieldCheck className="h-3.5 w-3.5 text-accent" strokeWidth={2} />
      </div>
      <div className="px-6 py-6 space-y-5">
        {/* Status */}
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 bg-accent animate-pulse" />
          <span className="font-mono text-[9px] font-black tracking-[0.4em] uppercase text-muted-foreground">ESTADO:</span>
          <span className="font-mono text-sm font-black tracking-widest uppercase text-accent">{MEMBERSHIP.status}</span>
        </div>

        {/* Hours */}
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] font-black tracking-widest uppercase text-muted-foreground mb-1">
              HRS_USADAS / LÍMITE
            </p>
            <p className="font-display font-black italic tracking-tighter leading-none text-foreground"
               style={{ fontSize: "clamp(1.8rem,6vw,2.8rem)" }}>
              {MEMBERSHIP.hoursUsed}
              <span className="text-muted-foreground" style={{ fontSize: "60%" }}> / {MEMBERSHIP.hoursTotal}</span>
            </p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="font-mono text-[9px] font-black tracking-widest uppercase text-muted-foreground">
              RESTANTES
            </p>
            <p className="font-display font-black italic tracking-tighter text-accent text-2xl">{hoursLeft} HR</p>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="h-2 w-full bg-border relative overflow-hidden">
            <motion.div
              className="absolute inset-y-0 left-0 bg-accent"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
            />
            <div className="absolute top-0 bottom-0 w-px bg-foreground/20" style={{ left: "75%" }} />
          </div>
          <div className="flex justify-between mt-1">
            <span className="font-mono text-[8px] text-muted-foreground tracking-widest uppercase">0</span>
            <span className="font-mono text-[8px] text-muted-foreground/40 tracking-widest uppercase">75%</span>
            <span className="font-mono text-[8px] text-muted-foreground tracking-widest uppercase">{MEMBERSHIP.hoursTotal} HRS</span>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center pt-1 border-t border-border">
          <p className="font-mono text-[9px] text-muted-foreground tracking-widest uppercase">
            REF: <span className="text-foreground/60">{MEMBERSHIP.ref}</span>
          </p>
          <p className="font-mono text-[9px] text-muted-foreground tracking-widest uppercase">
            REN: <span className="text-foreground font-black">{MEMBERSHIP.renewDate}</span>
          </p>
        </div>
      </div>
    </ModuleShell>
  );
}

// ─── Module: Pedidos ──────────────────────────────────────────────────────────

function OrdersModule({ navigate }: { navigate: ReturnType<typeof useNavigate> }) {
  return (
    <ModuleShell>
      <div className="px-6 pt-5 pb-2 flex items-center justify-between border-b border-border">
        <SectionLabel>MOD_003 // ESTADO_PEDIDOS</SectionLabel>
        <Activity className="h-3.5 w-3.5 text-accent" strokeWidth={2} />
      </div>
      <div className="px-6 py-5 space-y-4">
        <div className="space-y-px">
          {ORDERS.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between py-3 border-b border-border last:border-0 gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Circle
                  className="h-2.5 w-2.5 flex-shrink-0 fill-current"
                  style={{ color: STATUS_COLOR[order.status] }}
                  strokeWidth={0}
                />
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-black tracking-widest uppercase text-foreground truncate">
                    {order.concept}
                  </p>
                  <p className="font-mono text-[8px] text-muted-foreground tracking-widest uppercase">{order.id}</p>
                </div>
              </div>
              <span
                className="font-mono text-[8px] font-black tracking-widest uppercase flex-shrink-0 px-2 py-1 border"
                style={{ color: STATUS_COLOR[order.status], borderColor: STATUS_COLOR[order.status] + "55" }}
              >
                {order.status}
              </span>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => navigate("/user/pedidos")}
            className="h-11 border-2 border-border font-mono text-[9px] font-black tracking-[0.35em] uppercase
                       text-foreground hover:border-accent hover:text-accent transition-colors
                       flex items-center justify-center gap-2"
          >
            VER_PEDIDOS <ArrowUpRight className="h-3 w-3" strokeWidth={2.5} />
          </button>
          <button
            onClick={() => navigate("/user/pedidos?tab=confirmar")}
            className="h-11 bg-accent text-accent-foreground font-mono text-[9px] font-black tracking-[0.35em] uppercase
                       hover:bg-accent/90 transition-colors flex items-center justify-center gap-2"
          >
            CONFIRMAR <ArrowUpRight className="h-3 w-3" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </ModuleShell>
  );
}

// ─── Module: Quick Actions ────────────────────────────────────────────────────

function QuickActionsModule({ navigate }: { navigate: ReturnType<typeof useNavigate> }) {
  const actions = [
    { label: "RESERVAR", icon: Calendar,   path: "/user/reservas" },
    { label: "BÓVEDA",   icon: Vault,      path: "/user/vault" },
    { label: "PAGOS",    icon: CreditCard, path: "/user/pagos" },
  ];
  return (
    <ModuleShell>
      <div className="px-6 pt-5 pb-2 flex items-center justify-between border-b border-border">
        <SectionLabel>MOD_004 // ACCESOS_RÁPIDOS</SectionLabel>
      </div>
      <div className="p-4 grid grid-cols-3 gap-2">
        {actions.map(({ label, icon: Icon, path }) => (
          <button
            key={label}
            onClick={() => navigate(path)}
            className="aspect-square flex flex-col items-center justify-center gap-3
                       border-2 border-border bg-foreground/[0.02]
                       hover:border-accent hover:bg-accent/5 hover:text-accent transition-colors group"
          >
            <Icon className="h-5 w-5 text-muted-foreground group-hover:text-accent transition-colors" strokeWidth={1.5} />
            <span className="font-mono text-[8px] font-black tracking-[0.3em] uppercase text-muted-foreground group-hover:text-accent transition-colors">
              {label}
            </span>
          </button>
        ))}
      </div>
    </ModuleShell>
  );
}

// ─── Module: Log Feed ─────────────────────────────────────────────────────────

function LogModule() {
  return (
    <ModuleShell>
      <div className="px-6 pt-5 pb-2 flex items-center justify-between border-b border-border">
        <SectionLabel>MOD_005 // LOG_ACTIVIDAD</SectionLabel>
        <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
      </div>
      <div className="px-6 py-5 space-y-3">
        {LOG_FEED.map((entry, i) => (
          <div
            key={i}
            className="flex items-start gap-4 font-mono text-[10px]"
            style={{ opacity: 1 - i * 0.25 }}
          >
            <span className="text-accent font-black flex-shrink-0 tracking-widest">{entry.time}</span>
            <span className="text-muted-foreground uppercase tracking-widest font-black">→ {entry.event}</span>
          </div>
        ))}
      </div>
    </ModuleShell>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function UserDashboard() {
  const { displayName } = useCurrentUser();
  const navigate = useNavigate();
  const systemTime = useSystemTime();
  const nameParts = displayName.trim().split(/\s+/);
  const nameFirst = nameParts[0] ?? displayName;
  const nameRest  = nameParts.slice(1).join(" ") || "";

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">

      {/* Grid bg */}
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.025] z-0"
        style={{
          backgroundSize: "32px 32px",
          backgroundImage:
            "linear-gradient(to right,hsl(var(--foreground)/1) 1px,transparent 1px)," +
            "linear-gradient(to bottom,hsl(var(--foreground)/1) 1px,transparent 1px)",
        }}
      />

      <div className="relative z-10 p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6">

        {/* ── TOP BAR ──────────────────────────────────────────── */}
        <header className="border-2 border-border bg-background px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="h-3.5 w-3.5 text-accent fill-accent" />
            <span className="font-mono text-[9px] font-black tracking-[0.5em] uppercase text-muted-foreground hidden sm:block">
              CORE_ENGINE // VIP_ACCESS
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-2">
              <Clock className="h-3 w-3 text-muted-foreground" strokeWidth={1.5} />
              <span className="font-mono text-[10px] font-black tracking-widest text-muted-foreground tabular-nums">
                {systemTime}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-1.5 w-1.5 bg-accent animate-pulse" />
              <span className="font-mono text-[10px] font-black tracking-widest uppercase text-foreground">
                {nameFirst}{nameRest ? ` ${nameRest}` : ""}
              </span>
            </div>
          </div>
        </header>

        {/* ── MOBILE: columna única ─────────────────────────────
            ── DESKTOP: grid 2 columnas ──────────────────────── */}

        {/* === MOBILE LAYOUT (< lg): todos apilados === */}
        <div className="flex flex-col gap-4 lg:hidden">
          <TMinusModule navigate={navigate} />
          <MembershipModule />
          <OrdersModule navigate={navigate} />
          <QuickActionsModule navigate={navigate} />
          <LogModule />
        </div>

        {/* === DESKTOP LAYOUT (≥ lg): 2 columnas === */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-6">

          {/* LEFT col — 8/12 */}
          <div className="col-span-8 flex flex-col gap-6">
            {/* Hero T-MINUS — full width en esta columna */}
            <TMinusModule navigate={navigate} />

            {/* Membresía + Pedidos en fila */}
            <div className="grid grid-cols-2 gap-6">
              <MembershipModule />
              <OrdersModule navigate={navigate} />
            </div>
          </div>

          {/* RIGHT col — 4/12 */}
          <div className="col-span-4 flex flex-col gap-6">
            <QuickActionsModule navigate={navigate} />
            <LogModule />

            {/* Relleno decorativo: stats inline */}
            <div className="border-2 border-border bg-background">
              <div className="px-6 pt-5 pb-2 border-b border-border">
                <SectionLabel>SYS_STATUS // ONLINE</SectionLabel>
              </div>
              <div className="px-6 py-5 space-y-3">
                {[
                  { label: "MEMBRESÍA_REF", val: MEMBERSHIP.ref },
                  { label: "PLAN_ACTIVO",   val: "VIP_FULL_40H" },
                  { label: "PORTAL_VER",    val: "V_2.1.0" },
                ].map(({ label, val }) => (
                  <div key={label} className="flex justify-between items-center border-b border-border pb-3 last:border-0 last:pb-0">
                    <span className="font-mono text-[9px] font-black tracking-widest uppercase text-muted-foreground">{label}</span>
                    <span className="font-mono text-[9px] font-black tracking-widest uppercase text-foreground">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        <div className="h-4" />
      </div>
    </div>
  );
}
