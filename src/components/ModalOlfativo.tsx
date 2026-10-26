import { Check, Droplet } from "lucide-react";
import type { ItemFila } from "../db";

/** Trava a interface até o usuário confirmar a aplicação da fragrância. */
export default function ModalOlfativo({ item, onConfirmar, onCancelar }: {
  item: ItemFila; onConfirmar: () => void; onCancelar: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-400">
          <Droplet size={30} />
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">Preparação de Ambiente</div>
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Antes de iniciar <b>{item.materia}</b>, aplique a fragrância
        </p>
        <div className="my-3 font-display text-2xl font-semibold text-violet-700 dark:text-violet-300">
          {item.gatilho_olfativo ?? "(nenhuma cadastrada)"}
        </div>
        {!item.gatilho_olfativo && (
          <p className="mb-2 text-xs text-amber-600">Defina a fragrância desta matéria na aba “Matérias & Gatilhos”.</p>
        )}
        <p className="mb-6 text-xs text-slate-400">A sessão permanece travada até a confirmação.</p>
        <div className="flex gap-2.5">
          <button onClick={onCancelar} className="rounded-xl border border-slate-200 px-4 py-3 font-semibold text-slate-500 dark:border-slate-700">
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            autoFocus
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 font-bold text-white hover:bg-violet-700"
          >
            <Check size={18} /> Confirmar
          </button>
        </div>
      </div>
    </div>
  );
}
