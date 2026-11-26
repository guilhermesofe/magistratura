import { useEffect, useRef, useState } from "react";
import { CheckCircle2, CircleDashed, Eye, Flame, Loader2, Mic, Square, Target } from "lucide-react";
import { desafioDoDia, type Desafio } from "../desafios";
import { radical, radicais } from "../correcao";
import { transcrever } from "../transcricao";
import { lerPreferencia, salvarPreferencia } from "../db";
import { dataLocal } from "../sm2";

/** Um ponto conta como lembrado quando a maioria das suas palavras-chave aparece na fala (aceita outras ordens e flexões). */
function conferir(d: Desafio, resposta: string) {
  const r = radicais(resposta);
  const tem = (palavra: string) => [...radicais(palavra)].every((x) => r.has(x)) || r.has(radical(palavra));
  return d.pontos.map((p) => {
    const achou = p.palavras.filter(tem).length;
    return { ponto: p, ok: achou / p.palavras.length >= 0.6 };
  });
}

export default function DesafioDoDia({ onErro }: { onErro: (e: string) => void }) {
  const hoje = dataLocal();
  const d = desafioDoDia(hoje);
  const [fase, setFase] = useState<"estudar" | "recitar" | "resultado">("estudar");
  const [texto, setTexto] = useState("");
  const [gravando, setGravando] = useState(false);
  const [status, setStatus] = useState("");
  const [feitos, setFeitos] = useState<Record<string, number>>({});
  const rec = useRef<MediaRecorder | null>(null);

  useEffect(() => { lerPreferencia("desafio.feitos").then((v) => v && setFeitos(JSON.parse(v))).catch(() => {}); }, []);
  const resultado = fase === "resultado" ? conferir(d, texto) : [];
  const nota = resultado.length ? Math.round((resultado.filter((x) => x.ok).length / resultado.length) * 100) : 0;
  // Sequência de dias seguidos com o desafio cumprido (70% ou mais)
  let sequencia = 0;
  for (let k = feitos[hoje] >= 70 ? 0 : 1; feitos[dataLocal(-k)] >= 70; k++) sequencia++;

  async function gravar() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const partes: Blob[] = [];
      r.ondataavailable = (e) => partes.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        try { setTexto((await transcrever(new Blob(partes, { type: "audio/webm" }), setStatus)).trim()); }
        catch (e) { onErro(`Transcrição indisponível agora (${e}). Você pode digitar.`); }
        setStatus("");
      };
      r.start(); rec.current = r; setGravando(true);
    } catch (e) { onErro(`Não foi possível usar o microfone: ${e}`); }
  }

  async function conferirAgora() {
    setFase("resultado");
    const n = Math.round((conferir(d, texto).filter((x) => x.ok).length / d.pontos.length) * 100);
    const novo = { ...feitos, [hoje]: Math.max(n, feitos[hoje] ?? 0) };
    setFeitos(novo);
    await salvarPreferencia("desafio.feitos", JSON.stringify(novo)).catch(() => {});
  }

  return (
    <div className="max-w-3xl">
      <div className="eyebrow flex items-center gap-1.5"><Target size={12} className="text-brass" /> Meta do Dia · desafio de memorização</div>
      <h1 className="mt-1 font-display text-[30px] font-normal tracking-tight">{d.titulo}</h1>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px]">
        {d.materias.map((m) => <span key={m} className="rounded-sm border border-line bg-surface px-2 py-0.5 text-ink-2">{m}</span>)}
        <span className="ml-auto flex items-center gap-1 text-ink-3"><Flame size={13} className="text-brass" /> {sequencia} {sequencia === 1 ? "dia seguido" : "dias seguidos"}</span>
        {feitos[hoje] != null && <span className="rounded-sm bg-q4/15 px-2 py-0.5 text-q4">Hoje: {feitos[hoje]}%</span>}
      </div>

      {fase === "estudar" && (
        <>
          <section className="mt-6 rounded-md border border-brass/50 bg-brass/10 p-5">
            <div className="eyebrow mb-2">Decore</div>
            <p className="font-display text-[19px] leading-relaxed">{d.frase}</p>
          </section>
          <section className="mt-5">
            <div className="eyebrow mb-2">Aplicações</div>
            <ul className="list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-ink-2">{d.aplicacoes.map((a) => <li key={a}>{a}</li>)}</ul>
          </section>
          {d.ligacao && (
            <section className="mt-5 rounded-md border-l-2 border-ink-3 bg-sunken/60 px-4 py-3 text-[13.5px]">
              <b>Ponto de ligação entre matérias.</b> {d.ligacao}
            </section>
          )}
          <section className="mt-5">
            <div className="eyebrow mb-2">O que a conferência vai cobrar</div>
            <ol className="list-decimal space-y-1 pl-5 text-[13.5px] text-ink-2">{d.pontos.map((p) => <li key={p.rotulo}>{p.rotulo}</li>)}</ol>
          </section>
          <button onClick={() => { setTexto(""); setFase("recitar"); }} className="mt-6 rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">
            Já decorei: esconder e recitar
          </button>
          <p className="mt-2 text-[12px] text-ink-3">Leia em voz alta 3 vezes, feche os olhos e repita. Volte aqui à noite e recite de novo, sem olhar.</p>
        </>
      )}

      {fase === "recitar" && (
        <section className="mt-6">
          <p className="text-[14px] text-ink-2">Fale o conceito e as aplicações de memória, como se estivesse diante da banca.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {!gravando
              ? <button onClick={gravar} disabled={!!status} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40"><Mic size={14} /> Falar</button>
              : <button onClick={() => { rec.current?.stop(); setGravando(false); }} className="flex items-center gap-1.5 rounded-md bg-q1 px-3.5 py-2 text-[13px] font-semibold text-white"><Square size={13} /> Terminei de falar</button>}
            {status && <span className="flex items-center gap-1.5 text-[12.5px] text-ink-3"><Loader2 size={13} className="animate-spin" /> {status}</span>}
            <button onClick={() => setFase("estudar")} className="ml-auto flex items-center gap-1 text-[12.5px] text-ink-3 hover:text-ink"><Eye size={13} /> Espiar de novo</button>
          </div>
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={7} placeholder="A transcrição da sua fala aparece aqui (ou digite)."
            className="mt-3 w-full rounded-md border border-line bg-surface p-3 text-[14.5px] leading-relaxed outline-none focus:border-brass" />
          <button onClick={conferirAgora} disabled={texto.trim().length < 20} className="mt-2 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40">Conferir</button>
        </section>
      )}

      {fase === "resultado" && (
        <section className="mt-6">
          <div className={`rounded-md border px-4 py-3 ${nota >= 70 ? "border-q4/50 bg-q4/10" : "border-q1/40 bg-q1/5"}`}>
            <span className="font-display text-[24px]">{nota}%</span>
            <span className="ml-2 text-[13.5px] text-ink-2">{nota >= 70 ? "Meta do dia cumprida." : "Ainda não: releia, espere uns minutos e recite de novo."}</span>
          </div>
          <ul className="mt-4 space-y-1.5 text-[14px]">
            {resultado.map(({ ponto, ok }) => (
              <li key={ponto.rotulo} className="flex items-start gap-2">
                {ok ? <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-q4" /> : <CircleDashed size={16} className="mt-0.5 shrink-0 text-q1" />}
                <span className={ok ? "" : "text-q1"}>{ponto.rotulo}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex gap-3">
            <button onClick={() => setFase("estudar")} className="rounded-md border border-line px-3.5 py-2 text-[13px]">Rever o conceito</button>
            <button onClick={() => { setTexto(""); setFase("recitar"); }} className="rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink">Recitar de novo</button>
          </div>
        </section>
      )}
    </div>
  );
}
