import { useState } from "react";
import { MonitorPlay } from "lucide-react";
import { salvarLinkG7, type ItemFila } from "../db";
import { SITES, abrirSite, enderecoDoSite } from "../sites";

/** Videoaula da aula no G7 Jurídico, aberta na janela do VerLex. */
export default function VideoaulaG7({ item, onErro }: { item: ItemFila; onErro: (e: string) => void }) {
  const [link, setLink] = useState(item.link_g7);
  const [aviso, setAviso] = useState<string | null>(null);

  async function guardar() {
    try {
      const url = await enderecoDoSite("g7");
      if (!url || url.replace(/\/$/, "") === SITES.g7.inicio.replace(/\/$/, "")) {
        return setAviso("Abra o G7, entre na videoaula desta aula e clique de novo em “Guardar esta aula”.");
      }
      await salvarLinkG7(item.id, url);
      setLink(url);
      setAviso("Videoaula guardada para esta aula.");
    } catch (e) {
      onErro(String(e));
    }
  }

  return (
    <div className="mt-8">
      <div className="eyebrow mb-3">Videoaula</div>
      <div className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-surface px-4 py-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-sunken text-ink-2"><MonitorPlay size={17} strokeWidth={1.75} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-medium">G7 Jurídico</span>
          <span className="block truncate text-[12px] text-ink-3">{link ?? "Ainda sem videoaula guardada para esta aula"}</span>
        </span>
        <button onClick={() => abrirSite("g7", link ?? SITES.g7.inicio).catch((e) => onErro(String(e)))}
          className="rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink hover:opacity-90">
          {link ? "Assistir" : "Abrir o G7"}
        </button>
        <button onClick={guardar} className="rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
          Guardar esta aula
        </button>
      </div>
      {aviso && <p className="mt-2 text-[12px] text-ink-3">{aviso}</p>}
    </div>
  );
}
