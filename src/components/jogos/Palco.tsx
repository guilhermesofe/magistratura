import { useEffect, useRef, useState, type ReactNode } from "react";
import { Flame, Star, Trophy, Volume2, VolumeX, Zap } from "lucide-react";
import { alternarSom, carregarSom, estrelasDaPartida, multiplicador, salvarRecorde, recorde as lerRecorde, tocar, type Ritmo } from "../../jogos/motor";

/** Moldura comum dos jogos: placar, combo, nível, cronômetro do jogo, ganhos flutuantes, confete e tela final. */
export function Palco({ jogo, titulo, cenario, ritmo, segundos, total, feitas, fim, onFim, onDeNovo, children, ganho }: {
  jogo: string; titulo: string; cenario?: string; ritmo: Ritmo; segundos?: number | null; total?: number; feitas?: number;
  fim: boolean; onFim?: (estrelas: number, xp: number) => void; onDeNovo?: () => void; children: ReactNode; ganho?: { n: number; k: number } | null;
}) {
  const [som, setSom] = useState(false);
  const [rec, setRec] = useState(0);
  const [novoRec, setNovoRec] = useState(false);
  const avisou = useRef(false);
  useEffect(() => { carregarSom().then(setSom); lerRecorde(jogo).then(setRec); }, [jogo]);
  useEffect(() => {
    if (!fim || avisou.current) return;
    avisou.current = true;
    tocar("vitoria");
    salvarRecorde(jogo, ritmo.xp).then(setNovoRec);
  }, [fim, jogo, ritmo.xp]);
  const mult = multiplicador(ritmo.combo);
  const est = estrelasDaPartida(ritmo);

  return (
    <div className="jogo-palco relative overflow-hidden rounded-2xl text-[#eef3ee]" data-cenario={cenario ?? "feltro"}>
      <header className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-white/10 px-5 py-3">
        <div className="font-display text-[18px] font-extrabold tracking-tight">{titulo}</div>
        <div className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[12px]" title="Nível do jogo: sobe com 3 acertos seguidos, desce com 2 erros seguidos">
          <Zap size={13} className="text-[#e2b553]" /> Nível {ritmo.nivel}
        </div>
        <div className={`flex items-center gap-1 text-[13px] transition ${ritmo.combo >= 3 ? "jogo-pulsa text-[#ffb547]" : "text-white/60"}`}>
          <Flame size={15} /> {ritmo.combo} {mult > 1 && <b className="ml-0.5 rounded bg-[#ffb547] px-1 text-[11px] text-black">x{mult}</b>}
        </div>
        <div className="ml-auto font-mono text-[14px] tabular-nums text-[#f5d98f]">{ritmo.xp} XP</div>
        <div className="text-[11px] text-white/50">recorde {rec}</div>
        <button onClick={async () => setSom(await alternarSom())} className="rounded p-1 hover:bg-white/10" title={som ? "Desligar som" : "Ligar som"}>
          {som ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
      </header>
      {segundos != null && !fim && <Relogio segundos={segundos} />}
      {total != null && <div className="h-1 bg-white/5"><div className="h-full bg-[#5fd39a] transition-all" style={{ width: `${Math.round(((feitas ?? 0) / Math.max(1, total)) * 100)}%` }} /></div>}
      {ganho && <div key={ganho.k} className="jogo-ganho pointer-events-none absolute right-8 top-14 z-20 font-display text-[26px] font-extrabold text-[#f5d98f]">+{ganho.n}</div>}

      <div className="relative min-h-[380px] p-5">
        {fim ? (
          <div className="jogo-entra mx-auto flex max-w-md flex-col items-center gap-3 py-8 text-center">
            {est >= 2 && <Confete />}
            <Trophy size={54} className="text-[#e2b553]" />
            <div className="font-display text-[30px] font-extrabold">{est === 3 ? "Perfeito!" : est === 2 ? "Muito bem!" : est === 1 ? "Passou!" : "Quase!"}</div>
            <div className="flex gap-1">{[1, 2, 3].map((n) => <Star key={n} size={34} className={n <= est ? "jogo-estrela fill-[#e2b553] text-[#e2b553]" : "text-white/20"} style={{ animationDelay: `${n * 0.18}s` }} />)}</div>
            <div className="text-white/70">{ritmo.acertos} acertos · {ritmo.erros} erros · maior combo {ritmo.melhorCombo} · nível {ritmo.nivel}</div>
            <div className="font-mono text-[22px] text-[#f5d98f]">+{ritmo.xp} XP</div>
            {novoRec && <div className="jogo-pulsa rounded-full bg-[#ffb547] px-3 py-1 text-[13px] font-bold text-black">NOVO RECORDE!</div>}
            {ritmo.erros > 0 && <div className="text-[12px] text-white/50">Os erros voltam nos próximos dias, até ficarem firmes.</div>}
            <div className="mt-3 flex gap-2">
              {onDeNovo && <button onClick={() => { avisou.current = false; setNovoRec(false); onDeNovo(); }} className="rounded-lg bg-[#e2b553] px-5 py-2 font-semibold text-black hover:brightness-110">Jogar de novo</button>}
              {onFim && <button onClick={() => onFim(est, ritmo.xp)} className="rounded-lg border border-white/20 px-5 py-2 hover:bg-white/10">Continuar</button>}
            </div>
          </div>
        ) : children}
      </div>
    </div>
  );
}

function Relogio({ segundos }: { segundos: number }) {
  const [t0] = useState(() => Date.now());
  const [, setTick] = useState(0);
  useEffect(() => { const i = setInterval(() => setTick((x) => x + 1), 200); return () => clearInterval(i); }, []);
  const resta = Math.max(0, segundos - (Date.now() - t0) / 1000);
  const pct = resta / segundos;
  return <div className="h-1.5 bg-white/5"><div className={`h-full transition-[width] duration-200 ${pct < 0.25 ? "bg-[#ff7a6b]" : "bg-[#e2b553]"}`} style={{ width: `${pct * 100}%` }} /></div>;
}

/** Cronômetro de uma pergunta: chama onAcabou ao zerar. Reinicia quando `chave` muda. */
export function useCronometro(segundos: number, chave: unknown, onAcabou: () => void, ativo = true) {
  const [resta, setResta] = useState(segundos);
  const cb = useRef(onAcabou); cb.current = onAcabou;
  useEffect(() => {
    if (!ativo) return;
    const t0 = Date.now();
    setResta(segundos);
    const i = setInterval(() => {
      const r = segundos - (Date.now() - t0) / 1000;
      setResta(Math.max(0, r));
      if (r <= 0) { clearInterval(i); cb.current(); }
    }, 250);
    return () => clearInterval(i);
  }, [segundos, chave, ativo]);
  return resta;
}

export function Confete() {
  const cores = ["#e2b553", "#5fd39a", "#7cc4ff", "#ff7a6b", "#f5d98f"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: 60 }, (_, i) => (
        <i key={i} className="jogo-confete absolute top-0 block h-2.5 w-1.5 rounded-sm"
          style={{ left: `${(i * 37) % 100}%`, background: cores[i % cores.length], animationDelay: `${(i % 12) * 0.07}s`, animationDuration: `${1.6 + (i % 5) * 0.3}s` }} />
      ))}
    </div>
  );
}

/** Retorno imediato: sacode no erro, brilha no acerto. */
export function useRetorno() {
  const [estado, setEstado] = useState<{ tipo: "ok" | "erro"; k: number } | null>(null);
  const [ganho, setGanho] = useState<{ n: number; k: number } | null>(null);
  return {
    classe: estado ? (estado.tipo === "ok" ? "jogo-brilha" : "jogo-sacode") : "",
    chave: estado?.k ?? 0,
    ganho,
    marcar(ok: boolean, n = 0, combo = 0, subiu = false) {
      const k = Date.now();
      setEstado({ tipo: ok ? "ok" : "erro", k });
      if (ok && n) setGanho({ n, k });
      tocar(subiu ? "nivel" : ok ? (combo >= 3 ? "combo" : "acerto") : "erro");
    },
  };
}
