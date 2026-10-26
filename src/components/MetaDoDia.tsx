import { Clock, Droplet, Music, Play, Sparkles, Target } from "lucide-react";
import type { ItemFila, Materia } from "../db";
import { FONTES } from "../fontes";
import { dataLocal } from "../sm2";

interface Props {
  fila: ItemFila[];
  agendadas: number;
  materias: Materia[];
  onIniciar: (item: ItemFila) => void;
}

export default function MetaDoDia({ fila, agendadas, materias, onIniciar }: Props) {
  const ineditas = fila.filter((i) => i.status === "inedita");
  const revisoes = fila.filter((i) => i.status === "revisao");

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section>
        <h2 className="flex items-center gap-2 font-display text-2xl font-semibold">
          <Target size={20} /> Meta do Dia
        </h2>
        <p className="mb-5 mt-1 text-sm text-slate-500">
          {fila.length > 0
            ? `${fila.length} ${fila.length === 1 ? "item agendado" : "itens agendados"} para hoje.`
            : "Nada pendente para hoje. Memória consolidada."}
        </p>
        <Fila titulo="Fila Inédita" legenda="Conteúdo novo · marca a Data Zero" Icone={Sparkles} itens={ineditas} onIniciar={onIniciar} />
        <div className="h-6" />
        <Fila titulo="Fila de Revisões" legenda="Agendadas pelo SM-2 (inclui atrasadas)" Icone={Clock} itens={revisoes} onIniciar={onIniciar} />
      </section>

      <aside className="flex flex-col gap-4">
        <Painel titulo="Progresso">
          <div className="grid grid-cols-2 gap-3">
            <Numero n={fila.length} rotulo="Pendentes hoje" cor="text-blue-600 dark:text-blue-400" />
            <Numero n={ineditas.length} rotulo="Inéditas" cor="text-emerald-600 dark:text-emerald-400" />
            <Numero n={revisoes.length} rotulo="Revisões" cor="text-violet-600 dark:text-violet-400" />
            <Numero n={agendadas} rotulo="Agendadas" cor="text-amber-600 dark:text-amber-400" />
          </div>
        </Painel>
        <Painel titulo="Gatilhos por matéria">
          <ul className="flex flex-col gap-3 text-[13px]">
            {materias.map((m) => (
              <li key={m.id}>
                <div className="font-semibold">{m.nome}</div>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Music size={13} /> {m.gatilho_sonoro ? "Trilha no YouTube Premium" : "Sem trilha definida"}
                </div>
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Droplet size={13} /> {m.gatilho_olfativo ?? "Sem fragrância definida"}
                </div>
              </li>
            ))}
          </ul>
        </Painel>
      </aside>
    </div>
  );
}

function Fila({ titulo, legenda, Icone, itens, onIniciar }: {
  titulo: string; legenda: string; Icone: typeof Clock; itens: ItemFila[]; onIniciar: (i: ItemFila) => void;
}) {
  const hoje = dataLocal();
  return (
    <div>
      <div className="mb-2.5 flex flex-wrap items-center gap-2">
        <Icone size={16} className="text-slate-400" />
        <h3 className="font-display text-base font-semibold">{titulo}</h3>
        <span className="rounded-full bg-slate-200 px-2 text-xs font-bold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {itens.length}
        </span>
        <span className="ml-auto text-xs text-slate-400">{legenda}</span>
      </div>
      {itens.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-400 dark:border-slate-700">
          Fila vazia
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {itens.map((i) => {
            const f = FONTES[i.fonte];
            const atrasado = i.proxima_revisao < hoje;
            return (
              <li key={i.id} className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${f.cor}`}>
                  <f.Icone size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {f.rotulo} <span className="font-normal normal-case tracking-normal text-slate-400">· {i.materia}</span>
                    {atrasado && <span className="rounded bg-red-100 px-1.5 text-red-700 dark:bg-red-950 dark:text-red-300">atrasado</span>}
                  </div>
                  <div className="truncate text-sm font-medium">{i.titulo}</div>
                  {i.status === "revisao" && (
                    <div className="text-xs tabular-nums text-slate-400">
                      EF {i.ef.toFixed(2)} · rep {i.repeticoes} · último intervalo {i.intervalo}d
                    </div>
                  )}
                </div>
                <button
                  onClick={() => onIniciar(i)}
                  className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Play size={14} fill="currentColor" /> Estudar
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Painel({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{titulo}</div>
      {children}
    </div>
  );
}

function Numero({ n, rotulo, cor }: { n: number; rotulo: string; cor: string }) {
  return (
    <div>
      <div className={`font-display text-3xl font-semibold tabular-nums leading-none ${cor}`}>{n}</div>
      <div className="mt-1 text-xs text-slate-500">{rotulo}</div>
    </div>
  );
}
