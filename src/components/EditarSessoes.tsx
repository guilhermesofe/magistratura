import { useEffect, useState } from "react";
import { lerSessoes, salvarSessoes } from "../sessaoDb";
import type { SessaoSemana } from "../sessao";
import { dataLocal } from "../sm2";

const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const campo = "rounded-md border border-line bg-surface px-2 py-1.5 text-[13.5px]";

/** Sessões do Arthur: dias, horários e duração (editáveis). */
export function EditarSessoes({ onSalvo, onErro }: { onSalvo: (m: string) => void; onErro: (m: string) => void }) {
  const [lista, setLista] = useState<SessaoSemana[]>([]);
  useEffect(() => { lerSessoes().then(setLista).catch(() => {}); }, []);
  const mudar = (i: number, p: Partial<SessaoSemana>) => setLista(lista.map((s, j) => (j === i ? { ...s, ...p } : s)));
  async function salvar() {
    try {
      const ok = lista.filter((s) => /^\d\d:\d\d$/.test(s.hora) && s.duracao > 0).sort((a, b) => a.dia - b.dia || a.hora.localeCompare(b.hora));
      await salvarSessoes(ok);
      setLista(ok);
      onSalvo("Sessões salvas.");
    } catch (e) { onErro(`Não salvou: ${e}`); }
  }
  return (
    <div className="mb-10 rounded-md border border-line p-5">
      <h2 className="font-display text-[22px] font-normal tracking-tight">Sessões do Arthur</h2>
      <div className="mt-3 flex flex-col gap-2">
        {lista.map((s, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2">
            <select className={campo} value={s.dia} onChange={(e) => mudar(i, { dia: Number(e.target.value) })}>
              {DIAS.map((d, n) => <option key={n} value={n}>{d}</option>)}
            </select>
            <input type="time" className={campo} value={s.hora} onChange={(e) => mudar(i, { hora: e.target.value })} />
            <input type="number" min={15} step={15} className={`${campo} w-20`} value={s.duracao} onChange={(e) => mudar(i, { duracao: Number(e.target.value) })} />
            <span className="text-[12.5px] text-ink-3">min</span>
            <select className={campo} value={s.quinzenal ? "q" : "s"} onChange={(e) => mudar(i, { quinzenal: e.target.value === "q", inicio: s.inicio ?? dataLocal() })}>
              <option value="s">Toda semana</option>
              <option value="q">De 15 em 15 dias</option>
            </select>
            {s.quinzenal && <><span className="text-[12.5px] text-ink-3">1ª sessão</span>
              <input type="date" className={campo} value={s.inicio ?? ""} onChange={(e) => mudar(i, { inicio: e.target.value })} /></>}
            <button onClick={() => setLista(lista.filter((_, j) => j !== i))} className="text-[12.5px] text-ink-3 hover:text-ink">Remover</button>
          </div>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button onClick={() => setLista([...lista, { dia: 1, hora: "18:00", duracao: 60 }])} className="rounded-md border border-line px-3 py-1.5 text-[13px] hover:border-brass">+ Sessão</button>
        <button onClick={salvar} className="rounded-md bg-ink px-3 py-1.5 text-[13px] text-paper">Salvar</button>
      </div>
    </div>
  );
}
