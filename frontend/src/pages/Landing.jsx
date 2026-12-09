import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, CalendarPlus, MapPin, MessageCircle, Navigation, Sparkles } from "lucide-react";
import { Nav } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import NeonText from "@/components/NeonText";
import { Eyebrow, Marquee, MaskLines, Reveal } from "@/components/Motion";
import { Stage, stageVars } from "@/components/invitation/Stage";
import { Countdown } from "@/components/invitation/Countdown";
import { MiniPreview } from "@/components/invitation/MiniPreview";
import { CATALOG, CATEGORIES, EFFECTS, PRELOADERS, getTemplate, templateConfig, templateEvent } from "@/lib/catalog";
import { EVENT_FOR_CATEGORY } from "@/lib/events";

const Effects = lazy(() => import("@/components/invitation/Effects"));
const HERO_TPL = getTemplate("bodas-oro-monolito");
const HERO_CFG = { ...templateConfig(HERO_TPL), effect: "particles", preloader: "lacre", motif: "orla" };
const HERO_EV = templateEvent(HERO_TPL);

const HeroDevice = () => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 80, damping: 16 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 80, damping: 16 });
  const { scrollY } = useScroll();
  const photoY = useTransform(scrollY, [0, 800], [0, 120]);
  const move = (e) => {
    const b = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - b.left) / b.width - 0.5);
    my.set((e.clientY - b.top) / b.height - 0.5);
  };
  return (
    <div className="relative h-[600px] sm:h-[680px] [perspective:1400px]" onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0); }} data-testid="hero-device">
      <motion.div style={{ y: photoY }} className="absolute right-0 top-4 w-[62%] h-[78%] rounded-t-[999px] overflow-hidden border border-gold/30">
        <img src="/img/hero.jpg" alt="Papelería de boda sobre lino" className="w-full h-full object-cover scale-110 brightness-[0.7] saturate-[0.85]" />
        <div className="absolute inset-0 bg-gradient-to-t from-noir via-noir/10 to-transparent" />
      </motion.div>
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-0 sm:left-[6%] top-10 w-[290px] sm:w-[320px] p-2 rounded-[2.8rem] bg-[#16171c] border border-white/10 shadow-[0_60px_120px_-20px_rgba(0,0,0,0.95)]">
        <div className="relative rounded-[2.3rem] overflow-hidden" style={{ transform: "translateZ(30px)" }}>
          <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[60] w-20 h-5 rounded-full bg-black" />
          <Stage config={HERO_CFG} event={HERO_EV} className="h-[540px] sm:h-[600px]" />
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.4, duration: 0.8 }}
        className="absolute right-2 sm:right-6 bottom-16 px-4 py-3 rounded-2xl bg-noir/85 backdrop-blur-xl border border-white/10 flex items-center gap-3">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs text-zinc-300">RSVP confirmado · <span className="text-bone">Mesa 12</span></span>
      </motion.div>
    </div>
  );
};

const Hero = () => (
  <section className="relative pt-28 sm:pt-32 pb-16 overflow-hidden" data-testid="hero-section">
    <div className="absolute -top-40 left-1/3 w-[700px] h-[700px] rounded-full bg-gold/10 blur-[140px] pointer-events-none" />
    <div className="relative max-w-[1400px] mx-auto px-5 sm:px-8 grid lg:grid-cols-12 gap-10 items-center">
      <div className="lg:col-span-7">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}><Eyebrow>Nº 450 — Invitaciones digitales de alta costura</Eyebrow></motion.div>
        <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            style={{ fontFamily: "'Cormorant Garamond', serif" }}
            className="text-5xl font-light leading-[1.02] tracking-tight md:text-7xl lg:text-8xl"
          >
            Diseña invitaciones que
            <br />
            <NeonText color="#FACC15">brillen de verdad</NeonText>
          </motion.h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.9 }} className="mt-8 max-w-xl text-base sm:text-lg text-zinc-300 leading-relaxed">
          450 diseños editoriales con aperturas animadas, efectos vivos, cuenta regresiva, mapas y confirmación por WhatsApp. Personalízala en el estudio y publícala por $79 MXN.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.9 }} className="mt-10 flex flex-wrap gap-3">
          <Link to="/catalogo" data-testid="hero-explore-btn" className="group inline-flex items-center gap-2 pl-7 pr-5 py-4 rounded-full bg-gold text-noir font-medium transition-colors duration-300 hover:bg-champagne">
            Explorar 450 diseños <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:rotate-45" />
          </Link>
          <Link to="/estudio" data-testid="hero-studio-btn" className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-white/20 text-bone transition-colors duration-300 hover:border-gold/70">Abrir el estudio</Link>
        </motion.div>
        <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3, duration: 1 }} className="mt-14 grid grid-cols-3 max-w-lg border-t border-white/10 pt-6">
          {[["450", "diseños"], ["10", "efectos vivos"], ["$79", "MXN por evento"]].map(([n, l]) => (
            <div key={l}><dt className="font-display text-3xl sm:text-4xl text-bone">{n}</dt><dd className="text-xs text-zinc-400 mt-1">{l}</dd></div>
          ))}
        </motion.dl>
      </div>
      <div className="lg:col-span-5"><HeroDevice /></div>
    </div>
  </section>
);

