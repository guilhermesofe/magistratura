import { useMemo, useRef, useState } from "react";
import { embaralhar, type JurisJogo } from "../../conteudo";
import { RITMO_INICIAL, anotarErro, responder, segundosPorPergunta, type Ritmo } from "../../jogos/motor";
import { dataLocal } from "../../sm2";
import { Palco, useCronometro, useRetorno } from "./Palco";

const ROT: Record<string, string> = { sumula_vinculante: "Súmula Vinculante", sumula: "Súmula", tema_rg: "Tema RG", repetitivo: "Tema Repetitivo" };
export const rotuloJuris = (j: JurisJogo) => `${ROT[j.tipo] ?? j.tipo} ${j.numero} · ${j.tribunal}`;

/** Número ↔ tese (só jurisprudência vigente). Até o nível 3 escolhe; do 4 ao 6 digita o número; do 7 em diante, o inverso. */
export default function NumeroTese({ decisoes, rodadas = 12, onFim }: { decisoes: JurisJogo[]; rodadas?: number; onFim?: (e: number, xp: number) => void }) {
  const base = useMemo(() => decisoes.filter((d) => ROT[d.tipo] && /^\d+$/.test(d.numero)), [decisoes]);
  const fila = useMemo(() => embaralhar(base).slice(0, rodadas), [base, rodadas]);
  const [i, setI] = useState(0);
  const [ritmo, setRitmo] = useState<Ritmo>(RITMO_INICIAL(3));
  const [txt, setTxt] = useState("");
  const [res, setRes] = useState<null | boolean>(null);
  const [fim, setFim] = useState(false);
  const ret = useRetorno();
  const inicio = useRef(Date.now());
  const atual = fila[i];
  const modo = ritmo.nivel <= 3 ? "escolher" : ritmo.nivel <= 6 ? "digitar" : "inverso";
  const opcoes = useMemo(() => {
    if (!atual) return [];
    const mesmas = base.filter((d) => d.id !== atual.id && d.tribunal === atual.tribunal && d.tipo === atual.tipo);
    const perto = mesmas.filter((d) => d.materia === atual.materia);
    return embaralhar([atual, ...embaralhar(perto.length >= 3 ? perto : mesmas).slice(0, 3)]);
  }, [atual, base, modo]); // eslint-disable-line react-hooks/exhaustive-deps
  const seg = segundosPorPergunta(ritmo.nivel) + (modo === "inverso" ? 10 : 0);
  const resta = useCronometro(seg, `${i}-${modo}`, () => julgar(false), res == null && !fim && !!atual);

  function julgar(ok: boolean) {
    if (res != null || !atual) return;
    const r = responder(ritmo, ok, (Date.now() - inicio.current) / 1000 < seg / 2);
    setRitmo(r.ritmo);
    ret.marcar(ok, r.ganho, r.ritmo.combo, r.subiu);
    anotarErro({ chave: `juris#${atual.id}`, jogo: "numero", frente: rotuloJuris(atual), verso: atual.enunciado }, ok, dataLocal());
    setRes(ok);
  }
  function proxima() { setRes(null); setTxt(""); inicio.current = Date.now(); if (i + 1 >= fila.length) setFim(true); else setI(i + 1); }

  if (base.length < 8) return <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">Poucas súmulas e temas vigentes das matérias já vistas.</p>;

  return (
    <Palco jogo="numero" titulo="Número ↔ tese" cenario="cofre" ritmo={ritmo} fim={fim} ganho={ret.ganho} total={fila.length} feitas={i + (res != null ? 1 : 0)}
      onFim={onFim} onDeNovo={() => { setFim(false); setI(0); setRitmo(RITMO_INICIAL(ritmo.nivel)); }}>
      {atual && (
        <div key={ret.chave} className={`jogo-entra mx-auto max-w-2xl ${ret.classe}`}>
          <div className="mb-2 flex justify-between text-[12px] text-white/55">
            <span>{atual.materia} · {modo === "escolher" ? "qual o número?" : modo === "digitar" ? "digite o número" : "qual é a tese?"}</span>
            <span className={`font-mono tabular-nums ${resta < 6 ? "jogo-pulsa text-[#ff7a6b]" : "text-[#f5d98f]"}`}>{Math.ceil(resta)} s</span>
          </div>
          {modo !== "inverso"
            ? <blockquote className="rounded-xl border border-white/10 bg-white/5 p-5 text-[16px] leading-relaxed">“{atual.enunciado}”</blockquote>
            : <div className="rounded-xl border border-[#e2b553]/40 bg-black/30 p-6 text-center font-mono text-[28px] text-[#f5d98f]">{rotuloJuris(atual)}</div>}
          <div className="mt-4">
            {modo === "escolher" && (
              <div className="grid grid-cols-2 gap-3">
                {opcoes.map((o) => (
                  <button key={o.id} disabled={res != null} onClick={() => julgar(o.id === atual.id)}
                    className={`rounded-xl border px-3 py-3 font-mono text-[17px] transition ${res != null && o.id === atual.id ? "border-[#5fd39a] bg-[#5fd39a]/20" : "border-white/15 bg-white/5 hover:border-[#e2b553]"}`}>
                    {ROT[o.tipo]} {o.numero}
                  </button>
                ))}
              </div>
            )}
            {modo === "digitar" && (
              <form onSubmit={(e) => { e.preventDefault(); if (res != null) proxima(); else julgar(txt.replace(/\D/g, "") === atual.numero); }} className="flex items-center justify-center gap-3">
                <span className="font-mono text-[22px] text-white/70">{ROT[atual.tipo]} {atual.tribunal}</span>
                <input autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} inputMode="numeric" aria-label="Número"
                  className="w-28 rounded-lg border-2 border-[#e2b553] bg-black/30 px-3 py-2 text-center font-mono text-[24px] text-[#f5d98f] outline-none" />
                {res == null && <button className="rounded-lg bg-[#e2b553] px-4 py-2 font-semibold text-black">Abrir o cofre</button>}
              </form>
            )}
            {modo === "inverso" && (
              <div className="flex flex-col gap-2">
                {opcoes.map((o) => (
                  <button key={o.id} disabled={res != null} onClick={() => julgar(o.id === atual.id)}
                    className={`rounded-xl border p-3 text-left text-[13.5px] leading-snug ${res != null && o.id === atual.id ? "border-[#5fd39a] bg-[#5fd39a]/15" : "border-white/15 bg-white/5 hover:border-[#e2b553]"}`}>
                    {o.enunciado.length > 260 ? o.enunciado.slice(0, 257) + "…" : o.enunciado}
                  </button>
                ))}
              </div>
            )}
          </div>
          {res != null && (
            <div className="jogo-entra mt-4 rounded-xl bg-black/25 p-3 text-[14px]">
              <b className={res ? "text-[#5fd39a]" : "text-[#ff7a6b]"}>{res ? "Cofre aberto!" : "Trancado."}</b>{" "}
              <span className="text-white/80">{rotuloJuris(atual)}: “{atual.enunciado.slice(0, 220)}{atual.enunciado.length > 220 ? "…" : ""}”</span>
              <div><button autoFocus onClick={proxima} className="mt-2 rounded-lg bg-[#e2b553] px-5 py-1.5 font-semibold text-black">Próxima</button></div>
            </div>
          )}
        </div>
      )}
    </Palco>
  );
}
