import { perguntar } from "../perguntar";
import { useEffect, useState } from "react";
import { Pencil, RotateCcw, Trash2 } from "lucide-react";
import { dataLocal } from "../sm2";
import { diasAte, deIso, estadoDoDia, inicioDaSemana, lerValor, proximoVencimento, reais, sequencia, somarDias, type EstadoDia, type Repete } from "../vida";
import {
  compromissosDe, contasAbertas, contasPagasRecentes, desfazerPagamento, diasDeEstudo, encerrarDia, estadosDosDias, excluirCompromisso,
  excluirConta, lerHoraParar, lerMetaFoco, lerTrabalho, marcarFolga, pagarConta, passarTarefasParaAmanha, salvarCompromisso, salvarConta,
  salvarHoraParar, salvarMetaFoco, salvarTrabalho, type Compromisso, type Conta, type Trabalho,
} from "../vidaDb";

const REPETE: Record<Repete, string> = { mensal: "todo mês", anual: "todo ano", nao: "uma vez" };
const COR: Record<EstadoDia, string> = { cheio: "bg-brass", minimo: "bg-brass/40", folga: "bg-sky-400/50", vazio: "bg-line" };
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const dataBr = (d: string) => deIso(d).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
const campo = "rounded-md border border-line bg-paper px-2.5 py-1.5 text-[13px] outline-none focus:border-brass";
const botao = "rounded-md border border-line px-2.5 py-1 text-[12.5px] hover:border-brass";

