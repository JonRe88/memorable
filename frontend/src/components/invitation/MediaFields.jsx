import { useRef, useState } from "react";
import { toast } from "sonner";
import { Loader2, Music2, Plus, Trash2, X } from "lucide-react";
import { errMsg } from "@/lib/api";
import { fieldCls } from "./EventForm";

const AUDIO = /^audio\/(mpeg|mp3|mp4|x-m4a|aac|ogg|wav|x-wav)$/;
const lbl = "block text-[11px] tracking-[0.18em] uppercase text-zinc-400 mb-1.5";

export const MusicField = ({ value, name, onChange, onUpload }) => {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!AUDIO.test(f.type)) { toast.error("Usa un audio MP3, M4A, OGG o WAV"); return; }
    if (f.size > 12 * 1024 * 1024) { toast.error("La canción supera 12 MB"); return; }
    if (!onUpload) { onChange(URL.createObjectURL(f), f.name); return; }
    setBusy(true);
    try {
      const url = await onUpload(f);
      if (url) { onChange(url, f.name); toast.success("Canción agregada"); }
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div data-testid="music-field">
      <span className={lbl}>Música de apertura</span>
      <input ref={ref} type="file" accept="audio/*" className="hidden" onChange={pick} data-testid="music-file-input" />
      {value ? (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-white/10">
          <span className="w-10 h-10 rounded-full bg-gold/15 text-gold grid place-items-center shrink-0"><Music2 size={16} /></span>
          <span className="flex-1 min-w-0 text-sm truncate" data-testid="music-name">{name || "Canción"}</span>
          <button type="button" onClick={() => ref.current?.click()} disabled={busy} data-testid="music-change-btn" className="px-3 py-1.5 rounded-full border border-white/15 text-xs hover:border-gold/60 transition-colors">{busy ? "Subiendo…" : "Cambiar"}</button>
          <button type="button" onClick={() => onChange("", "")} data-testid="music-remove-btn" className="p-1.5 text-zinc-400 hover:text-red-300" aria-label="Quitar canción"><Trash2 size={14} /></button>
        </div>
      ) : (
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} data-testid="music-upload-btn"
          className="w-full flex flex-col items-center gap-2 py-5 rounded-xl border border-dashed border-gold/50 text-gold text-sm hover:bg-gold/10 transition-colors disabled:opacity-60">
          {busy ? <Loader2 size={20} className="animate-spin" /> : <Music2 size={20} />}
          {busy ? "Subiendo canción…" : "Subir canción (MP3, M4A · máx. 12 MB)"}
        </button>
      )}
      <p className="mt-1.5 text-[11px] text-zinc-400">Suena cuando el invitado toca el sello para abrir la invitación.</p>
    </div>
  );
};

const blank = () => ({ id: Math.random().toString(36).slice(2, 9), label: "", time: "", venue: "", address: "" });

export const ItineraryEditor = ({ items, onChange }) => {
  const list = Array.isArray(items) ? items : [];
  const set = (i, k, v) => onChange(list.map((it, j) => (j === i ? { ...it, [k]: v } : it)));
  return (
    <div data-testid="itinerary-editor">
      <span className={lbl}>Itinerario (cada momento con su mapa)</span>
      <div className="space-y-3">
        {list.map((it, i) => (
          <div key={it.id || i} className="p-3 rounded-xl border border-white/10 space-y-2" data-testid={`itinerary-item-${i}`}>
            <div className="flex gap-2">
              <input value={it.label} onChange={(e) => set(i, "label", e.target.value)} placeholder="Ceremonia, Recepción, Fiesta…" className={fieldCls} data-testid={`itinerary-label-${i}`} />
              <input type="time" value={it.time} onChange={(e) => set(i, "time", e.target.value)} className={`${fieldCls} w-32`} data-testid={`itinerary-time-${i}`} />
              <button type="button" onClick={() => onChange(list.filter((_, j) => j !== i))} className="p-2 text-zinc-400 hover:text-red-300" aria-label="Quitar momento" data-testid={`itinerary-remove-${i}`}><X size={15} /></button>
            </div>
            <input value={it.venue} onChange={(e) => set(i, "venue", e.target.value)} placeholder="Lugar" className={fieldCls} data-testid={`itinerary-venue-${i}`} />
            <input value={it.address} onChange={(e) => set(i, "address", e.target.value)} placeholder="Dirección y ciudad" className={fieldCls} data-testid={`itinerary-address-${i}`} />
          </div>
        ))}
      </div>
      {list.length < 6 && (
        <button type="button" onClick={() => onChange([...list, blank()])} data-testid="itinerary-add-btn" className="mt-3 w-full flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-dashed border-gold/50 text-gold text-xs hover:bg-gold/10 transition-colors"><Plus size={13} /> Agregar momento</button>
      )}
    </div>
  );
};