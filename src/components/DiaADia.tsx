import { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronRight, Flame, Inbox, Plus, Trash2 } from "lucide-react";
import { dataLocal } from "../sm2";
import { horaDoTurno, tresDeHoje, type Turno } from "../casa";
import { adiarCasa, casaDoDia, marcarCasa, type CasaDoDia } from "../casaDb";
import { sincronizar } from "../syncDb";
import { diasAte, duracao, inicioDaSemana, interpretar, minutos, passosPara, reais, sequencia, somarDias, deIso, cabeNoDia, type Sugestao } from "../vida";
import {
  anotarEntrada, compromissosDe, concluirTarefa, contasAbertas, estadosDosDias, excluirTarefa, lerHoraParar, lerMetaFoco, listarEntrada,
  marcarCompromisso, marcarRotina, pagarConta, passarTarefasParaAmanha, rotinaDoDia, salvarCompromisso, salvarConta, salvarItemRotina,
  salvarTarefa, tarefasAbertas, encerrarDia, tarefasFeitasHoje, triarEntrada, removerItemRotina,
  type Compromisso, type Conta, type Entrada, type ItemRotina, type Tarefa,
} from "../vidaDb";

const TIPO = { tarefa: "Tarefa", compromisso: "Compromisso", conta: "Conta" } as const;
const dataCurta = (d: string, hoje: string) => {
  const n = diasAte(d, hoje);
  if (n === 0) return "hoje";
  if (n === 1) return "amanhã";
  if (n < 0) return `atrasada ${-n} ${n === -1 ? "dia" : "dias"}`;
  return deIso(d).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
};
const saudacao = () => { const h = new Date().getHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite"; };

/** Dia a dia: rotina, o que fazer hoje, compromissos, contas e a caixa de entrada. Uma coisa de cada vez. */
export default function DiaADia({ onErro }: { onErro: (e: string) => void }) {
  const hoje = dataLocal();
  const [rotina, setRotina] = useState<ItemRotina[]>([]);
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);
  const [feitas, setFeitas] = useState<Tarefa[]>([]);
  const [comps, setComps] = useState<Compromisso[]>([]);
  const [contas, setContas] = useState<Conta[]>([]);
  const [caixa, setCaixa] = useState<Entrada[]>([]);
  const [seq, setSeq] = useState(0);
  const [parar, setParar] = useState("22:30");

  const carregar = () => Promise.all([
    rotinaDoDia(), tarefasAbertas(), tarefasFeitasHoje(), compromissosDe(hoje, somarDias(hoje, 1)), contasAbertas(), listarEntrada(),
    lerMetaFoco().then((m) => estadosDosDias(somarDias(inicioDaSemana(hoje), -60), m)), lerHoraParar(),
  ]).then(([r, t, f, c, ct, cx, est, p]) => {
    setRotina(r); setTarefas(t); setFeitas(f); setComps(c); setContas(ct); setCaixa(cx); setSeq(sequencia(est, hoje).dias); setParar(p);
  }).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, []);
  const fazer = (p: Promise<unknown>) => p.then(carregar).catch((e) => onErro(String(e)));

  const deHoje = tarefas.filter((t) => t.data && t.data <= hoje);
  const semData = tarefas.filter((t) => !t.data);
  const depois = tarefas.filter((t) => t.data && t.data > hoje).slice(0, 5);
  const contasPerto = contas.filter((c) => diasAte(c.vencimento, hoje) <= 10);
  const agora = new Date();
  const cabe = cabeNoDia(deHoje.reduce((s, t) => s + (t.minutos || 0), 0), agora.getHours() * 60 + agora.getMinutes(), minutos(parar));
  const rotinaFeita = rotina.filter((r) => r.feito).length;

  return (
    <div className="grid gap-6">
      <header>
        <div className="eyebrow">{deIso(hoje).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</div>
        <h2 className="mt-1 font-display text-[26px]">{saudacao()}.</h2>
        <p className="mt-1 text-[13px] text-ink-3">
          {deHoje.length ? <>Hoje: {deHoje.length} {deHoje.length === 1 ? "tarefa" : "tarefas"} ({duracao(cabe.planejados)}) · livre até {parar}: {duracao(cabe.livres)}{!cabe.cabe && <span className="font-semibold text-brass"> — não cabe tudo; escolha o que vai para amanhã</span>}</> : "Nada marcado para hoje. Anote abaixo o que precisa fazer."}
          {seq > 0 && <span className="ml-2 inline-flex items-center gap-1 text-brass"><Flame size={13} /> {seq} {seq === 1 ? "dia" : "dias"} seguidos</span>}
        </p>
      </header>

      <Anotar hoje={hoje} onSalvo={carregar} onErro={onErro} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Bloco titulo="Rotina" extra={`${rotinaFeita}/${rotina.length}`}>
          {rotina.map((r) => (
            <Linha key={r.id} feito={r.feito} onMarcar={() => fazer(marcarRotina(r.id, !r.feito))} onExcluir={() => fazer(removerItemRotina(r.id))}>
              {r.hora && <span className="mr-2 tabular-nums text-ink-3">{r.hora}</span>}{r.titulo}
            </Linha>
          ))}
          <NovoItem placeholder="Novo hábito (ex.: 08:30 Remédio)" onAdd={(t) => {
            const m = t.match(/^(\d{1,2}[:h]\d{2})\s+(.*)$/);
            return fazer(salvarItemRotina({ titulo: m ? m[2] : t, hora: m ? m[1].replace("h", ":").padStart(5, "0") : null, ordem: rotina.length + 1 }));
          }} />
        </Bloco>

        <CasaHoje hoje={hoje} onErro={onErro} />

        <Bloco titulo="Compromissos" extra="hoje e amanhã">
          {comps.length === 0 && <Vazio>Nenhum compromisso.</Vazio>}
          {comps.map((c) => (
            <Linha key={c.id} feito={!!c.feito} onMarcar={() => fazer(marcarCompromisso(c.id, !c.feito))}>
              <span className="mr-2 tabular-nums text-ink-3">{c.data === hoje ? "" : "amanhã "}{c.hora ?? ""}</span>{c.titulo}
              {c.local && <span className="text-ink-3"> · {c.local}</span>}
              {c.sair_antes_min > 0 && c.hora && <span className="text-brass"> · sair {String(Math.floor((minutos(c.hora) - c.sair_antes_min) / 60)).padStart(2, "0")}:{String((minutos(c.hora) - c.sair_antes_min) % 60).padStart(2, "0")}</span>}
            </Linha>
          ))}
        </Bloco>

        <Bloco titulo="Fazer hoje" extra={feitas.length ? `${feitas.length} feita${feitas.length > 1 ? "s" : ""}` : undefined}>
          {deHoje.length === 0 && <Vazio>Nada para hoje.</Vazio>}
          {deHoje.map((t) => <ItemTarefa key={t.id} t={t} hoje={hoje} fazer={fazer} />)}
          {feitas.map((t) => <Linha key={t.id} feito onMarcar={() => fazer(concluirTarefa(t.id, false))}>{t.titulo}</Linha>)}
          {deHoje.length > 0 && (
            <button onClick={() => fazer(passarTarefasParaAmanha().then(() => encerrarDia()))} className="mt-2 text-[12.5px] text-ink-3 underline hover:text-ink">Encerrar o dia: passar o que sobrou para amanhã</button>
          )}
        </Bloco>

        <Bloco titulo="Contas" extra="próximos 10 dias">
          {contasPerto.length === 0 && <Vazio>Nenhuma conta vencendo.</Vazio>}
          {contasPerto.map((c) => {
            const n = diasAte(c.vencimento, hoje);
            return (
              <div key={c.id} className="flex items-center gap-3 border-b border-line py-2 text-[14px] last:border-0">
                <div className="min-w-0 flex-1">{c.nome} <span className="text-ink-3">· {reais(c.valor_centavos)}</span></div>
                <span className={`text-[12px] ${n < 0 ? "font-semibold text-red-600" : n <= 2 ? "font-semibold text-brass" : "text-ink-3"}`}>{n < 0 ? `venceu há ${-n}d` : dataCurta(c.vencimento, hoje)}</span>
                <button onClick={() => fazer(pagarConta(c))} className="rounded-md border border-line px-2.5 py-1 text-[12.5px] hover:border-brass">Paguei</button>
              </div>
            );
          })}
        </Bloco>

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

/** Uma linha só: escreve do jeito que fala ("pagar luz dia 10 R$ 180", "dentista sexta 16h", "limpar o Jimmy"). */
function Anotar({ hoje, onSalvo, onErro }: { hoje: string; onSalvo: () => void; onErro: (e: string) => void }) {
  const [texto, setTexto] = useState("");
  const s = texto.trim() ? interpretar(texto, hoje) : null;
  const ok = (p: Promise<unknown>) => p.then(() => { setTexto(""); onSalvo(); }).catch((e) => onErro(String(e)));
  return (
    <section className="rounded-lg border border-line bg-surface p-4">
      <div className="flex gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && s) ok(salvarSugestao(s)); }}
          placeholder='Anote aqui: "pagar luz dia 10 R$ 180", "dentista sexta 16h", "limpar o Jimmy"'
          className="w-full rounded-md border border-line bg-paper px-3 py-2.5 text-[14px] outline-none focus:border-brass" />
        <button disabled={!s} onClick={() => s && ok(salvarSugestao(s))} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 text-[13px] font-semibold text-brand-ink disabled:opacity-40"><Plus size={14} /> Salvar</button>
      </div>
      {s && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px] text-ink-3">
          Vai virar <span className="rounded-full border border-brass px-2 py-0.5 text-ink">{TIPO[s.tipo]}</span>
          <b className="text-ink">{s.titulo || "…"}</b>
          {s.data && <span>· {dataCurta(s.data, hoje)}</span>}{s.hora && <span>· {s.hora}</span>}
          {s.valor != null && <span>· {reais(s.valor)}</span>}{s.repete !== "nao" && <span>· {s.repete}</span>}
          <button onClick={() => ok(anotarEntrada(texto))} className="ml-auto underline hover:text-ink">Só guardar na caixa de entrada</button>
        </div>
      )}
    </section>
  );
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

function NovoItem({ placeholder, onAdd }: { placeholder: string; onAdd: (t: string) => unknown }) {
  const [t, setT] = useState("");
  return (
    <input value={t} onChange={(e) => setT(e.target.value)} placeholder={placeholder}
      onKeyDown={(e) => { if (e.key === "Enter" && t.trim()) { onAdd(t.trim()); setT(""); } }}
      className="mt-2 w-full rounded-md border border-dashed border-line bg-transparent px-3 py-1.5 text-[13px] outline-none focus:border-brass" />
  );
}

const Vazio = ({ children }: { children: React.ReactNode }) => <p className="py-2 text-[13px] text-ink-3">{children}</p>;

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
    <Bloco titulo="Casa hoje" extra={`${feitas}/${tres.length}`}>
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
