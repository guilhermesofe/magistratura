// Prumo — acesso ao banco local para a parte da vida (tabelas da migração 138).
import { db, lerPreferencia, salvarPreferencia } from "./db";
import { dataLocal } from "./sm2";
import { estadoDoDia, proximoVencimento, somarDias, type EstadoDia, type Repete } from "./vida";

export interface Entrada { id: number; texto: string; criado_em: string }
export interface Conta { id: number; nome: string; valor_centavos: number | null; vencimento: string; repete: Repete; paga_em: string | null; observacao: string | null }
export interface Compromisso { id: number; titulo: string; data: string; hora: string | null; duracao_min: number; local: string | null; sair_antes_min: number; feito: number }
export interface Passo { t: string; ok: boolean }
export interface Tarefa { id: number; titulo: string; data: string | null; minutos: number; passos: Passo[]; feito_em: string | null }
export interface ItemRotina { id: number; titulo: string; hora: string | null; ordem: number; feito: boolean }
export interface Trabalho { inicio: string; fim: string; dias: number[]; titulo: string }

const agoraLocal = () => {
  const d = new Date();
  return `${dataLocal()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:00`;
};

// ---------- Caixa de entrada
export async function listarEntrada(): Promise<Entrada[]> {
  return (await db()).select("SELECT id, texto, criado_em FROM vida_entrada WHERE triado_em IS NULL ORDER BY id DESC");
}
export async function anotarEntrada(texto: string) {
  const t = texto.trim();
  if (t) await (await db()).execute("INSERT INTO vida_entrada (texto) VALUES ($1)", [t]);
}
export async function triarEntrada(id: number) {
  await (await db()).execute("UPDATE vida_entrada SET triado_em = $1 WHERE id = $2", [agoraLocal(), id]);
}

// ---------- Contas
export async function contasAbertas(): Promise<Conta[]> {
  return (await db()).select("SELECT * FROM vida_contas WHERE paga_em IS NULL ORDER BY vencimento, nome");
}
export async function contasPagasRecentes(dias = 45): Promise<Conta[]> {
  return (await db()).select("SELECT * FROM vida_contas WHERE paga_em IS NOT NULL AND paga_em >= $1 ORDER BY paga_em DESC", [somarDias(dataLocal(), -dias)]);
}
export async function salvarConta(c: Omit<Conta, "id" | "paga_em"> & { id?: number }) {
  const d = await db();
  if (c.id) await d.execute("UPDATE vida_contas SET nome = $1, valor_centavos = $2, vencimento = $3, repete = $4, observacao = $5 WHERE id = $6",
    [c.nome, c.valor_centavos, c.vencimento, c.repete, c.observacao, c.id]);
  else await d.execute("INSERT INTO vida_contas (nome, valor_centavos, vencimento, repete, observacao) VALUES ($1, $2, $3, $4, $5)",
    [c.nome, c.valor_centavos, c.vencimento, c.repete, c.observacao]);
}
/** Marca como paga e cria a próxima, se for recorrente. Devolve a data da próxima. */
export async function pagarConta(c: Conta): Promise<string | null> {
  const d = await db();
  await d.execute("UPDATE vida_contas SET paga_em = $1 WHERE id = $2", [dataLocal(), c.id]);
  const prox = proximoVencimento(c.vencimento, c.repete);
  if (prox) await d.execute("INSERT INTO vida_contas (nome, valor_centavos, vencimento, repete, observacao) VALUES ($1, $2, $3, $4, $5)",
    [c.nome, c.valor_centavos, prox, c.repete, c.observacao]);
  return prox;
}
export async function desfazerPagamento(c: Conta) {
  const d = await db();
  const prox = proximoVencimento(c.vencimento, c.repete);
  if (prox) await d.execute("DELETE FROM vida_contas WHERE nome = $1 AND vencimento = $2 AND paga_em IS NULL", [c.nome, prox]);
  await d.execute("UPDATE vida_contas SET paga_em = NULL WHERE id = $1", [c.id]);
}
export async function excluirConta(id: number) {
  await (await db()).execute("DELETE FROM vida_contas WHERE id = $1", [id]);
}

