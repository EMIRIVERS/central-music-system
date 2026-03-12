import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { EtherealShadow } from "@/components/ui/etheral-shadow";

// Studio images
import studioBeige from "@/assets/ESTUDIOS/PORTADA/studio-beige.jpg";
import studioNegro from "@/assets/ESTUDIOS/PORTADA/studio-negro.jpg";
import studioBlanco from "@/assets/ESTUDIOS/studio-blanco.jpg"; // Still in ESTUDIOS according to dir
import studioRojo from "@/assets/ESTUDIOS/PORTADA/studio-rojo.jpg";
import studioPodcast from "@/assets/studio-podcast.jpg";

const spaces = [
  { 
    id: "01", 
    name: "BEIGE", 
    type: "GRABACIÓN", 
    status: "en_uso", 
    image: studioBeige, 
    equipment: [
      { category: "INTERFAZ", name: "Apollo x8" },
      { category: "MONITORES", name: "Focal Twin6" },
      { category: "MICROFONÍA", name: "U87 Ai" },
      { category: "DAW", name: "Pro Tools Ultimate" },
    ]
  },
  { 
    id: "02", 
    name: "NEGRO", 
    type: "MEZCLA", 
    status: "libre", 
    image: studioNegro, 
    equipment: [
        { category: "INTERFAZ", name: "HD I/O" },
        { category: "MONITORES", name: "ATC SCM45A" },
        { category: "DAW", name: "Pro Tools HD" },
      ]
  },
  { 
    id: "03", 
    name: "BLANCO", 
    type: "MEZCLA", 
    status: "libre", 
    image: studioBlanco, 
    equipment: [
        { category: "INTERFAZ", name: "Antelope Orion" },
        { category: "MONITORES", name: "Adam A7X" },
        { category: "MICROFONÍA", name: "C414 XLII" },
        { category: "DAW", name: "Logic Pro" },
      ]
  },
  { 
    id: "04", 
    name: "VERDE", 
    type: "PRODUCCIÓN", 
    status: "en_uso", 
    image: studioBlanco, 
    equipment: [
        { category: "INTERFAZ", name: "Apollo Twin X" },
        { category: "MONITORES", name: "Genelec 8040" },
        { category: "MICROFONÍA", name: "SM7B" },
        { category: "DAW", name: "Ableton Live" },
      ]
  },
  { 
    id: "05", 
    name: "ROJO", 
    type: "MASTERING", 
    status: "libre", 
    image: studioRojo, 
    equipment: [
        { category: "INTERFAZ", name: "Crane Song" },
        { category: "MONITORES", name: "PMC MB2S" },
        { category: "DAW", name: "Sequoia" },
      ]
  },
  { 
    id: "06", 
    name: "PODCAST", 
    type: "CABINA", 
    status: "en_uso", 
    image: studioPodcast, 
    equipment: [
        { category: "INTERFAZ", name: "RØDECaster" },
        { category: "MONITORES", name: "KRK Rokit 5" },
        { category: "MICROFONÍA", name: "4x SM7B" },
        { category: "DAW", name: "Audition" },
      ]
  },
];

