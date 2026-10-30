import { useEffect, useState } from "react";
import { Check, Mic, Plus, Square, X } from "lucide-react";
import { cartoesDoItem, frasesDoItem, salvarFeynman, sessoesFeynman, type SessaoFeynman } from "../db";
import { guardarAudio, mmss, urlDoAudio, useGravador } from "../gravador";

const LIMITE = 5 * 60;
type Topico = { texto: string; ok: boolean };

/**
 * Feynman / prova oral: pergunta da banca, explicação gravada (até 5 min), conferência dos tópicos
 * que deviam aparecer e nova gravação só dos pontos que ficaram de fora.
 */
export default function Feynman({ itemId, tema, onErro }: { itemId: number; tema: string; onErro: (e: string) => void }) {
  const [anteriores, setAnteriores] = useState<SessaoFeynman[]>([]);
  const [pergunta, setPergunta] = useState(`Excelência, explique à banca: ${tema}.`);
  const [topicos, setTopicos] = useState<Topico[]>([]);
  const [novo, setNovo] = useState("");
  const [fase, setFase] = useState<"preparar" | "explicar" | "conferir" | "reforcar" | "pronto">("preparar");
  const [id, setId] = useState<number | undefined>();
  const [audio, setAudio] = useState<{ nome: string; url: string; segundos: number } | null>(null);
  const [reforco, setReforco] = useState<string | null>(null);
  const g = useGravador(onErro);

  useEffect(() => {
    // tópicos sugeridos: as frases-chave e os flashcards da aula
    Promise.all([sessoesFeynman(itemId), frasesDoItem(itemId), cartoesDoItem(itemId)]).then(([s, fr, ca]) => {
      setAnteriores(s);
      const base = s[0]?.topicos.map((t) => t.texto) ?? [...fr.map((f) => f.texto), ...ca.map((c) => c.frente)];
      setTopicos(base.slice(0, 10).map((texto) => ({ texto, ok: false })));
      if (s[0]) setPergunta(s[0].pergunta);
    }).catch((e) => onErro(String(e)));
  }, [itemId]);
  // limite de 5 minutos, como na arguição
  useEffect(() => { if (g.gravando && g.decorrido >= LIMITE) g.parar(); }, [g.decorrido]);

  function gravar(destino: "principal" | "reforco") {
    if (g.gravando) return g.parar();
    g.comecar(async ({ blob, segundos }) => {
      try {
        const nome = await guardarAudio(blob);
        if (destino === "principal") {
          setAudio({ nome, url: await urlDoAudio(nome), segundos });
          setId(await salvarFeynman({ id, item_id: itemId, pergunta, audio: nome, segundos, topicos }));
          setFase("conferir");
        } else {
          setReforco(await urlDoAudio(nome));
          setFase("pronto");
        }
      } catch (e) { onErro(String(e)); }
    });
  }
  async function concluirConferencia() {
    try { await salvarFeynman({ id, item_id: itemId, pergunta, audio: audio?.nome ?? null, segundos: audio?.segundos ?? null, topicos }); } catch (e) { onErro(String(e)); }
    setFase(topicos.some((t) => !t.ok) ? "reforcar" : "pronto");
  }
  const fracos = topicos.filter((t) => !t.ok);
  const botaoGravar = (destino: "principal" | "reforco", rotulo: string) => (
    <button onClick={() => gravar(destino)} className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-[13px] font-semibold ${g.gravando ? "bg-q1 text-white" : "bg-brand text-brand-ink"}`}>
      {g.gravando ? <><Square size={13} /> Parar ({mmss(g.decorrido)} de 05:00)</> : <><Mic size={13} /> {rotulo}</>}
    </button>
  );

  return (
    <div className="mt-4">
      <textarea value={pergunta} onChange={(e) => setPergunta(e.target.value)} rows={2} disabled={fase !== "preparar"}
        className="w-full resize-none rounded-md border border-line bg-paper p-3 font-display text-[19px] leading-snug outline-none focus:border-brass disabled:bg-surface" />

      {fase === "preparar" && (
        <>
          <div className="eyebrow mt-3">O que a resposta precisa ter (tópicos)</div>
          <ul className="mt-1.5 flex flex-col gap-1">
            {topicos.map((t, i) => (
              <li key={i} className="flex items-center gap-2 text-[13.5px]">
                <span className="flex-1 rounded-md border border-line bg-surface px-2.5 py-1.5">{t.texto}</span>
                <button onClick={() => setTopicos(topicos.filter((_, j) => j !== i))} aria-label="Remover tópico" className="text-ink-3 hover:text-q1"><X size={13} /></button>
              </li>
            ))}
          </ul>
          <div className="mt-1.5 flex gap-2">
            <input value={novo} onChange={(e) => setNovo(e.target.value)} placeholder="Ex.: conceito; requisitos; exceção do art. X; posição do STJ"
              onKeyDown={(e) => { if (e.key === "Enter" && novo.trim()) { setTopicos([...topicos, { texto: novo.trim(), ok: false }]); setNovo(""); } }}
              className="flex-1 rounded-md border border-line bg-paper px-3 py-1.5 text-[13.5px] outline-none focus:border-brass" />
            <button onClick={() => { if (novo.trim()) { setTopicos([...topicos, { texto: novo.trim(), ok: false }]); setNovo(""); } }} className="rounded-md border border-line px-2.5 text-ink-2 hover:border-brass"><Plus size={13} /></button>
          </div>
          <button onClick={() => setFase("explicar")} disabled={topicos.length < 2}
            className="mt-3 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40">
            {topicos.length < 2 ? "Liste pelo menos 2 tópicos" : "Esconder os tópicos e explicar"}
          </button>
        </>
      )}

      {fase === "explicar" && (
        <div className="mt-3 rounded-md border border-line bg-surface p-5">
          <p className="text-[13.5px] text-ink-2">Sem olhar nada, responda em voz alta como na prova oral: comece pelo conceito, depois requisitos, exceções e a posição dos tribunais. Até 5 minutos.</p>
          <div className="mt-3">{botaoGravar("principal", "Começar a explicação")}</div>
        </div>
      )}

      {fase === "conferir" && (
        <div className="mt-3">
          {audio && <audio controls src={audio.url} className="h-9 w-full" />}
          <p className="mt-2 text-[13px] text-ink-2">Ouça a gravação e marque o que você realmente falou, com precisão.</p>
          <ul className="mt-2 flex flex-col gap-1">
            {topicos.map((t, i) => (
              <li key={i}>
                <label className="flex cursor-pointer items-center gap-2 rounded-md border border-line bg-surface px-3 py-1.5 text-[13.5px]">
                  <input type="checkbox" checked={t.ok} onChange={(e) => setTopicos(topicos.map((x, j) => (j === i ? { ...x, ok: e.target.checked } : x)))} />
                  <span className={t.ok ? "" : "text-ink-2"}>{t.texto}</span>
                </label>
              </li>
            ))}
          </ul>
          <button onClick={concluirConferencia} className="mt-3 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink">Concluir conferência</button>
        </div>
      )}

      {fase === "reforcar" && (
        <div className="mt-3 rounded-md border border-q1/40 bg-q1/5 p-4">
          <div className="eyebrow text-q1">Ficaram de fora ou imprecisos</div>
          <ul className="mt-1.5 list-disc pl-5 text-[13.5px]">{fracos.map((t) => <li key={t.texto}>{t.texto}</li>)}</ul>
          <p className="mt-2 text-[13px] text-ink-2">Volte à apostila só nesses pontos (2 a 3 min) e depois explique de novo apenas eles.</p>
          <div className="mt-3">{botaoGravar("reforco", "Explicar de novo só estes pontos")}</div>
        </div>
      )}

      {fase === "pronto" && (
        <div className="mt-3 rounded-md border border-line bg-surface p-4 text-[13.5px]">
          <div className="flex items-center gap-1.5 font-semibold text-q4"><Check size={15} /> Explicação concluída: {topicos.filter((t) => t.ok).length} de {topicos.length} tópicos de primeira.</div>
          {reforco && <audio controls src={reforco} className="mt-2 h-9 w-full" />}
          <p className="mt-1 text-ink-3">Os tópicos ficam salvos: na próxima revisão desta aula, você explica de novo e compara.</p>
        </div>
      )}

      {anteriores.length > 0 && fase === "preparar" && (
        <p className="mt-3 text-[12px] text-ink-3">
          Última explicação desta aula: {anteriores[0].criado_em.slice(0, 10).split("-").reverse().join("/")} · {anteriores[0].topicos.filter((t) => t.ok).length} de {anteriores[0].topicos.length} tópicos.
        </p>
      )}
    </div>
  );
}
