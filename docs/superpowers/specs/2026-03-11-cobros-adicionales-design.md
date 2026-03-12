# Sistema de Cobros Adicionales — Diseño
**Fecha:** 2026-03-11
**Producto:** 1640 Estudio — Studio Management Platform
**Módulos afectados:** `Finanzas` (admin), `UserPagos` (portal artista)

---

## Contexto

El sistema actual maneja únicamente facturas de membresía con datos mock. Se requiere evolucionar a un sistema de cobros real que soporte:
- Cargos adicionales a membresías (servicios extra)
- Tres métodos de pago: Stripe (mock), SPEI, Efectivo
- Registro completo de pagos offline
- Vista del artista en su portal

El admin crea todos los cargos. Los artistas los visualizan pero no los generan.

---

## Enfoque Elegido

**Opción C — Finanzas unificada con tipos de cargo.** Toda la gestión financiera (membresías + cargos adicionales) vive en `/finanzas`. Sin nueva ruta ni nuevo ítem en sidebar.

---

## Modelo de Datos

Archivo: `src/lib/finanzasStore.ts`

```ts
type ChargeType = "MEMBRESÍA" | "CARGO_ADICIONAL"
type PaymentMethod = "STRIPE" | "SPEI" | "EFECTIVO"
type ChargeStatus = "PAGADO" | "PENDIENTE" | "VENCIDO"

interface ChargeItem {
  description: string
  quantity: number
  unitPrice: number
  total: number
}

interface AuditEntry {
  date: string
  action: string
  user: string
}

interface Charge {
  id: string                    // "CHG-001", "MBR-001"
  type: ChargeType
  client: string
  concept: string               // libre o preset
  amount: number
  status: ChargeStatus
  date: string                  // ISO: fecha de emisión
  dueDate?: string              // ISO: fecha de vencimiento
  paymentMethod?: PaymentMethod // registrado al confirmar pago
  stripeLink?: string           // mock URL
  stripeTransactionId?: string
  speiReference?: string
  speiClabe?: string
  speiBank?: string
  receivedBy?: string           // efectivo: quién recibió
  items: ChargeItem[]
  history: AuditEntry[]
  notes?: string
}
```

### Presets de industria (conceptos adicionales)

Los siguientes conceptos aparecen como opciones rápidas al crear un cargo adicional, más opción `OTRO (LIBRE)`:

1. Horas extra de sala / Renta adicional de espacio
2. Ingeniero de sonido Sr.
3. Ingeniero de sonido Jr.
4. Músico de sesión
5. Mezcla profesional
6. Masterización
7. Invitados adicionales (fuera de membresía)
8. Renta de equipo especial (sintetizador, pedalera, etc.)
9. Grabación de podcast / Sesión de voz
10. Producción / Arreglos musicales
11. Material de consumo (cuerdas, baquetas, picks…)
12. Acceso extendido (fuera de horario membresía)
13. Sesión fotográfica / Videoclip en estudio
14. Backup / Archivo digital de proyecto
15. OTRO (campo libre)

---

## Admin — `Finanzas.tsx`

### KPIs (fila superior) — 4 métricas

| Posición | Label | Valor |
|----------|-------|-------|
| 1 | MRR (MEMBRESÍAS) | Suma membresías PAGADAS este mes |
| 2 | CARGOS ADICIONALES MTD | Suma cargos adicionales PAGADOS este mes |
| 3 | CUENTAS POR COBRAR | Total PENDIENTE + VENCIDO (todos los tipos) |
| 4 | TOP ESTUDIO MTD | Se mantiene igual |

### Tabs de filtro

```
PENDIENTES | MEMBRESÍAS | CARGOS ADICIONALES | TODOS
```

### Lista unificada

Cada fila agrega un badge de tipo antes del status:
- `MEMBRESÍA` → `border-primary/20 text-primary bg-primary/5`
- `CARGO` → `border-accent/20 text-accent bg-accent/5`

### Botón header

`NUEVO CARGO` (renombrado desde `NUEVA COTIZACIÓN`) → abre Sheet de creación.

### Sheet "Nuevo Cargo"

Campos en orden:
1. **Artista** — `Select` con todos los miembros activos
2. **Concepto** — `Select` con 15 presets; si elige `OTRO` aparece `Input` de texto libre
3. **Monto** — `Input` numérico (MXN), sin IVA (se calcula aparte opcionalmente)
4. **Método de cobro preferido** — 3 botones toggle: `STRIPE` / `SPEI` / `EFECTIVO`
5. **Fecha de vencimiento** — `Input` tipo date
6. **Notas internas** — `Textarea`