const Manifesto = () => {
  const [p, setP] = useState({ x: 50, y: 40 });
  return (
    <section className="max-w-[1400px] mx-auto px-5 sm:px-8 py-24 sm:py-36 grid lg:grid-cols-12 gap-12 items-center">
      <div className="lg:col-span-6">
        <Eyebrow>Manifiesto</Eyebrow>
        <h2 className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-tight">
          <MaskLines inView lines={["No vendemos plantillas.", <span key="m" className="italic text-gold">Componemos aperturas.</span>]} />
        </h2>
        <Reveal delay={0.2} className="mt-8 max-w-lg space-y-5 text-zinc-300 leading-relaxed">
          <p>Una invitación impresa se abre con las manos. La tuya se abre con un sello de lacre que se rompe, un monograma que se dibuja, una cinta que se desata.</p>
          <p>Tipografía de imprenta, paletas curadas y movimiento con intención: cada detalle está pensado para que tus invitados sientan el evento antes de llegar.</p>
        </Reveal>
      </div>
      <Reveal className="lg:col-span-6" delay={0.1}>
        <div className="relative aspect-[4/5] sm:aspect-[5/6] overflow-hidden [clip-path:inset(0_round_2rem)] cursor-crosshair" data-testid="manifesto-photo"
          onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); setP({ x: ((e.clientX - b.left) / b.width) * 100, y: ((e.clientY - b.top) / b.height) * 100 }); }}>
          <img src="/img/envelope.jpg" alt="Sobre de alta costura con sellos" className="absolute inset-0 w-full h-full object-cover grayscale-[40%]" />
          <div className="absolute inset-0 transition-[background] duration-200" style={{ background: `radial-gradient(circle at ${p.x}% ${p.y}%, transparent 0, transparent 120px, rgba(11,12,16,0.82) 300px)` }} />
          <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
            <span className="font-mono text-[11px] tracking-[0.3em] text-champagne">PLATE Nº 07</span>
            <span className="font-display italic text-2xl text-bone">Sobre con lacre</span>
          </div>
        </div>
      </Reveal>
    </section>
  );
};

