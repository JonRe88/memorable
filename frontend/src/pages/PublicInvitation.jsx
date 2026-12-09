import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Loader2, MessageCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Stage } from "@/components/invitation/Stage";
import { LogoMark } from "@/components/Logo";
import { api } from "@/lib/api";

const inputClass = "w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2.5 text-sm text-white outline-none focus:border-gold";

export default function PublicInvitation() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [wide, setWide] = useState(() => window.innerWidth >= 900);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ guest_name: "", attending: "si", guests_count: 1, message: "", email: "", phone: "" });

  useEffect(() => {
    setData(null); setError(false); setSent(false);
    api.get(`/public/${slug}`).then((r) => setData(r.data)).catch(() => setError(true));
  }, [slug]);

  useEffect(() => {
    const on = () => setWide(window.innerWidth >= 900);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  const submitRsvp = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post(`/public/${slug}/rsvp`, { ...form, guests_count: Number(form.guests_count) });
      setSent(true);
      toast.success("Confirmación enviada");
    } catch (err) {
      toast.error(err?.response?.data?.detail || "No pudimos guardar tu confirmación");
    } finally { setBusy(false); }
  };

  if (error) return (
    <main className="min-h-screen grid place-items-center text-center px-6" data-testid="public-not-found">
      <div><LogoMark className="w-12 h-12 mx-auto" /><h1 className="mt-6 font-display text-4xl">Invitación no encontrada</h1><p className="mt-3 text-zinc-400 text-sm">Revisa el enlace o pide uno nuevo a quien te invitó.</p><Link to="/" className="mt-8 inline-block text-gold">Ir a MOMENTIA</Link></div>
    </main>
  );
  if (!data?.config) return <main className="min-h-screen" />;
  return (
    <main data-testid="public-invitation-page" className="fixed inset-0">
      <Stage config={data.config} event={data.event} wide={wide} className="w-full h-full" />
      <button type="button" onClick={() => setOpen(true)} className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full px-4 py-3 text-sm font-medium shadow-xl" style={{ background: data.config.accent, color: data.config.bg }} data-testid="public-rsvp-open">
        <MessageCircle size={16} /> Confirmar asistencia
      </button>
      <Link to="/" className="fixed bottom-3 right-3 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur text-[10px] tracking-[0.2em] text-zinc-300" data-testid="public-made-with">
        <LogoMark className="w-3.5 h-3.5" /> MOMENTIA
      </Link>
      {open && <div className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
        <section className="relative my-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#101012] p-6 text-white shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="rsvp-title" data-testid="public-rsvp-dialog">
          <button type="button" onClick={() => setOpen(false)} className="absolute right-4 top-4 rounded-full p-2 text-white/60 hover:text-white" aria-label="Cerrar"><X size={18} /></button>
          {sent ? <div className="py-10 text-center"><Check size={32} className="mx-auto text-emerald-400" /><h2 id="rsvp-title" className="mt-4 font-display text-3xl">¡Gracias por responder!</h2><p className="mt-2 text-sm text-white/60">Tu anfitrión recibió tu confirmación.</p><button onClick={() => setOpen(false)} className="mt-7 rounded-full px-6 py-2.5 text-sm font-medium" style={{ background: data.config.accent, color: data.config.bg }}>Listo</button></div> : <>
            <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">RSVP</p><h2 id="rsvp-title" className="mt-2 font-display text-3xl">¿Nos acompañas?</h2>
            <form onSubmit={submitRsvp} className="mt-6 space-y-4">
              <label className="block text-xs text-white/60">Tu nombre<input required maxLength={120} autoComplete="name" className={`${inputClass} mt-1.5`} value={form.guest_name} onChange={(e) => setForm({ ...form, guest_name: e.target.value })} data-testid="rsvp-name" /></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs text-white/60">¿Asistirás?<select className={`${inputClass} mt-1.5`} value={form.attending} onChange={(e) => setForm({ ...form, attending: e.target.value })} data-testid="rsvp-attending"><option value="si">Sí, asistiré</option><option value="no">No podré asistir</option><option value="quiza">Aún no sé</option></select></label>
                <label className="block text-xs text-white/60">Personas<select className={`${inputClass} mt-1.5`} value={form.guests_count} onChange={(e) => setForm({ ...form, guests_count: e.target.value })} data-testid="rsvp-guests">{Array.from({ length: 20 }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select></label>
              </div>
              <label className="block text-xs text-white/60">Mensaje (opcional)<textarea maxLength={1000} rows={3} className={`${inputClass} mt-1.5`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} data-testid="rsvp-message" /></label>
              <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold disabled:opacity-60" style={{ background: data.config.accent, color: data.config.bg }} data-testid="rsvp-submit">{busy ? <Loader2 size={16} className="animate-spin" /> : null}Enviar confirmación</button>
            </form>
          </>}
        </section>
      </div>}
    </main>
  );
}
