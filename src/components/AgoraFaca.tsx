import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUp, Check, ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { lerPreferencia, salvarPreferencia } from "../db";
import { dataLocal } from "../sm2";
import { desmarcar, detalheDe, lerPassos, marcarFeito, mover, passoAtual, passosDeHoje, pular, VAZIO, type FeitoDoDia, type PassoDoDia } from "../sequencia";

/** O que cada cartão pode avisar: acabou (fica na tela com o botão "Próximo") ou não tem nada hoje (passa sozinho). */
export interface Avisos { feito: () => void; vazio: () => void; seguir: () => void; /** foi para mais uma aula depois de terminar a do dia */ mais: () => void }
/** Estes cartões já têm o seu botão de terminar. */
const COM_BOTAO = ["aula", "prova"];
/** Antes das 5h ainda é o dia anterior. */
const diaDeAgora = () => dataLocal(new Date().getHours() < 5 ? -1 : 0);

/** Tela inicial: uma coisa de cada vez. Terminou, aparece a próxima. "Meu dia" mostra a fila e deixa arrumar. */
export default function AgoraFaca({ cartoes, gavetas }: { cartoes: Record<string, (a: Avisos) => ReactNode>; /** o resto do programa, fechado: abre uma por vez, embaixo do passo de agora */ gavetas: { rotulo: string; corpo: () => ReactNode }[] }) {
  const [dia, setDia] = useState(diaDeAgora());
  const [todos, setTodos] = useState<PassoDoDia[] | null>(null);
  const [f, setF] = useState<FeitoDoDia | null>(null), agora = useRef<FeitoDoDia>(VAZIO);
  const [temAula, setTemAula] = useState(false);
  const [preso, setPreso] = useState<string | null>(null); // passo aberto à mão, ou que acabou e espera o "Próximo"
  const [extra, setExtra] = useState(false);
  const [gaveta, setGaveta] = useState<string | null>(null), [arrumar, setArrumar] = useState(false), [novo, setNovo] = useState("");
  useEffect(() => { const t = setInterval(() => setDia(diaDeAgora()), 30000); return () => clearInterval(t); }, []);
  const semana = new Date(`${dia}T12:00:00`).getDay();
  useEffect(() => {
    let vivo = true; setF(null); setPreso(null);
    Promise.all([lerPreferencia("agora.passos").catch(() => null), lerPreferencia(`agora.dia.${dia}`).catch(() => null), lerPreferencia("aula.semana").catch(() => null)]).then(([p, d, s]) => {
      if (!vivo) return;
      let feito = VAZIO, aula = ""; try { feito = { ...VAZIO, ...JSON.parse(d ?? "{}") }; } catch { /* começa o dia do zero */ } try { aula = (JSON.parse(s ?? "{}") as Record<string, string>)[String(semana)] ?? ""; } catch { /* sem aula */ }
      setTodos(lerPassos(p)); setTemAula(!!aula && aula !== "x"); agora.current = feito; setF(feito);
    });
    return () => { vivo = false; };
  }, [dia, semana]);
  const gravar = useCallback((n: FeitoDoDia) => { agora.current = n; setF(n); salvarPreferencia(`agora.dia.${dia}`, JSON.stringify(n)).catch(() => {}); }, [dia]);
  const gravarPassos = (l: PassoDoDia[]) => { setTodos(l); salvarPreferencia("agora.passos", JSON.stringify(l)).catch(() => {}); };
  if (!todos || !f) return null;

  const lista = gaveta === "Meu dia";
  const hoje = passosDeHoje(todos, semana, temAula), daVez = passoAtual(hoje, f);
  const passo = hoje.find((p) => p.id === preso) ?? daVez, feito = !!passo && f.feitos.includes(passo.id);
  const prontos = hoje.filter((p) => f.feitos.includes(p.id)).length;
  const terminei = () => { setExtra(false); if (passo) gravar(marcarFeito(agora.current, passo.id)); setPreso(null); };
  const avisos: Avisos | null = passo && {
    feito: () => { setExtra(false); setPreso(passo.id); gravar(marcarFeito(agora.current, passo.id)); },
    vazio: () => { if (preso !== passo.id && !agora.current.feitos.includes(passo.id)) gravar(marcarFeito(agora.current, passo.id)); },
    seguir: terminei, mais: () => setExtra(true),
  };
  const cartao = passo && avisos ? cartoes[passo.id]?.(avisos) : null;

  return (
    <>
      <section data-agora className="mb-6 rounded-xl bg-heroi p-6 text-heroi-tinta">
        <div className="flex items-center gap-3 text-[12px] text-heroi-tinta/60">
          <span className="num shrink-0">{passo ? `${Math.max(1, hoje.indexOf(passo) + 1)} de ${hoje.length}` : "Dia completo"}</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-heroi-tinta/15"><div className="h-full rounded-full bg-brass transition-[width] duration-500" style={{ width: `${hoje.length ? (prontos / hoje.length) * 100 : 100}%` }} /></div>
        </div>
        <h1 className="mt-3 font-display text-[34px] leading-tight">{!passo ? "Por hoje é só." : feito ? (extra ? "Mais uma aula." : "Feito.") : `${passo.titulo}.`}</h1>
        <p className="mt-1 text-[14.5px] text-heroi-tinta/75">{!passo ? "Você terminou tudo. Pode descansar." : feito ? (daVez ? `Agora vem: ${daVez.titulo.toLowerCase()}.` : "Era o último passo de hoje.") : detalheDe(passo.id)}</p>
        {passo && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {passo.id === "simulado" && !feito && <button onClick={() => openUrl("https://g7juridico.com.br").catch(() => {})} className="rounded-md bg-brass px-4 py-2.5 text-[14px] font-semibold text-[#171a21]">Abrir o G7</button>}
            {(feito || !COM_BOTAO.includes(passo.id)) && <button onClick={terminei} className={`flex items-center gap-1.5 rounded-md px-4 py-2.5 text-[14px] font-semibold ${cartao && !feito ? "border border-heroi-tinta/30 text-heroi-tinta hover:border-heroi-tinta" : "bg-brass text-[#171a21]"}`}>
              {feito ? <>Próximo <ArrowRight size={15} /></> : <><Check size={15} /> Terminei</>}
            </button>}
            {!feito && daVez && hoje.length - prontos > 1 && <button onClick={() => { gravar(pular(agora.current, passo.id)); setPreso(null); }} className={`py-2.5 text-[13px] text-heroi-tinta/60 hover:text-heroi-tinta ${COM_BOTAO.includes(passo.id) ? "" : "px-3"}`}>Deixar para depois</button>}
          </div>
        )}
      </section>
      {passo && cartao && <div key={passo.id}>{cartao}</div>}

      <div className="mt-8 flex items-center gap-5 text-[13px] text-ink-3">
        {["Meu dia", ...gavetas.map((g) => g.rotulo)].map((r) => (
          <button key={r} onClick={() => { setGaveta(gaveta === r ? null : r); setArrumar(false); }} aria-expanded={gaveta === r} className={`flex items-center gap-1 hover:text-ink ${gaveta === r ? "font-semibold text-ink" : ""}`}>{r} {gaveta === r ? <ChevronUp size={13} /> : <ChevronDown size={13} />}</button>
        ))}
        {lista && <button onClick={() => setArrumar(!arrumar)} className="ml-auto underline hover:text-ink">{arrumar ? "Pronto" : "Arrumar"}</button>}
      </div>
      {lista && !arrumar && (
        <ul className="mt-2 grid gap-0.5">
          {hoje.map((p) => { const ok = f.feitos.includes(p.id); return (
            <li key={p.id} className="flex items-center gap-2.5 text-[14px]">
              <button onClick={() => { gravar(ok ? desmarcar(agora.current, p.id) : marcarFeito(agora.current, p.id)); if (preso === p.id) setPreso(null); }} aria-label={ok ? `Desmarcar: ${p.titulo}` : `Marcar como feito: ${p.titulo}`}
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${ok ? "border-brass bg-brass text-paper" : "border-line hover:border-brass"}`}>{ok && <Check size={12} />}</button>
              <button onClick={() => { setPreso(p.id); window.scrollTo({ top: 0, behavior: "smooth" }); }} title="Abrir este passo agora" className={`flex-1 rounded px-1.5 py-1.5 text-left hover:bg-sunken ${ok ? "text-ink-3 line-through" : p === passo ? "font-semibold" : ""}`}>{p.titulo}</button>
            </li>); })}
        </ul>
      )}
      {lista && arrumar && (
        <div className="mt-2 rounded-lg border border-line bg-surface p-3">
          <p className="mb-2 px-1 text-[12.5px] text-ink-3">Desmarque o que não quer no seu dia. As setas mudam a ordem.</p>
          {todos.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2 px-1 py-1 text-[14px]">
              <label className={`flex flex-1 cursor-pointer items-center gap-2.5 ${p.on ? "" : "text-ink-3 line-through"}`}>
                <input type="checkbox" checked={p.on} onChange={() => gravarPassos(todos.map((x) => (x.id === p.id ? { ...x, on: !x.on } : x)))} /> {p.titulo}
                {p.id === "simulado" && <span className="text-[12px] text-ink-3">só sábado</span>}
              </label>
              {p.id.startsWith("meu:") && <button onClick={() => gravarPassos(todos.filter((x) => x.id !== p.id))} aria-label={`Tirar ${p.titulo}`} className="p-1 text-ink-3 hover:text-q1"><Trash2 size={14} /></button>}
              <button disabled={!i} onClick={() => gravarPassos(mover(todos, p.id, -1))} aria-label={`Subir ${p.titulo}`} className="p-1 text-ink-3 hover:text-ink disabled:opacity-25"><ArrowUp size={15} /></button>
              <button disabled={i === todos.length - 1} onClick={() => gravarPassos(mover(todos, p.id, 1))} aria-label={`Descer ${p.titulo}`} className="p-1 text-ink-3 hover:text-ink disabled:opacity-25"><ArrowDown size={15} /></button>
            </div>
          ))}
          <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = novo.trim(); if (!t) return; gravarPassos([...todos, { id: `meu:${Date.now()}`, titulo: t, on: true }]); setNovo(""); }}>
            <input value={novo} onChange={(e) => setNovo(e.target.value)} placeholder="Incluir um passo seu (ex.: Caminhar 30 min)" className="flex-1 rounded-md border border-line bg-paper px-3 py-1.5 text-[13.5px] outline-none focus:border-brass" />
            <button className="flex items-center gap-1 rounded-md border border-line px-3 text-[13px] hover:border-brass"><Plus size={14} /> Incluir</button>
          </form>
        </div>
      )}
      {gavetas.filter((g) => g.rotulo === gaveta).map((g) => <div key={g.rotulo} className="surgir mt-4">{g.corpo()}</div>)}
    </>
  );
}
