import { nomeCurto, type Decisao } from "./juris";
import { prioridadeComplementar, proximaSemAcumular } from "./agenda";
import { filtrarPorTema } from "./tema";
import Database from "@tauri-apps/plugin-sql";
import { invoke } from "@tauri-apps/api/core";
import { proximaFsrs } from "./fsrs";
import { calcularSm2, dataLocal, type Fonte } from "./sm2";
import { nomeDoCaminho, numeroPeloNome, separarVersoes, tipoPeloNome, type TipoArquivo } from "./nomes";

export interface Materia {
  id: number;
  nome: string;
  gatilho_sonoro: string | null;
  gatilho_olfativo: string | null;
  link_qconcursos: string | null;
  link_dizer: string | null;
}

export interface ItemFila {
  id: number;
  materia_id: number;
  materia: string;
  gatilho_sonoro: string | null;
  gatilho_olfativo: string | null;
  link_qconcursos: string | null;
  link_dizer: string | null;
  link_g7: string | null;
  incidencia: "alta" | "media" | "baixa" | null;
  n_revisoes: number;
  fsrs_s?: number | null;
  fsrs_d?: number | null;
  ultima_revisao?: string | null;
  incidencia_qtd: number | null;
  fonte: Fonte;
  titulo: string;
  caminho_pdf: string | null;
  frente: string | null;
  verso: string | null;
  url_caderno: string | null;
  data_zero: string | null;
  curso: string | null;
  aula: number | null;
  n_arquivos: number;
  ef: number;
  repeticoes: number;
  intervalo: number;
  proxima_revisao: string;
  status: "inedita" | "revisao";
}

export type { TipoArquivo };

export interface Arquivo {
  id: number;
  item_id: number;
  tipo: TipoArquivo;
  nome_original: string;
  arquivo: string;
}

export interface NovoItem {
  materia_id: number;
  fonte: Fonte;
  titulo: string;
  curso?: string;
  aula?: number;
  frente?: string;
  verso?: string;
  url_caderno?: string;
}

let conexao: Promise<Database> | null = null;
export function db() {
  conexao ??= Database.load("sqlite:verlex.db").then(async (d) => {
    await d.execute("PRAGMA foreign_keys = ON");
    return d;
  });
  return conexao;
}

export async function listarMaterias(): Promise<Materia[]> {
  return (await db()).select("SELECT * FROM materias ORDER BY nome");
}

/** Guarda o endereço da videoaula do G7 para esta aula. */
export async function salvarLinkG7(itemId: number, link: string | null) {
  await (await db()).execute("UPDATE itens SET link_g7 = $1 WHERE id = $2", [link?.trim() || null, itemId]);
}

/** Guarda o filtro do Qconcursos ou a busca do Dizer o Direito de uma matéria. */
export async function salvarLinkMateria(materiaId: number, site: "qconcursos" | "dizer", link: string | null) {
  const coluna = site === "qconcursos" ? "link_qconcursos" : "link_dizer";
  await (await db()).execute(`UPDATE materias SET ${coluna} = $1 WHERE id = $2`, [link?.trim() || null, materiaId]);
}

export async function lerPreferencia(chave: string): Promise<string | null> {
  const r = await (await db()).select<{ valor: string | null }[]>("SELECT valor FROM preferencias WHERE chave = $1", [chave]);
  return r[0]?.valor ?? null;
}

/** Preferências cuja chave começa assim (o prefixo não pode ter % nem _). */
export async function listarPreferencias(prefixo: string): Promise<{ chave: string; valor: string | null }[]> {
  return (await db()).select<{ chave: string; valor: string | null }[]>("SELECT chave, valor FROM preferencias WHERE chave LIKE $1 ORDER BY chave", [`${prefixo}%`]);
}

export async function salvarPreferencia(chave: string, valor: string | null) {
  await (await db()).execute(
    "INSERT INTO preferencias (chave, valor) VALUES ($1, $2) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor",
    [chave, valor?.trim() || null],
  );
}

export async function salvarMateria(m: Pick<Materia, "nome" | "gatilho_sonoro" | "gatilho_olfativo"> & { id?: number }) {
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
  SELECT i.*, m.nome AS materia, m.gatilho_sonoro, m.gatilho_olfativo, m.link_qconcursos, m.link_dizer,
         s.ef, s.repeticoes, s.intervalo, s.proxima_revisao, s.status, s.fsrs_s, s.fsrs_d, s.ultima_revisao,
         (SELECT COUNT(*) FROM arquivos a WHERE a.item_id = i.id) AS n_arquivos,
         (SELECT COUNT(*) FROM revisoes_log r WHERE r.item_id = i.id) AS n_revisoes
  FROM itens i
  JOIN materias m ON m.id = i.materia_id
  JOIN sm2_estado s ON s.item_id = i.id`;

/**
 * Meta do dia: tudo o que vence hoje ou está atrasado. No mesmo dia, segue a
 * ordem de matéria, curso e número da aula.
 */
export async function filaDoDia(data = dataLocal()): Promise<ItemFila[]> {
  await virarODia();
  // Revisões: só as do próprio dia (nada vem acumulado de dias anteriores); aulas novas seguem a fila normal
  return (await db()).select(
    `${SELECT_ITENS} WHERE ((s.status = 'revisao' AND s.proxima_revisao = $1) OR (s.status <> 'revisao' AND s.proxima_revisao <= $1)) AND i.id NOT IN (SELECT item_id FROM ciclo_fixo) ORDER BY s.proxima_revisao, CASE i.incidencia WHEN 'alta' THEN 0 WHEN 'media' THEN 1 ELSE 2 END, m.nome, i.curso, i.aula, i.titulo`,
    [data],
  );
}

/**
 * Virada do dia: revisões que ficaram para trás seguem o próprio ciclo para depois de hoje,
 * sem se somar à programação de amanhã (regra: não acumular nada de um dia para o outro).
 */
export async function virarODia(hoje = dataLocal()) {
  const d = await db();
  const atrasadas = await d.select<{ item_id: number; proxima_revisao: string; intervalo: number }[]>(
    "SELECT item_id, proxima_revisao, intervalo FROM sm2_estado WHERE status = 'revisao' AND proxima_revisao < $1", [hoje]);
  for (const a of atrasadas)
    await d.execute("UPDATE sm2_estado SET proxima_revisao = $1 WHERE item_id = $2", [proximaSemAcumular(a.proxima_revisao, a.intervalo, hoje), a.item_id]);
}

/** O que não coube hoje vai para a próxima volta do ciclo de cada revisão (não para amanhã). */
export async function pularParaOProximoCiclo(ids: number[]) {
  const d = await db(), hoje = dataLocal();
  for (const id of ids) {
    const [s] = await d.select<{ intervalo: number }[]>("SELECT intervalo FROM sm2_estado WHERE item_id = $1", [id]);
    if (s) await d.execute("UPDATE sm2_estado SET proxima_revisao = $1 WHERE item_id = $2", [proximaSemAcumular(hoje, s.intervalo, hoje), id]);
  }
}

/** As aulas do mesmo curso (mesma matéria e curso), na ordem: cada uma vira uma sala da galeria. */
export async function aulasDoCurso(itemId: number): Promise<ItemFila[]> {
  return (await db()).select<ItemFila[]>(
    `${SELECT_ITENS} WHERE i.materia_id = (SELECT materia_id FROM itens WHERE id = $1)
       AND COALESCE(i.curso, '') = COALESCE((SELECT curso FROM itens WHERE id = $1), '') AND i.aula IS NOT NULL
     ORDER BY i.aula, i.id`, [itemId]);
}

/** Empresarial: as aulas do Intensivo I e depois as do Intensivo II (a galeria segue essa ordem). */
export async function aulasEmpresarial(itemId: number): Promise<ItemFila[]> {
  return (await db()).select<ItemFila[]>(
    `${SELECT_ITENS} WHERE i.materia_id = (SELECT materia_id FROM itens WHERE id = $1)
       AND LOWER(TRIM(i.curso)) IN ('intensivo i', 'intensivo ii') AND i.aula IS NOT NULL
     ORDER BY LOWER(TRIM(i.curso)), i.aula, i.id`, [itemId]);
}

/** Administrativo: todas as aulas da matéria, de todos os cursos (as salas são por TEMA). */
export async function aulasDaMateria(itemId: number): Promise<ItemFila[]> {
  return (await db()).select<ItemFila[]>(
    `${SELECT_ITENS} WHERE i.materia_id = (SELECT materia_id FROM itens WHERE id = $1) AND i.aula IS NOT NULL
     ORDER BY LOWER(TRIM(COALESCE(i.curso, ''))) = 'defesa do patrimônio público', LOWER(TRIM(i.curso)), i.aula, i.id`, [itemId]);
}

/** Uma aula qualquer, para estudá-la fora da programação (pela Biblioteca). */
export async function itemFilaPorId(id: number): Promise<ItemFila | null> {
  const r = await (await db()).select<ItemFila[]>(`${SELECT_ITENS} WHERE i.id = $1`, [id]);
  return r[0] ?? null;
}

/**
 * Revisão geral: aulas vistas fora do app (sem Data Zero) que ainda não tiveram nenhuma
 * revisão registrada. Entram antes das aulas novas, mesmo que o SM-2 as tenha agendado adiante.
 */
export async function filaRevisaoGeral(): Promise<ItemFila[]> {
  return (await db()).select(
    `${SELECT_ITENS} WHERE s.status = 'revisao' AND i.data_zero IS NULL
       AND NOT EXISTS (SELECT 1 FROM revisoes_log r WHERE r.item_id = i.id)
     ORDER BY m.nome, i.curso, i.aula`);
}

export async function contarAgendadas(): Promise<number> {
  const r = await (await db()).select<{ n: number }[]>(
    "SELECT COUNT(*) AS n FROM sm2_estado WHERE proxima_revisao > $1 AND item_id NOT IN (SELECT item_id FROM ciclo_fixo)",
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
    `INSERT INTO itens (materia_id, fonte, titulo, curso, aula, frente, verso, url_caderno)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [n.materia_id, n.fonte, n.titulo.trim(), n.curso?.trim() || null, n.aula ?? null, n.frente || null, n.verso || null, n.url_caderno || null],
  );
  await d.execute(
    "INSERT INTO sm2_estado (item_id, proxima_revisao, status) VALUES ($1, $2, $3)",
    [r.lastInsertId, dataLocal(), n.fonte === "pdf" ? "inedita" : "revisao"],
  );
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
  // O FSRS decide o intervalo; o SM-2 continua só para o fator de facilidade (prioridade das mais erradas)
  const sm2 = calcularSm2(item, qualidade, item.fonte);
  const desde = item.ultima_revisao ?? item.data_zero;
  const dias = desde ? Math.round((new Date(dataLocal() + "T12:00:00").getTime() - new Date(desde + "T12:00:00").getTime()) / 86_400_000) : item.intervalo;
  const f = proximaFsrs({ s: item.fsrs_s ?? null, d: item.fsrs_d ?? null, ultima: item.ultima_revisao ?? null, intervalo: item.intervalo, ef: item.ef, nRevisoes: item.n_revisoes ?? 0 }, qualidade, item.fonte, dias);
  const novo = { ...sm2, intervalo: f.intervalo };
  const d = await db();
  await d.execute(
    `UPDATE sm2_estado SET ef = $1, repeticoes = $2, intervalo = $3, proxima_revisao = $4, fsrs_s = $5, fsrs_d = $6, ultima_revisao = $7
     WHERE item_id = $8`,
    [novo.ef, novo.repeticoes, novo.intervalo, dataLocal(novo.intervalo), f.s, f.d, dataLocal(), item.id],
  );
  await d.execute(
    "INSERT INTO revisoes_log (item_id, qualidade, ef_resultante, intervalo_resultante) VALUES ($1, $2, $3, $4)",
    [item.id, qualidade, novo.ef, novo.intervalo],
  );
  return novo;
}

