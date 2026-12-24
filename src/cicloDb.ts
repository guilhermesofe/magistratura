// Prumo — banco do ciclo fixo do Intensivo I (tabela ciclo_fixo, migração 151).
import { db, lerPreferencia, salvarPreferencia } from "./db";
import { dataLocal } from "./sm2";
import { aposRevisao, cotaDoDia } from "./ciclo";

export interface AulaCiclo { item_id: number; materia: string; curso: string; aula: number; titulo: string; etapa: number; proxima: string | null; ordem: number }

const BASE = `SELECT f.item_id, m.nome AS materia, i.curso, i.aula, i.titulo, f.etapa, f.proxima, f.ordem
  FROM ciclo_fixo f JOIN itens i ON i.id = f.item_id JOIN materias m ON m.id = i.materia_id`;

/** Hoje: revisões vencidas do ciclo + aulas novas da fila até a cota do dia (descontando as que já começaram hoje). */
export async function cicloDeHoje(hoje = dataLocal()): Promise<{ vencidas: AulaCiclo[]; novas: AulaCiclo[]; feitasHoje: number; cota: number; naFila: number }> {
  const d = await db();
  const cota = cotaDoDia(hoje, JSON.parse((await lerPreferencia("ciclo.cota")) ?? "{}"));
  const [vencidas, primeirasHoje, feitas, fila] = await Promise.all([
    d.select<AulaCiclo[]>(`${BASE} WHERE f.etapa > 0 AND f.proxima <= $1 ORDER BY f.proxima, f.ordem`, [hoje]),
    d.select<{ n: number }[]>("SELECT COUNT(*) AS n FROM ciclo_fixo WHERE primeira_em = $1", [hoje]),
    d.select<{ n: number }[]>("SELECT COUNT(*) AS n FROM ciclo_fixo WHERE ultima = $1", [hoje]),
    d.select<{ n: number }[]>("SELECT COUNT(*) AS n FROM ciclo_fixo WHERE etapa = 0", []),
  ]);
  const faltam = Math.max(0, cota - (primeirasHoje[0]?.n ?? 0));
  const novas = faltam ? await d.select<AulaCiclo[]>(`${BASE} WHERE f.etapa = 0 ORDER BY f.ordem LIMIT $1`, [faltam]) : [];
  return { vencidas, novas, feitasHoje: feitas[0]?.n ?? 0, cota, naFila: fila[0]?.n ?? 0 };
}

export async function registrarRevisaoCiclo(a: AulaCiclo, lembrouBem: boolean, hoje = dataLocal()) {
  const r = aposRevisao(a.etapa, lembrouBem, hoje);
  await (await db()).execute(
    "UPDATE ciclo_fixo SET etapa = $1, proxima = $2, ultima = $3, primeira_em = COALESCE(primeira_em, $3) WHERE item_id = $4",
    [r.etapa, r.proxima, hoje, a.item_id]);
  return r;
}

/** O que você esqueceu nesta aula: fica guardado e volta na próxima revisão dela. */
export async function guardarEsquecidos(itemId: number, linhas: string[]) {
  if (!linhas.length) return;
  const chave = `palacio.reforco.${itemId}`;
  const antes: string[] = JSON.parse((await lerPreferencia(chave)) ?? "[]");
  await salvarPreferencia(chave, JSON.stringify([...antes, ...linhas.map((l) => `${dataLocal()} · ${l}`)]));
}
/** O que você já esqueceu nesta aula (sem a data), do mais antigo ao mais novo. */
export async function esquecidosDe(itemId: number): Promise<string[]> {
  const l = JSON.parse((await lerPreferencia(`palacio.reforco.${itemId}`)) ?? "[]") as string[];
  return [...new Set(l.map((t) => t.replace(/^\d{4}-\d{2}-\d{2} · /, "")))];
}
