import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Check, ChevronDown, ChevronRight, MapPin, Search, Trash2 } from "lucide-react";
import { esfera, placa, type Cena } from "../../jogos/cena3d";
import { lerPreferencia, salvarPreferencia } from "../../db";
import { tocar } from "../../jogos/motor";
import type { JurisJogo } from "../../conteudo";
import { rotuloJuris } from "./NumeroTese";

/** Um nó do conteúdo: tema (slide "11."), subitem ("11.2."), detalhe ("a)") ou conceito/jurisprudência. */
interface No { t: string; sub: No[] }
interface AulaSala { id: number; aula: number; titulo: string; temas: No[]; conceitos: [string, string][] }
type Tipo = "tema" | "subitem" | "detalhe" | "conceito" | "juris";
interface Item { id: string; tipo: Tipo; texto: string; detalhe?: string; aula: number; nivel: number }
const COR: Record<Tipo, number> = { tema: 0xe2b553, subitem: 0x7cc4ff, detalhe: 0x9be3c0, conceito: 0xb08cff, juris: 0xff9f6b };
const ROT: Record<Tipo, string> = { tema: "Tema", subitem: "Subitem", detalhe: "Detalhe", conceito: "Conceito", juris: "Jurisprudência" };

/**
 * St Olave's Church (1º andar da Torre de Direito Penal): TODO o Intensivo I de Penal, para você mesmo
 * atribuir cada tema, subitem, conceito e decisão a um móvel ou ponto da cripta. Escolha no painel e clique na sala;
 * depois, arraste para ajustar. Tudo fica salvo.
 */
