import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function PaymentCancel() {
  return (
    <div className="flex min-h-screen items-center justify-center p-8 text-center" style={{ background: "#0B0C10", color: "#fff" }}>
      <div className="max-w-md">
        <p className="text-xs uppercase tracking-[0.4em] text-white/50">Pago cancelado</p>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif" }} className="mt-3 text-4xl">No completaste el pago</h1>
        <p className="mt-4 text-white/60">Tu invitación sigue guardada como borrador. Puedes publicarla cuando quieras.</p>
        <Link to="/mis-invitaciones"><Button className="mt-6 rounded-full bg-[#FACC15] text-black hover:bg-[#FDE047]">Volver a Mis invitaciones</Button></Link>
      </div>
    </div>
  );
}
