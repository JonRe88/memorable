import { Link } from "react-router-dom";
import { Nav } from "@/components/Navbar";
import { EVENTS } from "@/lib/events";
import { Footer } from "@/components/Footer";

export default function Events() {
  return (
    <div className="min-h-screen" style={{ background: "#0B0C10", color: "#fff" }}>
      <Nav />
      <section className="mx-auto max-w-7xl px-6 py-16">
        <p className="text-[11px] uppercase tracking-[0.5em] text-white/50">Paso 1 de 3</p>
        <h1 style={{ fontFamily: "'Cormorant Garamond', serif" }} className="mt-3 text-5xl tracking-tight md:text-6xl">¿Qué celebras?</h1>
        <p className="mt-4 max-w-xl text-white/60">Selecciona el tipo de evento. Cada categoría tiene 50 plantillas editables.</p>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {EVENTS.map((ev) => (
            <Link
              key={ev.id}
              to={`/eventos/${ev.id}`}
              data-testid={`event-tile-${ev.id}`}
              className="group relative overflow-hidden rounded-2xl border border-white/10"
              style={{ aspectRatio: "3 / 4", background: ev.palette[2] }}
            >
              <img src={ev.image} alt={ev.name} className="absolute inset-0 h-full w-full object-cover opacity-40 transition duration-700 group-hover:scale-105 group-hover:opacity-70" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 40%, rgba(10,10,10,0.95) 100%)" }} />
              <div className="relative z-10 flex h-full flex-col justify-end p-6">
                <p className="text-[10px] uppercase tracking-[0.4em] text-white/60">{ev.subtitle}</p>
                <h3 style={{ fontFamily: `'${ev.heading}', serif`, color: ev.palette[0] }} className="mt-2 text-3xl tracking-tight">{ev.name}</h3>
                <span className="mt-3 text-xs uppercase tracking-[0.3em] text-white/50">50 plantillas →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
}
