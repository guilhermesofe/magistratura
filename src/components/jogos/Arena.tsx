import { useLembrado } from "../../lembrar";
import { useEffect, useMemo, useState } from "react";
import { Building2, FileQuestion, FileSignature, Shuffle, Hourglass, Landmark, Layers, PenLine } from "lucide-react";
import { aulasVistas, conteudoDe, embaralhar, jurisVigentes, type AulaVista, type ConteudoAula, type JurisJogo } from "../../conteudo";
import Lacunas, { dispositivosDe, type Dispositivo } from "./Lacunas";
import Pegadinha, { type Tese } from "./Pegadinha";
import NumeroTese, { rotuloJuris } from "./NumeroTese";
import Cidade from "./Cidade";
import Rodadas, { type Rodada } from "./Rodadas";
import Dosimetria from "./Dosimetria";
import ProvaEscrita from "./ProvaEscrita";
import SimuladoMisturado from "./SimuladoMisturado";
import { ORGAOS, casoDeCompetencia, casoDePrazo } from "../../conteudo";

export type Jogo = "escrita" | "misturado" | "lacunas" | "pegadinha" | "numero" | "cidade" | "quem" | "prazos" | "dosimetria";
export const JOGOS: { id: Jogo; nome: string; icone: typeof Layers; desc: string }[] = [
  { id: "cidade", nome: "Palácio da memória", icone: Building2, desc: "Seu método principal: cada prédio é uma matéria e, dentro dele, a galeria com as obras da apostila" },
  { id: "escrita", nome: "Prova escrita", icone: FileSignature, desc: "Questão discursiva das aulas vistas: escreva contra o relógio, sem colar, e corrija pelo espelho" },
  { id: "misturado", nome: "Simulado misturado", icone: Shuffle, desc: "5 mini-discursivas, cada uma de uma matéria diferente: treina reconhecer qual instituto se aplica" },
  { id: "lacunas", nome: "Lacunas da lei", icone: PenLine, desc: "O texto da lei com palavras-chave em branco" },
  { id: "pegadinha", nome: "Caça à pegadinha", icone: FileQuestion, desc: "Tese certa ou versão adulterada pela banca?" },
  { id: "quem", nome: "Quem julga?", icone: Landmark, desc: "A competência escondida na tese vigente" },
  { id: "prazos", nome: "Prazos relâmpago", icone: Hourglass, desc: "O prazo some do dispositivo: quantos dias?" },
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

export const dispositivosDeMaterial = (m: Material): Dispositivo[] =>
  m.aulas.flatMap((a) => dispositivosDe(a.c.leis, `${a.materia.replace("Direito ", "")} · Aula ${a.aula}`, String(a.id)));
export const tesesDe = (m: Material): Tese[] => [
  ...m.juris.map((j) => ({ chave: `juris#${j.id}`, rotulo: rotuloJuris(j), texto: j.enunciado })),
  ...dispositivosDeMaterial(m).map((d) => ({ chave: d.chave, rotulo: `${d.ref} · ${d.origem}`, texto: d.texto })),
];

export function UmJogo({ jogo, m, onFim }: { jogo: Jogo; m: Material; onFim?: (e: number, xp: number) => void }) {
  const disp = useMemo(() => dispositivosDeMaterial(m), [m]);
  const teses = useMemo(() => tesesDe(m), [m]);
  if (jogo === "escrita") return <ProvaEscrita onFim={onFim} />;
  if (jogo === "misturado") return <SimuladoMisturado onFim={onFim} />;
  if (jogo === "lacunas") return <Lacunas itens={disp} onFim={onFim} />;
  if (jogo === "pegadinha") return <Pegadinha teses={teses} onFim={onFim} />;
  if (jogo === "numero") return <NumeroTese decisoes={m.juris} onFim={onFim} />;
  if (jogo === "quem") return <Rodadas jogo="quem" titulo="Quem julga?" cenario="tribunal" rodadas={quemJulga(m)} digitarDoNivel={7} onFim={onFim} vazio="Poucas teses vigentes de competência nas matérias já vistas." />;
  if (jogo === "prazos") return <Rodadas jogo="prazos" titulo="Prazos relâmpago" cenario="cofre" rodadas={prazos(m)} onFim={onFim} vazio="Poucos prazos nas apostilas das aulas já vistas." />;
  if (jogo === "dosimetria") return <Dosimetria onFim={onFim} />;
  return <Cidade m={m} onFim={onFim} />;
}

export const quemJulga = (m: Material): Rodada[] => m.juris.flatMap((j) => {
  const c = casoDeCompetencia(j.enunciado);
  if (!c) return [];
  const outros = embaralhar(ORGAOS.filter((o) => o !== c.orgao)).slice(0, 3);
  return [{ chave: `juris#${j.id}`, rotulo: `${rotuloJuris(j)} · ${j.materia}`, texto: c.texto, certa: c.orgao, opcoes: [c.orgao, ...outros] }];
});
export const prazos = (m: Material): Rodada[] => dispositivosDeMaterial(m).flatMap((d) => {
  const c = casoDePrazo(d.texto);
  return c ? [{ chave: d.chave + "#prazo", rotulo: `${d.ref} · ${d.origem} · quantos ${c.unidade}?`, texto: c.texto, certa: c.numero }] : [];
});

/** Arena: escolha o jogo. Na revisão, 3 jogos sorteados em sequência com o conteúdo da aula revisada. */
export default function Arena({ itemIds, sorteio, onFim, inicial }: { itemIds?: number[]; sorteio?: number; onFim?: (estrelas: number) => void; inicial?: Jogo }) {
  const m = useMaterial(itemIds);
  // sem jogo pedido, lembra o jogo aberto (atualizar não volta para a lista)
  const [escolhidoL, setEscolhidoL] = useLembrado<Jogo | null>("jogo", null);
  const [escolhidoS, setEscolhidoS] = useState<Jogo | null>(inicial ?? null);
  const [escolhido, setEscolhido] = inicial || itemIds ? [escolhidoS, setEscolhidoS] as const : [escolhidoL, setEscolhidoL] as const;
  const [verTodos, setVerTodos] = useState(false);
  // Sorteia só jogos que têm conteúdo suficiente nas aulas já vistas (nenhum fica travado sem material)
  const sequencia = useMemo(() => {
    if (!sorteio || !m) return [];
    const d = dispositivosDeMaterial(m);
    const tem: Record<string, boolean> = {
      lacunas: d.length >= 3, pegadinha: tesesDe(m).length >= 4, numero: m.juris.length >= 8,
      quem: quemJulga(m).length >= 4, prazos: prazos(m).length >= 4,
    };
    const ok = embaralhar<Jogo>(["lacunas", "pegadinha", "quem", "prazos"]).filter((j) => tem[j]);
    return (ok.length ? ok : ["escrita" as Jogo]).slice(0, sorteio);
  }, [sorteio, m]);
  const [passo, setPasso] = useState(0);
  const [estrelas, setEstrelas] = useState<number[]>([]);

  if ((escolhido === "escrita" || escolhido === "misturado") && !sorteio) return (
    <div className="flex flex-col gap-3">
      <button onClick={() => setEscolhido(null)} className="self-start text-[13px] text-ink-3 underline">← Outros jogos</button>
      {escolhido === "escrita" ? <ProvaEscrita onFim={(e) => { setEscolhido(null); onFim?.(e); }} /> : <SimuladoMisturado onFim={(e) => { setEscolhido(null); onFim?.(e); }} />}
    </div>
  );
  if (!m) return <div className="grid h-60 place-items-center text-ink-3">Arrumando o tabuleiro…</div>;
  if (!m.aulas.length && !sorteio) return (
    <div className="grid gap-4">
      {JOGOS.filter((j) => j.id === "escrita" || j.id === "misturado").map((j) => (
        <button key={j.id} onClick={() => setEscolhido(j.id)} className="jogo-palco flex flex-col items-start gap-2 rounded-2xl p-5 text-left text-[#eef3ee]">
          <j.icone size={30} className="text-[#e2b553]" />
          <div className="font-display text-[19px] font-extrabold">{j.nome}</div>
          <div className="text-[13px] text-white/65">{j.desc}</div>
        </button>
      ))}
      <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">Os outros jogos usam só o que você já viu. Assista e conclua uma aula para liberar o conteúdo.</p>
    </div>
  );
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
  if (!verTodos) {
    const rodizio: Jogo[] = ["escrita", "misturado", "lacunas", "pegadinha", "prazos", "quem"];
    const j = JOGOS.find((x) => x.id === rodizio[Math.floor(Date.now() / 86400000) % rodizio.length])!;
    return (
      <div className="flex flex-col gap-3">
        <button onClick={() => setEscolhido(j.id)} className="jogo-palco flex items-center gap-4 rounded-2xl p-6 text-left text-[#eef3ee]">
          <j.icone size={40} className="shrink-0 text-[#e2b553]" />
          <div><div className="text-[11.5px] uppercase tracking-[0.14em] text-white/60">Jogo de hoje</div>
            <div className="font-display text-[24px] font-extrabold">{j.nome}</div><div className="text-[13px] text-white/65">{j.desc}</div></div>
        </button>
        <button onClick={() => setVerTodos(true)} className="self-start text-[12.5px] text-ink-3 underline">ver todos os jogos</button>
      </div>
    );
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {JOGOS.map((j) => (
        <button key={j.id} onClick={() => setEscolhido(j.id)}
          className={`jogo-palco group flex flex-col items-start gap-2 rounded-2xl p-5 text-left text-[#eef3ee] transition hover:-translate-y-0.5 ${j.id === "cidade" ? "sm:col-span-2 lg:col-span-1 lg:row-span-2" : ""}`}>
          {j.id === "cidade" && <span className="rounded-full bg-[#e2b553] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#1d241f]">Método principal</span>}
          <j.icone size={j.id === "cidade" ? 44 : 30} className="text-[#e2b553] transition group-hover:scale-110" />
          <div className="font-display text-[19px] font-extrabold">{j.nome}</div>
          <div className="text-[13px] text-white/65">{j.desc}</div>
        </button>
      ))}
      <p className="text-[12px] text-ink-3 sm:col-span-2 lg:col-span-3">Conteúdo: {m.aulas.length} aulas já vistas (lidas das apostilas) e {m.juris.length} decisões vigentes.</p>
    </div>
  );
}
