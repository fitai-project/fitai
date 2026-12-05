import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import process from "node:process";

// En local, le frontend appelle /api et /uploads en relatif : Vite les
// redirige vers l'API Express. En production, c'est Express qui sert le
// build du frontend, donc tout est sur le même domaine.
const API_TARGET = process.env.VITE_API_TARGET || "http://localhost:5001";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": API_TARGET,
      "/uploads": API_TARGET,
    },
  },
});
