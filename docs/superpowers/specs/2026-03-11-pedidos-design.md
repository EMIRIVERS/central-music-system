# Sistema de Pedidos — Design Specification

**Date:** 2026-03-11
**Status:** Approved
**Design System:** 1640 — Brutalista Moderno

---

## 1. Overview

An Amazon/Rappi-style order tracking system for music production services (mastering, mixing, recording, etc.). Admin manages workflow and advances order status; artists track progress and confirm final delivery. Independent from the billing system, with optional links to existing charges.

**Goal:** Give artists a premium, impeccable order-tracking experience that mirrors the clarity of consumer-grade delivery apps, while giving admins full workflow control.

---

## 2. Data Model

### OrderStatus Lifecycle

```
SOLICITADO → RECIBIDO → EN_PROCESO → ENTREGADO → COMPLETADO
                                                        ↑
                                              Artist confirms receipt

Any state → CANCELADO (admin only)
```

- **SOLICITADO** — Order created, awaiting acknowledgment
- **RECIBIDO** — Admin confirmed receipt and scope
- **EN_PROCESO** — Active production work underway
- **ENTREGADO** — Admin has delivered final files
- **COMPLETADO** — Artist confirmed receipt ← artist's one action
- **CANCELADO** — Terminal, admin-only

### Order Interface

```typescript
export type OrderStatus =
  | "SOLICITADO"
  | "RECIBIDO"
  | "EN_PROCESO"
  | "ENTREGADO"
  | "COMPLETADO"
  | "CANCELADO";

export interface OrderEvent {
  status: OrderStatus;
  date: string;       // ISO string
  actor: "admin" | "artist";
  note?: string;      // Admin delivery notes, etc.
}

export interface Order {
  id: string;              // "ORD-001", "ORD-002", etc.
  client: string;          // Artist name (matches finanzasStore client)
  concept: string;         // "Mastering álbum completo", etc.
  description?: string;    // Optional longer description
  assignedTo?: string;     // Producer/engineer (artist or external)
  status: OrderStatus;
  createdAt: string;       // ISO string
  dueDate?: string;        // ISO string (optional deadline)
  chargeId?: string;       // Optional link to finanzasStore charge (e.g., "CHG-001")
  deliveryNote?: string;   // Admin's final delivery message
  timeline: OrderEvent[];  // Full audit trail
  notes?: string;          // Internal admin notes
}
```

### Persistence

- **localStorage key:** `"1640_orders"`
- **Pattern:** Same two-function approach as finanzasStore:
  - `loadOrders()` — returns `[...SEED_ORDERS]` when key absent (reads/display)
  - `loadStoredOrders()` — returns `[]` when key absent (writes, prevents test pollution)
- **Seed data:** 3–4 orders in various states for Octavio Cuadras and other artists

### Analytics Helpers

```typescript
getActiveCount(): number           // SOLICITADO | RECIBIDO | EN_PROCESO | ENTREGADO
getCompletedMTD(): number          // COMPLETADO within current month
getOverdueCount(): number          // active orders where dueDate < today
getOrdersByClient(client): Order[] // All orders for a specific artist
```

---

## 3. Admin Page — `/pedidos`

### Header

```
[PEDIDOS]                                [+ NUEVO PEDIDO]
3 KPIs: EN PROCESO | ENTREGADOS MTD | CON RETRASO
```

KPIs styled as compact cards in the existing brutalist grid pattern (matching Finanzas.tsx).

### Order List Tabs

Four tabs: **ACTIVOS** · **COMPLETADOS** · **CANCELADOS** · **TODOS**

Each row shows:
- `ORD-001` badge (monospace, muted border)
- **Concept** (bold) + client name (muted)
- 5-dot progress visualization (filled dots for reached states, outlined for future)
- Due date if set (red if overdue)
- Current status badge
- → chevron to open detail Sheet

### 5-Dot Progress Visualization

```
● ● ● ○ ○
SOLICITADO → RECIBIDO → EN_PROCESO → ENTREGADO → COMPLETADO
```

Dots: filled `bg-foreground` for reached states, outlined `border-border` for future. Connected by a thin line. Compact enough to live inline in the list row.

### NUEVO PEDIDO Sheet

Fields:
1. **Cliente** — text input (artist name)
2. **Concepto** — text input ("Mastering álbum completo")
3. **Descripción** — optional textarea
4. **Asignado a** — optional text input (producer/engineer)
5. **Fecha límite** — optional date picker
6. **Vincular a cobro** — optional text input (charge ID, e.g., "CHG-003")

Creates order with status `SOLICITADO` and first timeline event.

### Order Detail Sheet

Opens from row click. Shows:

**Header:** `ORD-001 · CONCEPT` + status badge + CANCELAR PEDIDO button (destructive, admin only)

