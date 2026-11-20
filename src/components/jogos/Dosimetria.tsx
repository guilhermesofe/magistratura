import { useMemo, useRef, useState } from "react";
import { RITMO_INICIAL, responder, type Ritmo } from "../../jogos/motor";
import { cenario, confereDias, fmt } from "../../jogos/dosimetria";
import { Palco, useCronometro, useRetorno } from "./Palco";

const FASES = [["base", "1ª fase · pena-base"], ["intermediaria", "2ª fase · pena intermediária"], ["definitiva", "3ª fase · pena definitiva"]] as const;
type Campo = { anos: string; meses: string; dias: string };
const VAZIO: Campo = { anos: "", meses: "", dias: "" };

/** Dosimetria relâmpago: calcule as três fases (CP, art. 68) contra o relógio. */
export default function Dosimetria({ rodadas = 6, onFim }: { rodadas?: number; onFim?: (e: number, xp: number) => void }) {
  const [i, setI] = useState(0);
  const [ritmo, setRitmo] = useState<Ritmo>(RITMO_INICIAL(2));
  const c = useMemo(() => cenario(ritmo.nivel), [i]); // eslint-disable-line react-hooks/exhaustive-deps
  const [campos, setCampos] = useState<Record<string, Campo>>({ base: VAZIO, intermediaria: VAZIO, definitiva: VAZIO });
  const [res, setRes] = useState<Record<string, boolean> | null>(null);
  const [fim, setFim] = useState(false);
  const ret = useRetorno();
  const inicio = useRef(Date.now());
  const seg = Math.max(60, 150 - ritmo.nivel * 9);
  const resta = useCronometro(seg, i, () => conferir(true), !res && !fim);

  function conferir(esgotou = false) {
    if (res) return;
    const n = (s: string) => Number(s.replace(",", ".")) || 0;
    const r: Record<string, boolean> = {};
    for (const [k] of FASES) r[k] = !esgotou && confereDias(n(campos[k].anos), n(campos[k].meses), n(campos[k].dias), c[k]);
    let rt = ritmo, ganhoTotal = 0, subiu = false;
    for (const [k] of FASES) { const x = responder(rt, r[k], (Date.now() - inicio.current) / 1000 < seg / 2); rt = x.ritmo; ganhoTotal += x.ganho; subiu ||= x.subiu; }
    setRitmo(rt); ret.marcar(r.definitiva, ganhoTotal, rt.combo, subiu);
    setRes(r);
  }
  function proxima() { setRes(null); setCampos({ base: VAZIO, intermediaria: VAZIO, definitiva: VAZIO }); inicio.current = Date.now(); if (i + 1 >= rodadas) setFim(true); else setI(i + 1); }

  return (
    <Palco jogo="dosimetria" titulo="Dosimetria relâmpago" cenario="tribunal" ritmo={ritmo} fim={fim} ganho={ret.ganho} total={rodadas} feitas={i + (res ? 1 : 0)}
      onFim={onFim} onDeNovo={() => { setFim(false); setI(0); setRitmo(RITMO_INICIAL(ritmo.nivel)); }}>
      <div key={ret.chave} className={`jogo-entra mx-auto max-w-2xl ${ret.classe}`}>
        <div className="mb-2 flex justify-between text-[12px] text-white/55">
          <span>Caso {i + 1} de {rodadas} · mês de 30 dias, tolerância de 1 dia</span>
          <span className={`font-mono tabular-nums ${resta < 15 ? "jogo-pulsa text-[#ff7a6b]" : "text-[#f5d98f]"}`}>{Math.floor(resta / 60)}:{String(Math.floor(resta % 60)).padStart(2, "0")}</span>
        </div>
        <ul className="rounded-xl border border-white/10 bg-white/5 p-4 text-[14.5px] leading-relaxed">{c.enunciado.map((l) => <li key={l}>• {l}</li>)}</ul>
        <form onSubmit={(e) => { e.preventDefault(); if (res) proxima(); else conferir(); }} className="mt-4 flex flex-col gap-2">
          {FASES.map(([k, rot], idx) => (
            <div key={k} className={`flex flex-wrap items-center gap-2 rounded-lg p-2 ${res ? (res[k] ? "bg-[#5fd39a]/15" : "bg-[#ff7a6b]/15") : "bg-black/20"}`}>
              <span className="w-56 text-[13px] text-white/75">{rot}</span>
              {(["anos", "meses", "dias"] as const).map((u, j) => (
                <label key={u} className="flex items-center gap-1 text-[12px] text-white/55">
                  <input autoFocus={idx === 0 && j === 0} inputMode="numeric" value={campos[k][u]} disabled={!!res} aria-label={`${rot}: ${u}`}
                    onChange={(e) => setCampos({ ...campos, [k]: { ...campos[k], [u]: e.target.value } })}
                    className="w-14 rounded-md border border-white/20 bg-white/10 px-2 py-1 text-center font-mono text-[15px] text-[#f5d98f] outline-none focus:ring-1 focus:ring-[#e2b553]" />{u}
                </label>
              ))}
              {res && <span className="text-[12.5px] text-white/80">= {fmt(c[k])}</span>}
            </div>
          ))}
          <button className="mt-1 self-end rounded-lg bg-[#e2b553] px-5 py-1.5 font-semibold text-black">{res ? "Próximo caso ↵" : "Sentenciar ↵"}</button>
        </form>
      </div>
    </Palco>
  );
}
