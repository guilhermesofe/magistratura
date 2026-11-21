import { useEffect, useMemo, useRef, useState } from "react";
import { embaralhar } from "../../conteudo";
import { RITMO_INICIAL, anotarErro, lerErros, responder, tocar, vencidos, type Ritmo } from "../../jogos/motor";
import { dataLocal } from "../../sm2";
import { Palco, useRetorno } from "./Palco";

export interface Par { chave: string; a: string; b: string; origem: string }

/** Tabuleiros: de 6 a 24 pares. A fase sobe quando você limpa o tabuleiro dentro do tempo. */
const TABULEIROS = [
  { pares: 6, cols: 4, seg: 75 }, { pares: 8, cols: 4, seg: 95 }, { pares: 12, cols: 6, seg: 140 },
  { pares: 15, cols: 6, seg: 170 }, { pares: 18, cols: 6, seg: 200 }, { pares: 24, cols: 8, seg: 260 },
];

interface Carta { id: number; par: string; texto: string; lado: "a" | "b"; origem: string }

/** Memória de cartas: conceito ↔ definição (das apostilas) e número ↔ tese (jurisprudência vigente). */
export default function MemoriaCartas({ pares, onFim, faseInicial = 0 }: { pares: Par[]; onFim?: (estrelas: number, xp: number) => void; faseInicial?: number }) {
  const [fase, setFase] = useState(faseInicial);
  const [rodada, setRodada] = useState(0);
  const [ritmo, setRitmo] = useState<Ritmo>(RITMO_INICIAL(3));
  const [abertas, setAbertas] = useState<number[]>([]);
  const [achadas, setAchadas] = useState<Set<string>>(new Set());
  const [vistas, setVistas] = useState<Set<number>>(new Set());
  const [fim, setFim] = useState(false);
  const [t0, setT0] = useState(Date.now());
  const [agora, setAgora] = useState(Date.now());
  const [errosHoje, setErrosHoje] = useState<string[]>([]);
  const ret = useRetorno();
  const trava = useRef(false);
  const tab = TABULEIROS[Math.min(fase, TABULEIROS.length - 1)];

  useEffect(() => { lerErros().then((l) => setErrosHoje(vencidos(l, "cartas", dataLocal()).map((e) => e.chave))); }, []);
  // Monta o tabuleiro: primeiro os pares que você errou e que vencem hoje, depois sorteados
  const cartas = useMemo<Carta[]>(() => {
    const primeiro = pares.filter((p) => errosHoje.includes(p.chave));
    const resto = embaralhar(pares.filter((p) => !errosHoje.includes(p.chave)));
    const escolhidos = [...primeiro, ...resto].slice(0, tab.pares);
    let id = 0;
    return embaralhar(escolhidos.flatMap((p) => [
      { id: id++, par: p.chave, texto: p.a, lado: "a" as const, origem: p.origem },
      { id: id++, par: p.chave, texto: p.b, lado: "b" as const, origem: p.origem },
    ]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pares, fase, rodada, errosHoje.length]);

  // cada tabuleiro começa com as cartas abertas por 10 s (para ver o conteúdo); depois viram e o relógio começa
  const ESPIAR = 10_000;
  const [espiarAte, setEspiarAte] = useState(0);
  useEffect(() => { const fimEspiar = Date.now() + ESPIAR; setEspiarAte(fimEspiar); setAchadas(new Set()); setAbertas([]); setVistas(new Set()); setT0(fimEspiar); }, [cartas]);
  const espiando = agora < espiarAte;
  useEffect(() => { const i = setInterval(() => setAgora(Date.now()), 250); return () => clearInterval(i); }, []);
  const resta = Math.max(0, tab.seg - Math.max(0, agora - t0) / 1000);
  const total = cartas.length / 2;

  useEffect(() => {
    if (fim || !cartas.length) return;
    if (achadas.size === total) {
      // Tabuleiro limpo: sobe de fase (tabuleiro maior) ou encerra no último
      tocar("nivel");
      if (fase + 1 < TABULEIROS.length && fase - faseInicial < 2) setTimeout(() => setFase((f) => f + 1), 900);
      else setFim(true);
    } else if (resta <= 0 && !espiando) setFim(true);
  }, [achadas, resta, total, fim, fase, faseInicial, cartas.length, espiando]);

  function clicar(c: Carta) {
    if (espiando || trava.current || fim || achadas.has(c.par) || abertas.includes(c.id)) return;
    tocar("virar");
    const novas = [...abertas, c.id];
    setAbertas(novas);
    if (novas.length < 2) return;
    trava.current = true;
    const [x, y] = novas.map((id) => cartas.find((k) => k.id === id)!);
    const ok = x.par === y.par && x.lado !== y.lado;
    // Errar um par que você já tinha visto conta como erro de memória
    const contaErro = !ok && (vistas.has(x.id) && vistas.has(y.id));
    setVistas(new Set([...vistas, x.id, y.id]));
    if (ok || contaErro) {
      const r = responder(ritmo, ok, (Date.now() - t0) / 1000 < tab.seg / 2);
      setRitmo(r.ritmo);
      ret.marcar(ok, r.ganho, r.ritmo.combo, r.subiu);
      const p = pares.find((q) => q.chave === (ok ? x.par : x.par));
      if (p) anotarErro({ chave: p.chave, jogo: "cartas", frente: p.a, verso: p.b }, ok, dataLocal());
    }
    setTimeout(() => {
      if (ok) setAchadas(new Set([...achadas, x.par]));
      setAbertas([]);
      trava.current = false;
    }, ok ? 450 : 1700); // errou: as duas cartas ficam abertas um pouco mais, para memorizar
  }

  if (pares.length < 6) return <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">Ainda não há conceitos suficientes das aulas já vistas para montar o tabuleiro.</p>;

  return (
    <Palco jogo="cartas" titulo={`Memória de cartas · tabuleiro ${fase + 1}`} cenario="biblioteca" ritmo={ritmo} fim={fim} ganho={ret.ganho}
      total={total} feitas={achadas.size} onFim={onFim}
      onDeNovo={() => { setFim(false); setRitmo(RITMO_INICIAL(ritmo.nivel)); setFase(faseInicial); setRodada((r) => r + 1); }}>
      <div className="mb-3 flex items-center justify-between text-[12.5px] text-white/60">
        <span>{espiando ? "Memorize: as cartas viram em instantes" : `${achadas.size} de ${total} pares · encontre o conceito e a definição`}</span>
        {espiando ? <span className="jogo-pulsa font-mono text-[15px] tabular-nums text-[#5fd39a]">vira em {Math.ceil((espiarAte - agora) / 1000)}s</span> : <span className={`font-mono text-[15px] tabular-nums ${resta < 15 ? "jogo-pulsa text-[#ff7a6b]" : "text-[#f5d98f]"}`}>{Math.floor(resta / 60)}:{String(Math.floor(resta % 60)).padStart(2, "0")}</span>}
      </div>
      <div key={ret.chave} className={`grid gap-2 ${ret.classe}`} style={{ gridTemplateColumns: `repeat(${tab.cols}, minmax(0, 1fr))` }}>
        {cartas.map((c) => {
          const aberta = espiando || abertas.includes(c.id) || achadas.has(c.par);
          return (
            <button key={c.id} onClick={() => clicar(c)} aria-label={aberta ? c.texto : "Carta virada"}
              className={`carta-3d ${aberta ? "virada" : ""} ${tab.cols >= 8 ? "h-[92px]" : "h-[118px]"} ${achadas.has(c.par) ? "opacity-60" : ""}`}>
              <div className="miolo">
                <div className="face grid place-items-center border border-white/10 bg-gradient-to-br from-[#2a4a40] to-[#16302a] shadow-md hover:brightness-125">
                  <span className="font-display text-[26px] text-[#e2b553]/70">§</span>
                </div>
                <div className={`face verso flex flex-col justify-center overflow-hidden p-2 text-left ${c.lado === "a" ? "bg-[#f5ecd6] text-[#1b1a14]" : "bg-[#eef3ee] text-[#16302a]"} ${achadas.has(c.par) ? "ring-2 ring-[#5fd39a]" : ""}`}>
                  <span className={`${c.lado === "a" ? "font-display font-bold" : ""} ${c.texto.length > 120 ? "text-[10px]" : c.texto.length > 60 ? "text-[11px]" : "text-[12.5px]"} leading-snug`}>{c.texto.length > 190 ? c.texto.slice(0, 187) + "…" : c.texto}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </Palco>
  );
}