// ---------- Compromissos
export async function compromissosDe(inicio: string, fim: string): Promise<Compromisso[]> {
  return (await db()).select("SELECT * FROM vida_compromissos WHERE data BETWEEN $1 AND $2 ORDER BY data, COALESCE(hora, '00:00')", [inicio, fim]);
}
export async function salvarCompromisso(c: Omit<Compromisso, "id" | "feito"> & { id?: number }) {
  const d = await db();
  if (c.id) await d.execute("UPDATE vida_compromissos SET titulo = $1, data = $2, hora = $3, duracao_min = $4, local = $5, sair_antes_min = $6 WHERE id = $7",
    [c.titulo, c.data, c.hora, c.duracao_min, c.local, c.sair_antes_min, c.id]);
  else await d.execute("INSERT INTO vida_compromissos (titulo, data, hora, duracao_min, local, sair_antes_min) VALUES ($1, $2, $3, $4, $5, $6)",
    [c.titulo, c.data, c.hora, c.duracao_min, c.local, c.sair_antes_min]);
}
export async function marcarCompromisso(id: number, feito: boolean) {
  await (await db()).execute("UPDATE vida_compromissos SET feito = $1 WHERE id = $2", [feito ? 1 : 0, id]);
}
export async function excluirCompromisso(id: number) {
  await (await db()).execute("DELETE FROM vida_compromissos WHERE id = $1", [id]);
}

// ---------- Tarefas
type LinhaTarefa = Omit<Tarefa, "passos"> & { passos: string };
const lerPassos = (r: LinhaTarefa): Tarefa => { let passos: Passo[] = []; try { passos = JSON.parse(r.passos); } catch { /* vazio */ } return { ...r, passos }; };
export async function tarefasAbertas(): Promise<Tarefa[]> {
  const r = await (await db()).select<LinhaTarefa[]>("SELECT * FROM vida_tarefas WHERE feito_em IS NULL ORDER BY data IS NULL, data, id");
  return r.map(lerPassos);
}
export async function tarefasFeitasHoje(): Promise<Tarefa[]> {
  const r = await (await db()).select<LinhaTarefa[]>("SELECT * FROM vida_tarefas WHERE substr(feito_em, 1, 10) = $1", [dataLocal()]);
  return r.map(lerPassos);
}
export async function salvarTarefa(t: Omit<Tarefa, "id" | "feito_em"> & { id?: number }) {
  const d = await db();
  const passos = JSON.stringify(t.passos);
  if (t.id) await d.execute("UPDATE vida_tarefas SET titulo = $1, data = $2, minutos = $3, passos = $4 WHERE id = $5", [t.titulo, t.data, t.minutos, passos, t.id]);
  else await d.execute("INSERT INTO vida_tarefas (titulo, data, minutos, passos) VALUES ($1, $2, $3, $4)", [t.titulo, t.data, t.minutos, passos]);
}
export async function concluirTarefa(id: number, feita = true) {
  await (await db()).execute("UPDATE vida_tarefas SET feito_em = $1 WHERE id = $2", [feita ? agoraLocal() : null, id]);
}
export async function excluirTarefa(id: number) {
  await (await db()).execute("DELETE FROM vida_tarefas WHERE id = $1", [id]);
}
/** No encerramento do dia: o que ficou de hoje (ou de antes) passa para amanhã, sem acumular culpa. */
export async function passarTarefasParaAmanha() {
  const hoje = dataLocal();
  await (await db()).execute("UPDATE vida_tarefas SET data = $1 WHERE feito_em IS NULL AND data IS NOT NULL AND data <= $2", [somarDias(hoje, 1), hoje]);
}

// ---------- Rotina
export async function rotinaDoDia(data = dataLocal()): Promise<ItemRotina[]> {
  const r = await (await db()).select<(Omit<ItemRotina, "feito"> & { feito: number })[]>(
    `SELECT r.id, r.titulo, r.hora, r.ordem, (m.rotina_id IS NOT NULL) AS feito
       FROM vida_rotina r LEFT JOIN vida_rotina_marcas m ON m.rotina_id = r.id AND m.data = $1
      WHERE r.ativo = 1 ORDER BY r.hora IS NULL, r.hora < '05:00', r.hora, r.ordem`, [data]);
  return r.map((x) => ({ ...x, feito: !!x.feito }));
}
export async function marcarRotina(id: number, feito: boolean, data = dataLocal()) {
  const d = await db();
  if (feito) await d.execute("INSERT OR IGNORE INTO vida_rotina_marcas (rotina_id, data) VALUES ($1, $2)", [id, data]);
  else await d.execute("DELETE FROM vida_rotina_marcas WHERE rotina_id = $1 AND data = $2", [id, data]);
}
export async function salvarItemRotina(i: { id?: number; titulo: string; hora: string | null; ordem: number }) {
  const d = await db();
  if (i.id) await d.execute("UPDATE vida_rotina SET titulo = $1, hora = $2, ordem = $3 WHERE id = $4", [i.titulo, i.hora, i.ordem, i.id]);
  else await d.execute("INSERT INTO vida_rotina (titulo, hora, ordem) VALUES ($1, $2, $3)", [i.titulo, i.hora, i.ordem]);
}
export async function removerItemRotina(id: number) {
  await (await db()).execute("UPDATE vida_rotina SET ativo = 0 WHERE id = $1", [id]);
}

