import InventarioMateriais from "./InventarioMateriais";
import { useCallback, useEffect, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { BookOpen, Check, ChevronDown, FolderInput, Presentation } from "lucide-react";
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
  const [materiaId, setMateriaId] = useState<number | null>(null);
  const [cursos, setCursos] = useState<string[]>([]);
  const [curso, setCurso] = useState("");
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
      onSalvo(`${r.ligados.length} ${r.ligados.length === 1 ? "arquivo guardado" : "arquivos guardados"} no VerLex.`);
    } catch (e) {
      onErro(String(e));
    } finally {
      setImportando(false);
    }
  }

  const completas = aulas.filter((a) => a.apostilas && a.slides).length;

  return (
    <div>
      <div className="eyebrow"><span className="text-brass">§</span> Biblioteca</div>
      <h1 className="mt-2 font-display text-[34px] font-normal tracking-tight">Apostilas, slides e material de apoio</h1>
      <button onClick={() => setInventario((v) => !v)} className="mt-3 rounded-md border border-brass/60 bg-brass/10 px-3 py-1.5 text-[13px] text-ink hover:bg-brass/20">
        {inventario ? "Voltar à biblioteca" : "Conferir materiais: o que falta de apostila e slide em cada curso"}
      </button>
      {inventario && <div className="mt-4"><InventarioMateriais onErro={onErro} /></div>}
      {!inventario && <>
      <p className="mb-8 mt-2 max-w-xl text-[14px] leading-relaxed text-ink-2">
        Os arquivos são copiados para dentro do VerLex e abrem no próprio programa, mesmo sem internet.
        Selecione vários de uma vez: cada <span className="font-medium text-ink">Aula_N.pdf</span> e{" "}
        <span className="font-medium text-ink">Slide_N.pdf</span> vai para a aula N do curso escolhido. Contos, músicas
        e mapas mentais sem número no nome são adicionados pela própria aula, em <span className="font-medium text-ink">Material da aula</span>.
      </p>

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-ink-2">
          Matéria
          <select id="bib-materia" className={campo} value={materiaId ?? ""} onChange={(e) => { setMateriaId(Number(e.target.value)); setRelatorio(null); }}>
            {materias.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-ink-2">
          Curso
          <select id="bib-curso" className={campo} value={curso} onChange={(e) => { setCurso(e.target.value); setRelatorio(null); }} disabled={!cursos.length}>
            {cursos.length === 0 && <option value="">Nenhum curso nesta matéria</option>}
            {cursos.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <button
          onClick={importar}
          disabled={!curso || importando}
          className="flex items-center gap-2 rounded-md bg-brand px-4 py-2.5 text-[13.5px] font-semibold text-brand-ink hover:opacity-90 disabled:opacity-40"
        >
          <FolderInput size={16} /> {importando ? "Guardando…" : "Importar arquivos"}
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
            <h2 className="font-display text-[22px] font-normal tracking-tight">{curso}</h2>
            <span className="num text-[13px] text-ink-3">{completas} de {aulas.length} aulas com apostila e slide</span>
          </div>
          <ul className="overflow-hidden rounded-md border border-line bg-surface">
            {aulas.map((a) => (
              <li key={a.id} className="border-line [&:not(:first-child)]:border-t">
                <button onClick={() => setAberta((x) => (x === a.id ? null : a.id))} title="Abrir o material desta aula"
                  className={`flex w-full items-center gap-4 px-4 py-3 text-left hover:bg-sunken/60 ${aberta === a.id ? "bg-sunken/60" : ""}`}>
                  <span className="num w-8 font-display text-[18px] text-ink-3">{String(a.aula).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1 truncate text-[13.5px]">{a.titulo.replace(/^Aula \d+ · /, "")}</span>
                  <Selo ok={a.apostilas > 0} Icone={BookOpen} rotulo="Apostila" />
                  <Selo ok={a.slides > 0} Icone={Presentation} rotulo="Slide" />
                  <ChevronDown size={15} className={`shrink-0 text-ink-3 transition-transform ${aberta === a.id ? "rotate-180" : ""}`} />
                </button>
                {aberta === a.id && (
                  <div className="border-t border-line px-4 pb-4">
                    {onIniciar && (
                      <div className="mt-3 flex flex-wrap items-center gap-3 rounded-md bg-sunken/60 px-3 py-2.5 text-[12.5px] text-ink-2">
                        <span className="flex-1">Estudar este tema agora, fora da programação: mesma preparação de ambiente, material, questões e registro.</span>
                        <button onClick={async () => { const it = await itemFilaPorId(a.id); if (it) onIniciar(it); }}
                          className="rounded-md bg-brand px-3 py-1.5 font-semibold text-brand-ink hover:opacity-90">Começar</button>
                      </div>
                    )}
                    <MaterialDaAula itemId={a.id} titulo={a.titulo} onErro={onErro} />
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

function Selo({ ok, Icone, rotulo }: { ok: boolean; Icone: typeof BookOpen; rotulo: string }) {
  return (
    <span className={`flex w-[88px] items-center gap-1.5 text-[12px] ${ok ? "text-flash" : "text-ink-3/60"}`}>
      {ok ? <Check size={13} /> : <Icone size={13} strokeWidth={1.75} />} {rotulo}
    </span>
  );
}
