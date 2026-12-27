// O menu do botão da bolinha: os grupos à esquerda; passar o mouse num grupo (ou tocar, ou Tab) mostra as esferas dele ao lado, com a figura grande. Um clique põe a esfera na sala.
import { useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { GRUPOS, type Categoria } from "../esferasSoltas";

export function MenuDeCategorias({ onEscolher }: { onEscolher: (c: Categoria) => void }) {
  const [qual, setQual] = useState<number | null>(null), espera = useRef(0), abre = (i: number, ja?: boolean) => { clearTimeout(espera.current); espera.current = window.setTimeout(() => setQual(i), ja || qual === null ? 0 : 110); }; // a pequena espera deixa ir em diagonal até as opções sem trocar de grupo
  useEffect(() => () => clearTimeout(espera.current), []);
  const caixa = "rounded-md border border-[#d9b45f]/60 bg-[#2b2118]/95 p-1.5 text-white shadow-lg", g = qual === null ? null : GRUPOS[qual], total = g ? g.itens.length + (g.faltam?.length ?? 0) : 0;
  return <div role="menu" aria-label="Categorias" className="absolute left-2 top-12 z-20 flex max-h-[calc(100%-64px)] max-w-[calc(100%-16px)] items-start gap-1">
    <div className={`${caixa} grid max-h-[inherit] w-[272px] shrink-0 auto-rows-min gap-0.5 overflow-y-auto`}>{GRUPOS.map((x, i) => <button key={x.nome} role="menuitem" aria-haspopup="menu" aria-expanded={i === qual} onMouseEnter={() => abre(i)} onFocus={() => abre(i, true)} onClick={() => abre(i, true)}
      className={`flex items-center gap-2 rounded py-1.5 pl-2.5 pr-1.5 text-left text-[13.5px] leading-tight ${i === qual ? "bg-[#d9b45f]/25 text-[#ffe9b8]" : "hover:bg-white/10"} ${x.itens.length ? "" : "text-white/50"}`}><span className="flex-1">{x.nome}</span><ChevronRight size={14} className="opacity-60" /></button>)}</div>
    {g && <div role="menu" aria-label={g.nome} onMouseEnter={() => clearTimeout(espera.current)} className={`${caixa} grid max-h-[inherit] min-w-0 auto-rows-min overflow-y-auto`} style={{ gridTemplateColumns: `repeat(${total === 4 ? 2 : Math.min(3, total)}, minmax(0, 104px))` }}>
      {g.itens.map((c) => <button key={c.s} role="menuitem" title={`Pôr na sala: ${c.nome}`} onClick={() => onEscolher(c)} className="grid justify-items-center gap-1 rounded px-1 py-2 text-center text-[12.5px] leading-tight hover:bg-white/15"><img src={`/galerias/esferas/${c.s}.webp`} alt="" width={68} height={68} className="rounded-full" />{c.curto ?? c.nome}{c.detalhe && <span className="text-[11px] text-white/65">{c.detalhe}</span>}</button>)}
      {g.faltam?.map((n) => <span key={n} title="Ainda sem símbolo" className="grid justify-items-center gap-1 px-1 py-2 text-center text-[12.5px] leading-tight text-white/60"><span className="grid h-[68px] w-[68px] place-items-center rounded-full border border-dashed border-[#d9b45f]/60 text-[11.5px]">falta</span>{n}</span>)}</div>}
  </div>;
}