/** Backup em Documentos: cópia da biblioteca de PDFs + cópia consistente do banco. */
/** Cópia do banco para o Google Drive (pasta Prumo/backup; a ponte guarda as 4 mais novas). */
export async function fazerBackup(link: string): Promise<void> {
  const caminho = await invoke<string>("preparar_backup_drive");
  await (await db()).execute("VACUUM INTO $1", [caminho]);
  await invoke("enviar_backup_drive", { url: link, nome: `prumo-${dataLocal()}.db` });
}

/* ---------- Biblioteca (PDFs, contos, músicas, imagens) ---------- */

export async function listarArquivos(itemId: number): Promise<Arquivo[]> {
  return (await db()).select(
    `SELECT * FROM arquivos WHERE item_id = $1 AND id IN (SELECT MIN(id) FROM arquivos GROUP BY item_id, nome_original)
     ORDER BY CASE tipo WHEN 'apostila' THEN 0 WHEN 'slide' THEN 1 WHEN 'resumo' THEN 2 WHEN 'mapa_mental' THEN 3
                        WHEN 'conto' THEN 4 WHEN 'imagem' THEN 5 WHEN 'musica' THEN 6 ELSE 7 END, id`,
    [itemId],
  );
}

/** Copia o arquivo para a biblioteca do app e o liga ao item. */
export async function anexarArquivo(itemId: number, origem: string, tipo?: TipoArquivo) {
  const nomeOriginal = nomeDoCaminho(origem);
  const d = await db();
  // o mesmo arquivo na mesma aula não entra de novo (antes a apostila aparecia repetida)
  const [{ n }] = await d.select<{ n: number }[]>("SELECT COUNT(*) AS n FROM arquivos WHERE item_id = $1 AND nome_original = $2", [itemId, nomeOriginal]);
  if (n > 0) return;
  const arquivo = await invoke<string>("importar_pdf", { origem });
  await d.execute(
    "INSERT INTO arquivos (item_id, tipo, nome_original, arquivo) VALUES ($1, $2, $3, $4)",
    [itemId, tipo ?? tipoPeloNome(nomeOriginal), nomeOriginal, arquivo],
  );
}

/** Apaga arquivos IDÊNTICOS (mesmo conteúdo) repetidos na mesma aula, mesmo com nomes diferentes; fica o mais antigo.
 *  Só lê os arquivos das aulas que têm mais de um do mesmo tipo. Devolve quantos apagou. */
export async function apagarArquivosIdenticos(): Promise<number> {
  const d = await db();
  // 1º: mesma aula + mesmo nome → fica só o primeiro (o mesmo que a migration 182 faz, aqui também, por garantia)
  const mesmos = await d.select<Arquivo[]>("SELECT * FROM arquivos WHERE id NOT IN (SELECT MIN(id) FROM arquivos GROUP BY item_id, nome_original)");
  for (const a of mesmos) await removerArquivo(a).catch(() => {});
  let apagados = mesmos.length;
  const grupos = await d.select<{ item_id: number; tipo: string }[]>("SELECT item_id, tipo FROM arquivos GROUP BY item_id, tipo HAVING COUNT(*) > 1");
  for (const g of grupos) {
    const lista = await d.select<Arquivo[]>("SELECT * FROM arquivos WHERE item_id = $1 AND tipo = $2 ORDER BY id", [g.item_id, g.tipo]);
    const vistos = new Set<string>();
    for (const a of lista) {
      const bytes = await lerArquivo(a).catch(() => null);
      if (!bytes) continue;
      const h = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))).map((b) => b.toString(16).padStart(2, "0")).join("");
      if (vistos.has(h)) { await removerArquivo(a); apagados++; } else vistos.add(h);
    }
  }
  return apagados;
}

export async function removerArquivo(a: Arquivo) {
  const d = await db();
  await d.execute("DELETE FROM arquivos WHERE id = $1", [a.id]);
  // o arquivo físico só sai se nenhuma outra linha usa o mesmo (cópias repetidas podem apontar para ele)
  const [{ n }] = await d.select<{ n: number }[]>("SELECT COUNT(*) AS n FROM arquivos WHERE arquivo = $1", [a.arquivo]);
  if (n === 0) await invoke("excluir_pdf", { nome: a.arquivo });
}

export async function lerArquivo(a: Pick<Arquivo, "arquivo">): Promise<ArrayBuffer> {
  return invoke<ArrayBuffer>("ler_pdf", { nome: a.arquivo });
}

export async function caminhoArquivo(a: Arquivo): Promise<string> {
  return invoke<string>("caminho_pdf", { nome: a.arquivo });
}

export interface AulaDoCurso {
  id: number;
  aula: number;
  titulo: string;
  apostilas: number;
  slides: number;
}

export async function listarCursos(materiaId: number): Promise<string[]> {
  const r = await (await db()).select<{ curso: string }[]>(
    "SELECT DISTINCT curso FROM itens WHERE materia_id = $1 AND curso IS NOT NULL ORDER BY curso",
    [materiaId],
  );
  return r.map((x) => x.curso);
}

export async function listarAulasDoCurso(materiaId: number, curso: string): Promise<AulaDoCurso[]> {
  return (await db()).select(
    `SELECT i.id, i.aula, i.titulo,
            (SELECT COUNT(*) FROM arquivos a WHERE a.item_id = i.id AND a.tipo = 'apostila') AS apostilas,
            (SELECT COUNT(*) FROM arquivos a WHERE a.item_id = i.id AND a.tipo = 'slide') AS slides
     FROM itens i WHERE i.materia_id = $1 AND i.curso = $2 AND i.aula IS NOT NULL
     ORDER BY i.aula`,
    [materiaId, curso],
  );
}

/** Inventário dos materiais: por curso e matéria, quantas apostilas e slides cada aula tem. */
export interface LinhaInventario { curso: string; materia: string; aula: number; titulo: string; apostilas: number; slides: number }
export async function inventarioMateriais(): Promise<LinhaInventario[]> {
  return (await db()).select(
    `SELECT i.curso, m.nome AS materia, i.aula, i.titulo,
            (SELECT COUNT(*) FROM arquivos a WHERE a.item_id = i.id AND a.tipo = 'apostila') AS apostilas,
            (SELECT COUNT(*) FROM arquivos a WHERE a.item_id = i.id AND a.tipo = 'slide') AS slides
     FROM itens i JOIN materias m ON m.id = i.materia_id
     WHERE i.curso IS NOT NULL AND i.aula IS NOT NULL
     ORDER BY i.curso, m.nome, i.aula`);
}

export interface RelatorioImportacao {
  ligados: { arquivo: string; aula: number; tipo: TipoArquivo }[];
  ignorados: { arquivo: string; motivo: string }[];
}

/**
 * Importa vários arquivos de uma vez, ligando cada um à aula do curso pelo número
 * no nome do arquivo. Arquivos já importados com o mesmo nome são ignorados, e de
 * duas versões da mesma aula fica só a mais nova (pelo ano no nome ou gravado no PDF).
 */
