import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth, useUser, Show } from "@/context/AuthContext";
import NavBar from "@/components/Navbar";
import { makeApi } from "@/lib/api";
import { getEvent } from "@/lib/events";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function MyInvitations() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const [items, setItems] = useState(null);

  const load = useCallback(async () => {
    try {
      const api = makeApi(getToken);
      const res = await api.get("/invitations");
      setItems(res.data);
    } catch {
      toast.error("No pudimos cargar tus invitaciones");
      setItems([]);
    }
  }, [getToken]);

  useEffect(() => { load(); }, [load]);

  const remove = async (id) => {
    if (!window.confirm("¿Eliminar esta invitación?")) return;
    try {
      const api = makeApi(getToken);
      await api.delete(`/invitations/${id}`);
      toast.success("Eliminada");
      load();
    } catch { toast.error("Error"); }
  };

  return (
    <>
      <Show when="signed-out">
        <Navigate to="/sign-in" replace />
      </Show>
      <Show when="signed-in">
        <div className="min-h-screen" style={{ background: "#0B0C10", color: "#fff" }}>
          <NavBar />
          <section className="mx-auto max-w-7xl px-6 py-16">
            <p className="text-[11px] uppercase tracking-[0.4em] text-white/50">Hola, {user?.firstName || "anfitrión"}</p>
            <h1 style={{ fontFamily: "'Cormorant Garamond', serif" }} className="mt-3 text-5xl tracking-tight md:text-6xl">Mis invitaciones</h1>

            {items === null ? (
              <p className="mt-10 text-white/60">Cargando…</p>
            ) : items.length === 0 ? (
              <div className="mt-16 rounded-2xl border border-white/10 p-12 text-center" style={{ background: "rgba(18,18,18,0.6)" }}>
                <p className="text-white/70">Aún no tienes invitaciones.</p>
                <Link to="/eventos"><Button data-testid="empty-create" className="mt-6 rounded-full bg-[#FACC15] text-black hover:bg-[#FDE047]">Crear mi primera invitación</Button></Link>
              </div>
            ) : (
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {items.map((inv) => {
                  const ev = getEvent(inv.event_type);
                  return (
                    <div key={inv.id} data-testid={`invite-card-${inv.id}`} className="rounded-2xl border border-white/10 p-5" style={{ background: "rgba(18,18,18,0.6)" }}>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-[0.3em]" style={{ color: inv.primary_color }}>{ev?.name}</span>
                        <span className={`text-[10px] uppercase tracking-[0.3em] ${inv.paid ? "text-emerald-400" : "text-white/40"}`}>{inv.paid ? "Publicada" : "Borrador"}</span>
                      </div>
                      <h3 style={{ fontFamily: `'${inv.font_heading}', serif` }} className="mt-3 truncate text-2xl">{inv.title}</h3>
                      <p className="mt-1 truncate text-sm text-white/50">{inv.venue || "Sin lugar"}</p>
                      <div className="mt-5 flex flex-wrap gap-2">
                        <Link to={`/editor/${inv.id}`}><Button size="sm" variant="outline" className="rounded-full border-white/20 bg-transparent">Editar</Button></Link>
                        {inv.paid && inv.slug && (
                          <>
                            <Link to={`/invitados/${inv.id}`}><Button data-testid={`guests-${inv.id}`} size="sm" variant="outline" className="rounded-full border-white/20 bg-transparent">Invitados</Button></Link>
                            <a href={`/i/${inv.slug}`} target="_blank" rel="noreferrer"><Button size="sm" className="rounded-full bg-[#FACC15] text-black hover:bg-[#FDE047]">Ver público</Button></a>
                          </>
                        )}
                        <Button size="sm" variant="outline" onClick={() => remove(inv.id)} className="rounded-full border-white/20 bg-transparent text-red-300 hover:bg-red-500/10">Borrar</Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </Show>
    </>
  );
}
