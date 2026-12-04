import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const proxyTarget = process.env.VITE_PROXY_TARGET || "http://localhost:5001";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      // Teruskan semua request /api ke backend (lokal atau nama service Docker)
      "/api": {
        target: proxyTarget,
        changeOrigin: true,
      },
      // Teruskan juga /uploads (foto produk dll)
      "/uploads": {
        target: proxyTarget,
        changeOrigin: true,
      },
    },
    // Jangan watch folder api/ — itu Vercel Serverless Functions
    watch: {
      ignored: ["**/api/**"],
    },
  },
  // Batasi scan dependensi hanya ke src/ — jangan sentuh folder api/ (Vercel Functions)
  optimizeDeps: {
    entries: ["src/**/*.{js,jsx,ts,tsx}"],
  },
});