import { getTheme, initials, getCategory } from "@/lib/catalog";
import { formatShort } from "@/lib/event";

const Shape = ({ composition, t, hosts, d }) => {
  const fh = { fontFamily: `'${t.fontHeading}', serif` };
  const line = { borderColor: `${t.accent}88` };
  if (composition === "diptico") return (
    <div className="absolute inset-4 grid grid-cols-[1.2fr_1fr] border" style={line}>
      <div className="relative overflow-hidden" style={{ background: `${t.accent}22` }}><span className="absolute -right-1 bottom-0 text-6xl leading-none opacity-40" style={{ ...fh, color: t.accent }}>{initials(hosts)}</span></div>
      <div className="p-2 flex flex-col justify-center gap-1">{[80, 60, 70, 40].map((w, i) => <span key={i} className="h-1 rounded" style={{ width: `${w}%`, background: `${t.ink}33` }} />)}</div>
    </div>
  );
  if (composition === "bento") return (
    <div className="absolute inset-4 grid grid-cols-2 grid-rows-4 gap-1.5">
      <div className="col-span-2 row-span-2 rounded-lg border p-2 flex items-end" style={line}><span className="text-lg leading-tight" style={fh}>{hosts}</span></div>
      <div className="rounded-lg grid place-items-center text-xl" style={{ ...fh, background: t.accent, color: t.bg }}>{d.day}</div>
      <div className="rounded-lg border" style={line} /><div className="col-span-2 rounded-lg border" style={line} />
    </div>
  );
  if (composition === "arco") return (
    <div className="absolute inset-x-6 top-5 bottom-4 rounded-t-full border flex flex-col items-center justify-center gap-2 text-center px-2" style={line}>
      <span className="text-[10px] tracking-[0.3em]" style={{ color: t.accent }}>{d.day} · {d.month}</span><span className="text-lg leading-tight" style={fh}>{hosts}</span>
    </div>
  );
  if (composition === "sobre") return (
    <div className="absolute inset-x-5 top-1/2 -translate-y-1/2 aspect-[4/3] rounded" style={{ background: `${t.accent}26`, border: `1px solid ${t.accent}66` }}>
      <div className="absolute inset-x-0 top-0 h-3/5" style={{ clipPath: "polygon(0 0,100% 0,50% 100%)", background: `${t.accent}40` }} />
      <span className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full grid place-items-center text-sm" style={{ ...fh, background: t.accent, color: t.bg }}>{initials(hosts)}</span>
    </div>
  );
  return (
    <div className="absolute inset-4 border p-1" style={line}>
      <div className="h-full border flex flex-col items-center justify-center gap-2 text-center px-2" style={{ borderColor: `${t.accent}44` }}>
        <span className="w-7 h-7 rounded-full border grid place-items-center text-[10px]" style={{ ...fh, borderColor: t.accent, color: t.accent }}>{initials(hosts)}</span>
        <span className="text-lg leading-tight" style={fh}>{hosts}</span><span className="text-[9px] tracking-[0.3em] uppercase" style={{ color: t.accent }}>{d.day} {d.month} {d.year}</span>
      </div>
    </div>
  );
};

export const MiniPreview = ({ tpl, config, event, className = "" }) => {
  const t = config || getTheme(tpl.theme);
  const ev = event || getCategory(tpl.category).event;
  const composition = config?.composition || tpl.composition;
  return (
    <div className={`relative aspect-[3/4] overflow-hidden ${className}`} style={{ background: `linear-gradient(160deg, ${t.bg}, ${t.bg2})`, color: t.ink }}>
      <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[8px] tracking-[0.35em] uppercase whitespace-nowrap" style={{ color: t.accent, opacity: 0.85 }}>{ev.kicker}</div>
      <div className="absolute inset-x-0 top-5 bottom-0"><Shape composition={composition} t={t} hosts={ev.hosts} d={formatShort(ev)} /></div>
    </div>
  );
};
