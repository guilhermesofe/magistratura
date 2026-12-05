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

/** Para montar as obras: o roteiro completo da aula (todos os tópicos), se existir; senão, o roteiro normal. */
export async function lerRoteiroCompleto(materia: string, curso: string | null, aula: number) {
  const mat = normalizar(materia.replace(/^Direito (do |da |de )?/, ""));
  const alvo = `roteirocompleto${mat}${normalizar(curso ?? "")}aula${String(aula).padStart(2, "0")}`;
  const c = Object.keys(arquivos).find((k) => normalizar(k.split("/").pop()!).startsWith(alvo));
  return c ? { texto: await arquivos[c](), revisado: true } : lerRoteiro(materia, curso, aula);
}

export interface ItemObra { topico: string; item: string }

/** Quebra o roteiro em itens, na ordem da apostila: cada subtópico (ou título solto) vira uma tarefa da obra. */
export function itensDaObra(md: string): ItemObra[] {
  const linhas = md.split("\n");
  const rasc = md.includes("## Na ordem do texto");
  const out: ItemObra[] = [];
  let topico = "";
  let dentro = !rasc;
  for (const l of linhas) {
    if (rasc) {
      if (l.startsWith("## Na ordem do texto")) { dentro = true; continue; }
      if (!dentro || l.startsWith("### ")) continue;
      const t = l.match(/^- \*\*(.+?)\*\*\s*$/);
      if (t) { topico = t[1].replace(/:$/, ""); out.push({ topico, item: topico }); continue; }
      const s = l.match(/^ {2}- (.+)$/);
      if (s) out.push({ topico: topico || "Aula", item: s[1].trim() });
    } else {
      const h = l.match(/^###\s+(.+)$/);
      if (h) { topico = h[1].trim(); continue; }
      const s = l.match(/^\d+\.\s+(.+)$/);
      if (s && topico) out.push({ topico, item: s[1].trim() });
    }
  }
  // "- **Tópico**" seguido de subtópicos: o título não precisa ser tarefa própria
  return out.filter((o, i) => !(o.item === o.topico && out[i + 1]?.topico === o.topico && out[i + 1]?.item !== o.topico));
}
