import { useCallback, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CheckCircle2, Clock, Copy, ExternalLink, Loader2, Lock, RotateCcw, XCircle } from "lucide-react";
import { Nav } from "@/components/Navbar";
import { Eyebrow } from "@/components/Motion";
import { Stage } from "@/components/invitation/Stage";
import { api, errMsg } from "@/lib/api";

const Published = ({ design }) => {
  const url = `${window.location.origin}/i/${design.slug}`;
  const copy = async () => { try { await navigator.clipboard.writeText(url); toast.success("Enlace copiado"); } catch (_) { toast.error("No se pudo copiar"); } };
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-gold/40 bg-surface p-8" data-testid="publish-success">
      <Eyebrow>Publicada</Eyebrow>
      <h2 className="mt-4 font-display text-4xl">Tu invitación ya está en el mundo.</h2>
      <p className="mt-3 text-sm text-zinc-400">Comparte este enlace por WhatsApp, redes o imprímelo como QR.</p>
      <div className="mt-6 flex items-center gap-2 p-2 pl-4 rounded-full border border-white/10 bg-noir">
        <span className="flex-1 min-w-0 truncate font-mono text-sm text-champagne" data-testid="publish-url">{url}</span>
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

const Notice = ({ icon: Icon, title, text, testid, spin = false, children }) => (
  <div className="mt-8 rounded-3xl border border-white/10 bg-surface p-6 sm:p-8" data-testid={testid}>
    <Icon size={26} className={`text-gold ${spin ? "animate-spin" : ""}`} />
    <h2 className="mt-4 font-display text-3xl">{title}</h2>
    <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{text}</p>
    {children && <div className="mt-6 flex flex-wrap gap-2">{children}</div>}
  </div>
);

export default function Checkout() {
  const { designId } = useParams();
  const [params, setParams] = useSearchParams();
  const order = params.get("order");
  const result = params.get("collection_status") || params.get("status");
  const [design, setDesign] = useState(null);
  const [configured, setConfigured] = useState(false);
  const [paymentConfig, setPaymentConfig] = useState(null);
  const [busy, setBusy] = useState(false);
  const [paymentState, setPaymentState] = useState(order ? "verifying" : "idle");

  useEffect(() => {
    api.get(`/designs/${designId}`).then((r) => setDesign(r.data)).catch((e) => toast.error(errMsg(e)));
    api.get("/mp/config").then((r) => { setPaymentConfig(r.data); setConfigured(Boolean(r.data.configured)); }).catch(() => setConfigured(false));
  }, [designId]);

  const checkPayment = useCallback(async () => {
    if (!order) return;
    setPaymentState("verifying");
    try {
      const { data } = await api.get(`/mp/orders/${encodeURIComponent(order)}/verify`);
      if (data.status === "approved" && data.design) {
        setDesign(data.design);
        setPaymentState("approved");
        toast.success("Pago aprobado. ¡Tu invitación está publicada!");
      } else if (["rejected", "cancelled", "refunded", "charged_back"].includes(data.status)) {
        setPaymentState("rejected");
      } else {
        setPaymentState("pending");
      }
    } catch (e) {
      setPaymentState("pending");
      toast.error(errMsg(e));
    }
  }, [order]);

  useEffect(() => { if (order) checkPayment(); }, [order, checkPayment]);

  const pay = async () => {
    setBusy(true);
    try {
      const { data } = await api.post(`/designs/${designId}/checkout`);
      if (data.published) {
        const r = await api.get(`/designs/${designId}`);
        setDesign(r.data);
      } else {
        const checkoutUrl = data.test_mode ? data.test_checkout_url : data.checkout_url;
        if (!checkoutUrl) throw new Error("Mercado Pago no devolvió el enlace de pago.");
        window.location.assign(checkoutUrl);
      }
    } catch (e) {
      toast.error(errMsg(e));
      setBusy(false);
    }
  };

  const clearOrder = () => { setParams({}, { replace: true }); setPaymentState("idle"); };
  const body = () => {
    if (design?.status === "published") return <div className="mt-8"><Published design={design} /></div>;
    if (paymentState === "verifying") return <Notice icon={Loader2} spin testid="checkout-verifying" title="Confirmando tu pago…" text="Estamos verificando el pago directamente con Mercado Pago." />;
    if (paymentState === "approved") return <Notice icon={CheckCircle2} testid="checkout-approved" title="Pago aprobado" text="Tu invitación quedó publicada." />;
    if (paymentState === "pending") return <Notice icon={Clock} testid="checkout-pending" title="Pago pendiente" text="Mercado Pago aún no confirma el pago. Puedes volver a revisar en un momento." ><button type="button" onClick={checkPayment} className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/15 text-sm"><RotateCcw size={14} /> Revisar pago</button><Link to="/cuenta" className="px-5 py-3 rounded-full bg-gold text-noir text-sm">Ir a Mi cuenta</Link></Notice>;
    if (paymentState === "rejected" || result === "failure") return <Notice icon={XCircle} testid="checkout-rejected" title="El pago no se completó" text="No se confirmó el pago. Puedes volver a intentarlo con otro medio." ><button type="button" onClick={clearOrder} className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-gold text-noir text-sm"><RotateCcw size={14} /> Intentar de nuevo</button></Notice>;
    return (
      <div className="mt-8 rounded-3xl border border-white/10 bg-surface p-6 sm:p-8 space-y-5" data-testid="checkout-form">
        <div className="flex items-center justify-between pb-4 border-b border-white/10"><span className="text-sm text-zinc-300">Invitación publicada · pago único</span><span className="font-display text-3xl" data-testid="checkout-total">$79 <span className="text-sm text-zinc-400 font-sans">MXN</span></span></div>
        <p className="text-sm text-zinc-300 leading-relaxed">Paga de forma segura en Mercado Pago. Publicaremos tu invitación cuando Mercado Pago confirme el pago.</p>
        <button type="button" onClick={pay} disabled={busy || !design || !configured} data-testid="checkout-pay-btn" className="w-full flex items-center justify-center gap-2 py-4 rounded-full bg-[#009EE3] text-white font-medium hover:bg-[#0089c7] transition-colors disabled:opacity-60">{busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={15} />} Pagar $79 MXN con Mercado Pago</button>
        {!configured && <p className="text-sm text-amber-200 text-center">{paymentConfig?.reason || "Configura Mercado Pago y las URLs públicas HTTPS en el servidor de la API para habilitar el cobro."}</p>}
        <p className="text-xs text-center text-zinc-400">Serás redirigido a Mercado Pago para completar el pago de forma segura.</p>
      </div>
    );
  };

  return (
    <main data-testid="checkout-page" className="min-h-screen">
      <Nav />
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-28 pb-20 grid lg:grid-cols-2 gap-10 items-start">
        <div className="min-w-0"><Eyebrow>Publicar invitación</Eyebrow><h1 className="mt-4 font-display text-4xl sm:text-5xl tracking-tight">{design?.name || "Cargando…"}</h1>{body()}</div>
        <div className="lg:sticky lg:top-24">{design && <div className="mx-auto w-[min(100%,360px)] p-2 rounded-[2.8rem] bg-[#16171c] border border-white/10"><div className="rounded-[2.3rem] overflow-hidden"><Stage config={design.config} event={design.event} preload={false} className="h-[620px] max-h-[75vh]" /></div></div>}</div>
      </div>
    </main>
  );
}
