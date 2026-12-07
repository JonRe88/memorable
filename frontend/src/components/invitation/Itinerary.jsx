import { MapPin, Navigation, Map as MapIcon } from "lucide-react";
import { appleMapsUrl, mapEmbedUrl, mapsUrl, wazeUrl } from "@/lib/event";

const chip = "flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] transition-transform duration-300 hover:-translate-y-0.5";
const ghost = { border: "1px solid color-mix(in srgb, var(--accent) 40%, transparent)", color: "var(--ink)" };

const Stop = ({ it, ev, i }) => {
  const loc = { venue: it.venue, address: it.address, city: it.address ? "" : ev.city };
  return (
    <li className="relative pl-7" data-testid={`itinerary-stop-${i}`}>
      <span className="absolute left-0 top-1.5 w-3 h-3 rotate-45" style={{ background: "var(--accent)" }} />
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="text-xl leading-tight" style={{ fontFamily: "var(--fh)" }}>{it.label || "Momento"}</h4>
        {it.time && <span className="text-sm tabular-nums shrink-0" style={{ color: "var(--accent)" }}>{it.time} h</span>}
      </div>
      {it.venue && <p className="text-[14px] mt-0.5">{it.venue}</p>}
      {it.address && <p className="text-[12px]" style={{ color: "color-mix(in srgb, var(--ink) 75%, transparent)" }}>{it.address}</p>}
      {(it.venue || it.address) && (
        <>
          <div className="relative mt-3 h-32 rounded-xl overflow-hidden" style={{ border: "1px solid color-mix(in srgb, var(--accent) 35%, transparent)" }}>
            <iframe key={mapEmbedUrl(loc)} title={`Mapa de ${it.label || "momento"}`} src={mapEmbedUrl(loc)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="absolute inset-0 w-full h-full border-0 grayscale-[35%]" data-testid={`itinerary-map-${i}`} />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <a href={appleMapsUrl(loc)} target="_blank" rel="noreferrer" className={chip} style={ghost} data-testid={`itinerary-apple-${i}`}><MapIcon size={12} /> Maps</a>
            <a href={mapsUrl(loc)} target="_blank" rel="noreferrer" className={chip} style={ghost} data-testid={`itinerary-google-${i}`}><MapPin size={12} /> Google</a>
            <a href={wazeUrl(loc)} target="_blank" rel="noreferrer" className={chip} style={ghost} data-testid={`itinerary-waze-${i}`}><Navigation size={12} /> Waze</a>
          </div>
        </>
      )}
    </li>
  );
};

export const Itinerary = ({ ev }) => {
  const items = Array.isArray(ev?.itinerary) ? ev.itinerary.filter((it) => it?.label || it?.venue) : [];
  if (!items.length) return null;
  return (
    <div className="w-full text-left" data-testid="invitation-itinerary">
      <p className="text-[10px] tracking-[0.3em] uppercase mb-4 text-center" style={{ color: "var(--accent)" }}>Itinerario</p>
      <ol className="space-y-6 relative">
        <span className="absolute left-[5px] top-2 bottom-2 w-px" style={{ background: "color-mix(in srgb, var(--accent) 35%, transparent)" }} />
        {items.map((it, i) => <Stop key={it.id || i} it={it} ev={ev} i={i} />)}
      </ol>
    </div>
  );
};

