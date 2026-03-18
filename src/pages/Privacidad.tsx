import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import logo1640 from "@/assets/logo-1640.png";
import { EtherealShadow } from "@/components/ui/etheral-shadow";

const sections = [
  {
    id: "01",
    title: "DATOS RECOLECTADOS",
    content: [
      {
        subtitle: "DATOS DE PERFIL",
        body: "Recolectamos información que usted proporciona directamente al crear y gestionar su cuenta: nombre completo, dirección de correo electrónico, número de teléfono de contacto y rol dentro de la plataforma (artista, productor, ingeniero de sonido u otro). Esta información es necesaria para la operación del sistema de gestión interna.",
      },
      {
        subtitle: "DATOS DE RESERVAS Y SESIONES",
        body: "Registramos los datos asociados a cada reserva de estudio: espacio solicitado, fechas y horarios, duración de la sesión, técnico o ingeniero asignado, notas de producción y estado de confirmación. Estos datos constituyen el núcleo operativo de la plataforma y son conservados como historial de actividad.",
      },
      {
        subtitle: "DATOS DE USO",
        body: "Recopilamos información técnica generada automáticamente durante el uso de la plataforma: dirección IP, tipo de navegador, sistema operativo, páginas visitadas y marcas de tiempo de acceso. Estos datos se utilizan exclusivamente para diagnóstico técnico y seguridad del sistema.",
      },
    ],
  },
  {
    id: "02",
    title: "USO DE DATOS",
    content: [
      {
        subtitle: "FINALIDADES DEL TRATAMIENTO",
        body: "Sus datos personales son utilizados para: (a) autenticar su acceso al sistema y gestionar su sesión; (b) procesar, confirmar y registrar reservas de salas y sesiones de estudio; (c) facilitar la comunicación interna entre artistas, técnicos y administración; (d) generar reportes de actividad y métricas operativas; (e) cumplir con obligaciones legales y contractuales aplicables.",
      },
      {
        subtitle: "BASE LEGAL",
        body: "El tratamiento de sus datos se fundamenta en: la ejecución del contrato de servicio suscrito con Resonancia Cultural, el cumplimiento de obligaciones legales, y el interés legítimo en la operación segura y eficiente del estudio. Cuando sea requerido por la normativa aplicable, solicitaremos su consentimiento expreso.",
      },
      {
        subtitle: "DECISIONES AUTOMATIZADAS",
        body: "No realizamos perfiles automatizados ni tomamos decisiones que le afecten significativamente basadas únicamente en tratamiento automatizado de sus datos personales.",
      },
    ],
  },
  {
    id: "03",
    title: "ALMACENAMIENTO Y SEGURIDAD",
    content: [
      {
        subtitle: "UBICACIÓN Y RETENCIÓN",
        body: "Sus datos son almacenados en servidores seguros administrados por Supabase (véase sección de Terceros). Conservamos los datos de perfil mientras su cuenta permanezca activa. Los registros de reservas y sesiones son conservados durante un mínimo de 5 años por razones contables y legales. Los datos de uso técnico se eliminan automáticamente a los 90 días.",
      },
      {
        subtitle: "MEDIDAS DE SEGURIDAD",
        body: "Implementamos medidas técnicas y organizativas adecuadas para proteger sus datos: cifrado en tránsito mediante TLS/HTTPS, cifrado en reposo en la base de datos, control de acceso por roles (RBAC), autenticación segura y auditorías periódicas de acceso. Ningún sistema es 100% infalible; en caso de brecha de seguridad que afecte sus datos, le notificaremos según lo exige la normativa aplicable.",
      },
      {
        subtitle: "PAGOS Y DATOS FINANCIEROS",
        body: "Resonancia Cultural no almacena números de tarjetas de crédito ni débito, ni datos bancarios completos en sus propios servidores. El procesamiento de pagos se realiza a través de proveedores certificados PCI-DSS. Únicamente conservamos registros de transacciones (monto, fecha, concepto) para efectos contables y de seguimiento de cobros.",
      },
    ],
  },
  {
    id: "04",
    title: "TERCEROS Y SUBENCARGADOS",
    content: [
      {
        subtitle: "SUPABASE",
        body: "La plataforma utiliza Supabase (Supabase Inc.) como proveedor de base de datos, autenticación y almacenamiento de archivos. Supabase actúa como encargado del tratamiento bajo los términos de su Data Processing Agreement (DPA), el cual cumple con los estándares GDPR. Sus servidores pueden estar ubicados en la Unión Europea o Estados Unidos bajo mecanismos de transferencia adecuados.",
      },
      {
        subtitle: "OTROS PROVEEDORES",
        body: "Podemos utilizar servicios de terceros para: envío de notificaciones por correo electrónico, análisis de rendimiento técnico de la aplicación y procesamiento de pagos. En todos los casos, estos proveedores están contractualmente obligados a proteger sus datos y utilizarlos únicamente para los fines autorizados por Resonancia Cultural.",
      },
      {
        subtitle: "NO VENTA DE DATOS",
        body: "Resonancia Cultural no vende, alquila ni comparte sus datos personales con terceros con fines publicitarios o comerciales propios de esos terceros. Sus datos no son monetizados de ninguna forma.",
      },
    ],
  },
  {
    id: "05",
    title: "DERECHOS DEL USUARIO",
    content: [
      {
        subtitle: "SUS DERECHOS",
        body: "De conformidad con la normativa aplicable en materia de protección de datos (incluyendo GDPR para usuarios en la Unión Europea y CCPA para residentes de California), usted tiene derecho a: (a) Acceso — obtener confirmación sobre si tratamos sus datos y recibir una copia; (b) Rectificación — corregir datos inexactos o incompletos; (c) Supresión — solicitar la eliminación de sus datos cuando no sean necesarios para las finalidades para las que fueron recogidos; (d) Portabilidad — recibir sus datos en formato estructurado y legible por máquina; (e) Oposición — oponerse al tratamiento basado en interés legítimo; (f) Limitación — solicitar que el tratamiento quede restringido en determinadas circunstancias.",
      },
      {
        subtitle: "CÓMO EJERCER SUS DERECHOS",
        body: "Para ejercer cualquiera de los derechos anteriores, contacte a nuestro equipo de administración a través del correo indicado en la sección de Contacto. Responderemos dentro de los plazos legalmente establecidos (30 días calendario para solicitudes GDPR). Podemos solicitarle verificación de identidad antes de procesar su solicitud.",
      },
      {
        subtitle: "DERECHO A RECLAMAR",
        body: "Si considera que el tratamiento de sus datos vulnera la normativa aplicable, tiene derecho a presentar una reclamación ante la autoridad de control competente en su país de residencia.",
      },
    ],
  },
  {
    id: "06",
    title: "CONTACTO",
    content: [
      {
        subtitle: "RESPONSABLE DEL TRATAMIENTO",
        body: "Resonancia Cultural es el responsable del tratamiento de sus datos personales en el contexto de la plataforma 1640 — Sistema de Gestión Interna.",
      },
      {
        subtitle: "COMUNICACIÓN",
        body: "Para consultas sobre esta política de privacidad, ejercicio de derechos o cualquier asunto relacionado con el tratamiento de sus datos personales, puede contactarnos a través de los canales de administración internos disponibles en el sistema, o directamente con el equipo de gestión de Resonancia Cultural.",
      },
      {
        subtitle: "ACTUALIZACIONES",
        body: "Esta política de privacidad puede ser actualizada periódicamente para reflejar cambios en nuestras prácticas o en la normativa aplicable. La versión vigente siempre estará disponible en esta página. Las modificaciones sustanciales serán comunicadas a los usuarios activos mediante notificación interna en el sistema.",
      },
    ],
  },
];

