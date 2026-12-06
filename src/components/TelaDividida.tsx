import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Gavel, GraduationCap, ListChecks, X } from "lucide-react";
import { itemFilaPorId, lerPreferencia, salvarPreferencia, type ItemFila } from "../db";
import { SITES, destino, type IdSite } from "../sites";
import { CHAVE_MODELO } from "./SitesContas";
import VadeMecum from "./VadeMecum";
import BotaoVadeMecum from "./BotaoVadeMecum";

/** O que pode abrir ao lado da apostila. A apostila é sempre o 1º quadro; no máximo 4 quadros. */
export type IdPainel = "vademecum" | IdSite;
export const MAX_QUADROS = 4;

const ROTULO: Record<IdPainel, string> = { vademecum: "Vade Mecum", g7: "G7 Jurídico", dizer: "Dizer o Direito", qconcursos: "Qconcursos" };
const ICONE = { g7: GraduationCap, dizer: Gavel, qconcursos: ListChecks } as const;

/**
 * Grade da tela dividida, como no ajuste de janelas do Windows:
 * 2 quadros meio a meio; 3 com a apostila à esquerda e dois empilhados à direita; 4 em 2 × 2.
 */
export function grade(n: number): React.CSSProperties {
  if (n <= 1) return { gridTemplateColumns: "minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr)" };
  if (n === 2) return { gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr)" };
  return { gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)", gridTemplateRows: "minmax(0,1fr) minmax(0,1fr)" };
}

export function alternar(lista: IdPainel[], p: IdPainel): IdPainel[] {
  if (lista.includes(p)) return lista.filter((x) => x !== p);
  return lista.length + 1 >= MAX_QUADROS ? lista : [...lista, p];
}

/** Botões da barra da apostila: cada um abre ou fecha o seu quadro. */
export function BotoesPaineis({ abertos, onAlternar }: { abertos: IdPainel[]; onAlternar: (p: IdPainel) => void }) {
  const cheio = abertos.length + 1 >= MAX_QUADROS;
  return (
    <>
      <BotaoVadeMecum onClick={() => onAlternar("vademecum")} ativo={abertos.includes("vademecum")} />
      {(["g7", "dizer", "qconcursos"] as const).map((id) => {
        const Icone = ICONE[id];
        const ativo = abertos.includes(id);
        return (
          <button key={id} onClick={() => onAlternar(id)} disabled={cheio && !ativo}
            title={cheio && !ativo ? "Máximo de 4 quadros: feche um para abrir outro" : `${ROTULO[id]} ao lado da apostila`}
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12.5px] hover:border-brass hover:text-ink disabled:opacity-40 ${ativo ? "border-brass bg-brass/15 text-ink" : "border-line text-ink-2"}`}>
            <Icone size={13} /> {ROTULO[id]}
          </button>
        );
      })}
    </>
  );
}

/** Um quadro da tela dividida: barra com o nome e o X, e o conteúdo. */
export function Quadro({ id, itemId, onFechar }: { id: IdPainel; itemId: number; onFechar: () => void }) {
  return (
    <div data-quadro className="flex min-h-0 min-w-0 flex-col bg-paper">
      <div className="flex items-center gap-2 border-b border-line px-3 py-1.5">
        <span className="eyebrow flex-1 text-brass">{ROTULO[id]}</span>
        <button onClick={onFechar} aria-label={`Fechar ${ROTULO[id]}`} className="grid h-6 w-6 place-items-center rounded text-ink-3 hover:bg-sunken hover:text-ink"><X size={14} /></button>
      </div>
      <div className="min-h-0 flex-1">
        {id === "vademecum" ? <VadeMecum embutido /> : <SiteEmbutido id={id} itemId={itemId} />}
      </div>
    </div>
  );
}

/**
 * O site roda num webview próprio, colocado pelo app exatamente sobre este espaço
 * (sites como o Qconcursos não aceitam ficar dentro de um iframe).
 */
export function SiteEmbutido({ id, itemId }: { id: IdSite; itemId?: number }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const item: ItemFila | null = itemId == null ? null : await itemFilaPorId(itemId).catch(() => null);
      // Sem aula específica: reabre a última página em que você estava nesse site (ex.: a aula no G7)
      setUrl(item ? destino(id, item, await lerPreferencia(CHAVE_MODELO(id)).catch(() => null))
        : (await lerPreferencia(`site.${id}.ultimo`).catch(() => null)) ?? SITES[id].inicio);
    })();
  }, [id, itemId]);

  useEffect(() => {
    const el = caixa.current;
    if (!el || !url) return;
    const posicionar = () => {
      const r = el.getBoundingClientRect();
      invoke("painel_site", { id, url, x: r.left, y: r.top, largura: r.width, altura: r.height }).catch((e) => setErro(String(e)));
    };
    posicionar();
    // Guarda a página atual a cada 10 s, para reabrir nela da próxima vez
    const guardar = () => invoke<string | null>("endereco_do_painel", { id }).then((u) => {
      if (!u) return;
      const end = new URL(u);
      // A página inicial pública não conta: guarda só quando você já está dentro (área do aluno, aula…)
      if (end.hostname.endsWith(SITES[id].dominio) && end.pathname.replace(/\/+$/, "") !== "") salvarPreferencia(`site.${id}.ultimo`, u).catch(() => {});
    }).catch(() => {});
    const relogio = window.setInterval(guardar, 3000);
    const obs = new ResizeObserver(posicionar);
    obs.observe(el);
    window.addEventListener("resize", posicionar);
    window.addEventListener("scroll", posicionar, true); // a página rolou: o site acompanha
    return () => {
      window.removeEventListener("scroll", posicionar, true);
      window.clearInterval(relogio);
      obs.disconnect();
      window.removeEventListener("resize", posicionar);
      guardar().finally(() => invoke("fechar_painel_site", { id }).catch(() => {}));
    };
  }, [id, url]);

  return (
    <div ref={caixa} className="grid h-full place-items-center bg-surface text-[13px] text-ink-3">
      {erro ? `Não foi possível abrir o ${SITES[id].nome}: ${erro}` : `Abrindo ${SITES[id].nome}…`}
    </div>
  );
}
