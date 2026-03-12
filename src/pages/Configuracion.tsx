import { motion } from "framer-motion";

export default function Configuracion() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="px-4 lg:px-8 py-6 lg:py-10"
    >
      <div className="border-b border-border pb-10">
        <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">SISTEMA</span>
        <h1 className="text-[clamp(2rem,5vw,4rem)] font-display font-bold tracking-tighter text-foreground leading-none mt-2">
          Configuración
        </h1>
      </div>
      <div className="py-20 text-center">
        <p className="text-[11px] font-mono text-muted-foreground/30 tracking-[0.3em]">PRÓXIMAMENTE</p>
      </div>
    </motion.div>
  );
}
