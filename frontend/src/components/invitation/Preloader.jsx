import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Music2 } from "lucide-react";
import { initials } from "@/lib/catalog";

const Seal = ({ cfg, ini }) => (
  <motion.div initial={{ scale: 2.4, opacity: 0, rotate: -25 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 0.7, ease: [0.2, 0.9, 0.2, 1.2] }}
    className="w-32 h-32 rounded-full grid place-items-center shadow-2xl relative"
    style={{ background: `radial-gradient(circle at 35% 30%, ${cfg.accent}, color-mix(in srgb, ${cfg.accent} 45%, #000))` }}>
    <div className="absolute inset-2 rounded-full border border-black/25" />
    <span className="text-4xl" style={{ fontFamily: cfg.fontHeading, color: cfg.bg }}>{ini}</span>
  </motion.div>
);

const Monogram = ({ cfg, ini }) => (
  <svg viewBox="0 0 200 120" className="w-64">
    <motion.text x="100" y="82" textAnchor="middle" fontSize="78" fill="transparent" stroke={cfg.accent} strokeWidth="1.2" style={{ fontFamily: cfg.fontHeading }}
      initial={{ strokeDasharray: 400, strokeDashoffset: 400 }} animate={{ strokeDashoffset: 0, fill: cfg.accent }} transition={{ duration: 1.8, fill: { delay: 1.4, duration: 0.6 } }}>{ini}</motion.text>
    <motion.line x1="30" y1="104" x2="170" y2="104" stroke={cfg.accent} strokeWidth="0.8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.6, duration: 1.2 }} />
  </svg>
);

const Ribbon = ({ cfg, ini }) => (
  <div className="relative w-full h-24 flex items-center justify-center overflow-hidden">
    {[-1, 1].map((d) => (
      <motion.div key={d} className="absolute top-1/2 -translate-y-1/2 h-10 w-1/2" style={{ background: cfg.accent, [d < 0 ? "right" : "left"]: "50%" }}
        initial={{ x: 0 }} animate={{ x: `${d * 105}%` }} transition={{ delay: 1, duration: 1.1, ease: [0.7, 0, 0.2, 1] }} />
    ))}
    <motion.span className="relative text-3xl px-5 py-2 rounded-full" style={{ fontFamily: cfg.fontHeading, background: cfg.bg, color: cfg.accent, border: `1px solid ${cfg.accent}` }}
      initial={{ scale: 1 }} animate={{ scale: [1, 1.1, 0] }} transition={{ delay: 0.6, duration: 0.9 }}>{ini}</motion.span>
  </div>
);

const AuroraVeil = ({ cfg, ini }) => (
  <div className="relative grid place-items-center">
    <motion.div className="absolute w-72 h-72 rounded-full" style={{ background: `radial-gradient(circle, ${cfg.accent}, transparent 65%)`, filter: "blur(30px)" }}
      initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: [0.3, 1.2, 2.6], opacity: [0, 0.8, 0] }} transition={{ duration: 2.4 }} />
    <motion.span className="relative text-5xl" style={{ fontFamily: cfg.fontHeading, color: cfg.ink }} initial={{ opacity: 0, filter: "blur(12px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 1.2 }}>{ini}</motion.span>
  </div>
);

const Pulse = ({ cfg }) => (
  <div className="relative w-36 h-36 grid place-items-center">
    <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
      <circle cx="50" cy="50" r="46" fill="none" stroke={cfg.ink} strokeOpacity=".15" strokeWidth="1" />
      <motion.circle cx="50" cy="50" r="46" fill="none" stroke={cfg.accent} strokeWidth="2" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2, ease: "easeInOut" }} />
    </svg>
    <motion.div className="w-3 h-3 rounded-full" style={{ background: cfg.accent }} animate={{ scale: [1, 2.2, 1], opacity: [1, 0.4, 1] }} transition={{ duration: 1, repeat: 2 }} />
  </div>
);

const STYLES = { lacre: Seal, monograma: Monogram, cinta: Ribbon, aurora: AuroraVeil, pulso: Pulse };

export const Preloader = ({ config, hosts, onDone, gate = false, onOpen }) => {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(gate ? () => setReady(true) : onDone, gate ? 1700 : 2500);
    return () => clearTimeout(t);
  }, [onDone, gate]);
  const S = STYLES[config.preloader] || Seal;
  return (
    <motion.div data-testid="invitation-preloader" className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-6"
      style={{ background: config.bg }} initial={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.6 }}>
      <S cfg={config} ini={initials(hosts)} />
      {gate ? (
        <motion.button type="button" onClick={onOpen} data-testid="preloader-open-btn" disabled={!ready}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 10 }} transition={{ duration: 0.5 }}
          className="flex items-center gap-2.5 pl-2 pr-5 py-2 rounded-full" style={{ border: `1px solid ${config.accent}`, color: config.ink, fontFamily: config.fontBody }}>
          <span className="w-9 h-9 rounded-full grid place-items-center" style={{ background: `radial-gradient(circle at 35% 30%, ${config.accent}, color-mix(in srgb, ${config.accent} 45%, #000))`, color: config.bg }}><Music2 size={15} /></span>
          <span className="text-[12px] tracking-[0.25em] uppercase">Toca el sello para abrir</span>
        </motion.button>
      ) : (
        <motion.p className="text-[11px] tracking-[0.4em] uppercase" style={{ color: config.ink, opacity: 0.7, fontFamily: config.fontBody }} initial={{ opacity: 0 }} animate={{ opacity: 0.7 }} transition={{ delay: 0.5 }}>
          Abriendo invitación
        </motion.p>
      )}
    </motion.div>
  );
};
