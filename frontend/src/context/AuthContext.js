import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api, clearTokens, storeTokens } from "@/lib/api";

const AuthCtx = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const getToken = useCallback(async () => localStorage.getItem("mt_access"), []);

  useEffect(() => {
    let active = true;
    api.get("/auth/me")
      .then((r) => { if (active) setUser(r.data); })
      .catch(() => { if (active) setUser(false); })
      .finally(() => { if (active) setIsLoaded(true); });
    return () => { active = false; };
  }, []);

  const auth = useCallback(async (path, body) => {
    const { data } = await api.post(path, body);
    storeTokens(data);
    setUser(data.user);
    setIsLoaded(true);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    await api.post("/auth/logout").catch(() => null);
    clearTokens();
    setUser(false);
    setIsLoaded(true);
  }, []);

  return (
    <AuthCtx.Provider value={{ user, isLoaded, getToken, login: (b) => auth("/auth/login", b), register: (b) => auth("/auth/register", b), logout }}>
      {children}
    </AuthCtx.Provider>
  );
};

export const useAuth = () => useContext(AuthCtx);

export const Protected = ({ children }) => {
  const { user } = useAuth();
  const loc = useLocation();
  if (user === null) return <div className="min-h-screen grid place-items-center text-zinc-400 font-mono text-xs tracking-[0.3em]">CARGANDO…</div>;
  if (!user) return <Navigate to={`/entrar?next=${encodeURIComponent(loc.pathname)}`} replace />;
  return children;
};
