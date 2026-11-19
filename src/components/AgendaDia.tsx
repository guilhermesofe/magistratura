import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, BookOpen, CalendarClock, Check, Coffee, ListChecks, RotateCcw, Settings2 } from "lucide-react";
import type { ItemFila } from "../db";
import { concluirInedita, cumprimento, filaDoDia, filaRevisaoGeral, lerPreferencia, pularParaOProximoCiclo, registrarRevisao, salvarPreferencia } from "../db";
import { BOTOES, dataLocal } from "../sm2";
import { metodoDaRevisao } from "../metodos";
import { AGENDA_PADRAO, PESO_ENAM, diasParaEnam, emFocoEnam, diasRevisaoGeral, temaQuenteEnam, montarAgenda, ordenarIneditas, ordenarRevisaoGeral, previsao, priorizarRevisoes, type Bloco, type ConfigAgenda, type Periodo } from "../agenda";

const CHAVE = "agenda.config";
/** Versão da configuração: na 2, revisões de 50 min (30 de apostila + 20 de método) com 10 min entre elas. */
const VERSAO = 2;

/** Para onde levam os botões dos blocos de questões. */
export type PedidoQuestoes = { tipo: "bateria"; n: number } | { tipo: "aulas"; itemIds: number[] };
const ICONE = { aula: BookOpen, questoes: ListChecks, revisao: RotateCcw, pausa: Coffee, livre: Coffee } as const;
const COR = { aula: "border-brass", questoes: "border-q4", revisao: "border-ink-3", pausa: "border-line", livre: "border-line" } as const;

