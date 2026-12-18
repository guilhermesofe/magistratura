import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { writeFileSync } from "node:fs";

// Ao-vivo: o app avisa quando a tela apareceu; a janela de carregamento (scripts/carregando.hta) espera este arquivo
const avisoPronto = {
  name: "prumo-pronto",
  configureServer(server: { middlewares: { use: (p: string, f: (q: unknown, r: { end: () => void }) => void) => void } }) {
    server.middlewares.use("/__prumo_pronto", (_q, r) => { try { writeFileSync(".prumo-pronto", String(Date.now())); } catch { /* sem aviso */ } r.end(); });
  },
};

// Configuração recomendada pelo Tauri: porta fixa e sem limpar a tela
export default defineConfig({
  plugins: [react(), tailwindcss(), avisoPronto],
  clearScreen: false,
  server: { port: 1420, strictPort: true, watch: { ignored: ["**/src-tauri/**"] } },
});
