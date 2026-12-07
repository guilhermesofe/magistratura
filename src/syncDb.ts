// Prumo — sincroniza com o celular: recebe anotações e tarefas feitas; publica o resumo do dia.
import { invoke } from "@tauri-apps/api/core";
import { aulaDoDia, lerPreferencia, salvarPreferencia } from "./db";
import { cicloDeHoje } from "./cicloDb";
import { dataLocal } from "./sm2";
import { somarDias } from "./vida";
import { anotarEntrada, compromissosDe, concluirTarefa, tarefasAbertas } from "./vidaDb";
import { linkValido, novidadesDoCelular, type ArquivoSync, type ResumoPc } from "./sync";

export const CHAVE_LINK = "sync.link";
const lista = async <T,>(chave: string): Promise<T[]> => { try { const v = JSON.parse((await lerPreferencia(chave)) ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };

async function resumo(recebidos: string[], feitasRecebidas: number[]): Promise<ResumoPc> {
  const hoje = dataLocal();
  const semana = JSON.parse((await lerPreferencia("aula.semana")) ?? "{}") as Record<string, string>;
  const curso = semana[String(new Date().getDay())];
  const prox = await aulaDoDia(curso).catch(() => null);
  const blocos = prox ? Number(await lerPreferencia(`aula.blocos.item.${prox.id}`)) || 0 : 0;
  const ciclo = await cicloDeHoje().catch(() => ({ vencidas: [], novas: [] }));
  const tarefas = await tarefasAbertas().catch(() => []);
  const comp = await compromissosDe(hoje, somarDias(hoje, 14)).catch(() => []);
  return {
    data: hoje,
    aula: prox ? { titulo: prox.titulo, materia: prox.materia, curso: prox.curso ?? curso, aula: prox.aula ?? 0, blocos } : null,
    revisoes: [...ciclo.vencidas, ...ciclo.novas].map((a) => `${a.materia} · Aula ${a.aula}${a.titulo ? ` — ${a.titulo}` : ""}`),
    tarefas: tarefas.map((t) => ({ id: t.id, titulo: t.titulo, data: t.data, minutos: t.minutos })),
    compromissos: comp.filter((c) => !c.feito).map((c) => ({ titulo: c.titulo, data: c.data, hora: c.hora, local: c.local })),
    recebidos, feitasRecebidas,
  };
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
  await salvarPreferencia("sync.recebidos", JSON.stringify(n.recebidos));
  await salvarPreferencia("sync.feitas", JSON.stringify(n.feitasRecebidas));
  const k = new URL(link).searchParams.get("k");
  // Só grava no Drive quando algo mudou (o Google limita quanto o script pode rodar por dia)
  const dados = await resumo(n.recebidos, n.feitasRecebidas);
  const assinatura = JSON.stringify(dados);
  if (assinatura !== JSON.stringify(Object.fromEntries(Object.entries(arq.pc ?? {}).filter(([c]) => c !== "em"))))
    await invoke<string>("sync_drive", { url: link, corpo: JSON.stringify({ k, parte: "pc", dados }) });
  await salvarPreferencia("sync.ultimo", new Date().toISOString());
  return { chegaram: n.entradas.length + n.feitas.length };
}
