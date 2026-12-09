import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Nav } from "@/components/Navbar";
import InvitationRenderer from "@/components/InvitationRenderer";
import { CATEGORY_FOR_EVENT, getEvent } from "@/lib/events";
import { buildTemplates } from "@/lib/templates";
import { CATALOG, CATEGORIES } from "@/lib/catalog";

const COMPOSITION_FOR_LAYOUT = { center: "monolito", split: "diptico", poster: "arco", minimal: "bento" };

export default function Gallery() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const ev = getEvent(eventId);
  const templates = useMemo(() => buildTemplates(eventId), [eventId]);

  if (!ev) return <main className="min-h-screen p-10 text-white">Evento no encontrado. <Link className="text-gold" to="/catalogo">Volver a eventos</Link></main>;

  const selectTemplate = (tpl) => {
    const categoryId = CATEGORY_FOR_EVENT[eventId] || eventId;
    const category = CATEGORIES.find((item) => item.id === categoryId) || CATEGORIES[0];
    const studioTemplate = CATALOG.find((item) => item.category === categoryId && item.composition === (COMPOSITION_FOR_LAYOUT[tpl.layout] || "monolito"))
      || CATALOG.find((item) => item.category === categoryId)
      || CATALOG[0];
    const event = {
      ...category.event,
      kicker: tpl.subtitle || category.event.kicker,
      hosts: tpl.title || category.event.hosts,
      message: tpl.message || category.event.message,
    };
    const config = {
      bg: tpl.bg_color,
      bg2: tpl.bg_color,
      ink: tpl.primary_color,
      accent: tpl.accent_color || tpl.secondary_color,
      fontHeading: tpl.font_heading,
      fontBody: tpl.font_body,
      composition: COMPOSITION_FOR_LAYOUT[tpl.layout] || "monolito",
      effect: ({ neon: "particles", sparkle: "shimmer", none: "none" })[tpl.effect] || tpl.effect,
      preloader: "lacre",
      motif: "orla",
    };
    navigate(`/invitacion/${studioTemplate.id}`, {
      state: {
        event,
        config,
        name: tpl.name,
        previewNumber: tpl.number,
        previewCategory: ev.name,
      },
    });
  };

  return (
    <div className="min-h-screen" style={{ background: "#0B0C10", color: "#fff" }}>
      <Nav />
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Link to="/catalogo" data-testid="back-events" className="text-xs uppercase tracking-[0.4em] text-white/50 hover:text-white">← Eventos</Link>
            <h1 style={{ fontFamily: `'${ev.heading}', serif`, color: ev.palette[0] }} className="mt-3 text-5xl tracking-tight md:text-6xl">{ev.name}</h1>
            <p className="mt-2 text-white/60">50 diseños · elige uno para verlo</p>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {templates.map((tpl) => (
            <button key={tpl.id} type="button" data-testid={`template-${tpl.id}`} onClick={() => selectTemplate(tpl)}
              className="group relative overflow-hidden rounded-2xl border border-white/10 text-left transition hover:-translate-y-1 hover:border-white/30"
              style={{ aspectRatio: "9/16" }}>
              <div className="absolute inset-0 pointer-events-none"><InvitationRenderer data={tpl} /></div>
              <div className="absolute inset-x-0 bottom-0 z-20 flex items-center justify-between p-3 text-xs uppercase tracking-[0.3em] opacity-0 transition group-hover:opacity-100" style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.9), transparent)" }}>
                <span className="text-white/80">#{String(tpl.number).padStart(2, "0")}</span>
                <span style={{ color: tpl.primary_color }}>Ver invitación →</span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
