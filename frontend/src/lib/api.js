import axios from "axios";

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
export const api = axios.create({ baseURL: API, withCredentials: true });

api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem("mt_access");
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

const NO_RETRY = ["/auth/login", "/auth/register", "/auth/refresh"];

api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const cfg = err.config || {};
    if (err.response?.status === 401 && !cfg._retry && !NO_RETRY.some((u) => cfg.url?.includes(u))) {
      cfg._retry = true;
      try {
        const { data } = await axios.post(`${API}/auth/refresh`, { refresh_token: localStorage.getItem("mt_refresh") }, { withCredentials: true });
        storeTokens(data);
        return api(cfg);
      } catch (_) {
        clearTokens();
      }
    }
    return Promise.reject(err);
  }
);

export const storeTokens = (d) => {
  if (d?.token) localStorage.setItem("mt_access", d.token);
  if (d?.refresh_token) localStorage.setItem("mt_refresh", d.refresh_token);
};
export const clearTokens = () => {
  localStorage.removeItem("mt_access");
  localStorage.removeItem("mt_refresh");
};

export const errMsg = (e) => {
  const d = e?.response?.data?.detail;
  if (!d) return e?.message || "Algo salió mal. Intenta de nuevo.";
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x?.msg || "").filter(Boolean).join(" ");
  return d?.msg || String(d);
};
