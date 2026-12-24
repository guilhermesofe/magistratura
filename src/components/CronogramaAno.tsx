import { useEffect, useState } from "react";
import { CalendarRange, ChevronDown, Target, TrendingUp } from "lucide-react";
import { FASES_ANO, FIM_AULAS, INICIO, faseDoAno, focoEnam, mesDoAno, pesos, primeiroSabado, progressoDoTempo, ritmoNecessario } from "../cronograma";
import { aulasConcluidasDesde, aulasNovasQueFaltam, buracosDoEdital, coberturaDoEdital, desempenhoSemana, type Cobertura } from "../conteudo";
import { lerPreferencia, salvarPreferencia } from "../db";
import { dataLocal } from "../sm2";

/** Próximo 1º sábado do mês (dia do simulado). */
function proximoSimulado(hoje: string) {
  const d = new Date(hoje + "T12:00:00");
  for (let k = 0; k < 40; k++) { const x = new Date(d); x.setDate(d.getDate() + k); const s = dataLocal(0, x); if (primeiroSabado(s)) return s; }
  return null;
}

/** Cronograma do Sucesso: fase do ano, barra do edital, ritmo, simulado do mês, foco ENAM e balanço semanal. */
export default function CronogramaAno() {
  const hoje = dataLocal();
  const fase = faseDoAno(hoje), mes = mesDoAno(hoje);
  const [cob, setCob] = useState<Cobertura | null>(null);
  const [faltam, setFaltam] = useState(0);
  const [feitas, setFeitas] = useState(0);
  const [des, setDes] = useState<{ materia: string; feitas: number; acertos: number }[]>([]);
  const [buracos, setBuracos] = useState<{ edital: string; materia: string; bloco: string }[]>([]);
  const [enam, setEnam] = useState<string[]>(["2026-11-29"]);
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    coberturaDoEdital().then(setCob).catch(() => {});
    aulasNovasQueFaltam().then(setFaltam).catch(() => {});
    aulasConcluidasDesde(INICIO).then(setFeitas).catch(() => {});
    buracosDoEdital().then(setBuracos).catch(() => {});
    lerPreferencia("cronograma.enam").then((v) => v && setEnam(JSON.parse(v))).catch(() => {});
    desempenhoSemana().then((d) => {
      setDes(d);
      salvarPreferencia("cronograma.pesos", JSON.stringify(pesos(d))).catch(() => {}); // a revisão do dia passa a priorizar as matérias mais fracas
    }).catch(() => {});
  }, []);
  const tempo = progressoDoTempo(hoje);
  const pc = cob && cob.total ? cob.cobertos / cob.total : 0, pr = cob && cob.total ? cob.revisados / cob.total : 0;
  const ritmo = ritmoNecessario(faltam, hoje, feitas);
  const simulado = proximoSimulado(hoje);
  const emEnam = focoEnam(hoje, enam);
  const ps = pesos(des);
  const br = (s: string) => s.split("-").reverse().join("/");

  return (
    <section className="rounded-xl border border-line p-5">
      <button onClick={() => setAberto(!aberto)} className="flex w-full items-center justify-between gap-3 text-left">
        <div>
          <div className="eyebrow flex items-center gap-1.5"><CalendarRange size={13} className="text-brass" /> Cronograma do Sucesso · mês {Math.max(1, Math.min(12, mes))} de 12</div>
          <div className="mt-1 font-display text-[20px]">Fase {fase.nome}{emEnam && <span className="ml-2 rounded-full bg-brass/20 px-2 py-0.5 align-middle text-[12px]">foco ENAM</span>}</div>
        </div>
        <ChevronDown size={18} className={`text-ink-3 transition ${aberto ? "rotate-180" : ""}`} />
      </button>

      {/* barra do ano: fases, tempo e edital */}
      <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-sunken">
        {FASES_ANO.map((f) => <div key={f.id} title={f.nome} className={`h-full border-r border-paper ${f.id === fase.id ? "bg-brass" : "bg-ink-3/30"}`} style={{ width: `${((f.meses[1] - f.meses[0] + 1) / 12) * 100}%` }} />)}
      </div>
      <div className="mt-3 grid gap-2 text-[12.5px]">
        <Barra rotulo="Tempo do ano" v={tempo} cor="bg-ink-3" />
        <Barra rotulo="Edital visto" v={pc} cor="bg-brass" />
        <Barra rotulo="Edital revisado" v={pr} cor="bg-q4" />
      </div>
      <p className="mt-2 text-[12.5px] text-ink-2">
        {faltam === 0 ? "Todas as aulas novas foram vistas." : <>
          <b>{ritmo.saldo > 0 ? `${ritmo.saldo} ${ritmo.saldo === 1 ? "aula" : "aulas"} na frente` : ritmo.saldo < 0 ? `${-ritmo.saldo} ${ritmo.saldo === -1 ? "aula" : "aulas"} para alcançar o plano` : "No ritmo do plano"}</b>
          {" · "}faltam {faltam} aulas novas até {br(FIM_AULAS)} (cerca de {ritmo.porSemana.toFixed(1).replace(".", ",")} por semana)</>}
      </p>

      {aberto && (
        <div className="mt-4 flex flex-col gap-5 border-t border-line pt-4 text-[13px]">
          <div className="grid gap-2 sm:grid-cols-4">
            {FASES_ANO.map((f) => (
              <div key={f.id} className={`rounded-lg p-3 ${f.id === fase.id ? "bg-brass/15 ring-1 ring-brass" : "bg-sunken"}`}>
                <div className="font-semibold">{f.nome} <span className="text-ink-3">· meses {f.meses[0]}{f.meses[1] !== f.meses[0] ? `–${f.meses[1]}` : ""}</span></div>
                <div className="mt-1 text-[12px] text-ink-2">{f.foco}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-6">
            <div><Target size={14} className="mr-1 inline text-brass" /> Próximo simulado (chefão completo): <b>{simulado ? br(simulado) : "—"}</b>, 1º sábado do mês, só com matéria já vista.</div>
            <label className="flex items-center gap-2">Provas do ENAM (foco 6 semanas antes):
              <input id="datas-enam" value={enam.join(", ")} onChange={(e) => { const l = e.target.value.split(/[,\s]+/).filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)); setEnam(l.length ? l : enam); salvarPreferencia("cronograma.enam", JSON.stringify(l)).catch(() => {}); }}
                className="w-56 rounded border border-line bg-paper px-2 py-0.5 font-mono text-[12px]" placeholder="aaaa-mm-dd, aaaa-mm-dd" />
            </label>
          </div>
          <div>
            <div className="mb-1 flex items-center gap-1 font-semibold"><TrendingUp size={14} className="text-brass" /> Balanço da semana: o peso de cada matéria segue o seu desempenho</div>
            {des.length === 0 ? <p className="text-ink-3">Sem questões respondidas nos últimos 7 dias.</p> : (
              <table className="w-full max-w-xl text-[12.5px]">
                <thead><tr className="text-left text-ink-3"><th>Matéria</th><th>Questões</th><th>Acerto</th><th>Peso na revisão</th></tr></thead>
                <tbody>{des.map((d) => <tr key={d.materia} className="border-t border-line"><td className="py-1">{d.materia}</td><td>{d.feitas}</td><td>{Math.round((d.acertos / d.feitas) * 100)}%</td><td>{ps[d.materia] > 1 ? `↑ ${ps[d.materia]}x` : ps[d.materia] < 1 ? `↓ ${ps[d.materia]}x` : "1x"}</td></tr>)}</tbody>
              </table>
            )}
          </div>
          {(fase.id === "cobertura" || buracos.length > 0) && (
            <details>
              <summary className="cursor-pointer font-semibold" title="Estes temas não entram no percentual do edital visto">Buracos do edital sem aula ({buracos.length}): cobrir com lei seca e jurisprudência vigente</summary>
              <ul className="mt-2 max-h-56 overflow-y-auto columns-1 sm:columns-2">{buracos.map((b, k) => <li key={k} className="break-inside-avoid py-0.5 text-[12px]"><b>{b.edital}</b> · {b.materia}: {b.bloco}</li>)}</ul>
            </details>
          )}
        </div>
      )}
    </section>
  );
}

function Barra({ rotulo, v, cor }: { rotulo: string; v: number; cor: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-28 text-ink-3">{rotulo}</span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-sunken"><div className={`h-full ${cor} transition-all`} style={{ width: `${Math.round(v * 100)}%` }} /></div>
      <span className="w-10 text-right font-mono tabular-nums">{Math.round(v * 100)}%</span>
    </div>
  );
}
