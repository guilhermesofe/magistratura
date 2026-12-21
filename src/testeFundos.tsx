// Página de teste: a galeria por dentro (fundos-teste.html?obras=1 põe as obras de Constitucional).
import { createRoot } from "react-dom/client";
import "./index.css";
import GaleriaPorDentro, { type EstiloSala } from "./components/GaleriaPorDentro";

const q = new URLSearchParams(location.search);
const OBRAS = ["100", "200", "300", "400", "500", "600", "700", "820", "900"];
function Teste() {
  const obras = q.get("obras") ? OBRAS.map((obra, i) => ({ chave: `galerias/constitucional-1#${obra}`, galeria: "galerias/constitucional-1", obra, pagina: 1, y: i * 0.1, texto: "", cor: "#c90", numeros: [] })) : [];
  return <div style={{ position: "fixed", right: 0, top: 0, width: 760, height: 900 }}><GaleriaPorDentro onNovoNumero={() => {}} salas={Array.from({ length: Number(q.get("salas") ?? 4) }, (_, i) => ({ titulo: `Aula ${i + 1}`, obras: i ? [] : obras, atual: i === Number(q.get("atual") ?? 0), estilo: i ? undefined : (q.get("estilo") as EstiloSala | null) ?? undefined, arvore: !i && q.get("arvore") ? "/galerias/salas/arvore-1.glb" : undefined }))} /></div>;
}
createRoot(document.getElementById("raiz")!).render(<Teste />);
