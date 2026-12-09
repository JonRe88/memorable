import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, FlaskConical, Palette, RotateCcw, X } from "lucide-react";
import { Nav } from "@/components/Navbar";
import { Eyebrow } from "@/components/Motion";
import { DeviceFrame, DeviceToggle } from "@/components/invitation/Device";
import { EventForm } from "@/components/invitation/EventForm";
import { COMPOSITIONS, EFFECTS, PRELOADERS, getTemplate, templateConfig, templateEvent } from "@/lib/catalog";

const name = (list, id) => list.find((x) => x.id === id)?.name || id;

export default function Viewer() {
  const { templateId } = useParams();
  const { state } = useLocation();
  const tpl = getTemplate(templateId);
  const previewEvent = state?.event || templateEvent(tpl);
  const config = state?.config || templateConfig(tpl);
  const [event, setEvent] = useState(previewEvent);
  const [device, setDevice] = useState("mobile");
  const [play, setPlay] = useState(0);
  const [panel, setPanel] = useState(false);
  const studioState = { event, config, name: state?.name };

  return (
    <main data-testid="viewer-page" className="min-h-screen">
      <Nav />
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-24 pb-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <Link to="/catalogo" data-testid="viewer-back-link" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-bone transition-colors"><ArrowLeft size={14} /> Catálogo</Link>
            <Eyebrow className="mt-4">Nº {String(state?.previewNumber ?? tpl.n).padStart(3, "0")} · {state?.previewCategory || tpl.categoryLabel}</Eyebrow>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl tracking-tight" data-testid="viewer-title">
              {state?.name || <>{tpl.themeName} <em className="text-gold">· {tpl.compositionName}</em></>}
            </h1>
            <p className="mt-3 text-sm text-zinc-400">Efecto: {name(EFFECTS, config.effect)} · Apertura: {name(PRELOADERS, config.preloader)} · {name(COMPOSITIONS, config.composition)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DeviceToggle device={device} setDevice={setDevice} />
            <button type="button" onClick={() => setPlay((p) => p + 1)} data-testid="viewer-replay-btn" className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 text-xs text-zinc-300 hover:border-gold/60 transition-colors"><RotateCcw size={13} /> Repetir apertura</button>
            <button type="button" onClick={() => setPanel(true)} data-testid="viewer-test-panel-btn" className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 text-xs text-zinc-300 hover:border-gold/60 transition-colors"><FlaskConical size={13} /> Panel de prueba</button>
            <Link to={`/estudio/${tpl.id}`} state={studioState} data-testid="viewer-customize-btn" className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-gold text-noir text-xs font-medium hover:bg-champagne transition-colors"><Palette size={13} /> Personalizar en el estudio</Link>
          </div>
        </div>
        <motion.div key={device} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <DeviceFrame device={device} config={config} event={event} playKey={play} preload />
        </motion.div>
      </div>

      {panel && <div className="fixed inset-0 z-[70] bg-black/50" onClick={() => setPanel(false)} />}
      <motion.aside initial={false} animate={{ x: panel ? 0 : "105%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="fixed right-0 top-0 bottom-0 z-[80] w-full sm:w-[400px] bg-surface border-l border-white/10 flex flex-col" data-testid="viewer-test-panel">
        <div className="flex items-center justify-between px-6 h-16 border-b border-white/10">
          <div><p className="font-display text-xl">Panel de prueba</p><p className="text-[11px] text-zinc-400">Edita los datos y mira el cambio al instante</p></div>
          <button type="button" onClick={() => setPanel(false)} data-testid="viewer-test-panel-close" className="p-2 text-zinc-300 hover:text-bone"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-6" data-lenis-prevent><EventForm event={event} onChange={setEvent} /></div>
        <div className="p-4 border-t border-white/10 flex gap-2">
          <button type="button" onClick={() => setEvent(previewEvent)} data-testid="viewer-test-panel-reset" className="flex-1 py-3 rounded-full border border-white/15 text-sm hover:border-gold/60 transition-colors">Restablecer</button>
          <Link to={`/estudio/${tpl.id}`} state={studioState} className="flex-1 py-3 rounded-full bg-gold text-noir text-sm font-medium text-center hover:bg-champagne transition-colors">Llevar al estudio</Link>
        </div>
      </motion.aside>
    </main>
  );
}