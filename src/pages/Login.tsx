import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import logo1640 from "@/assets/logo-1640.png";
import { EtherealShadow } from "@/components/ui/etheral-shadow";
import { supabase } from "@/integrations/supabase/client";

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    navigate("/");
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col relative overflow-hidden font-mono dark">
      {/* Background cinematic effect */}
      <div className="absolute inset-0 z-0 opacity-40 mix-blend-screen pointer-events-none">
        <EtherealShadow />
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 z-10 pointer-events-none" style={{ background: 'radial-gradient(circle at center, transparent 0%, black 90%)' }}></div>

      <div className="flex-1 flex flex-col items-center justify-center relative z-20 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          <div className="flex justify-center mb-16">
            <img src={logo1640} alt="1640" className="h-16 w-auto" />
          </div>

          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] tracking-[0.3em] text-white/50 block">IDENTIFICACIÓN PRINCIPAL</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                className="rounded-none bg-transparent border-t-0 border-r-0 border-l-0 border-b-2 border-white/20 focus-visible:border-white focus-visible:ring-0 px-0 font-display text-2xl h-14 text-white placeholder:text-white/10"
                placeholder="correo@estudio.com"
              />
            </div>

            <div className="space-y-3">
              <label className="text-[10px] tracking-[0.3em] text-white/50 block">CLAVE DE ACCESO</label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={loading}
                className="rounded-none bg-transparent border-t-0 border-r-0 border-l-0 border-b-2 border-white/20 focus-visible:border-white focus-visible:ring-0 px-0 font-mono text-2xl h-14 text-white placeholder:text-white/10"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p className="text-[10px] font-mono tracking-[0.2em] text-red-400/80 text-center">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-none h-14 text-[12px] font-mono tracking-[0.3em] bg-white text-black hover:bg-white/90 transition-all mt-8 group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-neutral-200 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0"></div>
              <span className="relative z-10">{loading ? "AUTENTICANDO..." : "INICIAR SESIÓN"}</span>
            </Button>
          </form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="mt-16 text-center space-y-2 opacity-30"
          >
            <p className="text-[9px] tracking-[0.4em]">SISTEMA DE GESTIÓN INTERNA</p>
            <p className="text-[9px] tracking-[0.4em]">RESONANCIA CULTURAL ® 2026</p>
            <Link
              to="/privacidad"
              className="inline-block text-[9px] tracking-[0.4em] text-white/60 hover:text-white transition-colors duration-200 mt-1"
            >
              POLÍTICA DE PRIVACIDAD
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
