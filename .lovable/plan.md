

## Sistema de Gestión 1640 — Casa Creativa

Un sistema interno de gestión para la casa creativa 1640, siguiendo al 100% la dirección visual del brief: tipografía Roboto Mono + Source Sans Pro, paleta de Blanco Hueso / Azul Eléctrico (#0052FF) / Casi Negro (#1D1D1D), layout con sidebar fija de navegación, tarjetas con sombra nítida, y el "foco activo" como momento distintivo.

---

### Fase 1: Identidad Visual y Layout Base

- **Tema visual completo**: Implementar la paleta (fondo #F8F7F4, contenedores #FFFFFF, texto #1D1D1D, acento #0052FF, gris #6B7280), tipografías Roboto Mono (títulos/UI) y Source Sans Pro (cuerpo), sombras nítidas sin gradientes
- **Layout principal**: Sidebar fija de navegación (240px, fondo #E5E7EB) con texto + iconos siempre etiquetados. Secciones: Miembros, Reservas, Eventos, Equipamiento, Configuración
- **Componente de "foco activo"**: Al enfocar un input, toda la tarjeta contenedora recibe borde azul y sombra expandida
- **Grilla de 8px** estricta en todo el sistema

### Fase 2: Autenticación y Roles (Lovable Cloud / Supabase)

- **Login** para equipo administrativo y miembros con email/contraseña
- **Roles**: `admin` y `member` en tabla separada `user_roles`
- **Perfiles**: tabla `profiles` con nombre, teléfono, rol artístico, foto
- Navegación y vistas condicionadas por rol (admin ve todo, miembro ve su portal)

### Fase 3: Módulo de Miembros

- **Lista de miembros** (tabla limpia, máx 50 activos) con nombre, perfil artístico, estado (activo/inactivo/pendiente), fecha de ingreso, horas consumidas del mes
- **Ficha de miembro**: datos de contacto, historial de reservas, estado de pago (manual: pagado/pendiente/vencido), notas internas
- **Alta de miembro**: formulario en bloques semánticos (datos personales / datos artísticos / membresía)
- **Dashboard admin**: 3-4 métricas clave en texto grande — Miembros activos, Lugares disponibles, Pagos pendientes, Horas de estudio usadas este mes

### Fase 4: Módulo de Reservas de Estudio

- **Calendario semanal** de cabinas y espacios (vista por espacio y por día)
- **Reserva**: seleccionar espacio, fecha, horario. Validación automática de las 40 horas mensuales por miembro
- **Espacios configurables**: cabinas de grabación, salas de juntas, lounge, galería — cada uno con nombre, capacidad y equipamiento asociado
- **Vista miembro**: solo puede ver disponibilidad y sus propias reservas. Puede solicitar reserva
- **Vista admin**: ve todas las reservas, puede asignar, cancelar, y ver ocupación general

### Fase 5: Módulo de Eventos y Programas

- **Lista de eventos**: showcases, residencias, workshops, listening sessions
- **Crear evento**: nombre, tipo, fecha/hora, capacidad, descripción, ubicación dentro de la casa
- **Asistencia**: lista de asistentes (miembros + invitados externos), confirmación
- **Calendario de eventos**: vista mensual integrada
- **Vista miembro**: puede ver eventos próximos y confirmar asistencia

### Fase 6: Módulo de Inventario de Equipamiento

- **Catálogo de equipamiento** organizado por categoría: Interfaces de Audio, Controladores MIDI, Sintetizadores, Micrófonos, Monitores, Instrumentos, Procesadores de Efectos
- **Ficha de equipo**: nombre, marca, modelo, número de serie, estado (disponible/en uso/en mantenimiento), espacio asignado
- **Asociación equipo-espacio**: qué equipos están en cada cabina/sala
- **Historial de mantenimiento**: registro de notas por equipo

