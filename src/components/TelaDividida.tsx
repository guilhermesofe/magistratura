import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { Gavel, GraduationCap, ListChecks, X } from "lucide-react";
import { itemFilaPorId, lerPreferencia, salvarPreferencia, type ItemFila } from "../db";
import { SITES, destino, type IdSite } from "../sites";
import { CHAVE_MODELO } from "./SitesContas";
import { VagaDoVade, type CasaDoVade } from "./VadeVivo";
import BotaoVadeMecum from "./BotaoVadeMecum";
import { BARRA } from "../divisoes";

/** O que pode abrir ao lado da apostila. A apostila é sempre o 1º quadro; no máximo 4 quadros. */
export type IdPainel = "vademecum" | IdSite;
export const MAX_QUADROS = 4;

const ROTULO: Record<IdPainel, string> = { vademecum: "Vade Mecum", g7: "G7 Jurídico", dizer: "Dizer o Direito", qconcursos: "Qconcursos" };
const ICONE = { g7: GraduationCap, dizer: Gavel, qconcursos: ListChecks } as const;

/**
 * Grade da tela dividida: 2 quadros lado a lado; 3 com a apostila à esquerda e dois empilhados à direita; 4 em 2 × 2.
 * Entre as partes ficam as barras de arrastar; os tamanhos vêm das variáveis de src/divisoes.ts.
 */
export function grade(n: number): React.CSSProperties {
  const duas = (v: string) => `calc((100% - ${BARRA}px) * var(${v})) ${BARRA}px minmax(0,1fr)`;
  return { gridTemplateColumns: n <= 1 ? "minmax(0,1fr)" : duas("--lado"), gridTemplateRows: n <= 2 ? "minmax(0,1fr)" : duas("--linha") };
}
/** Lugar de cada quadro na grade (0 = apostila), já contando as barras. */
export function lugar(i: number, n: number): React.CSSProperties {
  if (n <= 1) return {};
  if (n === 2) return { gridColumn: i ? 3 : 1, gridRow: 1 };
  if (n === 3) return i ? { gridColumn: 3, gridRow: i === 1 ? 1 : 3 } : { gridColumn: 1, gridRow: "1 / -1" };
  return { gridColumn: i % 2 ? 3 : 1, gridRow: i < 2 ? 1 : 3 };
}

