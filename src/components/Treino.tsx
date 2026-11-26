import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle2, CircleDashed, Gavel, Loader2, Mic, PenLine, Square, Timer, XCircle } from "lucide-react";
import { historicoTreino, salvarAudio, salvarRespostaTreino, treinoDoDia, type QuestaoTreino, type RespostaTreino } from "../db";
import { avaliar, contarMuletas, type Avaliacao, type Espelho, type Ponto } from "../correcao";
import { transcrever } from "../transcricao";
import { dataLocal } from "../sm2";
import { linhasFisicas } from "../folha";
import { lerPreferencia, salvarPreferencia } from "../db";

/*
 * Prova escrita e oral no padrão do edital do TJBA (FGV, 2026):
 * discursiva — 4 questões de 2,5 em 4 horas; avaliação de conteúdo e desenvolvimento, exposição e
 * Língua Portuguesa (desconto de até 10%). Oral — ponto sorteado 24 h antes, até 15 min por examinador,
 * nota de 0 a 10 por domínio do conhecimento, linguagem, raciocínio, argumentação e vernáculo.
 * A correção é feita no próprio computador, contra o espelho tirado da apostila.
 */

const json = <T,>(s: string | null, padrao: T): T => { try { return s ? (JSON.parse(s) as T) : padrao; } catch { return padrao; } };
const espelhoDe = (q: QuestaoTreino): Espelho => ({ modo: q.modo, pontos: json<Ponto[]>(q.pontos, []).filter((p) => typeof p === "object"), refs: json<string[]>(q.refs, []), espelho: q.espelho ?? "" });
const virgula = (n: number, casas = 2) => n.toFixed(casas).replace(".", ",");
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export default function Treino({ onErro }: { onErro: (e: string) => void }) {
  const hoje = dataLocal();
  const [dia, setDia] = useState<{ escrita: QuestaoTreino | null; oral: QuestaoTreino[] } | null>(null);
  const [amanha, setAmanha] = useState<QuestaoTreino[]>([]);
  const [historico, setHistorico] = useState<RespostaTreino[]>([]);

  const carregar = () => {
    treinoDoDia(hoje).then(setDia).catch((e) => onErro(String(e)));
    treinoDoDia(dataLocal(1)).then((d) => setAmanha(d.oral)).catch(() => setAmanha([]));
    historicoTreino().then(setHistorico).catch(() => setHistorico([]));
  };
  useEffect(carregar, []);

  const media = (modo: string) => {
    const n = historico.filter((h) => h.modo === modo && h.nota !== null);
    return n.length ? virgula(n.reduce((s, h) => s + (h.nota ?? 0), 0) / n.length, 1) : "–";
  };

  return (
    <div>
      <div className="eyebrow">Simulação diária · banca no padrão do edital (FGV/TJBA 2026)</div>
      <h1 className="mt-1 font-display text-[30px] font-normal tracking-tight">Treino de prova escrita e oral</h1>
      <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-ink-3">
        Uma questão discursiva e um ponto oral com três perguntas, das aulas que você já viu, girando as matérias.
        A banca do VerLex corrige comparando sua resposta com o espelho da apostila: pontos-chave (aceita sinônimos e
        outras palavras), fundamento legal, jurisprudência, estrutura, linguagem e tempo, e explica cada erro.
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-[12.5px]">
        <span className="rounded-sm border border-line bg-surface px-2 py-1">Média escrita <b>{media("escrita")}</b> / 2,5</span>
        <span className="rounded-sm border border-line bg-surface px-2 py-1">Média oral <b>{media("oral")}</b> / 10</span>
        <span className="rounded-sm border border-line bg-surface px-2 py-1">{historico.length} respostas</span>
      </div>

      {!dia ? null : !dia.escrita && !dia.oral.length ? (
        <p className="mt-10 text-[14px] text-ink-3">Nenhuma pergunta ainda. Coloque o arquivo <b>verlex-treino-v2.json</b> na pasta Downloads e abra o VerLex de novo.</p>
      ) : (
        <div className="mt-8 flex flex-col gap-12">
          {dia.escrita && <Escrita q={dia.escrita} hoje={hoje} onFeito={carregar} onErro={onErro} />}
          {dia.oral.length > 0 && <Oral perguntas={dia.oral} hoje={hoje} onFeito={carregar} onErro={onErro} />}
          {amanha.length > 0 && (
            <section className="rounded-md border border-line bg-surface p-4">
              <div className="eyebrow">Ponto sorteado para amanhã</div>
              <p className="mt-1 text-[14px]">{amanha[0].materia} · {amanha[0].aula_titulo}</p>
              <p className="mt-1 text-[12.5px] text-ink-3">Como na prova (sorteio 24 horas antes da arguição): revise esta aula hoje; amanhã, só a lei seca à mão.</p>
            </section>
          )}
          {historico.length > 0 && <Historico lista={historico} />}
        </div>
      )}
    </div>
  );
}

