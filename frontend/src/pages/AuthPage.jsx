import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Eyebrow, MaskLines } from "@/components/Motion";
import { fieldCls } from "@/components/invitation/EventForm";
import { useAuth } from "@/context/AuthContext";
import { errMsg } from "@/lib/api";

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const { user, login, register } = useAuth();
  const [params] = useSearchParams();
  const next = params.get("next") || "/cuenta";
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={next} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isLogin) await login({ email: form.email, password: form.password });
      else await register(form);
      nav(next, { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const q = params.get("next") ? `?next=${encodeURIComponent(next)}` : "";

  return (
    <main className="min-h-screen grid lg:grid-cols-2" data-testid={`${mode}-page`}>
      <div className="relative hidden lg:block overflow-hidden">
        <img src="/img/gala.jpg" alt="Salón de gala iluminado" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-tr from-noir via-noir/60 to-transparent" />
        <p className="absolute bottom-12 left-12 right-12 font-display text-5xl leading-tight">“Lo que se anuncia con belleza, <em className="text-gold">se recuerda.</em>”</p>
      </div>
      <div className="flex flex-col px-6 sm:px-12 py-8">
        <Link to="/" data-testid="auth-home-link"><Logo /></Link>
        <div className="flex-1 flex items-center">
          <motion.form onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="w-full max-w-md mx-auto py-12" data-testid={`${mode}-form`}>
            <Eyebrow>{isLogin ? "Bienvenido de vuelta" : "Nueva cuenta"}</Eyebrow>
            <h1 className="mt-4 font-display text-5xl tracking-tight"><MaskLines lines={[isLogin ? "Entrar" : "Crear cuenta"]} /></h1>
            <p className="mt-3 text-sm text-zinc-400">{isLogin ? "Accede a tus diseños e invitaciones publicadas." : "Guarda tus diseños y publícalos cuando estén listos."}</p>
            <div className="mt-10 space-y-4">
              {!isLogin && <label className="block"><span className="block text-[11px] tracking-[0.2em] uppercase text-zinc-400 mb-1.5">Nombre</span><input required minLength={2} value={form.name} onChange={set("name")} className={`${fieldCls} py-3`} data-testid="auth-name-input" /></label>}
              <label className="block"><span className="block text-[11px] tracking-[0.2em] uppercase text-zinc-400 mb-1.5">Correo</span><input required type="email" value={form.email} onChange={set("email")} className={`${fieldCls} py-3`} data-testid="auth-email-input" /></label>
              <label className="block"><span className="block text-[11px] tracking-[0.2em] uppercase text-zinc-400 mb-1.5">Contraseña</span><input required type="password" minLength={8} value={form.password} onChange={set("password")} className={`${fieldCls} py-3`} data-testid="auth-password-input" /></label>
            </div>
            {error && <p className="mt-4 text-sm text-red-300" data-testid="auth-error">{error}</p>}
            <button type="submit" disabled={busy} data-testid="auth-submit-btn" className="mt-8 w-full flex justify-center items-center gap-2 py-4 rounded-full bg-gold text-noir font-medium hover:bg-champagne transition-colors disabled:opacity-60">
              {busy && <Loader2 size={16} className="animate-spin" />} {isLogin ? "Entrar" : "Crear cuenta"}
            </button>
            <p className="mt-6 text-sm text-zinc-400 text-center">
              {isLogin ? "¿Aún no tienes cuenta? " : "¿Ya tienes cuenta? "}
              <Link to={`${isLogin ? "/registro" : "/entrar"}${q}`} className="text-gold hover:text-champagne" data-testid="auth-switch-link">{isLogin ? "Regístrate" : "Entra"}</Link>
            </p>
          </motion.form>
        </div>
      </div>
    </main>
  );
}
