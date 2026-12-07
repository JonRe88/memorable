import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { photoSrc } from "@/lib/event";

const MusicCtx = createContext({ play: () => {}, toggle: () => {}, playing: false, hasMusic: false });

export const useMusic = () => useContext(MusicCtx);

export const useAudio = (music) => {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const src = photoSrc(music);
  useEffect(() => {
    if (!src) return undefined;
    const a = new Audio(src);
    a.loop = true;
    a.preload = "auto";
    a.volume = 0.8;
    const sync = () => setPlaying(!a.paused);
    a.addEventListener("play", sync);
    a.addEventListener("pause", sync);
    ref.current = a;
    return () => {
      a.pause();
      a.removeEventListener("play", sync);
      a.removeEventListener("pause", sync);
      ref.current = null;
      setPlaying(false);
    };
  }, [src]);
  const play = useCallback(() => { ref.current?.play().catch(() => null); }, []);
  const toggle = useCallback(() => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => null);
    else a.pause();
  }, []);
  return { play, toggle, playing, hasMusic: !!src };
};

export const MusicProvider = ({ value, children }) => <MusicCtx.Provider value={value}>{children}</MusicCtx.Provider>;
