import { EVENTS } from "./events";

// Palette variations per vibe
const PALETTES = {
  neon: [
    ["#F472B6", "#22D3EE", "#0A0A0A"],
    ["#F0ABFC", "#FACC15", "#0A0A0A"],
    ["#22D3EE", "#F472B6", "#0A0A0A"],
    ["#A78BFA", "#F0ABFC", "#0A0A0A"],
    ["#FACC15", "#F472B6", "#0A0A0A"],
  ],
  editorial: [
    ["#F4E9D8", "#C9A96E", "#1A1414"],
    ["#E8DCCA", "#8C6E3F", "#1E1A14"],
    ["#F2EAE0", "#A18461", "#1A1414"],
    ["#FFFFFF", "#D4C9A1", "#1A1414"],
    ["#F6F1EA", "#2D2A24", "#8C6E3F"],
  ],
  party: [
    ["#FACC15", "#F472B6", "#0A0A0A"],
    ["#F97316", "#FDE047", "#0A0A0A"],
    ["#22D3EE", "#FACC15", "#0A0A0A"],
    ["#F472B6", "#FDE047", "#0A0A0A"],
    ["#A3E635", "#FACC15", "#0A0A0A"],
  ],
  soft: [
    ["#FBCFE8", "#BAE6FD", "#1A1414"],
    ["#FCE7F3", "#DBEAFE", "#1F2937"],
    ["#FEF3C7", "#FBCFE8", "#1A1414"],
    ["#DDD6FE", "#FBCFE8", "#1A1414"],
    ["#BBF7D0", "#FEF3C7", "#1A1414"],
  ],
  minimal: [
    ["#22D3EE", "#0A0A0A", "#FFFFFF"],
    ["#FACC15", "#0A0A0A", "#FFFFFF"],
    ["#FFFFFF", "#0A0A0A", "#A1A1AA"],
    ["#F472B6", "#0A0A0A", "#FFFFFF"],
    ["#A3E635", "#0A0A0A", "#FFFFFF"],
  ],
};

const FONTS = {
  neon: ["Cabinet Grotesk", "Space Grotesk", "Clash Display", "Syne", "Orbitron"],
  editorial: ["Cormorant Garamond", "Playfair Display", "Fraunces", "DM Serif Display", "Libre Caslon Text"],
  party: ["Cabinet Grotesk", "Bricolage Grotesque", "Space Grotesk", "Clash Display", "Syne"],
  soft: ["Cormorant Garamond", "Fraunces", "DM Serif Display", "Playfair Display", "Libre Caslon Text"],
  minimal: ["Space Grotesk", "Cabinet Grotesk", "Clash Display", "Bricolage Grotesque", "Syne"],
};

const LAYOUTS = ["center", "split", "poster", "minimal"];
const EFFECTS_BY_VIBE = {
  neon: ["neon", "particles", "sparkle", "neon", "particles"],
  editorial: ["sparkle", "none", "particles", "aurora", "none"],
  party: ["particles", "sparkle", "neon", "particles", "aurora"],
  soft: ["sparkle", "particles", "aurora", "none", "sparkle"],
  minimal: ["none", "particles", "aurora", "none", "sparkle"],
};

const SAMPLE_COPIES = {
  boda: { title: "Carlos & Valentina", subtitle: "Nos casamos" },
  xv: { title: "Mis XV", subtitle: "Sofía Alejandra" },
  cumpleanos: { title: "¡Cumplo años!", subtitle: "Celebremos juntos" },
  baby_shower: { title: "Es un milagro", subtitle: "Baby Shower" },
  bautizo: { title: "Mi Bautizo", subtitle: "Emilia" },
  comunion: { title: "Mi Primera Comunión", subtitle: "Santiago Ruiz" },
  graduacion: { title: "Graduación", subtitle: "Generación 2026" },
  aniversario: { title: "25 Años Juntos", subtitle: "Aniversario" },
  corporativo: { title: "Launch 2026", subtitle: "Evento Corporativo" },
};

// Deterministic PRNG so every refresh keeps the same 50 templates per event
function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildTemplates(eventId) {
  const ev = EVENTS.find((e) => e.id === eventId);
  if (!ev) return [];
  const rand = mulberry32(eventId.split("").reduce((a, c) => a + c.charCodeAt(0), 0));
  const palettes = PALETTES[ev.vibe] || PALETTES.editorial;
  const fonts = FONTS[ev.vibe] || FONTS.editorial;
  const effects = EFFECTS_BY_VIBE[ev.vibe] || ["none"];
  const copies = SAMPLE_COPIES[eventId];

  const templates = [];
  for (let i = 0; i < 50; i++) {
    const palette = palettes[Math.floor(rand() * palettes.length)];
    const headingFont = fonts[Math.floor(rand() * fonts.length)];
    const bodyFont = "Manrope";
    const effect = effects[Math.floor(rand() * effects.length)];
    const layout = LAYOUTS[Math.floor(rand() * LAYOUTS.length)];
    templates.push({
      id: `${eventId}-${String(i + 1).padStart(2, "0")}`,
      number: i + 1,
      event_type: eventId,
      name: `${ev.name} · Plantilla ${String(i + 1).padStart(2, "0")}`,
      primary_color: palette[0],
      secondary_color: palette[1],
      bg_color: palette[2],
      accent_color: palette[0],
      font_heading: headingFont,
      font_body: bodyFont,
      effect,
      layout,
      title: copies.title,
      subtitle: copies.subtitle,
      message: "Nos encantaría contar con tu presencia en este día tan especial.",
    });
  }
  return templates;
}

export function getTemplate(eventId, templateId) {
  return buildTemplates(eventId).find((t) => t.id === templateId);
}