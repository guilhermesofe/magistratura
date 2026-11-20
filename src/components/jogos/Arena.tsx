import { useEffect, useMemo, useState } from "react";
import { Castle, FileQuestion, KeyRound, Layers, PenLine } from "lucide-react";
import { aulasVistas, conteudoDe, embaralhar, jurisVigentes, type AulaVista, type ConteudoAula, type JurisJogo } from "../../conteudo";
import MemoriaCartas, { type Par } from "./MemoriaCartas";
import Lacunas, { dispositivosDe, type Dispositivo } from "./Lacunas";
import Pegadinha, { type Tese } from "./Pegadinha";
import NumeroTese, { rotuloJuris } from "./NumeroTese";
import Palacio from "./Palacio";

type Jogo = "cartas" | "lacunas" | "pegadinha" | "numero" | "palacio";
export const JOGOS: { id: Jogo; nome: string; icone: typeof Layers; desc: string }[] = [
  { id: "palacio", nome: "Palácio da memória", icone: Castle, desc: "Palácios 3D por área, cômodos por matéria, móveis por item, e a cidade da jurisprudência" },
  { id: "cartas", nome: "Memória de cartas", icone: Layers, desc: "Conceito ↔ definição em tabuleiros de até 48 cartas" },
  { id: "lacunas", nome: "Lacunas da lei", icone: PenLine, desc: "O texto da lei com palavras-chave em branco" },
  { id: "pegadinha", nome: "Caça à pegadinha", icone: FileQuestion, desc: "Tese certa ou versão adulterada pela banca?" },
  { id: "numero", nome: "Número ↔ tese", icone: KeyRound, desc: "Abra o cofre com o número da súmula ou do tema" },
];

export interface Material { aulas: (AulaVista & { c: ConteudoAula })[]; juris: JurisJogo[] }

/** Junta o material dos jogos: só aulas já vistas ou revisadas e só jurisprudência vigente. */
export function useMaterial(itemIds?: number[]) {
  const [m, setM] = useState<Material | null>(null);
  const chave = itemIds?.join(",") ?? "todas";
  useEffect(() => {
    (async () => {
      let vistas = await aulasVistas();
      if (itemIds?.length) vistas = vistas.filter((a) => itemIds.includes(a.id));
      const aulas = await conteudoDe(vistas);
      const materias = [...new Set(vistas.map((a) => a.materia))];
      setM({ aulas, juris: await jurisVigentes(materias) });
    })().catch(() => setM({ aulas: [], juris: [] }));
  }, [chave]); // eslint-disable-line react-hooks/exhaustive-deps
  return m;
}

export function paresDe(m: Material): Par[] {
  const ps: Par[] = m.aulas.flatMap((a) => a.c.conceitos.filter(([, d]) => d.length >= 20).map(([t, d], i) => ({ chave: `${a.id}#c${i}`, a: t, b: d, origem: `${a.materia.replace("Direito ", "")} · Aula ${a.aula}` })));
  // jurisprudência vigente entra como par número ↔ tese
  const js = m.juris.filter((j) => j.enunciado.length <= 220).map((j) => ({ chave: `juris#${j.id}`, a: rotuloJuris(j), b: j.enunciado, origem: j.materia }));
  return [...ps, ...embaralhar(js).slice(0, Math.max(6, Math.round(ps.length / 4)))];
}
export const dispositivosDeMaterial = (m: Material): Dispositivo[] =>
  m.aulas.flatMap((a) => dispositivosDe(a.c.leis, `${a.materia.replace("Direito ", "")} · Aula ${a.aula}`, String(a.id)));
export const tesesDe = (m: Material): Tese[] => [
  ...m.juris.map((j) => ({ chave: `juris#${j.id}`, rotulo: rotuloJuris(j), texto: j.enunciado })),
  ...dispositivosDeMaterial(m).map((d) => ({ chave: d.chave, rotulo: `${d.ref} · ${d.origem}`, texto: d.texto })),
];

