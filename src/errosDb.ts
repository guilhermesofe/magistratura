// Caderno de erros do G7 — acesso ao banco (tabela da migração 140).
import { db } from "./db";
import { dataLocal } from "./sm2";
import { aposRever, primeiraRevisao, viraCartao, type Motivo } from "./erros";

export interface ErroG7 {
  id: number; disciplina: string; pergunta: string; regra: string; motivo: Motivo;
  fonte: string | null; origem: string | null; etapa: number; proxima: string | null;
  acertos: number; erros: number; criado_em: string;
}

/** Cartões para rever hoje (inclui os atrasados), os mais antigos primeiro. */
export async function errosParaHoje(): Promise<ErroG7[]> {
  return (await db()).select("SELECT * FROM erros_g7 WHERE proxima IS NOT NULL AND proxima <= $1 ORDER BY proxima, id", [dataLocal()]);
}

export async function resumoErros(): Promise<{ hoje: number; criadosHoje: number; ativos: number; fixados: number }> {
  const h = dataLocal();
  const r = await (await db()).select<{ hoje: number; criadosHoje: number; ativos: number; fixados: number }[]>(
    `SELECT SUM(proxima IS NOT NULL AND proxima <= $1) AS hoje,
            SUM(criado_em = $1 AND motivo = 'regra') AS criadosHoje,
            SUM(proxima IS NOT NULL) AS ativos,
            SUM(proxima IS NULL AND motivo = 'regra') AS fixados
       FROM erros_g7`, [h]);
  const x = r[0] ?? ({} as Record<string, number>);
  return { hoje: x.hoje ?? 0, criadosHoje: x.criadosHoje ?? 0, ativos: x.ativos ?? 0, fixados: x.fixados ?? 0 };
}

export async function anotarErro(e: { disciplina: string; pergunta: string; regra: string; motivo: Motivo; fonte?: string; origem?: string }) {
  const proxima = viraCartao(e.motivo) ? primeiraRevisao(dataLocal()) : null;
  await (await db()).execute(
    "INSERT INTO erros_g7 (disciplina, pergunta, regra, motivo, fonte, origem, proxima, criado_em) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
    [e.disciplina.trim(), e.pergunta.trim(), e.regra.trim(), e.motivo, e.fonte?.trim() || null, e.origem?.trim() || null, proxima, dataLocal()]);
}

export async function reverErro(e: ErroG7, lembrou: boolean) {
  const n = aposRever(e.etapa, lembrou, dataLocal());
  await (await db()).execute(
    `UPDATE erros_g7 SET etapa = $1, proxima = $2, ${lembrou ? "acertos = acertos + 1" : "erros = erros + 1"} WHERE id = $3`,
    [n.etapa, n.proxima, e.id]);
}

export async function excluirErro(id: number) { await (await db()).execute("DELETE FROM erros_g7 WHERE id = $1", [id]); }