const CategoryIndex = () => {
  const [hover, setHover] = useState(0);
  const tpl = CATALOG.find((t) => t.category === CATEGORIES[hover].id && t.composition === ["monolito", "arco", "diptico", "sobre", "bento"][hover % 5]) || CATALOG[0];
  return (
    <section className="border-t border-white/10 bg-surface" data-testid="category-index">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          <Eyebrow>Índice de celebraciones</Eyebrow>
          <h2 className="mt-6 font-display text-4xl sm:text-5xl tracking-tight">Nueve ocasiones, <em className="text-gold">cincuenta</em> maneras de decirlo.</h2>
          <ul className="mt-12 border-t border-white/10">
            {CATEGORIES.map((c, i) => (
              <li key={c.id} onPointerEnter={() => setHover(i)}>
                <Link to={`/eventos/${EVENT_FOR_CATEGORY[c.id]}`} data-testid={`category-row-${c.id}`} className="group flex items-center gap-5 py-5 border-b border-white/10">
                  <span className="font-mono text-xs text-zinc-400 w-8">{String(i + 1).padStart(2, "0")}</span>
                  <span className={`font-display text-3xl sm:text-4xl transition-[color,transform] duration-500 group-hover:translate-x-3 ${hover === i ? "text-gold" : "text-bone"}`}>{c.label}</span>
                  <span className="ml-auto text-xs text-zinc-400 hidden sm:block">{c.event.kicker}</span>
                  <span className="text-xs font-mono text-zinc-400">50</span>
                  <ArrowUpRight size={18} className="text-zinc-400 transition-transform duration-300 group-hover:rotate-45 group-hover:text-gold" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <motion.div key={tpl.id} initial={{ opacity: 0, rotate: -3, y: 20 }} animate={{ opacity: 1, rotate: -2, y: 0 }} transition={{ duration: 0.6 }} className="max-w-sm mx-auto shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] rounded-2xl overflow-hidden border border-white/10">
              <MiniPreview tpl={tpl} />
            </motion.div>
            <p className="mt-6 text-center text-xs font-mono tracking-[0.2em] text-zinc-400 uppercase">{tpl.themeName} · {tpl.compositionName}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

const EffectCycler = () => {
  const [i, setI] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % EFFECTS.length), 3200);
    return () => clearInterval(id);
  }, []);
  const cfg = { bg: "#0B0C10", bg2: "#1d1810", ink: "#F4EFE6", accent: "#D4AF37", fontHeading: "Bodoni Moda", fontBody: "DM Sans" };
  return (
    <div ref={ref} className="relative h-full min-h-[340px] rounded-3xl overflow-hidden border border-white/10" style={stageVars(cfg)} data-testid="bento-effects">
      <Suspense fallback={null}><Effects key={EFFECTS[i].id} type={EFFECTS[i].id} accent="#D4AF37" ink="#F4EFE6" /></Suspense>
      <div className="relative z-10 p-7 sm:p-9 h-full flex flex-col justify-between min-h-[340px]">
        <div><Eyebrow>Efectos estilo React Bits</Eyebrow><h3 className="mt-4 font-display text-3xl sm:text-4xl max-w-sm">Diez fondos vivos que respiran con tu evento.</h3></div>
        <div className="flex flex-wrap gap-2">
          {EFFECTS.map((e, k) => (
            <button key={e.id} type="button" onClick={() => setI(k)} data-testid={`bento-effect-${e.id}`}
              className={`text-[11px] px-3 py-1.5 rounded-full border transition-colors duration-300 ${k === i ? "bg-gold text-noir border-gold" : "border-white/15 text-zinc-300 hover:border-gold/60"}`}>{e.name}</button>
          ))}
        </div>
      </div>
    </div>
  );
};

const Cell = ({ children, className = "", testid }) => (
  <div data-testid={testid} className={`rounded-3xl border border-white/10 bg-raised/60 p-7 transition-[border-color,transform] duration-500 hover:border-gold/40 hover:-translate-y-1 ${className}`}>{children}</div>
);

const Bento = () => (
  <section className="max-w-[1400px] mx-auto px-5 sm:px-8 py-24 sm:py-36" data-testid="features-bento">
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14">
      <div><Eyebrow>Todo incluido</Eyebrow><h2 className="mt-5 font-display text-4xl sm:text-5xl tracking-tight max-w-2xl">Una invitación que hace el trabajo por ti.</h2></div>
      <p className="max-w-sm text-zinc-400 text-sm leading-relaxed">Cada diseño trae lo que tus invitados necesitan: cuándo, dónde y cómo confirmar. Sin apps, sin descargas.</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-4">
      <Reveal className="md:col-span-6 lg:col-span-7 lg:row-span-2"><EffectCycler /></Reveal>
      <Reveal className="md:col-span-3 lg:col-span-5" delay={0.1}>
        <Cell testid="bento-countdown" className="h-full" >
          <div style={stageVars({ bg: "#0B0C10", bg2: "#0B0C10", ink: "#F4EFE6", accent: "#D4AF37", fontHeading: "Bodoni Moda", fontBody: "DM Sans" })} className="!bg-transparent">
            <Eyebrow>Cuenta regresiva</Eyebrow>
            <p className="mt-3 mb-5 text-zinc-300 text-sm">En tiempo real, al segundo.</p>
            <Countdown event={HERO_EV} compact />
          </div>
        </Cell>
      </Reveal>
      <Reveal className="md:col-span-3 lg:col-span-5" delay={0.15}>
        <Cell testid="bento-preloaders" className="h-full">
          <Eyebrow>5 aperturas</Eyebrow>
          <ul className="mt-4 space-y-2">{PRELOADERS.map((p, i) => <li key={p.id} className="flex items-center justify-between border-b border-white/5 pb-2"><span className="font-display text-lg">{p.name}</span><span className="font-mono text-[11px] text-zinc-400">0{i + 1}</span></li>)}</ul>
        </Cell>
      </Reveal>
      {[
        [CalendarPlus, "Agregar al calendario", "Archivo .ics para iPhone y Android, más enlace directo a Google Calendar.", "bento-calendar"],
        [MapPin, "Google Maps y Waze", "Un toque y tus invitados llegan sin perderse.", "bento-maps", Navigation],
        [MessageCircle, "RSVP por WhatsApp", "Mensaje de confirmación listo, directo a tu número.", "bento-whatsapp"],
      ].map(([Icon, t, d, id, Icon2], k) => (
        <Reveal key={id} className="md:col-span-2 lg:col-span-4" delay={0.1 * k}>
          <Cell testid={id} className="h-full flex flex-col justify-between min-h-[220px]">
            <div className="flex gap-2 text-gold"><Icon size={22} />{Icon2 && <Icon2 size={22} />}</div>
            <div><h3 className="font-display text-2xl mt-8">{t}</h3><p className="text-sm text-zinc-400 mt-2 leading-relaxed">{d}</p></div>
          </Cell>
        </Reveal>
      ))}
    </div>
  </section>
);

const Process = () => (
  <section className="border-t border-white/10" data-testid="process-section">
    <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-24 sm:py-36 grid lg:grid-cols-12 gap-12 items-center">
      <Reveal className="lg:col-span-5 order-2 lg:order-1">
        <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] border border-gold/30">
          <img src="/img/xv.jpg" alt="Quinceañera con vestido de gala" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-noir/80 to-transparent" />
          <span className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[0.3em] text-champagne whitespace-nowrap">XV AÑOS · GRAN GALA</span>
        </div>
      </Reveal>
      <div className="lg:col-span-7 order-1 lg:order-2 lg:pl-10">
        <Eyebrow>El estudio</Eyebrow>
        <h2 className="mt-5 font-display text-4xl sm:text-5xl tracking-tight">Tres pasos. <em className="text-gold">Ninguna prisa.</em></h2>
        <ol className="mt-12 space-y-10">
          {[["Elige", "Navega 450 diseños por ocasión, paleta y composición."], ["Personaliza", "Colores, tipografía, efecto, apertura y motivos con vista previa en vivo."], ["Publica", "Paga $79 MXN y comparte tu enlace único por WhatsApp."]].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.1}>
              <li className="grid grid-cols-[auto_1fr] gap-6 sm:gap-10 items-baseline border-b border-white/10 pb-8">
                <span className="font-display text-5xl sm:text-6xl text-outline">0{i + 1}</span>
                <div><h3 className="font-display text-3xl">{t}</h3><p className="mt-2 text-zinc-400">{d}</p></div>
              </li>
            </Reveal>
          ))}
        </ol>
        <Link to="/estudio" data-testid="process-studio-btn" className="mt-10 inline-flex items-center gap-2 text-gold hover:text-champagne transition-colors">Entrar al estudio <ArrowUpRight size={16} /></Link>
      </div>
    </div>
  </section>
);