// ---------- Constância
export async function registrarFoco(minutos: number, data = dataLocal()) {
  if (minutos <= 0) return;
  await (await db()).execute(
    `INSERT INTO vida_dias (data, minutos_foco, blocos) VALUES ($1, $2, 1)
     ON CONFLICT(data) DO UPDATE SET minutos_foco = minutos_foco + excluded.minutos_foco, blocos = blocos + 1`, [data, Math.round(minutos)]);
}
export async function marcarFolga(data: string, folga: boolean) {
  await (await db()).execute(
    `INSERT INTO vida_dias (data, folga) VALUES ($1, $2) ON CONFLICT(data) DO UPDATE SET folga = excluded.folga`, [data, folga ? 1 : 0]);
}
export async function encerrarDia(data = dataLocal()) {
  await (await db()).execute(
    `INSERT INTO vida_dias (data, encerrado_em) VALUES ($1, $2) ON CONFLICT(data) DO UPDATE SET encerrado_em = excluded.encerrado_em`, [data, agoraLocal()]);
}
export async function diasDeEstudo(desde: string): Promise<{ data: string; minutos_foco: number; folga: number }[]> {
  return (await db()).select("SELECT data, minutos_foco, folga FROM vida_dias WHERE data >= $1 ORDER BY data", [desde]);
}
/** Estados dos dias desde `desde`: minutos do modo foco e, para não perder o histórico antigo, dias com revisão concluída. */
export async function estadosDosDias(desde: string, metaMin: number): Promise<Record<string, EstadoDia>> {
  const d = await db();
  const [dias, revisoes] = await Promise.all([
    diasDeEstudo(desde),
    d.select<{ data: string }[]>(
      `SELECT date(revisado_em) AS data FROM revisoes_log WHERE date(revisado_em) >= $1
       UNION SELECT data_zero FROM itens WHERE data_zero >= $1`, [desde]).catch(() => [] as { data: string }[]),
  ]);
  const r: Record<string, EstadoDia> = {};
  for (const x of revisoes) if (x.data) r[x.data] = "minimo";
  for (const x of dias) {
    const e = estadoDoDia(x.minutos_foco, !!x.folga, metaMin);
    // Um dia com revisão concluída vale pelo menos "mínimo", mesmo sem o modo foco
    if (e !== "vazio") r[x.data] = e === "folga" && r[x.data] ? r[x.data] : e;
  }
  return r;
}

// ---------- Preferências da vida
export async function lerTrabalho(): Promise<Trabalho | null> {
  const v = await lerPreferencia("vida.trabalho");
  try { return v ? JSON.parse(v) : null; } catch { return null; }
}
export async function lerHoraParar(): Promise<string> {
  return (await lerPreferencia("vida.parar")) ?? "22:30";
}
export async function lerMetaFoco(): Promise<number> {
  return Number((await lerPreferencia("vida.meta_foco")) ?? 120) || 120;
}

export async function salvarTrabalho(t: Trabalho | null) {
  await salvarPreferencia("vida.trabalho", t ? JSON.stringify(t) : null);
  // A rotina do Dia a dia acompanha: um horário só
  if (t) await (await db()).execute("UPDATE vida_rotina SET hora = $1, titulo = $2 WHERE titulo LIKE 'Trabalho na Prefeitura%' AND ativo = 1",
    [t.inicio, `Trabalho na Prefeitura (até ${t.fim.replace(":", "h").replace("h00", "h")})`]);
}
export async function salvarHoraParar(h: string) {
  await salvarPreferencia("vida.parar", h);
}
export async function salvarMetaFoco(min: number) {
  await salvarPreferencia("vida.meta_foco", String(Math.max(5, Math.round(min))));
}