function useCronometro(ativo: boolean) {
  const [s, setS] = useState(0);
  useEffect(() => {
    if (!ativo) return;
    const t = setInterval(() => setS((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [ativo]);
  return s;
}

/* ---------------- Escrita ---------------- */

function Escrita({ q, hoje, onFeito, onErro }: { q: QuestaoTreino; hoje: string; onFeito: () => void; onErro: (e: string) => void }) {
  const [texto, setTexto] = useState("");
  const [av, setAv] = useState<Avaliacao | null>(null);
  const s = useCronometro(texto.length > 0 && !av);
  // Folha da prova: a FGV entrega um número fixo de linhas por questão; o edital do TJBA não fixa quantas,
  // então o padrão é 30 linhas de ~70 caracteres (letra manuscrita) e dá para ajustar.
  const [folha, setFolha] = useState({ linhas: 30, largura: 70 });
  useEffect(() => { lerPreferencia("treino.folha").then((v) => v && setFolha(JSON.parse(v))).catch(() => {}); }, []);
  const mudarFolha = (f: typeof folha) => { setFolha(f); salvarPreferencia("treino.folha", JSON.stringify(f)).catch(() => {}); };
  const usadas = linhasFisicas(texto, folha.largura).length;
  const linhas = texto ? usadas : 0;
  function escrever(novo: string) {
    // Trava como o papel: não passa da última linha
    if (linhasFisicas(novo, folha.largura).length <= folha.linhas || novo.length < texto.length) setTexto(novo);
  }

  async function entregar() {
    const a = avaliar(espelhoDe(q), texto, s);
    setAv(a);
    try {
      await salvarRespostaTreino({ questao_id: q.id, data: hoje, texto, audio: null, nota: a.nota, criterios: Object.fromEntries(a.criterios.map((c) => [c.rotulo, c.nota])), segundos: s });
      onFeito();
    } catch (e) { onErro(String(e)); }
  }

  return (
    <section>
      <div className="eyebrow mb-2 flex items-center gap-1.5"><PenLine size={12} className="text-brass" /> Questão discursiva do dia · {q.materia} · vale 2,5</div>
      <p className="font-display text-[19px] leading-relaxed">{q.enunciado}</p>
      <p className="mt-1.5 text-[12px] text-ink-3">Na prova: cerca de 1 hora por questão, só com legislação sem anotação. Use o Vade Mecum do VerLex.</p>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-[12px] text-ink-3">
        <span>Folha de resposta:</span>
        <label>linhas <select value={folha.linhas} onChange={(e) => mudarFolha({ ...folha, linhas: Number(e.target.value) })} className="rounded border border-line bg-surface px-1">{[15, 20, 25, 30, 40, 60].map((n) => <option key={n}>{n}</option>)}</select></label>
        <label>caracteres por linha <select value={folha.largura} onChange={(e) => mudarFolha({ ...folha, largura: Number(e.target.value) })} className="rounded border border-line bg-surface px-1">{[60, 65, 70, 75, 80].map((n) => <option key={n}>{n}</option>)}</select></label>
        <span>(o edital do TJBA não fixa; confira no caderno da prova e ajuste)</span>
      </div>
      <div className="mt-2 flex overflow-hidden rounded-md border border-line bg-surface">
        <div className="select-none border-r border-line bg-sunken/60 py-3 pr-2 text-right font-mono text-[11px] leading-[28px] text-ink-3" aria-hidden>
          {Array.from({ length: folha.linhas }, (_, i) => <div key={i} className="w-7">{i + 1}</div>)}
        </div>
        <textarea id="resposta-escrita" value={texto} onChange={(e) => escrever(e.target.value)} disabled={!!av} spellCheck
          wrap="hard" cols={folha.largura}
          className="resize-none overflow-hidden bg-transparent px-3 py-3 font-mono text-[14.5px] leading-[28px] outline-none"
          style={{ width: `calc(${folha.largura}ch + 1.5rem)`, height: folha.linhas * 28 + 24,
            backgroundImage: "repeating-linear-gradient(to bottom, transparent 0, transparent 27px, var(--line) 27px, var(--line) 28px)", backgroundPosition: "0 12px" }}
          placeholder="Introdução (conceito e enquadramento) → desenvolvimento (requisitos, fundamento legal, posição do STF e do STJ, divergência) → conclusão objetiva." />
      </div>
      <div className="mt-1.5 flex items-center gap-4 text-[12px] text-ink-3">
        <span className="num flex items-center gap-1"><Timer size={12} /> {mmss(s)}</span>
        <span className={`num ${linhas >= folha.linhas ? "font-semibold text-q1" : ""}`}>{linhas} de {folha.linhas} linhas{linhas >= folha.linhas ? " · folha cheia" : ""}</span>
        {!av && <button disabled={texto.trim().length < 40} onClick={entregar} className="ml-auto flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40"><Gavel size={14} /> Entregar à banca</button>}
      </div>
      {av && <Parecer av={av} q={q} />}
    </section>
  );
}

/* ---------------- Oral ---------------- */

interface Gravacao { blob: Blob; url: string; segundos: number; texto: string; av?: Avaliacao }

function Oral({ perguntas, hoje, onFeito, onErro }: { perguntas: QuestaoTreino[]; hoje: string; onFeito: () => void; onErro: (e: string) => void }) {
  const [atual, setAtual] = useState(0);
  const [gravando, setGravando] = useState(false);
  const [g, setG] = useState<Record<number, Gravacao>>({});
  const [status, setStatus] = useState("");
  const [registrado, setRegistrado] = useState(false);
  const rec = useRef<MediaRecorder | null>(null);
  const inicio = useRef(0);
  const descartar = useRef(false);
  const decorrido = useCronometro(gravando);
  const q = perguntas[atual];
  const feito = g[q.id];
  const avaliadas = perguntas.filter((p) => g[p.id]?.av);
  const notaFinal = avaliadas.length ? avaliadas.reduce((s, p) => s + (g[p.id].av?.nota ?? 0), 0) / avaliadas.length : 0;

  async function gravar() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const partes: Blob[] = [];
      r.ondataavailable = (e) => partes.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (descartar.current) { descartar.current = false; return; }
        const blob = new Blob(partes, { type: "audio/webm" });
        const segundos = Math.round((Date.now() - inicio.current) / 1000);
        setG((x) => ({ ...x, [q.id]: { blob, url: URL.createObjectURL(blob), segundos, texto: "" } }));
        try {
          const texto = await transcrever(blob, setStatus);
          setG((x) => ({ ...x, [q.id]: { ...x[q.id], texto } }));
          setStatus("");
        } catch (e) {
          setStatus("");
          onErro(`Transcrição indisponível agora (${e}). Na primeira vez é preciso internet para baixar o modelo; você pode digitar a transcrição.`);
        }
      };
      inicio.current = Date.now();
      r.start();
      rec.current = r;
      setGravando(true);
    } catch (e) {
      onErro(`Não foi possível usar o microfone: ${e}`);
    }
  }
  function parar() { rec.current?.stop(); setGravando(false); }
  function cancelar() { descartar.current = true; parar(); }

  function corrigir() {
    const a = avaliar(espelhoDe(q), feito.texto, feito.segundos);
    setG((x) => ({ ...x, [q.id]: { ...x[q.id], av: a } }));
  }

  async function registrar() {
    try {
      for (const p of perguntas) {
        const x = g[p.id];
        if (!x?.av) continue;
        const audio = await salvarAudio(new Uint8Array(await x.blob.arrayBuffer()));
        await salvarRespostaTreino({ questao_id: p.id, data: hoje, texto: x.texto, audio, nota: x.av.nota, criterios: Object.fromEntries(x.av.criterios.map((c) => [c.rotulo, c.nota])), segundos: x.segundos });
      }
      setRegistrado(true);
      onFeito();
    } catch (e) { onErro(String(e)); }
  }

  return (
    <section>
      <div className="eyebrow mb-2 flex items-center gap-1.5"><Mic size={12} className="text-brass" /> Arguição oral do dia · {q.materia} · 0 a 10</div>
      <p className="text-[13px] text-ink-3">Ponto: {q.aula_titulo}. Responda em voz alta, como diante do examinador: de 3 a 5 minutos por pergunta (o examinador tem até 15 minutos para todas).</p>
      <div className="mt-3 flex gap-1.5">
        {perguntas.map((p, i) => (
          <button key={p.id} onClick={() => !gravando && setAtual(i)}
            className={`num rounded-sm border px-2.5 py-1 text-[12px] ${i === atual ? "border-brass bg-brass/10 text-ink" : g[p.id]?.av ? "border-q4 text-q4" : "border-line text-ink-3"}`}>
            Pergunta {i + 1}{g[p.id]?.av ? ` · ${virgula(g[p.id].av!.nota, 1)}` : ""}
          </button>
        ))}
      </div>
      <p className="mt-3 font-display text-[19px] leading-relaxed">{q.enunciado}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {!gravando ? (
          <button onClick={gravar} disabled={!!status} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40"><Mic size={14} /> {feito ? "Gravar de novo" : "Começar a responder"}</button>
        ) : (
          <button onClick={parar} className="flex items-center gap-1.5 rounded-md bg-q1 px-3.5 py-2 text-[13px] font-semibold text-white">
            <Square size={13} /> Encerrar resposta · <span className="num">{mmss(decorrido)}</span>
            {decorrido >= 180 && decorrido <= 300 && <span className="ml-1 rounded-sm bg-white/20 px-1 text-[11px]">tempo ideal</span>}
            {decorrido > 300 && <span className="ml-1 rounded-sm bg-white/20 px-1 text-[11px]">passou de 5 min</span>}
          </button>
        )}
        {gravando && (
          <button onClick={cancelar} title="Para e descarta esta gravação; a pergunta continua sem resposta"
            className="flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-[12.5px] text-ink-3 hover:text-ink">
            <ArrowLeft size={13} /> Voltar sem gravar
          </button>
        )}
        {feito && <audio controls src={feito.url} className="h-9" />}
        {status && <span className="flex items-center gap-1.5 text-[12.5px] text-ink-3"><Loader2 size={13} className="animate-spin" /> {status}</span>}
      </div>
      {feito && !status && (
        <div className="mt-3">
          <div className="eyebrow mb-1">Transcrição da sua fala (confira e corrija palavras mal entendidas)</div>
          <textarea value={feito.texto} onChange={(e) => setG((x) => ({ ...x, [q.id]: { ...x[q.id], texto: e.target.value, av: undefined } }))} rows={5}
            className="w-full rounded-md border border-line bg-surface p-3 text-[14px] leading-relaxed outline-none focus:border-brass" />
          {!feito.av && <button onClick={corrigir} disabled={feito.texto.trim().length < 20} className="mt-2 flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40"><Gavel size={14} /> Submeter à banca</button>}
        </div>
      )}
      {feito?.av && <Parecer av={feito.av} q={q} />}
      {avaliadas.length === perguntas.length && (
        <div className="surgir mt-5 flex flex-wrap items-center gap-4 rounded-md border border-brass/50 bg-brass/10 p-4">
          <div className="font-display text-[22px]">Nota da arguição: {virgula(notaFinal, 1)} / 10</div>
          <span className="text-[13px] text-ink-2">{notaFinal >= 6 ? "Aprovaria (mínimo 6,0)." : "Abaixo do mínimo de 6,0: refaça este ponto amanhã."}</span>
          <button onClick={registrar} disabled={registrado} className="ml-auto rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40">{registrado ? "Registrada no histórico" : "Registrar arguição"}</button>
        </div>
      )}
    </section>
  );
}

/* ---------------- Parecer da banca ---------------- */

function Parecer({ av, q }: { av: Avaliacao; q: QuestaoTreino }) {
  const aprof = json<{ fonte: string; texto: string }[]>(q.aprofundamento, []);
  const pct = av.nota / av.maximo;
  return (
    <div className="surgir mt-5 overflow-hidden rounded-md border border-line bg-surface">
      <div className={`flex flex-wrap items-baseline gap-3 border-b border-line px-5 py-4 ${pct >= 0.7 ? "bg-q4/10" : pct >= 0.5 ? "bg-brass/10" : "bg-q1/10"}`}>
        <Gavel size={18} className="self-center text-brass" />
        <span className="font-display text-[26px]">{virgula(av.nota, av.maximo === 10 ? 1 : 2)} <span className="text-[16px] text-ink-3">/ {virgula(av.maximo, av.maximo === 10 ? 0 : 1)}</span></span>
        <span className="text-[13px] text-ink-2">Parecer da banca</span>
      </div>
      <div className="grid gap-6 p-5 lg:grid-cols-[1fr_1fr]">
        <div>
          <div className="eyebrow mb-2">Critérios do edital</div>
          <ul className="flex flex-col gap-2.5">
            {av.criterios.map((c) => (
              <li key={c.rotulo}>
                <div className="flex justify-between text-[13px]"><span>{c.rotulo}</span><span className="num font-semibold">{c.max ? `${virgula(c.nota)} / ${virgula(c.max, 1)}` : virgula(c.nota)}</span></div>
                {c.max > 0 && <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sunken"><div className="h-full bg-brass" style={{ width: `${(c.nota / c.max) * 100}%` }} /></div>}
                <p className="mt-0.5 text-[12px] text-ink-3">{c.comentario}</p>
              </li>
            ))}
          </ul>
          {av.dicas.length > 0 && (
            <>
              <div className="eyebrow mb-1.5 mt-5">O que melhorar</div>
              <ul className="list-disc pl-5 text-[13.5px] leading-relaxed text-ink-2">{av.dicas.map((d) => <li key={d} className="mb-1">{d}</li>)}</ul>
            </>
          )}
        </div>
        <div>
          <div className="eyebrow mb-2">Pontos-chave do espelho</div>
          <ul className="flex flex-col gap-2 text-[13px] leading-relaxed">
            {av.atingidos.map((p) => <li key={p.rotulo} className="flex gap-2"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-q4" /><span>{p.rotulo}</span></li>)}
            {av.parciais.map(({ ponto, faltou }) => <li key={ponto.rotulo} className="flex gap-2"><CircleDashed size={15} className="mt-0.5 shrink-0 text-brass" /><span>{ponto.rotulo} <span className="text-ink-3">(faltou desenvolver: {faltou.join(", ")})</span></span></li>)}
            {av.ausentes.map((p) => <li key={p.rotulo} className="flex gap-2"><XCircle size={15} className="mt-0.5 shrink-0 text-q1" /><span>{p.rotulo}</span></li>)}
          </ul>
          {(av.refsCitadas.length > 0 || av.refsFaltantes.length > 0) && (
            <p className="mt-3 text-[12.5px] text-ink-2">
              <b>Fundamentos:</b> {av.refsCitadas.length ? `citou ${av.refsCitadas.join(", ")}` : "não citou dispositivos"}{av.refsFaltantes.length ? `; faltou ${av.refsFaltantes.join(", ")}` : ""}.
            </p>
          )}
        </div>
      </div>
      <details className="border-t border-line px-5 py-3">
        <summary className="flex cursor-pointer items-center gap-1.5 text-[13px] font-medium"><BookOpen size={13} className="text-brass" /> Espelho completo (apostila) e aprofundamento</summary>
        <p className="mt-2 text-[13px] leading-relaxed text-ink-2">{q.espelho}</p>
        {aprof.map((a) => (
          <div key={a.fonte} className="mt-3 rounded-md bg-sunken/60 p-3">
            <div className="text-[12px] font-semibold">{a.fonte}</div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-2">{a.texto}</p>
          </div>
        ))}
        <p className="mt-2 text-[11.5px] text-ink-3">{q.aula_titulo}</p>
      </details>
    </div>
  );
}

function Historico({ lista }: { lista: RespostaTreino[] }) {
  // Evolução dos vícios de linguagem na oral: média por resposta nesta semana x na anterior
  const dias = (d: string) => Math.floor((Date.now() - new Date(d + "T12:00:00").getTime()) / 86_400_000);
  const orais = lista.filter((h) => h.modo === "oral" && h.texto);
  const mediaMuletas = (de: number, ate: number) => {
    const xs = orais.filter((h) => dias(h.data) >= de && dias(h.data) < ate).map((h) => contarMuletas(h.texto!).total);
    return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  };
  const esta = mediaMuletas(0, 7), anterior = mediaMuletas(7, 14);
  return (
    <section>
      <div className="eyebrow mb-2">Histórico</div>
      {esta !== null && (
        <p className="mb-2 rounded-md border border-line bg-surface px-3 py-2 text-[13px]">
          Vícios de linguagem na oral, nesta semana: <b>{virgula(esta, 1)}</b> por resposta
          {anterior !== null && (
            <span className={esta <= anterior ? "text-q4" : "text-q1"}>
              {" "}({esta <= anterior ? `${virgula(anterior - esta, 1)} a menos` : `${virgula(esta - anterior, 1)} a mais`} que na semana passada)
            </span>
          )}.
          <span className="ml-1 text-ink-3">A transcrição pode omitir parte das hesitações (“ééé”); conte também ouvindo o áudio.</span>
        </p>
      )}
      <ul className="overflow-hidden rounded-md border border-line bg-surface text-[13px]">
        {lista.map((h) => (
          <li key={h.id} className="flex items-center gap-3 px-4 py-2 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-line">
            <span className="num w-20 text-ink-3">{h.data.split("-").reverse().join("/")}</span>
            <span className="w-16 text-ink-3">{h.modo === "oral" ? "Oral" : "Escrita"}</span>
            <span className="min-w-0 flex-1 truncate">{h.materia} · {h.enunciado}</span>
            {h.modo === "oral" && h.texto && <span className="num text-[12px] text-ink-3">{contarMuletas(h.texto).total} vícios</span>}
            <span className="num font-medium">{h.nota !== null ? `${virgula(h.nota, 1)} / ${h.modo === "oral" ? "10" : "2,5"}` : "–"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
