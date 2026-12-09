export const EVENTS = [
  {
    id: "boda",
    name: "Boda",
    subtitle: "Celebra el amor con elegancia editorial",
    palette: ["#F4E9D8", "#C9A96E", "#1A1414"],
    heading: "Cormorant Garamond",
    vibe: "editorial",
    image: "https://images.unsplash.com/photo-1524824267900-2fa9cbf7a506?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MTN8MHwxfHNlYXJjaHw0fHxlbGVnYW50JTIwd2VkZGluZyUyMHJlY2VwdGlvbnxlbnwwfHx8fDE3OTU4OTE2NTF8MA&ixlib=rb-4.1.0&q=85",
  },
  {
    id: "xv",
    name: "XV Años",
    subtitle: "Luces de neón, protagonismo absoluto",
    palette: ["#F472B6", "#22D3EE", "#0A0A0A"],
    heading: "Cabinet Grotesk",
    vibe: "neon",
    image: "https://images.unsplash.com/photo-1689299314315-45b8c6a43674?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2OTV8MHwxfHNlYXJjaHwzfHxzd2VldCUyMDE1JTIwbmVvbiUyMHBhcnR5fGVufDB8fHx8MTc5NTg5MTY1MXww&ixlib=rb-4.1.0&q=85",
  },
  {
    id: "cumpleanos",
    name: "Cumpleaños",
    subtitle: "Confeti, chispa y buena vibra",
    palette: ["#FACC15", "#F472B6", "#0A0A0A"],
    heading: "Cabinet Grotesk",
    vibe: "party",
    image: "https://images.unsplash.com/photo-1770135005669-0094609c733e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODF8MHwxfHNlYXJjaHwzfHxoYXBweSUyMHBlb3BsZSUyMGNlbGVicmF0aW5nJTIwcGFydHl8ZW58MHx8fHwxNzk1ODkxNjUxfDA&ixlib=rb-4.1.0&q=85",
  },
  {
    id: "baby_shower",
    name: "Baby Shower",
    subtitle: "Dulce, suave y lleno de ilusión",
    palette: ["#FBCFE8", "#BAE6FD", "#1A1414"],
    heading: "Cormorant Garamond",
    vibe: "soft",
    image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "bautizo",
    name: "Bautizo",
    subtitle: "Momentos sagrados, luz tenue",
    palette: ["#FFFFFF", "#D4C9A1", "#1A1414"],
    heading: "Cormorant Garamond",
    vibe: "editorial",
    image: "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "graduacion",
    name: "Graduación",
    subtitle: "Confianza, futuro, logro",
    palette: ["#FACC15", "#1E293B", "#0A0A0A"],
    heading: "Cabinet Grotesk",
    vibe: "editorial",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "aniversario",
    name: "Aniversario",
    subtitle: "Tiempo que se celebra en serio",
    palette: ["#C9A96E", "#1A1414", "#F4E9D8"],
    heading: "Cormorant Garamond",
    vibe: "editorial",
    image: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "corporativo",
    name: "Corporativo",
    subtitle: "Diseño minimalista para marcas",
    palette: ["#22D3EE", "#0A0A0A", "#FFFFFF"],
    heading: "Cabinet Grotesk",
    vibe: "minimal",
    image: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
  },
];

export const getEvent = (id) => EVENTS.find((e) => e.id === id);
const dateOf = (event) => {
  const value = event?.date || event?.event_date;
  if (!value) return new Date(NaN);
  const time = event?.time || event?.event_time || "00:00";
  return new Date(`${value}T${time}:00`);
};

export const eventDate = dateOf;
export const formatDate = (event) => {
  const date = dateOf(event);
  return Number.isNaN(date.getTime()) ? "Fecha por confirmar" : new Intl.DateTimeFormat("es-MX", { dateStyle: "full" }).format(date);
};
export const formatShort = (event) => {
  const date = dateOf(event);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short" }).format(date);
};
export const photoSrc = (src) => src || "";

const locationText = (event) => [event?.venue, event?.address, event?.city].filter(Boolean).join(", ");
const enc = encodeURIComponent;
export const mapsUrl = (event) => `https://www.google.com/maps/search/?api=1&query=${enc(locationText(event))}`;
export const mapEmbedUrl = (event) => `https://maps.google.com/maps?q=${enc(locationText(event))}&output=embed`;
export const appleMapsUrl = (event) => `https://maps.apple.com/?q=${enc(locationText(event))}`;
export const wazeUrl = (event) => `https://waze.com/ul?q=${enc(locationText(event))}&navigate=yes`;
export const whatsappUrl = (event) => {
  const phone = (event?.phone || "").replace(/\D/g, "");
  const message = (event?.rsvp || "Hola, confirmo mi asistencia a {anfitriones}.").replace("{anfitriones}", event?.hosts || "").replace("{n}", "1");
  return `https://wa.me/${phone}?text=${enc(message)}`;
};
const calendarDate = (date) => Number.isNaN(date.getTime()) ? "" : date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
export const googleCalendarUrl = (event) => {
  const start = dateOf(event);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc(event?.kicker || "Evento")}&dates=${calendarDate(start)}/${calendarDate(end)}&details=${enc(event?.message || "")}&location=${enc(locationText(event))}`;
};
export const icsUrl = (event) => {
  const start = dateOf(event);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const content = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", `DTSTART:${calendarDate(start)}`, `DTEND:${calendarDate(end)}`, `SUMMARY:${event?.kicker || "Evento"}`, `LOCATION:${locationText(event)}`, `DESCRIPTION:${event?.message || ""}`, "END:VEVENT", "END:VCALENDAR"].join("\\r\\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(content)}`;
};