/** Programação do dia: horários, aula nova, questões e revisões, com previsão de término. */
export default function AgendaDia({ fila: filaHoje, onIniciar, onMeta, onAtualizar, onQuestoes, onAviso }: {
  fila: ItemFila[]; onIniciar: (i: ItemFila) => void; onMeta?: (ids: number[]) => void; onAtualizar?: () => void;
  onQuestoes?: (p: PedidoQuestoes) => void; onAviso?: (msg: string) => void;
}) {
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
  const [geralCarregada, setGeralCarregada] = useState(false);
  useEffect(() => { filaRevisaoGeral().then((g) => { setGeral(g); setGeralCarregada(true); }).catch(() => setGeral([])); }, [fila]);

  useEffect(() => {
    lerPreferencia(CHAVE).then((v) => {
      if (!v) return;
      try {
        const salvo = JSON.parse(v);
        if ((salvo.versao ?? 1) < VERSAO) {
          Object.assign(salvo, { minutosRevisao: 50, minutosRevisaoGeral: 30, pausaEntreRevisoes: 10, versao: VERSAO });
          salvarPreferencia(CHAVE, JSON.stringify(salvo)).catch(() => {});
        }
        setCfg({ ...AGENDA_PADRAO, ...salvo });
      } catch { /* mantém o padrão */ }
    }).then(async () => {
      // Passado o ENAM, entra sozinho o cronograma combinado para depois da prova
      const depois = await lerPreferencia("agenda.config.depois");
      const hojeIso = dataLocal();
      if (depois && hojeIso > "2026-11-29") {
        await salvarPreferencia(CHAVE, depois);
        await salvarPreferencia("agenda.config.depois", null);
        setCfg({ ...AGENDA_PADRAO, ...JSON.parse(depois) });
      }
    }).catch(() => {});
  }, []);
  // Escada de carga: a cada 14 dias, sobe um degrau se cumpriu ≥ 80%; senão, repete o degrau
  useEffect(() => {
    const c = cfg;
    if (!c.escada || c.degrau == null || !c.degrauDesde) return;
    const desde = new Date(c.degrauDesde + "T12:00:00");
    const dias = Math.floor((Date.now() - desde.getTime()) / 86_400_000);
    if (dias < 14) return;
    const hojeIso = dataLocal();
    cumprimento(c.degrauDesde, hojeIso).then((taxa) => {
      const pct = taxa == null ? 0 : Math.round(taxa * 100);
      const sobe = taxa != null && taxa >= 0.8 && c.degrau! < c.escada!.length - 1;
      const proximo = sobe ? c.degrau! + 1 : c.degrau!;
      const d = c.escada![proximo];
      // Mantém a marcação de aula nova da manhã como estava
      const aulaManha = c.util[0]?.aulaNova ?? true;
      const novo: ConfigAgenda = { ...c, util: d.util.map((p, i) => (i === 0 ? { ...p, aulaNova: aulaManha } : p)), fimDeSemana: d.fimDeSemana,
        degrau: proximo, degrauDesde: hojeIso,
        avisoEscada: sobe ? `Subiu um degrau: você cumpriu ${pct}% nas últimas duas semanas. Novos horários a partir de hoje.`
          : c.degrau! >= c.escada!.length - 1 ? `Você está no teto da escada (${pct}% cumpridos). Mantenha o ritmo.`
          : `Seguimos no mesmo ritmo por mais duas semanas, para firmar o hábito.` };
      setCfg(novo);
      salvarPreferencia(CHAVE, JSON.stringify(novo)).catch(() => {});
    }).catch(() => {});
  }, [cfg]);

  // Zerada a revisão geral, a manhã dos dias úteis volta a ter aula nova (combinado no cronograma)
  useEffect(() => {
    const c = cfg as ConfigAgenda & { aulaAoZerar?: boolean };
    if (!c.aulaAoZerar || !geralCarregada || geral.length > 0) return;
    const novo = { ...c, aulaAoZerar: false, util: c.util.map((p, i) => (i === 0 ? { ...p, aulaNova: true } : p)) };
    setCfg(novo);
    salvarPreferencia(CHAVE, JSON.stringify(novo)).catch(() => {});
  }, [cfg, geral, geralCarregada]);
  // Blocos sem aula ligada (questões, treino, bateria) marcados como feitos hoje
  const chaveFeitos = `agenda.feitos.${dataLocal()}`;
  const [feitos, setFeitos] = useState<string[]>([]);
  useEffect(() => { lerPreferencia(chaveFeitos).then((v) => setFeitos(v ? JSON.parse(v) : [])).catch(() => {}); }, [chaveFeitos]);
  async function alternarFeito(chave: string) {
    const novo = feitos.includes(chave) ? feitos.filter((f) => f !== chave) : [...feitos, chave];
    setFeitos(novo);
    await salvarPreferencia(chaveFeitos, JSON.stringify(novo));
  }
  // Blocos de aula nova assistidos (total por aula); os de hoje também ficam em `feitos`
  const [blocosVistos, setBlocosVistos] = useState<Record<number, number>>({});
  useEffect(() => { lerPreferencia("aula.blocos").then((v) => v && setBlocosVistos(JSON.parse(v))).catch(() => {}); }, []);
  async function marcarBloco(item: ItemFila, k: number) {
    const chave = `bloco|${item.id}|${k}`;
    const desfazer = feitos.includes(chave);
    const total = Math.max(0, (blocosVistos[item.id] ?? 0) + (desfazer ? -1 : 1));
    const mapa = { ...blocosVistos, [item.id]: total };
    setBlocosVistos(mapa);
    await salvarPreferencia("aula.blocos", JSON.stringify(mapa));
    await alternarFeito(chave);
    if (!desfazer && total >= (cfg.blocosPorAula ?? 5)) await concluirItem(item);
    else if (!desfazer) onAviso?.(`Bloco ${k} de ${cfg.blocosPorAula ?? 5} assistido.`);
  }
  async function concluirItem(item: ItemFila, qualidade?: number) {
    try {
      if (item.status === "inedita") {
        await concluirInedita(item.id);
        onAviso?.(`Aula concluída · Data Zero registrada. 1ª revisão amanhã.`);
      } else {
        const r = await registrarRevisao(item, qualidade ?? 4);
        onAviso?.(`Revisão feita · próxima em ${r.intervalo} ${r.intervalo === 1 ? "dia" : "dias"}.`);
      }
      onAtualizar?.();
    } catch (e) {
      onAviso?.(`Não foi possível marcar como feita: ${e}`);
    }
  }

  const foco = emFocoEnam(cfg, new Date());
  // A programação de hoje parte dos blocos vistos até ontem (os de hoje aparecem riscados no lugar deles)
  const ineditas = useMemo(() => ordenarIneditas(fila.filter((i) => i.status === "inedita") as (ItemFila & { status: "inedita" })[], foco)
    .map((i) => ({ ...i, blocosVistos: Math.max(0, (blocosVistos[i.id] ?? 0) - (amanha ? 0 : feitos.filter((f) => f.startsWith(`bloco|${i.id}|`)).length)) })),
  [fila, foco, blocosVistos, feitos, amanha]);
  // Revisão geral intercalando matérias afins; no foco ENAM, primeiro as matérias que caem no ENAM
  const geralOrdenada = useMemo(() => foco
    ? [...ordenarRevisaoGeral(geral.filter((g) => PESO_ENAM[g.materia] && temaQuenteEnam(g))), ...ordenarRevisaoGeral(geral.filter((g) => PESO_ENAM[g.materia] && !temaQuenteEnam(g))), ...ordenarRevisaoGeral(geral.filter((g) => !PESO_ENAM[g.materia]))]
    : ordenarRevisaoGeral(geral), [geral, foco]);
  const faltam = diasParaEnam(cfg);
  // Revisões em ordem de prioridade: se não couberem todas, ficam no dia as que mais importam
  const revisoes = priorizarRevisoes(fila.filter((i) => i.status === "revisao"), foco);
  const agoraData = new Date();
  const hoje = amanha ? dataAmanha : agoraData;
  // Amanhã: o que não foi concluído hoje continua na frente (a prévia não supõe que hoje será cumprido)
  const geralDoDia = geralOrdenada;
  const ineditasDoDia = ineditas;
  const { blocos, fase } = montarAgenda(cfg, hoje, ineditasDoDia, revisoes, geralDoDia);
  const metaIds = blocos.filter((b) => b.itemId).map((b) => b.itemId!).join(",");
  // O que não cabe hoje segue o próprio ciclo, sem se somar aos próximos dias (nada acumula)
  const foraHoje = amanha ? "" : revisoes.filter((r) => !blocos.some((b) => b.itemId === r.id)).map((r) => r.id).join(",");
  useEffect(() => {
    if (!foraHoje) return;
    const chave = `agenda.diluido.${dataLocal()}`;
    lerPreferencia(chave).then(async (v) => {
      if (v) return;
      await pularParaOProximoCiclo(foraHoje.split(",").map(Number));
      await salvarPreferencia(chave, "1");
      onAtualizar?.();
    }).catch(() => {});
  }, [foraHoje]);
  // Anota quantos itens estavam programados hoje (base do cumprimento da escada); guarda o maior do dia
  useEffect(() => {
    if (amanha || !metaIds) return;
    const n = metaIds.split(",").length, chave = `agenda.meta.${dataLocal()}`;
    lerPreferencia(chave).then((v) => { if (n > Number(v ?? 0)) salvarPreferencia(chave, String(n)); }).catch(() => {});
  }, [metaIds, amanha]);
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
    await salvarPreferencia(CHAVE, JSON.stringify({ ...novo, versao: VERSAO }));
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
      {amanha && <p className="mb-3 text-[12.5px] text-ink-3">Prévia considerando que o que está pendente hoje <b>não</b> seja concluído. Ao concluir algo hoje, a programação de amanhã se ajusta e puxa o próximo item.</p>}
      {cfg.avisoEscada && !amanha && (
        <p className="mb-3 flex items-start gap-2 rounded-md border border-brass/50 bg-brass/10 px-3 py-2 text-[13px]">
          <span className="flex-1"><b>Escada de carga.</b> {cfg.avisoEscada}</span>
          <button onClick={() => salvar({ ...cfg, avisoEscada: undefined })} className="text-ink-3 hover:text-ink" aria-label="Fechar aviso">✕</button>
        </p>
      )}
      {editando && <EditorHorarios cfg={cfg} onSalvar={(c) => { salvar(c); setEditando(false); }} />}

      <ol className="overflow-hidden rounded-md border border-line bg-surface">
        {blocos.map((b, i) => {
          const chave = b.bloco ? `bloco|${b.itemId}|${b.bloco}` : `${b.tipo}|${b.titulo}`;
          const item = !amanha && b.itemId ? porId.get(b.itemId) : undefined;
          const irQuestoes = amanha || b.tipo !== "questoes" || !onQuestoes ? undefined
            : /Bateria|Simulado/.test(b.titulo) ? () => onQuestoes({ tipo: "bateria", n: /Simulado/.test(b.titulo) ? 40 : Number(b.titulo.match(/(\d+) quest/)?.[1] ?? 16) })
            : /aulas de hoje/.test(b.titulo) ? () => onQuestoes({ tipo: "aulas", itemIds: blocos.filter((x) => x.tipo === "aula" && x.itemId).map((x) => x.itemId!) })
            : undefined;
          return <LinhaBloco key={i} b={b} agora={agoraMin} item={item} onIniciar={onIniciar} onIrQuestoes={irQuestoes}
            feito={feitos.includes(chave)} onFeito={amanha || b.tipo === "pausa" || b.tipo === "livre" ? undefined : item && b.bloco ? () => marcarBloco(item, b.bloco!) : item ? (q) => concluirItem(item, q) : () => alternarFeito(chave)} />;
        })}
        {!blocos.length && <li className="px-4 py-6 text-center text-[13px] text-ink-3">{cfg.folgas?.includes(`${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`) ? "Dia de descanso. Nada de estudo hoje: o que vencer passa para amanhã." : "Sem períodos de estudo configurados para hoje."}</li>}
      </ol>

      <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-3">
        <span className="flex items-center gap-1"><CalendarClock size={12} /> {porSemana} aulas novas por semana</span>
        {termino && <span>{ineditas.length} aulas novas pendentes · terminam por volta de {termino.toLocaleDateString("pt-BR")}</span>}
      </p>
    </section>
  );
}