export default function Privacidad() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden font-mono dark">
      <div className="absolute inset-0 z-0 opacity-30 mix-blend-screen pointer-events-none">
        <EtherealShadow />
      </div>
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{ background: "radial-gradient(circle at center, transparent 20%, black 95%)" }}
      />

      <div className="relative z-20 w-full max-w-4xl mx-auto px-6 py-12">
        <motion.header
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-start justify-between mb-16"
        >
          <img src={logo1640} alt="1640" className="h-12 w-auto" />
          <button
            onClick={() => navigate(-1)}
            className="text-[10px] tracking-[0.3em] text-white/40 hover:text-white transition-colors duration-200 border border-white/10 hover:border-white/30 px-4 py-2"
          >
            ← VOLVER
          </button>
        </motion.header>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="mb-16"
        >
          <div className="border-t border-white/20 pt-6 mb-4">
            <p className="text-[9px] tracking-[0.5em] text-white/30 mb-3">
              RESONANCIA CULTURAL — SISTEMA 1640
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-none uppercase">
              Política de<br />Privacidad
            </h1>
          </div>
          <div className="border-t border-white/10 pt-4 flex flex-wrap gap-6">
            <span className="text-[10px] tracking-[0.3em] text-white/30">VIGENCIA: 01 ENERO 2026</span>
            <span className="text-[10px] tracking-[0.3em] text-white/30">VERSIÓN: 1.0</span>
            <span className="text-[10px] tracking-[0.3em] text-white/30">GDPR / CCPA COMPLIANT</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="mb-16 border-l-2 border-white/20 pl-6"
        >
          <p className="text-sm leading-relaxed text-white/60">
            Esta Política de Privacidad describe cómo Resonancia Cultural recopila, utiliza, almacena
            y protege la información personal de los usuarios de la plataforma 1640 — Sistema de
            Gestión Interna de Estudio. Al acceder y utilizar este sistema, usted acepta las prácticas
            descritas en este documento.
          </p>
        </motion.div>

        <div className="space-y-0">
          {sections.map((section, sIdx) => (
            <motion.section
              key={section.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 + sIdx * 0.08 }}
            >
              <div className="border-t border-white/15 py-6 flex items-baseline gap-4">
                <span className="text-[10px] tracking-[0.4em] text-white/20 shrink-0">{section.id}</span>
                <h2 className="text-xs tracking-[0.4em] text-white/70 font-mono font-medium">{section.title}</h2>
              </div>
              <div className="pb-8 space-y-8 pl-10">
                {section.content.map((item) => (
                  <div key={item.subtitle}>
                    <p className="text-[9px] tracking-[0.35em] text-white/30 mb-3">{item.subtitle}</p>
                    <p className="text-[13px] leading-relaxed text-white/55">{item.body}</p>
                  </div>
                ))}
              </div>
            </motion.section>
          ))}
        </div>

        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="border-t border-white/10 pt-8 mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="space-y-1 opacity-30">
            <p className="text-[9px] tracking-[0.4em]">SISTEMA DE GESTIÓN INTERNA</p>
            <p className="text-[9px] tracking-[0.4em]">RESONANCIA CULTURAL ® 2026</p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="text-[9px] tracking-[0.3em] text-white/25 hover:text-white/60 transition-colors duration-200"
          >
            ← VOLVER AL SISTEMA
          </button>
        </motion.footer>
      </div>
    </div>
  );
}
