import InventarioMateriais from "./InventarioMateriais";
import { useCallback, useEffect, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { ChevronDown, FolderInput } from "lucide-react";
import { useLembrado } from "../lembrar";
import MaterialDaAula from "./MaterialDaAula";
import {
  importarLote, itemFilaPorId, listarAulasDoCurso, listarCursos,
  type AulaDoCurso, type ItemFila, type Materia, type RelatorioImportacao,
} from "../db";
import { EXTENSOES } from "../nomes";

const campo = "rounded-md border border-line bg-surface px-3 py-2 text-[13.5px] text-ink outline-none focus:border-brass";

/** Importa os PDFs de um curso de uma vez e mostra o que cada aula já tem guardado. */
export default function Biblioteca({ materias, onErro, onSalvo, onIniciar }: {
  materias: Materia[]; onErro: (e: string) => void; onSalvo: (msg: string) => void; onIniciar?: (i: ItemFila) => void;
}) {
  const [materiaId, setMateriaId] = useLembrado<number | null>("bib.materia", null); // volta onde você parou
  const [cursos, setCursos] = useState<string[]>([]);
  const [curso, setCurso] = useLembrado("bib.curso", "");
  const [aulas, setAulas] = useState<AulaDoCurso[]>([]);
  const [relatorio, setRelatorio] = useState<RelatorioImportacao | null>(null);
  const [importando, setImportando] = useState(false);
  const [aberta, setAberta] = useState<number | null>(null);
  const [inventario, setInventario] = useState(false);

  // Começa pela primeira matéria que tem cursos cadastrados
  useEffect(() => {
    if (materiaId !== null || materias.length === 0) return;
    (async () => {
      for (const m of materias) {
        if ((await listarCursos(m.id)).length) return setMateriaId(m.id);
      }
      setMateriaId(materias[0].id);
    })().catch((e) => onErro(String(e)));
  }, [materias, materiaId, onErro]);

  useEffect(() => {
    if (materiaId === null) return;
    listarCursos(materiaId)
      .then((c) => { setCursos(c); setCurso((atual) => (c.includes(atual) ? atual : c[0] ?? "")); })
      .catch((e) => onErro(String(e)));
  }, [materiaId, onErro]);

  const recarregarAulas = useCallback(() => {
    if (materiaId === null || !curso) return setAulas([]);
    listarAulasDoCurso(materiaId, curso).then(setAulas).catch((e) => onErro(String(e)));
  }, [materiaId, curso, onErro]);

  useEffect(recarregarAulas, [recarregarAulas]);

  async function importar() {
    if (materiaId === null || !curso) return;
    try {
      const escolhidos = await open({ multiple: true, filters: [{ name: "Material de estudo", extensions: EXTENSOES }] });
      if (!escolhidos?.length) return;
      setImportando(true);
      const r = await importarLote(materiaId, curso, escolhidos);
      setRelatorio(r);
      recarregarAulas();
      onSalvo(`${r.ligados.length} ${r.ligados.length === 1 ? "arquivo guardado" : "arquivos guardados"} no Prumo.`);
    } catch (e) {
      onErro(String(e));
    } finally {
      setImportando(false);
    }
  }

  const completas = aulas.filter((a) => a.apostilas && a.slides).length;

  return (
    <div>
      <div className="mb-6 flex items-baseline gap-4">
        <h1 className="font-display text-[34px] font-normal tracking-tight">Biblioteca</h1>
        <button onClick={() => setInventario((v) => !v)} className="ml-auto text-[13px] text-ink-3 underline hover:text-ink">{inventario ? "Voltar às aulas" : "O que falta"}</button>
      </div>
      {inventario && <InventarioMateriais onErro={onErro} />}
      {!inventario && <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label>
          <select id="bib-materia" aria-label="Matéria" className={campo} value={materiaId ?? ""} onChange={(e) => { setMateriaId(Number(e.target.value)); setRelatorio(null); }}>
            {materias.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
        </label>
        <label>
          <select id="bib-curso" aria-label="Curso" className={campo} value={curso} onChange={(e) => { setCurso(e.target.value); setRelatorio(null); }} disabled={!cursos.length}>
            {cursos.length === 0 && <option value="">Nenhum curso nesta matéria</option>}
            {cursos.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <button
          onClick={importar}
          title="Pode escolher vários de uma vez: Aula_N.pdf e Slide_N.pdf vão para a aula N deste curso. O resto se adiciona dentro da aula."
          disabled={!curso || importando}
          className="ml-auto flex items-center gap-2 rounded-md border border-line px-3 py-2 text-[13px] text-ink-2 hover:border-brass hover:text-ink disabled:opacity-40"
        >
          <FolderInput size={16} /> {importando ? "Guardando…" : "Importar"}
        </button>
      </div>

      {relatorio && (
        <div className="surgir mb-6 rounded-md border border-line bg-surface p-4 text-[13px]">
          <div className="font-medium">
            {relatorio.ligados.length} guardados
            {relatorio.ignorados.length > 0 && <span className="text-ink-3"> · {relatorio.ignorados.length} não importados</span>}
          </div>
          {relatorio.ignorados.length > 0 && (
            <ul className="mt-2 space-y-0.5 text-[12.5px] text-ink-3">
              {relatorio.ignorados.map((i) => <li key={i.arquivo}><span className="text-ink-2">{i.arquivo}</span>: {i.motivo}</li>)}
            </ul>
          )}
        </div>
      )}

      {aulas.length > 0 && (
        <>
          <div className="mb-3 flex items-baseline gap-3">
            <span className="num text-[13px] text-ink-3">{completas === aulas.length ? `${aulas.length} aulas, todas com apostila e slide` : `${completas} de ${aulas.length} aulas com apostila e slide`}</span>
          </div>
          <ul className="overflow-hidden rounded-md border border-line bg-surface">
            {aulas.map((a) => (
              <li key={a.id} className="border-line [&:not(:first-child)]:border-t">
                <button onClick={() => setAberta((x) => (x === a.id ? null : a.id))} title="Abrir o material desta aula"
                  className={`flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-sunken/60 ${aberta === a.id ? "bg-sunken/60" : ""}`}>
                  <span className="num w-8 font-display text-[18px] text-ink-3">{String(a.aula).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1 truncate text-[13.5px]">{a.titulo.replace(/^Aula \d+ · /, "")}</span>
                  {(!a.apostilas || !a.slides) && <span className="shrink-0 text-[12px] text-ink-3">{!a.apostilas && !a.slides ? "sem material" : !a.apostilas ? "sem apostila" : "sem slide"}</span>}
                  <ChevronDown size={15} className={`shrink-0 text-ink-3 transition-transform ${aberta === a.id ? "rotate-180" : ""}`} />
                </button>
                {aberta === a.id && (
                  <div className="border-t border-line px-4 pb-4">
                    {onIniciar && (
                      <div className="mt-3 flex justify-end">
                        <button onClick={async () => { const it = await itemFilaPorId(a.id); if (it) onIniciar(it); }}
                          title="Estudar esta aula agora, com material, questões e registro" className="rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">Estudar esta aula</button>
                      </div>
                    )}
                    <MaterialDaAula semTitulo itemId={a.id} titulo={a.titulo} onErro={onErro} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      </>}
    </div>
  );
}