Al guardar: `status = "PENDIENTE"`, `type = "CARGO_ADICIONAL"`, aparece en lista.

### Sheet "Detalle de Cargo" — sección de pago contextual

Al cambiar status a `PAGADO`, se expande una sección basada en `paymentMethod`:

**STRIPE (mock)**
- Botón `GENERAR LINK DE PAGO` → genera `https://pay.stripe.com/mock/{id}`
- Campo `ID de transacción Stripe` para pegar la confirmación

**SPEI**
- Campo `Referencia SPEI`
- Campo `CLABE origen`
- Campo `Banco emisor`

**EFECTIVO**
- Campo `Recibido por` (staff)
- Campo `Fecha de recepción`
- Campo `Notas del recibo`

Todos los cambios se registran en `history` (audit log) con timestamp + usuario.

---

## Artist Portal — `UserPagos.tsx`

### Header KPIs

- Si no hay saldo pendiente: badge verde `AL CORRIENTE`
- Si hay saldo pendiente: monto total en naranja/rojo `SALDO PENDIENTE: $X,XXX`
- `PRÓXIMO COBRO` → fecha y monto del siguiente cargo de membresía

### Bloque "Plan Activo"

Igual al actual: nombre del plan, monto mensual, próxima fecha, barra de progreso del ciclo.

### Lista de cargos (membresías + adicionales unificados)

- Ordenados por fecha descendente
- Badge por tipo: `MEMBRESÍA` / `CARGO ADICIONAL`
- Status: `PAGADO` / `PENDIENTE` / `VENCIDO`
- Concepto, monto, fecha de emisión

**Acciones inline por status + método:**
- `PENDIENTE` + `STRIPE` → botón `PAGAR AHORA →` (mock link)
- `PENDIENTE` + `SPEI` o `EFECTIVO` → texto `COORDINAR CON STAFF` + icono WhatsApp (link mock `https://wa.me/...`)
- `PAGADO` → sin acción, solo icono check

**Sheet de detalle (solo lectura):**
- Click en cualquier fila abre un Sheet
- Muestra: concepto, desglose de items, método de pago, status, fecha
- Sin campos editables (el artista no puede modificar nada)

### Footer fiscal

Se mantiene igual: "¿Requieres factura? Configura tu RFC" con botón `CONFIGURAR CFDI`.

---

## Archivos a Crear / Modificar

| Archivo | Acción |
|---------|--------|
| `src/lib/finanzasStore.ts` | CREAR — store mock con Charge[], presets, helpers |
| `src/pages/Finanzas.tsx` | MODIFICAR — KPIs x4, tabs, nuevo cargo sheet, payment detail |
| `src/pages/user/UserPagos.tsx` | REESCRIBIR — nuevo diseño completo |

## Archivos NO tocados

- `App.tsx` — sin cambios de rutas
- `AppSidebar.tsx` — sin nuevos ítems
- Todos los componentes de booking — sin cambios

---

## Restricciones de Diseño

- **Brutalista Moderno**: sin `border-radius`, sin sombras, sin cards flotantes
- **Fuentes**: `font-display` (BB Torso Pro) para headings, `font-mono` (Apercu Mono Pro) para labels/data
- **Colores via CSS vars**: `bg-background`, `text-foreground`, `text-accent`, `text-muted-foreground`, `border-border`
- **Coherente light/dark**: 0 colores hardcodeados excepto donde html-to-image lo requiera
- **framer-motion**: `initial={{ opacity: 0, y: 8 }}` en entradas, staggerChildren en listas
- **Stripe**: solo mock — no SDK real, no webhooks

---

## Criterios de Éxito

1. Admin puede crear un cargo adicional en < 30 segundos
2. Al marcar como pagado, el método determina los campos a llenar — nada queda sin registrar
3. Audit log refleja cada acción con timestamp y operador
4. Artista ve todos sus cargos (membresía + adicionales) en su portal
5. Artistas con método STRIPE ven botón de pago; SPEI/Efectivo ven cómo coordinar
6. KPIs del admin reflejan separación MRR vs ingresos adicionales
7. Light mode y dark mode sin anomalías visuales
