import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { apiPublic } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const [status, setStatus] = useState("polling");
  const [slug, setSlug] = useState(null);
  const [inviteId, setInviteId] = useState(null);

  useEffect(() => {
    if (!sessionId) { setStatus("error"); return; }
    let attempts = 0;
    const poll = async () => {
      try {
        const res = await apiPublic.get(`/payments/status/${sessionId}`);
        setInviteId(res.data.invitation_id);
        if (res.data.payment_status === "paid") {
          setSlug(res.data.invitation_slug);
          setStatus("paid");
          return;
        }
      } catch {}
      attempts++;
      if (attempts >= 20) { setStatus("timeout"); return; }
      setTimeout(poll, 2000);
    };
    poll();
  }, [sessionId]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-8 text-center" style={{ background: "#0B0C10", color: "#fff" }}>
      {status === "polling" && (
        <>
          <div className="h-12 w-12 animate-spin rounded-full border border-white/10 border-t-[#FACC15]" />
          <p className="mt-8 text-xs uppercase tracking-[0.4em] text-white/60">Confirmando pago…</p>
        </>
      )}
      {status === "paid" && (
        <div className="max-w-lg">
          <p className="text-xs uppercase tracking-[0.4em]" style={{ color: "#A3E635" }}>Pago confirmado</p>
          <h1 style={{ fontFamily: "'Cormorant Garamond', serif" }} className="mt-4 text-5xl tracking-tight">¡Tu invitación está publicada!</h1>
          <p className="mt-4 text-white/70">Comparte este enlace con tus invitados:</p>
          {slug && (
            <div className="mt-6 rounded-xl border border-white/10 p-4 text-sm" style={{ background: "rgba(18,18,18,0.6)" }}>
              <code className="break-all text-white/90">{window.location.origin}/i/{slug}</code>
              <Button data-testid="copy-link" onClick={() => { navigator.clipboard.writeText(`${window.location.origin}/i/${slug}`); toast.success("Enlace copiado"); }} className="ml-3 rounded-full bg-[#FACC15] text-black hover:bg-[#FDE047]">Copiar</Button>
            </div>
          )}
          <div className="mt-8 flex justify-center gap-3">
            {slug && <Link to={`/i/${slug}`}><Button className="rounded-full bg-[#FACC15] text-black hover:bg-[#FDE047]">Ver invitación</Button></Link>}
            {inviteId && <Link to={`/invitados/${inviteId}`}><Button variant="outline" className="rounded-full border-white/20 bg-transparent">Ver invitados</Button></Link>}
          </div>
        </div>
      )}
      {(status === "timeout" || status === "error") && (
        <div className="max-w-lg">
          <h1 className="text-3xl">Estamos verificando tu pago</h1>
          <p className="mt-4 text-white/60">Puede tardar unos momentos. Revisa tu panel de invitaciones en unos minutos.</p>
          <Link to="/mis-invitaciones"><Button className="mt-6 rounded-full bg-[#FACC15] text-black hover:bg-[#FDE047]">Ir a Mis invitaciones</Button></Link>
        </div>
      )}
    </div>
  );
}