export default function Espacios() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1, 
      transition: { staggerChildren: 0.1, delayChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } }
  };

  return (
    <div className="px-4 lg:px-8 py-6 lg:py-10 relative">
      {/* Brutalist Grid Background */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0" style={{ backgroundSize: '40px 40px', backgroundImage: 'linear-gradient(to right, rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.1) 1px, transparent 1px)' }} />
      
      {/* GLOBAL GRAIN / NOISE LAYER (Explicit) */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.02] z-[2] mix-blend-multiply" 
           style={{ backgroundImage: 'url("https://framerusercontent.com/images/g0QcWrxr87K0ufOxIUFBakwYA8.png")', backgroundSize: '100px 100px' }} />

      <div className="fixed inset-0 pointer-events-none z-[1]">
        <EtherealShadow
          color="hsla(var(--foreground), 0.18)"
          animation={{ scale: 80, speed: 40 }}
          noise={{ opacity: 0.1, scale: 0.5 }}
          sizing="fill"
        />
      </div>
      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="relative z-10">
      <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6 sm:gap-0 border-b border-border pb-6 sm:pb-10 mb-6 sm:mb-10 relative">
        <div className="absolute top-0 right-0 text-[9px] font-mono tracking-[0.3em] text-muted-foreground/30 hidden sm:block">
          [SYS-GRID // ESPACIOS]
        </div>
        <div>
          <span className="text-[10px] font-mono text-muted-foreground tracking-[0.3em]">ESPACIOS</span>
          <h1 className="text-[clamp(2rem,5vw,4rem)] font-display font-bold tracking-tighter text-foreground leading-none mt-2">
            Gestión de Salas
          </h1>
        </div>
        <Button className="w-full sm:w-auto rounded-none text-[10px] font-mono tracking-[0.2em] px-6 h-12 bg-foreground text-background hover:bg-foreground/90 shadow-2xl">
            <Plus className="h-4 w-4 mr-2" />
            NUEVO ESPACIO
        </Button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {spaces.map((space) => (
          <motion.div variants={itemVariants} key={space.id}>
          <Link to={`/espacios/${space.id}`} className="block relative border border-foreground/20 group hover:border-foreground/40 transition-colors bg-background overflow-hidden h-full flex flex-col">
            {/* Spotlight hover effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none z-0" style={{ background: 'radial-gradient(800px circle at center, hsla(var(--primary), 0.05), transparent 40%)' }} />
            
            <div className="relative z-10 flex flex-col h-full">
            {/* Header */}
            <div className="flex items-start justify-between px-5 py-4 border-b border-foreground/10">
              <div>
                <h3 className="text-[14px] font-display font-bold text-foreground tracking-widest">
                  SALA {space.id} — {space.name}
                </h3>
                <p className="text-[10px] font-mono text-muted-foreground tracking-widest mt-1">{space.type}</p>
              </div>
              <div className="flex items-center gap-3">
                {space.status === "en_uso" && (
                    <div className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full opacity-75 bg-accent"></span>
                      <span className="relative inline-flex h-2 w-2 bg-accent shadow-[0_0_8px_hsla(var(--accent),1)]"></span>
                    </div>
                )}
                <span
                  className={`px-2 py-0.5 text-[9px] font-mono font-bold tracking-wider whitespace-nowrap ${
                    space.status === "en_uso"
                      ? "bg-accent/10 text-accent border border-accent/20"
                      : "bg-primary/10 text-primary border border-primary/20"
                  }`}
                >
                  {space.status === "en_uso" ? "ACTIVA" : "DISPONIBLE"}
                </span>
              </div>
            </div>

            {/* Photo */}
            <div className="w-full aspect-[16/9] overflow-hidden bg-muted relative border-b border-foreground/10 shrink-0">
              <img
                src={space.image}
                alt={space.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out grayscale group-hover:grayscale-0"
              />
            </div>

            {/* Equipment Inventory */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h4 className="text-[11px] font-mono text-foreground tracking-[0.2em] mb-4 pb-2 border-b border-foreground/10">
                INVENTARIO DE EQUIPO
              </h4>
              <ul className="space-y-3">
                {space.equipment.map((item, index) => (
                  <li key={index} className="flex justify-between items-center text-[11px] font-mono">
                    <span className="text-muted-foreground tracking-wider">{item.category}</span>
                    <span className="text-foreground text-right">{item.name}</span>
                  </li>
                ))}
              </ul>
              </div>
              <Button variant="outline" className="w-full mt-6 rounded-none text-[10px] font-mono tracking-[0.2em] h-10 border-foreground/20 hover:bg-foreground/5 transition-colors">
                GESTIONAR SALA
              </Button>
            </div>
            </div>
          </Link>
          </motion.div>
        ))}
      </div>
      </motion.div>
    </div>
  );
}
