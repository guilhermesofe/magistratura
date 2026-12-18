import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import App from "./App";
import VadeMecum from "./components/VadeMecum";
import GrafoJuris from "./components/GrafoJuris";
import "./index.css";
import { iniciarTema } from "./visual";

iniciarTema();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {window.location.hash === "#vademecum" ? <VadeMecum /> : window.location.hash === "#mapajuris" ? <GrafoJuris janela /> : <App />}
  </StrictMode>,
);

// Ao (re)carregar a página, fecha quadros de site que ficaram presos de antes (o site nativo fica por cima de tudo)
import("@tauri-apps/api/core").then(({ invoke }) => {
  for (const id of ["g7", "dizer", "qconcursos"]) invoke("fechar_painel_site", { id }).catch(() => {});
});

// Ao-vivo: avisa a tela de carregamento que o app já está desenhado
if (import.meta.env.DEV) setTimeout(() => fetch("/__prumo_pronto").catch(() => {}), 800);
