import { useEffect, useRef, useState } from "react";
import { Check, Mic, Pencil, Play, Plus, Square, Trash2, X } from "lucide-react";
import { excluirFrase, frasesDoItem, gravarFrase, responderFrase, salvarFrase, type Frase } from "../db";
import { guardarAudio, mmss, urlDoAudio, useGravador } from "../gravador";

const MINIMO = 5;
/** Parte da frase que toca antes da pausa para você completar. */
const PISTA = 0.4;

/**
 * Repetição em áudio por produção: 1) escrever de 5 a 10 frases-chave; 2) ler cada uma em voz alta
 * e gravar; 3) treinar: toca só o começo, você completa em voz alta e então ouve o resto.
 */
export default function RepeticaoAudio({ itemId, onErro }: { itemId: number; onErro: (e: string) => void }) {
  const [frases, setFrases] = useState<Frase[] | null>(null);
  const [etapa, setEtapa] = useState<"escrever" | "gravar" | "treinar">("escrever");
  const carregar = () => frasesDoItem(itemId).then((f) => {
    setFrases(f);
    return f;
  }).catch((e) => { onErro(String(e)); return [] as Frase[]; });
  useEffect(() => {
    carregar().then((f) => setEtapa(f.length < MINIMO ? "escrever" : f.some((x) => !x.audio) ? "gravar" : "treinar"));
  }, [itemId]);
  if (!frases) return null;

  const gravadas = frases.filter((f) => f.audio).length;
  const passo = (id: typeof etapa, n: number, rotulo: string, livre: boolean) => (
    <button disabled={!livre} onClick={() => setEtapa(id)}
      className={`px-3 py-1 text-[12.5px] disabled:opacity-35 ${etapa === id ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>{n}. {rotulo}</button>
  );
  return (
    <div className="mt-4">
      <span className="inline-flex overflow-hidden rounded-md border border-line">
        {passo("escrever", 1, `Escrever (${frases.length})`, true)}
        {passo("gravar", 2, `Ler em voz alta (${gravadas}/${frases.length})`, frases.length >= MINIMO)}
        {passo("treinar", 3, "Completar", gravadas > 0)}
      </span>
      {etapa === "escrever" && <Escrever itemId={itemId} frases={frases} onMudou={carregar} onPronto={() => setEtapa("gravar")} onErro={onErro} />}
      {etapa === "gravar" && <Gravar frases={frases} onMudou={carregar} onPronto={() => setEtapa("treinar")} onErro={onErro} />}
      {etapa === "treinar" && <Treinar frases={frases.filter((f) => f.audio)} onErro={onErro} onFim={carregar} />}
    </div>
  );
}

function Escrever({ itemId, frases, onMudou, onPronto, onErro }: { itemId: number; frases: Frase[]; onMudou: () => void; onPronto: () => void; onErro: (e: string) => void }) {
  const [texto, setTexto] = useState("");
  const [editando, setEditando] = useState<Frase | null>(null);
  async function salvar() {
    const t = (editando ? editando.texto : texto).trim();
    if (!t) return;
    try {
      await salvarFrase({ id: editando?.id, item_id: itemId, texto: t });
      setTexto(""); setEditando(null); onMudou();
    } catch (e) { onErro(String(e)); }
  }
  const falta = Math.max(0, MINIMO - frases.length);
  return (
    <div className="mt-3">
      <p className="text-[13px] text-ink-2">Sem olhar a apostila, escreva com as suas palavras as frases que você precisa saber de cor: conceito, requisito, prazo, exceção, súmula. Uma ideia por frase.</p>
      <ol className="mt-3 flex flex-col gap-1.5">
        {frases.map((f, i) => (
          <li key={f.id} className="flex items-start gap-2 rounded-md border border-line bg-surface px-3 py-2 text-[14px]">
            <span className="num w-5 shrink-0 text-ink-3">{i + 1}.</span>
            {editando?.id === f.id ? (
              <input autoFocus value={editando.texto} onChange={(e) => setEditando({ ...editando, texto: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && salvar()} onBlur={salvar} className="flex-1 bg-transparent outline-none" />
            ) : <span className="flex-1">{f.texto}</span>}
            {f.audio && <span className="shrink-0 text-[11.5px] text-q4">gravada</span>}
            <button onClick={() => setEditando(f)} aria-label="Editar frase" className="text-ink-3 hover:text-ink"><Pencil size={13} /></button>
            <button onClick={() => excluirFrase(f.id).then(onMudou)} aria-label="Excluir frase" className="text-ink-3 hover:text-q1"><Trash2 size={13} /></button>
          </li>
        ))}
      </ol>
      {frases.length < 10 && (
        <div className="mt-2 flex gap-2">
          <input value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => e.key === "Enter" && salvar()}
            placeholder={`Frase ${frases.length + 1}: ex.: "A fiança é contrato acessório, gratuito e escrito; não admite interpretação extensiva (art. 819 CC)."`}
            className="flex-1 rounded-md border border-line bg-paper px-3 py-2 text-[14px] outline-none focus:border-brass" />
          <button onClick={salvar} disabled={!texto.trim()} className="flex items-center gap-1 rounded-md border border-line px-3 text-[12.5px] text-ink-2 hover:border-brass disabled:opacity-40"><Plus size={13} /> Incluir</button>
        </div>
      )}
      <button onClick={onPronto} disabled={!!falta}
        className="mt-3 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40">
        {falta ? `Escreva mais ${falta} ${falta === 1 ? "frase" : "frases"} para continuar` : "Próximo: ler em voz alta"}
      </button>
    </div>
  );
}

function Gravar({ frases, onMudou, onPronto, onErro }: { frases: Frase[]; onMudou: () => void; onPronto: () => void; onErro: (e: string) => void }) {
  const g = useGravador(onErro);
  const [atual, setAtual] = useState(() => Math.max(0, frases.findIndex((f) => !f.audio)));
  const f = frases[atual];
  const [ouvindo, setOuvindo] = useState<string | null>(null);
  useEffect(() => { setOuvindo(null); if (f?.audio) urlDoAudio(f.audio).then(setOuvindo).catch(() => {}); }, [f?.id, f?.audio]);
  if (!f) return null;

  function alternar() {
    if (g.gravando) return g.parar();
    g.comecar(async ({ blob, segundos }) => {
      try {
        await gravarFrase(f.id, await guardarAudio(blob), segundos);
        await onMudou();
        if (atual + 1 < frases.length) setAtual(atual + 1);
      } catch (e) { onErro(String(e)); }
    });
  }
  const todas = frases.every((x) => x.audio);
  return (
    <div className="mt-3">
      <p className="text-[13px] text-ink-2">Leia em voz alta, devagar e com ênfase, como se explicasse ao examinador. Falar fixa mais do que ler em silêncio.</p>
      <div className="mt-3 rounded-md border border-line bg-surface p-5">
        <div className="num text-[12px] text-ink-3">Frase {atual + 1} de {frases.length}</div>
        <p className="mt-1 font-display text-[21px] leading-snug">{f.texto}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button onClick={alternar} className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-[13px] font-semibold ${g.gravando ? "bg-q1 text-white" : "bg-brand text-brand-ink"}`}>
            {g.gravando ? <><Square size={13} /> Parar ({mmss(g.decorrido)})</> : <><Mic size={13} /> {f.audio ? "Regravar" : "Gravar"}</>}
          </button>
          {ouvindo && !g.gravando && <audio controls src={ouvindo} className="h-9" />}
          <span className="ml-auto flex gap-1">
            <button disabled={atual === 0 || g.gravando} onClick={() => setAtual(atual - 1)} className="rounded-md border border-line px-2.5 py-1 text-[12px] disabled:opacity-35">Anterior</button>
            <button disabled={atual + 1 >= frases.length || g.gravando} onClick={() => setAtual(atual + 1)} className="rounded-md border border-line px-2.5 py-1 text-[12px] disabled:opacity-35">Próxima</button>
          </span>
        </div>
      </div>
      <button onClick={onPronto} disabled={!todas} className="mt-3 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40">
        {todas ? "Próximo: completar de memória" : `Faltam ${frases.filter((x) => !x.audio).length} frases para gravar`}
      </button>
    </div>
  );
}

