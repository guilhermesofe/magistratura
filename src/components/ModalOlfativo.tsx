import { useEffect } from "react";
import { ArrowLeft, Droplet } from "lucide-react";
import type { ItemFila } from "../db";

/** Trava a interface até o usuário confirmar a aplicação da fragrância. */
export default function ModalOlfativo({ item, onConfirmar, onCancelar }: {
  item: ItemFila; onConfirmar: () => void; onCancelar: () => void;
}) {
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => ev.key === "Escape" && onCancelar();
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [onCancelar]);
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-paper/80 p-6 backdrop-blur-xl" role="dialog" aria-modal="true" aria-labelledby="olfato-titulo">
      <div className="surgir w-full max-w-[420px] rounded-md border border-line bg-surface px-9 pb-8 pt-10 text-center shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)]">
        <div className="relative mx-auto mb-7 grid h-20 w-20 place-items-center">
          <span className="respirar absolute inset-0 rounded-full border border-brass" />
          <span className="absolute inset-3 rounded-full border border-brass/40" />
          <Droplet size={22} strokeWidth={1.5} className="text-brass" />
        </div>

        <div className="eyebrow">Preparação de ambiente</div>
        <p id="olfato-titulo" className="mt-4 text-[14px] text-ink-2">
          Antes de iniciar <span className="font-medium text-ink">{item.materia}</span>, aplique a fragrância
        </p>
        <div className="mt-3 font-display text-[34px] font-normal italic leading-tight tracking-tight">
          {item.gatilho_olfativo ?? "—"}
        </div>
        {!item.gatilho_olfativo && (
          <p className="mt-2 text-[12px] text-q2">Defina a fragrância desta matéria em “Matérias e gatilhos”.</p>
        )}

        <div className="mx-auto my-7 h-px w-12 bg-brass/50" />
        <p className="text-[12.5px] leading-relaxed text-ink-3">
          O aroma fica associado ao conteúdo e ajuda a evocá-lo depois. A sessão só começa depois da confirmação.
        </p>

        <button
          onClick={onConfirmar}
          autoFocus
          className="mt-7 w-full rounded-md bg-brand py-3 text-[14px] font-semibold text-brand-ink transition-opacity hover:opacity-90"
        >
          Confirmar e iniciar
        </button>
        <button onClick={onCancelar} className="mt-2.5 flex w-full items-center justify-center gap-1.5 py-1.5 text-[13px] text-ink-3 hover:text-ink">
          <ArrowLeft size={14} /> Voltar
        </button>
      </div>
    </div>
  );
}
