import { useMemo, useRef, useState } from "react";
import { confere, embaralhar, lacunas, type Lei } from "../../conteudo";
import { RITMO_INICIAL, anotarErro, responder, segundosPorPergunta, type Ritmo } from "../../jogos/motor";
import { dataLocal } from "../../sm2";
import { Palco, useCronometro, useRetorno } from "./Palco";

/** Só frases inteiras e legíveis da lei: nada de trechos cortados como "(." ou listas soltas de incisos. */
export function dispositivoBom(t: string) {
  const ps = t.split(/\s+/);
  const palavras = ps.filter((p) => /^[A-Za-zÀ-ú]{3,}[,.;:]?$/.test(p));
  return ps.length >= 14 && t.length <= 420 && palavras.length / ps.length >= 0.7 && /[.;]$/.test(t.trim()) && !/\(\.|\.\.\.|\(…\)|:\s*\(/.test(t);
}
export interface Dispositivo { chave: string; ref: string; texto: string; origem: string }
export const dispositivosDe = (leis: Lei[], origem: string, base: string): Dispositivo[] =>
  leis.filter(([, t]) => dispositivoBom(t)).map(([ref, texto], i) => ({ chave: `${base}#lei${i}`, ref, texto, origem }));

/** Lacunas da lei: o texto literal das apostilas com palavras-chave em branco. Mais nível, mais lacunas e menos tempo. */
export default function Lacunas({ itens, rodadas = 10, onFim }: { itens: Dispositivo[]; rodadas?: number; onFim?: (e: number, xp: number) => void }) {
  const fila = useMemo(() => embaralhar(itens).slice(0, rodadas), [itens, rodadas]);
  const [i, setI] = useState(0);
  const [ritmo, setRitmo] = useState<Ritmo>(RITMO_INICIAL(3));
  const [resp, setResp] = useState<string[]>([]);
  const [revelar, setRevelar] = useState<boolean[] | null>(null);
  const [fim, setFim] = useState(false);
  const ret = useRetorno();
  const inicio = useRef(Date.now());
  const atual = fila[i];
  const n = Math.min(6, 1 + Math.floor(ritmo.nivel / 2));
  const jogo = useMemo(() => (atual ? lacunas(atual.texto, n) : null), [atual, i]); // eslint-disable-line react-hooks/exhaustive-deps
  const seg = segundosPorPergunta(ritmo.nivel) + (jogo?.respostas.length ?? 1) * 6;
  const resta = useCronometro(seg, i, () => conferir(true), !revelar && !fim && !!atual);

  function conferir(tempoEsgotado = false) {
    if (!jogo || revelar) return;
    const certos = jogo.respostas.map((r, k) => !tempoEsgotado && confere(resp[k] ?? "", r));
    const ok = certos.every(Boolean);
    const r = responder(ritmo, ok, (Date.now() - inicio.current) / 1000 < seg / 2);
    setRitmo(r.ritmo);
    ret.marcar(ok, r.ganho, r.ritmo.combo, r.subiu);
    anotarErro({ chave: atual.chave, jogo: "lacunas", frente: atual.ref, verso: atual.texto }, ok, dataLocal());
    setRevelar(certos);
  }
  function proxima() {
    setRevelar(null); setResp([]); inicio.current = Date.now();
    if (i + 1 >= fila.length) setFim(true); else setI(i + 1);
  }

  if (!itens.length) return <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">Nenhum dispositivo de lei nas apostilas das aulas já vistas.</p>;

  return (
    <Palco jogo="lacunas" titulo="Lacunas da lei" cenario="tribunal" ritmo={ritmo} fim={fim} ganho={ret.ganho} total={fila.length} feitas={i + (revelar ? 1 : 0)}
      onFim={onFim} onDeNovo={() => { setFim(false); setI(0); setRitmo(RITMO_INICIAL(ritmo.nivel)); }}>
      {atual && jogo && (
        <div key={ret.chave} className={`jogo-entra mx-auto max-w-3xl rounded-xl ${ret.classe}`}>
          <div className="mb-2 flex justify-between text-[12px] text-white/55">
            <span>{atual.ref} · {atual.origem}</span>
            <span className={`font-mono tabular-nums ${resta < 8 ? "jogo-pulsa text-[#ff7a6b]" : "text-[#f5d98f]"}`}>{Math.ceil(resta)} s</span>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (revelar) proxima(); else conferir(); }}
            className="rounded-xl bg-[#f5ecd6] p-5 font-serif text-[17px] leading-[2.1] text-[#1b1a14] shadow-inner">
            {jogo.partes.map((p, k) => (
              <span key={k}>
                {p}
                {k < jogo.respostas.length && (revelar
                  ? <b className={`rounded px-1 ${revelar[k] ? "bg-[#5fd39a]/40" : "bg-[#ff7a6b]/40"}`}>{jogo.respostas[k]}{!revelar[k] && resp[k] ? <s className="ml-1 text-[13px] opacity-60">{resp[k]}</s> : null}</b>
                  : <input autoFocus={k === 0} value={resp[k] ?? ""} onChange={(e) => { const c = [...resp]; c[k] = e.target.value; setResp(c); }}
                      aria-label={`Lacuna ${k + 1}`} style={{ width: `${Math.max(5, jogo.respostas[k].length) + 1}ch` }}
                      className="mx-0.5 border-b-2 border-[#b8892c] bg-transparent text-center font-mono text-[15px] outline-none focus:border-[#16302a]" />)}
              </span>
            ))}
            <div className="mt-4 flex justify-end">
              <button className="rounded-lg bg-[#16302a] px-5 py-1.5 font-sans text-[14px] font-semibold text-[#f5d98f]">{revelar ? "Próxima ↵" : "Conferir ↵"}</button>
            </div>
          </form>
          <p className="mt-2 text-center text-[12px] text-white/45">Nível {ritmo.nivel}: {n} {n === 1 ? "lacuna" : "lacunas"}. Acento e um errinho de digitação são tolerados.</p>
        </div>
      )}
    </Palco>
  );
}
