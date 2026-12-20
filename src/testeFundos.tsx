// Página de teste: a maquete da galeria com cada fundo (fundos-teste.html?sala=0&fundo=3).
import { useRef } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import CorredorObras from "./components/CorredorObras";

const q = new URLSearchParams(location.search);
function Teste() {
  const raiz = useRef<HTMLDivElement>(null), rol = useRef<HTMLDivElement>(null);
  return (
    <div ref={rol} style={{ height: "100vh", overflow: "auto" }}>
      <div ref={raiz} className="relative" style={{ height: 6000 }}><div data-pagina="1" style={{ height: 6000 }} />
        <CorredorObras raiz={raiz} rolagem={rol} obras={q.get("obras") ? ["100","200","300","400","500","600","700","820","900"].map((obra, i) => ({ chave: `galerias/constitucional-1#${obra}`, galeria: "galerias/constitucional-1", obra, pagina: 1, y: i * 0.1, texto: "", cor: "#c90", numeros: [] })) : []} sala={Number(q.get("sala") ?? 0)} fundo={Number(q.get("fundo") ?? 3)} onNovoNumero={() => {}} />
      </div>
    </div>
  );
}
createRoot(document.getElementById("raiz")!).render(<Teste />);
