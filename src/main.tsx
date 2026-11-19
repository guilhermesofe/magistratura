import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import App from "./App";
import VadeMecum from "./components/VadeMecum";
import GrafoJuris from "./components/GrafoJuris";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {window.location.hash === "#vademecum" ? <VadeMecum /> : window.location.hash === "#mapajuris" ? <GrafoJuris janela /> : <App />}
  </StrictMode>,
);