**Body:**
- Client, Assigned To, Due date
- Optional charge link (if `chargeId` set, shows the linked charge)
- **Vertical timeline** — chronological list of `OrderEvent[]`, each showing:
  - Status icon/dot
  - Date + actor badge (ADMIN / ARTISTA)
  - Note if present
- **AVANZAR ESTADO** button — advances to next logical status
  - SOLICITADO → RECIBIDO → EN_PROCESO → ENTREGADO
  - Disabled at ENTREGADO (artist must confirm), COMPLETADO, CANCELADO
  - When advancing to ENTREGADO: textarea prompt for delivery note
- **Nota interna** — admin-only notes field (not visible to artist)

---

## 4. Artist Page — `/user/pedidos`

### Header

```
MIS PEDIDOS
[N pedidos activos badge if any]
```

### Order List

Same tab structure: **ACTIVOS** · **COMPLETADOS** · **CANCELADOS** · **TODOS** (optional, can default to ACTIVOS)

Each row:
- `ORD-001` badge
- **Concept** + date range (createdAt → dueDate if set)
- 5-dot progress visualization (same component as admin)
- Status badge
- **CONFIRMAR RECEPCIÓN** button — only visible when `status === "ENTREGADO"`

### Detail Sheet (read-only)

Opens from row click. Shows:

**Header:** `ORD-001 · CONCEPT` + status badge

**Body:**
- Concept, created date, due date
- Optional charge link (shows concept from linked charge if found)
- **Delivery note** prominently displayed when status is ENTREGADO or COMPLETADO
- **Vertical timeline** — same component as admin but actor labels are ESTUDIO / TÚ
- **CONFIRMAR RECEPCIÓN** button at bottom — only when `status === "ENTREGADO"`
  - On confirm: advances to COMPLETADO, adds timeline event `{ status: "COMPLETADO", actor: "artist" }`
  - After confirm: button replaced with COMPLETADO badge

### No admin-only fields

Artists do not see: internal notes, assigned engineer, charge link details.

---

## 5. Navigation

### AppSidebar.tsx — Admin Section

Add between FINANZAS and VAULT (or wherever the admin nav items are ordered):

```tsx
{ title: "PEDIDOS", url: "/pedidos", icon: Package }
```

### AppSidebar.tsx — Artist Section (userNavItems)

Add between PAGOS and MIS DOCS:

```tsx
{ title: "PEDIDOS", url: "/user/pedidos", icon: Package }
```

### App.tsx Routes

```tsx
<Route path="/pedidos" element={<Pedidos />} />
<Route path="/user/pedidos" element={<UserPedidos />} />
```

---

## 6. Shared Components

### OrderProgressDots

A compact reusable component used in both list rows and detail sheets:

```tsx
<OrderProgressDots status={order.status} />
```

Renders 5 dots (SOLICITADO · RECIBIDO · EN_PROCESO · ENTREGADO · COMPLETADO) with connecting line. CANCELADO shows all dots outlined with a strike-through treatment. Size: `size="sm"` for list rows, `size="lg"` for detail sheets.

### OrderStatusBadge

Maps `OrderStatus` to a styled badge:
- SOLICITADO → muted/outlined
- RECIBIDO → blue-ish muted
- EN_PROCESO → accent (yellow)
- ENTREGADO → indigo/purple muted
- COMPLETADO → emerald-500 (matches PAGADO in finanzasStore)
- CANCELADO → destructive/red muted

---

## 7. Design Constraints

- **Font:** BB Torso Pro (`font-display`) for headings, Apercu Mono Pro (`font-mono`) for IDs and badges
- **Radius:** `--radius: 0px` (no border radius anywhere)
- **Colors:** CSS variables only — `bg-background`, `text-foreground`, `text-accent`, `text-muted-foreground`, `border-border`
- **Green:** `emerald-500` only for COMPLETADO/PAGADO states
- **Animations:** `framer-motion` — `initial={{ opacity: 0, y: 8 }}`, `staggerChildren`, `delayChildren`
- **Pattern parity:** Finanzas.tsx as the reference implementation for Sheet patterns, KPI cards, and tab structure

---

## 8. File Structure

| File | Action | Responsibility |
|------|--------|----------------|
| `src/lib/ordersStore.ts` | CREATE | Types, seed data, localStorage CRUD, analytics helpers |
| `src/lib/ordersStore.test.ts` | CREATE | Vitest unit tests (same pattern as finanzasStore.test.ts) |
| `src/pages/Pedidos.tsx` | CREATE | Admin order management page |
| `src/pages/user/UserPedidos.tsx` | CREATE | Artist order portal page |
| `src/components/AppSidebar.tsx` | MODIFY | Add PEDIDOS to both admin and user nav sections |
| `src/App.tsx` | MODIFY | Add `/pedidos` and `/user/pedidos` routes |
