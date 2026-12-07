import { useState } from "react";
import { motion } from "framer-motion";
import { Countdown } from "./Countdown";
import { EventActions } from "./EventActions";
import { formatDate, formatShort, photoSrc } from "@/lib/event";
import { initials } from "@/lib/catalog";
import { Itinerary } from "./Itinerary";
import { useMusic } from "./music";

const hasItinerary = (ev) => Array.isArray(ev?.itinerary) && ev.itinerary.some((it) => it?.label || it?.venue);

const fh = { fontFamily: "var(--fh)" };
const cell = { background: "color-mix(in srgb, var(--ink) 5%, transparent)", border: "1px solid color-mix(in srgb, var(--accent) 22%, transparent)" };
const muted = { color: "color-mix(in srgb, var(--ink) 78%, transparent)" };

const Kicker = ({ ev }) => <p className="text-[11px] tracking-[0.38em] uppercase" style={{ color: "var(--accent)" }}>{ev.kicker}</p>;
const Names = ({ ev, cls = "text-5xl" }) => <h1 data-testid="invitation-hosts" className={`${cls} leading-[1.04] break-words`} style={fh}>{ev.hosts}</h1>;
const Rule = () => (
  <div className="flex items-center gap-3 w-full max-w-[220px] mx-auto" style={{ color: "var(--accent)" }}>
    <span className="h-px flex-1" style={{ background: "currentColor", opacity: 0.5 }} /><span className="w-1.5 h-1.5 rotate-45" style={{ background: "currentColor" }} /><span className="h-px flex-1" style={{ background: "currentColor", opacity: 0.5 }} />
  </div>
);
const DateLine = ({ ev }) => <p data-testid="invitation-date" className="text-sm first-letter:uppercase" style={muted}>{formatDate(ev)} · {ev.time} h</p>;
const Message = ({ ev }) => <p className="text-[15px] leading-relaxed italic" style={{ ...muted, ...fh }}>{ev.message}</p>;
const Details = ({ ev, align = "text-center" }) => (
  <div className={`space-y-3 ${align}`} data-testid="invitation-details">
    <div><p className="text-[10px] tracking-[0.3em] uppercase" style={{ color: "var(--accent)" }}>Lugar</p><p className="text-lg mt-1" style={fh}>{ev.venue}</p><p className="text-[13px]" style={muted}>{ev.address} · {ev.city}</p></div>
    <div><p className="text-[10px] tracking-[0.3em] uppercase" style={{ color: "var(--accent)" }}>Código de vestimenta</p><p className="text-[14px] mt-1">{ev.dress}</p></div>
  </div>
);

const Photo = ({ ev, className = "" }) => (ev.photo ? <img src={photoSrc(ev.photo)} alt={ev.hosts} data-testid="invitation-photo" className={`object-cover ${className}`} /> : null);

const Monolito = ({ ev }) => (
  <div className="max-w-md mx-auto p-2">
    <div className="p-1.5" style={{ border: "1px solid color-mix(in srgb, var(--accent) 55%, transparent)" }}>
      <div className="px-6 py-10 flex flex-col items-center text-center gap-6" style={{ border: "1px solid color-mix(in srgb, var(--accent) 30%, transparent)" }}>
        {ev.photo ? (
          <div className="p-1.5 rounded-full" style={{ border: "1px solid var(--accent)" }}><Photo ev={ev} className="w-40 h-40 rounded-full" /></div>
        ) : (
          <span className="w-14 h-14 rounded-full grid place-items-center text-xl" style={{ ...fh, border: "1px solid var(--accent)", color: "var(--accent)" }}>{initials(ev.hosts)}</span>
        )}
        <Kicker ev={ev} /><Names ev={ev} /><Rule /><DateLine ev={ev} /><Message ev={ev} />
        <div className="w-full"><Countdown event={ev} /></div><Details ev={ev} /><Itinerary ev={ev} /><EventActions event={ev} />
      </div>
    </div>
  </div>
);

const Diptico = ({ ev, wide }) => {
  const d = formatShort(ev);
  return (
    <div className={`grid ${wide ? "grid-cols-[1.25fr_1fr] min-h-[560px]" : "grid-cols-1"} gap-0 max-w-5xl mx-auto`} style={cell}>
      <div className={`relative p-7 flex flex-col justify-between overflow-hidden ${ev.photo ? "min-h-[420px]" : "min-h-[300px]"}`} style={{ background: "color-mix(in srgb, var(--accent) 12%, transparent)" }}>
        {ev.photo && <><Photo ev={ev} className="absolute inset-0 w-full h-full" /><div className="absolute inset-0" style={{ background: "linear-gradient(to top, var(--bg) 8%, color-mix(in srgb, var(--bg) 30%, transparent) 55%, transparent)" }} /></>}
        <div className="relative"><Kicker ev={ev} /></div>
        {!ev.photo && <span className="absolute -right-4 bottom-0 leading-none select-none text-[11rem]" style={{ ...fh, color: "var(--accent)", opacity: 0.22 }}>{initials(ev.hosts)}</span>}
        <div className="relative"><Names ev={ev} cls={wide ? "text-6xl" : "text-5xl"} /><p className="mt-4 text-[13px] tracking-[0.3em] uppercase" style={muted}>{d.day} · {d.month} · {d.year}</p></div>
      </div>
      <div className="p-7 flex flex-col gap-5 justify-center">
        <Message ev={ev} /><DateLine ev={ev} /><Countdown event={ev} compact /><Details ev={ev} align="text-left" /><Itinerary ev={ev} /><EventActions event={ev} />
      </div>
    </div>
  );
};