function Treinar({ frases, onErro, onFim }: { frases: Frase[]; onErro: (e: string) => void; onFim: () => void }) {
  // as que você mais erra primeiro
  const [fila, setFila] = useState(() => [...frases].sort((a, b) => (b.erros - b.acertos) - (a.erros - a.acertos)));
  const [fase, setFase] = useState<"pista" | "completar" | "resto">("pista");
  const [placar, setPlacar] = useState({ certas: 0, erradas: 0 });
  const audio = useRef<HTMLAudioElement | null>(null);
  const f = fila[0];

  useEffect(() => () => audio.current?.pause(), []);
  async function tocar(ate: number | null) {
    try {
      audio.current?.pause();
      const a = new Audio(await urlDoAudio(f.audio!));
      audio.current = a;
      if (ate !== null) {
        a.ontimeupdate = () => { if (a.currentTime >= ate) { a.pause(); setFase("completar"); } };
        a.onended = () => setFase("completar");
      } else {
        // gravação do navegador nem sempre permite pular: se não der, toca inteira
        a.onloadedmetadata = () => { try { a.currentTime = (f.segundos ?? 0) * PISTA; } catch { /* toca do início */ } };
      }
      await a.play();
    } catch (e) { onErro(`Não foi possível tocar o áudio: ${e}`); }
  }
  async function responder(acertou: boolean) {
    await responderFrase(f.id, acertou).catch(() => {});
    setPlacar((p) => (acertou ? { ...p, certas: p.certas + 1 } : { ...p, erradas: p.erradas + 1 }));
    setFila((l) => (acertou ? l.slice(1) : [...l.slice(1), l[0]]));
    setFase("pista");
  }

  if (!f) {
    return (
      <div className="mt-3 rounded-md border border-line bg-surface p-5 text-center">
        <div className="font-display text-[20px]">Todas as frases completadas</div>
        <p className="mt-1 text-[13px] text-ink-3">{placar.certas} certas · {placar.erradas} erros no caminho. Na próxima revisão, as que você errou vêm primeiro.</p>
        <button onClick={() => { onFim(); setFila([...frases]); setPlacar({ certas: 0, erradas: 0 }); }} className="mt-2 text-[12.5px] text-brass hover:underline">Treinar de novo</button>
      </div>
    );
  }
  const palavras = f.texto.split(/\s+/);
  const corte = Math.max(1, Math.round(palavras.length * PISTA));
  return (
    <div className="mt-3">
      <div className="num mb-2 text-[12px] text-ink-3">Faltam {fila.length} · {placar.certas} certas · {placar.erradas} erros</div>
      <div className="rounded-md border border-line bg-surface p-5">
        <p className="font-display text-[21px] leading-snug">
          {palavras.slice(0, corte).join(" ")}{" "}
          {fase === "resto" ? <span className="text-brass">{palavras.slice(corte).join(" ")}</span> : <span className="text-ink-3">…</span>}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {fase === "pista" && (
            <button onClick={() => tocar((f.segundos ?? 3) * PISTA)} className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink"><Play size={13} /> Ouvir o começo</button>
          )}
          {fase === "completar" && (
            <>
              <span className="self-center text-[13.5px] font-medium">Complete a frase em voz alta, agora.</span>
              <button onClick={() => { setFase("resto"); tocar(null); }} className="flex items-center gap-1.5 rounded-md border border-brass px-3 py-2 text-[13px] font-semibold">Completei: ouvir o resto</button>
            </>
          )}
          {fase === "resto" && (
            <>
              <button onClick={() => responder(false)} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-[13px] font-semibold hover:border-q1 hover:text-q1"><X size={14} /> Errei ou faltou</button>
              <button onClick={() => responder(true)} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-[13px] font-semibold hover:border-q4 hover:text-q4"><Check size={14} /> Acertei</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