export async function importarLote(materiaId: number, curso: string, caminhos: string[]): Promise<RelatorioImportacao> {
  const aulas = await listarAulasDoCurso(materiaId, curso);
  const anos: Record<string, number> = {};
  for (const c of caminhos) anos[c] = (await invoke<number | null>("ano_do_pdf", { caminho: c })) ?? 0;
  const { manter, antigos } = separarVersoes(caminhos, anos);
  const relatorio: RelatorioImportacao = {
    ligados: [],
    ignorados: antigos.map((a) => ({ arquivo: nomeDoCaminho(a.nome), motivo: `versão antiga; mantida ${nomeDoCaminho(a.por)}` })),
  };
  for (const caminho of manter) {
    const nome = nomeDoCaminho(caminho);
    const numero = numeroPeloNome(nome);
    const aula = aulas.find((a) => a.aula === numero);
    if (!aula) {
      relatorio.ignorados.push({ arquivo: nome, motivo: numero ? `não há Aula ${numero} neste curso` : "número da aula não encontrado no nome" });
      continue;
    }
    const existentes = await listarArquivos(aula.id);
    if (existentes.some((e) => e.nome_original === nome)) {
      relatorio.ignorados.push({ arquivo: nome, motivo: "já estava na biblioteca" });
      continue;
    }
    const tipo = tipoPeloNome(nome);
    await anexarArquivo(aula.id, caminho, tipo);
    relatorio.ligados.push({ arquivo: nome, aula: aula.aula, tipo });
  }
  return relatorio;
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
     WHERE proxima_revisao > $1 AND proxima_revisao <= $2 AND item_id NOT IN (SELECT item_id FROM ciclo_fixo) GROUP BY proxima_revisao`,
    [dataLocal(), dataLocal(7)],
  );
  return Array.from({ length: 7 }, (_, i) => {
    const dia = dataLocal(i + 1);
    return { dia, n: linhas.find((l) => l.dia === dia)?.n ?? 0 };
  });
}

/* ---------- Paralelos entre matérias e glossário ---------- */

export interface AulaLigada {
  id: number;
  materia: string;
  curso: string | null;
  titulo: string;
}

export interface Paralelo {
  id: number;
  tema: string;
  comparacao: string;
  pergunta: string;
  outras: AulaLigada[];
}

export async function paralelosDoItem(itemId: number): Promise<Paralelo[]> {
  const d = await db();
  const ps = await d.select<Omit<Paralelo, "outras">[]>(
    `SELECT p.* FROM paralelos p JOIN paralelo_itens x ON x.paralelo_id = p.id WHERE x.item_id = $1 ORDER BY p.id`,
    [itemId],
  );
  const res: Paralelo[] = [];
  for (const p of ps) {
    const outras = await d.select<AulaLigada[]>(
      `SELECT i.id, m.nome AS materia, i.curso, i.titulo FROM paralelo_itens x
       JOIN itens i ON i.id = x.item_id JOIN materias m ON m.id = i.materia_id
       WHERE x.paralelo_id = $1 AND x.item_id <> $2 ORDER BY m.nome, i.curso, i.aula`,
      [p.id, itemId],
    );
    res.push({ ...p, outras });
  }
  return res;
}

export interface Verbete {
  id: number;
  termo: string;
  origem: string;
  sentido: string;
}

/**
 * Termos característicos da aula, pelo peso TF-IDF calculado na apostila: termos presentes
 * em quase todas as aulas ("ação", "pena") nem chegam a ser ligados.
 */
export async function glossarioDoItem(itemId: number, limite = 6): Promise<Verbete[]> {
  return (await db()).select(
    `SELECT g.id, g.termo, g.origem, g.sentido FROM glossario_itens gi JOIN glossario g ON g.id = gi.termo_id
     WHERE gi.item_id = $1
     ORDER BY gi.peso DESC
     LIMIT $2`,
    [itemId, limite],
  );
}

export async function glossarioCompleto(): Promise<Verbete[]> {
  return (await db()).select("SELECT id, termo, origem, sentido FROM glossario ORDER BY termo");
}

// ---------- Curiosidades jurídicas (pacote local) ----------

export interface Curiosidade {
  id: number;
  numero: string;
  titulo: string;
  texto: string;
  referencias: string | null;
  atualizacao: string | null;
  materia: string | null;
}

interface PacoteCuriosidades {
  tipo: string;
  fonte: string;
  itens: {
    numero: string; titulo: string; texto: string; referencias: string[];
    atualizacao: string | null; materia: string; aulas: { curso: string; aula: number }[];
  }[];
}

/** Importa (ou reimporta) um pacote de curiosidades e liga cada uma à matéria e às aulas. */
export async function importarCuriosidades(caminho: string): Promise<{ total: number; comAula: number }> {
  const pacote = lerPacoteJson(await invoke<string>("ler_pacote", { caminho })) as PacoteCuriosidades;
  if (pacote.tipo !== "prumo-curiosidades") throw new Error("Este arquivo não é um pacote de curiosidades do Prumo.");
  const d = await db();
  const materias = new Map((await listarMaterias()).map((m) => [m.nome, m.id]));
  let comAula = 0;
  for (const c of pacote.itens) {
    const materiaId = materias.get(c.materia) ?? null;
    await d.execute(
      `INSERT INTO curiosidades (fonte, numero, titulo, texto, referencias, atualizacao, materia_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (fonte, numero) DO UPDATE SET titulo = excluded.titulo, texto = excluded.texto,
         referencias = excluded.referencias, atualizacao = excluded.atualizacao, materia_id = excluded.materia_id`,
      [pacote.fonte, c.numero, c.titulo, c.texto, c.referencias.join("\n") || null, c.atualizacao, materiaId],
    );
    const [{ id }] = await d.select<{ id: number }[]>("SELECT id FROM curiosidades WHERE fonte = $1 AND numero = $2", [pacote.fonte, c.numero]);
    await d.execute("DELETE FROM curiosidade_itens WHERE curiosidade_id = $1", [id]);
    for (const a of c.aulas) {
      const r = await d.execute(
        `INSERT OR IGNORE INTO curiosidade_itens (curiosidade_id, item_id)
         SELECT $1, i.id FROM itens i WHERE i.materia_id = $2 AND i.curso = $3 AND i.aula = $4`,
        [id, materiaId, a.curso, a.aula],
      );
      if (r.rowsAffected) comAula++;
    }
  }
  return { total: pacote.itens.length, comAula };
}

const SELECT_CURIOSIDADE = `SELECT c.id, c.numero, c.titulo, c.texto, c.referencias, c.atualizacao, m.nome AS materia
  FROM curiosidades c LEFT JOIN materias m ON m.id = c.materia_id`;

/**
 * Curiosidades que falam do conteúdo da aula: as ligadas a ela e as da matéria, filtradas pelas
 * palavras do título da aula. Se nenhuma tratar do tema, nenhuma aparece (melhor que uma solta).
 */
export async function curiosidadesDoItem(itemId: number, materiaId: number, limite = 3): Promise<Curiosidade[]> {
  const d = await db();
  const [aula] = await d.select<{ titulo: string }[]>("SELECT titulo FROM itens WHERE id = $1", [itemId]);
  const candidatas = await d.select<Curiosidade[]>(
    `${SELECT_CURIOSIDADE} WHERE c.materia_id = $1
        OR c.id IN (SELECT curiosidade_id FROM curiosidade_itens WHERE item_id = $2) ORDER BY c.id`, [materiaId, itemId]);
  return filtrarPorTema(candidatas, aula?.titulo ?? "", (c) => `${c.titulo} ${c.titulo} ${c.texto}`, limite);
}

export async function todasCuriosidades(): Promise<Curiosidade[]> {
  return (await db()).select(`${SELECT_CURIOSIDADE} ORDER BY m.nome, c.id`);
}

// ---------- Questões comentadas e incidência ----------

export interface Questao {
  id: number;
  prova: string;
  numero: number;
  materia: string | null;
  enunciado: string;
  alternativas: Record<string, string>;
  gabarito: string | null;
  comentario: string;
  trecho_apostila: string | null;
  apostila_ref: string | null;
  respondidas: number;
  acertos: number;
  /** Anulada pela banca: fica guardada, mas fora das baterias e sem contar acerto ou erro. */
  anulada?: number;
  /** Letra do gabarito preliminar, quando o definitivo mudou após recurso. */
  gabarito_preliminar?: string | null;
  tema?: string | null;
  banca?: string | null;
  ano?: number | null;
}

interface PacoteQuestoes {
  tipo: string;
  questoes: {
    id: string; prova: string; numero: number; materia: string; enunciado: string;
    alternativas: Record<string, string>; gabarito: string | null; comentario: string;
    aulas: { curso: string; aula: number }[]; trecho_apostila?: string | null;
    anulada?: boolean; gabarito_preliminar?: string | null; tema?: string | null; banca?: string | null; ano?: number | null;
  }[];
  incidencia: { materia: string; curso: string; aula: number; questoes: number; tjmg: number; nivel: string }[];
}

/** Provas e matérias da Justiça do Trabalho (TRT, TST): fora do foco de juiz de direito. */
export const RE_TRABALHISTA = /\b(TRT|TST)\b|Trabalh/i;
export const eTrabalhista = (prova: string, materia: string | null) => RE_TRABALHISTA.test(prova) || RE_TRABALHISTA.test(materia ?? "");
const SEM_TRABALHISTA = `q.prova NOT LIKE '%TRT%' AND q.prova NOT LIKE '%TST%' AND q.prova NOT LIKE '%Trabalh%'
  AND COALESCE(m.nome, '') NOT LIKE '%Trabalh%'`;

export async function importarQuestoes(caminho: string): Promise<{ total: number; comAula: number }> {
  const p = lerPacoteJson(await invoke<string>("ler_pacote", { caminho })) as PacoteQuestoes;
  if (p.tipo !== "prumo-questoes") throw new Error("Este arquivo não é um pacote de questões do Prumo.");
  const d = await db();
  const materias = new Map((await listarMaterias()).map((m) => [m.nome, m.id]));
  let comAula = 0;
  for (const q of p.questoes) {
    if (eTrabalhista(q.prova, q.materia)) continue;
    const materiaId = materias.get(q.materia) ?? null;
    await d.execute(
      `INSERT INTO questoes (chave, prova, numero, materia_id, enunciado, alternativas, gabarito, comentario, trecho_apostila, apostila_ref,
         anulada, gabarito_preliminar, tema, banca, ano)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, alternativas = excluded.alternativas,
         gabarito = excluded.gabarito, materia_id = excluded.materia_id,
         -- comentário já escrito não é apagado por um pacote que vem sem comentário
         comentario = CASE WHEN excluded.comentario <> '' THEN excluded.comentario ELSE questoes.comentario END,
         trecho_apostila = excluded.trecho_apostila, apostila_ref = excluded.apostila_ref,
         anulada = excluded.anulada, gabarito_preliminar = excluded.gabarito_preliminar, tema = excluded.tema,
         banca = excluded.banca, ano = excluded.ano`,
      [q.id, q.prova, q.numero, materiaId, q.enunciado, JSON.stringify(q.alternativas), q.anulada ? null : q.gabarito, q.comentario ?? "",
       q.trecho_apostila ?? null, q.aulas[0] ? `${q.materia} · ${q.aulas[0].curso} · Aula ${String(q.aulas[0].aula).padStart(2, "0")}` : null,
       q.anulada ? 1 : 0, q.gabarito_preliminar ?? null, q.tema ?? null, q.banca ?? null, q.ano ?? null],
    );
    const [{ id }] = await d.select<{ id: number }[]>("SELECT id FROM questoes WHERE chave = $1", [q.id]);
    await d.execute("DELETE FROM questao_itens WHERE questao_id = $1", [id]);
    for (const a of q.aulas) {
      const r = await d.execute(
        `INSERT OR IGNORE INTO questao_itens (questao_id, item_id)
         SELECT $1, i.id FROM itens i WHERE i.materia_id = $2 AND i.curso = $3 AND i.aula = $4`,
        [id, materiaId, a.curso, a.aula]);
      if (r.rowsAffected) comAula++;
    }
  }
  for (const x of p.incidencia) {
    await d.execute(
      `UPDATE itens SET incidencia = $1, incidencia_qtd = $2
       WHERE materia_id = $3 AND curso = $4 AND aula = $5`,
      [x.nivel, x.questoes, materias.get(x.materia) ?? -1, x.curso, x.aula]);
  }
  return { total: p.questoes.length, comAula };
}

const SELECT_QUESTAO = `SELECT q.id, q.prova, q.numero, m.nome AS materia, q.enunciado, q.alternativas, q.gabarito, q.comentario, q.trecho_apostila, q.apostila_ref,
    q.anulada, q.gabarito_preliminar, q.tema, q.banca, q.ano,
    (SELECT COUNT(*) FROM respostas r WHERE r.questao_id = q.id) AS respondidas,
    (SELECT COUNT(*) FROM respostas r WHERE r.questao_id = q.id AND r.acertou = 1) AS acertos
  FROM questoes q LEFT JOIN materias m ON m.id = q.materia_id`;

type QuestaoBruta = Omit<Questao, "alternativas"> & { alternativas: string };
const converter = (l: QuestaoBruta[]): Questao[] => l.map((q) => ({ ...q, alternativas: JSON.parse(q.alternativas) }));

/** Questões da aula, primeiro as nunca respondidas ou erradas. */
export async function questoesDoItem(itemId: number): Promise<Questao[]> {
  return converter(await (await db()).select<QuestaoBruta[]>(
    `SELECT * FROM (${SELECT_QUESTAO} JOIN questao_itens qi ON qi.questao_id = q.id WHERE qi.item_id = $1)
     ORDER BY (respondidas > 0 AND acertos = respondidas), id`, [itemId]));
}

export async function listarQuestoes(): Promise<Questao[]> {
  return converter(await (await db()).select<QuestaoBruta[]>(`${SELECT_QUESTAO} WHERE ${SEM_TRABALHISTA} ORDER BY m.nome, q.prova, q.numero`));
}

export async function responderQuestao(questaoId: number, marcada: string, acertou: boolean) {
  await (await db()).execute("INSERT INTO respostas (questao_id, marcada, acertou) VALUES ($1, $2, $3)", [questaoId, marcada, acertou ? 1 : 0]);
}

/**
 * Questões que a sessão pede: as da aula ainda não respondidas ou erradas na última vez.
 * Se a aula não tiver questões ligadas, até 3 inéditas da matéria.
 */
export async function questoesParaSessao(itemId: number, materiaId: number): Promise<{ lista: Questao[]; daAula: boolean }> {
  const d = await db();
  const ultima = `(SELECT r.acertou FROM respostas r WHERE r.questao_id = q.id ORDER BY r.id DESC LIMIT 1)`;
  const daAula = converter(await d.select<QuestaoBruta[]>(
    `SELECT * FROM (${SELECT_QUESTAO.replace("FROM questoes q", `, ${ultima} AS ultima FROM questoes q`)}
       JOIN questao_itens qi ON qi.questao_id = q.id WHERE qi.item_id = $1)
     WHERE ultima IS NULL OR ultima = 0 ORDER BY ultima DESC, id`, [itemId]));
  if (daAula.length) return { lista: daAula, daAula: true };
  const ligadas = (await d.select<{ n: number }[]>("SELECT COUNT(*) AS n FROM questao_itens WHERE item_id = $1", [itemId]))[0].n;
  if (ligadas) return { lista: [], daAula: true };
  // Sem questões ligadas: as da matéria que tratam do tema da aula (pelas palavras do título)
  const [aula] = await d.select<{ titulo: string }[]>("SELECT titulo FROM itens WHERE id = $1", [itemId]);
  const daMateria = converter(await d.select<QuestaoBruta[]>(
    `SELECT * FROM (${SELECT_QUESTAO} WHERE q.materia_id = $1 AND ${SEM_TRABALHISTA}) WHERE respondidas = 0 ORDER BY id`, [materiaId]));
  const doTema = filtrarPorTema(daMateria.filter((q) => !q.anulada), aula?.titulo ?? "", (q) => `${q.tema ?? ""} ${q.tema ?? ""} ${q.enunciado} ${Object.values(q.alternativas).join(" ")} ${q.comentario}`, 5);
  return { lista: doTema, daAula: false };
}

/** Questões das aulas assistidas hoje (botão "Ir" da programação). */
export async function questoesDasAulas(itemIds: number[]): Promise<{ aula: string; lista: Questao[]; daAula: boolean }[]> {
  const d = await db();
  const out = [];
  for (const id of itemIds) {
    const [i] = await d.select<{ titulo: string; materia_id: number; materia: string }[]>(
      "SELECT i.titulo, i.materia_id, m.nome AS materia FROM itens i JOIN materias m ON m.id = i.materia_id WHERE i.id = $1", [id]);
    if (!i) continue;
    out.push({ aula: `${i.titulo} · ${i.materia}`, ...(await questoesParaSessao(id, i.materia_id)) });
  }
  return out;
}

// ---------- Edital (cobertura por bloco) ----------

export interface BlocoEdital {
  id: number;
  materia: string;
  bloco: string;
  observacao: string | null;
  aulas: number;
  vistas: number;
  rotulos: string | null;
}

export async function coberturaEdital(edital = "TJMG"): Promise<BlocoEdital[]> {
  return (await db()).select(
    `SELECT b.id, b.materia, b.bloco, b.observacao,
            COUNT(x.item_id) AS aulas,
            SUM(CASE WHEN s.status = 'revisao' THEN 1 ELSE 0 END) AS vistas,
            GROUP_CONCAT(i.curso || ' ' || i.aula, ', ') AS rotulos
     FROM edital_blocos b
     LEFT JOIN edital_bloco_itens x ON x.bloco_id = b.id
     LEFT JOIN itens i ON i.id = x.item_id
     LEFT JOIN sm2_estado s ON s.item_id = i.id
     WHERE b.edital = $1 GROUP BY b.id ORDER BY b.id`, [edital]);
}

// ---------- Pacotes preparados (biblioteca, questões, curiosidades) ----------

interface EntradaPacote { materia: string; curso: string; aula: number; tipo: string; nome_original: string; arquivo: string }

/** Copia um pacote .zip da biblioteca e liga cada arquivo à sua aula. */
export async function importarPacoteBiblioteca(caminho: string): Promise<{ ligados: number; repetidos: number; semAula: number }> {
  const entradas = await invoke<EntradaPacote[]>("importar_pacote_biblioteca", { caminho });
  const d = await db();
  let ligados = 0, repetidos = 0, semAula = 0;
  for (const e of entradas) {
    const [item] = await d.select<{ id: number }[]>(
      `SELECT i.id FROM itens i JOIN materias m ON m.id = i.materia_id WHERE m.nome = $1 AND i.curso = $2 AND i.aula = $3`,
      [e.materia, e.curso, e.aula]);
    const ja = item && (await d.select<{ n: number }[]>(
      "SELECT COUNT(*) AS n FROM arquivos WHERE item_id = $1 AND nome_original = $2", [item.id, e.nome_original]))[0].n > 0;
    if (!item || ja) {
      await invoke("descartar_copia", { nome: e.arquivo });
      if (ja) repetidos++; else semAula++;
      continue;
    }
    await d.execute("INSERT INTO arquivos (item_id, tipo, nome_original, arquivo) VALUES ($1, $2, $3, $4)",
      [item.id, e.tipo, e.nome_original, e.arquivo]);
    ligados++;
  }
  return { ligados, repetidos, semAula };
}

const CHAVE_IMPORTADOS = "pacotes.importados";

/**
 * Procura na pasta Downloads os pacotes do Prumo ainda não importados e importa sozinho.
 * Devolve um resumo para mostrar ao usuário (ou null se não havia nada novo).
 */
export async function importarPacotesDoDownloads(): Promise<string | null> {
  const caminhos = await invoke<string[]>("pacotes_no_downloads");
  const feitos: string[] = JSON.parse((await lerPreferencia(CHAVE_IMPORTADOS)) ?? "[]");
  const partes: string[] = [];
  const falhas: string[] = [];
  for (const c of caminhos) {
    const nome = nomeDoCaminho(c).toLowerCase().replace(/^verlex-/, "prumo-");
    if (feitos.includes(nome)) continue;
    try {
    if (nome.startsWith("prumo-biblioteca") && nome.endsWith(".zip")) {
      const r = await importarPacoteBiblioteca(c);
      partes.push(`${r.ligados} arquivos na biblioteca`);
    } else if (nome.startsWith("prumo-questoes") && nome.endsWith(".json")) {
      const r = await importarQuestoes(c);
      partes.push(`${r.total} questões`);
    } else if (nome.startsWith("prumo-treino") && nome.endsWith(".json")) {
      const r = await importarTreino(c);
      partes.push(`${r.total} perguntas de treino escrito e oral`);
    } else if (nome.startsWith("prumo-sentencas") && nome.endsWith(".json")) {
      partes.push(`${await importarSentencas(c)} casos de sentença de provas anteriores`);
    } else if (nome.startsWith("prumo-juris") && nome.endsWith(".json")) {
      const r = await importarJuris(c);
      partes.push(`${r.total} decisões do STF e do STJ (${r.superadas} superadas ou canceladas)`);
    } else if (nome.startsWith("prumo-curiosidades") && nome.endsWith(".json")) {
      const r = await importarCuriosidades(c);
      partes.push(`${r.total} curiosidades`);
    } else continue;
    } catch (e) {
      // Um arquivo com defeito (ex.: download incompleto) não impede os demais; tenta de novo na próxima abertura
      falhas.push(`${nomeDoCaminho(c)} (${String(e).replace(/^Error:\s*/, "")})`);
      continue;
    }
    feitos.push(nome);
    await salvarPreferencia(CHAVE_IMPORTADOS, JSON.stringify(feitos));
  }
  const msgs: string[] = [];
  if (partes.length) msgs.push(`Importado automaticamente da pasta Downloads: ${partes.join(", ")}.`);
  if (falhas.length) msgs.push(`Não foi possível importar: ${falhas.join("; ")}. Se for download incompleto, baixe o arquivo de novo e reabra o Prumo.`);
  return msgs.length ? msgs.join(" ") : null;
}

// ---------- Mnemônicos ----------

export interface Mnemonico { id: number; materia: string; curso: string | null; aula: number | null; tema: string; sigla: string; significado: string; dispositivo: string | null; origem: "C" | "V" }

/** Os da aula; com `daMateria`, também os gerais da matéria. */
export async function mnemonicosDoItem(itemId: number, daMateria = false): Promise<Mnemonico[]> {
  return (await db()).select(
    `SELECT mn.* FROM mnemonicos mn JOIN itens i ON i.id = $1 JOIN materias m ON m.id = i.materia_id
     WHERE mn.materia = m.nome AND ((mn.curso = i.curso AND mn.aula = i.aula) OR ($2 = 1 AND mn.aula IS NULL))
     ORDER BY mn.aula IS NULL, mn.id`, [itemId, daMateria ? 1 : 0]);
}

export async function todosMnemonicos(): Promise<Mnemonico[]> {
  return (await db()).select("SELECT * FROM mnemonicos ORDER BY materia, curso, aula, id");
}

// ---------- Anotações ----------

export interface Anotacao { id: number; materia_id: number; item_id: number | null; tipo: "nota" | "mnemonico" | "importante"; texto: string; alterado_em: string; aula: string | null }

/** Notas da aula e, se pedido, as gerais da matéria. */
export async function listarAnotacoes(materiaId: number, itemId: number | null, incluirGerais = true): Promise<Anotacao[]> {
  return (await db()).select(
    `SELECT a.*, i.titulo AS aula FROM anotacoes a LEFT JOIN itens i ON i.id = a.item_id
     WHERE a.materia_id = $1 AND (($2 IS NULL) OR a.item_id = $2 OR ($3 = 1 AND a.item_id IS NULL))
     ORDER BY a.tipo = 'importante' DESC, a.alterado_em DESC`, [materiaId, itemId, incluirGerais ? 1 : 0]);
}

export async function salvarAnotacao(a: { id?: number; materia_id: number; item_id: number | null; tipo: Anotacao["tipo"]; texto: string }) {
  const d = await db();
  if (a.id) await d.execute("UPDATE anotacoes SET tipo = $1, texto = $2, alterado_em = datetime('now','localtime') WHERE id = $3", [a.tipo, a.texto, a.id]);
  else await d.execute("INSERT INTO anotacoes (materia_id, item_id, tipo, texto) VALUES ($1, $2, $3, $4)", [a.materia_id, a.item_id, a.tipo, a.texto]);
}

export async function excluirAnotacao(id: number) {
  await (await db()).execute("DELETE FROM anotacoes WHERE id = $1", [id]);
}

// ---------- Treino de prova escrita e oral ----------

export interface QuestaoTreino {
  id: number; item_id: number | null; modo: "escrita" | "oral"; enunciado: string; espelho: string | null; pontos: string | null;
  refs: string | null; aprofundamento: string | null; tempo: string | null;
  materia: string; aula_titulo: string; respostas: number; ultima_nota: number | null;
}
export interface RespostaTreino { id: number; questao_id: number; data: string; texto: string | null; audio: string | null; nota: number | null; criterios: string | null; segundos: number | null; modo: string; materia: string; enunciado: string }

export async function importarTreino(caminho: string): Promise<{ total: number }> {
  const p = lerPacoteJson(await invoke<string>("ler_pacote", { caminho })) as { tipo: string; questoes: { chave: string; materia: string; curso: string; aula: number; modo: string; enunciado: string; espelho: string | null; pontos: unknown[]; refs?: string[]; aprofundamento?: unknown[]; tempo?: unknown }[] };
  if (p.tipo !== "prumo-treino") throw new Error("Este arquivo não é um pacote de treino do Prumo.");
  const d = await db();
  for (const q of p.questoes) {
    await d.execute(
      `INSERT INTO treino_questoes (chave, item_id, modo, enunciado, espelho, pontos, refs, aprofundamento, tempo)
       VALUES ($1, (SELECT i.id FROM itens i JOIN materias m ON m.id = i.materia_id WHERE m.nome = $2 AND i.curso = $3 AND i.aula = $4), $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (chave) DO UPDATE SET enunciado = excluded.enunciado, espelho = excluded.espelho, pontos = excluded.pontos, item_id = excluded.item_id,
         refs = excluded.refs, aprofundamento = excluded.aprofundamento, tempo = excluded.tempo`,
      [q.chave, q.materia, q.curso, q.aula, q.modo, q.enunciado, q.espelho, JSON.stringify(q.pontos), JSON.stringify(q.refs ?? []), JSON.stringify(q.aprofundamento ?? []), JSON.stringify(q.tempo ?? null)]);
  }
  return { total: p.questoes.length };
}

const SELECT_TREINO = `SELECT q.*, m.nome AS materia, i.titulo AS aula_titulo,
    (SELECT COUNT(*) FROM treino_respostas r WHERE r.questao_id = q.id) AS respostas,
    (SELECT r.nota FROM treino_respostas r WHERE r.questao_id = q.id ORDER BY r.id DESC LIMIT 1) AS ultima_nota
  FROM treino_questoes q JOIN itens i ON i.id = q.item_id JOIN materias m ON m.id = i.materia_id
  JOIN sm2_estado s ON s.item_id = i.id`;

/**
 * Sorteia o treino de um dia: 1 questão escrita e 1 ponto oral (3 perguntas da mesma aula),
 * só de aulas já vistas, girando as matérias (a menos treinada recentemente vem primeiro).
 * O ponto oral sai, de preferência, de uma aula revisada na véspera.
 * O sorteio fica gravado, para o dia não mudar ao reabrir o app.
 */
export async function treinoDoDia(data: string): Promise<{ escrita: QuestaoTreino | null; oral: QuestaoTreino[] }> {
  const chave = `treino.dia.${data}`;
  const salvo = await lerPreferencia(chave);
  const d = await db();
  const porIds = async (ids: number[]) => ids.length
    ? d.select<QuestaoTreino[]>(`${SELECT_TREINO} WHERE q.id IN (${ids.map(Number).join(",")}) ORDER BY q.id`) : Promise.resolve([]);
  if (salvo) {
    const { escrita, oral } = JSON.parse(salvo) as { escrita: number | null; oral: number[] };
    const [e] = escrita ? await porIds([escrita]) : [null];
    return { escrita: e ?? null, oral: await porIds(oral) };
  }
  const candidatas = await d.select<QuestaoTreino[]>(`${SELECT_TREINO} WHERE s.status = 'revisao'`);
  const ultimos = await d.select<{ materia: string; modo: string; ultima: string }[]>(
    `SELECT m.nome AS materia, q.modo, MAX(r.data) AS ultima FROM treino_respostas r JOIN treino_questoes q ON q.id = r.questao_id
     JOIN itens i ON i.id = q.item_id JOIN materias m ON m.id = i.materia_id GROUP BY m.nome, q.modo`);
  const ultima = (materia: string, modo: string) => ultimos.find((u) => u.materia === materia && u.modo === modo)?.ultima ?? "";
  // O ponto oral vem de uma aula revisada no dia anterior, para a arguição reforçar o que acabou de ser estudado
  const ontem = new Set((await d.select<{ item_id: number }[]>(
    "SELECT DISTINCT item_id FROM revisoes_log WHERE date(revisado_em) = date($1, '-1 day')", [data])).map((r) => r.item_id));
  const escolher = (modo: "escrita" | "oral", evitarMateria?: string) => {
    const daVez = candidatas.filter((q) => q.modo === modo && (modo !== "oral" || (q.item_id !== null && ontem.has(q.item_id))));
    const base = modo === "oral" && daVez.length ? daVez : candidatas.filter((q) => q.modo === modo);
    const outras = base.filter((q) => q.materia !== evitarMateria);
    const lista = outras.length ? outras : base;
    lista.sort((x, y) => ultima(x.materia, modo).localeCompare(ultima(y.materia, modo)) || x.respostas - y.respostas || Math.random() - 0.5);
    return lista[0] ?? null;
  };
  const escrita = escolher("escrita");
  const primeira = escolher("oral", escrita?.materia);
  const oral = primeira
    ? candidatas.filter((q) => q.modo === "oral" && q.item_id === primeira.item_id).sort((x, y) => x.respostas - y.respostas || Math.random() - 0.5).slice(0, 3)
    : [];
  await salvarPreferencia(chave, JSON.stringify({ escrita: escrita?.id ?? null, oral: oral.map((q) => q.id) }));
  return { escrita: escrita ?? null, oral };
}

export async function salvarRespostaTreino(r: { questao_id: number; data: string; texto: string | null; audio: string | null; nota: number | null; criterios: Record<string, number>; segundos: number }) {
  await (await db()).execute(
    "INSERT INTO treino_respostas (questao_id, data, texto, audio, nota, criterios, segundos) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [r.questao_id, r.data, r.texto, r.audio, r.nota, JSON.stringify(r.criterios), r.segundos]);
}

export async function historicoTreino(limite = 30): Promise<RespostaTreino[]> {
  return (await db()).select(
    `SELECT r.*, q.modo, q.enunciado, m.nome AS materia FROM treino_respostas r JOIN treino_questoes q ON q.id = r.questao_id
     JOIN itens i ON i.id = q.item_id JOIN materias m ON m.id = i.materia_id ORDER BY r.id DESC LIMIT $1`, [limite]);
}

export async function salvarAudio(bytes: Uint8Array): Promise<string> {
  return invoke<string>("salvar_audio", bytes);
}

// ---------- Marca-texto nos PDFs ----------

export interface Marcacao { id: number; arquivo: string; pagina: number; x: number; y: number; w: number; h: number; cor: string }

export async function listarMarcacoes(arquivo: string): Promise<Marcacao[]> {
  return (await db()).select("SELECT * FROM marcacoes WHERE arquivo = $1 ORDER BY pagina, y, x", [arquivo]);
}

export async function salvarMarcacao(m: Omit<Marcacao, "id">): Promise<number> {
  const r = await (await db()).execute("INSERT INTO marcacoes (arquivo, pagina, x, y, w, h, cor) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [m.arquivo, m.pagina, m.x, m.y, m.w, m.h, m.cor]);
  return Number(r.lastInsertId);
}

export async function mudarCorDaMarcacao(id: number, cor: string) {
  await (await db()).execute("UPDATE marcacoes SET cor = $1 WHERE id = $2", [cor, id]);
}

export async function excluirMarcacao(id: number) {
  await (await db()).execute("DELETE FROM marcacoes WHERE id = $1", [id]);
}

// ---------- Nomes padronizados dos arquivos da biblioteca ----------

const ROTULO_TIPO: Record<string, string> = {
  apostila: "Apostila", slide: "Slide", resumo: "Resumo", conto: "Conto", musica: "Musica",
  imagem: "Ilustracao", mapa_mental: "Mapa mental", outro: "Arquivo",
};
const semAcento = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");
const slug = (t: string) => semAcento(t).replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "");

/**
 * Renomeia os arquivos guardados para "Matéria - Curso - Aula NN - Título - Tipo.ext"
 * (no disco, sem acentos; na tela, com acentos). Só mexe no que ainda não está no padrão.
 */
export async function padronizarNomesDosArquivos(): Promise<number> {
  const d = await db();
  const lista = await d.select<{ id: number; tipo: string; arquivo: string; nome_original: string; materia: string; curso: string | null; aula: number | null; titulo: string }[]>(
    `SELECT a.id, a.tipo, a.arquivo, a.nome_original, m.nome AS materia, i.curso, i.aula, i.titulo
     FROM arquivos a JOIN itens i ON i.id = a.item_id JOIN materias m ON m.id = i.materia_id ORDER BY a.item_id, a.tipo, a.id`);
  const usados = new Set(lista.map((a) => a.arquivo));
  const contagem = new Map<string, number>();
  let renomeados = 0;
  for (const a of lista) {
    const ext = a.arquivo.slice(a.arquivo.lastIndexOf(".")).toLowerCase();
    const titulo = a.titulo.replace(/^Aula \d+\s*·\s*/, "");
    const rotulo = ROTULO_TIPO[a.tipo] ?? "Arquivo";
    const chave = `${a.materia}|${a.curso}|${a.aula}|${a.tipo}`;
    const n = (contagem.get(chave) ?? 0) + 1;
    contagem.set(chave, n);
    const partes = [a.materia.replace(/^Direito /, ""), a.curso ?? "", a.aula != null ? `Aula ${String(a.aula).padStart(2, "0")}` : "", titulo, rotulo + (n > 1 ? ` ${n}` : "")].filter(Boolean);
    const exibicao = partes.join(" - ") + ext;
    let fisico = slug(partes.join(" - ")).slice(0, 150) + ext;
    if (a.arquivo === fisico && a.nome_original === exibicao) continue;
    if (a.arquivo !== fisico) {
      if (usados.has(fisico)) fisico = fisico.replace(ext, `_${a.id}${ext}`);
      if (a.arquivo !== fisico) {
        try { await invoke("renomear_pdf", { antigo: a.arquivo, novo: fisico }); } catch { continue; }
        usados.delete(a.arquivo); usados.add(fisico);
        await d.execute("UPDATE marcacoes SET arquivo = $1 WHERE arquivo = $2", [fisico, a.arquivo]);
      }
    }
    await d.execute("UPDATE arquivos SET arquivo = $1, nome_original = $2 WHERE id = $3", [fisico, exibicao, a.id]);
    renomeados++;
  }
  return renomeados;
}

// ---------- Anotações dentro dos PDFs e materiais de apoio para ancorar nas páginas ----------

export interface NotaPdf { id: number; arquivo: string; pagina: number; x: number; y: number; texto: string; alterado_em: string }

export async function listarNotasPdf(arquivo: string): Promise<NotaPdf[]> {
  return (await db()).select("SELECT * FROM notas_pdf WHERE arquivo = $1 ORDER BY pagina, y", [arquivo]);
}

export async function salvarNotaPdf(n: { id?: number; arquivo: string; pagina: number; x: number; y: number; texto: string }): Promise<number> {
  const d = await db();
  if (n.id) {
    await d.execute("UPDATE notas_pdf SET texto = $1, pagina = $2, x = $3, y = $4, alterado_em = datetime('now', 'localtime') WHERE id = $5", [n.texto, n.pagina, n.x, n.y, n.id]);
    return n.id;
  }
  const r = await d.execute("INSERT INTO notas_pdf (arquivo, pagina, x, y, texto) VALUES ($1, $2, $3, $4, $5)", [n.arquivo, n.pagina, n.x, n.y, n.texto]);
  return Number(r.lastInsertId);
}

export async function excluirNotaPdf(id: number) {
  await (await db()).execute("DELETE FROM notas_pdf WHERE id = $1", [id]);
}

/** O que pode aparecer ao lado do texto da apostila: curiosidades da aula, mnemônicos e termos do glossário. */
export interface Extra {
  tipo: "curiosidade" | "mnemonico" | "termo" | "jurisprudencia";
  titulo: string; texto: string; chave: string;
  /** Só na jurisprudência: a decisão, para achar a citação exata e avisar se está superada */
  decisao?: Decisao;
}

export async function extrasDoItem(itemId: number): Promise<Extra[]> {
  const d = await db();
  const [aula] = await d.select<{ materia_id: number }[]>("SELECT materia_id FROM itens WHERE id = $1", [itemId]);
  const cur = aula ? await curiosidadesDoItem(itemId, aula.materia_id, 6) : [];
  const mn = await mnemonicosDoItem(itemId, true);
  const gl = await glossarioDoItem(itemId, 30);
  const materia = aula ? (await d.select<{ nome: string }[]>("SELECT nome FROM materias WHERE id = $1", [aula.materia_id]))[0]?.nome : null;
  const js = materia ? await jurisDaMateria(materia) : [];
  const meus = await comentariosDasJuris(js.map((j) => j.id)).catch(() => new Map<number, string[]>());
  return [
    ...js.map((j) => ({ tipo: "jurisprudencia" as const, titulo: `${nomeCurto(j)} · ${j.assunto}`, texto: j.enunciado + (j.nota ? `\n\n${j.nota}` : "") + (j.mnemonico ? `\n\nMnemônico: ${j.mnemonico}` : "") + (meus.get(j.id) ?? []).map((c) => `\n\nMeu comentário: ${c}`).join(""), chave: `${j.assunto} ${j.enunciado}`, decisao: j })),
    ...cur.map((c) => ({ tipo: "curiosidade" as const, titulo: c.titulo, texto: c.texto, chave: c.titulo })),
    ...mn.map((m) => ({ tipo: "mnemonico" as const, titulo: `${m.sigla} · ${m.tema}`, texto: m.significado + (m.dispositivo ? ` (${m.dispositivo})` : ""), chave: `${m.tema} ${m.significado}` })),
    ...gl.map((g) => ({ tipo: "termo" as const, titulo: g.termo, texto: `${g.sentido}${g.origem ? ` · Origem: ${g.origem}` : ""}`, chave: g.termo })),
  ];
}

/** Remarca revisões para daqui a N dias (botão "Diluir atraso"). Não mexe no intervalo nem no fator do SM-2. */
export async function remarcarRevisoes(lista: { id: number; emDias: number }[]) {
  const d = await db();
  for (const r of lista)
    await d.execute("UPDATE sm2_estado SET proxima_revisao = date('now', 'localtime', '+' || $1 || ' days') WHERE item_id = $2", [r.emDias, r.id]);
}

// ---------- Vade Mecum: marca-texto e anotações por artigo ----------

export interface VmMarca { id: number; lei: string; ancora: string; trecho: string; cor: string }
export interface VmNota { id: number; lei: string; ancora: string; texto: string; alterado_em: string }

export async function vmListar(lei: string): Promise<{ marcas: VmMarca[]; notas: VmNota[] }> {
  const d = await db();
  return {
    marcas: await d.select("SELECT * FROM vm_marcas WHERE lei = $1 ORDER BY id", [lei]),
    notas: await d.select("SELECT * FROM vm_notas WHERE lei = $1 ORDER BY id", [lei]),
  };
}
export async function vmMarcar(m: Omit<VmMarca, "id">): Promise<number> {
  const r = await (await db()).execute("INSERT INTO vm_marcas (lei, ancora, trecho, cor) VALUES ($1, $2, $3, $4)", [m.lei, m.ancora, m.trecho, m.cor]);
  return Number(r.lastInsertId);
}
export async function vmDesmarcar(id: number) { await (await db()).execute("DELETE FROM vm_marcas WHERE id = $1", [id]); }
export async function vmSalvarNota(n: { id?: number; lei: string; ancora: string; texto: string }): Promise<number> {
  const d = await db();
  if (n.id) { await d.execute("UPDATE vm_notas SET texto = $1, alterado_em = datetime('now', 'localtime') WHERE id = $2", [n.texto, n.id]); return n.id; }
  const r = await d.execute("INSERT INTO vm_notas (lei, ancora, texto) VALUES ($1, $2, $3)", [n.lei, n.ancora, n.texto]);
  return Number(r.lastInsertId);
}
export async function vmExcluirNota(id: number) { await (await db()).execute("DELETE FROM vm_notas WHERE id = $1", [id]); }

// ---------- Métodos de revisão: flashcards e folha em branco ----------

export interface Cartao { id: number; item_id: number; frente: string; verso: string; acertos: number; erros: number; ultima: string | null }
export interface Folha { id: number; item_id: number; lembrado: string; faltou: string; criado_em: string }

/** Cartões da aula: primeiro os que você mais erra e os nunca treinados. */
export async function cartoesDoItem(itemId: number): Promise<Cartao[]> {
  return (await db()).select(
    "SELECT * FROM cartoes WHERE item_id = $1 ORDER BY (erros - acertos) DESC, ultima IS NOT NULL, ultima, id", [itemId]);
}
export async function salvarCartao(c: { id?: number; item_id: number; frente: string; verso: string }): Promise<number> {
  const d = await db();
  if (c.id) { await d.execute("UPDATE cartoes SET frente = $1, verso = $2 WHERE id = $3", [c.frente, c.verso, c.id]); return c.id; }
  const r = await d.execute("INSERT INTO cartoes (item_id, frente, verso) VALUES ($1, $2, $3)", [c.item_id, c.frente, c.verso]);
  return Number(r.lastInsertId);
}
export async function excluirCartao(id: number) { await (await db()).execute("DELETE FROM cartoes WHERE id = $1", [id]); }
export async function responderCartao(id: number, acertou: boolean) {
  await (await db()).execute(
    `UPDATE cartoes SET ${acertou ? "acertos = acertos + 1" : "erros = erros + 1"}, ultima = datetime('now','localtime') WHERE id = $1`, [id]);
}

export async function folhasDoItem(itemId: number): Promise<Folha[]> {
  return (await db()).select("SELECT * FROM folhas WHERE item_id = $1 ORDER BY id DESC", [itemId]);
}
export async function salvarFolha(f: { id?: number; item_id: number; lembrado: string; faltou: string }): Promise<number> {
  const d = await db();
  if (f.id) { await d.execute("UPDATE folhas SET lembrado = $1, faltou = $2 WHERE id = $3", [f.lembrado, f.faltou, f.id]); return f.id; }
  const r = await d.execute("INSERT INTO folhas (item_id, lembrado, faltou) VALUES ($1, $2, $3)", [f.item_id, f.lembrado, f.faltou]);
  return Number(r.lastInsertId);
}

/** Mapa mental ou quadro comparativo da aula, guardados como JSON. */
export async function lerDocMetodo<T>(tabela: "mapas" | "quadros", itemId: number): Promise<T | null> {
  const r = await (await db()).select<{ dados: string }[]>(`SELECT dados FROM ${tabela} WHERE item_id = $1`, [itemId]);
  return r[0] ? (JSON.parse(r[0].dados) as T) : null;
}
export async function salvarDocMetodo(tabela: "mapas" | "quadros", itemId: number, dados: unknown) {
  await (await db()).execute(
    `INSERT INTO ${tabela} (item_id, dados) VALUES ($1, $2)
     ON CONFLICT (item_id) DO UPDATE SET dados = excluded.dados, alterado_em = datetime('now','localtime')`,
    [itemId, JSON.stringify(dados)]);
}

// ---------- Fase 3: repetição em áudio e Feynman ----------

export interface Frase { id: number; item_id: number; texto: string; audio: string | null; segundos: number | null; acertos: number; erros: number }
export interface SessaoFeynman { id: number; item_id: number; pergunta: string; audio: string | null; segundos: number | null; topicos: { texto: string; ok: boolean }[]; criado_em: string }

export async function frasesDoItem(itemId: number): Promise<Frase[]> {
  return (await db()).select("SELECT * FROM frases WHERE item_id = $1 ORDER BY id", [itemId]);
}
export async function salvarFrase(f: { id?: number; item_id: number; texto: string }): Promise<number> {
  const d = await db();
  // texto novo invalida a gravação antiga
  if (f.id) { await d.execute("UPDATE frases SET texto = $1, audio = NULL, segundos = NULL WHERE id = $2", [f.texto, f.id]); return f.id; }
  return Number((await d.execute("INSERT INTO frases (item_id, texto) VALUES ($1, $2)", [f.item_id, f.texto])).lastInsertId);
}
export async function gravarFrase(id: number, audio: string, segundos: number) {
  await (await db()).execute("UPDATE frases SET audio = $1, segundos = $2 WHERE id = $3", [audio, segundos, id]);
}
export async function excluirFrase(id: number) { await (await db()).execute("DELETE FROM frases WHERE id = $1", [id]); }
export async function responderFrase(id: number, acertou: boolean) {
  await (await db()).execute(`UPDATE frases SET ${acertou ? "acertos = acertos + 1" : "erros = erros + 1"} WHERE id = $1`, [id]);
}

export async function sessoesFeynman(itemId: number): Promise<SessaoFeynman[]> {
  const r = await (await db()).select<(Omit<SessaoFeynman, "topicos"> & { topicos: string })[]>("SELECT * FROM feynman WHERE item_id = $1 ORDER BY id DESC", [itemId]);
  return r.map((x) => ({ ...x, topicos: JSON.parse(x.topicos) }));
}
export async function salvarFeynman(f: { id?: number; item_id: number; pergunta: string; audio: string | null; segundos: number | null; topicos: { texto: string; ok: boolean }[] }): Promise<number> {
  const d = await db();
  if (f.id) {
    await d.execute("UPDATE feynman SET pergunta = $1, audio = $2, segundos = $3, topicos = $4 WHERE id = $5", [f.pergunta, f.audio, f.segundos, JSON.stringify(f.topicos), f.id]);
    return f.id;
  }
  return Number((await d.execute("INSERT INTO feynman (item_id, pergunta, audio, segundos, topicos) VALUES ($1, $2, $3, $4, $5)",
    [f.item_id, f.pergunta, f.audio, f.segundos, JSON.stringify(f.topicos)])).lastInsertId);
}

// ---------- Fase 4: mnemônicos próprios ----------

export interface MeuMnemonico { id: number; item_id: number; tema: string; itens: string[]; tecnica: "sigla" | "frase" | "imagem"; criacao: string; dispositivo: string | null; acertos: number; erros: number }

export async function meusMnemonicos(itemId: number): Promise<MeuMnemonico[]> {
  const r = await (await db()).select<(Omit<MeuMnemonico, "itens"> & { itens: string })[]>(
    "SELECT * FROM meus_mnemonicos WHERE item_id = $1 ORDER BY (erros - acertos) DESC, id", [itemId]);
  return r.map((x) => ({ ...x, itens: JSON.parse(x.itens) }));
}
export async function salvarMeuMnemonico(m: Omit<MeuMnemonico, "id" | "acertos" | "erros"> & { id?: number }): Promise<number> {
  const d = await db();
  const v = [m.tema, JSON.stringify(m.itens), m.tecnica, m.criacao, m.dispositivo];
  if (m.id) {
    await d.execute("UPDATE meus_mnemonicos SET tema = $1, itens = $2, tecnica = $3, criacao = $4, dispositivo = $5 WHERE id = $6", [...v, m.id]);
    return m.id;
  }
  return Number((await d.execute("INSERT INTO meus_mnemonicos (tema, itens, tecnica, criacao, dispositivo, item_id) VALUES ($1, $2, $3, $4, $5, $6)", [...v, m.item_id])).lastInsertId);
}
export async function excluirMeuMnemonico(id: number) { await (await db()).execute("DELETE FROM meus_mnemonicos WHERE id = $1", [id]); }
export async function responderMeuMnemonico(id: number, acertou: boolean) {
  await (await db()).execute(`UPDATE meus_mnemonicos SET ${acertou ? "acertos = acertos + 1" : "erros = erros + 1"} WHERE id = $1`, [id]);
}

// ---------- Citações entre apostilas ----------

/** PDF da biblioteca com o nome da aula, para escolher qual apostila abrir ou citar. */
export interface PdfDaBiblioteca extends Arquivo { materia: string; curso: string | null; aula: number | null; titulo: string }

export async function listarPdfsDaBiblioteca(): Promise<PdfDaBiblioteca[]> {
  return (await db()).select(
    `SELECT a.*, m.nome AS materia, i.curso, i.aula, i.titulo FROM arquivos a
     JOIN itens i ON i.id = a.item_id JOIN materias m ON m.id = i.materia_id
     WHERE lower(a.arquivo) LIKE '%.pdf' AND a.id IN (SELECT MIN(id) FROM arquivos GROUP BY item_id, nome_original)
     ORDER BY m.nome, i.curso, i.aula, a.tipo, a.id`);
}

/** Anotações de outras apostilas que citam esta (o vínculo de volta). */
export async function citacoesDe(arquivoId: number): Promise<(NotaPdf & { arquivo_id: number })[]> {
  return (await db()).select(
    `SELECT n.*, a.id AS arquivo_id FROM notas_pdf n JOIN arquivos a ON a.arquivo = n.arquivo
     WHERE n.texto LIKE $1 AND a.id <> $2 ORDER BY a.id, n.pagina`, [`%[[apostila:${arquivoId}#%`, arquivoId]);
}

/** A apostila (PDF) de uma aula: a galeria troca a apostila ao lado quando você entra na sala dessa aula. */
export async function apostilaDaAula(itemId: number): Promise<number | null> {
  const [a] = await (await db()).select<{ id: number }[]>(
    "SELECT id FROM arquivos WHERE item_id = $1 AND tipo = 'apostila' ORDER BY id LIMIT 1", [itemId]);
  return a?.id ?? null;
}

export async function pdfPorId(id: number): Promise<PdfDaBiblioteca | null> {
  const [a] = await (await db()).select<PdfDaBiblioteca[]>(
    `SELECT a.*, m.nome AS materia, i.curso, i.aula, i.titulo FROM arquivos a
     JOIN itens i ON i.id = a.item_id JOIN materias m ON m.id = i.materia_id WHERE a.id = $1`, [id]);
  return a ?? null;
}

/** Cumprimento da programação entre duas datas: itens concluídos ÷ itens programados (anotados dia a dia). */
export async function cumprimento(de: string, ate: string): Promise<number | null> {
  const d = await db();
  const metas = await d.select<{ chave: string; valor: string }[]>(
    "SELECT chave, valor FROM preferencias WHERE chave >= $1 AND chave < $2 AND chave LIKE 'agenda.meta.%'", [`agenda.meta.${de}`, `agenda.meta.${ate}`]);
  const programado = metas.reduce((s, m) => s + Number(m.valor || 0), 0);
  if (!programado) return null;
  const [r] = await d.select<{ n: number }[]>(
    `SELECT (SELECT COUNT(*) FROM revisoes_log WHERE date(revisado_em) >= $1 AND date(revisado_em) < $2)
          + (SELECT COUNT(*) FROM itens WHERE data_zero >= $1 AND data_zero < $2) AS n`, [de, ate]);
  return Math.min(1, (r?.n ?? 0) / programado);
}

// ---------- Jurisprudência do STF e do STJ ----------

interface PacoteJuris {
  tipo: "prumo-juris";
  decisoes: (Omit<Decisao, "id"> & { superada_por?: string[]; relacionadas?: string[]; semelhantes?: string[]; questoes?: { questao: string; tipo: TipoQuestaoJuris; alternativa: string | null }[] })[];
}

/** Importa (ou atualiza) o catálogo de súmulas, temas e teses; os vínculos entram depois de todas as decisões. */
export async function importarJuris(caminho: string): Promise<{ total: number; superadas: number }> {
  const p = lerPacoteJson(await invoke<string>("ler_pacote", { caminho })) as PacoteJuris;
  if (p.tipo !== "prumo-juris") throw new Error("Este arquivo não é um pacote de jurisprudência do Prumo.");
  const d = await db();
  for (const j of p.decisoes) {
    await d.execute(
      `INSERT INTO juris (chave, tribunal, tipo, numero, processo, materia, assunto, enunciado, situacao, nota, efeito, julgado_em, url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       ON CONFLICT (chave) DO UPDATE SET tribunal = excluded.tribunal, tipo = excluded.tipo, numero = excluded.numero,
         processo = excluded.processo, materia = excluded.materia, assunto = excluded.assunto, enunciado = excluded.enunciado,
         situacao = excluded.situacao, nota = excluded.nota, efeito = excluded.efeito, julgado_em = excluded.julgado_em, url = excluded.url`,
      [j.chave, j.tribunal, j.tipo, j.numero, j.processo ?? null, j.materia, j.assunto, j.enunciado, j.situacao ?? "vigente",
       j.nota ?? null, j.efeito ?? null, j.julgado_em ?? null, j.url ?? null]);
  }
  for (const j of p.decisoes) {
    for (const [lista, tipo] of [[j.superada_por, "superada_por"], [j.relacionadas, "relacionada"], [j.semelhantes, "semelhante"]] as const)
      for (const outra of lista ?? [])
        await d.execute(
          `INSERT OR IGNORE INTO juris_vinculos (de, para, tipo)
           SELECT a.id, b.id, $3 FROM juris a, juris b WHERE a.chave = $1 AND b.chave = $2`, [j.chave, outra, tipo]);
  }
  // onde cada decisão aparece nas questões (o pacote traz a ligação pronta)
  for (const j of p.decisoes) {
    if (!j.questoes) continue;
    const [{ id }] = await d.select<{ id: number }[]>("SELECT id FROM juris WHERE chave = $1", [j.chave]);
    await d.execute("DELETE FROM juris_questoes WHERE juris_id = $1", [id]);
    for (const q of j.questoes)
      await d.execute("INSERT OR IGNORE INTO juris_questoes (juris_id, questao_chave, tipo, alternativa) VALUES ($1, $2, $3, $4)", [id, q.questao, q.tipo, q.alternativa ?? null]);
  }
  return { total: p.decisoes.length, superadas: p.decisoes.filter((j) => j.situacao === "superada" || j.situacao === "cancelada").length };
}

export async function listarJuris(): Promise<Decisao[]> {
  return (await db()).select("SELECT * FROM juris ORDER BY tribunal, materia, assunto, id");
}

export async function jurisDaMateria(materia: string): Promise<Decisao[]> {
  return (await db()).select("SELECT * FROM juris WHERE materia = $1", [materia]);
}

export interface VinculoJuris { de: number; para: number; tipo: "superada_por" | "relacionada" | "semelhante" }
export async function vinculosJuris(): Promise<VinculoJuris[]> {
  return (await db()).select("SELECT * FROM juris_vinculos");
}

/** A decisão foi achada nesta apostila: guarda a página, para o mapa levar até ela. */
export async function registrarJurisNaApostila(arquivoId: number, achadas: { jurisId: number; pagina: number }[]) {
  const d = await db();
  for (const a of achadas)
    await d.execute("INSERT OR REPLACE INTO juris_apostilas (juris_id, arquivo_id, pagina) VALUES ($1, $2, $3)", [a.jurisId, arquivoId, a.pagina]);
}

export interface ApostilaDaJuris { arquivo_id: number; pagina: number; titulo: string }
export async function apostilasDaJuris(jurisId: number): Promise<ApostilaDaJuris[]> {
  return (await db()).select(
    `SELECT ja.arquivo_id, ja.pagina, m.nome || ' · ' || COALESCE(i.curso || ' · ', '') || COALESCE('Aula ' || i.aula || ' · ', '') || i.titulo AS titulo
     FROM juris_apostilas ja JOIN arquivos a ON a.id = ja.arquivo_id JOIN itens i ON i.id = a.item_id JOIN materias m ON m.id = i.materia_id
     WHERE ja.juris_id = $1 ORDER BY titulo`, [jurisId]);
}

/** Questões oficiais cujo comentário cita a decisão, para treinar o entendimento. */
export async function questoesDaJuris(termos: string[]): Promise<{ id: number; prova: string; numero: number }[]> {
  if (!termos.length) return [];
  const cond = termos.map((_, i) => `comentario LIKE $${i + 1}`).join(" OR ");
  return (await db()).select(`SELECT id, prova, numero FROM questoes WHERE ${cond} ORDER BY prova, numero LIMIT 30`, termos.map((t) => `%${t}%`));
}

/** Inclui ou edita uma decisão pelo próprio Prumo (a chave é montada do tribunal, tipo e número). */
export async function salvarJuris(j: Omit<Decisao, "id" | "chave"> & { id?: number }): Promise<number> {
  const d = await db();
  const chave = `${j.tribunal}-${j.tipo}-${j.numero}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const valores = [j.tribunal, j.tipo, j.numero.trim(), j.processo || null, j.materia, j.assunto.trim() || "Geral", j.enunciado.trim(),
    j.situacao, j.nota || null, j.efeito || null, j.julgado_em || null, j.url || null];
  if (j.id) {
    await d.execute(
      `UPDATE juris SET tribunal = $1, tipo = $2, numero = $3, processo = $4, materia = $5, assunto = $6, enunciado = $7,
         situacao = $8, nota = $9, efeito = $10, julgado_em = $11, url = $12 WHERE id = $13`, [...valores, j.id]);
    return j.id;
  }
  const r = await d.execute(
    `INSERT INTO juris (tribunal, tipo, numero, processo, materia, assunto, enunciado, situacao, nota, efeito, julgado_em, url, chave)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`, [...valores, chave]);
  return Number(r.lastInsertId);
}

export async function excluirJuris(id: number) {
  await (await db()).execute("DELETE FROM juris WHERE id = $1", [id]);
}

export async function vincularJuris(de: number, para: number, tipo: VinculoJuris["tipo"]) {
  await (await db()).execute("INSERT OR IGNORE INTO juris_vinculos (de, para, tipo) VALUES ($1, $2, $3)", [de, para, tipo]);
}

export async function desvincularJuris(de: number, para: number, tipo: VinculoJuris["tipo"]) {
  await (await db()).execute("DELETE FROM juris_vinculos WHERE de = $1 AND para = $2 AND tipo = $3", [de, para, tipo]);
}

export async function salvarMnemonicoJuris(id: number, mnemonico: string) {
  await (await db()).execute("UPDATE juris SET mnemonico = $1 WHERE id = $2", [mnemonico.trim() || null, id]);
}

/** Decisões a treinar hoje (vencidas ou nunca treinadas), dentro do filtro escolhido. */
export async function jurisParaTreinar(filtro: { materia?: string; tribunal?: string }, limite = 20): Promise<(Decisao & { mnemonico: string | null; caixa: number })[]> {
  const cond: string[] = ["j.numero GLOB '*[0-9]*'"], args: unknown[] = [];
  if (filtro.materia) { args.push(filtro.materia); cond.push(`j.materia = $${args.length}`); }
  if (filtro.tribunal) { args.push(filtro.tribunal); cond.push(`j.tribunal = $${args.length}`); }
  args.push(limite);
  return (await db()).select(
    `SELECT j.*, COALESCE(t.caixa, 0) AS caixa FROM juris j LEFT JOIN juris_treino t ON t.juris_id = j.id
     WHERE ${cond.join(" AND ")} AND (t.proxima IS NULL OR t.proxima <= date('now', 'localtime'))
     ORDER BY t.proxima IS NOT NULL DESC, t.proxima, RANDOM() LIMIT $${args.length}`, args);
}

export async function responderTreinoJuris(id: number, acertou: boolean, caixaAtual: number, intervalos: number[]) {
  const caixa = acertou ? Math.min(intervalos.length - 1, caixaAtual + 1) : 0;
  await (await db()).execute(
    `INSERT INTO juris_treino (juris_id, caixa, proxima, acertos, erros) VALUES ($1, $2, date('now', 'localtime', '+' || $3 || ' days'), $4, $5)
     ON CONFLICT (juris_id) DO UPDATE SET caixa = excluded.caixa, proxima = excluded.proxima,
       acertos = juris_treino.acertos + excluded.acertos, erros = juris_treino.erros + excluded.erros`,
    [id, caixa, intervalos[caixa], acertou ? 1 : 0, acertou ? 0 : 1]);
}

export interface ComentarioJuris { id: number; juris_id: number; texto: string; criado_em: string; alterado_em: string }

export async function comentariosJuris(jurisId: number): Promise<ComentarioJuris[]> {
  return (await db()).select("SELECT * FROM juris_comentarios WHERE juris_id = $1 ORDER BY id", [jurisId]);
}

/** Comentários de várias decisões de uma vez (para mostrar junto da decisão na apostila). */
export async function comentariosDasJuris(ids: number[]): Promise<Map<number, string[]>> {
  const m = new Map<number, string[]>();
  if (!ids.length) return m;
  const l = await (await db()).select<ComentarioJuris[]>(`SELECT * FROM juris_comentarios WHERE juris_id IN (${ids.map(Number).join(",")}) ORDER BY id`);
  for (const c of l) m.set(c.juris_id, [...(m.get(c.juris_id) ?? []), c.texto]);
  return m;
}

export async function salvarComentarioJuris(c: { id?: number; juris_id: number; texto: string }) {
  const d = await db();
  if (c.id) await d.execute("UPDATE juris_comentarios SET texto = $1, alterado_em = datetime('now', 'localtime') WHERE id = $2", [c.texto, c.id]);
  else await d.execute("INSERT INTO juris_comentarios (juris_id, texto) VALUES ($1, $2)", [c.juris_id, c.texto]);
}

export async function excluirComentarioJuris(id: number) {
  await (await db()).execute("DELETE FROM juris_comentarios WHERE id = $1", [id]);
}

// ---------- Prática de sentença (casos de provas anteriores) ----------

export interface CasoSentenca { id: string; tribunal: string; ano: number | null; banca: string; tipo: "civel" | "penal"; enunciado: string; espelho: string | null; url: string | null; feitas: number }

export async function importarSentencas(caminho: string): Promise<number> {
  const p = lerPacoteJson(await invoke<string>("ler_pacote", { caminho })) as { tipo: string; casos: Omit<CasoSentenca, "feitas">[] };
  if (p.tipo !== "prumo-sentencas") throw new Error("Este arquivo não é um pacote de sentenças do Prumo.");
  const d = await db();
  for (const c of p.casos)
    await d.execute(
      `INSERT INTO sentencas (id, tribunal, ano, banca, tipo, enunciado, espelho, url) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO UPDATE SET tribunal = excluded.tribunal, ano = excluded.ano, banca = excluded.banca, tipo = excluded.tipo,
         enunciado = excluded.enunciado, espelho = excluded.espelho, url = excluded.url`,
      [c.id, c.tribunal, c.ano ?? null, c.banca, c.tipo, c.enunciado, c.espelho ?? null, c.url ?? null]);
  return p.casos.length;
}

export async function listarSentencas(): Promise<CasoSentenca[]> {
  return (await db()).select(
    `SELECT s.*, (SELECT COUNT(*) FROM sentenca_respostas r WHERE r.sentenca_id = s.id) AS feitas FROM sentencas s
     ORDER BY s.tipo, s.ano DESC, s.tribunal`);
}

export interface RespostaSentenca { id: number; sentenca_id: string; texto: string; minutos: number; itens_ok: number; itens_total: number; nota: number | null; feito_em: string }

export async function salvarRespostaSentenca(r: Omit<RespostaSentenca, "id" | "feito_em">) {
  await (await db()).execute(
    "INSERT INTO sentenca_respostas (sentenca_id, texto, minutos, itens_ok, itens_total, nota) VALUES ($1, $2, $3, $4, $5, $6)",
    [r.sentenca_id, r.texto, r.minutos, r.itens_ok, r.itens_total, r.nota]);
}

export async function respostasSentenca(id: string): Promise<RespostaSentenca[]> {
  return (await db()).select("SELECT * FROM sentenca_respostas WHERE sentenca_id = $1 ORDER BY id DESC", [id]);
}

export type TipoQuestaoJuris = "cita" | "mesmo_ponto" | "distorcida";

/** Questões em que a decisão aparece, com o modo (citada, cobrada certa ou distorcida) e a alternativa. */
export async function questoesLigadasJuris(jurisId: number): Promise<(Questao & { ligacao: TipoQuestaoJuris; alternativa_ligada: string | null })[]> {
  const l = await (await db()).select<(QuestaoBruta & { ligacao: TipoQuestaoJuris; alternativa_ligada: string | null })[]>(
    `SELECT * FROM (${SELECT_QUESTAO.replace("FROM questoes q", ", jq.tipo AS ligacao, jq.alternativa AS alternativa_ligada FROM questoes q JOIN juris_questoes jq ON jq.questao_chave = q.chave")} WHERE jq.juris_id = $1)
     ORDER BY CASE ligacao WHEN 'cita' THEN 0 WHEN 'distorcida' THEN 1 ELSE 2 END, ano DESC`, [jurisId]);
  return l.map((q) => ({ ...q, alternativas: JSON.parse(q.alternativas) }));
}

/** Quantas questões cada decisão tem (para o mapa mostrar quem cai em prova). */
export async function contagemQuestoesJuris(): Promise<Map<number, number>> {
  const l = await (await db()).select<{ juris_id: number; n: number }[]>("SELECT juris_id, COUNT(*) AS n FROM juris_questoes GROUP BY juris_id");
  return new Map(l.map((x) => [x.juris_id, x.n]));
}

export async function todasApostilasDaJuris(): Promise<{ juris_id: number; arquivo_id: number; pagina: number }[]> {
  return (await db()).select("SELECT * FROM juris_apostilas");
}

/** Anotações presas a uma aula (inclui as de doutrina vindas das fotos dos livros). */
export async function anotacoesDoItem(itemId: number): Promise<{ id: number; tipo: string; texto: string }[]> {
  return (await db()).select("SELECT id, tipo, texto FROM anotacoes WHERE item_id = $1 ORDER BY id", [itemId]);
}

export interface ProximaAula { id: number; materia: string; materia_id: number; curso: string; aula: number; titulo: string }

/**
 * Próxima aula nova do curso do dia (pref aula.semana): Intensivo II pela ordem das aulas;
 * Complementares pela ordem de importância nos editais (a mesma da agenda), aula por aula.
 */
export async function proximaAulaNova(curso: string, exceto = 0): Promise<ProximaAula | null> {
  const filtro = curso === "Intensivo II" ? "i.curso = 'Intensivo II'" : "i.curso NOT IN ('Intensivo I', 'Intensivo II')";
  const linhas = (await (await db()).select<ProximaAula[]>(
    `SELECT i.id, m.nome AS materia, i.materia_id, i.curso, i.aula, i.titulo FROM itens i JOIN materias m ON m.id = i.materia_id LEFT JOIN sm2_estado s ON s.item_id = i.id
      WHERE ${filtro} AND i.aula IS NOT NULL AND i.data_zero IS NULL AND COALESCE(s.status, '') <> 'revisao'
      ORDER BY i.aula, m.nome`)).filter((l) => l.id !== exceto);
  if (curso === "Intensivo II") return linhas[0] ?? null;
  const comp = linhas.filter((l) => prioridadeComplementar(l) < 99)
    .sort((a, b) => prioridadeComplementar(a) - prioridadeComplementar(b) || (a.curso ?? "").localeCompare(b.curso ?? "") || a.aula - b.aula);
  return comp[0] ?? linhas[0] ?? null;
}

/**
 * Aula de hoje: se uma aula do mesmo curso do dia foi lida e ainda faltam as questões, ela continua.
 * Complementar parada espera o fim de semana; Intensivo II parado espera o próximo dia útil.
 * Só depois vem a próxima aula nova do curso do dia.
 */
export async function aulaDoDia(curso: string | null | undefined): Promise<ProximaAula | null> {
  const comecada = await (await db()).select<ProximaAula[]>(
    `SELECT i.id, m.nome AS materia, i.materia_id, i.curso, i.aula, i.titulo FROM preferencias p
      JOIN itens i ON i.id = CAST(substr(p.chave, 19) AS INTEGER) JOIN materias m ON m.id = i.materia_id
      WHERE p.chave LIKE 'aula.leitura.item.%' AND CAST(p.valor AS INTEGER) = 1 AND i.data_zero IS NULL
        AND ($1 IS NULL OR ($1 = 'Intensivo II') = (i.curso = 'Intensivo II'))
      ORDER BY i.id LIMIT 1`, [curso ?? null]);
  if (comecada[0]) return comecada[0];
  return curso ? proximaAulaNova(curso) : null;
}

/** Todas as aulas (Intensivo II e complementares), para abrir qualquer uma fora da ordem do dia. */
export async function listarAulas(): Promise<(ProximaAula & { vista: number; questoes: number })[]> {
  return (await db()).select(
    `SELECT i.id, m.nome AS materia, i.materia_id, i.curso, i.aula, i.titulo,
       (i.data_zero IS NOT NULL OR COALESCE(s.status, '') = 'revisao') AS vista,
       (SELECT COUNT(*) FROM questao_itens qi WHERE qi.item_id = i.id) AS questoes
     FROM itens i JOIN materias m ON m.id = i.materia_id LEFT JOIN sm2_estado s ON s.item_id = i.id
     WHERE i.aula IS NOT NULL AND i.curso IS NOT NULL AND i.curso <> 'Intensivo I'
     ORDER BY i.curso = 'Intensivo II' DESC, m.nome, i.curso, i.aula`);
}

/** Lê um pacote JSON; pacotes antigos ("verlex-…") valem como "prumo-…". */
function lerPacoteJson(texto: string) {
  const p = JSON.parse(texto);
  if (p && typeof p.tipo === "string") p.tipo = p.tipo.replace(/^verlex-/, "prumo-");
  return p;
}
