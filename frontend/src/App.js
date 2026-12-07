import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Lenis from "lenis";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider, Protected } from "@/context/AuthContext";
import Landing from "@/pages/Landing";
import Catalog from "@/pages/Catalog";
import Viewer from "@/pages/Viewer";
import Studio from "@/pages/Studio";
import Pricing from "@/pages/Pricing";
import Checkout from "@/pages/Checkout";
import Account from "@/pages/Account";
import PublicInvitation from "@/pages/PublicInvitation";
import AuthPage from "@/pages/AuthPage";

let lenis = null;

const SmoothScroll = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    let id = 0;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); lenis = null; };
  }, []);
  useEffect(() => {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

function App() {
  return (
    <div className="grain min-h-screen bg-noir text-bone">
      <BrowserRouter>
        <AuthProvider>
          <SmoothScroll />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/catalogo" element={<Catalog />} />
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
            <Route path="*" element={<Landing />} />
          </Routes>
          <Toaster theme="dark" position="bottom-center" />
        </AuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
