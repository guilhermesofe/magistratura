import { perguntar } from "../perguntar";
import { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronRight, Inbox, Trash2 } from "lucide-react";
import { dataLocal } from "../sm2";
import { horaDoTurno, tresDeHoje, type Turno } from "../casa";
import { adiarCasa, casaDoDia, marcarCasa, type CasaDoDia } from "../casaDb";
import { sincronizar } from "../syncDb";
import { diasAte, duracao, interpretar, minutos, passosPara, somarDias, deIso, cabeNoDia, type Sugestao } from "../vida";
import {
  compromissosDe, concluirTarefa, excluirCompromisso, excluirTarefa, lerHoraParar, listarEntrada,
  marcarCompromisso, passarTarefasParaAmanha, salvarCompromisso, salvarConta,
  salvarTarefa, tarefasAbertas, encerrarDia, tarefasFeitasHoje, triarEntrada,
  type Compromisso, type Entrada, type Tarefa,
} from "../vidaDb";

const TIPO = { tarefa: "Tarefa", compromisso: "Compromisso", conta: "Conta" } as const;
const dataCurta = (d: string, hoje: string) => {
  const n = diasAte(d, hoje);
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n < 0) return `atrasada ${-n} ${n === -1 ? "dia" : "dias"}`;
  return deIso(d).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
};

/** Gaveta Vida (tela inicial): Rotina (casa) e Sessões do Arthur; tarefas, outros compromissos e recados do celular só aparecem quando existem. */
export default function DiaADia({ onErro }: { onErro: (e: string) => void }) {
  const hoje = dataLocal();
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [feitas, setFeitas] = useState<Tarefa[]>([]);
  const [comps, setComps] = useState<Compromisso[]>([]);
  const [caixa, setCaixa] = useState<Entrada[]>([]);
  const [parar, setParar] = useState("22:30");

  const carregar = () => Promise.all([
    tarefasAbertas(), tarefasFeitasHoje(), compromissosDe(hoje, somarDias(hoje, 30)), listarEntrada(),
    lerHoraParar(),
  ]).then(([t, f, c, cx, p]) => {
    setTarefas(t); setFeitas(f); setComps(c); setCaixa(cx); setParar(p);
  }).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, []);
  const fazer = (p: Promise<unknown>) => p.then(carregar).catch((e) => onErro(String(e)));

  const deHoje = tarefas.filter((t) => t.data && t.data <= hoje);
  const semData = tarefas.filter((t) => !t.data);
  const depois = tarefas.filter((t) => t.data && t.data > hoje).slice(0, 5);
  const sessoes = comps.filter((c) => c.titulo.startsWith("Sessões do Arthur") && c.data <= somarDias(hoje, 6)), outros = comps.filter((c) => !c.titulo.startsWith("Sessões do Arthur"));
  const ate = (c: Compromisso) => { const m = (minutos(c.hora!) + c.duracao_min) % 1440; return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
  const agora = new Date();
  const cabe = cabeNoDia(deHoje.reduce((s, t) => s + (t.minutos || 0), 0), agora.getHours() * 60 + agora.getMinutes(), minutos(parar));

  return (
    <div className="mb-3 grid gap-3">
      {deHoje.length > 0 && <p className="text-[13px] text-ink-3">{deHoje.length} {deHoje.length === 1 ? "tarefa" : "tarefas"} ({duracao(cabe.planejados)}) · livre até {parar}: {duracao(cabe.livres)}{!cabe.cabe && <span className="font-semibold text-brass"> — não cabe tudo; escolha o que passa para amanhã</span>}</p>}
      <div className="grid gap-3">
        <CasaHoje hoje={hoje} onErro={onErro} />

        {sessoes.length > 0 && <Bloco titulo="Sessões do Arthur" extra="silêncio, não entrar no quarto">
          {sessoes.map((c) => <div key={c.id} className="flex gap-3 py-1.5 text-[14px]"><span className="w-28 text-ink-3 first-letter:uppercase">{dataCurta(c.data, hoje)}</span>{c.hora && <span className="tabular-nums">{c.hora}{c.duracao_min ? ` às ${ate(c)}` : ""}</span>}</div>)}
        </Bloco>}
        {/* só aparece se você tiver marcado outro compromisso (ex.: pelo celular) */}
        {outros.length > 0 && <Bloco titulo="Outros compromissos">
          {outros.map((c) => (
            <Linha key={c.id} feito={!!c.feito} onMarcar={() => fazer(marcarCompromisso(c.id, !c.feito))} onExcluir={async () => (await perguntar(`Excluir "${c.titulo}"?`, "Excluir")) && fazer(excluirCompromisso(c.id))}>
              <span className="mr-2 tabular-nums text-ink-3">{dataCurta(c.data, hoje)} {c.hora ?? ""}</span>{c.titulo}{c.local && <span className="text-ink-3"> · {c.local}</span>}
            </Linha>
          ))}
        </Bloco>}

        {deHoje.length + feitas.length > 0 && <Bloco titulo="Fazer hoje" extra={feitas.length ? `${feitas.length} feita${feitas.length > 1 ? "s" : ""}` : undefined}>
          {deHoje.map((t) => <ItemTarefa key={t.id} t={t} hoje={hoje} fazer={fazer} />)}
          {feitas.map((t) => <Linha key={t.id} feito onMarcar={() => fazer(concluirTarefa(t.id, false))}>{t.titulo}</Linha>)}
          {deHoje.length > 0 && (
            <button onClick={() => fazer(passarTarefasParaAmanha().then(() => encerrarDia()))} className="mt-2 text-[12.5px] text-ink-3 underline hover:text-ink">Encerrar o dia: passar o que sobrou para amanhã</button>
          )}
        </Bloco>}

        {(semData.length > 0 || depois.length > 0) && (
          <Bloco titulo="Depois" extra="sem data e próximos dias">
            {depois.map((t) => <ItemTarefa key={t.id} t={t} hoje={hoje} fazer={fazer} />)}
            {semData.map((t) => <ItemTarefa key={t.id} t={t} hoje={hoje} fazer={fazer} />)}
          </Bloco>
        )}

        {caixa.length > 0 && (
          <Bloco titulo="Caixa de entrada" extra={`${caixa.length} para organizar`}>
            {caixa.map((e) => (
              <div key={e.id} className="flex items-center gap-2 border-b border-line py-2 text-[14px] last:border-0">
                <Inbox size={14} className="shrink-0 text-ink-3" />
                <div className="min-w-0 flex-1">{e.texto}</div>
                <button onClick={() => fazer(salvarSugestao(interpretar(e.texto, hoje)).then(() => triarEntrada(e.id)))} className="rounded-md border border-line px-2.5 py-1 text-[12px] hover:border-brass">
                  Virar {TIPO[interpretar(e.texto, hoje).tipo].toLowerCase()}
                </button>
                <button onClick={() => fazer(triarEntrada(e.id))} title="Descartar" className="text-ink-3 hover:text-ink"><Trash2 size={14} /></button>
              </div>
            ))}
          </Bloco>
        )}
      </div>
    </div>
  );
}

