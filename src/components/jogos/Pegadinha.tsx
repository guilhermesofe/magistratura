import { useMemo, useRef, useState } from "react";
import { adulterar, embaralhar } from "../../conteudo";
import { RITMO_INICIAL, anotarErro, responder, segundosPorPergunta, type Ritmo } from "../../jogos/motor";
import { dataLocal } from "../../sm2";
import { Palco, useCronometro, useRetorno } from "./Palco";

export interface Tese { chave: string; rotulo: string; texto: string }

/** Caça à pegadinha: a tese verdadeira ou a versão adulterada, como as bancas fazem. Contra o relógio. */
export default function Pegadinha({ teses, rodadas = 12, onFim }: { teses: Tese[]; rodadas?: number; onFim?: (e: number, xp: number) => void }) {
  const fila = useMemo(() => embaralhar(teses).slice(0, rodadas).map((t) => {
    const adult = Math.random() < 0.55 ? adulterar(t.texto) : null;
    return { ...t, mostrado: adult?.texto ?? t.texto, adult };
  }), [teses, rodadas]);
  const [i, setI] = useState(0);
  const [ritmo, setRitmo] = useState<Ritmo>(RITMO_INICIAL(3));
  const [res, setRes] = useState<null | { ok: boolean; disse: "certa" | "pegadinha" }>(null);
  const [fim, setFim] = useState(false);
  const ret = useRetorno();
  const inicio = useRef(Date.now());
  const atual = fila[i];
  const seg = segundosPorPergunta(ritmo.nivel);
  const resta = useCronometro(seg, i, () => julgar(null), !res && !fim && !!atual);

  function julgar(disse: "certa" | "pegadinha" | null) {
    if (res || !atual) return;
    const ok = disse != null && (disse === "pegadinha") === !!atual.adult;
    const r = responder(ritmo, ok, (Date.now() - inicio.current) / 1000 < seg / 2);
    setRitmo(r.ritmo);
    ret.marcar(ok, r.ganho, r.ritmo.combo, r.subiu);
    anotarErro({ chave: atual.chave, jogo: "pegadinha", frente: atual.rotulo, verso: atual.texto }, ok, dataLocal());
    setRes({ ok, disse: disse ?? "certa" });
  }
  function proxima() {
    setRes(null); inicio.current = Date.now();
    if (i + 1 >= fila.length) setFim(true); else setI(i + 1);
  }

  if (teses.length < 4) return <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">Poucas teses vigentes das matérias já vistas para este jogo.</p>;

  return (
    <Palco jogo="pegadinha" titulo="Caça à pegadinha" cenario="noite" ritmo={ritmo} fim={fim} ganho={ret.ganho} total={fila.length} feitas={i + (res ? 1 : 0)}
      onFim={onFim} onDeNovo={() => { setFim(false); setI(0); setRitmo(RITMO_INICIAL(ritmo.nivel)); }}>
      {atual && (
        <div key={ret.chave} className={`jogo-entra mx-auto max-w-2xl ${ret.classe}`}>
          <div className="mb-2 flex justify-between text-[12px] text-white/55">
            <span>{atual.rotulo}</span>
            <span className={`font-mono tabular-nums ${resta < 6 ? "jogo-pulsa text-[#ff7a6b]" : "text-[#f5d98f]"}`}>{Math.ceil(resta)} s</span>
          </div>
          <blockquote className="rounded-xl border border-white/10 bg-white/5 p-5 text-[16.5px] leading-relaxed">“{atual.mostrado}”</blockquote>
          {!res ? (
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button onClick={() => julgar("certa")} className="rounded-xl bg-[#5fd39a] py-3 text-[16px] font-bold text-[#0f1f1a] hover:brightness-110">Tese certa</button>
              <button onClick={() => julgar("pegadinha")} className="rounded-xl bg-[#ff7a6b] py-3 text-[16px] font-bold text-[#1a0b08] hover:brightness-110">Pegadinha!</button>
            </div>
          ) : (
            <div className="jogo-entra mt-5 rounded-xl bg-black/25 p-4 text-[14px]">
              <div className={`font-display text-[18px] font-bold ${res.ok ? "text-[#5fd39a]" : "text-[#ff7a6b]"}`}>{res.ok ? "Acertou!" : "Caiu na pegadinha"}</div>
              {atual.adult
                ? <p className="mt-1 text-white/80">A banca trocou <b className="text-[#ff7a6b]">“{atual.adult.trocado}”</b> por <b className="text-[#5fd39a]">“{atual.adult.original}”</b>. Texto verdadeiro: “{atual.texto}”</p>
                : <p className="mt-1 text-white/80">O texto estava fiel à tese vigente.</p>}
              <button autoFocus onClick={proxima} className="mt-3 rounded-lg bg-[#e2b553] px-5 py-1.5 font-semibold text-black">Próxima</button>
            </div>
          )}
        </div>
      )}
    </Palco>
  );
}
