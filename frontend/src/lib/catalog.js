export const CATEGORIES = [
  { id: "bodas", label: "Bodas", event: { kicker: "Nos casamos", hosts: "Valeria & Andrés", date: "2027-04-17", time: "18:30", venue: "Hacienda San Gabriel de las Palmas", address: "Carretera Federal México-Acapulco km 136", city: "Amacuzac, Morelos", dress: "Etiqueta rigurosa", message: "Con la bendición de nuestros padres, tenemos el honor de invitarte a celebrar el inicio de nuestra vida juntos.", itinerary: [
    { id: "c", label: "Ceremonia religiosa", time: "17:00", venue: "Catedral de Cuernavaca", address: "Av. Hidalgo 17, Centro, Cuernavaca, Morelos" },
    { id: "r", label: "Recepción", time: "18:30", venue: "Hacienda San Gabriel de las Palmas", address: "Amacuzac, Morelos" },
    { id: "f", label: "Fiesta", time: "21:00", venue: "Jardín Borda", address: "Av. Morelos 271, Centro, Cuernavaca, Morelos" },
  ] } },
  { id: "xv", label: "XV Años", event: { kicker: "Mis XV años", hosts: "Ximena Robles", date: "2027-03-06", time: "20:00", venue: "Salón Casa Real", address: "Av. Patria 1891", city: "Guadalajara, Jalisco", dress: "Formal · tonos pastel", message: "Hay momentos que se esperan toda la vida. Acompáñame a celebrar mis quince años.", itinerary: [
    { id: "c", label: "Misa de acción de gracias", time: "18:00", venue: "Templo Expiatorio", address: "Calle Manuel López Cotilla 935, Guadalajara, Jalisco" },
    { id: "r", label: "Recepción", time: "20:00", venue: "Salón Casa Real", address: "Av. Patria 1891, Guadalajara, Jalisco" },
    { id: "f", label: "Fiesta", time: "22:00", venue: "Salón Casa Real · Terraza", address: "Av. Patria 1891, Guadalajara, Jalisco" },
  ] } },
  { id: "cumpleanos", label: "Cumpleaños", event: { kicker: "Cumpleaños 40", hosts: "Rodrigo Medina", date: "2027-02-13", time: "21:00", venue: "Terraza Ámbar Rooftop", address: "Calle Ámsterdam 240", city: "Ciudad de México", dress: "Cocktail", message: "Cuatro décadas merecen una noche inolvidable. Brindemos juntos." } },
  { id: "bautizos", label: "Bautizos", event: { kicker: "Mi bautizo", hosts: "Mateo Álvarez", date: "2027-01-30", time: "12:00", venue: "Parroquia de San Juan Bautista", address: "Plaza Hidalgo 1", city: "Coyoacán, CDMX", dress: "Blanco y tonos claros", message: "Con alegría en el corazón, mis papás y padrinos te invitan a mi bautizo." } },
  { id: "graduaciones", label: "Graduaciones", event: { kicker: "Mi graduación", hosts: "Sofía Hernández", date: "2027-06-25", time: "19:00", venue: "Auditorio Luis Elizondo", address: "Av. Eugenio Garza Sada 2501", city: "Monterrey, Nuevo León", dress: "Formal", message: "Lo logré. Celebremos juntos el final de una etapa y el comienzo de otra." } },
  { id: "corporativos", label: "Corporativos", event: { kicker: "Gala anual", hosts: "Grupo Altavista", date: "2027-05-20", time: "20:00", venue: "Salón de los Espejos", address: "Paseo de la Reforma 50", city: "Ciudad de México", dress: "Black tie", message: "Una noche para reconocer el talento que nos trajo hasta aquí." } },
  { id: "infantiles", label: "Infantiles", event: { kicker: "¡Cumplo 6!", hosts: "Emilia", date: "2027-02-27", time: "16:00", venue: "Jardín Los Encinos", address: "Av. de las Flores 112", city: "Querétaro, Qro.", dress: "Casual · disfraz opcional", message: "¡Habrá pastel, juegos y mucha magia! Ven a celebrar conmigo." } },
  { id: "religiosos", label: "Religiosos", event: { kicker: "Mi primera comunión", hosts: "Santiago Ruiz", date: "2027-05-08", time: "11:00", venue: "Catedral de Puebla", address: "Av. 3 Ote. s/n, Centro", city: "Puebla, Puebla", dress: "Formal", message: "Recibiré a Jesús por primera vez y me encantaría compartir este día contigo." } },
  { id: "aniversarios", label: "Aniversarios", event: { kicker: "Bodas de plata · 25 años", hosts: "Lucía & Ernesto", date: "2027-09-11", time: "19:30", venue: "Viñedo Los Arcos", address: "Carretera Ensenada-Tecate km 73", city: "Valle de Guadalupe, B.C.", dress: "Elegante de verano", message: "Veinticinco años después, seguimos eligiéndonos. Celebra con nosotros." } },
];