async function salvarSugestao(s: Sugestao) {
  if (s.tipo === "conta") return salvarConta({ nome: s.titulo, valor_centavos: s.valor, vencimento: s.data ?? dataLocal(), repete: s.repete, observacao: null });
  if (s.tipo === "compromisso") return salvarCompromisso({ titulo: s.titulo, data: s.data ?? dataLocal(), hora: s.hora, duracao_min: 60, local: null, sair_antes_min: 0 });
  return salvarTarefa({ titulo: s.titulo, data: s.data ?? dataLocal(), minutos: 15, passos: passosPara("tarefa", s.titulo).map((t) => ({ t, ok: false })) });
}

function ItemTarefa({ t, hoje, fazer }: { t: Tarefa; hoje: string; fazer: (p: Promise<unknown>) => void }) {
  const [aberto, setAberto] = useState(false);
  const togglePasso = (i: number) => fazer(salvarTarefa({ ...t, passos: t.passos.map((p, j) => (j === i ? { ...p, ok: !p.ok } : p)) }));
  return (
    <div className="border-b border-line last:border-0">
      <Linha feito={false} onMarcar={() => fazer(concluirTarefa(t.id))} onExcluir={() => fazer(excluirTarefa(t.id))}>
        <button onClick={() => setAberto(!aberto)} className="mr-1 inline-flex align-middle text-ink-3">{aberto ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button>
        {t.titulo}
        <span className="ml-2 text-[12px] text-ink-3">{t.data && t.data !== hoje ? dataCurta(t.data, hoje) : ""}{t.minutos ? ` · ${duracao(t.minutos)}` : ""}</span>
      </Linha>
      {aberto && (
        <div className="mb-2 ml-9 grid gap-1">
          <div className="text-[11.5px] uppercase tracking-wide text-ink-3">Para começar</div>
          {t.passos.map((p, i) => (
            <label key={i} className="flex cursor-pointer items-center gap-2 text-[13px]">
              <input type="checkbox" checked={p.ok} onChange={() => togglePasso(i)} /> <span className={p.ok ? "text-ink-3 line-through" : ""}>{p.t}</span>
            </label>
          ))}
          {t.data !== somarDias(hoje, 1) && <button onClick={() => fazer(salvarTarefa({ ...t, data: somarDias(hoje, 1) }))} className="justify-self-start text-[12px] text-ink-3 underline">Deixar para amanhã</button>}
        </div>
      )}
    </div>
  );
}

function Bloco({ titulo, extra, children }: { titulo: string; extra?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-surface p-4">
      <div className="mb-2 flex items-baseline gap-2"><h3 className="font-display text-[18px]">{titulo}</h3>{extra && <span className="text-[12px] text-ink-3">{extra}</span>}</div>
      {children}
    </section>
  );
}

function Linha({ feito, onMarcar, onExcluir, children }: { feito: boolean; onMarcar: () => void; onExcluir?: () => void; children: React.ReactNode }) {
  return (
    <div className="group flex items-center gap-3 py-2 text-[14px]">
      <button onClick={onMarcar} className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${feito ? "border-brass bg-brass text-paper" : "border-line hover:border-brass"}`}>{feito && <Check size={12} />}</button>
      <div className={`min-w-0 flex-1 ${feito ? "text-ink-3 line-through" : ""}`}>{children}</div>
      {onExcluir && <button onClick={onExcluir} title="Remover" className="text-ink-3 opacity-0 hover:text-ink group-hover:opacity-100"><Trash2 size={13} /></button>}
    </div>
  );
}

/** Casa hoje: 3 tarefas por dia (o resto em "Ver todas"); o que não for feito passa para o dia seguinte. Marca e sincroniza com o celular na hora. */
export function CasaHoje({ hoje, onErro }: { hoje: string; onErro: (e: string) => void }) {
  const [lista, setLista] = useState<CasaDoDia[]>([]);
  const [todas, setTodas] = useState(false);
  const carregar = () => casaDoDia(hoje).then(setLista).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); const t = setInterval(carregar, 30_000); return () => clearInterval(t); }, [hoje]);
  const fazer = (p: Promise<unknown>) => p.then(carregar).then(() => sincronizar().catch(() => {})).catch((e) => onErro(String(e)));
  const turnos: Turno[] = ["manha", "almoco", "noite"];
  const tres = tresDeHoje(lista);
  const mostra = todas ? lista : tres;
  const feitas = tres.filter((t) => t.feito).length;
  return (
    <Bloco titulo="Rotina" extra={`${feitas}/${tres.length}`}>
      {turnos.map((tu) => {
        const itens = mostra.filter((t) => t.turno === tu);
        if (!itens.length) return null;
        const h = horaDoTurno(tu, hoje);
        return (
          <div key={tu} className="mb-2">
            <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-3">{h.rotulo} · {h.hora.replace(":", "h")}</div>
            {itens.map((t) => (
              <div key={t.id} className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <Linha feito={t.feito} onMarcar={() => fazer(marcarCasa(t.id, hoje))}>
                    {t.titulo}{t.desde < hoje && !t.feito && <span className="ml-2 text-[11.5px] font-semibold text-brass">desde {t.desde.slice(8, 10)}/{t.desde.slice(5, 7)}</span>}
                  </Linha>
                </div>
                {!t.feito && <button onClick={() => fazer(adiarCasa(t.id, hoje))} className="shrink-0 rounded border border-line px-2 py-0.5 text-[11.5px] text-ink-3 hover:text-ink">Não fiz</button>}
              </div>
            ))}
          </div>
        );
      })}
      {tres.length > 0 && feitas === tres.length && <p className="py-1 text-[13.5px] font-semibold text-brass">Casa pronta por hoje.</p>}
      {lista.length > tres.length && (
        <button onClick={() => setTodas(!todas)} className="mt-1 text-[12.5px] text-ink-3 underline hover:text-ink">{todas ? "Mostrar só as de hoje" : `Ver todas (${lista.length})`}</button>
      )}
    </Bloco>
  );
}
