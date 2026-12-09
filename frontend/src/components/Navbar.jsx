import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { useAuth } from "@/context/AuthContext";

const LINKS = [["/catalogo", "Catálogo"], ["/estudio", "Estudio"], ["/precios", "Precios"]];

export const Nav = () => {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const out = async () => { await logout(); setOpen(false); nav("/"); };
  const link = ({ isActive }) => `relative text-[13px] tracking-wide transition-colors duration-300 ${isActive ? "text-gold" : "text-zinc-300 hover:text-bone"}`;

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color] duration-500 border-b ${scrolled || open ? "bg-noir/85 backdrop-blur-xl border-white/10" : "bg-transparent border-transparent"}`}>
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/" data-testid="nav-logo-link"><Logo /></Link>
        <nav className="hidden md:flex items-center gap-9">
          {LINKS.map(([to, l]) => <NavLink key={to} to={to} className={link} data-testid={`nav-${to.slice(1)}-link`}>{l}</NavLink>)}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link to="/cuenta" data-testid="nav-account-link" className="text-[13px] text-zinc-300 hover:text-bone transition-colors">Mi cuenta · {user.name?.split(" ")[0]}</Link>
              <button type="button" data-testid="nav-logout-btn" onClick={out} className="text-[13px] px-4 py-2 rounded-full border border-white/15 text-zinc-300 hover:border-gold/60 hover:text-bone transition-colors">Salir</button>
            </>
          ) : (
            <>
              <Link to="/entrar" data-testid="nav-login-link" className="text-[13px] text-zinc-300 hover:text-bone transition-colors">Entrar</Link>
              <Link to="/registro" data-testid="nav-register-link" className="text-[13px] px-5 py-2 rounded-full bg-gold text-noir font-medium hover:bg-champagne transition-colors">Crear cuenta</Link>
            </>
          )}
        </div>
        <button type="button" className="md:hidden p-2 text-bone" onClick={() => setOpen((o) => !o)} data-testid="nav-mobile-toggle" aria-label="Menú">{open ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="md:hidden overflow-hidden bg-noir border-t border-white/10" data-testid="nav-mobile-menu">
            <div className="px-5 py-6 flex flex-col gap-5">
              {LINKS.map(([to, l]) => <Link key={to} to={to} onClick={() => setOpen(false)} className="font-display text-3xl text-bone">{l}</Link>)}
              {user ? (
                <>
                  <Link to="/cuenta" onClick={() => setOpen(false)} className="font-display text-3xl text-gold">Mi cuenta</Link>
                  <button type="button" onClick={out} className="text-left text-zinc-300">Cerrar sesión</button>
                </>
              ) : (
                <div className="flex gap-3 pt-2">
                  <Link to="/entrar" onClick={() => setOpen(false)} className="flex-1 text-center py-3 rounded-full border border-white/15">Entrar</Link>
                  <Link to="/registro" onClick={() => setOpen(false)} className="flex-1 text-center py-3 rounded-full bg-gold text-noir font-medium">Crear cuenta</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
