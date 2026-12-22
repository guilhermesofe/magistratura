// Prova da saída do pavilhão, feita na prancheta:
// 1) Lembrar no lugar (palácio da memória), 2) jogos do conteúdo do pavilhão, 3) questões reais de concurso.
// Nota geral ≥ 80% → APROVADO (abre o próximo pavilhão/galeria); abaixo → REFAZER, com a lista do que rever.
import { misturar } from "../../alternativas";
import { useMemo, useState } from "react";
import Prancheta from "./Prancheta";
import { UmJogo, type Jogo, type Material } from "./Arena";
import { embaralhar, type QuestaoJogo } from "../../conteudo";

export const NOTA_MINIMA = 0.8;

/** Uma obra do pavilhão (um locus do percurso), com a nota numerada da apostila presa a ela. */
export interface ObraProva { id: string; numero: number; titulo: string; imagem?: string; nota: string }

type Parte = { tipo: "palacio" } | { tipo: "jogo"; jogo: Jogo } | { tipo: "questoes" };
type Erro = { onde: string; certo: string };

const tinta = "#1c1a17", verde = "#1f7a3e", vermelho = "#b3261e";

/** Estilos de folha da prova (opções de layout). */
export type EstiloProva = "classica" | "caderno" | "ficha";
const ESTILOS: Record<EstiloProva, { fonte: string; titulo: string; acento: string; margem: number; centro: boolean; fundo?: string; letra: "quadro" | "circulo" | "parenteses" }> = {
  // prova impressa de concurso: serifa, cabeçalho centrado entre filetes duplos
  classica: { fonte: "Georgia, 'Times New Roman', serif", titulo: "Georgia, serif", acento: "#1c1a17", margem: 34, centro: true, letra: "parenteses" },
  // caderno pautado: margem vermelha, linhas azuis, títulos à mão
  caderno: { fonte: "'Segoe Print', 'Comic Sans MS', cursive", titulo: "'Segoe Script', cursive", acento: "#1d3d8f", margem: 30, centro: false, letra: "circulo",
    fundo: "linear-gradient(90deg, transparent 22px, #d9534f66 22px, #d9534f66 23.5px, transparent 23.5px), repeating-linear-gradient(transparent 0 25px, #8fb3e055 25px 26px)" },
  // ficha moderna de museu: sem serifa, rótulos em versalete, faixa dourada
  ficha: { fonte: "'Segoe UI', system-ui, sans-serif", titulo: "Georgia, serif", acento: "#8a6a1f", margem: 30, centro: false, letra: "quadro" },
};
let E = ESTILOS.classica;