const paraMin = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

function LinhaBloco({ b, agora, item, onIniciar, onIrQuestoes, feito, onFeito }: {
  b: Bloco; agora: number; item?: ItemFila; onIniciar: (i: ItemFila) => void;
  onIrQuestoes?: () => void; feito: boolean; onFeito?: (qualidade?: number) => void;
}) {
  const Icone = ICONE[b.tipo];
  const [avaliando, setAvaliando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  // O pedido de confirmação some sozinho se não for usado
  useEffect(() => { if (!confirmando) return; const t = setTimeout(() => setConfirmando(false), 6000); return () => clearTimeout(t); }, [confirmando]);
  const passado = agora >= 0 && paraMin(b.fim) <= agora;
  const atual = paraMin(b.inicio) <= agora && agora < paraMin(b.fim);
  const metodo = b.tipo === "revisao" && item ? metodoDaRevisao(item.n_revisoes ?? 0, item.id) : null;
  const botao = "shrink-0 rounded-md border border-line px-2.5 py-1 text-[12px] font-medium text-ink-2 hover:border-brass hover:text-ink";
  return (
    <li className={`flex items-center gap-4 border-l-2 px-4 py-3 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-t-line ${COR[b.tipo]} ${passado || feito ? "opacity-45" : ""} ${atual ? "bg-brass/10" : ""}`}>
      <span className="num w-[92px] shrink-0 text-[12.5px] text-ink-3">{b.inicio}–{b.fim}{atual && <span className="mt-0.5 block text-[10.5px] font-semibold uppercase tracking-wide text-brass">agora</span>}</span>
      <Icone size={15} strokeWidth={1.75} className="shrink-0 text-ink-3" />
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[14px] font-medium ${feito ? "line-through" : ""}`}>{b.titulo}</span>
        {b.detalhe && <span className="block truncate text-[12px] text-ink-3">{b.detalhe}</span>}
        {metodo && <span className="block truncate text-[12px] text-brass">Método do dia: {metodo.nome}</span>}
      </span>
      {onIrQuestoes && !feito && (
        <button onClick={onIrQuestoes} className={`${botao} flex items-center gap-1`}>Ir <ArrowRight size={12} /></button>
      )}
      {item && !avaliando && <button onClick={() => onIniciar(item)} className={botao}>Começar</button>}
      {onFeito && (item?.status === "revisao" ? (
        avaliando ? (
          <span className="flex shrink-0 items-center gap-1">
            {BOTOES.map((x) => (
              <button key={x.tecla} onClick={() => { setAvaliando(false); onFeito(x.qualidade); }} className={botao}>{x.rotulo}</button>
            ))}
            <button onClick={() => setAvaliando(false)} className="px-1 text-[12px] text-ink-3 hover:text-ink">×</button>
          </span>
        ) : (
          <button onClick={() => setAvaliando(true)} title="Marcar a revisão como feita e dizer como foi" className={`${botao} flex items-center gap-1`}><Check size={12} /> Feita</button>
        )
      ) : (
        confirmando ? (
          <span className="flex shrink-0 items-center gap-1">
            <button onClick={() => { setConfirmando(false); onFeito(); }} className={`${botao} border-q4 text-q4`}>Confirmar</button>
            <button onClick={() => setConfirmando(false)} className="px-1 text-[12px] text-ink-3 hover:text-ink">Cancelar</button>
          </span>
        ) : (
        <button onClick={() => (item && !b.bloco && !feito ? setConfirmando(true) : onFeito())} title={feito ? "Desmarcar" : "Marcar como feito"}
          className={`${botao} flex items-center gap-1 ${feito ? "border-q4 text-q4" : ""}`}><Check size={12} /> {feito ? (b.bloco ? "Assistido" : "Feito") : b.bloco ? "Assistido" : item ? "Concluir" : "Feito"}</button>
        )
      ))}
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
        <label>Cada revisão (min) <input type="number" className={`${campo} w-14`} value={c.minutosRevisao} onChange={(e) => setC({ ...c, minutosRevisao: Number(e.target.value) || 50 })} /></label>
        <label>Intervalo entre revisões (min) <input type="number" className={`${campo} w-14`} value={c.pausaEntreRevisoes} onChange={(e) => setC({ ...c, pausaEntreRevisoes: Number(e.target.value) || 0 })} /></label>
        <label>Revisão geral (min) <input type="number" className={`${campo} w-14`} value={c.minutosRevisaoGeral} onChange={(e) => setC({ ...c, minutosRevisaoGeral: Number(e.target.value) || 50 })} /></label>
        <label className="flex items-center gap-1"><input type="checkbox" checked={c.revisarAntes} onChange={(e) => setC({ ...c, revisarAntes: e.target.checked })} /> revisar tudo antes das aulas novas</label>
        <label>Foco ENAM até <input type="date" className={campo} value={c.enamAte ?? ""} onChange={(e) => setC({ ...c, enamAte: e.target.value || null })} /></label>
        <label>Bateria ENAM (min) <input type="number" className={`${campo} w-14`} value={c.minutosEnam} onChange={(e) => setC({ ...c, minutosEnam: Number(e.target.value) || 60 })} /></label>
        <label>Treino escrito e oral (min) <input type="number" className={`${campo} w-14`} value={c.minutosTreino} onChange={(e) => setC({ ...c, minutosTreino: Number(e.target.value) || 0 })} /></label>
        <label className="flex items-center gap-1.5" title="1 aula, 1 revisão e os treinos (questões, oral, dissertação ou sentença): até 5h30 nos dias úteis e mais no fim de semana">
          <input type="checkbox" checked={!!c.diaFixo} onChange={(e) => setC({ ...c, diaFixo: e.target.checked })} /> Dia fixo (1 aula + 1 revisão + treinos, até 5h30; sentença cível no sábado e penal no domingo)
        </label>
        <label>Questões do dia (min) <input type="number" className={`${campo} w-14`} value={c.minutosQuestoes} onChange={(e) => setC({ ...c, minutosQuestoes: Number(e.target.value) || 30 })} /></label>
        <button onClick={() => onSalvar(c)} className="ml-auto rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink">Salvar</button>
      </div>
    </div>
  );
}
