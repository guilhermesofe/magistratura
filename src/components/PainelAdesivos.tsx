// Painel com o banco de adesivos: busca em português, assuntos e figuras. Clicar (ou arrastar) pega o adesivo; soltar na obra cola.
import { perguntar } from "../perguntar";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { bancoDeAdesivos, buscarAdesivos, figura, importarAdesivo, MINHAS, tirarMeu, type ItemAdesivo } from "../adesivos";

const LEVA = 80; // figuras por vez (o resto aparece ao rolar)
export function PainelAdesivos({ onPegar, onFechar, dica = "Clique num adesivo e depois na obra (ou arraste até ela)." }: { dica?: string; onPegar: (x: ItemAdesivo, e: React.PointerEvent) => void; onFechar: () => void }) {
  const [itens, setItens] = useState<ItemAdesivo[] | null>(null), [erro, setErro] = useState(false);
  const [busca, setBusca] = useState(""), [cat, setCat] = useState("Dinheiro"), [qtd, setQtd] = useState(LEVA);
  useEffect(() => { let vivo = true; bancoDeAdesivos().then((l) => { if (vivo) setItens(l); }).catch(() => { if (vivo) setErro(true); }); return () => { vivo = false; }; }, []);
  useEffect(() => setQtd(LEVA), [busca, cat]);
  // figurinhas do usuário: escolher imagens do computador (várias de uma vez)
  const arquivos = useRef<HTMLInputElement>(null), [aviso, setAviso] = useState("");
  const recarregar = () => bancoDeAdesivos().then(setItens).catch(() => setErro(true));
  const importar = async (l: File[]) => { if (!l.length) return; const ruins: string[] = [];
    for (const [i, f] of l.entries()) { setAviso(`Importando ${i + 1} de ${l.length}…`); await importarAdesivo(f).catch((e) => { console.error("figurinha", e); ruins.push(f.name); }); }
    setAviso(ruins.length ? `Não consegui abrir: ${ruins.join(", ")}. Use PNG, JPG ou WebP.` : ""); setBusca(""); setCat(MINHAS); await recarregar(); };
  const cats = useMemo(() => { const c = [...new Set((itens ?? []).filter((x) => !x.u && !x.fora).map((x) => x.c))]; return ["Dinheiro", "Direito", "Empresa", "Palavras", "Marcas", ...c.filter((x) => !["Dinheiro", "Direito", "Empresa", "Palavras", "Marcas"].includes(x))]; }, [itens]);
  const mats = useMemo(() => [...new Set((itens ?? []).flatMap((x) => x.m ?? []))].sort((a, b) => a.localeCompare(b, "pt-BR")), [itens]), porMateria = mats.includes(cat);
  const lista = useMemo(() => buscarAdesivos(itens ?? [], busca, cat), [itens, busca, cat]);
  return (
    <div data-painel-adesivos className="absolute bottom-20 left-3 top-12 z-30 flex w-[312px] flex-col rounded-lg border border-white/15 bg-[#fffbf3] text-[#2b2520] shadow-xl" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center gap-2 p-2.5 pb-1.5">
        <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: dinheiro, contrato, prédio…" aria-label="Buscar adesivo" spellCheck={false}
          onKeyDown={(e) => { if (e.key !== "Escape") e.stopPropagation(); }} className="min-w-0 flex-1 rounded border border-black/15 bg-white px-2 py-1.5 text-[13px] outline-none focus:border-[#b8975e]" />
        <button onClick={onFechar} title="Fechar os adesivos" className="text-[#7a6f64] hover:text-black"><X size={16} /></button>
      </div>
      {!busca.trim() && <div className="flex items-center gap-3 px-2.5 pb-1.5 text-[12.5px]">{([["Assuntos", !porMateria && cat !== MINHAS, "Dinheiro"], ["Matérias", porMateria, "Constitucional"], [MINHAS, cat === MINHAS, MINHAS]] as const).map(([r, aqui, ini]) => (
        <button key={r} onClick={() => { if (!aqui) setCat(ini); }} aria-pressed={aqui} className={`border-b-2 pb-0.5 font-semibold ${aqui ? "border-[#2b2520]" : "border-transparent text-[#7a6f64] hover:text-black"}`}>{r}</button>))}
        <button onClick={() => arquivos.current?.click()} title="Importar imagens do computador" className="ml-auto flex items-center gap-1 rounded bg-[#2b2520] px-2 py-1 text-[12px] text-white hover:bg-black"><ImagePlus size={14} />Importar</button></div>}
      <input ref={arquivos} type="file" accept="image/*" multiple hidden aria-label="Imagens do computador" onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ""; void importar(l); }} />
      {aviso && <p className="px-2.5 pb-1.5 text-[12px]">{aviso}</p>}
      {!busca.trim() && cat !== MINHAS && <div className="flex flex-wrap gap-1 px-2.5 pb-2">{(porMateria ? mats : cats).map((c) => (
        <button key={c} onClick={() => setCat(c)} aria-pressed={c === cat} className={`rounded-full border px-2 py-0.5 text-[11.5px] ${c === cat ? "border-[#2b2520] bg-[#2b2520] text-white" : "border-black/15 hover:border-black/40"}`}>{c}</button>))}</div>}
      <div className="grid min-h-0 flex-1 grid-cols-5 content-start gap-1 overflow-y-auto border-t border-black/10 p-2"
        onScroll={(e) => { const d = e.currentTarget; if (qtd < lista.length && d.scrollTop + d.clientHeight > d.scrollHeight - 200) setQtd((q) => q + LEVA); }}>
        {lista.slice(0, qtd).map((x) => (
          <div key={x.i} className={`group relative ${(x.w ?? 32) / (x.h ?? 32) > 2.8 ? "col-span-2" : ""}`}><button data-adesivo={x.i} title={x.n} onPointerDown={(e) => { e.preventDefault(); onPegar(x, e); }}
            className="grid h-[52px] w-full cursor-grab touch-none select-none place-items-center rounded hover:bg-black/5">
            <img src={figura(x, 40)} alt={x.n} draggable={false} className="max-h-[38px] max-w-full" /></button>
            {x.u && <button title="Tirar da coleção" aria-label={`Tirar ${x.n} da coleção`} onClick={async () => { if (await perguntar(`Tirar "${x.n}" da sua coleção? Onde ela já está colada, continua.`, "Tirar")) tirarMeu(x).then(recarregar).catch(() => setAviso("Não consegui tirar. Tente de novo.")); }}
              className="absolute right-0 top-0 grid h-4 w-4 place-items-center rounded-full bg-[#2b2520] text-white opacity-0 focus:opacity-100 group-hover:opacity-100"><X size={10} /></button>}</div>))}
        {!itens && !erro && <p className="col-span-5 p-3 text-[13px]">Carregando…</p>}
        {erro && <p className="col-span-5 p-3 text-[13px]">Não consegui abrir os adesivos. Feche e abra este painel de novo.</p>}
        {itens && !lista.length && cat === MINHAS && !busca.trim() && <p className="col-span-5 p-3 text-[13px]">Clique em "Importar" e escolha as suas imagens. PNG com fundo transparente fica recortado, como figurinha.</p>}
        {itens && !lista.length && !(cat === MINHAS && !busca.trim()) && <p className="col-span-5 p-3 text-[13px]">Nada com esse nome. Tente outra palavra.</p>}
      </div>
      <p className="border-t border-black/10 px-2.5 py-1.5 text-[11.5px] text-[#7a6f64]">{dica}</p>
    </div>
  );
}
