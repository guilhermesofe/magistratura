import { useMemo, useRef, useState } from "react";
import { confere, embaralhar } from "../../conteudo";
import { RITMO_INICIAL, anotarErro, responder, segundosPorPergunta, type Ritmo } from "../../jogos/motor";
import { dataLocal } from "../../sm2";
import { Palco, useCronometro, useRetorno } from "./Palco";

export interface Rodada {
  chave: string; rotulo: string; texto: string; certa: string;
  /** Com opções, escolhe; sem opções, digita (evocação ativa). */
  opcoes?: string[]; explicacao?: string;
}

/** Moldura de jogos de perguntas contra o relógio: Quem julga?, Prazos e Duelo. */
export default function Rodadas({ jogo, titulo, cenario, rodadas, n = 12, extraSeg = 0, digitarDoNivel, onFim, vazio, recordeFantasma, ordemFixa }: {
  jogo: string; titulo: string; cenario: string; rodadas: Rodada[]; n?: number; extraSeg?: number;
  /** A partir deste nível, troca as opções por resposta digitada. */
  digitarDoNivel?: number; ordemFixa?: boolean; onFim?: (e: number, xp: number) => void; vazio: string; recordeFantasma?: number;
}) {
  const fila = useMemo(() => embaralhar(rodadas).slice(0, n), [rodadas, n]);
  const [i, setI] = useState(0);
  const [ritmo, setRitmo] = useState<Ritmo>(RITMO_INICIAL(3));
  const [txt, setTxt] = useState("");
  const [res, setRes] = useState<null | { ok: boolean; disse: string }>(null);
  const [fim, setFim] = useState(false);
  const ret = useRetorno();
  const inicio = useRef(Date.now());
  const atual = fila[i];
  const digitar = !atual?.opcoes || (digitarDoNivel != null && ritmo.nivel >= digitarDoNivel);
  const seg = segundosPorPergunta(ritmo.nivel) + extraSeg + (digitar ? 8 : 0);
  const resta = useCronometro(seg, i, () => julgar(""), !res && !fim && !!atual);
  const opcoes = useMemo(() => (atual?.opcoes ? (ordemFixa ? atual.opcoes : embaralhar(atual.opcoes)) : []), [atual, ordemFixa]);

  function julgar(disse: string) {
    if (res || !atual) return;
    const ok = disse !== "" && (digitar ? confere(disse, atual.certa) || disse.replace(/\D/g, "") === atual.certa : disse === atual.certa);
    const r = responder(ritmo, ok, (Date.now() - inicio.current) / 1000 < seg / 2);
    setRitmo(r.ritmo); ret.marcar(ok, r.ganho, r.ritmo.combo, r.subiu);
    anotarErro({ chave: atual.chave, jogo, frente: atual.texto, verso: atual.certa }, ok, dataLocal());
    setRes({ ok, disse });
  }
  function proxima() { setRes(null); setTxt(""); inicio.current = Date.now(); if (i + 1 >= fila.length) setFim(true); else setI(i + 1); }

  if (rodadas.length < 4) return <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">{vazio}</p>;
  return (
    <Palco jogo={jogo} titulo={titulo} cenario={cenario} ritmo={ritmo} fim={fim} ganho={ret.ganho} total={fila.length} feitas={i + (res ? 1 : 0)}
      onFim={onFim} onDeNovo={() => { setFim(false); setI(0); setRitmo(RITMO_INICIAL(ritmo.nivel)); }}>
      {atual && (
        <div key={ret.chave} className={`jogo-entra mx-auto max-w-2xl ${ret.classe}`}>
          {recordeFantasma != null && (
            <div className="mb-3 flex flex-col gap-1 text-[11px] text-white/55">
              <div className="flex items-center gap-2">Você hoje <div className="h-2 flex-1 overflow-hidden rounded bg-white/10"><div className="h-full bg-[#e2b553] transition-all" style={{ width: `${Math.min(100, (ritmo.xp / Math.max(1, recordeFantasma)) * 100)}%` }} /></div></div>
              <div className="flex items-center gap-2">Seu recorde <div className="h-2 flex-1 overflow-hidden rounded bg-white/10"><div className="h-full bg-[#7cc4ff]" style={{ width: `${Math.min(100, ((i + 1) / fila.length) * 100)}%` }} /></div></div>
            </div>
          )}
          <div className="mb-2 flex justify-between text-[12px] text-white/55">
            <span>{atual.rotulo}</span>
            <span className={`font-mono tabular-nums ${resta < 6 ? "jogo-pulsa text-[#ff7a6b]" : "text-[#f5d98f]"}`}>{Math.ceil(resta)} s</span>
          </div>
          <blockquote className="max-h-64 overflow-y-auto rounded-xl border border-white/10 bg-white/5 p-5 text-[15.5px] leading-relaxed">{atual.texto}</blockquote>
          {!res && (digitar ? (
            <form onSubmit={(e) => { e.preventDefault(); julgar(txt); }} className="mt-4 flex gap-2">
              <input autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} aria-label="Sua resposta" placeholder="Escreva a resposta"
                className="flex-1 rounded-lg border-2 border-[#e2b553]/60 bg-black/30 px-3 py-2 text-[16px] outline-none focus:border-[#e2b553]" />
              <button className="rounded-lg bg-[#e2b553] px-5 font-semibold text-black">Responder</button>
            </form>
          ) : (
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {opcoes.map((o) => <button key={o} onClick={() => julgar(o)} className="rounded-xl border border-white/15 bg-white/5 px-3 py-3 text-left text-[14px] hover:border-[#e2b553]">{o}</button>)}
            </div>
          ))}
          {res && (
            <div className="jogo-entra mt-4 rounded-xl bg-black/25 p-4 text-[14px]">
              <b className={res.ok ? "text-[#5fd39a]" : "text-[#ff7a6b]"}>{res.ok ? "Certo!" : res.disse ? "Errou." : "Tempo esgotado."}</b>{" "}
              <span className="text-white/85">Resposta: <b>{atual.certa}</b>{atual.explicacao ? ` · ${atual.explicacao}` : ""}</span>
              <div><button autoFocus onClick={proxima} className="mt-3 rounded-lg bg-[#e2b553] px-5 py-1.5 font-semibold text-black">Próxima</button></div>
            </div>
          )}
        </div>
      )}
    </Palco>
  );
}
