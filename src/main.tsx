import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/instrument-sans";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import App from "./App";
import VadeMecum from "./components/VadeMecum";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {window.location.hash === "#vademecum" ? <VadeMecum /> : <App />}
  </StrictMode>,
);
