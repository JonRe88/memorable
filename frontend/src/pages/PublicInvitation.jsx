import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Stage } from "@/components/invitation/Stage";
import { LogoMark } from "@/components/Logo";
import { api } from "@/lib/api";

export default function PublicInvitation() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [wide, setWide] = useState(() => window.innerWidth >= 900);

  useEffect(() => {
    api.get(`/public/${slug}`).then((r) => setData(r.data)).catch(() => setError(true));
  }, [slug]);

  useEffect(() => {
    const on = () => setWide(window.innerWidth >= 900);
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);

  if (error) return (
    <main className="min-h-screen grid place-items-center text-center px-6" data-testid="public-not-found">
      <div><LogoMark className="w-12 h-12 mx-auto" /><h1 className="mt-6 font-display text-4xl">Invitación no encontrada</h1><p className="mt-3 text-zinc-400 text-sm">Revisa el enlace o pide uno nuevo a quien te invitó.</p><Link to="/" className="mt-8 inline-block text-gold">Ir a MOMENTIA</Link></div>
    </main>
  );
  if (!data?.config) return <main className="min-h-screen" />;
  return (
    <main data-testid="public-invitation-page" className="fixed inset-0">
      <Stage config={data.config} event={data.event} wide={wide} className="w-full h-full" />
      <Link to="/" className="fixed bottom-3 right-3 z-40 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur text-[10px] tracking-[0.2em] text-zinc-300" data-testid="public-made-with">
        <LogoMark className="w-3.5 h-3.5" /> MOMENTIA
      </Link>
    </main>
  );
}
