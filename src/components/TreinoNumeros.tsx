import { useEffect, useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import InfoInstrumento from "./InfoInstrumento";
import { jurisParaTreinar, responderTreinoJuris, salvarMnemonicoJuris } from "../db";
import { INTERVALO_CAIXA, codigoFonetico, esconderNumero, nomeCurto, superada, type Decisao } from "../juris";

type Cartao = Decisao & { mnemonico: string | null; caixa: number };
type Modo = "tese" | "numero";

/**
 * Decorar o número de cada súmula e tema: ora aparece a tese e se digita o número,
 * ora aparece o número e se escolhe a tese. Acertou, o cartão sobe de caixa e volta mais tarde.
 * O sistema fonético e o mnemônico do próprio estudante ajudam a prender o número.
 */
export default function TreinoNumeros({ materias }: { materias: string[] }) {
  const [materia, setMateria] = useState("");
  const [tribunal, setTribunal] = useState("");
  const [fila, setFila] = useState<Cartao[] | null>(null);
  const [i, setI] = useState(0);
  const [modo, setModo] = useState<Modo>("tese");
  const [resposta, setResposta] = useState("");
  const [resultado, setResultado] = useState<null | boolean>(null);
  const [opcoes, setOpcoes] = useState<Cartao[]>([]);
  const [mnemonico, setMnemonico] = useState("");
  const [placar, setPlacar] = useState({ certo: 0, errado: 0 });

  async function comecar() {
    const f = await jurisParaTreinar({ materia: materia || undefined, tribunal: tribunal || undefined }, 20);
    setFila(f); setI(0); setPlacar({ certo: 0, errado: 0 }); preparar(f, 0);
  }
  function preparar(f: Cartao[], n: number) {
    const c = f[n]; if (!c) return;
    const m: Modo = Math.random() < 0.5 ? "tese" : "numero";
    setModo(m); setResposta(""); setResultado(null); setMnemonico(c.mnemonico ?? "");
    // Distratores da mesma matéria, para a escolha não ser óbvia
    const outros = f.filter((x) => x.id !== c.id).sort(() => Math.random() - 0.5).slice(0, 3);
    setOpcoes([c, ...outros].sort(() => Math.random() - 0.5));
  }
  useEffect(() => { setFila(null); }, [materia, tribunal]);

  const c = fila?.[i];
  async function responder(acertou: boolean) {
    if (!c || resultado !== null) return;
    setResultado(acertou);
    setPlacar((p) => (acertou ? { ...p, certo: p.certo + 1 } : { ...p, errado: p.errado + 1 }));
    await responderTreinoJuris(c.id, acertou, c.caixa, INTERVALO_CAIXA);
  }
  async function proximo() {
    if (c && mnemonico.trim() !== (c.mnemonico ?? "")) await salvarMnemonicoJuris(c.id, mnemonico);
    const n = i + 1; setI(n); if (fila) preparar(fila, n);
  }

  const campo = "rounded-md border border-line bg-surface px-2 py-1.5 text-[13px] outline-none focus:border-brass";
  return (
    <div className="mx-auto max-w-[760px] space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        <select className={campo} value={tribunal} onChange={(e) => setTribunal(e.target.value)}><option value="">STF e STJ</option><option>STF</option><option>STJ</option></select>
        <select className={campo} value={materia} onChange={(e) => setMateria(e.target.value)}><option value="">Todas as matérias</option>{materias.map((m) => <option key={m}>{m}</option>)}</select>
        <button onClick={comecar} className="rounded-md bg-brand px-3 py-1.5 font-semibold text-brand-ink">{fila ? "Recomeçar" : "Começar"} (20 da vez)</button>
        {fila && <span className="text-ink-3">{Math.min(i + 1, fila.length)} / {fila.length} · {placar.certo} certas · {placar.errado} erradas</span>}
      </div>

      {fila && !fila.length && <p className="text-[13.5px] text-ink-3">Nada vencido para treinar agora neste filtro. Volte amanhã ou escolha outra matéria.</p>}
      {fila && fila.length > 0 && !c && (
        <div className="rounded-lg border border-line bg-surface p-5 text-[14px]">
          Rodada concluída: {placar.certo} certas e {placar.errado} erradas. As erradas voltam amanhã; as certas, mais tarde (1, 3, 7, 21 e 60 dias).
          <button onClick={comecar} className="ml-3 inline-flex items-center gap-1 text-brass"><RotateCcw size={13} /> Outra rodada</button>
        </div>
      )}

      {c && (
        <div className="space-y-4 rounded-lg border border-line bg-surface p-5">
          <div className="flex items-center gap-2 text-[11.5px] uppercase tracking-wide text-ink-3">{c.tribunal} · {c.materia} · {c.assunto}{superada(c.situacao) ? " · SUPERADA" : ""}<InfoInstrumento decisao={c} lado="direita" /></div>
          {modo === "tese" ? (
            <>
              <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{esconderNumero(c.enunciado, c.numero)}</p>
              <form onSubmit={(e) => { e.preventDefault(); responder(resposta.replace(/\D/g, "") === c.numero.replace(/\D/g, "")); }} className="flex items-center gap-2">
                <span className="text-[13px] text-ink-2">{nomeCurto({ ...c, numero: "…" })} — qual é o número?</span>
                <input autoFocus value={resposta} onChange={(e) => setResposta(e.target.value)} disabled={resultado !== null} inputMode="numeric" className={`${campo} w-28`} />
                {resultado === null && <button className="rounded-md border border-line px-3 py-1.5 text-[13px] hover:border-brass">Conferir</button>}
              </form>
            </>
          ) : (
            <>
              <p className="font-display text-[28px]">{nomeCurto(c)}{c.processo && c.tipo !== "controle_concentrado" ? <span className="ml-2 text-[14px] text-ink-3">{c.processo}</span> : null}</p>
              <p className="text-[13px] text-ink-2">Qual é a tese?</p>
              <div className="space-y-2">
                {opcoes.map((o) => (
                  <button key={o.id} disabled={resultado !== null} onClick={() => responder(o.id === c.id)}
                    className={`block w-full rounded-md border px-3 py-2 text-left text-[13px] leading-snug ${resultado !== null && o.id === c.id ? "border-q4 bg-q4/10" : "border-line hover:border-brass"}`}>
                    {o.enunciado.length > 320 ? `${esconderNumero(o.enunciado, o.numero).slice(0, 320)}…` : esconderNumero(o.enunciado, o.numero)}
                  </button>
                ))}
              </div>
            </>
          )}

          {resultado !== null && (
            <div className={`space-y-3 rounded-md border p-3 ${resultado ? "border-q4/50 bg-q4/5" : "border-q1/50 bg-q1/5"}`}>
              <div className="flex items-center gap-2 text-[14px] font-semibold">
                {resultado ? <Check size={16} className="text-q4" /> : <X size={16} className="text-q1" />}
                {nomeCurto(c)} {resultado ? "— certo" : "— é este o número"}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
                <span className="text-ink-3">Sons do número:</span>
                {codigoFonetico(c.numero).map((x, k) => (
                  <span key={k} className="rounded border border-line bg-paper px-1.5 py-0.5"><b>{x.algarismo}</b> = {x.som}</span>
                ))}
              </div>
              <label className="block text-[12.5px] text-ink-2">
                Seu mnemônico (palavra ou frase com esses sons, ligada à tese — fica salvo e aparece no grafo)
                <input value={mnemonico} onChange={(e) => setMnemonico(e.target.value)} placeholder="Ex.: Tema 1068, T-S-J-F: “TeSe do Júri, Fim”"
                  className={`${campo} mt-1 w-full`} />
              </label>
              <button onClick={proximo} className="rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink">Próximo</button>
            </div>
          )}
        </div>
      )}

      {!fila && (
        <div className="rounded-lg border border-line bg-surface p-5 text-[13.5px] leading-relaxed text-ink-2">
          <b className="text-ink">Como decorar os números:</b> cada algarismo vira um som de consoante (0 = S/Z, 1 = T/D, 2 = N, 3 = M, 4 = R, 5 = L, 6 = J/CH, 7 = C/K/G, 8 = F/V, 9 = P/B).
          Monte uma palavra ou frase com esses sons que lembre a tese, e ela devolve o número. Exemplo: Súmula Vinculante 13 (nepotismo) = T-M → “TiM, o Tio no cargo”.
          O treino alterna as duas direções e repete o que você errou.
        </div>
      )}
    </div>
  );
}
