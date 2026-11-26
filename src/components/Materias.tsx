import { useState } from "react";
import Anotacoes from "./Anotacoes";
import { Droplet, Music, Plus } from "lucide-react";
import { salvarMateria, type Materia } from "../db";

const campo = "w-full rounded-md border border-transparent bg-transparent px-2.5 py-2 text-[13.5px] text-ink outline-none transition-colors placeholder:text-ink-3 hover:border-line focus:border-brass focus:bg-surface";

export default function Materias({ materias, onSalvo, onErro }: {
  materias: Materia[]; onSalvo: (msg: string) => void; onErro: (e: string) => void;
}) {
  const [caderno, setCaderno] = useState<number | null>(materias[0]?.id ?? null);
  return (
    <div>
      <div className="eyebrow"><span className="text-brass">§</span> Memória dependente do contexto</div>
      <h1 className="mt-2 font-display text-[34px] font-normal tracking-tight">Matérias e gatilhos</h1>
      <p className="mb-8 mt-2 max-w-xl text-[14px] leading-relaxed text-ink-2">
        Cada matéria tem uma trilha e uma fragrância. Cole o link do vídeo ou da playlist do YouTube; ele abre na sua conta Premium.
        Clique em um campo para editar.
      </p>

      <div className="overflow-x-auto rounded-md border border-line bg-surface">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-[1fr_1.4fr_1fr_96px] gap-2 border-b border-line px-3 py-2.5">
            <span className="eyebrow px-2.5">Matéria</span>
            <span className="eyebrow flex items-center gap-1.5 px-2.5"><Music size={11} /> Trilha sonora</span>
            <span className="eyebrow flex items-center gap-1.5 px-2.5"><Droplet size={11} /> Fragrância</span>
            <span />
          </div>
          {materias.map((m) => <Linha key={m.id} inicial={m} onSalvo={onSalvo} onErro={onErro} />)}
          <Linha
            key={`nova-${materias.length}`}
            inicial={{ nome: "", gatilho_sonoro: "", gatilho_olfativo: "" }}
            onSalvo={onSalvo}
            onErro={onErro}
          />
        </div>
      </div>

      <div className="mt-12">
        <h2 className="font-display text-[22px] font-normal tracking-tight">Caderno da matéria</h2>
        <p className="mt-1 text-[13px] text-ink-3">Tudo o que você anotar aqui (ou nas aulas) fica guardado e reaparece nas revisões.</p>
        <select id="caderno-materia" value={caderno ?? ""} onChange={(e) => setCaderno(Number(e.target.value))}
          className="mt-3 rounded-md border border-line bg-surface px-3 py-2 text-[13.5px] outline-none focus:border-brass">
          {materias.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
        </select>
        {caderno !== null && <Anotacoes key={caderno} materiaId={caderno} itemId={null} titulo="Anotações da matéria (todas as aulas)" onErro={onErro} />}
      </div>
    </div>
  );
}

function Linha({ inicial, onSalvo, onErro }: {
  inicial: Pick<Materia, "nome" | "gatilho_sonoro" | "gatilho_olfativo"> & { id?: number }; onSalvo: (msg: string) => void; onErro: (e: string) => void;
}) {
  const base = { ...inicial, gatilho_sonoro: inicial.gatilho_sonoro ?? "", gatilho_olfativo: inicial.gatilho_olfativo ?? "" };
  const [m, setM] = useState(base);
  const nova = !inicial.id;
  const alterada = JSON.stringify(m) !== JSON.stringify(base);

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
    <div className={`grid grid-cols-[1fr_1.4fr_1fr_96px] items-center gap-2 px-3 py-2 ${nova ? "bg-sunken/40" : "border-b border-line"}`}>
      <input aria-label="Matéria" className={`${campo} font-medium`} placeholder="Nova matéria…" value={m.nome}
        onChange={(e) => setM({ ...m, nome: e.target.value })} />
      <input aria-label="Trilha sonora" className={campo} placeholder="Link do YouTube" value={m.gatilho_sonoro}
        onChange={(e) => setM({ ...m, gatilho_sonoro: e.target.value })} />
      <input aria-label="Fragrância" className={`${campo} font-display text-[15px] italic`} placeholder="Fragrância" value={m.gatilho_olfativo}
        onChange={(e) => setM({ ...m, gatilho_olfativo: e.target.value })} />
      {nova ? (
        <button onClick={salvar} className="flex items-center justify-center gap-1 rounded-md bg-brand py-2 text-[12.5px] font-semibold text-brand-ink hover:opacity-90">
          <Plus size={14} /> Adicionar
        </button>
      ) : (
        <button
          onClick={salvar}
          disabled={!alterada}
          className="rounded-md py-2 text-[12.5px] font-semibold text-brass transition-opacity disabled:opacity-0"
        >
          Salvar
        </button>
      )}
    </div>
  );
}