/** Barra entre duas partes da tela: arraste para mudar o tamanho; dois cliques deixam as partes iguais. */
export function BarraDeDividir({ deitada, onArrastar, onSoltar, onIguais, className = "", style }: {
  deitada?: boolean; /** ponto do mouse, já descontado onde a barra foi pega */ onArrastar: (x: number, y: number) => void; onSoltar: () => void; onIguais: () => void; className?: string; style?: React.CSSProperties;
}) {
  const pega = useRef<{ dx: number; dy: number; andou: boolean } | null>(null);
  const fim = () => { if (pega.current?.andou) onSoltar(); pega.current = null; };
  return (
    <div role="separator" aria-orientation={deitada ? "horizontal" : "vertical"} title="Arraste para mudar o tamanho · dois cliques: partes iguais" data-barra style={{ touchAction: "none", ...style }}
      onPointerDown={(e) => { if (e.button) return; e.preventDefault(); e.stopPropagation(); const b = e.currentTarget.getBoundingClientRect(); pega.current = { dx: e.clientX - b.left, dy: e.clientY - b.top, andou: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={(e) => { const p = pega.current; if (!p) return; p.andou = true; onArrastar(e.clientX - p.dx, e.clientY - p.dy); }}
      onPointerUp={fim} onPointerCancel={fim} onLostPointerCapture={fim} onDoubleClick={onIguais}
      className={`group z-40 shrink-0 select-none place-items-center bg-line hover:bg-brass/60 active:bg-brass ${deitada ? "cursor-row-resize" : "cursor-col-resize"} ${className || "grid"}`}>
      <span className={`rounded-full bg-ink-3 group-hover:bg-ink ${deitada ? "h-[3px] w-10" : "h-10 w-[3px]"}`} />
    </div>
  );
}

export function alternar(lista: IdPainel[], p: IdPainel): IdPainel[] {
  if (lista.includes(p)) return lista.filter((x) => x !== p);
  return lista.length + 1 >= MAX_QUADROS ? lista : [...lista, p];
}

/** Botões da barra da apostila: cada um abre ou fecha o seu quadro. */
export function BotoesPaineis({ abertos, onAlternar, so }: { abertos: IdPainel[]; onAlternar: (p: IdPainel) => void; /** só estes botões */ so?: IdPainel[] }) {
  const cheio = abertos.length + 1 >= MAX_QUADROS;
  return (
    <>
      {(!so || so.includes("vademecum")) && <BotaoVadeMecum onClick={() => onAlternar("vademecum")} ativo={abertos.includes("vademecum")} />}
      {(["g7", "dizer", "qconcursos"] as const).filter((id) => !so || so.includes(id)).map((id) => {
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
export function Quadro({ id, itemId, vade, onFechar, style }: { id: IdPainel; vade: CasaDoVade; itemId: number; style?: React.CSSProperties; onFechar: () => void }) {
  return (
    <div data-quadro style={style} className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-paper">
      <div className="flex items-center gap-2 border-b border-line px-3 py-1.5">
        <span className="eyebrow flex-1 text-brass">{ROTULO[id]}</span>
        {id === "g7" && <BotoesVideo onFlutuar={onFechar} />}
        <button onClick={onFechar} aria-label={`Fechar ${ROTULO[id]}`} className="grid h-6 w-6 place-items-center rounded text-ink-3 hover:bg-sunken hover:text-ink"><X size={14} /></button>
      </div>
      <div className="min-h-0 flex-1">
        {id === "vademecum" ? <VagaDoVade casa={vade} /> : <SiteEmbutido id={id} itemId={itemId} />}
      </div>
    </div>
  );
}

/**
 * O site roda num webview próprio, colocado pelo app exatamente sobre este espaço
 * (sites como o Qconcursos não aceitam ficar dentro de um iframe).
 */
// Quem está usando o painel de cada site agora: ao passar o G7 da tela cheia para a caixinha flutuante,
// o painel é o mesmo; quem saiu só fecha se ninguém tiver pegado o painel depois
const donoDoPainel: Partial<Record<IdSite, number>> = {};
let proximoDono = 0;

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
    const eu = ++proximoDono;
    donoDoPainel[id] = eu;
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
    window.addEventListener("prumo:reposicionar", posicionar); // a caixa foi arrastada (vídeo flutuante)
    return () => {
      window.removeEventListener("scroll", posicionar, true);
      window.removeEventListener("prumo:reposicionar", posicionar);
      window.clearInterval(relogio);
      obs.disconnect();
      window.removeEventListener("resize", posicionar);
      guardar().finally(() => { if (donoDoPainel[id] === eu) invoke("fechar_painel_site", { id }).catch(() => {}); });
    };
  }, [id, url]);

  return (
    <div ref={caixa} className="grid h-full place-items-center bg-surface text-[13px] text-ink-3">
      {erro ? `Não foi possível abrir o ${SITES[id].nome}: ${erro}` : `Abrindo ${SITES[id].nome}…`}
    </div>
  );
}

/** Abre o G7 numa janela própria, sempre por cima de tudo (dentro e fora do Prumo), na página em que você estava. */
export async function flutuarG7() {
  const url = (await invoke<string | null>("endereco_do_painel", { id: "g7" }).catch(() => null))
    ?? (await lerPreferencia("site.g7.ultimo").catch(() => null)) ?? SITES.g7.inicio;
  await invoke("video_fora", { url });
}

/** Botão do G7: vídeo flutuante, numa janela sempre por cima (arraste para qualquer canto da tela). */
export function BotoesVideo({ onFlutuar }: { onFlutuar?: () => void }) {
  if (!onFlutuar) return null;
  return (
    <button onClick={async () => { await flutuarG7().catch(() => {}); onFlutuar(); }}
      title="Vídeo numa janela sempre por cima de tudo; a tela cheia do player fica só dentro dela"
      className="rounded border border-line px-2 py-0.5 text-[11.5px] text-ink-2 hover:border-brass hover:text-ink">
      Flutuar
    </button>
  );
}

/** G7 numa caixinha que você arrasta para qualquer canto e redimensiona. */
export function VideoFlutuante() {
  const [aberto, setAberto] = useState(false);
  const [caixa, setCaixa] = useState(() => {
    try { return JSON.parse(localStorage.getItem("video.caixa") ?? "") as { x: number; y: number; w: number; h: number }; }
    catch { return { x: window.innerWidth - 500, y: window.innerHeight - 330, w: 480, h: 300 }; }
  });
  useEffect(() => {
    const abrir = () => setAberto(true);
    window.addEventListener("prumo:flutuar", abrir);
    return () => window.removeEventListener("prumo:flutuar", abrir);
  }, []);
  function arrastar(e: React.PointerEvent, modo: "mover" | "tamanho") {
    e.preventDefault();
    const x0 = e.clientX, y0 = e.clientY, c0 = caixa;
    const mover = (ev: PointerEvent) => {
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      const n = modo === "mover"
        ? { ...c0, x: Math.max(0, Math.min(window.innerWidth - 120, c0.x + dx)), y: Math.max(0, Math.min(window.innerHeight - 60, c0.y + dy)) }
        : { ...c0, w: Math.max(240, c0.w + dx), h: Math.max(160, c0.h + dy) };
      setCaixa(n);
      try { localStorage.setItem("video.caixa", JSON.stringify(n)); } catch { /* sem armazenamento */ }
      window.requestAnimationFrame(() => window.dispatchEvent(new Event("prumo:reposicionar")));
    };
    const soltar = () => { window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", soltar); };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
  }
  if (!aberto) return null;
  return (
    <div className="fixed z-[60] flex flex-col rounded-md border border-brass bg-black shadow-2xl" style={{ left: caixa.x, top: caixa.y, width: caixa.w, height: caixa.h + 26 }}>
      <div onPointerDown={(e) => arrastar(e, "mover")} className="flex h-[26px] cursor-move select-none items-center gap-2 bg-ink px-2 text-[11.5px] text-paper">
        <span className="flex-1">⠿ G7 — arraste para mover</span>
        <button onPointerDown={(e) => e.stopPropagation()} title="Abre o G7 numa janela própria, sempre por cima de tudo (fora do Prumo)"
          onClick={async () => {
            const url = (await invoke<string | null>("endereco_do_painel", { id: "g7" }).catch(() => null)) ?? SITES.g7.inicio;
            await invoke("video_fora", { url }).then(() => setAberto(false)).catch(() => {});
          }}
          className="rounded border border-paper/40 px-1.5 leading-[18px] hover:border-brass hover:text-brass">Fora do Prumo</button>
        <button onPointerDown={(e) => e.stopPropagation()} onClick={() => setAberto(false)} aria-label="Fechar vídeo" className="px-1 hover:text-brass"><X size={13} /></button>
      </div>
      <div className="min-h-0 flex-1"><SiteEmbutido id="g7" /></div>
      <div onPointerDown={(e) => arrastar(e, "tamanho")} title="Arraste para mudar o tamanho"
        className="absolute -bottom-3 -right-3 z-10 h-6 w-6 cursor-nwse-resize rounded-full border-2 border-paper bg-brass" />
    </div>
  );
}
