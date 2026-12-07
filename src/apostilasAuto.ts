// Prumo — liga sozinho, por trás, as apostilas da pasta do PC às aulas (alimenta o palácio e os jogos).
import { invoke } from "@tauri-apps/api/core";
import { db, importarLote, lerPreferencia, listarMaterias, salvarPreferencia } from "./db";
import { numeroPeloNome } from "./nomes";
import { dataLocal } from "./sm2";

const sem = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[_\s]+/g, " ").trim();

/** Curso pelo nome do arquivo ("Constitucional_Intensivo_II_Aula_14_…" → "Intensivo II"); se não bater, o único curso da matéria que tem essa aula. */
export function escolherCurso(arquivo: string, aula: number, cursos: { curso: string; aula: number }[]): string | null {
  const nome = sem(arquivo.split(/[\\/]/).pop() ?? "");
  const porNome = [...new Set(cursos.map((c) => c.curso))].sort((a, b) => b.length - a.length).find((c) => nome.includes(sem(c)) && cursos.some((x) => x.curso === c && x.aula === aula));
  if (porNome) return porNome;
  const comAula = [...new Set(cursos.filter((c) => c.aula === aula).map((c) => c.curso))];
  return comAula.length === 1 ? comAula[0] : null;
}

/** Uma vez por dia, ao abrir: procura PDFs novos e liga à aula. Arquivos já ligados são ignorados. */
export async function sincronizarApostilas(forcar = false): Promise<number> {
  const hoje = dataLocal();
  // Uma vez: traz as apostilas do OneDrive para a pasta do PC
  const mover = await lerPreferencia("apostilas.mover");
  const pasta = await lerPreferencia("apostilas.pasta");
  if (mover && pasta) {
    await invoke("mover_pasta", { origem: mover, destino: pasta });
    await salvarPreferencia("apostilas.mover", "");
  }
  if (!forcar && (await lerPreferencia("apostilas.sync")) === hoje) return 0;
  const lista = await invoke<[string, string][]>("listar_apostilas", { pasta: await lerPreferencia("apostilas.pasta") });
  const materias = await listarMaterias();
  const grupos = new Map<string, { materiaId: number; curso: string; caminhos: string[] }>();
  for (const [pastaMateria, caminho] of lista) {
    const m = materias.find((x) => sem(x.nome) === sem(pastaMateria));
    const aula = numeroPeloNome(caminho.split(/[\\/]/).pop() ?? "");
    if (!m || aula == null) continue;
    const cursos = await (await db()).select<{ curso: string; aula: number }[]>("SELECT curso, aula FROM itens WHERE materia_id = $1 AND curso IS NOT NULL AND aula IS NOT NULL", [m.id]);
    const curso = escolherCurso(caminho, aula, cursos);
    if (!curso) continue;
    const k = `${m.id}|${curso}`;
    if (!grupos.has(k)) grupos.set(k, { materiaId: m.id, curso, caminhos: [] });
    grupos.get(k)!.caminhos.push(caminho);
  }
  let ligados = 0;
  for (const g of grupos.values()) ligados += (await importarLote(g.materiaId, g.curso, g.caminhos)).ligados.length;
  await salvarPreferencia("apostilas.sync", hoje);
  return ligados;
}
