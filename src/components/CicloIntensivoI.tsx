import { useEffect, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { tipoDeRevisao } from "../ciclo";
import { cicloDeHoje, type AulaCiclo } from "../cicloDb";
import RevisaoGuiada from "./RevisaoGuiada";

/** Revisões de hoje: as aulas do Intensivo I do dia (fila em rodízio + ciclo 7/30/60/90/180), com revisão guiada. */
export default function CicloIntensivoI({ onErro, onPalacio, auto, onVazio }: { onErro: (e: string) => void; onPalacio: (itemId: number) => void; auto?: boolean; onVazio?: () => void }) {
  const [dados, setDados] = useState<Awaited<ReturnType<typeof cicloDeHoje>> | null>(null);
  const [aberta, setAberta] = useState<AulaCiclo | null>(null);
  const [pausado, setPausado] = useState(false); // fechou no X: não reabre sozinho
  const carregar = () => cicloDeHoje().then(setDados).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, []);
  const lista = dados ? [...dados.vencidas, ...dados.novas] : [];
  // Modo guiado: abre a próxima aula sozinho; sem nenhuma, passa para a etapa seguinte
  useEffect(() => {
    if (!auto || !dados || aberta || pausado) return;
    if (lista.length) setAberta(lista[0]); else onVazio?.();
  }, [auto, dados, aberta, pausado]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!dados) return null;

  const minutos = lista.reduce((s, a) => s + tipoDeRevisao(a.etapa).minutos, 0);

  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <RotateCcw size={24} className="shrink-0 text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Intensivo I · revisão em rodízio · 7, 30, 60, 90 e 180 dias</div>
          <h2 className="mt-1 font-display text-[22px]">
            {lista.length ? <>Hoje: <span className="text-brass">{lista.length}</span> {lista.length === 1 ? "aula" : "aulas"} (~{minutos} min)</> : dados.feitasHoje ? "Intensivo I de hoje: feito" : "Sem Intensivo I hoje"}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            {dados.feitasHoje > 0 && `${dados.feitasHoje} feitas hoje · `}{dados.naFila} aulas ainda esperando a 1ª revisão
          </p>
        </div>
        {lista.length > 0 && (
          <button onClick={() => setAberta(lista[0])} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink">
            <Play size={14} /> Começar: {lista[0].materia.replace("Direito ", "")} {lista[0].aula}
          </button>
        )}
      </div>
      {lista.length > 0 && (
        <ol className="mt-4 grid gap-1.5">
          {lista.map((a, i) => {
            const t = tipoDeRevisao(a.etapa);
            return (
              <li key={a.item_id}>
                <button onClick={() => setAberta(a)} className="flex w-full items-center gap-3 rounded-md px-2 py-1.5 text-left text-[14px] hover:bg-sunken">
                  <span className="w-5 text-right tabular-nums text-ink-3">{i + 1}.</span>
                  <span className="min-w-0 flex-1">{a.materia} <span className="text-ink-3">· aula {a.aula} · {a.titulo.replace(/^Aula \d+ · /, "")}</span></span>
                  <span className="shrink-0 text-[12px] text-ink-3">{t.nome} · {t.minutos} min</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      {aberta && <RevisaoGuiada aula={aberta} onErro={onErro} onPalacio={(id) => { setAberta(null); onPalacio(id); }}
        onFechar={(feito) => { if (!feito) setPausado(true); setAberta(null); carregar(); }} />}
    </section>
  );
}
