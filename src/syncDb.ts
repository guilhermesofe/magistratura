// Prumo — sincroniza com o celular: recebe anotações e tarefas feitas; publica o resumo do dia.
import { invoke } from "@tauri-apps/api/core";
import { aulaDoDia, concluirInedita, db, fazerBackup, lerPreferencia, responderCartao, salvarPreferencia } from "./db";
import { cicloDeHoje, registrarRevisaoCiclo } from "./cicloDb";
import { dataLocal } from "./sm2";
import { somarDias } from "./vida";
import { anotarEntrada, compromissosDe, concluirTarefa, contasAbertas, tarefasAbertas } from "./vidaDb";
import { reais } from "./vida";
import { tresDeHoje } from "./casa";
import { adiarCasa, casaDoDia, marcarCasa } from "./casaDb";
import type { SalaFotografada, SalaNoCelular } from "./fotosDaSala";
import { linkValido, novidadesDoCelular, semNumeroDaAula, type Acao, type ArquivoSync, type ResumoPc } from "./sync";

export const CHAVE_LINK = "sync.link";
const lista = async <T,>(chave: string): Promise<T[]> => { try { const v = JSON.parse((await lerPreferencia(chave)) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };

async function resumo(recebidos: string[], feitasRecebidas: number[]): Promise<ResumoPc> {
  const hoje = dataLocal();
  const semana = JSON.parse((await lerPreferencia("aula.semana")) ?? "{}") as Record<string, string>;
  const curso = semana[String(new Date().getDay())];
  const prox = await aulaDoDia(curso).catch(() => null);
  const blocos = prox ? Number(await lerPreferencia(`aula.leitura.item.${prox.id}`)) || 0 : 0;
  const ciclo = await cicloDeHoje().catch(() => ({ vencidas: [], novas: [] }));
  const tarefas = await tarefasAbertas().catch(() => []);
  const comp = await compromissosDe(hoje, somarDias(hoje, 14)).catch(() => []);
  const cartoes = await (await db()).select<{ id: number; frente: string; verso: string; materia: string; aula: number | null }[]>(
    `SELECT c.id, c.frente, c.verso, m.nome AS materia, i.aula FROM cartoes c JOIN itens i ON i.id = c.item_id JOIN materias m ON m.id = i.materia_id
      ORDER BY (c.erros - c.acertos) DESC, c.ultima IS NOT NULL, c.ultima, c.id LIMIT 40`).catch(() => []);
  const casa = tresDeHoje(await casaDoDia(hoje).catch(() => [])); // o celular mostra só as 3 do dia
  const contas = (await contasAbertas().catch(() => [])).filter((c) => c.vencimento <= somarDias(hoje, 14));
  return {
    data: hoje,
    aula: prox ? { id: prox.id, titulo: semNumeroDaAula(prox.titulo), materia: prox.materia, curso: prox.curso ?? curso, aula: prox.aula ?? 0, blocos } : null,
    revisoes: [...ciclo.vencidas, ...ciclo.novas].map((a) => ({ id: a.item_id, texto: `${a.materia} · Aula ${a.aula}${semNumeroDaAula(a.titulo ?? "") ? ` · ${semNumeroDaAula(a.titulo ?? "")}` : ""}` })),
    casa,
    cartoes: cartoes.map((c) => ({ id: c.id, frente: c.frente, verso: c.verso, aula: `${c.materia}${c.aula != null ? ` · Aula ${c.aula}` : ""}` })),
    contas: contas.map((c) => ({ id: c.id, nome: c.nome, vencimento: c.vencimento, valor: c.valor_centavos != null ? reais(c.valor_centavos) : null })),
    tarefas: tarefas.map((t) => ({ id: t.id, titulo: t.titulo, data: t.data, minutos: t.minutos })),
    compromissos: comp.filter((c) => !c.feito).map((c) => ({ titulo: c.titulo, data: c.data, hora: c.hora, local: c.local, duracao: c.duracao_min })),
    recebidos, feitasRecebidas,
  };
}

// ——— Galeria no celular (automática) ———
const ligacao = async () => { const link = (await lerPreferencia(CHAVE_LINK))?.trim(); return link && linkValido(link) ? { link, k: new URL(link).searchParams.get("k") } : null; };
export const STATUS_GALERIA = "galeria.celular.status";
let noDrive: Promise<Map<string, SalaNoCelular> | null> | null = null;
/** Salas que já estão no Drive (lido uma vez). Null: sem link, ou a ponte ainda é a antiga (o aviso fica em Configurações → Celular). */
export function salasNoDrive(): Promise<Map<string, SalaNoCelular> | null> {
  return (noDrive ??= (async () => {
    const l = await ligacao(); if (!l) return null;
    const r = JSON.parse(await invoke<string>("sync_drive", { url: `${l.link}&galeria=1`, corpo: null })) as { salas?: SalaNoCelular[]; erro?: string };
    if (!r.salas) { await salvarPreferencia(STATUS_GALERIA, r.erro ?? "Galeria no celular: falta atualizar o script do Drive (uma vez só)."); return null; }
    return new Map(r.salas.map((s) => [s.id, s]));
  })().then((m) => { if (!m) noDrive = null; return m; }, (e) => { noDrive = null; throw e; }));
}
/** Guarda no Drive as fotos 360° de uma sala, duas por vez; o índice vai por último, com tudo já lá. Sem fotos: só os números mudaram. */
export async function mandarSala(s: SalaFotografada): Promise<void> {
  const l = await ligacao(); if (!l) return;
  const mandar = async (corpo: object) => {
    const r = JSON.parse(await invoke<string>("sync_drive", { url: l.link, corpo: JSON.stringify({ k: l.k, ...corpo }) })) as { ok?: boolean; erro?: string };
    if (!r.ok) throw new Error(r.erro ?? "o Drive não guardou a sala");
  };
  const fila = [...s.fotos];
  await Promise.all([0, 1].map(async () => { for (let f = fila.shift(); f; f = fila.shift()) await mandar({ parte: "foto", ...f }); }));
  await mandar({ parte: "sala", sala: s.sala });
  (await salasNoDrive())?.set(s.sala.id, s.sala);
  await salvarPreferencia(STATUS_GALERIA, `Galeria no celular: ${s.sala.titulo}, ${new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}`);
}

/** Uma rodada: lê o Drive, traz o que veio do celular e publica o resumo do PC. Devolve quantas coisas chegaram. */
let rodando: Promise<{ chegaram: number } | null> | null = null;
export function sincronizar(): Promise<{ chegaram: number } | null> {
  rodando ??= rodada().finally(() => { rodando = null; });
  return rodando;
}
async function rodada(): Promise<{ chegaram: number } | null> {
  const link = (await lerPreferencia(CHAVE_LINK))?.trim();
  if (!link || !linkValido(link)) return null;
  const arq = JSON.parse(await invoke<string>("sync_drive", { url: link, corpo: null })) as ArquivoSync;
  if (arq.erro) throw new Error(arq.erro === "senha errada" ? "a senha do link não confere com a do script" : arq.erro);
  const n = novidadesDoCelular(arq.celular, await lista<string>("sync.recebidos"), await lista<number>("sync.feitas"));
  for (const e of n.entradas) await anotarEntrada(`📱 ${e.texto}`);
  for (const id of n.feitas) await concluirTarefa(id);
  for (const a of n.acoes) await aplicar(a);
  await salvarPreferencia("sync.recebidos", JSON.stringify(n.recebidos));
  await salvarPreferencia("sync.feitas", JSON.stringify(n.feitasRecebidas));
  const k = new URL(link).searchParams.get("k");
  // Só grava no Drive quando algo mudou (o Google limita quanto o script pode rodar por dia)
  const dados = await resumo(n.recebidos, n.feitasRecebidas);
  const assinatura = JSON.stringify(dados);
  if (assinatura !== JSON.stringify(Object.fromEntries(Object.entries(arq.pc ?? {}).filter(([c]) => c !== "em"))))
    await invoke<string>("sync_drive", { url: link, corpo: JSON.stringify({ k, parte: "pc", dados }) });
  await salvarPreferencia("sync.ultimo", new Date().toISOString());
  return { chegaram: n.entradas.length + n.feitas.length + n.acoes.length };
}

/** Bloco assistido ou revisão feita no celular: o PC registra como se tivesse sido feito aqui. */
async function aplicar(a: Acao) {
  if (a.tipo === "bloco") {
    // aula nova = leitura da apostila (1) e questões da apostila (2)
    const chave = `aula.leitura.item.${a.id}`;
    const antes = Number(await lerPreferencia(chave)) || 0;
    if (antes >= 2) return;
    const n = antes + 1;
    await salvarPreferencia(chave, String(n));
    await salvarPreferencia(`aula.leitura.${dataLocal()}`, String(n));
    if (n >= 2) await concluirInedita(a.id);
  } else if (a.tipo === "casa") {
    const hoje = dataLocal();
    const feita = (await casaDoDia(hoje)).find((t) => t.id === a.chave)?.feito;
    if ((a.op === "fiz" && !feita) || (a.op === "desfiz" && feita)) await marcarCasa(a.chave, hoje);
    else if (a.op === "adiar" && !feita) await adiarCasa(a.chave, hoje);
  } else if (a.tipo === "tarefa") {
    await concluirTarefa(a.id, a.feita); // marcar ou refazer, na ordem em que o celular mandou
  } else if (a.tipo === "desfazBloco") {
    const chave = `aula.leitura.item.${a.id}`, n = Math.max(0, (Number(await lerPreferencia(chave)) || 0) - 1);
    await salvarPreferencia(chave, String(n));
    if (n < 2) await db().then((d) => d.execute("UPDATE itens SET data_zero = NULL WHERE id = $1 AND data_zero IS NOT NULL", [a.id]));
  } else if (a.tipo === "cartao") {
    await responderCartao(a.id, a.acertou);
  } else {
    const c = await cicloDeHoje();
    const aula = [...c.vencidas, ...c.novas].find((x) => x.item_id === a.id);
    if (aula) await registrarRevisaoCiclo(aula, a.lembrou);
  }
}

/** Backup do banco no Drive: 1 vez por semana (ou já, com `forcar`). Guarda o resultado em backup.status. */
export async function backupNoDrive(forcar = false): Promise<string | null> {
  const link = (await lerPreferencia(CHAVE_LINK))?.trim();
  const ultimo = await lerPreferencia("backup.ultimo");
  if (!link || (!forcar && ultimo && Date.now() - Number(ultimo) < 7 * 86_400_000)) return null;
  let status: string;
  try {
    await fazerBackup(link);
    await salvarPreferencia("backup.ultimo", String(Date.now()));
    status = `Backup no Drive: ${new Date().toLocaleDateString("pt-BR")}`;
  } catch (e) {
    status = `Backup não foi: ${e instanceof Error ? e.message : e}`;
  }
  await salvarPreferencia("backup.status", status);
  return status;
}
