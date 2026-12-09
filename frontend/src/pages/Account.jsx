import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ExternalLink, Pencil, Plus, Send, Trash2 } from "lucide-react";
import { Nav } from "@/components/Navbar";
import { Eyebrow, MaskLines } from "@/components/Motion";
import { MiniPreview } from "@/components/invitation/MiniPreview";
import { getTemplate } from "@/lib/catalog";
import { api, errMsg } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const DesignRow = ({ d, onDelete }) => (
  <div className="grid grid-cols-[88px_1fr] sm:grid-cols-[110px_1fr_auto] gap-5 items-center py-6 border-b border-white/10" data-testid={`design-row-${d.id}`}>
    <div className="w-[88px] sm:w-[110px] aspect-[3/4] rounded-lg overflow-hidden border border-white/10 relative"><div className="absolute top-0 left-0 w-[220px] origin-top-left scale-[0.4] sm:scale-50"><MiniPreview tpl={getTemplate(d.template_id)} config={d.config} event={d.event} /></div></div>
    <div className="min-w-0">
      <span className={`inline-block font-mono text-[10px] tracking-[0.25em] px-2.5 py-1 rounded-full ${d.status === "published" ? "bg-emerald-400/15 text-emerald-300" : "bg-white/5 text-zinc-300"}`}>{d.status === "published" ? "PUBLICADA" : "BORRADOR"}</span>
      <h3 className="mt-2 font-display text-2xl truncate">{d.name}</h3>
      <p className="text-xs text-zinc-400 mt-1">{d.event?.hosts} · Actualizada {new Date(d.updated_at).toLocaleDateString("es-MX")}</p>
      {d.slug && <p className="text-xs font-mono text-champagne mt-1 truncate">/i/{d.slug}</p>}
    </div>
    <div className="col-span-2 sm:col-span-1 flex flex-wrap gap-2">
      <Link to={`/estudio/d/${d.id}`} data-testid={`design-edit-${d.id}`} className="flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/15 text-xs hover:border-gold/60 transition-colors"><Pencil size={12} /> Editar</Link>
      {d.status === "published" ? (
        <a href={`/i/${d.slug}`} target="_blank" rel="noreferrer" data-testid={`design-open-${d.id}`} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gold text-noir text-xs font-medium hover:bg-champagne transition-colors"><ExternalLink size={12} /> Ver enlace</a>
      ) : (
        <Link to={`/publicar/${d.id}`} data-testid={`design-publish-${d.id}`} className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-gold text-noir text-xs font-medium hover:bg-champagne transition-colors"><Send size={12} /> Publicar · $79</Link>
      )}
      <button type="button" onClick={() => onDelete(d)} data-testid={`design-delete-${d.id}`} className="p-2 rounded-full border border-white/15 text-zinc-400 hover:text-red-300 hover:border-red-300/50 transition-colors" aria-label="Eliminar"><Trash2 size={13} /></button>
    </div>
  </div>
);

export default function Account() {
  const { user } = useAuth();
  const [designs, setDesigns] = useState(null);

  useEffect(() => {
    api.get("/designs").then((r) => setDesigns(Array.isArray(r.data) ? r.data : [])).catch((e) => { toast.error(errMsg(e)); setDesigns([]); });
  }, []);

  const remove = async (d) => {
    if (!window.confirm(`¿Eliminar “${d.name}”?`)) return;
    try { await api.delete(`/designs/${d.id}`); setDesigns((l) => l.filter((x) => x.id !== d.id)); toast.success("Diseño eliminado"); } catch (e) { toast.error(errMsg(e)); }
  };

  const published = designs?.filter((d) => d.status === "published").length ?? 0;

  return (
    <main data-testid="account-page" className="min-h-screen">
      <Nav />
      <div className="max-w-[1100px] mx-auto px-5 sm:px-8 pt-32 pb-24">
        <Eyebrow>Mi cuenta</Eyebrow>
        <h1 className="mt-5 font-display text-5xl sm:text-6xl tracking-tight"><MaskLines lines={[<span key="h">Hola, <em className="text-gold">{user?.name?.split(" ")[0]}</em>.</span>]} /></h1>
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[["Diseños", designs?.length ?? 0, "account-total"], ["Publicadas", published, "account-published"]].map(([l, n, id]) => (
            <div key={l} className="rounded-2xl border border-white/10 bg-surface p-5"><p className="font-display text-4xl" data-testid={id}>{n}</p><p className="text-xs text-zinc-400 mt-1">{l}</p></div>
          ))}
          <Link to="/catalogo" data-testid="account-new-design-btn" className="col-span-2 sm:col-span-1 rounded-2xl border border-dashed border-gold/50 p-5 flex items-center justify-center gap-2 text-gold hover:bg-gold/10 transition-colors"><Plus size={16} /> Nuevo diseño</Link>
        </div>
        <div className="mt-14 border-t border-white/10" data-testid="account-designs">
          {designs === null && <p className="py-10 text-zinc-400 text-sm">Cargando tus diseños…</p>}
          {designs?.length === 0 && (
            <div className="py-20 text-center"><p className="font-display text-3xl">Aún no hay diseños guardados.</p><p className="text-sm text-zinc-400 mt-3">Elige una invitación del catálogo y personalízala en el estudio.</p></div>
          )}
          {designs?.map((d) => <DesignRow key={d.id} d={d} onDelete={remove} />)}
        </div>
      </div>
    </main>
  );
}