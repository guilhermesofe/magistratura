import { db, lerPreferencia, salvarPreferencia } from "./db";
import { dataLocal } from "./sm2";
import { datasDasSessoes, SESSOES_PADRAO, TITULO_SESSAO, type SessaoSemana } from "./sessao";

export async function lerSessoes(): Promise<SessaoSemana[]> {
  try { const v = await lerPreferencia("sessoes.semana"); return v ? JSON.parse(v) : SESSOES_PADRAO; } catch { return SESSOES_PADRAO; }
}

/** Guarda o horário fixo e refaz a agenda de hoje em diante (1 ano), para o PC e o celular. */
export async function salvarSessoes(lista: SessaoSemana[]) {
  const hoje = dataLocal();
  const d = await db();
  await salvarPreferencia("sessoes.semana", JSON.stringify(lista));
  await d.execute("DELETE FROM vida_compromissos WHERE titulo LIKE 'Sessões do Arthur%' AND data >= $1", [hoje]);
  for (const s of datasDasSessoes(lista, hoje))
    await d.execute("INSERT INTO vida_compromissos (titulo, data, hora, duracao_min, local) VALUES ($1, $2, $3, $4, 'Casa')",
      [TITULO_SESSAO, s.data, s.hora, s.duracao]);
}