export const THEMES = [
  { id: "oro", name: "Oro Imperial", bg: "#0A0A0C", bg2: "#2A2111", ink: "#FAF4E8", accent: "#E6CA65", fontHeading: "Playfair Display", fontBody: "DM Sans" },
  { id: "rosa", name: "Rosa Cantera", bg: "#1A1316", bg2: "#3A2129", ink: "#FFF0F4", accent: "#F2B8C6", fontHeading: "Cormorant Garamond", fontBody: "DM Sans" },
  { id: "esmeralda", name: "Esmeralda", bg: "#071714", bg2: "#123A31", ink: "#ECFDF5", accent: "#D9C27A", fontHeading: "Cinzel", fontBody: "Montserrat" },
  { id: "zafiro", name: "Zafiro Nocturno", bg: "#09101F", bg2: "#18294D", ink: "#EFF6FF", accent: "#9CC3FA", fontHeading: "Bodoni Moda", fontBody: "Space Grotesk" },
  { id: "terracota", name: "Terracota", bg: "#1C120E", bg2: "#4A2717", ink: "#FFF7ED", accent: "#F4A261", fontHeading: "Marcellus", fontBody: "DM Sans" },
  { id: "borgona", name: "Borgoña Velvet", bg: "#1F0A10", bg2: "#4A1324", ink: "#FDF2F8", accent: "#E9B872", fontHeading: "Bodoni Moda", fontBody: "Montserrat" },
  { id: "perla", name: "Perla Minimal", bg: "#F4F1EA", bg2: "#E4DED2", ink: "#1C1B19", accent: "#8A6A2F", fontHeading: "Syne", fontBody: "Space Grotesk" },
  { id: "lavanda", name: "Lavanda Mística", bg: "#140E1E", bg2: "#30204A", ink: "#FAF5FF", accent: "#D4B5FF", fontHeading: "Cormorant Garamond", fontBody: "DM Sans" },
  { id: "cava", name: "Cava Vintage", bg: "#F6EEDC", bg2: "#E8D9B5", ink: "#2B2116", accent: "#9C6B1F", fontHeading: "Great Vibes", fontBody: "Playfair Display" },
  { id: "aguamarina", name: "Aguamarina", bg: "#09171C", bg2: "#11343F", ink: "#F0FDFA", accent: "#5EEAD4", fontHeading: "Marcellus", fontBody: "DM Sans" },
];

export const COMPOSITIONS = [
  { id: "monolito", name: "Monolito Editorial", desc: "Columna central, marco doble y tipografía monumental." },
  { id: "diptico", name: "Díptico Asimétrico", desc: "Split 60/40 de revista: monograma y detalles." },
  { id: "bento", name: "Bento Papelería", desc: "Celdas modulares: fecha, lugar, código y RSVP." },
  { id: "arco", name: "Portal de Arco", desc: "Silueta de arco con fechador grabado en el ápice." },
  { id: "sobre", name: "Sobre con Lacre", desc: "Sobre que se abre al romper el sello de lacre." },
];

export const EFFECTS = [
  { id: "aurora", name: "Aurora" }, { id: "particles", name: "Polvo estelar" }, { id: "confetti", name: "Confeti" },
  { id: "fireflies", name: "Luciérnagas" }, { id: "petals", name: "Pétalos" }, { id: "rain", name: "Estrellas fugaces" },
  { id: "bokeh", name: "Bokeh" }, { id: "shimmer", name: "Champaña" }, { id: "ribbons", name: "Cintas" }, { id: "spotlight", name: "Spotlight" },
];

export const PRELOADERS = [
  { id: "lacre", name: "Sello de lacre" }, { id: "monograma", name: "Monograma" }, { id: "cinta", name: "Cinta de seda" },
  { id: "aurora", name: "Velo aurora" }, { id: "pulso", name: "Pulsar" },
];

export const MOTIFS = [
  { id: "orla", name: "Orla clásica" }, { id: "deco", name: "Art Déco" }, { id: "botanico", name: "Botánico" },
  { id: "estrellas", name: "Constelación" }, { id: "ninguno", name: "Sin motivo" },
];

export const FONTS = ["Playfair Display", "Cormorant Garamond", "Cinzel", "Bodoni Moda", "Marcellus", "Great Vibes", "Syne", "DM Sans", "Montserrat", "Space Grotesk"];

const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

export const CATALOG = CATEGORIES.flatMap((c, ci) =>
  THEMES.flatMap((t, ti) =>
    COMPOSITIONS.map((k, ki) => {
      const n = ci * 50 + ti * 5 + ki + 1;
      return {
        id: `${c.id}-${t.id}-${k.id}`, n, category: c.id, categoryLabel: c.label, theme: t.id, themeName: t.name,
        composition: k.id, compositionName: k.name, hosts: c.event.hosts,
        effect: EFFECTS[(ci + ti * 3 + ki) % 10].id, preloader: PRELOADERS[(ci + ti + ki * 2) % 5].id,
        motif: MOTIFS[(ti + ki) % 4].id, popularity: hash(`${c.id}${t.id}${k.id}`) % 1000,
      };
    })
  )
);

export const getTemplate = (id) => CATALOG.find((t) => t.id === id) || CATALOG[0];
export const getCategory = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
export const getTheme = (id) => THEMES.find((t) => t.id === id) || THEMES[0];

export const templateConfig = (tpl) => {
  const { id: _id, name: _n, ...palette } = getTheme(tpl.theme);
  return { ...palette, composition: tpl.composition, effect: tpl.effect, preloader: tpl.preloader, motif: tpl.motif };
};

export const templateEvent = (tpl) => ({ ...getCategory(tpl.category).event, phone: "5215512345678", rsvp: "¡Hola! Confirmo mi asistencia a la celebración de {anfitriones}. Seremos {n} personas." });

export const initials = (hosts = "") => {
  const parts = hosts.split(/&| y /i).map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (hosts.trim()[0] || "M").toUpperCase();
};