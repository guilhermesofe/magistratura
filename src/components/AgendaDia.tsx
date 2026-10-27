import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, CalendarClock, Coffee, ListChecks, RotateCcw, Settings2 } from "lucide-react";
import type { ItemFila } from "../db";
import { filaDoDia, filaRevisaoGeral, lerPreferencia, remarcarRevisoes, salvarPreferencia } from "../db";
import { AGENDA_PADRAO, PESO_ENAM, diasParaEnam, emFocoEnam, diasRevisaoGeral, diluir, montarAgenda, ordenarIneditas, ordenarRevisaoGeral, previsao, priorizarRevisoes, type Bloco, type ConfigAgenda, type Periodo } from "../agenda";

const CHAVE = "agenda.config";
const ICONE = { aula: BookOpen, questoes: ListChecks, revisao: RotateCcw, pausa: Coffee, livre: Coffee } as const;
const COR = { aula: "border-brass", questoes: "border-q4", revisao: "border-ink-3", pausa: "border-line", livre: "border-line" } as const;

/** Programação do dia: horários, aula nova, questões e revisões, com previsão de término. */
export default function AgendaDia({ fila: filaHoje, onIniciar, onMeta, onAtualizar }: { fila: ItemFila[]; onIniciar: (i: ItemFila) => void; onMeta?: (ids: number[]) => void; onAtualizar?: () => void }) {
  const [amanha, setAmanha] = useState(false);
  const [filaAmanha, setFilaAmanha] = useState<ItemFila[]>([]);
  const dataAmanha = useMemo(() => { const d = new Date(); d.setDate(d.getDate() + 1); return d; }, []);
  useEffect(() => {
    if (!amanha) return;
    const iso = `${dataAmanha.getFullYear()}-${String(dataAmanha.getMonth() + 1).padStart(2, "0")}-${String(dataAmanha.getDate()).padStart(2, "0")}`;
    filaDoDia(iso).then(setFilaAmanha).catch(() => setFilaAmanha([]));
  }, [amanha, dataAmanha, filaHoje]);
  const fila = amanha ? filaAmanha : filaHoje;
  const [cfg, setCfg] = useState<ConfigAgenda>(AGENDA_PADRAO);
  const [editando, setEditando] = useState(false);
  const [geral, setGeral] = useState<ItemFila[]>([]);
  useEffect(() => { filaRevisaoGeral().then(setGeral).catch(() => setGeral([])); }, [fila]);

  useEffect(() => {
    lerPreferencia(CHAVE).then((v) => { if (v) try { setCfg({ ...AGENDA_PADRAO, ...JSON.parse(v) }); } catch { /* mantém o padrão */ } });
  }, []);

  const foco = emFocoEnam(cfg, new Date());
  const ineditas = useMemo(() => ordenarIneditas(fila.filter((i) => i.status === "inedita") as (ItemFila & { status: "inedita" })[], foco), [fila, foco]);
  // Revisão geral intercalando matérias afins; no foco ENAM, primeiro as matérias que caem no ENAM
  const geralOrdenada = useMemo(() => foco
    ? [...ordenarRevisaoGeral(geral.filter((g) => PESO_ENAM[g.materia])), ...ordenarRevisaoGeral(geral.filter((g) => !PESO_ENAM[g.materia]))]
    : ordenarRevisaoGeral(geral), [geral, foco]);
  const faltam = diasParaEnam(cfg);
  // Revisões em ordem de prioridade: se não couberem todas, ficam no dia as que mais importam
  const revisoes = priorizarRevisoes(fila.filter((i) => i.status === "revisao"), foco);
  const agoraData = new Date();
  const hoje = amanha ? dataAmanha : agoraData;
  // Amanhã, a revisão geral continua de onde a de hoje parar
  const geralDoDia = useMemo(() => {
    if (!amanha) return geralOrdenada;
    const hojeMontado = montarAgenda(cfg, agoraData, ordenarIneditas(filaHoje.filter((i) => i.status === "inedita") as (ItemFila & { status: "inedita" })[], foco), filaHoje.filter((i) => i.status === "revisao"), geralOrdenada);
    const feitosHoje = new Set(hojeMontado.blocos.map((b) => b.itemId));
    return geralOrdenada.filter((g) => !feitosHoje.has(g.id));
  }, [amanha, geralOrdenada, filaHoje, cfg, foco]);
  const ineditasDoDia = useMemo(() => {
    if (!amanha) return ineditas;
    const hojeMontado = montarAgenda(cfg, agoraData, ineditas, [], []);
    return ineditas.filter((i) => !hojeMontado.aulasHoje.some((a) => a.id === i.id));
  }, [amanha, ineditas, cfg]);
  const { blocos, sobraRevisoes, fase } = montarAgenda(cfg, hoje, ineditasDoDia, revisoes, geralDoDia);
  const metaIds = blocos.filter((b) => b.itemId).map((b) => b.itemId!).join(",");
  const avisar = useRef(onMeta);
  avisar.current = onMeta;
  useEffect(() => { if (!amanha) avisar.current?.(metaIds ? metaIds.split(",").map(Number) : []); }, [metaIds, amanha]);
  const restanteGeral = cfg.revisarAntes ? geral.length : 0;
  const rg = diasRevisaoGeral(cfg, restanteGeral, agoraData);
  const { porSemana, termino } = previsao(cfg, ineditas.length, agoraData);
  const agoraMin = amanha ? -1 : agoraData.getHours() * 60 + agoraData.getMinutes();
  const porId = new Map([...geral, ...fila].map((i) => [i.id, i]));

  async function salvar(novo: ConfigAgenda) {
    setCfg(novo);
    await salvarPreferencia(CHAVE, JSON.stringify(novo));
  }

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display text-[22px] font-normal tracking-tight">Programação {amanha ? "de amanhã" : "de hoje"}</h2>
          <span className="text-[12.5px] text-ink-3">{hoje.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</span>
          <span className="ml-1 flex overflow-hidden rounded-md border border-line text-[12px]">
            <button onClick={() => setAmanha(false)} className={`px-2.5 py-0.5 ${!amanha ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>Hoje</button>
            <button onClick={() => setAmanha(true)} className={`px-2.5 py-0.5 ${amanha ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>Amanhã</button>
          </span>
        </div>
        <button onClick={() => setEditando((e) => !e)} className="flex items-center gap-1.5 text-[12.5px] text-ink-3 hover:text-ink">
          <Settings2 size={13} /> Ajustar horários
        </button>
      </div>
      {foco && faltam !== null && faltam >= 0 && (
        <p className="mb-3 flex flex-wrap items-baseline gap-x-2 rounded-md border border-brass/50 bg-brass/10 px-3 py-2 text-[13px] text-ink">
          <b className="font-display text-[18px] text-brass">{faltam === 0 ? "ENAM é hoje" : `Faltam ${faltam} dias para o ENAM`}</b>
          <span className="text-ink-2">Até {cfg.enamAte!.split("-").reverse().join("/")}, prioridade ao ENAM: bateria de questões FGV toda noite, simulado aos sábados, revisões e aulas das 8 matérias do ENAM primeiro. Treino escrito e oral só aos domingos.</span>
        </p>
      )}
      {fase === "revisao" && (
        <p className="mb-3 rounded-md border-l-2 border-brass bg-sunken/60 px-3 py-2 text-[13px] text-ink-2">
          <b>Revisão geral em andamento.</b> De manhã, aula nova; à noite, depois das questões, entram as {restanteGeral} aulas já vistas que ainda não passaram por revisão no app
          {rg.termino ? <> (cerca de {rg.dias} dias, até {rg.termino.toLocaleDateString("pt-BR")})</> : null}, intercalando matérias afins (Penal com Processo Penal, Constitucional com Administrativo…). Cada revisão usa um método diferente e sempre termina com questões.
        </p>
      )}
      {editando && <EditorHorarios cfg={cfg} onSalvar={(c) => { salvar(c); setEditando(false); }} />}

      <ol className="overflow-hidden rounded-md border border-line bg-surface">
        {blocos.map((b, i) => <LinhaBloco key={i} b={b} agora={agoraMin} item={!amanha && b.itemId ? porId.get(b.itemId) : undefined} onIniciar={onIniciar} />)}
        {!blocos.length && <li className="px-4 py-6 text-center text-[13px] text-ink-3">Sem períodos de estudo configurados para hoje.</li>}
      </ol>

      <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-3">
        <span className="flex items-center gap-1"><CalendarClock size={12} /> {porSemana} aulas novas por semana</span>
        {termino && <span>{ineditas.length} aulas novas pendentes · terminam por volta de {termino.toLocaleDateString("pt-BR")}</span>}
        {sobraRevisoes > 0 && !amanha && (
          <span className="flex flex-wrap items-center gap-2 text-q1">
            {sobraRevisoes} revisões não couberam hoje.
            <button onClick={async () => {
              const noDia = new Set(blocos.map((b) => b.itemId));
              const fora = revisoes.filter((r) => !noDia.has(r.id)).map((r) => r.id);
              await remarcarRevisoes(diluir(fora, 5));
              onAtualizar?.();
            }} title="Ficam hoje as do ENAM e as que você mais erra; as demais são espalhadas pelos próximos 5 dias"
              className="rounded-md border border-q1/50 px-2 py-0.5 font-semibold hover:bg-q1/10">Diluir atraso nos próximos 5 dias</button>
          </span>
        )}
      </p>
    </section>
  );
}

const paraMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

function LinhaBloco({ b, agora, item, onIniciar }: { b: Bloco; agora: number; item?: ItemFila; onIniciar: (i: ItemFila) => void }) {
  const Icone = ICONE[b.tipo];
  const passado = agora >= 0 && paraMin(b.fim) <= agora;
  const atual = paraMin(b.inicio) <= agora && agora < paraMin(b.fim);
  return (
    <li className={`flex items-center gap-4 border-l-2 px-4 py-3 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-t-line ${COR[b.tipo]} ${passado ? "opacity-45" : ""} ${atual ? "bg-brass/10" : ""}`}>
      <span className="num w-[92px] shrink-0 text-[12.5px] text-ink-3">{b.inicio}–{b.fim}{atual && <span className="mt-0.5 block text-[10.5px] font-semibold uppercase tracking-wide text-brass">agora</span>}</span>
      <Icone size={15} strokeWidth={1.75} className="shrink-0 text-ink-3" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-medium">{b.titulo}</span>
        {b.detalhe && <span className="block truncate text-[12px] text-ink-3">{b.detalhe}</span>}
      </span>
      {item && (
        <button onClick={() => onIniciar(item)} className="shrink-0 rounded-md border border-line px-2.5 py-1 text-[12px] font-medium text-ink-2 hover:border-brass hover:text-ink">
          Começar
        </button>
      )}
    </li>
  );
}

function EditorHorarios({ cfg, onSalvar }: { cfg: ConfigAgenda; onSalvar: (c: ConfigAgenda) => void }) {
  const [c, setC] = useState<ConfigAgenda>(cfg);
  const campo = "num rounded border border-line bg-paper px-1.5 py-1 text-[12.5px] outline-none focus:border-brass";
  const lista = (chave: "util" | "fimDeSemana", rotulo: string) => (
    <div>
      <div className="eyebrow mb-1.5">{rotulo}</div>
      {c[chave].map((p, i) => (
        <div key={i} className="mb-1.5 flex flex-wrap items-center gap-1.5 text-[12.5px]">
          <input type="time" aria-label="Início" className={campo} value={p.inicio} onChange={(e) => mudar(chave, i, { ...p, inicio: e.target.value })} />
          <span className="text-ink-3">até</span>
          <input type="time" aria-label="Fim" className={campo} value={p.fim} onChange={(e) => mudar(chave, i, { ...p, fim: e.target.value })} />
          <label className="flex items-center gap-1 text-ink-2">
            <input type="checkbox" checked={p.aulaNova} onChange={(e) => mudar(chave, i, { ...p, aulaNova: e.target.checked })} /> aula nova
          </label>
          <button onClick={() => setC({ ...c, [chave]: c[chave].filter((_, j) => j !== i) })} className="text-ink-3 hover:text-q1">remover</button>
        </div>
      ))}
      <button onClick={() => setC({ ...c, [chave]: [...c[chave], { inicio: "19:00", fim: "21:00", aulaNova: false }] })} className="text-[12px] text-brass hover:underline">+ período</button>
    </div>
  );
  function mudar(chave: "util" | "fimDeSemana", i: number, p: Periodo) {
    setC({ ...c, [chave]: c[chave].map((x, j) => (j === i ? p : x)) });
  }
  return (
    <div className="surgir mb-3 grid gap-4 rounded-md border border-line bg-surface p-4 sm:grid-cols-2">
      {lista("util", "Segunda a sexta")}
      {lista("fimDeSemana", "Sábado e domingo")}
      <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-ink-2 sm:col-span-2">
        <label>Duração da aula (min) <input type="number" className={`${campo} w-16`} value={c.minutosAula} onChange={(e) => setC({ ...c, minutosAula: Number(e.target.value) || 205 })} /></label>
        <label>Cada revisão (min) <input type="number" className={`${campo} w-14`} value={c.minutosRevisao} onChange={(e) => setC({ ...c, minutosRevisao: Number(e.target.value) || 20 })} /></label>
        <label>Revisão geral (min) <input type="number" className={`${campo} w-14`} value={c.minutosRevisaoGeral} onChange={(e) => setC({ ...c, minutosRevisaoGeral: Number(e.target.value) || 45 })} /></label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={c.revisarAntes} onChange={(e) => setC({ ...c, revisarAntes: e.target.checked })} /> revisar tudo antes das aulas novas</label>
        <label>Foco ENAM até <input type="date" className={campo} value={c.enamAte ?? ""} onChange={(e) => setC({ ...c, enamAte: e.target.value || null })} /></label>
        <label>Bateria ENAM (min) <input type="number" className={`${campo} w-14`} value={c.minutosEnam} onChange={(e) => setC({ ...c, minutosEnam: Number(e.target.value) || 60 })} /></label>
        <label>Treino escrito e oral (min) <input type="number" className={`${campo} w-14`} value={c.minutosTreino} onChange={(e) => setC({ ...c, minutosTreino: Number(e.target.value) || 0 })} /></label>
        <label>Questões do dia (min) <input type="number" className={`${campo} w-14`} value={c.minutosQuestoes} onChange={(e) => setC({ ...c, minutosQuestoes: Number(e.target.value) || 30 })} /></label>
        <button onClick={() => onSalvar(c)} className="ml-auto rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink">Salvar</button>
      </div>
    </div>
  );
}
