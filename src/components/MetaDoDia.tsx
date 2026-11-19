import { useState } from "react";
import { ArrowRight, ChevronDown, Droplet, Music, Paperclip } from "lucide-react";
import type { Painel } from "../App";
import type { ItemFila, Materia } from "../db";
import { FONTES } from "../fontes";
import AgendaDia, { type PedidoQuestoes } from "./AgendaDia";
import TrilhaDoDia from "./TrilhaDoDia";

interface Props {
  painel: Painel;
  materias: Materia[];
  onIniciar: (item: ItemFila) => void;
  onMeta?: (ids: number[]) => void;
  onAtualizar?: () => void;
  onQuestoes?: (p: PedidoQuestoes) => void;
  onAviso?: (msg: string) => void;
}

function saudacao() {
  const h = new Date().getHours();
  return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

export default function MetaDoDia({ painel, materias, onIniciar, onMeta, onAtualizar, onQuestoes, onAviso }: Props) {
  const { fila, agendadas, concluidos, carga } = painel;
  const ineditas = fila.filter((i) => i.status === "inedita");
  const revisoes = fila.filter((i) => i.status === "revisao");
  // A meta do dia é o que está na programação de hoje (não a fila inteira de aulas novas)
  const [metaIds, setMetaIds] = useState<number[]>([]);
  const porId = new Map(fila.map((i) => [i.id, i]));
  const aulasHoje = metaIds.filter((id) => porId.get(id)?.status === "inedita").length;
  const revisoesHoje = metaIds.length - aulasHoje;
  const total = concluidos + metaIds.length;
  const [trilha, setTrilha] = useState(false);
  const [verHorarios, setVerHorarios] = useState(false);

  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-wrap items-end justify-between gap-8">
        <div>
          <div className="eyebrow"><span className="text-brass">§</span> Meta do Dia</div>
          <h1 className="mt-2 font-display text-[40px] font-normal leading-[1.05] tracking-tight [text-wrap:balance]">
            {saudacao()}, <span className="italic">Doutor.</span>
          </h1>
          <p className="mt-2.5 max-w-md text-[14.5px] leading-relaxed text-ink-2">
            {metaIds.length === 0
              ? "Nada pendente na programação de hoje. A memória de hoje está consolidada."
              : `Na programação de hoje: ${aulasHoje} ${aulasHoje === 1 ? "aula nova" : "aulas novas"} e ${revisoesHoje} ${revisoesHoje === 1 ? "revisão" : "revisões"}.`}
          </p>
        </div>
        <Anel feitos={concluidos} total={total} />
      </section>

      <section className="grid grid-cols-2 border-y border-line sm:grid-cols-4">
        <Cifra n={metaIds.length} rotulo="Na programação de hoje" />
        <Cifra n={aulasHoje} rotulo="Aulas novas hoje" />
        <Cifra n={revisoesHoje} rotulo="Revisões hoje" />
        <Cifra n={agendadas} rotulo="Agendadas adiante" />
      </section>

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex flex-col gap-9">
          <button onClick={() => setTrilha(true)} className="rounded-xl bg-ink px-6 py-4 text-left text-paper shadow transition hover:opacity-90">
            <div className="font-display text-[22px]">Iniciar o dia</div>
            <div className="text-[13px] opacity-80">Trilha de fases: aquecimento, aula, revisão em jogos, jurisprudência, questões, arena, oral e escrita</div>
          </button>
          {trilha && <TrilhaDoDia fila={fila} materias={materias} onIniciar={onIniciar} onErro={(e) => onAviso?.(e)} onFechar={() => setTrilha(false)} />}
          <button onClick={() => setVerHorarios(!verHorarios)} className="self-start text-[12px] text-ink-3 underline">{verHorarios ? "Ocultar" : "Ver"} a programação por horários</button>
          <div className={verHorarios ? "" : "hidden"}><AgendaDia fila={fila} onIniciar={onIniciar} onAtualizar={onAtualizar} onQuestoes={onQuestoes} onAviso={onAviso} onMeta={(ids) => { setMetaIds(ids); onMeta?.(ids); }} /></div>
          <Fila titulo="Todas as aulas novas ainda não assistidas" legenda="Reserva das manhãs: a programação puxa daqui, na ordem. Pode adiantar qualquer uma; concluir registra a Data Zero." itens={ineditas} onIniciar={onIniciar} />
          <Fila titulo="Revisões de hoje" legenda="Já entram na programação da noite." itens={revisoes} onIniciar={onIniciar} />
        </div>

        <aside className="flex flex-col gap-9">
          <Carga carga={carga} />
          <div>
            <div className="eyebrow mb-3">Gatilhos de contexto</div>
            <ul className="divide-y divide-line">
              {materias.map((m) => (
                <li key={m.id} className="py-2.5">
                  <div className="text-[13px] font-medium">{m.nome}</div>
                  <div className="mt-1 flex items-center gap-1.5 text-[12px] text-ink-3">
                    <Droplet size={12} strokeWidth={1.75} />
                    <span className="font-display text-[13px] italic text-ink-2">{m.gatilho_olfativo ?? "sem fragrância"}</span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-ink-3">
                    <Music size={12} strokeWidth={1.75} /> {m.gatilho_sonoro ? "Trilha no YouTube Premium" : "sem trilha"}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

/** Anel de progresso do dia, desenhado em escala: arco = feitos / total. */
function Anel({ feitos, total }: { feitos: number; total: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const p = total === 0 ? 1 : feitos / total;
  return (
    <div className="flex items-center gap-4">
      <svg width="84" height="84" viewBox="0 0 84 84" className="-rotate-90" aria-hidden>
        <circle cx="42" cy="42" r={r} fill="none" stroke="var(--line)" strokeWidth="4" />
        <circle
          cx="42" cy="42" r={r} fill="none" stroke="var(--brass)" strokeWidth="4" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - p)} style={{ transition: "stroke-dashoffset .6s ease" }}
        />
      </svg>
      <div>
        <div className="num font-display text-[30px] leading-none">
          {feitos}<span className="text-ink-3">/{total}</span>
        </div>
        <div className="mt-1 text-[12px] text-ink-3">concluídos hoje</div>
      </div>
    </div>
  );
}

function Cifra({ n, rotulo }: { n: number; rotulo: string }) {
  return (
    <div className="border-line py-4 pr-4 [&:not(:first-child)]:sm:border-l [&:not(:first-child)]:sm:pl-5">
      <div className="num font-display text-[28px] leading-none">{n}</div>
      <div className="mt-1.5 text-[12px] text-ink-3">{rotulo}</div>
    </div>
  );
}

function Fila({ titulo, legenda, itens, onIniciar }: {
  titulo: string; legenda: string; itens: ItemFila[]; onIniciar: (i: ItemFila) => void;
}) {
  const [aberta, setAberta] = useState(false);
  return (
    <section>
      <button onClick={() => setAberta((a) => !a)} className="mb-3 flex w-full items-baseline gap-3 text-left">
        <h2 className="font-display text-[20px] font-normal tracking-tight">{titulo}</h2>
        <span className="num text-[13px] text-ink-3">{itens.length}</span>
        <ChevronDown size={15} className={`ml-auto self-center text-ink-3 transition-transform ${aberta ? "rotate-180" : ""}`} />
      </button>
      <p className="-mt-2 mb-3 text-[12.5px] text-ink-3">{legenda}</p>
      {!aberta ? null : itens.length === 0 ? (
        <div className="rounded-md border border-dashed border-line px-4 py-6 text-center text-[13px] text-ink-3">
          Nada nesta fila por hoje.
        </div>
      ) : (
        <ul className="overflow-hidden rounded-md border border-line bg-surface">
          {itens.map((i) => {
            const f = FONTES[i.fonte];
            return (
              <li key={i.id} className="border-line [&:not(:first-child)]:border-t">
                <button
                  onClick={() => onIniciar(i)}
                  className="group flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors hover:bg-sunken/50"
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-md ${f.fundo} ${f.texto}`}>
                    <f.Icone size={17} strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{i.titulo}</span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12px] text-ink-3">
                      <span className={f.texto}>{f.curto}</span>
                      <span>·</span>
                      <span>{i.materia}{i.curso ? ` · ${i.curso}` : ""}</span>
                      {i.n_arquivos > 0 && (
                        <span className="num flex items-center gap-0.5"><Paperclip size={11} />{i.n_arquivos}</span>
                      )}
                      {i.status === "revisao" && (
                        <>
                          <span>·</span>
                          <span className="num">EF {i.ef.toFixed(2)} · {i.repeticoes}ª rep.</span>
                        </>
                      )}
                      {i.incidencia === "alta" && <span className="rounded bg-brass/15 px-1.5 font-medium text-brass" title={`${i.incidencia_qtd} questões FGV sobre esta aula`}>alta incidência</span>}
                      {i.incidencia === "baixa" && <span className="text-ink-3/80">baixa incidência</span>}
                      
                    </span>
                  </span>
                  <span className="flex items-center gap-1 text-[12.5px] font-medium text-ink-3 transition-colors group-hover:text-ink">
                    Estudar <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Barras verticais em escala comum: altura proporcional ao maior dia da semana. */
function Carga({ carga }: { carga: { dia: string; n: number }[] }) {
  const max = Math.max(1, ...carga.map((c) => c.n));
  return (
    <div>
      <div className="eyebrow mb-3">Próximos 7 dias</div>
      <div className="flex h-24 items-end gap-2">
        {carga.map((c) => {
          const d = new Date(`${c.dia}T12:00:00`);
          return (
            <div key={c.dia} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="num text-[10.5px] text-ink-3">{c.n || ""}</span>
              <div
                className={`w-full rounded-sm ${c.n ? "bg-brand/80" : "bg-line"}`}
                style={{ height: `${Math.max(3, (c.n / max) * 56)}px` }}
              />
              <span className="text-[10.5px] capitalize text-ink-3">
                {d.toLocaleDateString("pt-BR", { weekday: "short" }).slice(0, 3)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
