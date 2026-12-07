import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Music2, VolumeX } from "lucide-react";
import { InvitationCard } from "./InvitationCard";
import { Ornament } from "./Ornament";
import { Preloader } from "./Preloader";
import { MusicProvider, useAudio } from "./music";

const Effects = lazy(() => import("./Effects"));

export const stageVars = (c) => ({
  "--bg": c.bg, "--bg2": c.bg2, "--ink": c.ink, "--accent": c.accent,
  "--fh": `'${c.fontHeading}', serif`, "--fb": `'${c.fontBody}', sans-serif`,
  background: `linear-gradient(160deg, ${c.bg} 0%, ${c.bg2} 100%)`, color: c.ink, fontFamily: `'${c.fontBody}', sans-serif`,
});

export const Stage = ({ config, event, wide = false, playKey = 0, preload = true, className = "" }) => {
  const [loading, setLoading] = useState(preload);
  useEffect(() => {
    if (playKey > 0) setLoading(true);
  }, [playKey]);
  const done = useCallback(() => setLoading(false), []);
  const music = useAudio(event?.music);
  const { play } = music;
  const open = useCallback(() => { play(); setLoading(false); }, [play]);
  return (
    <MusicProvider value={music}>
    <div data-testid="invitation-stage" className={`relative overflow-hidden ${className}`} style={stageVars(config)}>
      {!loading && (
        <Suspense fallback={null}>
          <Effects type={config.effect} accent={config.accent} ink={config.ink} />
        </Suspense>
      )}
      <div className="absolute inset-0 overflow-y-auto overscroll-contain" data-lenis-prevent>
        <div className="relative min-h-full flex flex-col justify-center">
          <Ornament motif={config.motif} />
          <InvitationCard config={config} event={event} wide={wide} />
        </div>
      </div>
      {music.hasMusic && !loading && (
        <button type="button" onClick={music.toggle} data-testid="music-toggle-btn" aria-label={music.playing ? "Pausar música" : "Reproducir música"}
          className="absolute top-10 right-3 z-40 w-10 h-10 rounded-full grid place-items-center backdrop-blur-md transition-transform duration-300 hover:scale-105"
          style={{ background: "color-mix(in srgb, var(--bg) 70%, transparent)", border: "1px solid color-mix(in srgb, var(--accent) 50%, transparent)", color: "var(--accent)" }}>
          {music.playing ? <Music2 size={16} className="animate-pulse" /> : <VolumeX size={16} />}
        </button>
      )}
      <AnimatePresence>{loading && <Preloader key={`p-${playKey}`} config={config} hosts={event?.hosts} onDone={done} gate={music.hasMusic} onOpen={open} />}</AnimatePresence>
    </div>
    </MusicProvider>
  );
};
