import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { photoSrc } from "@/lib/event";
import { errMsg } from "@/lib/api";
import { ItineraryEditor, MusicField } from "./MediaFields";

const FIELDS = [
  ["kicker", "Título del evento"], ["hosts", "Nombres / Anfitriones"], ["date", "Fecha", "date"], ["time", "Hora", "time"],
  ["venue", "Salón / Lugar"], ["address", "Dirección"], ["city", "Ciudad"], ["dress", "Código de vestimenta"],
  ["phone", "WhatsApp para RSVP (con lada, ej. 5215512345678)", "tel"],
];

export const fieldCls = "w-full bg-white/[0.04] border border-white/10 rounded-lg px-3 py-2 text-sm text-bone placeholder:text-zinc-500 focus:outline-none focus:border-gold/60 transition-colors";

const PhotoField = ({ value, onChange, onUpload }) => {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { toast.error("Usa una imagen JPG, PNG o WEBP"); return; }
    if (f.size > 8 * 1024 * 1024) { toast.error("La imagen supera 8 MB"); return; }
    if (!onUpload) { onChange(URL.createObjectURL(f)); return; }
    setBusy(true);
    try {
      const url = await onUpload(f);
      if (url) { onChange(url); toast.success("Foto agregada"); }
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div data-testid="photo-field">
      <span className="block text-[11px] tracking-[0.18em] uppercase text-zinc-400 mb-1.5">Foto de los anfitriones</span>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={pick} data-testid="photo-file-input" />
      {value ? (
        <div className="flex items-center gap-3 p-2 rounded-xl border border-white/10">
          <img src={photoSrc(value)} alt="Foto del evento" className="w-16 h-16 rounded-lg object-cover" data-testid="photo-thumb" />
          <div className="flex-1 flex flex-wrap gap-2">
            <button type="button" onClick={() => ref.current?.click()} disabled={busy} data-testid="photo-change-btn" className="px-3 py-1.5 rounded-full border border-white/15 text-xs hover:border-gold/60 transition-colors">{busy ? "Subiendo…" : "Cambiar"}</button>
            <button type="button" onClick={() => onChange("")} data-testid="photo-remove-btn" className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-white/15 text-xs text-zinc-300 hover:text-red-300 transition-colors"><Trash2 size={12} /> Quitar</button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => ref.current?.click()} disabled={busy} data-testid="photo-upload-btn"
          className="w-full flex flex-col items-center gap-2 py-6 rounded-xl border border-dashed border-gold/50 text-gold text-sm hover:bg-gold/10 transition-colors disabled:opacity-60">
          {busy ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
          {busy ? "Subiendo foto…" : "Subir foto (JPG, PNG o WEBP · máx. 8 MB)"}
        </button>
      )}
    </div>
  );
};

export const EventForm = ({ event, onChange, onUpload }) => {
  const set = (k) => (e) => onChange({ ...event, [k]: e.target.value });
  return (
    <div className="space-y-3" data-testid="event-form">
      <PhotoField value={event?.photo} onChange={(photo) => onChange({ ...event, photo })} onUpload={onUpload} />
      <MusicField value={event?.music} name={event?.musicName} onChange={(music, musicName) => onChange({ ...event, music, musicName })} onUpload={onUpload} />
      {FIELDS.map(([k, label, type]) => (
        <label key={k} className="block">
          <span className="block text-[11px] tracking-[0.18em] uppercase text-zinc-400 mb-1.5">{label}</span>
          <input data-testid={`event-field-${k}`} type={type || "text"} value={event?.[k] || ""} onChange={set(k)} className={fieldCls} />
        </label>
      ))}
      <ItineraryEditor items={event?.itinerary} onChange={(itinerary) => onChange({ ...event, itinerary })} />

      <label className="block">
        <span className="block text-[11px] tracking-[0.18em] uppercase text-zinc-400 mb-1.5">Mensaje de bienvenida</span>
        <textarea data-testid="event-field-message" rows={3} value={event?.message || ""} onChange={set("message")} className={fieldCls} />
      </label>
      <label className="block">
        <span className="block text-[11px] tracking-[0.18em] uppercase text-zinc-400 mb-1.5">Mensaje RSVP ({"{anfitriones}"} y {"{n}"} se reemplazan)</span>
        <textarea data-testid="event-field-rsvp" rows={3} value={event?.rsvp || ""} onChange={set("rsvp")} className={fieldCls} />
      </label>
    </div>
  );
};
