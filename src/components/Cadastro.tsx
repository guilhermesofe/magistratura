import { useState } from "react";
import { Plus } from "lucide-react";
import { adicionarItem, type Materia } from "../db";
import { FONTES } from "../fontes";
import type { Fonte } from "../sm2";

const campo = "w-full rounded-md border border-line bg-surface px-3.5 py-2.5 text-[14px] text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-brass";
const rotulo = "mb-1.5 block text-[12.5px] font-medium text-ink-2";

export default function Cadastro({ materias, onSalvo, onErro }: {
  materias: Materia[]; onSalvo: (msg: string) => void; onErro: (e: string) => void;
}) {
  const [fonte, setFonte] = useState<Fonte>("pdf");
  const [materiaId, setMateriaId] = useState<number | "">("");
  const [titulo, setTitulo] = useState("");
  const [curso, setCurso] = useState("");
  const [aula, setAula] = useState("");
  const [frente, setFrente] = useState("");
  const [verso, setVerso] = useState("");
  const [url, setUrl] = useState("");

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!materiaId) return onErro("Escolha a matéria.");
    // Flashcards e perguntas orais usam a frente como título quando ele fica em branco
    const t = titulo.trim() || frente.trim().slice(0, 120);
    if (!t) return onErro("Preencha o título ou a pergunta.");
    try {
      await adicionarItem({ materia_id: materiaId, fonte, titulo: t, curso, aula: aula ? Number(aula) : undefined, frente, verso, url_caderno: url });
      setTitulo(""); setAula(""); setFrente(""); setVerso(""); setUrl("");
      onSalvo(fonte === "pdf" ? "Aula adicionada à Fila Inédita." : "Item adicionado à Fila de Revisões de hoje.");
    } catch (err) {
      onErro(String(err));
    }
  }

  return (
    <form onSubmit={salvar} className="max-w-2xl">
      <div className="eyebrow"><span className="text-brass">§</span> Cadastrar</div>
      <h1 className="mt-2 font-display text-[34px] font-normal tracking-tight">Novo material de estudo</h1>
      <p className="mb-8 mt-2 text-[14px] text-ink-2">
        Aulas em PDF entram na fila inédita. As demais fontes entram direto na fila de revisões de hoje.
      </p>

      <div className="eyebrow mb-3">Fonte</div>
      <div className="mb-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {(Object.keys(FONTES) as Fonte[]).map((k) => {
          const f = FONTES[k];
          const ativo = fonte === k;
          return (
            <button
              type="button"
              key={k}
              onClick={() => setFonte(k)}
              aria-pressed={ativo}
              className={`flex flex-col items-start gap-3 rounded-md border bg-surface p-3.5 text-left transition-colors ${
                ativo ? "border-brass shadow-[0_0_0_3px_color-mix(in_srgb,var(--brass)_15%,transparent)]" : "border-line hover:border-ink-3"
              }`}
            >
              <span className={`grid h-8 w-8 place-items-center rounded-md ${f.fundo} ${f.texto}`}><f.Icone size={16} strokeWidth={1.75} /></span>
              <span className="text-[13px] font-medium leading-tight">{f.rotulo}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-5">
        <div>
          <label className={rotulo} htmlFor="materia">Matéria</label>
          <select id="materia" className={campo} value={materiaId} onChange={(e) => setMateriaId(Number(e.target.value) || "")}>
            <option value="">Selecione…</option>
            {materias.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
          </select>
        </div>

        {(fonte === "pdf" || fonte === "qconcursos") && (
          <div>
            <label className={rotulo} htmlFor="titulo">{fonte === "pdf" ? "Título da aula" : "Tema da bateria"}</label>
            <input id="titulo" className={campo} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          </div>
        )}

        {fonte === "pdf" && (
          <div className="grid grid-cols-[1fr_120px] gap-3">
            <div>
              <label className={rotulo} htmlFor="curso">Curso (opcional)</label>
              <input id="curso" className={campo} placeholder="Intensivo III" value={curso} onChange={(e) => setCurso(e.target.value)} />
            </div>
            <div>
              <label className={rotulo} htmlFor="aula">Nº da aula</label>
              <input id="aula" type="number" min={1} className={campo} value={aula} onChange={(e) => setAula(e.target.value)} />
            </div>
            <p className="col-span-2 -mt-1 text-[12px] text-ink-3">Com curso e número, a aba Biblioteca liga a apostila e o slide a esta aula automaticamente.</p>
          </div>
        )}

        {fonte === "qconcursos" && (
          <div>
            <label className={rotulo} htmlFor="url">Link do caderno</label>
            <input id="url" type="url" className={campo} placeholder="https://www.qconcursos.com/questoes/cadernos/…" value={url} onChange={(e) => setUrl(e.target.value)} />
          </div>
        )}

        {(fonte === "flashcard" || fonte === "oral") && (
          <>
            <div>
              <label className={rotulo} htmlFor="frente">{fonte === "oral" ? "Pergunta discursiva" : "Frente (pergunta)"}</label>
              <textarea id="frente" rows={3} className={campo} value={frente} onChange={(e) => setFrente(e.target.value)} />
            </div>
            <div>
              <label className={rotulo} htmlFor="verso">{fonte === "oral" ? "Roteiro de resposta" : "Verso (resposta)"}</label>
              <textarea id="verso" rows={4} className={campo} value={verso} onChange={(e) => setVerso(e.target.value)} />
            </div>
            <div>
              <label className={rotulo} htmlFor="titulo2">Título curto (opcional)</label>
              <input id="titulo2" className={campo} value={titulo} onChange={(e) => setTitulo(e.target.value)} />
            </div>
          </>
        )}

        <button type="submit" className="mt-2 flex items-center justify-center gap-2 self-start rounded-md bg-brand px-6 py-3 text-[14px] font-semibold text-brand-ink transition-opacity hover:opacity-90">
          <Plus size={16} /> Adicionar à fila
        </button>
      </div>
    </form>
  );
}