export default function ProvaPavilhao({ galeria, pavilhao, obras, material, jogos, questoes, onFim, onFechar, estilo = "classica" }: {
  estilo?: EstiloProva; galeria: string; pavilhao: string; obras: ObraProva[]; material: Material; jogos: Jogo[]; questoes: QuestaoJogo[];
  onFim?: (aprovado: boolean, nota: number) => void; onFechar?: () => void;
}) {
  E = ESTILOS[estilo];
  const partes = useMemo<Parte[]>(() => [
    // duas partes: lembrar no lugar e, o foco, questões reais de concurso (os jogos só entram se não houver questões)
    ...(nomesDeObras(obras).length >= 2 ? [{ tipo: "palacio" } as Parte] : []),
    ...(questoes.length ? [] : embaralhar([...jogos]).slice(0, 1).map((jogo) => ({ tipo: "jogo", jogo }) as Parte)),
    ...(questoes.length ? [{ tipo: "questoes" } as Parte] : []),
  ], [obras, jogos, questoes]);
  const [i, setI] = useState(0);
  const [notas, setNotas] = useState<number[]>([]);
  const [erros, setErros] = useState<Erro[]>([]);
  const [virando, setVirando] = useState(false);

  const concluir = (nota: number, novos: Erro[] = []) => {
    setErros((e) => [...e, ...novos]);
    setVirando(true);
    setTimeout(() => { setNotas((n) => [...n, nota]); setI((x) => x + 1); setVirando(false); }, 450);
  };

  const fim = i >= partes.length;
  const peso = (k: number) => partes[k]?.tipo === "questoes" ? 2 : 1;
  const geral = notas.length ? notas.reduce((a, b, k) => a + b * peso(k), 0) / notas.reduce((a, _, k) => a + peso(k), 0) : 0;
  const nome = (p: Parte) => ({ palacio: "Lembrar no lugar", questoes: "Questões de concurso" } as Record<string, string>)[p.tipo]
    ?? `Jogo · ${({ pegadinha: "Caça à pegadinha", lacunas: "Lacunas da lei", numero: "Número ↔ tese", quem: "Quem julga?", prazos: "Prazos relâmpago", dosimetria: "Dosimetria" } as Record<string, string>)[(p as { jogo: string }).jogo] ?? ""}`;

  return (
    <Prancheta onFechar={onFechar}>
      <div lang="pt-BR" style={{ textAlign: "justify", hyphens: "auto", color: tinta, fontFamily: E.fonte, lineHeight: estilo === "caderno" ? "26px" : 1.45, backgroundImage: E.fundo, padding: `0 ${E.margem / 2}px`, minHeight: "100%", paddingLeft: estilo === "caderno" ? 34 : undefined }}>
        {/* cabeçalho */}
        <header style={{ textAlign: E.centro ? "center" : "left", marginBottom: "1.1em",
          ...(E.centro ? { borderTop: `3px double ${E.acento}`, borderBottom: `3px double ${E.acento}`, padding: "0.5em 0" } : estilo === "ficha" ? { borderLeft: `5px solid ${E.acento}`, paddingLeft: "0.7em" } : { paddingBottom: "0.3em" }) }}>
          <div style={{ fontSize: "0.68em", letterSpacing: "0.18em", textTransform: "uppercase", color: E.acento, opacity: 0.9 }}>{estilo === "caderno" ? "Prova de saída" : "Prumo · Prova de saída do pavilhão"}</div>
          <div style={{ fontFamily: E.titulo, fontSize: estilo === "caderno" ? "1.45em" : "1.3em", fontWeight: 700, lineHeight: 1.2, margin: "0.15em 0", color: estilo === "caderno" ? E.acento : tinta }}>{pavilhao.split(" · ")[1] ?? pavilhao}</div>
          <div style={{ fontSize: "0.78em", opacity: 0.75 }}>{galeria} · {pavilhao.split(" · ")[0]}</div>
          <div style={{ display: "flex", justifyContent: E.centro ? "center" : "space-between", gap: "1.5em", fontSize: "0.74em", marginTop: "0.45em", opacity: 0.8 }}>
            <span>Nota mínima {Math.round(NOTA_MINIMA * 100)}%</span>
            <span>{fim ? "Resultado" : `Parte ${i + 1}/${partes.length} · ${nome(partes[i])}`}</span>
          </div>
          <div style={{ display: "flex", gap: 4, marginTop: "0.45em", justifyContent: E.centro ? "center" : "flex-start" }}>
            {partes.map((_, k) => <span key={k} style={{ width: 28, height: 4, borderRadius: 2, background: k < i ? E.acento : `${E.acento}33` }} />)}
          </div>
        </header>

        {/* a folha vira para cima ao trocar de parte */}
        <div style={{ transformOrigin: "top center", transition: "transform .45s, opacity .45s", transform: virando ? "perspective(900px) rotateX(75deg)" : "none", opacity: virando ? 0 : 1 }}>
          {!fim && partes[i].tipo === "palacio" && <Serie key={i} itens={itensPalacio(obras)} onFim={concluir} />}
          {!fim && partes[i].tipo === "jogo" && (
            <UmJogo key={i} jogo={(partes[i] as { jogo: Jogo }).jogo} m={material}
              onFim={(estrelas) => concluir(Math.max(0, Math.min(1, estrelas / 3)))} />
          )}
          {!fim && partes[i].tipo === "questoes" && <Serie key={i} itens={itensQuestoes(questoes)} onFim={concluir} />}
          {fim && <Resultado partes={partes.map(nome)} notas={notas} geral={geral} erros={erros}
            onSair={() => onFim?.(geral >= NOTA_MINIMA, geral)} />}
        </div>
      </div>
    </Prancheta>
  );
}

