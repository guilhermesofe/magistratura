import "./perguntar"; // primeiro de todos: o teclado da pergunta vem antes dos outros
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import App from "./App";
import VadeMecum from "./components/VadeMecum";
import GrafoJuris from "./components/GrafoJuris";
import "./index.css";
import ErroNaTela from "./components/ErroNaTela";
import { iniciarTema } from "./visual";
import { esconderAtualizacao, mostrarAtualizacao } from "./lembrar";

iniciarTema();

// Ao-vivo: antes de recarregar com a versão nova, mostra a tela de atualização; ela some quando o app já está desenhado de novo
const atualizando = sessionStorage.getItem("prumo.atualizando") === "1";
if (atualizando) { sessionStorage.removeItem("prumo.atualizando"); mostrarAtualizacao(); }
if (import.meta.hot) import.meta.hot.on("vite:beforeFullReload", () => { sessionStorage.setItem("prumo.atualizando", "1"); mostrarAtualizacao(); });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErroNaTela>
      {window.location.hash === "#vademecum" ? <VadeMecum /> : window.location.hash === "#mapajuris" ? <GrafoJuris janela /> : <App />}
    </ErroNaTela>
  </StrictMode>,
);

// Ao (re)carregar a página, fecha quadros de site que ficaram presos de antes (o site nativo fica por cima de tudo)
import("@tauri-apps/api/core").then(({ invoke }) => {
  for (const id of ["g7", "dizer", "qconcursos"]) invoke("fechar_painel_site", { id }).catch(() => {});
});

// A janela principal nasce escondida: só aparece já desenhada (sem tela branca). No ao-vivo, avisa a tela de carregamento.
setTimeout(() => {
  if (!window.location.hash) import("@tauri-apps/api/window").then(({ getCurrentWindow }) => { const j = getCurrentWindow(); j.show().then(() => j.setFocus()).catch(() => {}); }).catch(() => {});
  if (import.meta.env.DEV) fetch("/__prumo_pronto").catch(() => {});
  if (atualizando) setTimeout(esconderAtualizacao, 700);
}, 800);
