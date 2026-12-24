import { useCallback, useEffect, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { openPath } from "@tauri-apps/plugin-opener";
import { Plus, Trash2 } from "lucide-react";
import { anexarArquivo, caminhoArquivo, lerArquivo, listarArquivos, removerArquivo, type Arquivo } from "../db";
import { MATERIAL } from "../materiais";
import { EXTENSOES } from "../nomes";
import Visualizador from "./Visualizador";

/** Apostila, slide, contos, músicas e imagens guardados no Prumo para uma aula. */
export default function MaterialDaAula({ itemId, titulo, onErro, abrirPrimeiro = false, semTitulo }: {
  itemId: number; titulo: string; onErro: (e: string) => void; abrirPrimeiro?: boolean; semTitulo?: boolean;
}) {
  const [arquivos, setArquivos] = useState<Arquivo[] | null>(null);
  const [aberto, setAberto] = useState<Arquivo | null>(null);
  const [confirmar, setConfirmar] = useState<number | null>(null);

  const recarregar = useCallback(async () => {
    try {
      const lista = await listarArquivos(itemId);
      setArquivos(lista);
      return lista;
    } catch (e) {
      onErro(String(e));
      return [];
    }
  }, [itemId, onErro]);

  useEffect(() => {
    recarregar().then((lista) => {
      if (abrirPrimeiro && lista[0]) setAberto(lista[0]);
    });
  }, [recarregar, abrirPrimeiro]);

  async function adicionar() {
    try {
      const escolhidos = await open({ multiple: true, filters: [{ name: "Material de estudo", extensions: EXTENSOES }] });
      if (!escolhidos) return;
      for (const caminho of escolhidos) await anexarArquivo(itemId, caminho);
      await recarregar();
    } catch (e) {
      onErro(String(e));
    }
  }

  async function remover(a: Arquivo) {
    try {
      await removerArquivo(a);
      setConfirmar(null);
      await recarregar();
    } catch (e) {
      onErro(String(e));
    }
  }

  const abrirFora = (a: Arquivo) => caminhoArquivo(a).then(openPath).catch((e) => onErro(String(e)));
  const carregar = useCallback(() => (aberto ? lerArquivo(aberto) : Promise.reject("nenhum arquivo")), [aberto]);

  return (
    <div className={semTitulo ? "mt-3" : "mt-8"}>
      {!semTitulo && <div className="eyebrow mb-3">Material da aula</div>}
      <ul className="overflow-hidden rounded-md border border-line bg-surface">
        {arquivos?.map((a) => {
          const { rotulo, Icone } = MATERIAL[a.tipo];
          return (
            <li key={a.id} className="flex items-center gap-3 border-b border-line px-4 py-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-sunken text-ink-2"><Icone size={17} strokeWidth={1.75} /></span>
              <button onClick={() => setAberto(a)} className="min-w-0 flex-1 text-left">
                <span className="block text-[14px] font-medium">{rotulo}</span>
                <span className="block truncate text-[12px] text-ink-3">{a.nome_original}</span>
              </button>
              {confirmar === a.id ? (
                <span className="flex items-center gap-2 text-[12.5px]">
                  <span className="text-ink-3">Remover do Prumo?</span>
                  <button onClick={() => remover(a)} className="font-semibold text-q1">Remover</button>
                  <button onClick={() => setConfirmar(null)} className="text-ink-3 hover:text-ink">Cancelar</button>
                </span>
              ) : (
                <>
                  <button onClick={() => setAberto(a)} className="rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink hover:opacity-90">
                    {a.tipo === "musica" ? "Ouvir" : "Abrir aqui"}
                  </button>
                  <button onClick={() => abrirFora(a)} className="rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
                    Abrir fora
                  </button>
                  <button onClick={() => setConfirmar(a.id)} className="grid h-8 w-8 place-items-center rounded-md text-ink-3 hover:text-q1" aria-label={`Remover ${a.nome_original}`}>
                    <Trash2 size={15} />
                  </button>
                </>
              )}
            </li>
          );
        })}
        {arquivos?.length === 0 && (
          <li className="border-b border-line px-4 py-4 text-[13px] text-ink-3">Nenhum material guardado para esta aula ainda.</li>
        )}
        <li>
          <button onClick={adicionar} className="flex w-full items-center gap-2 px-4 py-3 text-[13px] font-medium text-ink-2 hover:bg-sunken/50 hover:text-ink">
            <Plus size={15} /> Adicionar material (PDF, conto, música, imagem)
          </button>
        </li>
      </ul>

      {aberto && (
        <Visualizador arquivo={aberto} titulo={titulo} carregar={carregar} onAbrirFora={() => abrirFora(aberto)} onFechar={() => setAberto(null)} />
      )}
    </div>
  );
}
