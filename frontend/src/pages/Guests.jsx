import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Nav } from "@/components/Navbar";
import { makeApi } from "@/lib/api";
import { toast } from "sonner";

export default function Guests() {
  const { invitationId } = useParams();
  const { getToken } = useAuth();
  const [inv, setInv] = useState(null);
  const [rsvps, setRsvps] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const api = makeApi(getToken);
        const [i, r] = await Promise.all([
          api.get(`/designs/${invitationId}`),
          api.get(`/designs/${invitationId}/rsvps`),
        ]);
        setInv({ ...i.data, title: i.data.name });
        setRsvps(r.data);
      } catch {
        toast.error("No pudimos cargar los invitados");
      }
    })();
  }, [getToken, invitationId]);

  const yes = rsvps.filter((r) => r.attending === "si");
  const no = rsvps.filter((r) => r.attending === "no");
  const maybe = rsvps.filter((r) => r.attending === "quiza");
  const totalGuests = yes.reduce((a, b) => a + (b.guests_count || 1), 0);

  return (
        <div className="min-h-screen" style={{ background: "#0B0C10", color: "#fff" }}>
          <Nav />
          <section className="mx-auto max-w-6xl px-6 py-16">
            <Link to="/mis-invitaciones" className="text-xs uppercase tracking-[0.4em] text-white/50 hover:text-white">← Mis invitaciones</Link>
            <h1 style={{ fontFamily: "'Cormorant Garamond', serif" }} className="mt-3 text-4xl tracking-tight md:text-5xl">{inv?.title || "Invitados"}</h1>
            <p className="mt-2 text-white/60">Confirmaciones recibidas · panel del anfitrión</p>

            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
              {[
                { l: "Confirmaciones", v: rsvps.length, c: "#FACC15" },
                { l: "Asisten", v: yes.length, c: "#A3E635" },
                { l: "Invitados totales", v: totalGuests, c: "#22D3EE" },
                { l: "No asisten", v: no.length, c: "#F472B6" },
              ].map((s) => (
                <div key={s.l} data-testid={`stat-${s.l}`} className="rounded-xl border border-white/10 p-5" style={{ background: "rgba(18,18,18,0.6)" }}>
                  <p className="text-[10px] uppercase tracking-[0.3em] text-white/50">{s.l}</p>
                  <p className="mt-2 text-4xl font-light" style={{ color: s.c }}>{s.v}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 overflow-x-auto rounded-2xl border border-white/10" style={{ background: "rgba(18,18,18,0.6)" }}>
              <table className="w-full text-sm">
                <thead className="text-xs uppercase tracking-[0.25em] text-white/50">
                  <tr><th className="p-4 text-left">Nombre</th><th className="p-4 text-left">Estado</th><th className="p-4 text-left">#</th><th className="p-4 text-left">Contacto</th><th className="p-4 text-left">Mensaje</th><th className="p-4 text-left">Fecha</th></tr>
                </thead>
                <tbody>
                  {rsvps.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-white/50">Aún no hay confirmaciones.</td></tr>
                  ) : rsvps.map((r) => (
                    <tr key={r.id} data-testid={`rsvp-row-${r.id}`} className="border-t border-white/5">
                      <td className="p-4">{r.guest_name}</td>
                      <td className="p-4">
                        <span className="rounded-full px-3 py-1 text-xs" style={{
                          background: r.attending === "si" ? "rgba(163,230,53,0.1)" : r.attending === "no" ? "rgba(244,114,182,0.1)" : "rgba(250,204,21,0.1)",
                          color: r.attending === "si" ? "#A3E635" : r.attending === "no" ? "#F472B6" : "#FACC15",
                        }}>{r.attending === "si" ? "Sí asiste" : r.attending === "no" ? "No asiste" : "Quizá"}</span>
                      </td>
                      <td className="p-4">{r.guests_count}</td>
                      <td className="p-4 text-white/60">{r.phone || r.email || "—"}</td>
                      <td className="p-4 text-white/70">{r.message || "—"}</td>
                      <td className="p-4 text-white/50">{new Date(r.created_at).toLocaleDateString("es-ES")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
  );
}
