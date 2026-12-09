import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import InvitationRenderer from "@/components/InvitationRenderer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Check, Loader2, RotateCcw, Save, Send } from "lucide-react";
import { Logo, LogoMark } from "@/components/Logo";
import { Link } from "react-router-dom";
import { DeviceFrame, DeviceToggle } from "@/components/invitation/Device";
import { EventForm, fieldCls } from "@/components/invitation/EventForm";
import { CATEGORIES, COMPOSITIONS, EFFECTS, FONTS, MOTIFS, PRELOADERS, THEMES, getCategory, getTemplate, templateConfig, templateEvent } from "@/lib/catalog";
import { api, errMsg } from "@/lib/api";

const TABS = ["Plantilla", "Paleta", "Tipografía", "Composición", "Efectos", "Motivos", "Datos"];
const DRAFT = "momentia-studio-draft";

const Label = ({ children }) => <p className="text-[11px] tracking-[0.2em] uppercase text-zinc-400 mb-3">{children}</p>;
const Opt = ({ active, onClick, children, testid }) => (
  <button type="button" onClick={onClick} data-testid={testid}
    className={`text-left px-3.5 py-3 rounded-xl border text-sm transition-colors duration-300 ${active ? "border-gold bg-gold/10 text-bone" : "border-white/10 text-zinc-300 hover:border-white/30"}`}>
    <span className="flex items-center justify-between gap-2">{children}{active && <Check size={14} className="text-gold shrink-0" />}</span>
  </button>
);

const ColorField = ({ label, value, onChange, id }) => (
  <label className="flex items-center gap-3 p-2.5 rounded-xl border border-white/10">
    <input type="color" value={value} onChange={(e) => onChange(e.target.value)} data-testid={`studio-color-${id}`} className="w-10 h-10 rounded-lg bg-transparent cursor-pointer border-0" />
    <span className="flex-1"><span className="block text-xs text-zinc-400">{label}</span><span className="font-mono text-sm uppercase">{value}</span></span>
  </label>
);