export default function SalaAtribuir({ cena, arquivo, juris, nome, subtitulo, materia = "Direito Penal" }: { cena: Cena; arquivo: string; juris: JurisJogo[]; nome: string; subtitulo: string; materia?: string }) {
  const [aulas, setAulas] = useState<AulaSala[]>([]);
  const [pos, setPos] = useState<Record<string, [number, number, number]>>({});
  const [carregado, setCarregado] = useState(false);
  const [escolhido, setEscolhido] = useState<Item | null>(null);
  const [aberta, setAberta] = useState<number | null>(null);
  const [busca, setBusca] = useState("");
  const [soPendentes, setSoPendentes] = useState(true);
  const [visto, setVisto] = useState<Item | null>(null);
  const chave = `sala.${arquivo}`;
  const marcas = useRef(new Map<string, THREE.Object3D[]>());

  useEffect(() => {
    fetch(`/salas/${arquivo}.json`).then((r) => r.json()).then((d) => setAulas(d.aulas)).catch(() => setAulas([]));
    lerPreferencia(chave).then((v) => setPos(v ? JSON.parse(v) : {})).catch(() => {}).finally(() => setCarregado(true));
  }, [arquivo, chave]);

  // todos os itens, na ordem das aulas: temas → subitens → detalhes, depois conceitos e jurisprudência vigente da matéria
  const itens = useMemo<Item[]>(() => {
    const out: Item[] = [];
    const termos = (s: string) => new Set(s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z]+/).filter((p) => p.length >= 6));
    for (const a of aulas) {
      let k = 0;
      const anda = (n: No, nivel: number) => {
        out.push({ id: `a${a.aula}-${k++}`, tipo: nivel === 0 ? "tema" : nivel === 1 ? "subitem" : "detalhe", texto: n.t, aula: a.aula, nivel });
        n.sub.forEach((x) => anda(x, nivel + 1));
      };
      a.temas.forEach((t) => anda(t, 0));
      a.conceitos.forEach(([t, d], q) => out.push({ id: `a${a.aula}-c${q}`, tipo: "conceito", texto: t, detalhe: d, aula: a.aula, nivel: 0 }));
      // decisões vigentes que tratam do assunto da aula (palavras do sumário em comum)
      const alvo = termos([a.titulo, ...a.temas.flatMap((t) => [t.t, ...t.sub.map((s) => s.t)])].join(" "));
      juris.filter((j) => j.materia === materia)
        .map((j) => ({ j, n: [...termos(j.assunto + " " + j.enunciado)].filter((p) => alvo.has(p)).length }))
        .filter((x) => x.n >= 3).sort((x, y) => y.n - x.n).slice(0, 4)
        .forEach(({ j }) => out.push({ id: `a${a.aula}-j${j.id}`, tipo: "juris", texto: rotuloJuris(j), detalhe: j.enunciado, aula: a.aula, nivel: 0 }));
    }
    return out;
  }, [aulas, juris, materia]);
  const porId = useMemo(() => new Map(itens.map((i) => [i.id, i])), [itens]);

  function desenhar(it: Item, p: [number, number, number]) {
    marcas.current.get(it.id)?.forEach((o) => o.parent?.remove(o));
    const o = esfera(cena.scene, it.tipo === "tema" ? 0.38 : 0.26, COR[it.tipo], p[0], p[1], p[2], { emissive: COR[it.tipo], emissiveIntensity: 0.6 });
    o.userData = { arrasta: true, itemSala: it.id, clique: "itemSala" };
    cena.clicaveis.push(o);
    const pl = placa(it.texto.length > 46 ? it.texto.slice(0, 44) + "…" : it.texto, { tamanho: it.tipo === "tema" ? 1.5 : 1.1, largura: 620 });
    pl.position.set(p[0], p[1] + 0.9, p[2]);
    cena.scene.add(pl);
    o.userData.aoMover = () => pl.position.set(o.position.x, o.position.y + 0.9, o.position.z);
    marcas.current.set(it.id, [o, pl]);
  }

  // desenha o que já estava colocado e liga os cliques da sala
  useEffect(() => {
    if (!carregado || !itens.length) return;
    for (const [id, p] of Object.entries(pos)) { const it = porId.get(id); if (it && !marcas.current.has(id)) desenhar(it, p); }
  }, [carregado, itens]); // eslint-disable-line react-hooks/exhaustive-deps
  const salvar = (novo: Record<string, [number, number, number]>) => { setPos(novo); salvarPreferencia(chave, JSON.stringify(novo)).catch(() => {}); };
  useEffect(() => {
    cena.aoClicarPonto = (ponto, obj) => {
      if (obj?.userData.itemSala) { setVisto(porId.get(obj.userData.itemSala) ?? null); return; }
      if (!escolhido) return;
      const p: [number, number, number] = [ponto.x, ponto.y + 0.5, ponto.z];
      desenhar(escolhido, p); tocar("acerto");
      salvar({ ...pos, [escolhido.id]: p });
      // segue para o próximo item ainda não colocado
      const prox = itens.find((i) => i.id !== escolhido.id && !pos[i.id] && itens.indexOf(i) > itens.indexOf(escolhido));
      setEscolhido(prox ?? null);
    };
    cena.aoSoltar = (o) => { if (o.userData.itemSala) salvar({ ...pos, [o.userData.itemSala]: [o.position.x, o.position.y, o.position.z] }); };
  }); // a cada render, para enxergar o estado atual
  function retirar(id: string) { marcas.current.get(id)?.forEach((o) => o.parent?.remove(o)); marcas.current.delete(id); const n = { ...pos }; delete n[id]; salvar(n); }

  const colocados = Object.keys(pos).filter((k) => porId.has(k)).length;
  const filtra = (i: Item) => (!soPendentes || !pos[i.id]) && (!busca || (i.texto + " " + (i.detalhe ?? "")).toLowerCase().includes(busca.toLowerCase()));

  return (
    <>
      <div className="absolute right-3 top-3 flex max-h-[594px] w-[min(330px,80%)] flex-col rounded-lg bg-black/70 text-[12px] backdrop-blur">
        <div className="border-b border-white/10 p-2.5">
          <div className="font-display text-[15px] font-extrabold">{nome}</div>
          <div className="text-white/55">{subtitulo}</div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded bg-white/10"><div className="h-full bg-[#e2b553]" style={{ width: `${(colocados / Math.max(1, itens.length)) * 100}%` }} /></div>
          <div className="mt-1 text-white/60">{colocados} de {itens.length} itens colocados na sala</div>
          <div className="mt-2 flex items-center gap-1 rounded bg-white/10 px-2"><Search size={12} /><input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar tema, conceito, súmula…" aria-label="Buscar item" className="w-full bg-transparent py-1 outline-none" /></div>
          <label className="mt-1.5 flex items-center gap-1.5 text-white/60"><input type="checkbox" checked={soPendentes} onChange={(e) => setSoPendentes(e.target.checked)} /> Só os que faltam colocar</label>
        </div>
        {escolhido && (
          <div className="border-b border-white/10 bg-[#e2b553]/15 p-2.5">
            <div className="flex items-center gap-1 font-semibold text-[#f5d98f]"><MapPin size={13} /> Clique num móvel ou ponto da sala</div>
            <div className="mt-0.5">{ROT[escolhido.tipo]} · Aula {escolhido.aula}: {escolhido.texto}</div>
            <button onClick={() => setEscolhido(null)} className="mt-1 text-white/50 underline">cancelar</button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-1.5">
          {aulas.map((a) => {
            const lista = itens.filter((i) => i.aula === a.aula && filtra(i));
            const feitos = itens.filter((i) => i.aula === a.aula && pos[i.id]).length, total = itens.filter((i) => i.aula === a.aula).length;
            if (!lista.length && (busca || soPendentes)) return null;
            const ab = aberta === a.aula || !!busca;
            return (
              <div key={a.aula} className="mb-1">
                <button onClick={() => setAberta(ab && !busca ? null : a.aula)} className="flex w-full items-center gap-1 rounded px-1.5 py-1 text-left hover:bg-white/10">
                  {ab ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                  <span className="flex-1 truncate">{a.titulo}</span>
                  <span className={`shrink-0 font-mono text-[11px] ${feitos === total ? "text-[#5fd39a]" : "text-white/45"}`}>{feitos}/{total}</span>
                </button>
                {ab && lista.map((i) => (
                  <div key={i.id} className={`group flex items-start gap-1 rounded px-1.5 py-0.5 ${escolhido?.id === i.id ? "bg-[#e2b553]/25" : "hover:bg-white/10"}`} style={{ paddingLeft: 8 + i.nivel * 12 }}>
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: `#${COR[i.tipo].toString(16).padStart(6, "0")}` }} title={ROT[i.tipo]} />
                    <button onClick={() => setEscolhido(i)} className="flex-1 text-left leading-snug" title={i.detalhe ?? ROT[i.tipo]}>{i.texto}</button>
                    {pos[i.id] ? <>
                      <Check size={12} className="mt-1 text-[#5fd39a]" />
                      <button onClick={() => retirar(i.id)} title="Tirar da sala" className="mt-0.5 hidden text-white/40 hover:text-[#ff7a6b] group-hover:block"><Trash2 size={12} /></button>
                    </> : null}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        <div className="border-t border-white/10 p-2 text-[11px] text-white/45">
          <span className="text-[#e2b553]">●</span> tema <span className="text-[#7cc4ff]">●</span> subitem <span className="text-[#9be3c0]">●</span> detalhe <span className="text-[#b08cff]">●</span> conceito <span className="text-[#ff9f6b]">●</span> jurisprudência · arraste na sala para mudar de lugar
        </div>
      </div>
      {visto && (
        <div className="jogo-entra absolute bottom-4 left-4 z-30 w-[min(480px,60%)] rounded-xl bg-black/85 p-3 text-[13px]">
          <div className="flex justify-between gap-2"><b className="text-[#f5d98f]">{ROT[visto.tipo]} · Aula {visto.aula}</b><button onClick={() => setVisto(null)} className="text-white/60">✕</button></div>
          <div className="mt-1 font-semibold">{visto.texto}</div>
          {visto.detalhe && <p className="mt-1 text-white/80">{visto.detalhe}</p>}
        </div>
      )}
    </>
  );
}
