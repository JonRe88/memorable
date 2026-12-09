import { Link } from "react-router-dom";
import { Check, ArrowUpRight } from "lucide-react";
import { Nav } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Eyebrow, MaskLines, Reveal } from "@/components/Motion";

const INCLUDED = [
  "Enlace público único para compartir (momentia/i/tu-evento)",
  "Código QR descargable para sobres impresos",
  "Confirmaciones ilimitadas por WhatsApp",
  "Efecto animado y apertura incluidos",
  "Cuenta regresiva, calendario, Google Maps y Waze",
  "Sin anuncios ni marcas de agua",
];

const FAQ = [
  ["¿Puedo diseñar sin pagar?", "Sí. Explora el catálogo, personaliza en el estudio y guarda todos los diseños que quieras. Solo pagas al publicar."],
  ["¿El pago es mensual?", "No. Es un pago único de $79 MXN por cada invitación publicada."],
  ["¿Cómo confirman mis invitados?", "Con un botón que abre WhatsApp con un mensaje listo dirigido a tu número."],
  ["¿Cómo funciona el pago?", "El pago se procesa de forma segura en Mercado Pago. La invitación se publica cuando Mercado Pago confirma el pago."],
];

export default function Pricing() {
  return (
    <main data-testid="pricing-page">
      <Nav />
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-32 pb-24 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-6">
          <Eyebrow>Precios</Eyebrow>
          <h1 className="mt-6 font-display text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-[0.95]">
            <MaskLines lines={["Diseña gratis.", <em key="p" className="text-gold">Publica por $79.</em>]} />
          </h1>
          <p className="mt-8 text-zinc-300 max-w-md leading-relaxed">Un precio justo y transparente. Sin suscripciones, sin letras pequeñas: pagas una vez por cada invitación que compartes.</p>
          <div className="mt-14 space-y-6">
            {FAQ.map(([q, a], i) => (
              <Reveal key={q} delay={i * 0.05} className="border-b border-white/10 pb-6">
                <h3 className="font-display text-xl">{q}</h3><p className="mt-2 text-sm text-zinc-400 leading-relaxed">{a}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal className="lg:col-span-5 lg:col-start-8" delay={0.2}>
          <div className="relative rounded-[2rem] border border-gold/40 bg-surface p-8 sm:p-10 overflow-hidden lg:sticky lg:top-28" data-testid="pricing-card">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-gold/15 blur-3xl" />
            <p className="font-mono text-[11px] tracking-[0.3em] text-gold">INVITACIÓN PUBLICADA</p>
            <p className="mt-6 flex items-end gap-3"><span className="font-display text-8xl leading-none">$79</span><span className="pb-3 text-zinc-400 text-sm">MXN<br />pago único</span></p>
            <ul className="mt-10 space-y-4">
              {INCLUDED.map((f) => <li key={f} className="flex gap-3 text-sm text-zinc-200"><Check size={16} className="text-gold shrink-0 mt-0.5" />{f}</li>)}
            </ul>
            <Link to="/catalogo" data-testid="pricing-cta-btn" className="mt-10 w-full inline-flex justify-center items-center gap-2 py-4 rounded-full bg-gold text-noir font-medium hover:bg-champagne transition-colors">Elegir mi diseño <ArrowUpRight size={16} /></Link>
            <p className="mt-4 text-center text-xs text-zinc-400">Pago seguro con Mercado Pago.</p>
          </div>
        </Reveal>
      </section>
      <Footer />
    </main>
  );
}
