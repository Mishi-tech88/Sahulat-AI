import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:8000", changeOrigin: true },
    },
  },
  // Note: server.proxy does NOT run in `vite build` output.
  // Production relies on VITE_API_BASE_URL + vercel.json rewrites.
});