import { useEffect, useMemo, useState } from "react";
import { Gavel } from "lucide-react";
import { embaralhar } from "../../conteudo";
import { RITMO_INICIAL, anotarErro, responder, type Ritmo } from "../../jogos/motor";
import { dataLocal } from "../../sm2";
import { Palco, useRetorno } from "./Palco";
import type { Par } from "./MemoriaCartas";

const sem = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
const LETRAS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** Forca do instituto: a definição é a dica; soletre o termo. O martelo bate a cada letra errada. */
export default function Forca({ pares, n = 8, onFim }: { pares: Par[]; n?: number; onFim?: (e: number, xp: number) => void }) {
  const base = useMemo(() => pares.filter((p) => !p.a.includes(":") && sem(p.a).replace(/[^A-Z]/g, "").length >= 5 && p.a.length <= 32), [pares]);
  const fila = useMemo(() => embaralhar(base).slice(0, n), [base, n]);
  const [i, setI] = useState(0);
  const [ritmo, setRitmo] = useState<Ritmo>(RITMO_INICIAL(3));
  const [tentadas, setTentadas] = useState<string[]>([]);
  const [fim, setFim] = useState(false);
  const [acabou, setAcabou] = useState<null | boolean>(null);
  const ret = useRetorno();
  const atual = fila[i];
  const alvo = atual ? sem(atual.a) : "";
  const vidas = Math.max(3, 8 - Math.floor(ritmo.nivel / 2)); // mais nível, menos batidas do martelo
  const erros = tentadas.filter((l) => !alvo.includes(l)).length;
  const ganhou = !!alvo && [...alvo].every((c) => !/[A-Z]/.test(c) || tentadas.includes(c));

  useEffect(() => {
    if (!atual || acabou != null) return;
    if (ganhou || erros >= vidas) {
      const ok = ganhou;
      const r = responder(ritmo, ok, erros <= 1);
      setRitmo(r.ritmo); ret.marcar(ok, r.ganho, r.ritmo.combo, r.subiu);
      anotarErro({ chave: atual.chave, jogo: "forca", frente: atual.b, verso: atual.a }, ok, dataLocal());
      setAcabou(ok);
    }
  }, [ganhou, erros]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const k = (e: KeyboardEvent) => { const l = sem(e.key); if (/^[A-Z]$/.test(l)) chutar(l); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  });
  function chutar(l: string) { if (acabou == null && !tentadas.includes(l)) setTentadas([...tentadas, l]); }
  function proxima() { setTentadas([]); setAcabou(null); if (i + 1 >= fila.length) setFim(true); else setI(i + 1); }

  if (base.length < 4) return <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">Poucos termos das aulas já vistas para a forca.</p>;
  return (
    <Palco jogo="forca" titulo="Forca do instituto" cenario="tribunal" ritmo={ritmo} fim={fim} ganho={ret.ganho} total={fila.length} feitas={i + (acabou != null ? 1 : 0)}
      onFim={onFim} onDeNovo={() => { setFim(false); setI(0); setRitmo(RITMO_INICIAL(ritmo.nivel)); }}>
      {atual && (
        <div key={ret.chave} className={`jogo-entra mx-auto flex max-w-2xl flex-col items-center gap-4 ${ret.classe}`}>
          <div className="text-[12px] text-white/55">{atual.origem}</div>
          <p className="rounded-xl border border-white/10 bg-white/5 p-4 text-center text-[15px] leading-relaxed">“{atual.b.length > 260 ? atual.b.slice(0, 257) + "…" : atual.b}”</p>
          <div className="flex items-center gap-1">
            {Array.from({ length: vidas }, (_, k) => <Gavel key={k} size={20} className={k < erros ? "text-[#ff7a6b]" : "text-white/25"} />)}
          </div>
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 font-mono text-[26px] tracking-[0.2em] text-[#f5d98f]">
            {atual.a.split(" ").map((pal, k) => (
              <span key={k} className="whitespace-nowrap">{[...pal].map((c, j) => {
                const n = sem(c), letra = /[A-Z]/.test(n), visivel = !letra || tentadas.includes(n) || acabou != null;
                return <span key={j} className={`inline-block w-[1.1em] border-b-2 border-[#e2b553]/60 text-center ${acabou === false && letra && !tentadas.includes(n) ? "text-[#ff7a6b]" : ""}`}>{visivel ? c.toUpperCase() : " "}</span>;
              })}</span>
            ))}
          </div>
          {acabou == null ? (
            <div className="flex max-w-xl flex-wrap justify-center gap-1.5">
              {LETRAS.map((l) => (
                <button key={l} onClick={() => chutar(l)} disabled={tentadas.includes(l)}
                  className={`h-9 w-9 rounded-md font-mono text-[15px] font-bold ${tentadas.includes(l) ? (alvo.includes(l) ? "bg-[#5fd39a]/30 text-[#bff0d6]" : "bg-[#ff7a6b]/20 text-white/30") : "bg-white/10 hover:bg-[#e2b553] hover:text-black"}`}>{l}</button>
              ))}
            </div>
          ) : (
            <div className="text-center">
              <b className={acabou ? "text-[#5fd39a]" : "text-[#ff7a6b]"}>{acabou ? "Soletrou!" : "O martelo bateu."}</b> <span className="text-white/80">{atual.a}</span>
              <div><button autoFocus onClick={proxima} className="mt-3 rounded-lg bg-[#e2b553] px-5 py-1.5 font-semibold text-black">Próxima</button></div>
            </div>
          )}
          <div className="text-[11.5px] text-white/40">Dá para digitar as letras no teclado.</div>
        </div>
      )}
    </Palco>
  );
}
