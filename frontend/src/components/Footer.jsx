import { Link } from "react-router-dom";
import { LogoMark } from "./Logo";

export const Footer = () => (
  <footer className="relative border-t border-white/10 bg-noir overflow-hidden" data-testid="site-footer">
    <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-20 pb-10">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
        <div className="col-span-2">
          <LogoMark className="w-10 h-10" />
          <p className="mt-5 max-w-sm text-zinc-400 text-sm leading-relaxed">Invitaciones digitales de alta costura para los momentos que merecen abrirse despacio. Diseñadas en México.</p>
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <span className="font-mono text-[11px] tracking-[0.3em] text-gold uppercase mb-2">Explorar</span>
          <Link to="/catalogo" className="text-zinc-300 hover:text-bone transition-colors">Catálogo</Link>
          <Link to="/estudio" className="text-zinc-300 hover:text-bone transition-colors">Estudio de diseño</Link>
          <Link to="/precios" className="text-zinc-300 hover:text-bone transition-colors">Precios</Link>
        </div>
        <div className="flex flex-col gap-3 text-sm">
          <span className="font-mono text-[11px] tracking-[0.3em] text-gold uppercase mb-2">Cuenta</span>
          <Link to="/entrar" className="text-zinc-300 hover:text-bone transition-colors">Entrar</Link>
          <Link to="/registro" className="text-zinc-300 hover:text-bone transition-colors">Crear cuenta</Link>
          <Link to="/cuenta" className="text-zinc-300 hover:text-bone transition-colors">Mis invitaciones</Link>
        </div>
      </div>
      <p className="mt-20 font-display text-[18vw] leading-[0.8] tracking-tight text-outline select-none" aria-hidden="true">memorable</p>
      <div className="mt-8 flex flex-col sm:flex-row justify-between gap-2 text-xs text-zinc-400">
        <span>© 2026 memorable. Todos los derechos reservados.</span>
        <span className="font-mono tracking-[0.2em]">HECHO POR JONY REYES · MX</span>
      </div>
    </div>
  </footer>
);