import { useEffect, useState } from "react";
import { NotebookPen, Pencil, Trash2 } from "lucide-react";
import { excluirAnotacao, listarAnotacoes, salvarAnotacao, type Anotacao } from "../db";

const TIPOS = { importante: "Importante", mnemonico: "Meu mnemônico", nota: "Anotação" } as const;

/** Caderno de anotações: da aula (itemId) e da matéria (gerais). Fica salvo e reaparece nas revisões. */
export default function Anotacoes({ materiaId, itemId, titulo = "Minhas anotações", onErro }: {
  materiaId: number; itemId: number | null; titulo?: string; onErro: (e: string) => void;
}) {
  const [lista, setLista] = useState<Anotacao[]>([]);
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState<Anotacao["tipo"]>("nota");
  const [daMateria, setDaMateria] = useState(itemId === null);
  const [editando, setEditando] = useState<number | null>(null);

  const carregar = () => listarAnotacoes(materiaId, itemId).then(setLista).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, [materiaId, itemId]);

  async function salvar() {
    if (!texto.trim()) return;
    try {
      await salvarAnotacao({ id: editando ?? undefined, materia_id: materiaId, item_id: daMateria ? null : itemId, tipo, texto: texto.trim() });
      setTexto(""); setEditando(null); setTipo("nota");
      carregar();
    } catch (e) { onErro(String(e)); }
  }

  return (
    <section className="mt-10">
      <div className="eyebrow mb-3 flex items-center gap-1.5"><NotebookPen size={12} className="text-brass" /> {titulo}</div>
      <div className="rounded-md border border-line bg-surface p-3">
        <textarea id={`anotacao-${itemId ?? materiaId}`} value={texto} onChange={(e) => setTexto(e.target.value)} rows={3}
          className="w-full resize-y bg-transparent text-[14px] leading-relaxed outline-none" placeholder="Escreva uma observação, um mnemônico seu, uma dúvida para conferir…" />
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[12.5px]">
          {(Object.keys(TIPOS) as Anotacao["tipo"][]).map((t) => (
            <button key={t} onClick={() => setTipo(t)} className={`rounded-sm border px-2 py-0.5 ${tipo === t ? "border-brass text-ink" : "border-line text-ink-3"}`}>{TIPOS[t]}</button>
          ))}
          {itemId !== null && (
            <label className="flex items-center gap-1 text-ink-3"><input type="checkbox" checked={daMateria} onChange={(e) => setDaMateria(e.target.checked)} /> vale para a matéria toda</label>
          )}
          <button onClick={salvar} disabled={!texto.trim()} className="ml-auto rounded-md bg-brand px-3 py-1 font-semibold text-brand-ink disabled:opacity-40">{editando ? "Salvar alteração" : "Guardar"}</button>
        </div>
      </div>
      {lista.length > 0 && (
        <ul className="mt-3 flex flex-col gap-2">
          {lista.map((a) => (
            <li key={a.id} className={`rounded-md border px-3.5 py-2.5 ${a.tipo === "importante" ? "border-q1/50 bg-q1/5" : a.tipo === "mnemonico" ? "border-brass/50 bg-brass/5" : "border-line bg-surface"}`}>
              <div className="flex items-center gap-2 text-[11.5px] text-ink-3">
                <span className="font-medium">{TIPOS[a.tipo]}</span>
                <span>· {a.item_id ? (a.aula?.split(" · ")[0] ?? "aula") : "matéria toda"}</span>
                <span>· {a.alterado_em.slice(0, 10).split("-").reverse().join("/")}</span>
                <button onClick={() => { setEditando(a.id); setTexto(a.texto); setTipo(a.tipo); setDaMateria(a.item_id === null); }} className="ml-auto hover:text-ink" aria-label="Editar"><Pencil size={12} /></button>
                <button onClick={async () => { await excluirAnotacao(a.id); carregar(); }} className="hover:text-q1" aria-label="Excluir"><Trash2 size={12} /></button>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-[14px] leading-relaxed">{a.texto}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
