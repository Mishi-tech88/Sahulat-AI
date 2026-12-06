import axios from "axios";

const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const API = axios.create({ baseURL: BASE, timeout: 90000 });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("sahulat_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (r) => r,
  (e) => {
    const url = e.config?.url || "";
    if (e.response?.status === 401 && !url.includes("/auth/")) {
      localStorage.removeItem("sahulat_token");
      localStorage.removeItem("sahulat_user");
      if (window.location.pathname !== "/login") window.location.href = "/login";
    }
    return Promise.reject(e);
  }
);

export const authApi = {
  register: (d) => API.post("/api/auth/register", d),
  login: (d) => API.post("/api/auth/login", d),
};
export const providerApi = {
  search: (q, area) => API.get("/api/providers/search", { params: { q, area } }),
};
export const bookingApi = {
  list: () => API.get("/api/bookings/"),
  get: (id) => API.get(`/api/bookings/${id}`),
  cancel: (id) => API.post(`/api/bookings/${id}/cancel`),
  create: (d) => API.post("/api/bookings/", d),
};
export const walletApi = {
  get: () => API.get("/api/wallet/"),
  transactions: () => API.get("/api/wallet/transactions"),
};
export const chatApi = { send: (p) => API.post("/api/chat/", p) };
export const supportApi = {
  list: () => API.get("/api/support/"),
  create: (p) => API.post("/api/support/", p),
};

export default API;