/** Uma pergunta de múltipla escolha "à caneta": marca com X, corrige com ✓/✗ e mostra o certo. */
function Pergunta({ enunciado, opcoes, certa, rodape, onResposta }: {
  enunciado: React.ReactNode; opcoes: [string, string][]; certa: string; rodape?: string; onResposta: (acertou: boolean) => void;
}) {
  const [marcada, setMarcada] = useState<string | null>(null);
  return (
    <div>
      <div style={{ marginBottom: "0.8em" }}>{enunciado}</div>
      {opcoes.map(([k, txt]) => {
        const corrigida = marcada !== null, eCerta = k === certa, eMarcada = k === marcada;
        return (
          <button key={k} disabled={corrigida} onClick={() => setMarcada(k)}
            style={{ display: "flex", gap: "0.7em", width: "100%", textAlign: "justify", padding: "0.35em 0.2em", borderBottom: E.centro ? "1px dotted #0002" : undefined, background: "none", border: 0, color: tinta, cursor: corrigida ? "default" : "pointer", font: "inherit" }}>
            <span style={{ width: "1.25em", height: "1.25em", flex: "none", marginTop: "0.1em", border: `1.5px solid ${E.acento}`, borderRadius: E.letra === "circulo" ? "50%" : E.letra === "quadro" ? 4 : 0,
              display: "grid", placeItems: "center", fontWeight: 700, fontSize: "0.8em", fontFamily: E.fonte, color: eMarcada ? "#fff" : E.acento, background: eMarcada ? E.acento : "transparent" }}>{E.letra === "parenteses" ? (eMarcada ? "X" : "") : k.toUpperCase()}</span>
            <span>{E.letra === "parenteses" && <b>{k}) </b>}{txt}</span>
            {corrigida && eCerta && <span style={{ color: verde, fontWeight: 700 }}>✓</span>}
            {corrigida && eMarcada && !eCerta && <span style={{ color: vermelho, fontWeight: 700 }}>✗</span>}
          </button>
        );
      })}
      {marcada !== null && (
        <div style={{ marginTop: "0.6em" }}>
          {marcada !== certa && <p style={{ color: vermelho, fontFamily: "'Segoe Script', cursive" }}>Certo: {certa}){rodape ? ` — ${rodape}` : ""}</p>}
          <button onClick={() => { onResposta(marcada === certa); setMarcada(null); }}
            style={{ marginTop: "0.4em", border: `1.5px solid ${tinta}`, padding: "0.2em 0.9em", background: "none", color: tinta, font: "inherit", cursor: "pointer" }}>Próxima →</button>
        </div>
      )}
    </div>
  );
}

/** Um item de prova: enunciado, alternativas, a certa e o que anotar em "Para rever" se errar. */
interface Item { enunciado: React.ReactNode; opcoes: [string, string][]; certa: string; onde: string; certo: string; rodape?: string }

/** Uma série de itens na folha, um por vez; no fim devolve a nota (0–1) e os erros. */
function Serie({ itens: sorteados, onFim }: { itens: Item[]; onFim: (nota: number, erros: Erro[]) => void }) {
  const [itens] = useState(sorteados); // o sorteio é um só: redesenhar a tela não troca as questões nem as letras
  const [k, setK] = useState(0), [acertos, setAcertos] = useState(0), [erros, setErros] = useState<Erro[]>([]);
  if (!itens.length) { setTimeout(() => onFim(1, []), 0); return null; }
  const it = itens[k];
  return (
    <Pergunta key={k} certa={it.certa} opcoes={it.opcoes} rodape={it.rodape}
      enunciado={<><div style={{ fontSize: "0.8em", opacity: 0.65, marginBottom: "0.2em" }}>{k + 1} de {itens.length}</div>{it.enunciado}</>}
      onResposta={(ok) => {
        const a = acertos + (ok ? 1 : 0), e = ok ? erros : [...erros, { onde: it.onde, certo: it.certo }];
        if (k + 1 >= itens.length) onFim(a / itens.length, e); else { setAcertos(a); setErros(e); setK(k + 1); }
      }} />
  );
}

