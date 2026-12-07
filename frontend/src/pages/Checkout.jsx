import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Copy, CreditCard, ExternalLink, Loader2, Lock, Wand2 } from "lucide-react";
import { Nav } from "@/components/Nav";
import { Eyebrow } from "@/components/Motion";
import { Stage } from "@/components/invitation/Stage";
import { fieldCls } from "@/components/invitation/EventForm";
import { api, errMsg } from "@/lib/api";

const TEST_CARD = { card_name: "Cliente Momentia", card_number: "4242 4242 4242 4242", expiry: "12/29", cvc: "123" };

const Published = ({ design }) => {
  const url = `${window.location.origin}/i/${design.slug}`;
  const copy = async () => { try { await navigator.clipboard.writeText(url); toast.success("Enlace copiado"); } catch (_) { toast.error("No se pudo copiar"); } };
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-gold/40 bg-surface p-8" data-testid="publish-success">
      <Eyebrow>Publicada</Eyebrow>
      <h2 className="mt-4 font-display text-4xl">Tu invitación ya está en el mundo.</h2>
      <p className="mt-3 text-sm text-zinc-400">Comparte este enlace por WhatsApp, redes o imprímelo como QR.</p>
      <div className="mt-6 flex items-center gap-2 p-2 pl-4 rounded-full border border-white/10 bg-noir">
        <span className="flex-1 truncate font-mono text-sm text-champagne" data-testid="publish-url">{url}</span>
        <button type="button" onClick={copy} data-testid="publish-copy-btn" className="p-2.5 rounded-full bg-gold text-noir hover:bg-champagne transition-colors" aria-label="Copiar"><Copy size={14} /></button>
      </div>
      <div className="mt-6 flex flex-col sm:flex-row gap-6 items-start">
        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data=${encodeURIComponent(url)}`} alt="Código QR de la invitación" className="w-36 h-36 rounded-xl bg-white" data-testid="publish-qr" />
        <div className="flex flex-col gap-2">
          <a href={`/i/${design.slug}`} target="_blank" rel="noreferrer" data-testid="publish-open-link" className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold text-noir text-sm font-medium hover:bg-champagne transition-colors"><ExternalLink size={14} /> Abrir invitación</a>
          <Link to="/cuenta" data-testid="publish-account-link" className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/15 text-sm hover:border-gold/60 transition-colors">Ir a mis invitaciones</Link>
        </div>
      </div>
    </motion.div>
  );
};

export default function Checkout() {
  const { designId } = useParams();
  const [design, setDesign] = useState(null);
  const [card, setCard] = useState({ card_name: "", card_number: "", expiry: "", cvc: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/designs/${designId}`).then((r) => setDesign(r.data)).catch((e) => toast.error(errMsg(e)));
  }, [designId]);

  const pay = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 1200));
      const { data } = await api.post(`/designs/${designId}/publish`, card);
      setDesign(data);
      toast.success("Pago aprobado (simulado)");
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => setCard({ ...card, [k]: e.target.value });

  return (
    <main data-testid="checkout-page" className="min-h-screen">
      <Nav />
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-28 pb-20 grid lg:grid-cols-2 gap-10 items-start">
        <div>
          <Eyebrow>Publicar invitación</Eyebrow>
          <h1 className="mt-4 font-display text-4xl sm:text-5xl tracking-tight">{design?.name || "Cargando…"}</h1>
          {design?.status === "published" ? <div className="mt-8"><Published design={design} /></div> : (
            <form onSubmit={pay} className="mt-8 rounded-3xl border border-white/10 bg-surface p-6 sm:p-8 space-y-4" data-testid="checkout-form">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <span className="text-sm text-zinc-300">Invitación publicada · pago único</span>
                <span className="font-display text-3xl" data-testid="checkout-total">$69 <span className="text-sm text-zinc-400 font-sans">MXN</span></span>
              </div>
              <button type="button" onClick={() => setCard(TEST_CARD)} data-testid="checkout-autofill-btn" className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-dashed border-gold/50 text-gold text-sm hover:bg-gold/10 transition-colors"><Wand2 size={14} /> Usar tarjeta de prueba</button>
              <input required placeholder="Nombre en la tarjeta" value={card.card_name} onChange={set("card_name")} className={fieldCls} data-testid="checkout-card-name" />
              <div className="relative"><CreditCard size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400" /><input required inputMode="numeric" placeholder="Número de tarjeta" value={card.card_number} onChange={set("card_number")} className={fieldCls} data-testid="checkout-card-number" /></div>
              <div className="grid grid-cols-2 gap-3">
                <input required placeholder="MM/AA" value={card.expiry} onChange={set("expiry")} className={fieldCls} data-testid="checkout-card-expiry" />
                <input required inputMode="numeric" placeholder="CVC" value={card.cvc} onChange={set("cvc")} className={fieldCls} data-testid="checkout-card-cvc" />
              </div>
              <button type="submit" disabled={busy || !design} data-testid="checkout-pay-btn" className="w-full flex items-center justify-center gap-2 py-4 rounded-full bg-gold text-noir font-medium hover:bg-champagne transition-colors disabled:opacity-60">
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />} Pagar $69 MXN y publicar
              </button>
              <p className="text-xs text-center text-zinc-400">Pago simulado para pruebas — no se realiza ningún cargo.</p>
            </form>
          )}
        </div>
        <div className="lg:sticky lg:top-24">
          {design && (
            <div className="mx-auto w-[min(100%,360px)] p-2 rounded-[2.8rem] bg-[#16171c] border border-white/10">
              <div className="rounded-[2.3rem] overflow-hidden"><Stage config={design.config} event={design.event} preload={false} className="h-[620px] max-h-[75vh]" /></div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
