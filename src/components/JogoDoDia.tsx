import { useEffect, useState } from "react";
import { Gamepad2 } from "lucide-react";
import Arena from "./jogos/Arena";
import { aulaDoDia, lerPreferencia } from "../db";
import { cicloDeHoje } from "../cicloDb";

/** Revisões (19h20): 10 min de jogo com o conteúdo do dia — a aula de hoje e as aulas da revisão. */
export default function JogoDoDia({ onFim }: { onFim: () => void }) {
  const [ids, setIds] = useState<number[] | null>(null);
  useEffect(() => {
    (async () => {
      const semana = JSON.parse((await lerPreferencia("aula.semana")) ?? "{}") as Record<string, string>;
      const aula = await aulaDoDia(semana[String(new Date().getDay())]).catch(() => null);
      const c = await cicloDeHoje().catch(() => ({ vencidas: [], novas: [] }));
      setIds([...new Set([...(aula ? [aula.id] : []), ...[...c.vencidas, ...c.novas].map((a) => a.item_id)])]);
    })().catch(() => setIds([]));
  }, []);
  if (!ids) return null;
  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="mb-3 flex items-center gap-2">
        <Gamepad2 size={18} className="text-brass" />
        <div className="eyebrow flex-1">Jogo do dia · 10 min · com a aula e as revisões de hoje</div>
        <button onClick={onFim} className="rounded border border-line px-2.5 py-1 text-[12px] text-ink-3 hover:text-ink">Pular</button>
      </div>
      {ids.length ? <Arena key={ids.join(",")} itemIds={ids} sorteio={1} onFim={onFim} />
        : <p className="text-[13px] text-ink-3">Nenhuma aula vista hoje para jogar.</p>}
    </section>
  );
}
