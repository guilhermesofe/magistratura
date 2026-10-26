import { useState } from "react";
import { Droplet, Music, Plus, Save } from "lucide-react";
import { salvarMateria, type Materia } from "../db";

const campo = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-900";

export default function Materias({ materias, onSalvo, onErro }: {
  materias: Materia[]; onSalvo: (msg: string) => void; onErro: (e: string) => void;
}) {
  return (
    <div className="max-w-3xl">
      <h2 className="mb-1 font-display text-2xl font-semibold">Matérias & Gatilhos</h2>
      <p className="mb-5 text-sm text-slate-500">
        Trilha sonora: cole o link do vídeo ou playlist do YouTube (abre na sua conta Premium). Fragrância: nome exibido no modal obrigatório.
      </p>
      <div className="flex flex-col gap-3">
        {materias.map((m) => <Linha key={m.id} inicial={m} onSalvo={onSalvo} onErro={onErro} />)}
        <Linha key={`nova-${materias.length}`} inicial={{ nome: "", gatilho_sonoro: "", gatilho_olfativo: "" }} onSalvo={onSalvo} onErro={onErro} />
      </div>
    </div>
  );
}

function Linha({ inicial, onSalvo, onErro }: {
  inicial: Omit<Materia, "id"> & { id?: number }; onSalvo: (msg: string) => void; onErro: (e: string) => void;
}) {
  const [m, setM] = useState({ ...inicial, gatilho_sonoro: inicial.gatilho_sonoro ?? "", gatilho_olfativo: inicial.gatilho_olfativo ?? "" });
  const nova = !inicial.id;

  async function salvar() {
    if (!m.nome.trim()) return onErro("Informe o nome da matéria.");
    try {
      await salvarMateria(m);
      onSalvo(nova ? `${m.nome} adicionada.` : `${m.nome} atualizada.`);
    } catch (e) {
      onErro(String(e));
    }
  }

  return (
    <div className={`grid gap-2.5 rounded-xl border p-4 sm:grid-cols-[1fr_1.4fr_1fr_auto] ${
      nova ? "border-dashed border-slate-300 dark:border-slate-700" : "border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
    }`}>
      <input className={`${campo} font-semibold`} placeholder="Nova matéria" value={m.nome} onChange={(e) => setM({ ...m, nome: e.target.value })} />
      <label className="relative">
        <Music size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
        <input className={`${campo} pl-8`} placeholder="Link/ID do YouTube" value={m.gatilho_sonoro} onChange={(e) => setM({ ...m, gatilho_sonoro: e.target.value })} />
      </label>
      <label className="relative">
        <Droplet size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
        <input className={`${campo} pl-8`} placeholder="Fragrância" value={m.gatilho_olfativo} onChange={(e) => setM({ ...m, gatilho_olfativo: e.target.value })} />
      </label>
      <button onClick={salvar} className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white dark:bg-white dark:text-slate-900">
        {nova ? <Plus size={15} /> : <Save size={15} />} {nova ? "Adicionar" : "Salvar"}
      </button>
    </div>
  );
}
