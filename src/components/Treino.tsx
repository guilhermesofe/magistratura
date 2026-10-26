import { useEffect, useRef, useState } from "react";
import { Mic, PenLine, Square, Timer } from "lucide-react";
import { historicoTreino, salvarAudio, salvarRespostaTreino, treinoDoDia, type QuestaoTreino, type RespostaTreino } from "../db";
import { dataLocal } from "../sm2";

/*
 * Critérios tirados do edital do TJBA (FGV, 2026):
 * escrita (item 12.1.2): conteúdo e desenvolvimento, capacidade de exposição e Língua Portuguesa (desconto de até 10%);
 * oral (item 14.5): domínio do conhecimento, adequação da linguagem, articulação do raciocínio,
 * capacidade de argumentação e uso correto do vernáculo.
 */
const CRITERIOS_ESCRITA = [
  { id: "conteudo", rotulo: "Conteúdo e desenvolvimento pertinentes ao tema", max: 2.0 },
  { id: "exposicao", rotulo: "Capacidade de exposição (organização, clareza, fundamentação)", max: 0.5 },
];
const CRITERIOS_ORAL = [
  { id: "dominio", rotulo: "Domínio do conhecimento jurídico" },
  { id: "linguagem", rotulo: "Adequação da linguagem" },
  { id: "raciocinio", rotulo: "Articulação do raciocínio" },
  { id: "argumentacao", rotulo: "Capacidade de argumentação" },
  { id: "vernaculo", rotulo: "Uso correto do vernáculo" },
];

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
    return n.length ? (n.reduce((s, h) => s + (h.nota ?? 0), 0) / n.length).toFixed(1) : "–";
  };

  return (
    <div>
      <div className="eyebrow">Simulação diária · critérios do edital (FGV/TJBA 2026)</div>
      <h1 className="mt-1 font-display text-[30px] font-normal tracking-tight">Treino de prova escrita e oral</h1>
      <p className="mt-1 max-w-2xl text-[13.5px] text-ink-3">
        Todo dia: 1 questão discursiva (na prova são 4 em 4 horas, 2,5 pontos cada) e 1 ponto oral com 3 perguntas
        (na prova, até 15 minutos por examinador, nota de 0 a 10). As perguntas saem só das aulas que você já viu, girando as matérias.
      </p>
      <p className="mt-2 text-[12.5px] text-ink-3">
        Médias: escrita {media("escrita")} / 2,5 · oral {media("oral")} / 10 · {historico.length} respostas registradas
      </p>

      {!dia ? null : !dia.escrita && !dia.oral.length ? (
        <p className="mt-10 text-[14px] text-ink-3">Nenhuma pergunta ainda. Coloque o arquivo <b>verlex-treino.json</b> na pasta Downloads e abra o VerLex de novo.</p>
      ) : (
        <div className="mt-8 flex flex-col gap-10">
          {dia.escrita && <Escrita q={dia.escrita} hoje={hoje} onFeito={carregar} onErro={onErro} />}
          {dia.oral.length > 0 && <Oral perguntas={dia.oral} hoje={hoje} onFeito={carregar} onErro={onErro} />}
          {amanha.length > 0 && (
            <section className="rounded-md border border-line bg-surface p-4">
              <div className="eyebrow">Ponto sorteado para amanhã</div>
              <p className="mt-1 text-[14px]">{amanha[0].materia} · {amanha[0].aula_titulo}</p>
              <p className="mt-1 text-[12.5px] text-ink-3">Como na prova (sorteio 24 horas antes da arguição): revise esta aula hoje, só com a lei seca à mão amanhã.</p>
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
const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function Escrita({ q, hoje, onFeito, onErro }: { q: QuestaoTreino; hoje: string; onFeito: () => void; onErro: (e: string) => void }) {
  const [texto, setTexto] = useState("");
  const [entregue, setEntregue] = useState(false);
  const [notas, setNotas] = useState<Record<string, number>>({ conteudo: 0, exposicao: 0, portugues: 0 });
  const [salvo, setSalvo] = useState(false);
  const s = useCronometro(texto.length > 0 && !entregue);
  const linhas = Math.ceil(texto.length / 75);
  const nota = Math.max(0, notas.conteudo + notas.exposicao - notas.portugues);

  async function salvar() {
    try {
      await salvarRespostaTreino({ questao_id: q.id, data: hoje, texto, audio: null, nota, criterios: notas, segundos: s });
      setSalvo(true);
      onFeito();
    } catch (e) { onErro(String(e)); }
  }

  return (
    <section>
      <div className="eyebrow mb-2 flex items-center gap-1.5"><PenLine size={12} className="text-brass" /> Questão discursiva do dia · {q.materia}</div>
      <p className="font-display text-[18px] leading-relaxed">{q.enunciado}</p>
      <p className="mt-1 text-[12px] text-ink-3">Tempo sugerido: 45 min, até 30 linhas. Pode consultar só a lei seca (Vade Mecum), como na prova.</p>
      <textarea id="resposta-escrita" value={texto} onChange={(e) => setTexto(e.target.value)} disabled={entregue} rows={14}
        className="mt-3 w-full rounded-md border border-line bg-surface p-3 font-display text-[16px] leading-relaxed outline-none focus:border-brass"
        placeholder="Escreva aqui como na folha de respostas: introdução, desenvolvimento com fundamento legal e jurisprudência, conclusão." />
      <div className="mt-1.5 flex items-center gap-4 text-[12px] text-ink-3">
        <span className="num flex items-center gap-1"><Timer size={12} /> {mmss(s)}</span>
        <span className="num">≈ {linhas} linhas</span>
        {!entregue && <button disabled={!texto.trim()} onClick={() => setEntregue(true)} className="ml-auto rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink disabled:opacity-40">Entregar e corrigir</button>}
      </div>
      {entregue && (
        <div className="surgir mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-md bg-sunken/60 p-4">
            <div className="eyebrow mb-1.5">Espelho · trecho da sua apostila</div>
            {q.pontos && <p className="mb-2 text-[13px] font-medium">Pontos esperados: {JSON.parse(q.pontos).join("; ")}.</p>}
            <p className="text-[13px] leading-relaxed text-ink-2">{q.espelho ?? "Sem trecho localizado: confira na apostila da aula."}</p>
            <p className="mt-2 text-[11.5px] text-ink-3">{q.aula_titulo}</p>
          </div>
          <div className="rounded-md border border-line bg-surface p-4">
            <div className="eyebrow mb-2">Sua correção (questão vale 2,5)</div>
            {CRITERIOS_ESCRITA.map((c) => (
              <Faixa key={c.id} rotulo={`${c.rotulo} (0 a ${c.max.toFixed(1).replace(".", ",")})`} max={c.max} passo={0.1} valor={notas[c.id]} onChange={(v) => setNotas({ ...notas, [c.id]: v })} />
            ))}
            <Faixa rotulo="Desconto de Língua Portuguesa (até 0,25 = 10%)" max={0.25} passo={0.05} valor={notas.portugues} onChange={(v) => setNotas({ ...notas, portugues: v })} />
            <p className="mt-2 text-[14px] font-semibold">Nota: {nota.toFixed(2).replace(".", ",")} / 2,5</p>
            <button onClick={salvar} disabled={salvo} className="mt-2 rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink disabled:opacity-40">{salvo ? "Registrado" : "Registrar nota"}</button>
          </div>
        </div>
      )}
    </section>
  );
}

function Oral({ perguntas, hoje, onFeito, onErro }: { perguntas: QuestaoTreino[]; hoje: string; onFeito: () => void; onErro: (e: string) => void }) {
  const [atual, setAtual] = useState(0);
  const [gravando, setGravando] = useState(false);
  const [audios, setAudios] = useState<Record<number, { url: string; bytes: Uint8Array; segundos: number }>>({});
  const [transcricao, setTranscricao] = useState<Record<number, string>>({});
  const [notas, setNotas] = useState<Record<string, number>>(Object.fromEntries(CRITERIOS_ORAL.map((c) => [c.id, 0])));
  const [salvo, setSalvo] = useState(false);
  const rec = useRef<MediaRecorder | null>(null);
  const inicio = useRef(0);
  const total = useCronometro(gravando);
  const q = perguntas[atual];
  const nota = Object.values(notas).reduce((a, b) => a + b, 0);

  async function gravar() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const partes: Blob[] = [];
      r.ondataavailable = (e) => partes.push(e.data);
      r.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(partes, { type: "audio/webm" });
        const bytes = new Uint8Array(await blob.arrayBuffer());
        setAudios((a) => ({ ...a, [q.id]: { url: URL.createObjectURL(blob), bytes, segundos: Math.round((Date.now() - inicio.current) / 1000) } }));
      };
      inicio.current = Date.now();
      r.start();
      rec.current = r;
      setGravando(true);
    } catch (e) {
      onErro(`Não foi possível usar o microfone: ${e}`);
    }
  }
  function parar() {
    rec.current?.stop();
    setGravando(false);
  }

  async function salvar() {
    try {
      for (const p of perguntas) {
        const a = audios[p.id];
        const nome = a ? await salvarAudio(a.bytes) : null;
        await salvarRespostaTreino({ questao_id: p.id, data: hoje, texto: transcricao[p.id] || null, audio: nome, nota, criterios: notas, segundos: a?.segundos ?? 0 });
      }
      setSalvo(true);
      onFeito();
    } catch (e) { onErro(String(e)); }
  }

  const respondidas = perguntas.filter((p) => audios[p.id]).length;
  return (
    <section>
      <div className="eyebrow mb-2 flex items-center gap-1.5"><Mic size={12} className="text-brass" /> Arguição oral do dia · {q.materia}</div>
      <p className="text-[13px] text-ink-3">Ponto: {q.aula_titulo}. Responda em voz alta, de 3 a 5 minutos por pergunta, como diante da banca.</p>
      <div className="mt-3 flex gap-1.5">
        {perguntas.map((p, i) => (
          <button key={p.id} onClick={() => !gravando && setAtual(i)} className={`num rounded-sm border px-2 py-1 text-[12px] ${i === atual ? "border-brass text-ink" : audios[p.id] ? "border-q4 text-q4" : "border-line text-ink-3"}`}>Pergunta {i + 1}</button>
        ))}
      </div>
      <p className="mt-3 font-display text-[18px] leading-relaxed">{q.enunciado}</p>
      <div className="mt-3 flex items-center gap-3">
        {!gravando ? (
          <button onClick={gravar} className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink"><Mic size={14} /> {audios[q.id] ? "Gravar de novo" : "Gravar resposta"}</button>
        ) : (
          <button onClick={parar} className="flex items-center gap-1.5 rounded-md bg-q1 px-3 py-2 text-[13px] font-semibold text-white"><Square size={13} /> Parar · {mmss(total)}</button>
        )}
        {audios[q.id] && <audio controls src={audios[q.id].url} className="h-9" />}
      </div>
      {audios[q.id] && (
        <textarea value={transcricao[q.id] ?? ""} onChange={(e) => setTranscricao({ ...transcricao, [q.id]: e.target.value })} rows={3}
          className="mt-2 w-full rounded-md border border-line bg-surface p-2 text-[13px] outline-none focus:border-brass"
          placeholder="Opcional: transcrição (no Windows, clique aqui e aperte Windows + H para ditar). Ajuda a comparar com o espelho." />
      )}
      {respondidas === perguntas.length && (
        <div className="surgir mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-md bg-sunken/60 p-4">
            <div className="eyebrow mb-1.5">Espelho · trechos da sua apostila</div>
            {perguntas.map((p, i) => (
              <div key={p.id} className="mb-3">
                <p className="text-[12.5px] font-medium">Pergunta {i + 1}</p>
                <p className="text-[12.5px] leading-relaxed text-ink-2">{p.espelho ?? "Sem trecho localizado: confira na apostila."}</p>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-line bg-surface p-4">
            <div className="eyebrow mb-2">Ouça as gravações e dê sua nota (0 a 10)</div>
            {CRITERIOS_ORAL.map((c) => (
              <Faixa key={c.id} rotulo={`${c.rotulo} (0 a 2)`} max={2} passo={0.5} valor={notas[c.id]} onChange={(v) => setNotas({ ...notas, [c.id]: v })} />
            ))}
            <p className="mt-2 text-[14px] font-semibold">Nota: {nota.toFixed(1).replace(".", ",")} / 10 {nota >= 6 ? "· aprovaria (mínimo 6)" : "· abaixo do mínimo de 6"}</p>
            <button onClick={salvar} disabled={salvo} className="mt-2 rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink disabled:opacity-40">{salvo ? "Registrado" : "Registrar arguição"}</button>
          </div>
        </div>
      )}
    </section>
  );
}

function Faixa({ rotulo, max, passo, valor, onChange }: { rotulo: string; max: number; passo: number; valor: number; onChange: (v: number) => void }) {
  return (
    <label className="mb-2.5 block text-[12.5px] text-ink-2">
      <span className="flex justify-between"><span>{rotulo}</span><span className="num font-medium">{valor.toFixed(2).replace(".", ",")}</span></span>
      <input type="range" min={0} max={max} step={passo} value={valor} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--brass)]" />
    </label>
  );
}

function Historico({ lista }: { lista: RespostaTreino[] }) {
  return (
    <section>
      <div className="eyebrow mb-2">Últimas respostas</div>
      <ul className="overflow-hidden rounded-md border border-line bg-surface text-[13px]">
        {lista.map((h) => (
          <li key={h.id} className="flex items-center gap-3 px-4 py-2 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-line">
            <span className="num w-20 text-ink-3">{h.data.split("-").reverse().join("/")}</span>
            <span className="w-16 text-ink-3">{h.modo === "oral" ? "Oral" : "Escrita"}</span>
            <span className="min-w-0 flex-1 truncate">{h.materia} · {h.enunciado}</span>
            <span className="num font-medium">{h.nota !== null ? h.nota.toFixed(1).replace(".", ",") : "–"}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
