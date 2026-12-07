import { CalendarPlus, CalendarDays, MapPin, Map as MapIcon, Navigation, MessageCircle } from "lucide-react";
import { appleMapsUrl, googleCalendarUrl, icsUrl, mapEmbedUrl, mapsUrl, wazeUrl, whatsappUrl } from "@/lib/event";

const btn = "flex items-center justify-center gap-1.5 px-2 py-2.5 rounded-full text-[12px] tracking-wide whitespace-nowrap transition-[transform,background-color] duration-300 hover:-translate-y-0.5";
const ghost = { border: "1px solid color-mix(in srgb, var(--accent) 45%, transparent)", color: "var(--ink)", background: "color-mix(in srgb, var(--ink) 4%, transparent)" };
const label = "text-[10px] tracking-[0.3em] uppercase mb-1.5 text-center";

export const EventActions = ({ event }) => (
  <div className="w-full space-y-3" data-testid="invitation-actions">
    <div>
      <p className={label} style={{ color: "var(--accent)" }}>Guardar la fecha</p>
      <div className="grid grid-cols-2 gap-2">
        <a data-testid="add-to-calendar-ics-btn" href={icsUrl(event)} className={btn} style={ghost}><CalendarPlus size={14} /> Calendario</a>
        <a data-testid="google-calendar-btn" href={googleCalendarUrl(event)} target="_blank" rel="noreferrer" className={btn} style={ghost}><CalendarDays size={14} /> Google</a>
      </div>
    </div>
    <div>
      <p className={label} style={{ color: "var(--accent)" }}>Cómo llegar</p>
      <div className="relative mb-2 h-44 rounded-2xl overflow-hidden" style={{ border: "1px solid color-mix(in srgb, var(--accent) 40%, transparent)" }}>
        <iframe key={mapEmbedUrl(event)} title={`Mapa de ${event?.venue || "el evento"}`} src={mapEmbedUrl(event)} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 w-full h-full border-0 grayscale-[35%] contrast-[1.05]" data-testid="invitation-map" />
        <a href={mapsUrl(event)} target="_blank" rel="noreferrer" data-testid="invitation-map-open" className="absolute left-2 bottom-2 px-3 py-1.5 rounded-full text-[11px] backdrop-blur-md"
          style={{ background: "color-mix(in srgb, var(--bg) 80%, transparent)", color: "var(--ink)" }}>{event?.venue || "Ver mapa"}</a>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <a data-testid="apple-maps-btn" href={appleMapsUrl(event)} target="_blank" rel="noreferrer" className={btn} style={ghost}><MapIcon size={14} /> Maps</a>
        <a data-testid="google-maps-btn" href={mapsUrl(event)} target="_blank" rel="noreferrer" className={btn} style={ghost}><MapPin size={14} /> Google</a>
        <a data-testid="waze-btn" href={wazeUrl(event)} target="_blank" rel="noreferrer" className={btn} style={ghost}><Navigation size={14} /> Waze</a>
      </div>
    </div>
    <a data-testid="whatsapp-rsvp-btn" href={whatsappUrl(event)} target="_blank" rel="noreferrer" className={`${btn} w-full py-3 text-[13px] font-medium`} style={{ background: "var(--accent)", color: "var(--bg)" }}>
      <MessageCircle size={15} /> Confirmar asistencia por WhatsApp
    </a>
  </div>
);

