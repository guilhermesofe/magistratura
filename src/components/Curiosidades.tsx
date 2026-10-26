import { useEffect, useMemo, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { ChevronDown, FileUp, Search } from "lucide-react";
import { importarCuriosidades, todasCuriosidades, todosMnemonicos, type Curiosidade, type Mnemonico } from "../db";
import { CartaoMnemonico } from "./Mnemonicos";

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Aba para importar o pacote e consultar as curiosidades por matéria. */
export default function Curiosidades({ onErro }: { onErro: (e: string) => void }) {
  const [lista, setLista] = useState<Curiosidade[]>([]);
  const [filtro, setFiltro] = useState("");
  const [materia, setMateria] = useState("");
  const [aviso, setAviso] = useState("");
  const [importando, setImportando] = useState(false);
  const [mnemonicos, setMnemonicos] = useState<Mnemonico[]>([]);
  useEffect(() => { todosMnemonicos().then(setMnemonicos).catch(() => setMnemonicos([])); }, []);

  const carregar = () => todasCuriosidades().then(setLista).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, []);

  async function importar() {
    const caminho = await open({ multiple: false, filters: [{ name: "Pacote VerLex", extensions: ["json"] }] });
    if (typeof caminho !== "string") return;
    setImportando(true);
    try {
      const r = await importarCuriosidades(caminho);
      setAviso(`${r.total} curiosidades importadas; ${r.comAula} ligações com aulas.`);
      await carregar();
    } catch (e) {
      onErro(String(e));
    } finally {
      setImportando(false);
    }
  }

  const materias = useMemo(() => [...new Set(lista.map((c) => c.materia ?? "Sem matéria"))], [lista]);
  const termo = semAcento(filtro.trim());
  const visiveis = lista.filter((c) =>
    (!materia || (c.materia ?? "Sem matéria") === materia) &&
    (!termo || semAcento(c.titulo).includes(termo) || (termo.length > 3 && semAcento(c.texto).includes(termo))));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Terminologias e curiosidades</div>
          <h1 className="mt-1 font-display text-[30px] font-normal tracking-tight">Curiosidades jurídicas</h1>
          <p className="mt-1 text-[13.5px] text-ink-3">Cada uma aparece também na revisão da aula ou da matéria correspondente.</p>
        </div>
        <button onClick={importar} disabled={importando}
          className="flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-[13px] text-ink-2 hover:border-brass hover:text-ink disabled:opacity-50">
          <FileUp size={14} /> {importando ? "Importando…" : "Importar pacote (.json)"}
        </button>
      </div>
      {aviso && <p className="mt-3 text-[13px] text-brass">{aviso}</p>}

      {mnemonicos.length > 0 && (
        <details className="mt-6 rounded-md border border-line bg-surface p-4">
          <summary className="cursor-pointer text-[14px] font-medium">Dicas de memorização ({mnemonicos.length} mnemônicos)</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {mnemonicos.filter((m) => !materia || m.materia === materia).map((m) => <CartaoMnemonico key={m.id} m={m} />)}
          </div>
        </details>
      )}

      {lista.length === 0 ? (
        <p className="mt-10 text-[14px] text-ink-3">Nenhuma curiosidade ainda. Importe o arquivo <b>verlex-curiosidades.json</b>.</p>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            <label className="relative min-w-[240px] flex-1">
              <Search size={14} className="absolute left-3 top-2.5 text-ink-3" />
              <input id="busca-curiosidade" value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Buscar termo (ex.: tu quoque, zerésima)"
                className="w-full rounded-md border border-line bg-surface py-2 pl-9 pr-3 text-[13.5px] outline-none focus:border-brass" />
            </label>
            <select id="filtro-materia" value={materia} onChange={(e) => setMateria(e.target.value)}
              className="rounded-md border border-line bg-surface px-3 py-2 text-[13.5px] outline-none focus:border-brass">
              <option value="">Todas as matérias ({lista.length})</option>
              {materias.map((m) => <option key={m} value={m}>{m} ({lista.filter((c) => (c.materia ?? "Sem matéria") === m).length})</option>)}
            </select>
          </div>
          <div className="mt-4 flex flex-col gap-2.5">
            {visiveis.slice(0, 200).map((c) => <CartaoCuriosidade key={c.id} c={c} mostrarMateria={!materia} />)}
            {visiveis.length > 200 && <p className="text-[12.5px] text-ink-3">Mostrando 200 de {visiveis.length}. Refine a busca.</p>}
          </div>
        </>
      )}
    </div>
  );
}

export function CartaoCuriosidade({ c, mostrarMateria = false }: { c: Curiosidade; mostrarMateria?: boolean }) {
  const [aberto, setAberto] = useState(false);
  return (
    <article className="rounded-md border border-line bg-surface">
      <button onClick={() => setAberto((a) => !a)} className="flex w-full items-start gap-3 px-4 py-3.5 text-left" aria-expanded={aberto}>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[16.5px] leading-snug">{c.titulo}</span>
          {mostrarMateria && c.materia && <span className="mt-1 inline-block rounded-sm bg-sunken px-1.5 py-0.5 text-[11px] text-ink-3">{c.materia}</span>}
        </span>
        <ChevronDown size={16} className={`mt-1 shrink-0 text-ink-3 transition-transform ${aberto ? "rotate-180" : ""}`} />
      </button>
      {aberto && (
        <div className="surgir border-t border-line px-4 pb-4 pt-3 text-[14px] leading-relaxed text-ink-2">
          {c.texto.split("\n\n").map((p, i) => <p key={i} className="mb-2.5">{p}</p>)}
          {c.atualizacao && (
            <p className="mt-3 rounded-md border-l-2 border-brass bg-sunken/60 px-3 py-2 text-[13px] text-ink">{c.atualizacao}</p>
          )}
          {c.referencias && <p className="mt-3 text-[11.5px] italic text-ink-3">{c.referencias.split("\n").join(" · ")}</p>}
        </div>
      )}
    </article>
  );
}
