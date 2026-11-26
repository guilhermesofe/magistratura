import { useEffect, useState } from "react";
import { Check, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { cartoesDoItem, excluirCartao, responderCartao, salvarCartao, type Cartao } from "../db";

/** Flashcards da aula: criar, editar e treinar (pergunta → lembrar → virar → Acertei/Errei). */
export default function Flashcards({ itemId, onErro }: { itemId: number; onErro: (e: string) => void }) {
  const [cartoes, setCartoes] = useState<Cartao[] | null>(null);
  const [modo, setModo] = useState<"treinar" | "editar">("treinar");
  const carregar = () => cartoesDoItem(itemId).then(setCartoes).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, [itemId]);
  if (!cartoes) return null;

  const aba = (m: typeof modo, rotulo: string) => (
    <button onClick={() => setModo(m)} className={`px-3 py-1 text-[12.5px] ${modo === m ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>{rotulo}</button>
  );
  return (
    <div className="mt-4">
      <div className="flex items-center gap-3">
        <span className="flex overflow-hidden rounded-md border border-line">{aba("treinar", "Treinar")}{aba("editar", `Meus cartões (${cartoes.length})`)}</span>
      </div>
      {modo === "treinar"
        ? <Treino cartoes={cartoes} onEditar={() => setModo("editar")} onRespondido={carregar} onErro={onErro} />
        : <Editor itemId={itemId} cartoes={cartoes} onMudou={carregar} onErro={onErro} />}
    </div>
  );
}

function Treino({ cartoes, onEditar, onRespondido, onErro }: { cartoes: Cartao[]; onEditar: () => void; onRespondido: () => void; onErro: (e: string) => void }) {
  const [fila, setFila] = useState(cartoes);
  const [virado, setVirado] = useState(false);
  const [placar, setPlacar] = useState({ certos: 0, errados: 0 });
  useEffect(() => { setFila(cartoes); }, [cartoes.length]);

  if (!cartoes.length) {
    return (
      <div className="mt-4 rounded-md border border-dashed border-line p-5 text-center text-[13.5px] text-ink-2">
        Esta aula ainda não tem cartões. Sem olhar a apostila, escreva de 8 a 10 perguntas sobre o que é central.
        <button onClick={onEditar} className="mx-auto mt-3 flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink"><Plus size={13} /> Criar cartões</button>
      </div>
    );
  }
  const atual = fila[0];
  async function responder(acertou: boolean) {
    try {
      await responderCartao(atual.id, acertou);
      setPlacar((p) => (acertou ? { ...p, certos: p.certos + 1 } : { ...p, errados: p.errados + 1 }));
      // errou: o cartão volta no fim da fila desta sessão
      setFila((f) => (acertou ? f.slice(1) : [...f.slice(1), f[0]]));
      setVirado(false);
    } catch (e) { onErro(String(e)); }
  }
  if (!atual) {
    return (
      <div className="mt-4 rounded-md border border-line bg-surface p-5 text-center">
        <div className="font-display text-[20px]">Todos os cartões lembrados</div>
        <p className="mt-1 text-[13px] text-ink-3">{placar.certos} de primeira ou depois de rever · {placar.errados} erros no caminho</p>
        <button onClick={() => { setFila(cartoes); onRespondido(); setPlacar({ certos: 0, errados: 0 }); }} className="mx-auto mt-3 flex items-center gap-1.5 text-[12.5px] text-brass hover:underline"><RotateCcw size={12} /> Treinar de novo</button>
      </div>
    );
  }
  return (
    <div className="mt-4">
      <div className="num mb-2 text-[12px] text-ink-3">Faltam {fila.length} · {placar.certos} certos · {placar.errados} erros</div>
      <div className="rounded-md border border-line bg-surface p-6">
        <p className="whitespace-pre-wrap font-display text-[22px] leading-snug">{atual.frente}</p>
        {virado ? (
          <div className="surgir mt-5 border-l-2 border-brass pl-4 text-[15px] leading-relaxed text-ink-2 whitespace-pre-wrap">{atual.verso}</div>
        ) : (
          <button onClick={() => setVirado(true)} className="mt-5 w-full rounded-md border border-dashed border-line py-3 text-[13.5px] text-ink-2 hover:border-brass">
            Responda de memória (em voz alta ou no papel) e vire o cartão
          </button>
        )}
      </div>
      {virado && (
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button onClick={() => responder(false)} className="flex items-center justify-center gap-1.5 rounded-md border border-line py-2.5 text-[13.5px] font-semibold hover:border-q1 hover:text-q1"><X size={15} /> Errei</button>
          <button onClick={() => responder(true)} className="flex items-center justify-center gap-1.5 rounded-md border border-line py-2.5 text-[13.5px] font-semibold hover:border-q4 hover:text-q4"><Check size={15} /> Acertei</button>
        </div>
      )}
    </div>
  );
}

function Editor({ itemId, cartoes, onMudou, onErro }: { itemId: number; cartoes: Cartao[]; onMudou: () => void; onErro: (e: string) => void }) {
  const [editando, setEditando] = useState<{ id?: number; frente: string; verso: string } | null>(null);
  const campo = "w-full resize-y rounded-md border border-line bg-paper p-2.5 text-[14px] leading-relaxed outline-none focus:border-brass";
  async function salvar() {
    if (!editando?.frente.trim() || !editando.verso.trim()) return;
    try { await salvarCartao({ ...editando, item_id: itemId }); setEditando(null); onMudou(); } catch (e) { onErro(String(e)); }
  }
  return (
    <div className="mt-4 flex flex-col gap-2">
      {editando ? (
        <div className="rounded-md border border-brass/50 bg-surface p-3">
          <textarea autoFocus rows={2} className={campo} placeholder="Pergunta (frente)" value={editando.frente} onChange={(e) => setEditando({ ...editando, frente: e.target.value })} />
          <textarea rows={3} className={`${campo} mt-2`} placeholder="Resposta (verso), com o artigo ou a súmula" value={editando.verso} onChange={(e) => setEditando({ ...editando, verso: e.target.value })} />
          <div className="mt-2 flex justify-end gap-2 text-[12.5px]">
            <button onClick={() => setEditando(null)} className="text-ink-3 hover:text-ink">Cancelar</button>
            <button onClick={salvar} disabled={!editando.frente.trim() || !editando.verso.trim()} className="rounded-md bg-brand px-3 py-1.5 font-semibold text-brand-ink disabled:opacity-40">Salvar cartão</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setEditando({ frente: "", verso: "" })} className="flex items-center justify-center gap-1.5 rounded-md border border-dashed border-line py-2.5 text-[13px] text-ink-2 hover:border-brass hover:text-ink"><Plus size={14} /> Novo cartão</button>
      )}
      {cartoes.map((c) => (
        <div key={c.id} className="flex items-start gap-3 rounded-md border border-line bg-surface px-3 py-2.5">
          <div className="min-w-0 flex-1 text-[13.5px]">
            <div className="font-medium">{c.frente}</div>
            <div className="mt-0.5 line-clamp-2 text-ink-3">{c.verso}</div>
          </div>
          <span className="num shrink-0 text-[11.5px] text-ink-3">{c.acertos}✓ {c.erros}✗</span>
          <button onClick={() => setEditando(c)} aria-label="Editar cartão" className="text-ink-3 hover:text-ink"><Pencil size={13} /></button>
          <button onClick={() => excluirCartao(c.id).then(onMudou).catch((e) => onErro(String(e)))} aria-label="Excluir cartão" className="text-ink-3 hover:text-q1"><Trash2 size={13} /></button>
        </div>
      ))}
    </div>
  );
}