const Controls = ({ tab, cfg, setCfg, event, setEvent, tpl, setTpl, replay, onUpload }) => {
  const set = (k) => (v) => setCfg({ ...cfg, [k]: v });
  if (tab === "Plantilla") return (
    <div className="space-y-7">
      <div><Label>Ocasión</Label>
        <div className="grid grid-cols-2 gap-2">{CATEGORIES.map((c) => <Opt key={c.id} active={tpl.category === c.id} testid={`studio-category-${c.id}`} onClick={() => { setTpl(`${c.id}-${tpl.theme}-${tpl.composition}`); setEvent({ ...event, ...getCategory(c.id).event }); }}>{c.label}</Opt>)}</div>
      </div>
      <div><Label>Paleta base (10 temas)</Label>
        <div className="grid grid-cols-2 gap-2">{THEMES.map(({ id, name, ...t }) => (
          <button key={id} type="button" data-testid={`studio-theme-${id}`} onClick={() => { setTpl(`${tpl.category}-${id}-${cfg.composition}`); setCfg({ ...cfg, ...t }); }}
            className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left text-sm transition-colors ${tpl.theme === id ? "border-gold bg-gold/10" : "border-white/10 hover:border-white/30"}`}>
            <span className="w-8 h-8 rounded-full shrink-0 border border-white/20" style={{ background: `linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%)` }} /><span className="truncate">{name}</span>
          </button>
        ))}</div>
      </div>
    </div>
  );
  if (tab === "Paleta") return (
    <div className="space-y-3">
      <Label>Fondo y degradado</Label>
      <ColorField id="bg" label="Fondo (inicio)" value={cfg.bg} onChange={set("bg")} />
      <ColorField id="bg2" label="Fondo (final del degradado)" value={cfg.bg2} onChange={set("bg2")} />
      <div className="h-3 rounded-full" style={{ background: `linear-gradient(90deg, ${cfg.bg}, ${cfg.bg2})` }} />
      <Label>Tinta y acento</Label>
      <ColorField id="ink" label="Tinta (texto)" value={cfg.ink} onChange={set("ink")} />
      <ColorField id="accent" label="Acento (oro, cobre, plata…)" value={cfg.accent} onChange={set("accent")} />
      <div className="flex flex-wrap gap-2 pt-2">{["#D4AF37", "#C0C0C0", "#B87333", "#F2B8C6", "#5EEAD4", "#9CC3FA", "#D4B5FF", "#E9B872"].map((c) => (
        <button key={c} type="button" aria-label={c} data-testid={`studio-accent-${c.slice(1)}`} onClick={() => set("accent")(c)} className="w-8 h-8 rounded-full border-2 transition-transform hover:scale-110" style={{ background: c, borderColor: cfg.accent === c ? "#fff" : "transparent" }} />
      ))}</div>
    </div>
  );
  if (tab === "Tipografía") return (
    <div className="space-y-6">
      {[["fontHeading", "Títulos"], ["fontBody", "Textos"]].map(([k, l]) => (
        <div key={k}><Label>{l}</Label>
          <select value={cfg[k]} onChange={(e) => set(k)(e.target.value)} className={fieldCls} data-testid={`studio-${k}-select`}>{FONTS.map((f) => <option key={f} value={f}>{f}</option>)}</select>
          <p className="mt-3 text-3xl text-bone" style={{ fontFamily: `'${cfg[k]}'` }}>{k === "fontHeading" ? event.hosts : "Te esperamos con alegría"}</p>
        </div>
      ))}
    </div>
  );
  if (tab === "Composición") return (
    <div className="grid gap-2">{COMPOSITIONS.map((c) => (
      <Opt key={c.id} active={cfg.composition === c.id} testid={`studio-composition-${c.id}`} onClick={() => { set("composition")(c.id); setTpl(`${tpl.category}-${tpl.theme}-${c.id}`); }}>
        <span><span className="block font-display text-lg">{c.name}</span><span className="block text-xs text-zinc-400 mt-0.5">{c.desc}</span></span>
      </Opt>
    ))}</div>
  );
  if (tab === "Efectos") return (
    <div className="space-y-7">
      <div><Label>Fondo animado</Label><div className="grid grid-cols-2 gap-2">{EFFECTS.map((e) => <Opt key={e.id} active={cfg.effect === e.id} testid={`studio-effect-${e.id}`} onClick={() => set("effect")(e.id)}>{e.name}</Opt>)}</div></div>
      <div><Label>Apertura (preloader)</Label><div className="grid grid-cols-2 gap-2">{PRELOADERS.map((p) => <Opt key={p.id} active={cfg.preloader === p.id} testid={`studio-preloader-${p.id}`} onClick={() => { set("preloader")(p.id); replay(); }}>{p.name}</Opt>)}</div></div>
      <button type="button" onClick={replay} data-testid="studio-replay-btn" className="flex items-center gap-2 text-sm text-gold hover:text-champagne"><RotateCcw size={14} /> Reproducir apertura</button>
    </div>
  );
  if (tab === "Motivos") return (
    <div className="grid gap-2">{MOTIFS.map((m) => <Opt key={m.id} active={cfg.motif === m.id} testid={`studio-motif-${m.id}`} onClick={() => set("motif")(m.id)}>{m.name}</Opt>)}</div>
  );
  return <EventForm event={event} onChange={setEvent} onUpload={onUpload} />;
};

export default function Studio() {
  const { templateId, designId } = useParams();
  const { state } = useLocation();
  const nav = useNavigate();
  const { user, isLoaded } = useAuth();
  const [draft] = useState(() => {
    if (designId || state?.event || state?.config) return null;
    const d = JSON.parse(sessionStorage.getItem(DRAFT) || "null");
    return d && (!templateId || d.tplId === templateId) ? d : null;
  });
  const [tplId, setTplId] = useState(draft?.tplId || templateId || "bodas-oro-monolito");
  const tpl = getTemplate(tplId);
  const [cfg, setCfg] = useState(() => draft?.cfg || state?.config || templateConfig(tpl));
  const [event, setEvent] = useState(() => draft?.event || state?.event || templateEvent(tpl));
  const [name, setName] = useState(() => draft?.name || state?.name || `Mi invitación · ${tpl.categoryLabel}`);
  const [id, setId] = useState(designId || null);
  const [status, setStatus] = useState("draft");
  const [tab, setTab] = useState("Plantilla");
  const [device, setDevice] = useState("mobile");
  const [play, setPlay] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (designId) {
      api.get(`/designs/${designId}`).then(({ data }) => {
        setTplId(data.template_id); setCfg(data.config); setEvent(data.event); setName(data.name); setStatus(data.status); setId(data.id);
      }).catch((e) => { toast.error(errMsg(e)); nav("/cuenta"); });
    }
  }, [designId, nav]);

  useEffect(() => {
    if (!designId) sessionStorage.setItem(DRAFT, JSON.stringify({ tplId, cfg, event, name }));
  }, [designId, tplId, cfg, event, name]);

  const upload = async (file) => {
    if (!isLoaded) { toast.message("Cargando tu sesión…"); return null; }
    if (!user) {
      toast("Entra a tu cuenta para subir fotos", { description: "Tu diseño se conserva mientras entras." });
      nav(`/entrar?next=${encodeURIComponent(designId ? `/estudio/d/${designId}` : `/estudio/${tplId}`)}`);
      return null;
    }
    const fd = new FormData();
    fd.append("file", file);
    const { data } = await api.post("/uploads", fd);
    return data?.url || null;
  };

  const save = async () => {
    if (!isLoaded) { toast.message("Cargando tu sesión…"); return null; }
    if (!user) {
      toast("Crea una cuenta para guardar tu diseño", { description: "Tu avance se conserva mientras entras." });
      nav(`/entrar?next=${encodeURIComponent(`/estudio/${tplId}`)}`);
      return null;
    }
    setBusy(true);
    try {
      const body = { name: name || "Mi invitación", template_id: tplId, config: cfg, event: { ...event, photo: event.photo?.startsWith("blob:") ? "" : event.photo || "", music: event.music?.startsWith("blob:") ? "" : event.music || "" } };
      const { data } = id ? await api.put(`/designs/${id}`, body) : await api.post("/designs", body);
      if (!id) { sessionStorage.removeItem(DRAFT); nav(`/estudio/d/${data.id}`, { replace: true }); }
      setId(data.id);
      toast.success("Diseño guardado");
      return data;
    } catch (e) {
      toast.error(errMsg(e));
      return null;
    } finally {
      setBusy(false);
    }
  };

  const publish = async () => {
    const d = await save();
    if (d) nav(d.status === "published" ? "/cuenta" : `/publicar/${d.id}`);
  };

  return (
    <main className="min-h-screen lg:h-screen flex flex-col" data-testid="studio-page">
      <header className="h-16 shrink-0 border-b border-white/10 bg-noir/90 backdrop-blur-xl flex items-center gap-4 px-4 sm:px-6 sticky top-0 z-50">
        <Link to="/" data-testid="studio-home-link" className="shrink-0"><span className="hidden sm:block"><Logo /></span><LogoMark className="w-7 h-7 sm:hidden" /></Link>
        <span className="hidden md:block font-mono text-[11px] tracking-[0.3em] text-gold">ESTUDIO</span>
        <input value={name} onChange={(e) => setName(e.target.value)} data-testid="studio-name-input" className="hidden sm:block flex-1 max-w-xs bg-transparent border-b border-white/10 focus:border-gold/60 outline-none px-1 py-1 text-sm transition-colors" />
        <div className="ml-auto flex items-center gap-2">
          <button type="button" onClick={save} disabled={busy} data-testid="studio-save-btn" className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 text-xs hover:border-gold/60 transition-colors disabled:opacity-50">
            {busy ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} <span className="hidden sm:inline">Guardar</span>
          </button>
          <button type="button" onClick={publish} disabled={busy} data-testid="studio-publish-btn" className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gold text-noir text-xs font-medium hover:bg-champagne transition-colors disabled:opacity-50">
            <Send size={13} /> {status === "published" ? "Publicada" : <span>Publicar<span className="hidden sm:inline"> · $79</span></span>}
          </button>
        </div>
      </header>
      <div className="flex-1 min-h-0 flex flex-col-reverse lg:grid lg:grid-cols-[420px_1fr]">
        <aside className="lg:border-r border-t lg:border-t-0 border-white/10 bg-surface flex flex-col min-h-0" data-testid="studio-controls">
          <div className="flex gap-1 overflow-x-auto no-scrollbar px-4 pt-4 pb-3 border-b border-white/10" data-lenis-prevent>
            {TABS.map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} data-testid={`studio-tab-${t.toLowerCase()}`}
                className={`shrink-0 px-3.5 py-2 rounded-full text-xs transition-colors duration-300 ${tab === t ? "bg-bone text-noir" : "text-zinc-300 hover:text-bone"}`}>{t}</button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-5" data-lenis-prevent>
            <input value={name} onChange={(e) => setName(e.target.value)} className={`${fieldCls} sm:hidden mb-5`} aria-label="Nombre del diseño" />
            <Controls tab={tab} cfg={cfg} setCfg={setCfg} event={event} setEvent={setEvent} tpl={tpl} setTpl={setTplId} replay={() => setPlay((p) => p + 1)} onUpload={upload} />
          </div>
        </aside>
        <section className="relative min-h-0 overflow-y-auto p-4 sm:p-8 bg-noir" data-lenis-prevent data-testid="studio-preview">
          <div className="flex items-center justify-between mb-6">
            <p className="font-mono text-[11px] tracking-[0.25em] text-zinc-400">VISTA EN VIVO · Nº {String(tpl.n).padStart(3, "0")}</p>
            <DeviceToggle device={device} setDevice={setDevice} />
          </div>
          <DeviceFrame device={device} config={cfg} event={event} playKey={play} preload={false} />
        </section>
      </div>
    </main>
  );
}