export function UmJogo({ jogo, m, onFim }: { jogo: Jogo; m: Material; onFim?: (e: number, xp: number) => void }) {
  const pares = useMemo(() => paresDe(m), [m]);
  const disp = useMemo(() => dispositivosDeMaterial(m), [m]);
  const teses = useMemo(() => tesesDe(m), [m]);
  if (jogo === "cartas") return <MemoriaCartas pares={pares} onFim={onFim} />;
  if (jogo === "lacunas") return <Lacunas itens={disp} onFim={onFim} />;
  if (jogo === "pegadinha") return <Pegadinha teses={teses} onFim={onFim} />;
  if (jogo === "numero") return <NumeroTese decisoes={m.juris} onFim={onFim} />;
  return <Palacio m={m} onFim={onFim} />;
}

/** Arena: escolha o jogo. Na revisão, 3 jogos sorteados em sequência com o conteúdo da aula revisada. */
export default function Arena({ itemIds, sorteio, onFim }: { itemIds?: number[]; sorteio?: number; onFim?: (estrelas: number) => void }) {
  const m = useMaterial(itemIds);
  const [escolhido, setEscolhido] = useState<Jogo | null>(null);
  const sequencia = useMemo(() => (sorteio ? embaralhar<Jogo>(["cartas", "lacunas", "pegadinha", "numero"]).slice(0, sorteio) : []), [sorteio]);
  const [passo, setPasso] = useState(0);
  const [estrelas, setEstrelas] = useState<number[]>([]);

  if (!m) return <div className="grid h-60 place-items-center text-ink-3">Arrumando o tabuleiro…</div>;
  if (!m.aulas.length) return <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">Os jogos usam só o que você já viu. Assista e conclua uma aula para liberar o conteúdo.</p>;

  if (sorteio) {
    const jogo = sequencia[passo];
    if (!jogo) return null;
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2 text-[13px] text-ink-3">
          {sequencia.map((j, k) => <span key={j} className={`rounded-full px-3 py-1 ${k === passo ? "bg-ink text-paper" : k < passo ? "bg-brass/20 text-ink" : "bg-sunken"}`}>{k + 1}. {JOGOS.find((x) => x.id === j)!.nome}</span>)}
        </div>
        <UmJogo key={jogo} jogo={jogo} m={m} onFim={(e) => {
          const novo = [...estrelas, e];
          setEstrelas(novo);
          if (passo + 1 < sequencia.length) setPasso(passo + 1);
          else onFim?.(Math.max(1, Math.round(novo.reduce((a, b) => a + b, 0) / novo.length)));
        }} />
      </div>
    );
  }

  if (escolhido) return (
    <div className="flex flex-col gap-3">
      <button onClick={() => setEscolhido(null)} className="self-start text-[13px] text-ink-3 underline">← Outros jogos</button>
      <UmJogo key={escolhido} jogo={escolhido} m={m} onFim={(e) => { setEscolhido(null); onFim?.(e); }} />
    </div>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {JOGOS.map((j) => (
        <button key={j.id} onClick={() => setEscolhido(j.id)}
          className={`jogo-palco group flex flex-col items-start gap-2 rounded-2xl p-5 text-left text-[#eef3ee] transition hover:-translate-y-0.5 ${j.id === "palacio" ? "sm:col-span-2 lg:col-span-1 lg:row-span-2" : ""}`}>
          <j.icone size={j.id === "palacio" ? 44 : 30} className="text-[#e2b553] transition group-hover:scale-110" />
          <div className="font-display text-[19px] font-extrabold">{j.nome}</div>
          <div className="text-[13px] text-white/65">{j.desc}</div>
        </button>
      ))}
      <p className="text-[12px] text-ink-3 sm:col-span-2 lg:col-span-3">Conteúdo: {m.aulas.length} aulas já vistas (lidas das apostilas) e {m.juris.length} decisões vigentes.</p>
    </div>
  );
}