const LETRAS = "abcde";
const obraDe = (o: ObraProva) => o.titulo.split(" · ")[0];
const nomesDeObras = (obras: ObraProva[]) => [...new Set(obras.map(obraDe))];
const naOrdem = (obras: ObraProva[]) => [...obras].sort((a, b) => a.numero - b.numero);

/** Lembrar no lugar: diante da obra, qual anotação estava nela? As erradas vêm sempre de OUTRAS obras (uma só resposta certa). */
function itensPalacio(obras: ObraProva[]): Item[] {
  const umPorObra = nomesDeObras(naOrdem(obras)).map((n) => embaralhar(obras.filter((o) => obraDe(o) === n))[0]);
  return umPorObra.slice(0, 6).map((o) => {
    const outras = embaralhar(obras.filter((x) => obraDe(x) !== obraDe(o))).slice(0, 3);
    const ops = embaralhar([o, ...outras]);
    return {
      enunciado: <>Você está diante da obra <b>{obraDe(o)}</b>. Qual destas anotações estava presa a ela?</>,
      opcoes: ops.map((x, j) => [LETRAS[j], x.nota] as [string, string]), certa: LETRAS[ops.indexOf(o)],
      onde: `${obraDe(o)} (nota ${o.numero})`, certo: o.nota, rodape: `nota ${o.numero}`,
    };
  });
}

/** Questões reais de concurso (até 10), com banca, prova e ano. */
function itensQuestoes(questoes: QuestaoJogo[]): Item[] {
  return embaralhar([...questoes]).slice(0, 10).map((q) => {
    const ops = misturar(q), certa = ops.find((o) => o.original === q.gabarito)?.letra ?? q.gabarito;
    return {
    enunciado: <><div style={{ fontSize: "0.8em", fontWeight: 700, letterSpacing: "0.04em" }}>{q.prova}</div>{q.enunciado}</>,
    opcoes: ops.map((o) => [o.letra, o.texto] as [string, string]), certa,
    onde: `Questão (${q.prova})`, certo: `${certa}) ${q.alternativas[q.gabarito] ?? ""}`,
    };
  });
}

function Resultado({ partes, notas, geral, erros, onSair }: { partes: string[]; notas: number[]; geral: number; erros: Erro[]; onSair: () => void }) {
  const ok = geral >= NOTA_MINIMA;
  return (
    <div style={{ position: "relative" }}>
      <div style={{ fontSize: "2.4em", fontWeight: 700, textAlign: "center" }}>{Math.round(geral * 100)}%</div>
      <table style={{ width: "100%", margin: "0.6em 0" }}><tbody>
        {partes.map((p, j) => <tr key={j}><td>{p}</td><td style={{ textAlign: "right" }}>{Math.round((notas[j] ?? 0) * 100)}%</td></tr>)}
      </tbody></table>
      {erros.length > 0 && <>
        <div style={{ fontWeight: 700, borderTop: `1px solid ${tinta}`, paddingTop: "0.4em" }}>Para rever</div>
        <ul style={{ paddingLeft: "1.2em", fontSize: "0.9em" }}>{erros.map((e, j) => <li key={j}><b>{e.onde}:</b> {e.certo}</li>)}</ul>
      </>}
      {/* carimbo */}
      <div style={{ position: "absolute", top: "0.2em", right: "0.4em", transform: "rotate(-14deg)", border: `4px double ${ok ? verde : vermelho}`, color: ok ? verde : vermelho, padding: "0.1em 0.5em", fontWeight: 900, fontSize: "1.4em", letterSpacing: "0.1em", opacity: 0.85, fontFamily: "Impact, sans-serif" }}>
        {ok ? "APROVADO" : "REFAZER"}
      </div>
      <button onClick={onSair} style={{ marginTop: "0.8em", border: `1.5px solid ${tinta}`, padding: "0.3em 1em", background: "none", color: tinta, font: "inherit", cursor: "pointer" }}>
        {ok ? "Abrir o próximo pavilhão →" : "Voltar ao pavilhão para rever"}
      </button>
    </div>
  );
}
