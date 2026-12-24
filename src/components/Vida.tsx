import { perguntar } from "../perguntar";
import { useEffect, useState } from "react";
import { ChevronDown, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { dataLocal } from "../sm2";
import { diasAte, deIso, lerValor, proximoVencimento, reais, type Repete } from "../vida";
import { contasAbertas, contasPagasRecentes, desfazerPagamento, excluirConta, pagarConta, salvarConta, type Conta } from "../vidaDb";

const REPETE: Record<Repete, string> = { mensal: "todo mês", anual: "todo ano", nao: "uma vez" };
const dataBr = (d: string) => deIso(d).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
const campo = "rounded-md border border-line bg-paper px-2.5 py-1.5 text-[13px] outline-none focus:border-brass";
const botao = "rounded-md border border-line px-2.5 py-1 text-[12.5px] hover:border-brass";

/** Contas: a parte de baixo da gaveta Vida (em cima: Rotina e Sessões do Arthur, em DiaADia). */
export default function Vida({ onErro }: { onErro: (e: string) => void }) {
  const hoje = dataLocal();
  const [contas, setContas] = useState<Conta[]>([]);
  const [pagas, setPagas] = useState<Conta[]>([]);
  const [editConta, setEditConta] = useState<Partial<Conta> | null>(null);
  const [aviso, setAviso] = useState("");

  const carregar = () => Promise.all([contasAbertas(), contasPagasRecentes()]).then(([ct, pg]) => { setContas(ct); setPagas(pg); }).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, []);
  const fazer = (p: Promise<unknown>, msg = "") => p.then(() => { setAviso(msg); return carregar(); }).catch((e) => onErro(String(e)));

  const totalMes = contas.filter((c) => c.vencimento.slice(0, 7) === hoje.slice(0, 7)).reduce((s, c) => s + (c.valor_centavos ?? 0), 0);

  return (
    <div className="grid gap-3">
      {aviso && <p className="mt-1 text-[13px] text-brass">{aviso}</p>}
      <div className="grid gap-3">
        <Bloco titulo="Contas" extra={totalMes ? `${reais(totalMes)} a pagar neste mês` : "em aberto"}>
          {contas.length === 0 && <Vazio>Nenhuma conta em aberto.</Vazio>}
          {contas.map((c) => {
            const n = diasAte(c.vencimento, hoje);
            return (
              <div key={c.id} className="group flex items-center gap-2 border-b border-line py-2 text-[14px] last:border-0">
                <div className="min-w-0 flex-1">{c.nome} <span className="text-ink-3">{c.valor_centavos != null && `· ${reais(c.valor_centavos)} `}· {REPETE[c.repete]}</span></div>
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

function Bloco({ titulo, extra, children }: { titulo: string; extra?: string; children: React.ReactNode }) {
  return (
    <details className="group/b rounded-lg border border-line bg-surface p-4">
      <summary className="flex cursor-pointer list-none items-baseline gap-2"><h3 className="font-display text-[18px]">{titulo}</h3>{extra && <span className="text-[12px] text-ink-3">{extra}</span>}<ChevronDown size={15} className="ml-auto self-center text-ink-3 transition-transform group-open/b:rotate-180" /></summary>
      <div className="mt-3">{children}</div>
    </details>
  );
}
const Vazio = ({ children }: { children: React.ReactNode }) => <p className="py-2 text-[13px] text-ink-3">{children}</p>;
