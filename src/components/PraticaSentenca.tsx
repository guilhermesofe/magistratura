import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CheckCircle2, CircleDashed, ExternalLink, Gavel, Scale, Shuffle, Timer } from "lucide-react";
import { listarSentencas, respostasSentenca, salvarRespostaSentenca, type CasoSentenca, type RespostaSentenca } from "../db";
import { conferir, linhasDeProva, roteiro, type TipoSentenca } from "../sentenca";
import { esqueleto } from "../guiaSentenca";
import { corrigirSentenca, type Correcao } from "../correcaoSentenca";
import GuiaSentenca from "./GuiaSentenca";

const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const rotuloTipo = (t: TipoSentenca) => (t === "civel" ? "Sentença cível" : "Sentença penal");
const CHAVE_RASCUNHO = (id: string) => `sentenca.rascunho.${id}`;

/**
 * Prática de sentença com casos oficiais de provas anteriores de juiz (FGV, Cebraspe e tribunais).
 * Sábado: cível; domingo: penal. O caso fica à esquerda; a sentença, à direita, com cronômetro,
 * contagem de linhas e o roteiro do que a banca cobra — conferido no próprio computador ao entregar.
 */
export default function PraticaSentenca({ onErro }: { onErro: (e: string) => void }) {
  const [casos, setCasos] = useState<CasoSentenca[] | null>(null);
  const [tipo, setTipo] = useState<TipoSentenca>(() => (new Date().getDay() === 0 ? "penal" : "civel"));
  const [caso, setCaso] = useState<CasoSentenca | null>(null);
  const carregar = () => listarSentencas().then(setCasos).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, []);

  const doTipo = (casos ?? []).filter((c) => c.tipo === tipo);
  function sortear() {
    // primeiro os nunca feitos; entre eles, os mais recentes têm um pouco mais de chance
    const ineditos = doTipo.filter((c) => !c.feitas);
    const base = ineditos.length ? ineditos : doTipo;
    if (base.length) setCaso(base[Math.floor(Math.random() * Math.min(base.length, Math.max(4, Math.ceil(base.length / 2))))]);
  }

  if (caso) return <Pratica caso={caso} onVoltar={() => { setCaso(null); carregar(); }} onErro={onErro} />;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(["civel", "penal"] as const).map((t) => (
          <button key={t} onClick={() => setTipo(t)} className={`rounded-md border px-3 py-1.5 text-[13px] ${tipo === t ? "border-brass bg-brass/15 text-ink" : "border-line text-ink-2"}`}>
            {t === "civel" ? <Scale size={13} className="mr-1 inline" /> : <Gavel size={13} className="mr-1 inline" />}{rotuloTipo(t)}
          </button>
        ))}
        <button onClick={sortear} disabled={!doTipo.length} className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink disabled:opacity-40">
          <Shuffle size={13} /> Sortear um caso
        </button>
        <span className="text-[12.5px] text-ink-3">Sábado: cível · Domingo: penal · {doTipo.filter((c) => c.feitas).length} de {doTipo.length} já feitos</span>
      </div>
      <GuiaSentenca tipo={tipo} />
      {casos && !casos.length && (
        <p className="rounded-md border border-line bg-surface p-4 text-[13.5px] text-ink-2">Nenhum caso ainda. Deixe o arquivo <b>verlex-sentencas.json</b> na pasta Downloads: o VerLex importa sozinho.</p>
      )}
      <ul className="divide-y divide-line rounded-md border border-line bg-surface">
        {doTipo.map((c) => (
          <li key={c.id}>
            <button onClick={() => setCaso(c)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-sunken/60">
              {c.feitas ? <CheckCircle2 size={15} className="text-q4" /> : <CircleDashed size={15} className="text-ink-3" />}
              <span className="w-28 shrink-0 text-[13px] font-medium">{c.tribunal}{c.ano ? ` ${c.ano}` : ""}</span>
              <span className="w-20 shrink-0 text-[12px] text-ink-3">{c.banca}</span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-2">{resumo(c.enunciado)}</span>
              {c.espelho && <span className="rounded bg-q4/15 px-1.5 text-[11px] text-q4">com espelho</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Primeira frase do caso, sem o cabeçalho do caderno. */
function resumo(t: string) {
  const s = t.replace(/^.*?(Sentença (Cível|Criminal)|SENTENÇA (CÍVEL|CRIMINAL|DE NATUREZA \w+)|Relatório:)\s*/is, "");
  return s.slice(0, 160);
}

function Pratica({ caso, onVoltar, onErro }: { caso: CasoSentenca; onVoltar: () => void; onErro: (e: string) => void }) {
  const [texto, setTexto] = useState(() => { try { return localStorage.getItem(CHAVE_RASCUNHO(caso.id)) ?? ""; } catch { return ""; } });
  const [inicio] = useState(() => Date.now());
  const [agora, setAgora] = useState(Date.now());
  const [entregue, setEntregue] = useState(false);
  const [mostrarEspelho, setMostrarEspelho] = useState(false);
  const [anteriores, setAnteriores] = useState<RespostaSentenca[]>([]);
  useEffect(() => { const t = window.setInterval(() => setAgora(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  useEffect(() => { respostasSentenca(caso.id).then(setAnteriores).catch(() => {}); }, [caso.id]);
  useEffect(() => { try { localStorage.setItem(CHAVE_RASCUNHO(caso.id), texto); } catch { /* sem armazenamento */ } }, [texto, caso.id]);
  const seg = Math.floor((agora - inicio) / 1000);
  const meta = 90 * 60; // o bloco do fim de semana; na prova real são 4 h
  const conf = useMemo(() => conferir(texto, caso.tipo), [texto, caso.tipo]);
  const editor = useRef<HTMLTextAreaElement>(null);
  function inserir(trecho: string) {
    const el = editor.current;
    if (!el || entregue) return;
    const ini = el.selectionStart ?? texto.length, fim = el.selectionEnd ?? texto.length;
    const novo = texto.slice(0, ini) + trecho + texto.slice(fim);
    setTexto(novo);
    requestAnimationFrame(() => { el.focus(); const p = ini + trecho.length; el.setSelectionRange(p, p); });
  }
  const ok = conf.filter((c) => c.ok).length;

  const [correcao, setCorrecao] = useState<Correcao | null>(null);
  async function entregar() {
    const c = corrigirSentenca(caso, texto);
    setCorrecao(c);
    try {
      await salvarRespostaSentenca({ sentenca_id: caso.id, texto, minutos: Math.round(seg / 60), itens_ok: ok, itens_total: conf.length, nota: c.nota });
      try { localStorage.removeItem(CHAVE_RASCUNHO(caso.id)); } catch { /* sem armazenamento */ }
      setEntregue(true);
    } catch (e) { onErro(String(e)); }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={onVoltar} className="flex items-center gap-1 text-[13px] text-ink-2 hover:text-ink"><ArrowLeft size={14} /> Casos</button>
        <span className="font-display text-[18px]">{rotuloTipo(caso.tipo)} · {caso.tribunal}{caso.ano ? ` ${caso.ano}` : ""} ({caso.banca})</span>
        {caso.url && <a href={caso.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[12px] text-ink-3 hover:text-ink"><ExternalLink size={12} /> caderno original</a>}
        <span className={`ml-auto flex items-center gap-1.5 text-[13px] ${seg > meta ? "text-q1" : "text-ink-2"}`}><Timer size={14} /> {mmss(seg)} / 90:00</span>
        <span className="text-[12.5px] text-ink-3">{linhasDeProva(texto)} linhas</span>
      </div>
      <div className="grid min-h-[70vh] grid-cols-1 gap-3 lg:grid-cols-2">
        <div className="max-h-[78vh] overflow-y-auto whitespace-pre-wrap rounded-md border border-line bg-surface p-4 text-[13.5px] leading-relaxed">{caso.enunciado}</div>
        <div className="flex flex-col gap-3">
          {!texto.trim() && !entregue && (
            <button onClick={() => setTexto(esqueleto(caso.tipo))} className="self-start rounded-md border border-brass/60 bg-brass/10 px-3 py-1.5 text-[12.5px] text-ink hover:bg-brass/20">
              Primeiras vezes: começar com o esqueleto da {caso.tipo === "civel" ? "sentença cível" : "sentença penal"} (títulos e começos de parágrafo já no lugar)
            </button>
          )}
          <textarea ref={editor} value={texto} onChange={(e) => setTexto(e.target.value)} disabled={entregue} spellCheck
            placeholder={caso.tipo === "civel" ? "Vistos etc.\n\n(Relatório, se exigido)\n\nÉ o relatório. Fundamento e decido.\n\n…\n\nAnte o exposto, JULGO…" : "Vistos etc.\n\n(Relatório, se exigido)\n\nÉ o relatório. Fundamento e decido.\n\n…\n\nDosimetria…\n\nAnte o exposto, JULGO…"}
            className="min-h-[46vh] flex-1 resize-y rounded-md border border-line bg-paper p-4 font-serif text-[14.5px] leading-[1.75] outline-none focus:border-brass" />
          <div className="rounded-md border border-line bg-surface p-3">
            <div className="mb-1.5 flex items-center text-[12px] font-semibold uppercase tracking-wide text-ink-3">
              Roteiro da banca <span className="ml-auto normal-case tracking-normal">{ok} de {conf.length} enfrentados</span>
            </div>
            <ul className="grid grid-cols-1 gap-x-4 gap-y-1 text-[12.5px] md:grid-cols-2">
              {conf.map(({ item, ok: feito }) => (
                <li key={item.id} title={item.dica} className={`flex items-start gap-1.5 ${feito ? "text-ink" : "text-ink-3"}`}>
                  {feito ? <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-q4" /> : <CircleDashed size={13} className="mt-0.5 shrink-0" />}
                  <span>{item.rotulo}{entregue && !feito && <span className="block text-[11.5px] text-q1">{item.dica}</span>}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-3">
              {!entregue
                ? <button onClick={entregar} disabled={texto.trim().length < 200} className="rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink disabled:opacity-40">Entregar e conferir</button>
                : <span className="text-[13px] text-q4">Entregue em {Math.round(seg / 60)} min. Veja a correção abaixo.</span>}
              {caso.espelho && entregue && <button onClick={() => setMostrarEspelho((v) => !v)} className="text-[13px] text-brass hover:underline">{mostrarEspelho ? "Esconder" : "Ver"} espelho da banca</button>}
            </div>
            <p className="mt-2 text-[11.5px] text-ink-3">A conferência é automática e só verifica se cada ponto foi enfrentado; o acerto do conteúdo depende do espelho da banca ou da sua revisão.</p>
          </div>
          {correcao && <ResultadoCorrecao c={correcao} />}
          {mostrarEspelho && caso.espelho && <div className="max-h-[50vh] overflow-y-auto whitespace-pre-wrap rounded-md border border-q4/40 bg-q4/5 p-4 text-[13px] leading-relaxed">{caso.espelho}</div>}
          {anteriores.length > 0 && (
            <div className="text-[12.5px] text-ink-3">Feito antes: {anteriores.map((a) => `${a.feito_em.slice(0, 10).split("-").reverse().join("/")} (${a.nota != null ? `nota ${a.nota.toFixed(1).replace(".", ",")}` : `${a.itens_ok}/${a.itens_total}`}, ${a.minutos} min)`).join(" · ")}</div>
          )}
        </div>
      </div>
      {!entregue && <GuiaSentenca tipo={caso.tipo} onInserir={inserir} compacto />}
      {/* o roteiro completo, para consulta antes de começar */}
      <details className="rounded-md border border-line bg-surface p-3 text-[12.5px]">
        <summary className="cursor-pointer text-ink-2">Roteiro completo da {rotuloTipo(caso.tipo).toLowerCase()}</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-5">{roteiro(caso.tipo).map((i) => <li key={i.id}><b>{i.rotulo}.</b> {i.dica}</li>)}</ol>
      </details>
    </div>
  );
}

/** Resultado da correção: nota, critérios, cada ponto do espelho (ou do caso) e o que faltou. */
function ResultadoCorrecao({ c }: { c: Correcao }) {
  const v = (n: number) => n.toFixed(2).replace(".", ",");
  const cor = { ok: "border-q4/50 bg-q4/5", parcial: "border-brass/60 bg-brass/10", ausente: "border-q1/50 bg-q1/5" } as const;
  const rot = { ok: "Atendido", parcial: "Parcial", ausente: "Não enfrentado" } as const;
  return (
    <div className="space-y-3 rounded-md border border-line bg-surface p-4">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-[30px]">{v(c.nota)}</span><span className="text-[13px] text-ink-3">de 10 · correção automática {c.baseadoEmEspelho ? "pelo espelho oficial da banca" : "pelas questões do caso (sem espelho oficial)"}</span>
      </div>
      <table className="w-full text-[12.5px]">
        <tbody>{c.criterios.map((k) => (
          <tr key={k.rotulo} className="border-t border-line"><td className="py-1 pr-2 font-medium">{k.rotulo}</td><td className="w-24 py-1">{v(k.nota)} / {v(k.max)}</td><td className="py-1 text-ink-2">{k.comentario}</td></tr>
        ))}</tbody>
      </table>
      {c.avisos.length > 0 && <ul className="list-disc pl-5 text-[12.5px] text-q1">{c.avisos.map((a) => <li key={a}>{a}</li>)}</ul>}
      <div>
        <div className="mb-1 text-[12px] font-semibold uppercase tracking-wide text-ink-3">{c.baseadoEmEspelho ? "Itens do espelho" : "Pontos que o caso exigia"}</div>
        <ul className="space-y-1.5">{c.itens.map((x, k) => (
          <li key={k} className={`rounded border px-2.5 py-1.5 text-[12.5px] ${cor[x.situacao]}`}>
            <div className="flex gap-2"><b className="shrink-0">{rot[x.situacao]}</b><span className="text-ink-2">{x.item.rotulo}</span></div>
            {x.situacao !== "ok" && <div className="mt-0.5 text-[11.5px] text-ink-3">Faltou falar de: {x.faltaram.join(", ")}</div>}
          </li>
        ))}</ul>
      </div>
      {c.refsFaltantes.length > 0 && <div className="text-[12.5px]"><b>Dispositivos esperados e não citados:</b> {c.refsFaltantes.join(" · ")}</div>}
      <p className="text-[11.5px] text-ink-3">A correção reconhece se cada ponto foi enfrentado (pelas palavras-chave do item) e não julga se a solução está certa. Compare com o espelho e com o guia.</p>
    </div>
  );
}