const PriceTeaser = () => (
  <section className="relative overflow-hidden border-t border-white/10" data-testid="price-teaser">
    <img src="/img/banquet.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" />
    <div className="absolute inset-0 bg-gradient-to-r from-noir via-noir/90 to-noir/60" />
    <div className="relative max-w-[1400px] mx-auto px-5 sm:px-8 py-28 sm:py-40 grid lg:grid-cols-2 gap-10 items-end">
      <div>
        <Eyebrow>Un solo pago</Eyebrow>
        <p className="mt-6 font-display text-[7rem] sm:text-[11rem] leading-[0.8] tracking-tighter text-bone">$79</p>
        <p className="mt-4 font-mono text-xs tracking-[0.3em] text-gold">MXN · POR INVITACIÓN PUBLICADA</p>
      </div>
      <div className="lg:pb-6">
        <p className="text-lg text-zinc-300 max-w-md leading-relaxed">Diseña gratis todo lo que quieras. Solo pagas cuando tu invitación está lista para enviarse. Sin suscripciones.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/precios" data-testid="price-teaser-btn" className="inline-flex items-center gap-2 px-7 py-4 rounded-full bg-gold text-noir font-medium hover:bg-champagne transition-colors"><Sparkles size={16} /> Ver qué incluye</Link>
          <Link to="/catalogo" className="inline-flex items-center gap-2 px-7 py-4 rounded-full border border-white/20 hover:border-gold/70 transition-colors">Elegir diseño</Link>
        </div>
      </div>
    </div>
  </section>
);

export default function Landing() {
  return (
    <main data-testid="landing-page">
      <Nav />
      <Hero />
      <Marquee items={["Alta costura digital", "Efectos vivos", "Confirmación por WhatsApp", "Cuenta regresiva", "Precio justo $79 MXN"]} />
      <Manifesto />
      <CategoryIndex />
      <Bento />
      <Process />
      <PriceTeaser />
      <Footer />
    </main>
  );
}