const Bento = ({ ev, wide }) => {
  const d = formatShort(ev);
  return (
    <div className={`grid gap-2.5 max-w-5xl mx-auto ${wide ? "grid-cols-4" : "grid-cols-2"}`}>
      <div className={`${wide ? "col-span-3" : "col-span-2"} rounded-2xl p-6 flex flex-col gap-3 justify-end min-h-[200px]`} style={cell}><Kicker ev={ev} /><Names ev={ev} /></div>
      <div className={`${wide ? "col-span-1" : "col-span-2"} rounded-2xl p-5 flex flex-col items-center justify-center text-center`} style={{ background: "var(--accent)", color: "var(--bg)" }}>
        <span className="text-6xl leading-none" style={fh}>{d.day}</span><span className="text-xs tracking-[0.35em] uppercase mt-2">{d.month} {d.year}</span><span className="text-xs mt-1">{ev.time} h</span>
      </div>
      {ev.photo && <div className={`${wide ? "col-span-4 h-80" : "col-span-2 h-64"} rounded-2xl overflow-hidden`} style={cell}><Photo ev={ev} className="w-full h-full" /></div>}
      <div className="col-span-2 rounded-2xl p-5" style={cell}><p className="text-[10px] tracking-[0.3em] uppercase mb-3" style={{ color: "var(--accent)" }}>Faltan</p><Countdown event={ev} compact /></div>
      <div className="col-span-2 rounded-2xl p-5 flex items-center" style={cell}><Message ev={ev} /></div>
      <div className="col-span-1 rounded-2xl p-5" style={cell}><p className="text-[10px] tracking-[0.3em] uppercase" style={{ color: "var(--accent)" }}>Lugar</p><p className="mt-2 text-base" style={fh}>{ev.venue}</p><p className="text-[12px] mt-1" style={muted}>{ev.city}</p></div>
      <div className="col-span-1 rounded-2xl p-5" style={cell}><p className="text-[10px] tracking-[0.3em] uppercase" style={{ color: "var(--accent)" }}>Vestimenta</p><p className="mt-2 text-base" style={fh}>{ev.dress}</p></div>
      {hasItinerary(ev) && <div className={`${wide ? "col-span-4" : "col-span-2"} rounded-2xl p-5`} style={cell}><Itinerary ev={ev} /></div>}
      <div className="col-span-2 rounded-2xl p-4" style={cell}><EventActions event={ev} /></div>
    </div>
  );
};

const Arco = ({ ev }) => {
  const d = formatShort(ev);
  return (
    <div className="max-w-md mx-auto">
      <div className={`rounded-t-[999px] px-6 ${ev.photo ? "pt-3" : "pt-16"} pb-10 flex flex-col items-center text-center gap-6`} style={{ border: "1px solid color-mix(in srgb, var(--accent) 55%, transparent)", background: "color-mix(in srgb, var(--ink) 4%, transparent)" }}>
        {ev.photo && <Photo ev={ev} className="w-full aspect-[4/5] rounded-t-[999px] -mx-3" />}
        <div className="flex flex-col items-center" style={{ color: "var(--accent)" }}><span className="text-4xl leading-none" style={fh}>{d.day}</span><span className="text-[10px] tracking-[0.35em] uppercase mt-1">{d.month} · {d.year}</span></div>
        <Rule /><Kicker ev={ev} /><Names ev={ev} /><Message ev={ev} /><DateLine ev={ev} />
        <div className="w-full"><Countdown event={ev} compact /></div><Details ev={ev} /><Itinerary ev={ev} />
      </div>
      <div className="-mt-px p-4 rounded-b-3xl shadow-2xl" style={{ background: "color-mix(in srgb, var(--bg) 85%, var(--accent))", border: "1px solid color-mix(in srgb, var(--accent) 40%, transparent)" }}><EventActions event={ev} /></div>
    </div>
  );
};

const Sobre = ({ ev }) => {
  const [open, setOpen] = useState(false);
  const music = useMusic();
  if (open) return (
    <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}><Monolito ev={ev} /></motion.div>
  );
  return (
    <div className="min-h-[520px] flex flex-col items-center justify-center gap-6 px-4">
      <Kicker ev={ev} />
      <div className="relative w-full max-w-sm aspect-[4/3] rounded-md shadow-2xl" style={{ background: "color-mix(in srgb, var(--bg) 70%, var(--accent))", border: "1px solid color-mix(in srgb, var(--accent) 40%, transparent)" }}>
        <div className="absolute inset-x-0 top-0 h-3/5" style={{ clipPath: "polygon(0 0,100% 0,50% 100%)", background: "color-mix(in srgb, var(--bg) 55%, var(--accent))" }} />
        <button type="button" data-testid="envelope-open-btn" onClick={() => { music.play(); setOpen(true); }} aria-label="Abrir sobre"
          className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full grid place-items-center text-2xl shadow-xl transition-transform duration-300 hover:scale-110"
          style={{ ...fh, background: "radial-gradient(circle at 35% 30%, var(--accent), color-mix(in srgb, var(--accent) 40%, #000))", color: "var(--bg)" }}>{initials(ev.hosts)}</button>
      </div>
      <Names ev={ev} cls="text-4xl text-center" />
      <p className="text-[11px] tracking-[0.35em] uppercase animate-pulse" style={muted}>Toca el sello para abrir</p>
    </div>
  );
};

const LAYOUTS = { monolito: Monolito, diptico: Diptico, bento: Bento, arco: Arco, sobre: Sobre };

export const InvitationCard = ({ config, event, wide = false }) => {
  const L = LAYOUTS[config?.composition] || Monolito;
  return <div data-testid="invitation-card" className="relative z-10 px-4 py-10 sm:px-6"><L ev={event || {}} wide={wide} /></div>;
};
