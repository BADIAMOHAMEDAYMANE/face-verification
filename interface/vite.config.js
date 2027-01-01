import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Le proxy : Vite transmet /api/verify à ton API, sur /verify
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000",
        rewrite: (chemin) => chemin.replace("/api", ""),
      },
    },
  },
  // Un faux navigateur pour les vérifications, et aucune vraie requête
  test: { environment: "happy-dom", setupFiles: "./verif.setup.js" },
});
