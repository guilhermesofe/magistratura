import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlarmClock, ChevronLeft, ChevronRight, FileText, Hammer, LayoutGrid, X } from "lucide-react";
import MontarObras from "./MontarObras";
import { lerPreferencia, salvarPreferencia } from "../db";
import { separar } from "../palacio";
import { aulasDoPalacio, type AulaVista } from "../palacioDb";
import { itensDaObra, lerRoteiro, type ItemObra } from "../roteiros";

const INICIO = 20 * 60 + 30, AVISO = 21 * 60 + 20, FIM = 21 * 60 + 30;
export function fase(min: number) {
  if (min < INICIO) return "antes";
  if (min < AVISO) return "obra";
  if (min < FIM) return "aviso";
  if (min < FIM + 30) return "parar";
  return "depois";
}

/** Obra da noite (20h30–21h30): a 1ª aula da fila; um item do roteiro por vez, na ordem da apostila; avisa às 21h20 e às 21h30. */
export default function ObraDaNoite() {
  const [obra, setObra] = useState<AulaVista | null>(null);
  const [roteiro, setRoteiro] = useState<{ texto: string; revisado: boolean } | null>(null);
  const [aberto, setAberto] = useState(false);
  const [montando, setMontando] = useState(false);
  const [pos, setPos] = useState(0);
  const chave = obra ? `palacio.obra.${obra.materia}|${obra.curso}|${obra.aula}` : null;
  useEffect(() => { if (chave) lerPreferencia(chave).then((v) => setPos(Number(v) || 0)).catch(() => {}); }, [chave]);
  const irPara = (n: number) => { setPos(n); if (chave) salvarPreferencia(chave, String(n)).catch(() => {}); };
  const agoraMin = () => new Date().getHours() * 60 + new Date().getMinutes();
  const [min, setMin] = useState(agoraMin());
  useEffect(() => { const t = setInterval(() => setMin(agoraMin()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    aulasDoPalacio().then((a) => {
      const o = separar(a).construir[0] ?? null;
      setObra(o);
      if (o?.aula != null) lerRoteiro(o.materia, o.curso, o.aula).then(setRoteiro).catch(() => {});
    }).catch(() => {});
  }, []);
  if (!obra) return null;
  const f = fase(min);
  const itens = roteiro ? itensDaObra(roteiro.texto) : [];
  const atual = itens[pos];
  const aviso = f === "aviso" ? "Faltam 10 min: feche a sala em que está e anote onde parou." : f === "parar" ? "21h30: hora de parar. Amanhã você continua daqui." : null;

  return (
    <section className={`mb-8 rounded-lg border p-5 ${aviso ? "border-brass bg-brass/10" : "border-line bg-surface"}`}>
      <div className="flex flex-wrap items-center gap-3">
        <Hammer size={24} className="shrink-0 text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Obra da noite · 20h30–21h30 · avisos às 21h20 e 21h30</div>
          <h2 className="mt-1 font-display text-[22px]">{obra.materia} <span className="text-ink-3">· {obra.curso} · aula {obra.aula}</span></h2>
          <p className="mt-0.5 text-[12.5px] text-ink-3">{obra.titulo.replace(/^Aula \d+ · /, "")}</p>
          {aviso && <p className="mt-2 flex items-center gap-1.5 text-[14px] font-semibold"><AlarmClock size={15} className="text-brass" /> {aviso}</p>}
        </div>
        <button onClick={() => setMontando(true)} disabled={obra.aula == null}
          className="flex items-center gap-1.5 rounded-md border border-line px-3.5 py-2 text-[13px] font-semibold text-ink-2 hover:border-brass disabled:opacity-50">
          <LayoutGrid size={14} /> Montar obras
        </button>
        <button onClick={() => setAberto(true)} disabled={!roteiro}
          className={`flex items-center gap-1.5 rounded-md px-3.5 py-2 text-[13px] font-semibold ${f === "obra" ? "bg-brand text-brand-ink" : "border border-line text-ink-2 hover:border-brass"} disabled:opacity-50`}>
          <FileText size={14} /> {roteiro ? "Ver roteiro" : "Roteiro em preparo"}
        </button>
      </div>
      {itens.length > 0 && (
        <div className="mt-4 rounded-md border border-line bg-paper p-4">
          {atual ? (
            <>
              <div className="flex items-center justify-between text-[11.5px] uppercase tracking-wide text-ink-3">
                <span>Construa agora · item {pos + 1} de {itens.length}</span>
                <span>{atual.topico !== atual.item ? atual.topico : ""}</span>
              </div>
              <p className="mt-2 font-display text-[20px] leading-snug">{atual.item}</p>
              <div className="mt-3 h-1.5 rounded-full bg-sunken"><div className="h-1.5 rounded-full bg-brass" style={{ width: `${(pos / itens.length) * 100}%` }} /></div>
              <div className="mt-3 flex justify-between gap-2">
                <button onClick={() => irPara(Math.max(0, pos - 1))} disabled={pos === 0} className="flex items-center gap-1 rounded-md border border-line px-3 py-2 text-[13px] disabled:opacity-40"><ChevronLeft size={14} /> Anterior</button>
                <button onClick={() => irPara(pos + 1)} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink">Terminei, próximo <ChevronRight size={14} /></button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <p className="font-display text-[20px]">Obra desta aula terminada!</p>
              <p className="mt-1 text-[13px] text-ink-3">Me avise no chat para eu marcar a aula como pronta no palácio.</p>
              <button onClick={() => irPara(itens.length - 1)} className="mt-3 rounded-md border border-line px-3 py-2 text-[13px]">Voltar ao último item</button>
            </div>
          )}
        </div>
      )}
      {montando && obra.aula != null && <MontarObras materia={obra.materia} curso={obra.curso ?? ""} aula={obra.aula} onFechar={() => setMontando(false)} />}
      {aberto && roteiro && createPortal(
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => setAberto(false)}>
          <div className="max-h-[85vh] w-[min(760px,100%)] overflow-auto rounded-xl border border-line bg-surface p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1 eyebrow">{roteiro.revisado ? "Roteiro revisado" : "Roteiro automático (rascunho)"}</div>
              <button onClick={() => setAberto(false)} title="Fechar" className="text-ink-3 hover:text-ink"><X size={18} /></button>
            </div>
<RoteiroOrganizado texto={roteiro.texto} itens={itens} pos={pos} onIr={(n) => { irPara(n); setAberto(false); }} />
          </div>
        </div>, document.body)}
    </section>
  );
}

/** Tira a marcação de texto (**, `, #) e as notas técnicas (nomes de arquivo). */
const limpar = (l: string) => l.replace(/\*\*|`/g, "").replace(/^#+\s*/, "").trim();
const tecnica = (l: string) => /\.(?:json|md)\b|public\/|roteiro completo/i.test(l);

/** Roteiro em blocos: cada obra com seus números; feitos apagados, o atual em destaque; clique para ir ao item. */
function RoteiroOrganizado({ texto, itens, pos, onIr }: { texto: string; itens: ItemObra[]; pos: number; onIr: (n: number) => void }) {
  const linhas = texto.split("\n");
  const titulo = limpar(linhas.find((l) => l.startsWith("# ")) ?? "");
  const iPrimeiro = linhas.findIndex((l) => /^#{2,3}\s/.test(l));
  const intro = linhas.slice(1, iPrimeiro < 0 ? 0 : iPrimeiro).map(limpar).filter((l) => l && !tecnica(l) && !/^plano:/i.test(l));
  const grupos: { topico: string; itens: { item: string; n: number }[] }[] = [];
  itens.forEach((it, n) => {
    const g = grupos[grupos.length - 1];
    if (g && g.topico === it.topico) g.itens.push({ item: it.item, n });
    else grupos.push({ topico: it.topico, itens: [{ item: it.item, n }] });
  });
  return (
    <div className="mt-2">
      {titulo && <h3 className="font-display text-[22px] leading-snug">{titulo}</h3>}
      {intro.length > 0 && (
        <div className="mt-2 grid gap-0.5 text-[13.5px] text-ink-2">
          {intro.map((l, i) => <p key={i} className={l.startsWith("- ") ? "pl-3" : ""}>{l.replace(/^- /, "• ")}</p>)}
        </div>
      )}
      <div className="mt-3 text-[13px] text-ink-3">{Math.min(pos, itens.length)} de {itens.length} feitos · clique num item para ir até ele</div>
      <div className="mt-2 grid gap-3">
        {grupos.map((g, gi) => {
          const [obra, assunto] = limpar(g.topico).split(/\s+·\s+/);
          const feitos = g.itens.every((x) => x.n < pos);
          return (
            <div key={gi} className={`rounded-lg border p-3 ${g.itens.some((x) => x.n === pos) ? "border-brass bg-brass/5" : "border-line"} ${feitos ? "opacity-55" : ""}`}>
              <div className="font-display text-[17px]">{obra}{assunto && <span className="text-ink-3"> · {assunto}</span>}{feitos && <span className="ml-2 text-[12px] text-brass">✓ pronto</span>}</div>
              <ol className="mt-1.5 grid gap-1">
                {g.itens.map(({ item, n }) => (
                  <li key={n}>
                    <button onClick={() => onIr(n)} className={`flex w-full gap-2 rounded px-1.5 py-1 text-left text-[14px] hover:bg-sunken ${n === pos ? "bg-brass/15 font-semibold" : ""}`}>
                      <span className={`w-5 shrink-0 text-right tabular-nums ${n < pos ? "text-brass" : "text-ink-3"}`}>{n < pos ? "✓" : n === pos ? "▶" : n + 1}</span>
                      <span className={n < pos ? "text-ink-3 line-through decoration-ink-3/40" : ""}>{limpar(item)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </div>
  );
}
