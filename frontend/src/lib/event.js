const pad = (n) => String(n).padStart(2, "0");

export const eventDate = (ev) => new Date(`${ev?.date || "2027-01-01"}T${ev?.time || "00:00"}:00`);

export const formatDate = (ev) => {
  const d = eventDate(ev);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
};

export const formatShort = (ev) => {
  const d = eventDate(ev);
  if (isNaN(d)) return { day: "--", month: "", year: "" };
  return { day: pad(d.getDate()), month: d.toLocaleDateString("es-MX", { month: "short" }).replace(".", ""), year: d.getFullYear() };
};

const stamp = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
const place = (ev) => [ev?.venue, ev?.address, ev?.city].filter(Boolean).join(", ");
const title = (ev) => `${ev?.kicker || "Celebración"} · ${ev?.hosts || ""}`;

export const googleCalendarUrl = (ev) => {
  const s = eventDate(ev);
  const e = new Date(s.getTime() + 5 * 3600000);
  const q = new URLSearchParams({ action: "TEMPLATE", text: title(ev), dates: `${stamp(s)}/${stamp(e)}`, details: ev?.message || "", location: place(ev), ctz: "America/Mexico_City" });
  return `https://calendar.google.com/calendar/render?${q.toString()}`;
};

export const icsUrl = (ev) => {
  const s = eventDate(ev);
  const e = new Date(s.getTime() + 5 * 3600000);
  const q = new URLSearchParams({ title: title(ev), start: stamp(s), end: stamp(e), location: place(ev), description: ev?.message || "" });
  return `${process.env.REACT_APP_BACKEND_URL}/api/calendar.ics?${q.toString()}`;
};

export const photoSrc = (p) => (p && p.startsWith("/api/") ? `${process.env.REACT_APP_BACKEND_URL}${p}` : p || "");

export const mapsUrl = (ev) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place(ev))}`;
export const mapEmbedUrl = (ev) => `https://maps.google.com/maps?q=${encodeURIComponent(place(ev))}&z=15&output=embed&hl=es`;
export const appleMapsUrl = (ev) => `https://maps.apple.com/?q=${encodeURIComponent(place(ev))}`;
export const wazeUrl = (ev) => `https://waze.com/ul?q=${encodeURIComponent(place(ev))}&navigate=yes`;

export const whatsappUrl = (ev) => {
  const msg = (ev?.rsvp || "¡Hola! Confirmo mi asistencia.").replace("{anfitriones}", ev?.hosts || "").replace("{n}", "__");
  const phone = (ev?.phone || "").replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
};
