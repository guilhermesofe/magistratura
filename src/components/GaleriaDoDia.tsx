import { useCallback, useEffect, useState } from "react";
import { BookOpen, Landmark } from "lucide-react";
import { lerArquivo, listarPdfsDaBiblioteca, type PdfDaBiblioteca } from "../db";
import { cicloDeHoje, type AulaCiclo } from "../cicloDb";
import Leitor from "./Leitor";

/** As apostilas da revisão de hoje no Leitor, com as notas e a galeria de obras ao lado do texto. */
export default function GaleriaDoDia({ onErro, onVazio }: { onErro: (e: string) => void; onVazio?: () => void }) {
  const [aulas, setAulas] = useState<AulaCiclo[] | null>(null);
  const [pdfs, setPdfs] = useState<PdfDaBiblioteca[]>([]);
  const [aberta, setAberta] = useState<PdfDaBiblioteca | null>(null);
  useEffect(() => {
    cicloDeHoje().then((d) => { const l = [...d.vencidas, ...d.novas]; setAulas(l); if (!l.length) onVazio?.(); }).catch((e) => { setAulas([]); onErro(String(e)); });
    listarPdfsDaBiblioteca().then(setPdfs).catch(() => setPdfs([]));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const apostilaDe = (itemId: number) =>
    pdfs.filter((a) => a.item_id === itemId).sort((a, b) => Number(b.tipo === "apostila") - Number(a.tipo === "apostila"))[0];
  const carregar = useCallback(() => (aberta ? lerArquivo(aberta) : Promise.reject("nenhuma apostila")), [aberta]);
  if (aulas === null) return null;

  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <Landmark size={26} className="shrink-0 text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Galeria das apostilas</div>
          <h2 className="mt-1 font-display text-[22px]">
            {aulas.length ? `${aulas.length} ${aulas.length === 1 ? "aula" : "aulas"} da revisão de hoje` : "Nenhuma aula na revisão de hoje"}
          </h2>
        </div>
      </div>
      {aulas.length > 0 && (
        <ul className="mt-4 grid gap-2">
          {aulas.map((a) => {
            const pdf = apostilaDe(a.item_id);
            return (
              <li key={a.item_id} className="flex items-center gap-3 rounded-md border border-line bg-paper px-4 py-2.5">
                <div className="min-w-0 flex-1 text-[14px]">
                  <b>{a.materia}</b> <span className="text-ink-3">· {a.curso} · aula {a.aula}</span>
                  <div className="truncate text-[12.5px] text-ink-3">{a.titulo.replace(/^Aula \d+ · /, "")}</div>
                </div>
                <button onClick={() => pdf && setAberta(pdf)} disabled={!pdf}
                  className="flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-[13px] text-ink-2 hover:border-brass disabled:opacity-50">
                  <BookOpen size={14} /> {pdf ? "Abrir" : "Sem apostila"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {aberta && (
        <Leitor arquivo={aberta} titulo={[aberta.materia, aberta.curso, aberta.aula != null ? `Aula ${aberta.aula}` : null, aberta.titulo].filter(Boolean).join(" · ")}
          carregar={carregar} paineisIniciais={[]} onFechar={() => setAberta(null)} />
      )}
    </section>
  );
}
