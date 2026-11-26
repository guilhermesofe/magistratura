// Bancada de teste dos jogos no navegador (sem o banco do Tauri): só para desenvolvimento.
import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import "./index.css";
import { UmJogo, type Material } from "./components/jogos/Arena";
import Prancheta from "./components/jogos/Prancheta";
import ProvaPavilhao from "./components/jogos/ProvaPavilhao";

function Bancada() {
  const [m, setM] = useState<Material | null>(null);
  const [jogo, setJogo] = useState<"lacunas" | "pegadinha" | "numero" | "quem" | "prazos" | "dosimetria" | "cidade">((location.hash.slice(1) as never) || "lacunas");
  useEffect(() => {
    Promise.all([fetch("/verlex-conteudo.json").then((r) => r.json()), fetch("/pacotes/verlex-juris.json").then((r) => r.json())]).then(([c, j]) => {
      // bancada: Intensivo I e as 3 primeiras aulas das complementares, como se já vistas
      const aulas = Object.entries(c.aulas as Record<string, never>).filter(([k]) => /Intensivo I\||Disciplinas Complementares\|[1-3]$/.test(k)).map(([k, v], i) => {
        const [materia, curso, aula] = k.split("|");
        return { id: i + 1, materia, curso, aula: Number(aula), titulo: (v as { titulo: string }).titulo, c: v };
      });
      const materias = new Set(aulas.map((a) => a.materia));
      const juris = (j.decisoes as { situacao: string; materia: string; enunciado: string }[]).map((d, i) => ({ ...d, id: i + 1 }))
        .filter((d) => !["superada", "cancelada"].includes(d.situacao) && materias.has(d.materia) && d.enunciado.length >= 30 && d.enunciado.length <= 600);
      setM({ aulas, juris } as unknown as Material);
    });
  }, []);
  if (!m) return <p>Carregando…</p>;
  if (location.hash === "#prova") return <ProvaPavilhaoTeste m={m} />;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">{(["lacunas", "pegadinha", "numero", "quem", "prazos", "dosimetria", "cidade"] as const).map((j) => <button key={j} onClick={() => { setJogo(j); location.hash = j; }} className={`rounded px-3 py-1 ${j === jogo ? "bg-ink text-paper" : "border"}`}>{j}</button>)}</div>
      <div className="h-[85vh]"><Prancheta>
  <UmJogo key={jogo} jogo={jogo} m={m} onFim={(e, xp) => console.log("fim", e, xp)} />
      </Prancheta></div>
    </div>
  );
}
function ProvaPavilhaoTeste({ m }: { m: Material }) {
  const [obras, setObras] = useState<never[]>([]);
  const [questoes, setQuestoes] = useState<never[]>([]);
  useEffect(() => { fetch("/galerias/constitucional-1.questoes.json").then((r) => r.json()).then((q) => setQuestoes(q.filter((x: { tema: string }) => x.tema === "Controle de constitucionalidade"))); }, []);
  useEffect(() => { fetch("/galerias/constitucional-1.obras.json").then((r) => r.json()).then((o) => setObras(o.filter((x: { pavilhao: string }) => x.pavilhao.startsWith("Pavilhão II ")))); }, []);
  if (!obras.length) return <p>Carregando obras…</p>;
  return <div className="h-screen"><ProvaPavilhao estilo={(new URLSearchParams(location.search).get("estilo") as never) || "classica"} galeria="Direito Constitucional" pavilhao="Pavilhão II · Constitucionalismo Moderno" obras={obras} material={m} jogos={["pegadinha"]}
    questoes={questoes}
    onFim={(ok, n) => console.log("prova", ok, n)} /></div>;
}
createRoot(document.getElementById("raiz")!).render(<Bancada />);
