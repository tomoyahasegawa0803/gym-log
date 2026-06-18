import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "/gym-log/",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icon.svg"],
      manifest: {
        name: "Gym Log",
        short_name: "Gym Log",
        description: "iPhoneで使うジム記録PWA",
        theme_color: "#111827",
        background_color: "#111827",
        display: "standalone",
        scope: "/gym-log/",
        start_url: "/gym-log/",
        icons: [
          {
            src: "icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any maskable"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,ico}"],
        navigateFallback: "/gym-log/index.html"
      }
    })
  ]
});
