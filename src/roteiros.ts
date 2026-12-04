/** Roteiros do palácio (docs/palacio): revisados à mão no topo; automáticos em rascunhos/<matéria>/. */
const arquivos = import.meta.glob("../docs/palacio/**/*.md", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;

export const normalizar = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "");

/** Escolhe o arquivo do roteiro de uma aula. Revisado à mão tem prioridade. */
export function caminhoRoteiro(caminhos: string[], materia: string, curso: string | null, aula: number): { caminho: string; revisado: boolean } | null {
  const mat = normalizar(materia.replace(/^Direito (do |da |de )?/, ""));
  const cur = normalizar(curso ?? "");
  const num = String(aula).padStart(2, "0");
  const revisado = caminhos.find((c) => !c.includes("/rascunhos/") && normalizar(c.split("/").pop()!).startsWith(`${mat}${cur}aula${num}`));
  if (revisado) return { caminho: revisado, revisado: true };
  const pasta = normalizar(materia);
  const rasc = caminhos.find((c) => {
    const partes = c.split("/");
    const nome = normalizar(partes.pop()!);
    return normalizar(partes.pop() ?? "") === pasta && nome.includes(`${cur}aula${num}`);
  });
  return rasc ? { caminho: rasc, revisado: false } : null;
}

export async function lerRoteiro(materia: string, curso: string | null, aula: number) {
  const r = caminhoRoteiro(Object.keys(arquivos), materia, curso, aula);
  return r ? { texto: await arquivos[r.caminho](), revisado: r.revisado } : null;
}
