import { useEffect, useState } from "react";
import { Hourglass } from "lucide-react";
import { lerPreferencia, salvarPreferencia } from "../db";
import { dataLocal } from "../sm2";
import { aulasConcluidasDesde, aulasNovasQueFaltam } from "../conteudo";
import { somarDias } from "../vida";
import { calcularRitmo, formatarHoras, horasEstimadas, type ConfigRitmo } from "../ritmo";

const CHAVE = "g7.ritmo";

/** Faixa no topo de "Revisões de hoje": horas de vídeo do G7 que faltam e a meta da semana até o fim do acesso (g7.ritmo.fim). */
export default function RitmoG7({ onErro }: { onErro: (e: string) => void }) {
  const [c, setC] = useState<ConfigRitmo | null>(null); // com as horas de hoje já estimadas
  const [guardado, setGuardado] = useState<ConfigRitmo | null>(null);
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState("");
  const estimar = async (g: ConfigRitmo) => {
    // as aulas do próprio dia (o digitado ou o da base) já estão na conta; por isso só vale o que for concluído a partir do dia seguinte
    const [faltam, feitas] = await Promise.all([aulasNovasQueFaltam(), aulasConcluidasDesde(somarDias(g.em ?? g.base, 1))]);
    setGuardado(g); setC({ ...g, horasRestantes: horasEstimadas(g.horasRestantes, faltam, feitas) });
  };
  useEffect(() => { lerPreferencia(CHAVE).then((v) => (v ? estimar(JSON.parse(v)) : undefined)).catch((e) => onErro(String(e))); }, []);
  if (!c || !guardado) return null;

  const r = calcularRitmo(c, dataLocal());
  // Folga de até uma semana de meta conta como "no ritmo" (as horas são estimadas pelas aulas concluídas).
  const tolerancia = r.porSemana * c.velocidade;
  const atrasado = r.folga < -tolerancia;
  const salvar = async () => {
    const h = Number(texto.replace(",", "."));
    if (!(h >= 0)) return;
    const novo = { ...guardado, horasRestantes: h, em: dataLocal() };
    try { await salvarPreferencia(CHAVE, JSON.stringify(novo)); await estimar(novo); setEditando(false); } catch (e) { onErro(String(e)); }
  };

  return (
    <section className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-line bg-surface px-5 py-4">
      <Hourglass size={18} className="text-brass" />
      <div className="min-w-0 flex-1">
        <div className="eyebrow">Aulas do G7 até {r.prazo.split("-").reverse().join("/")}{r.ajustado ? ` · prazo empurrado pelo atraso (meta era ${c.fim.split("-").reverse().join("/")}; limite ${c.limite!.split("-").reverse().join("/")})` : c.limite ? ` · acesso até ${c.limite.split("-").reverse().join("/")}` : ""}</div>
        <div className="mt-0.5 text-[15px]">
          Meta: <b>{formatarHoras(r.porSemana)} de vídeo por semana</b> <span className="text-ink-3">(~{formatarHoras(r.porDiaUtil)} por dia útil, em {String(c.velocidade).replace(".", ",")}x)</span>
        </div>
        <div className={`mt-0.5 text-[12.5px] ${atrasado ? "font-semibold text-brass" : "text-ink-3"}`}>
          Faltam {Math.round(c.horasRestantes)} h de vídeo · {r.semanas} semanas ·{" "}
          {Math.abs(r.folga) <= tolerancia ? "no ritmo" : r.folga > 0 ? `adiantado ${formatarHoras(r.folga)}` : `atrasado ${formatarHoras(-r.folga)}`}
        </div>
      </div>
      {editando ? (
        <span className="flex items-center gap-2">
          <input autoFocus value={texto} onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => e.key === "Enter" && salvar()}
            className="w-20 rounded-md border border-line bg-paper px-2 py-1 text-[13px]" placeholder="horas" />
          <button onClick={salvar} className="rounded-md bg-brand px-3 py-1 text-[12.5px] font-semibold text-brand-ink">Salvar</button>
        </span>
      ) : (
        <button onClick={() => { setTexto(String(Math.round(c.horasRestantes))); setEditando(true); }}
          className="rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">Atualizar horas que faltam</button>
      )}
    </section>
  );
}