/** Vida: tudo o que o Dia a dia não mostra — todas as contas, a agenda do mês, folga e encerrar o dia, constância e horários. */
export default function Vida({ onErro }: { onErro: (e: string) => void }) {
  const hoje = dataLocal();
  const [contas, setContas] = useState<Conta[]>([]);
  const [pagas, setPagas] = useState<Conta[]>([]);
  const [comps, setComps] = useState<Compromisso[]>([]);
  const [estados, setEstados] = useState<Record<string, EstadoDia>>({});
  const [focoHoje, setFocoHoje] = useState({ min: 0, folga: false });
  const [meta, setMeta] = useState(120);
  const [parar, setParar] = useState("22:30");
  const [trab, setTrab] = useState<Trabalho | null>(null);
  const [editConta, setEditConta] = useState<Partial<Conta> | null>(null);
  const [editComp, setEditComp] = useState<Partial<Compromisso> | null>(null);
  const [aviso, setAviso] = useState("");

  const inicioCal = somarDias(inicioDaSemana(hoje), -21);
  const carregar = () => Promise.all([
    contasAbertas(), contasPagasRecentes(), compromissosDe(hoje, somarDias(hoje, 30)), lerMetaFoco(), lerHoraParar(), lerTrabalho(), diasDeEstudo(hoje),
  ]).then(async ([ct, pg, c, m, p, t, d]) => {
    setContas(ct); setPagas(pg); setComps(c); setMeta(m); setParar(p); setTrab(t);
    setFocoHoje({ min: d[0]?.minutos_foco ?? 0, folga: !!d[0]?.folga });
    setEstados(await estadosDosDias(inicioCal, m));
  }).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, []);
  const fazer = (p: Promise<unknown>, msg = "") => p.then(() => { setAviso(msg); return carregar(); }).catch((e) => onErro(String(e)));

  const totalMes = contas.filter((c) => c.vencimento.slice(0, 7) === hoje.slice(0, 7)).reduce((s, c) => s + (c.valor_centavos ?? 0), 0);
  const seq = sequencia(estados, hoje);
  const estadoHoje = estadoDoDia(focoHoje.min, focoHoje.folga, meta);

  return (
    <div className="grid gap-6">
      <header>
        <div className="eyebrow">Vida</div>
        <h2 className="mt-1 font-display text-[26px]">Contas, agenda e o seu ritmo.</h2>
        {aviso && <p className="mt-1 text-[13px] text-brass">{aviso}</p>}
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Bloco titulo="Hoje" extra={`${focoHoje.min} min de foco · meta ${meta} min`}>
          <p className="text-[13px] text-ink-3">
            {estadoHoje === "cheio" ? "Meta cumprida. Pode parar sem culpa." : estadoHoje === "minimo" ? "Já conta como dia de estudo." : focoHoje.folga ? "Hoje é folga. A sequência não quebra." : "Ainda sem foco hoje. 5 minutos já contam."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button className={botao} onClick={() => fazer(marcarFolga(hoje, !focoHoje.folga), focoHoje.folga ? "Folga desmarcada." : "Folga marcada.")}>
              {focoHoje.folga ? "Desmarcar folga" : "Hoje é folga"}
            </button>
            <button className={botao} onClick={() => fazer(passarTarefasParaAmanha().then(() => encerrarDia()), "Dia encerrado. O que sobrou foi para amanhã.")}>
              Encerrar o dia
            </button>
          </div>
        </Bloco>

        <Bloco titulo="Constância" extra={`${seq.dias} ${seq.dias === 1 ? "dia" : "dias"} seguidos${seq.folgasUsadas ? ` · ${seq.folgasUsadas} folga(s)` : ""}`}>
          <div className="grid grid-cols-7 gap-1 text-center text-[10.5px] text-ink-3">
            {["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map((d) => <div key={d}>{d}</div>)}
            {Array.from({ length: 28 }, (_, i) => somarDias(inicioCal, i)).map((d) => (
              <div key={d} title={`${dataBr(d)}: ${estados[d] ?? "vazio"}`}
                className={`h-6 rounded ${d > hoje ? "bg-transparent" : COR[estados[d] ?? "vazio"]} ${d === hoje ? "ring-2 ring-brass" : ""}`} />
            ))}
          </div>
          <p className="mt-2 text-[11.5px] text-ink-3">Cheio = meta · claro = pelo menos 5 min · azul = folga.</p>
        </Bloco>

        <Bloco titulo="Contas" extra={totalMes ? `${reais(totalMes)} a pagar neste mês` : "em aberto"}>
          {contas.length === 0 && <Vazio>Nenhuma conta em aberto.</Vazio>}
          {contas.map((c) => {
            const n = diasAte(c.vencimento, hoje);
            return (
              <div key={c.id} className="group flex items-center gap-2 border-b border-line py-2 text-[14px] last:border-0">
                <div className="min-w-0 flex-1">{c.nome} <span className="text-ink-3">· {reais(c.valor_centavos)} · {REPETE[c.repete]}</span></div>
                <span className={`text-[12px] ${n < 0 ? "font-semibold text-red-600" : n <= 2 ? "font-semibold text-brass" : "text-ink-3"}`}>{n < 0 ? `venceu há ${-n}d` : dataBr(c.vencimento)}</span>
                <button onClick={() => setEditConta(c)} title="Editar" className="text-ink-3 hover:text-ink"><Pencil size={13} /></button>
                <button onClick={async () => (await perguntar(`Excluir a conta "${c.nome}"?`, "Excluir")) && fazer(excluirConta(c.id), "Conta excluída.")} title="Excluir" className="text-ink-3 hover:text-ink"><Trash2 size={13} /></button>
                <button className={botao} onClick={() => fazer(pagarConta(c).then((p) => p), proximoVencimento(c.vencimento, c.repete) ? `Paga. A próxima vence em ${dataBr(proximoVencimento(c.vencimento, c.repete)!)}.` : "Paga.")}>Paguei</button>
              </div>
            );
          })}
          {editConta ? <FormConta c={editConta} onCancelar={() => setEditConta(null)} onSalvar={(c) => fazer(salvarConta(c).then(() => setEditConta(null)), "Conta salva.")} />
            : <button onClick={() => setEditConta({ repete: "mensal", vencimento: hoje })} className="mt-2 text-[12.5px] text-ink-3 underline hover:text-ink">+ Nova conta</button>}
          {pagas.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer text-[12.5px] text-ink-3">Pagas nos últimos 45 dias ({pagas.length})</summary>
              {pagas.map((c) => (
                <div key={c.id} className="flex items-center gap-2 py-1.5 text-[13px] text-ink-3">
                  <div className="min-w-0 flex-1">{c.nome} · {reais(c.valor_centavos)} · paga em {dataBr(c.paga_em!)}</div>
                  <button onClick={() => fazer(desfazerPagamento(c), "Pagamento desfeito.")} title="Desfazer pagamento" className="flex items-center gap-1 hover:text-ink"><RotateCcw size={12} /> desfazer</button>
                </div>
              ))}
            </details>
          )}
        </Bloco>

        <Bloco titulo="Agenda" extra="próximos 30 dias">
          {comps.length === 0 && <Vazio>Nenhum compromisso.</Vazio>}
          {comps.map((c) => (
            <div key={c.id} className={`group flex items-center gap-2 border-b border-line py-2 text-[14px] last:border-0 ${c.feito ? "text-ink-3 line-through" : ""}`}>
              <span className="w-28 shrink-0 tabular-nums text-[12.5px] text-ink-3">{dataBr(c.data)}{c.hora ? ` ${c.hora}` : ""}</span>
              <div className="min-w-0 flex-1">{c.titulo}{c.local && <span className="text-ink-3"> · {c.local}</span>}</div>
              <button onClick={() => setEditComp(c)} title="Editar" className="text-ink-3 hover:text-ink"><Pencil size={13} /></button>
              <button onClick={async () => (await perguntar(`Excluir "${c.titulo}"?`, "Excluir")) && fazer(excluirCompromisso(c.id), "Compromisso excluído.")} title="Excluir" className="text-ink-3 hover:text-ink"><Trash2 size={13} /></button>
            </div>
          ))}
          {editComp ? <FormComp c={editComp} onCancelar={() => setEditComp(null)} onSalvar={(c) => fazer(salvarCompromisso(c).then(() => setEditComp(null)), "Compromisso salvo.")} />
            : <button onClick={() => setEditComp({ data: hoje, duracao_min: 60, sair_antes_min: 0 })} className="mt-2 text-[12.5px] text-ink-3 underline hover:text-ink">+ Novo compromisso</button>}
        </Bloco>

        <Bloco titulo="Horários" extra="usados no Agora e no Dia a dia">
          <Horarios meta={meta} parar={parar} trab={trab} onSalvar={(m, p, t) => fazer(Promise.all([salvarMetaFoco(m), salvarHoraParar(p), salvarTrabalho(t)]), "Horários salvos.")} />
        </Bloco>
      </div>
    </div>
  );
}

function FormConta({ c, onSalvar, onCancelar }: { c: Partial<Conta>; onSalvar: (c: Omit<Conta, "id" | "paga_em"> & { id?: number }) => void; onCancelar: () => void }) {
  const [nome, setNome] = useState(c.nome ?? "");
  const [valor, setValor] = useState(c.valor_centavos != null ? (c.valor_centavos / 100).toFixed(2).replace(".", ",") : "");
  const [venc, setVenc] = useState(c.vencimento ?? dataLocal());
  const [repete, setRepete] = useState<Repete>(c.repete ?? "mensal");
  const ok = nome.trim() && venc;
  return (
    <div className="mt-3 grid gap-2 rounded-md border border-line p-3">
      <input autoFocus value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome (ex.: Luz)" className={campo} />
      <div className="flex flex-wrap gap-2">
        <input value={valor} onChange={(e) => setValor(e.target.value)} placeholder="Valor (R$)" className={`${campo} w-28`} />
        <input type="date" value={venc} onChange={(e) => setVenc(e.target.value)} className={campo} />
        <select value={repete} onChange={(e) => setRepete(e.target.value as Repete)} className={campo}>
          {(Object.keys(REPETE) as Repete[]).map((r) => <option key={r} value={r}>{REPETE[r]}</option>)}
        </select>
      </div>
      <div className="flex gap-2">
        <button disabled={!ok} onClick={() => onSalvar({ id: c.id, nome: nome.trim(), valor_centavos: lerValor(valor), vencimento: venc, repete, observacao: c.observacao ?? null })}
          className="rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink disabled:opacity-40">Salvar</button>
        <button onClick={onCancelar} className={botao}>Cancelar</button>
      </div>
    </div>
  );
}

function FormComp({ c, onSalvar, onCancelar }: { c: Partial<Compromisso>; onSalvar: (c: Omit<Compromisso, "id" | "feito"> & { id?: number }) => void; onCancelar: () => void }) {
  const [titulo, setTitulo] = useState(c.titulo ?? "");
  const [data, setData] = useState(c.data ?? dataLocal());
  const [hora, setHora] = useState(c.hora ?? "");
  const [local, setLocal] = useState(c.local ?? "");
  const [sair, setSair] = useState(String(c.sair_antes_min ?? 0));
  const ok = titulo.trim() && data;
  return (
    <div className="mt-3 grid gap-2 rounded-md border border-line p-3">
      <input autoFocus value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="O quê (ex.: Dentista)" className={campo} />
      <div className="flex flex-wrap gap-2">
        <input type="date" value={data} onChange={(e) => setData(e.target.value)} className={campo} />
        <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className={campo} />
        <input value={local} onChange={(e) => setLocal(e.target.value)} placeholder="Onde" className={`${campo} flex-1`} />
      </div>
      <label className="flex items-center gap-2 text-[12.5px] text-ink-3">Sair quantos minutos antes?
        <input type="number" min={0} step={5} value={sair} onChange={(e) => setSair(e.target.value)} className={`${campo} w-20`} />
      </label>
      <div className="flex gap-2">
        <button disabled={!ok} onClick={() => onSalvar({ id: c.id, titulo: titulo.trim(), data, hora: hora || null, duracao_min: c.duracao_min ?? 60, local: local.trim() || null, sair_antes_min: Number(sair) || 0 })}
          className="rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink disabled:opacity-40">Salvar</button>
        <button onClick={onCancelar} className={botao}>Cancelar</button>
      </div>
    </div>
  );
}

function Horarios({ meta, parar, trab, onSalvar }: { meta: number; parar: string; trab: Trabalho | null; onSalvar: (m: number, p: string, t: Trabalho | null) => void }) {
  const [m, setM] = useState(String(meta));
  const [p, setP] = useState(parar);
  const [ini, setIni] = useState(trab?.inicio ?? "13:00");
  const [fim, setFim] = useState(trab?.fim ?? "18:00");
  const [dias, setDias] = useState<number[]>(trab?.dias ?? [1, 2, 3, 4, 5]);
  const [tem, setTem] = useState(!!trab);
  useEffect(() => { setM(String(meta)); setP(parar); setTem(!!trab); if (trab) { setIni(trab.inicio); setFim(trab.fim); setDias(trab.dias); } }, [meta, parar, trab]);
  return (
    <div className="grid gap-2 text-[13px]">
      <label className="flex items-center gap-2">Meta de foco por dia (min) <input type="number" min={5} step={5} value={m} onChange={(e) => setM(e.target.value)} className={`${campo} w-20`} /></label>
      <label className="flex items-center gap-2">Parar às <input type="time" value={p} onChange={(e) => setP(e.target.value)} className={campo} /></label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={tem} onChange={(e) => setTem(e.target.checked)} /> Trabalho</label>
      {tem && (
        <div className="ml-6 grid gap-2">
          <div className="flex items-center gap-2"><input type="time" value={ini} onChange={(e) => setIni(e.target.value)} className={campo} /> às <input type="time" value={fim} onChange={(e) => setFim(e.target.value)} className={campo} /></div>
          <div className="flex flex-wrap gap-1">
            {DIAS.map((d, i) => (
              <button key={d} onClick={() => setDias(dias.includes(i) ? dias.filter((x) => x !== i) : [...dias, i].sort())}
                className={`rounded-md border px-2 py-0.5 text-[12px] ${dias.includes(i) ? "border-brass bg-brass/15" : "border-line text-ink-3"}`}>{d}</button>
            ))}
          </div>
        </div>
      )}
      <button onClick={() => onSalvar(Number(m) || 120, p, tem ? { inicio: ini, fim, dias, titulo: trab?.titulo ?? "Trabalho" } : null)}
        className="justify-self-start rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink">Salvar horários</button>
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
const Vazio = ({ children }: { children: React.ReactNode }) => <p className="py-2 text-[13px] text-ink-3">{children}</p>;
