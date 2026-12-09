import "@/App.css";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation, Navigate, useParams, useSearchParams } from "react-router-dom";
import Lenis from "lenis";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, Protected } from "@/context/AuthContext";
import Landing from "@/pages/Landing";
import Catalog from "@/pages/Catalog";
import Events from "@/pages/Events";
import Gallery from "@/pages/Gallery";
import Viewer from "@/pages/Viewer";
import Studio from "@/pages/Studio";
import Pricing from "@/pages/Pricing";
import Checkout from "@/pages/Checkout";
import Account from "@/pages/Account";
import PublicInvitation from "@/pages/PublicInvitation";
import AuthPage from "@/pages/AuthPage";
import Guests from "@/pages/Guests";

let lenis = null;
const CatalogRoute = () => {
  const [params] = useSearchParams();
  return params.has("cat") ? <Catalog /> : <Events />;
};
const SmoothScroll = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    let id = 0;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); lenis = null; };
  }, []);
  useEffect(() => { lenis?.scrollTo(0, { immediate: true }); }, [pathname]);
  return null;
};

export default function App() {
  return <div className="grain min-h-screen bg-noir text-bone"><BrowserRouter><AuthProvider><SmoothScroll /><Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/catalogo" element={<CatalogRoute />} />
    <Route path="/invitacion/:templateId" element={<Viewer />} />
    <Route path="/estudio" element={<Studio />} />
    <Route path="/estudio/:templateId" element={<Studio />} />
    <Route path="/estudio/d/:designId" element={<Protected><Studio /></Protected>} />
    <Route path="/precios" element={<Pricing />} />
    <Route path="/publicar/:designId" element={<Protected><Checkout /></Protected>} />
    <Route path="/cuenta" element={<Protected><Account /></Protected>} />
    <Route path="/i/:slug" element={<PublicInvitation />} />
    <Route path="/entrar" element={<AuthPage mode="login" />} />
    <Route path="/registro" element={<AuthPage mode="register" />} />
    <Route path="/eventos" element={<Navigate to="/catalogo" replace />} />
    <Route path="/eventos/:eventId" element={<Gallery />} />
    <Route path="/editor" element={<Navigate to="/estudio" replace />} />
    <Route path="/editor/:designId" element={<LegacyEditorAlias />} />
    <Route path="/mis-invitaciones" element={<Navigate to="/cuenta" replace />} />
    <Route path="/invitados/:invitationId" element={<Protected><Guests /></Protected>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><Toaster theme="dark" position="bottom-center" /></AuthProvider></BrowserRouter></div>;
}
function LegacyEditorAlias() {
  const { designId } = useParams();
  return <Navigate to={`/estudio/d/${designId}`} replace />;
}
