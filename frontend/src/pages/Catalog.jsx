import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";
import { Nav } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Eyebrow, MaskLines } from "@/components/Motion";
import { MiniPreview } from "@/components/invitation/MiniPreview";
import { CATALOG, CATEGORIES, COMPOSITIONS, THEMES } from "@/lib/catalog";

const PAGE = 24;
const SORTS = [["populares", "Más populares"], ["numero", "Número de catálogo"], ["recientes", "Más recientes"], ["az", "A — Z"]];
const selCls = "bg-surface border border-white/10 rounded-full px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-gold/60 transition-colors";

const normalize = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const Card = ({ tpl, i }) => (
  <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.6, delay: (i % 4) * 0.06 }}>
    <Link to={`/invitacion/${tpl.id}`} data-testid={`catalog-card-${tpl.id}`} className="group block">
      <div className="relative rounded-xl overflow-hidden border border-white/10 transition-[border-color,transform] duration-500 group-hover:border-gold/50 group-hover:-translate-y-1.5">
        <MiniPreview tpl={tpl} className="transition-transform duration-700 group-hover:scale-[1.04]" />
        <div className="absolute inset-x-0 bottom-0 p-3 flex justify-center opacity-0 translate-y-2 transition-[opacity,transform] duration-500 group-hover:opacity-100 group-hover:translate-y-0">
          <span className="px-4 py-2 rounded-full bg-noir/85 backdrop-blur-xl text-xs text-bone border border-white/10">Ver invitación</span>
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <h3 className="font-display text-lg leading-tight text-bone truncate">{tpl.themeName}</h3>
        <span className="font-mono text-[11px] text-zinc-400 shrink-0">Nº {String(tpl.n).padStart(3, "0")}</span>
      </div>
      <p className="text-xs text-zinc-400 mt-0.5 truncate">{tpl.categoryLabel} · {tpl.compositionName}</p>
    </Link>
  </motion.div>
);

export default function Events() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState("");
  const [comp, setComp] = useState("");
  const [sort, setSort] = useState("populares");
  const [limit, setLimit] = useState(PAGE);
  const cat = params.get("cat") || "";
  const setCat = (c) => { setLimit(PAGE); setParams(c ? { cat: c } : {}, { replace: true }); };

  const results = useMemo(() => {
    const nq = normalize(q.trim());
    const list = CATALOG.filter((t) => (!cat || t.category === cat) && (!theme || t.theme === theme) && (!comp || t.composition === comp)
      && (!nq || normalize(`${t.categoryLabel} ${t.themeName} ${t.compositionName} ${t.hosts} ${t.n}`).includes(nq)));
    const s = { populares: (a, b) => b.popularity - a.popularity, numero: (a, b) => a.n - b.n, recientes: (a, b) => b.n - a.n, az: (a, b) => `${a.categoryLabel}${a.themeName}`.localeCompare(`${b.categoryLabel}${b.themeName}`) }[sort];
    return [...list].sort(s);
  }, [q, cat, theme, comp, sort]);

  const reset = () => { setQ(""); setTheme(""); setComp(""); setCat(""); };
  const dirty = q || theme || comp || cat;

  return (
    <main data-testid="catalog-page">
      <Nav />
      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-32 pb-10 grid lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-8">
          <Eyebrow>El catálogo · Edición 2027</Eyebrow>
          <h1 className="mt-6 font-display text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-[0.95]">
            <MaskLines lines={["Cuatrocientas cincuenta", <em key="e" className="text-gold">formas de invitar.</em>]} />
          </h1>
        </div>
        <p className="lg:col-span-4 text-zinc-400 text-sm leading-relaxed">9 ocasiones × 10 paletas × 5 composiciones. Abre cualquiera para verla viva: con apertura, efecto, cuenta regresiva y RSVP.</p>
      </section>

      <div className="sticky top-16 z-40 bg-noir/85 backdrop-blur-xl border-y border-white/10" data-testid="catalog-filters">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 py-4 space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar" data-lenis-prevent>
            {[{ id: "", label: "Todas" }, ...CATEGORIES].map((c) => (
              <button key={c.id || "all"} type="button" onClick={() => setCat(c.id)} data-testid={`category-chip-${c.id || "all"}`}
                className={`shrink-0 px-4 py-2 rounded-full text-[13px] border transition-colors duration-300 ${cat === c.id ? "bg-gold text-noir border-gold" : "border-white/15 text-zinc-300 hover:border-gold/60"}`}>{c.label}</button>
            ))}
          </div>
          <div className="grid grid-cols-2 md:flex md:flex-wrap gap-2 items-center">
            <label className="col-span-2 md:flex-1 md:min-w-[240px] relative">
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Buscar: boda, zafiro, arco, 127…" data-testid="catalog-search-input"
                className="w-full bg-surface border border-white/10 rounded-full pl-10 pr-4 py-2.5 text-sm text-bone placeholder:text-zinc-500 focus:outline-none focus:border-gold/60 transition-colors" />
            </label>
            <select value={theme} onChange={(e) => { setTheme(e.target.value); setLimit(PAGE); }} className={selCls} data-testid="catalog-theme-select">
              <option value="">Todas las paletas</option>{THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
            <select value={comp} onChange={(e) => { setComp(e.target.value); setLimit(PAGE); }} className={selCls} data-testid="catalog-composition-select">
              <option value="">Todas las composiciones</option>{COMPOSITIONS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={`${selCls} col-span-2 md:col-span-1`} data-testid="catalog-sort-select">
              {SORTS.map(([id, l]) => <option key={id} value={id}>{l}</option>)}
            </select>
          </div>
        </div>
      </div>

      <section className="max-w-[1400px] mx-auto px-5 sm:px-8 py-10 min-h-[60vh]">
        <div className="flex items-center justify-between mb-8">
          <p className="font-mono text-xs tracking-[0.2em] text-zinc-400" data-testid="catalog-results-count">{results.length} DISEÑOS</p>
          {dirty && <button type="button" onClick={reset} data-testid="catalog-reset-btn" className="flex items-center gap-1 text-xs text-gold hover:text-champagne transition-colors"><X size={13} /> Limpiar filtros</button>}
        </div>
        {results.length === 0 ? (
          <div className="py-24 text-center" data-testid="catalog-empty"><p className="font-display text-3xl">Nada por aquí… todavía.</p><p className="text-zinc-400 mt-3 text-sm">Prueba otra búsqueda o limpia los filtros.</p></div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 sm:gap-x-6 gap-y-10" data-testid="catalog-grid">
            {results.slice(0, limit).map((t, i) => <Card key={t.id} tpl={t} i={i} />)}
          </div>
        )}
        {limit < results.length && (
          <div className="mt-16 flex flex-col items-center gap-3">
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} data-testid="catalog-load-more-btn" className="px-8 py-3.5 rounded-full border border-white/20 hover:border-gold/70 transition-colors">Cargar más diseños</button>
            <span className="text-xs text-zinc-400">Mostrando {limit} de {results.length}</span>
          </div>
        )}
      </section>
      <Footer />
    </main>
  );
}
