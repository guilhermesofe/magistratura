import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check } from "lucide-react";
import { createPortal } from "react-dom";
import { lerPreferencia, salvarPreferencia } from "../db";
import { dataLocal } from "../sm2";
import { desmarcar, marcarFeito, passoAtual, passosDeHoje, pular, VAZIO, type FeitoDoDia } from "../sequencia";

/** O que cada cartão pode avisar: acabou (fica na tela com o botão "Próximo") ou não tem nada hoje (passa sozinho). */
export interface Avisos { feito: () => void; vazio: () => void; seguir: () => void; /** foi para mais uma aula depois de terminar a do dia */ mais: () => void }
/** Antes das 5h ainda é o dia anterior. */
const diaDeAgora = () => dataLocal(new Date().getHours() < 5 ? -1 : 0);

/** Tela inicial: uma coisa de cada vez. Terminou, aparece a próxima. "Meu dia" mostra os passos: dá para desmarcar ou reabrir. */
export default function AgoraFaca({ cartoes, rotina, gavetas }: { cartoes: Record<string, (a: Avisos) => ReactNode>; /** obrigação do dia fora da fila: lista simples embaixo do passo */ rotina: () => ReactNode; /** as outras abas do cabeçalho: uma por vez, no lugar do passo */ gavetas: { rotulo: string; corpo: () => ReactNode }[] }) {
  const [dia, setDia] = useState(diaDeAgora());
  const [f, setF] = useState<FeitoDoDia | null>(null), agora = useRef<FeitoDoDia>(VAZIO);
  const [temAula, setTemAula] = useState(false);
  const [preso, setPreso] = useState<string | null>(null); // passo aberto à mão, ou que acabou e espera o "Próximo"
  const [extra, setExtra] = useState(false);
  const [gaveta, setGaveta] = useState<string | null>(null);
  useEffect(() => { const t = setInterval(() => setDia(diaDeAgora()), 30000); return () => clearInterval(t); }, []);
  const semana = new Date(`${dia}T12:00:00`).getDay();
  useEffect(() => {
    let vivo = true; setF(null); setPreso(null);
    Promise.all([lerPreferencia(`agora.dia.${dia}`).catch(() => null), lerPreferencia("aula.semana").catch(() => null)]).then(([d, s]) => {
      if (!vivo) return;
      let feito = VAZIO, aula = ""; try { feito = { ...VAZIO, ...JSON.parse(d ?? "{}") }; } catch { /* começa o dia do zero */ } try { aula = (JSON.parse(s ?? "{}") as Record<string, string>)[String(semana)] ?? ""; } catch { /* sem aula */ }
      setTemAula(!!aula && aula !== "x"); agora.current = feito; setF(feito);
    });
    return () => { vivo = false; };
  }, [dia, semana]);
  const gravar = useCallback((n: FeitoDoDia) => { agora.current = n; setF(n); salvarPreferencia(`agora.dia.${dia}`, JSON.stringify(n)).catch(() => {}); }, [dia]);
  // As abas moram no cabeçalho, que não rola: trocar de assunto não exige descer a tela
  const [topo, setTopo] = useState<HTMLElement | null>(null);
  useEffect(() => setTopo(document.getElementById("abas-agora")), []);
  const irPara = (g: string | null) => { setGaveta(g); window.scrollTo({ top: 0 }); };
  if (!f) return null;

  const lista = gaveta === "Meu dia";
  const hoje = passosDeHoje(temAula), daVez = passoAtual(hoje, f);
  const passo = hoje.find((p) => p.id === preso) ?? daVez, feito = !!passo && f.feitos.includes(passo.id);
  const prontos = hoje.filter((p) => f.feitos.includes(p.id)).length;
  const terminei = () => { window.scrollTo({ top: 0 }); setExtra(false); if (passo) gravar(marcarFeito(agora.current, passo.id)); setPreso(null); };
  const avisos: Avisos | null = passo && {
    feito: () => { setExtra(false); setPreso(passo.id); gravar(marcarFeito(agora.current, passo.id)); },
    vazio: () => { if (preso !== passo.id && !agora.current.feitos.includes(passo.id)) gravar(marcarFeito(agora.current, passo.id)); },
    seguir: terminei, mais: () => setExtra(true),
  };
  const cartao = passo && avisos ? cartoes[passo.id]?.(avisos) : null;

  return (
    <>
      {topo && createPortal(
        <nav className="flex flex-wrap items-center gap-1 text-[13px]">
          {["Agora", "Meu dia", ...gavetas.map((g) => g.rotulo)].map((r) => { const aqui = (gaveta ?? "Agora") === r; return (
            <button key={r} onClick={() => irPara(r === "Agora" ? null : r)} aria-pressed={aqui} className={`rounded-md px-2.5 py-1 ${aqui ? "bg-sunken font-semibold text-ink" : "text-ink-3 hover:text-ink"}`}>{r}</button>); })}
        </nav>, topo)}
      {/* o passo continua montado enquanto você olha outra aba: não perde o que estava fazendo */}
      <div hidden={!!gaveta}>
      <section data-agora className={`mb-5 rounded-xl bg-heroi text-heroi-tinta ${cartao ? "px-5 py-4" : "p-6"}`}>
        <div className="flex items-center gap-3 text-[12px] text-heroi-tinta/60">
          <span className="num shrink-0">{passo ? `${Math.max(1, hoje.indexOf(passo) + 1)} de ${hoje.length}` : "Dia completo"}</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-heroi-tinta/15"><div className="h-full rounded-full bg-brass transition-[width] duration-500" style={{ width: `${hoje.length ? (prontos / hoje.length) * 100 : 100}%` }} /></div>
        </div>
        {/* com cartão embaixo, fica baixinho: título e botões na mesma linha */}
        <div className={cartao ? "mt-2 flex flex-wrap items-center gap-x-4 gap-y-2" : "mt-3"}>
          <div className={cartao ? "min-w-0 flex-1" : ""}>
            <h1 className={`font-display leading-tight ${cartao ? "text-[24px]" : "text-[34px]"}`}>{!passo ? "Por hoje é só." : feito ? (extra ? "Mais uma aula." : "Feito.") : `${passo.titulo}.`}</h1>
            {(!passo || feito) && <p className="mt-1 text-[14px] text-heroi-tinta/75">{!passo ? "Você terminou o estudo de hoje." : (daVez ? `Agora vem: ${daVez.titulo.toLowerCase()}.` : "Era o último passo de hoje.")}</p>}
          </div>
          {passo && (
            <div className={`flex flex-wrap items-center gap-2 ${cartao ? "" : "mt-4"}`}>
              {(feito || passo.id !== "aula" /* a aula já tem o seu botão de concluir */) && <button onClick={terminei} className={`flex items-center gap-1.5 rounded-md px-4 py-2 text-[14px] font-semibold ${cartao && !feito ? "border border-heroi-tinta/30 text-heroi-tinta hover:border-heroi-tinta" : "bg-brass text-[#171a21]"}`}>
                {feito ? <>Próximo <ArrowRight size={15} /></> : <><Check size={15} /> Terminei</>}
              </button>}
              {!feito && daVez && hoje.length - prontos > 1 && <button onClick={() => { gravar(pular(agora.current, passo.id)); setPreso(null); }} className="px-2 py-2 text-[13px] text-heroi-tinta/60 hover:text-heroi-tinta">Deixar para depois</button>}
            </div>
          )}
        </div>
      </section>
      {passo && cartao && <div key={passo.id}>{cartao}</div>}
      {!gaveta && rotina()}

      </div>

      {lista && <h1 className="mb-2 font-display text-[34px] font-normal tracking-tight">Meu dia</h1>}
      {lista && (
        <ul className="mt-2 grid gap-0.5">
          {hoje.map((p) => { const ok = f.feitos.includes(p.id); return (
            <li key={p.id} className="flex items-center gap-2.5 text-[14px]">
              <button onClick={() => { gravar(ok ? desmarcar(agora.current, p.id) : marcarFeito(agora.current, p.id)); if (preso === p.id) setPreso(null); }} aria-label={ok ? `Desmarcar: ${p.titulo}` : `Marcar como feito: ${p.titulo}`}
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${ok ? "border-brass bg-brass text-paper" : "border-line hover:border-brass"}`}>{ok && <Check size={12} />}</button>
              <button onClick={() => { setPreso(p.id); irPara(null); }} title="Abrir este passo agora" className={`flex-1 rounded px-1.5 py-1.5 text-left hover:bg-sunken ${ok ? "text-ink-3 line-through" : p === passo ? "font-semibold" : ""}`}>{p.titulo}</button>
            </li>); })}
        </ul>
      )}
      {gavetas.filter((g) => g.rotulo === gaveta).map((g) => <div key={g.rotulo} className="surgir">{g.corpo()}</div>)}
    </>
  );
}
