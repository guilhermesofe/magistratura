// Prumo — montar as obras: arraste os itens da apostila para as obras, descreva cada obra e use o preparador.
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ClipboardCopy, Plus, Trash2, Wand2, X } from "lucide-react";
import { lerPreferencia, salvarPreferencia } from "../db";
import { PRONTOS } from "../palacio";
import { itensDaObra, lerRoteiroCompleto } from "../roteiros";
import { aulasDoPalacio, type AulaVista } from "../palacioDb";
import {
  apagarObra, chaveMontagem, criarObra, editarObra, lerMontagem, moverItem, naoUsados, obrasDaGaleria, pedidoParaClaude, pedidoParaGemini, PERGUNTAS, semearObras,
  type Montagem, type ObraMontada,
} from "../montagem";

const limpar = (s: string) => s.replace(/\*\*|`/g, "").replace(/^\d+\.\s*/, "").trim();

export default function MontarObras({ materia: m0, curso: c0, aula: a0, onFechar }: { materia: string; curso: string; aula: number; onFechar: () => void }) {
  // Qualquer apostila: começa pela aula da noite, mas dá para trocar
  const [sel, setSel] = useState({ materia: m0, curso: c0, aula: a0 });
  const { materia, curso, aula } = sel;
  const [todas, setTodas] = useState<AulaVista[]>([]);
  useEffect(() => { aulasDoPalacio().then((a) => setTodas(a.filter((x) => x.aula != null))).catch(() => {}); }, []);
  const chave = chaveMontagem(materia, curso, aula);
  const [m, setM] = useState<Montagem | null>(null);
  const [itens, setItens] = useState<{ topico: string; item: string }[]>([]);
  const [pegando, setPegando] = useState<string | null>(null); // item escolhido por clique (sem arrastar)
  const [preparando, setPreparando] = useState<string | null>(null);
  const [copiado, setCopiado] = useState<"" | "gemini" | "claude">("");
  const [nova, setNova] = useState("");
  const [naGaleria, setNaGaleria] = useState<Map<string, { numero: number; titulo: string }[]>>(new Map());

  useEffect(() => {
    setM(null); setItens([]); setPegando(null);
    lerRoteiroCompleto(materia, curso, aula).then((r) => setItens(r ? itensDaObra(r.texto).map((i) => ({ topico: limpar(i.topico), item: limpar(i.item) })) : [])).catch(() => {});
    const pronto = PRONTOS.find((p) => p.materia === materia && p.curso === curso && p.aula === aula);
    Promise.all([
      lerPreferencia(chave).catch(() => null),
      pronto ? fetch(`/${pronto.galeria}.obras.json`).then((r) => r.json()).catch(() => []) : Promise.resolve([]),
    ]).then(([salvo, numeros]) => {
      const porObra = new Map<string, { numero: number; titulo: string }[]>();
      for (const n of numeros as { numero: number; titulo: string }[]) {
        const [obra, ...resto] = n.titulo.split(" · ");
        porObra.set(obra.trim(), [...(porObra.get(obra.trim()) ?? []), { numero: n.numero, titulo: resto.join(" · ") || n.titulo }]);
      }
      setNaGaleria(porObra);
      setM(semearObras(lerMontagem(salvo), [...obrasDaGaleria(numeros), ...(pronto?.novas ?? [])]));
    });
  }, [chave]);

  const mudar = (novo: Montagem) => { setM(novo); salvarPreferencia(chave, JSON.stringify(novo)).catch(() => {}); };
  const soltar = (destino: string | null, antesDe?: string) => (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    const item = e.dataTransfer.getData("text/plain");
    if (item && m) mudar(moverItem(m, item, destino, antesDe));
  };
  const clicarDestino = (destino: string | null) => { if (pegando && m) { mudar(moverItem(m, pegando, destino)); setPegando(null); } };
  const livres = useMemo(() => (m ? naoUsados(m, itens.map((i) => i.item)) : []), [m, itens]);
  const topicoDe = useMemo(() => new Map(itens.map((i) => [i.item, i.topico])), [itens]);

  const Cartao = ({ texto }: { texto: string }) => (
    <div draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", texto)} onDrop={m ? soltar(m.obras.find((o) => o.itens.includes(texto))?.id ?? null, texto) : undefined}
      onDragOver={(e) => e.preventDefault()} onClick={(e) => {
        e.stopPropagation();
        if (pegando && pegando !== texto && m) { mudar(moverItem(m, pegando, m.obras.find((o) => o.itens.includes(texto))?.id ?? null, texto)); setPegando(null); }
        else setPegando(pegando === texto ? null : texto);
      }}
      className={`cursor-grab rounded border px-2 py-1 text-[12.5px] leading-snug active:cursor-grabbing ${pegando === texto ? "border-brass bg-brass/15" : "border-line bg-paper hover:border-brass"}`}>
      {texto}
    </div>
  );

  const copiar = (qual: "gemini" | "claude", texto: string) =>
    navigator.clipboard.writeText(texto).then(() => { setCopiado(qual); setTimeout(() => setCopiado(""), 2500); }).catch(() => {});
  const prep = m?.obras.find((o) => o.id === preparando) ?? null;
  const nomeAula = `${materia} · ${curso} · aula ${aula}`;

  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col bg-paper">
      <header className="flex items-center gap-3 border-b border-line px-6 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="eyebrow">Montar as obras ·</span>
            <select value={`${materia}|${curso}|${aula}`} onChange={(e) => { const [mm, cc, aa] = e.target.value.split("|"); setSel({ materia: mm, curso: cc, aula: Number(aa) }); }}
              className="max-w-[460px] rounded-md border border-line bg-paper px-2 py-1 text-[13px] outline-none focus:border-brass">
              {!todas.some((t) => t.materia === materia && (t.curso ?? "") === curso && t.aula === aula) && <option value={`${materia}|${curso}|${aula}`}>{nomeAula}</option>}
              {todas.map((t) => <option key={`${t.materia}|${t.curso}|${t.aula}`} value={`${t.materia}|${t.curso ?? ""}|${t.aula}`}>{t.materia} · {t.curso} · aula {t.aula}</option>)}
            </select>
          </div>
          <p className="text-[13px] text-ink-3">Arraste cada item da apostila para uma obra (ou clique no item e depois na obra). Escreva como cada obra vai ser.</p>
        </div>
        <button onClick={onFechar} className="flex items-center gap-1 rounded-md border border-line px-3 py-2 text-[13px]"><X size={14} /> Fechar</button>
      </header>
      {!m ? <div className="grid flex-1 place-items-center text-ink-3">Carregando…</div> : (
        <div className="flex min-h-0 flex-1">
          {/* Apostila */}
          <aside onDragOver={(e) => e.preventDefault()} onDrop={soltar(null)} onClick={() => clicarDestino(null)}
            className="w-[360px] shrink-0 overflow-y-auto border-r border-line bg-surface p-4">
            <div className="eyebrow">Da apostila · {livres.length} sem obra</div>
            {livres.length === 0 && <p className="mt-3 text-[13px] text-ink-3">Tudo já está em alguma obra. 🎉</p>}
            {[...new Set(livres.map((l) => topicoDe.get(l)))].map((t) => (
              <div key={t} className="mt-3">
                <div className="mb-1 text-[12px] font-semibold text-ink-2">{t}</div>
                <div className="grid gap-1.5">{livres.filter((l) => topicoDe.get(l) === t).map((l) => <Cartao key={l} texto={l} />)}</div>
              </div>
            ))}
          </aside>
          {/* Obras */}
          <main className="min-w-0 flex-1 overflow-y-auto p-4">
            <div className="grid gap-4 xl:grid-cols-2">
              {m.obras.map((o) => (
                <section key={o.id} data-obra={o.nome} onDragOver={(e) => e.preventDefault()} onDrop={soltar(o.id)} onClick={() => clicarDestino(o.id)}
                  className={`rounded-lg border bg-surface p-4 ${pegando ? "border-dashed border-brass" : "border-line"}`}>
                  <div className="flex items-center gap-2">
                    <input value={o.nome} onClick={(e) => e.stopPropagation()} onChange={(e) => mudar(editarObra(m, o.id, { nome: e.target.value }))}
                      className="min-w-0 flex-1 bg-transparent font-display text-[19px] outline-none" />
                    <button onClick={(e) => { e.stopPropagation(); setPreparando(o.id); }} className="flex items-center gap-1 rounded-md bg-brand px-2.5 py-1.5 text-[12.5px] font-semibold text-brand-ink"><Wand2 size={13} /> Preparador</button>
                    <button onClick={(e) => { e.stopPropagation(); if (confirm(`Apagar a obra "${o.nome}"? Os itens voltam para a apostila.`)) mudar(apagarObra(m, o.id)); }} title="Apagar obra" className="text-ink-3 hover:text-ink"><Trash2 size={15} /></button>
                  </div>
                  <textarea value={o.descricao} onClick={(e) => e.stopPropagation()} onChange={(e) => mudar(editarObra(m, o.id, { descricao: e.target.value }))}
                    placeholder="Como vai ser esta obra? Escreva a cena do seu jeito…" rows={3}
                    className="mt-2 w-full rounded-md border border-line bg-paper p-2.5 text-[14px] outline-none focus:border-brass" />
                  {(naGaleria.get(o.nome)?.length ?? 0) > 0 && (
                    <details className="mt-2 text-[12.5px] text-ink-3" onClick={(e) => e.stopPropagation()}>
                      <summary className="cursor-pointer">Já na galeria: {naGaleria.get(o.nome)!.length} números</summary>
                      <ol className="mt-1 grid gap-0.5 pl-1">{naGaleria.get(o.nome)!.map((n) => <li key={n.numero}><span className="tabular-nums">{n.numero}.</span> {n.titulo}</li>)}</ol>
                    </details>
                  )}
                  <div data-solta className="mt-2 grid min-h-[44px] gap-1.5 rounded-md bg-sunken/50 p-2">
                    {o.itens.length === 0 && <p className="text-center text-[12.5px] text-ink-3">Solte aqui os itens desta obra</p>}
                    {o.itens.map((t, i) => <div key={t} className="flex gap-1.5"><span className="w-5 pt-1.5 text-right text-[12px] tabular-nums text-ink-3">{i + 1}</span><div className="flex-1"><Cartao texto={t} /></div></div>)}
                  </div>
                </section>
              ))}
              <form onSubmit={(e) => { e.preventDefault(); mudar(criarObra(m, nova)); setNova(""); }} className="flex items-center gap-2 rounded-lg border border-dashed border-line p-4">
                <input value={nova} onChange={(e) => setNova(e.target.value)} placeholder="Nome da obra nova (ex.: A Justiça, de Ceschiatti)" className="min-w-0 flex-1 rounded-md border border-line bg-paper px-3 py-2 text-[14px] outline-none focus:border-brass" />
                <button className="flex items-center gap-1 rounded-md border border-line px-3 py-2 text-[13px]"><Plus size={14} /> Criar obra</button>
              </form>
            </div>
          </main>
        </div>
      )}
      {prep && m && (
        <div className="fixed inset-0 z-[60] grid place-items-center bg-black/40 p-4" onClick={() => setPreparando(null)}>
          <div className="max-h-[90vh] w-[min(720px,100%)] overflow-auto rounded-xl border border-line bg-surface p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <div className="eyebrow">Preparador da obra</div>
                <h3 className="font-display text-[22px]">{prep.nome}</h3>
                <p className="text-[13px] text-ink-3">Responda do seu jeito, curto. Uma pergunta de cada vez organiza a cena.</p>
              </div>
              <button onClick={() => setPreparando(null)} className="text-ink-3 hover:text-ink"><X size={18} /></button>
            </div>
            {prep.itens.length > 0 && (
              <div className="mt-3 rounded-md bg-sunken/60 p-3 text-[13px]">
                <div className="font-semibold">O que esta obra guarda:</div>
                <ol className="mt-1 list-decimal pl-5">{prep.itens.map((t) => <li key={t}>{t}</li>)}</ol>
              </div>
            )}
            <div className="mt-4 grid gap-4">
              {PERGUNTAS.map((q, i) => (
                <label key={q.id} className="block">
                  <span className="text-[14.5px] font-semibold">{i + 1}. {q.pergunta}</span>
                  <textarea rows={2} value={prep.guia?.[q.id] ?? ""} placeholder={`Ex.: ${q.exemplo}`}
                    onChange={(e) => mudar(editarObra(m, prep.id, { guia: { ...prep.guia, [q.id]: e.target.value } }))}
                    className="mt-1 w-full rounded-md border border-line bg-paper p-2.5 text-[14px] outline-none focus:border-brass" />
                </label>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button onClick={() => copiar("gemini", pedidoParaGemini(prep, nomeAula)).then(() => openUrl("https://gemini.google.com/app").catch(() => window.open("https://gemini.google.com/app", "_blank")))}
                className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink"><ClipboardCopy size={14} /> {copiado === "gemini" ? "Copiado! No Gemini, aperte Ctrl+V" : "Copiar e abrir o Gemini"}</button>
              <button onClick={() => copiar("claude", pedidoParaClaude(prep, nomeAula))}
                className="flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-[13px] text-ink-2"><ClipboardCopy size={14} /> {copiado === "claude" ? "Copiado! Cole no chat do Claude" : "Pedir ajuda ao Claude"}</button>
              <span className="text-[12.5px] text-ink-3">Tudo é salvo sozinho.</span>
            </div>
          </div>
        </div>
      )}
    </div>, document.body);
}

export type { ObraMontada };
