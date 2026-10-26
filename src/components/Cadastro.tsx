import { useState } from "react";
import { Plus } from "lucide-react";
import { adicionarItem, type Materia } from "../db";
import { FONTES } from "../fontes";
import type { Fonte } from "../sm2";

const campo = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-900";
const rotulo = "mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400";

export default function Cadastro({ materias, onSalvo, onErro }: {
  materias: Materia[]; onSalvo: (msg: string) => void; onErro: (e: string) => void;
}) {
  const [fonte, setFonte] = useState<Fonte>("pdf");
  const [materiaId, setMateriaId] = useState<number | "">("");
  const [titulo, setTitulo] = useState("");
  const [caminho, setCaminho] = useState("");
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
      await adicionarItem({ materia_id: materiaId, fonte, titulo: t, caminho_pdf: caminho, frente, verso, url_caderno: url });
      setTitulo(""); setCaminho(""); setFrente(""); setVerso(""); setUrl("");
      onSalvo(fonte === "pdf" ? "Aula adicionada à Fila Inédita." : "Item adicionado à Fila de Revisões de hoje.");
    } catch (err) {
      onErro(String(err));
    }
  }

  return (
    <form onSubmit={salvar} className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-4 font-display text-2xl font-semibold">Cadastrar material</h2>

      <div className="mb-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(Object.keys(FONTES) as Fonte[]).map((k) => {
          const f = FONTES[k];
          const ativo = fonte === k;
          return (
            <button
              type="button"
              key={k}
              onClick={() => setFonte(k)}
              className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition ${
                ativo ? "border-blue-500 ring-2 ring-blue-500/20" : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <span className={`grid h-8 w-8 place-items-center rounded-lg ${f.cor}`}><f.Icone size={17} /></span>
              {f.rotulo}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-4">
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
          <div>
            <label className={rotulo} htmlFor="caminho">Caminho do arquivo PDF</label>
            <input id="caminho" className={campo} placeholder="C:\Estudos\Civil\Aula 07.pdf" value={caminho} onChange={(e) => setCaminho(e.target.value)} />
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

        <button type="submit" className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-bold text-white hover:bg-blue-700">
          <Plus size={18} /> Adicionar
        </button>
      </div>
    </form>
  );
}
