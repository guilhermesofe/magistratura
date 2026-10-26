import Database from "@tauri-apps/plugin-sql";
import { documentDir, join } from "@tauri-apps/api/path";
import { calcularSm2, dataLocal, type Fonte } from "./sm2";

export interface Materia {
  id: number;
  nome: string;
  gatilho_sonoro: string | null;
  gatilho_olfativo: string | null;
}

export interface ItemFila {
  id: number;
  materia_id: number;
  materia: string;
  gatilho_sonoro: string | null;
  gatilho_olfativo: string | null;
  fonte: Fonte;
  titulo: string;
  caminho_pdf: string | null;
  frente: string | null;
  verso: string | null;
  url_caderno: string | null;
  data_zero: string | null;
  ef: number;
  repeticoes: number;
  intervalo: number;
  proxima_revisao: string;
  status: "inedita" | "revisao";
}

export interface NovoItem {
  materia_id: number;
  fonte: Fonte;
  titulo: string;
  caminho_pdf?: string;
  frente?: string;
  verso?: string;
  url_caderno?: string;
}

let conexao: Promise<Database> | null = null;
function db() {
  conexao ??= Database.load("sqlite:verlex.db").then(async (d) => {
    await d.execute("PRAGMA foreign_keys = ON");
    return d;
  });
  return conexao;
}

export async function listarMaterias(): Promise<Materia[]> {
  return (await db()).select("SELECT * FROM materias ORDER BY nome");
}

export async function salvarMateria(m: Omit<Materia, "id"> & { id?: number }) {
  const d = await db();
  const sonoro = m.gatilho_sonoro?.trim() || null;
  const olfativo = m.gatilho_olfativo?.trim() || null;
  if (m.id) {
    await d.execute(
      "UPDATE materias SET nome = $1, gatilho_sonoro = $2, gatilho_olfativo = $3 WHERE id = $4",
      [m.nome.trim(), sonoro, olfativo, m.id],
    );
  } else {
    await d.execute(
      "INSERT INTO materias (nome, gatilho_sonoro, gatilho_olfativo) VALUES ($1, $2, $3)",
      [m.nome.trim(), sonoro, olfativo],
    );
  }
}

const SELECT_ITENS = `
  SELECT i.*, m.nome AS materia, m.gatilho_sonoro, m.gatilho_olfativo,
         s.ef, s.repeticoes, s.intervalo, s.proxima_revisao, s.status
  FROM itens i
  JOIN materias m ON m.id = i.materia_id
  JOIN sm2_estado s ON s.item_id = i.id`;

/**
 * Meta do dia: tudo o que vence hoje ou está atrasado. No mesmo dia, segue a
 * ordem de matéria e título, para que "Aula 01" venha antes de "Aula 07".
 */
export async function filaDoDia(): Promise<ItemFila[]> {
  return (await db()).select(
    `${SELECT_ITENS} WHERE s.proxima_revisao <= $1 ORDER BY s.proxima_revisao, m.nome, i.titulo`,
    [dataLocal()],
  );
}

export async function contarAgendadas(): Promise<number> {
  const r = await (await db()).select<{ n: number }[]>(
    "SELECT COUNT(*) AS n FROM sm2_estado WHERE proxima_revisao > $1",
    [dataLocal()],
  );
  return r[0]?.n ?? 0;
}

/**
 * Aulas em PDF entram na Fila Inédita. As demais fontes entram direto
 * na Fila de Revisões, vencendo hoje.
 */
export async function adicionarItem(n: NovoItem) {
  const d = await db();
  const r = await d.execute(
    `INSERT INTO itens (materia_id, fonte, titulo, caminho_pdf, frente, verso, url_caderno)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [n.materia_id, n.fonte, n.titulo.trim(), n.caminho_pdf || null, n.frente || null, n.verso || null, n.url_caderno || null],
  );
  await d.execute(
    "INSERT INTO sm2_estado (item_id, proxima_revisao, status) VALUES ($1, $2, $3)",
    [r.lastInsertId, dataLocal(), n.fonte === "pdf" ? "inedita" : "revisao"],
  );
}

export async function definirCaminhoPdf(itemId: number, caminho: string) {
  await (await db()).execute("UPDATE itens SET caminho_pdf = $1 WHERE id = $2", [caminho.trim() || null, itemId]);
}

/** Conclui a aula inédita: registra a Data Zero e agenda a 1ª revisão para amanhã. */
export async function concluirInedita(itemId: number) {
  const d = await db();
  await d.execute("UPDATE itens SET data_zero = $1 WHERE id = $2", [dataLocal(), itemId]);
  await d.execute(
    "UPDATE sm2_estado SET status = 'revisao', intervalo = 1, proxima_revisao = $1 WHERE item_id = $2",
    [dataLocal(1), itemId],
  );
}

export async function registrarRevisao(item: ItemFila, qualidade: number) {
  const novo = calcularSm2(item, qualidade, item.fonte);
  const d = await db();
  await d.execute(
    `UPDATE sm2_estado SET ef = $1, repeticoes = $2, intervalo = $3, proxima_revisao = $4
     WHERE item_id = $5`,
    [novo.ef, novo.repeticoes, novo.intervalo, dataLocal(novo.intervalo), item.id],
  );
  await d.execute(
    "INSERT INTO revisoes_log (item_id, qualidade, ef_resultante, intervalo_resultante) VALUES ($1, $2, $3, $4)",
    [item.id, qualidade, novo.ef, novo.intervalo],
  );
  return novo;
}

/** Cópia consistente do banco (VACUUM INTO) na pasta Documentos. */
export async function fazerBackup(): Promise<string> {
  const destino = await join(
    await documentDir(),
    `Verlex-backup-${dataLocal()}-${Date.now()}.db`,
  );
  await (await db()).execute("VACUUM INTO $1", [destino]);
  return destino;
}

/** Itens concluídos hoje: revisões avaliadas + aulas que ganharam Data Zero. */
export async function concluidosHoje(): Promise<number> {
  const r = await (await db()).select<{ n: number }[]>(
    `SELECT (SELECT COUNT(DISTINCT item_id) FROM revisoes_log WHERE date(revisado_em) = $1)
          + (SELECT COUNT(*) FROM itens WHERE data_zero = $1) AS n`,
    [dataLocal()],
  );
  return r[0]?.n ?? 0;
}

/** Quantidade de itens que vencem em cada um dos próximos 7 dias. */
export async function cargaProximosDias(): Promise<{ dia: string; n: number }[]> {
  const linhas = await (await db()).select<{ dia: string; n: number }[]>(
    `SELECT proxima_revisao AS dia, COUNT(*) AS n FROM sm2_estado
     WHERE proxima_revisao > $1 AND proxima_revisao <= $2 GROUP BY proxima_revisao`,
    [dataLocal(), dataLocal(7)],
  );
  return Array.from({ length: 7 }, (_, i) => {
    const dia = dataLocal(i + 1);
    return { dia, n: linhas.find((l) => l.dia === dia)?.n ?? 0 };
  });
}
