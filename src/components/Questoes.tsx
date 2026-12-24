import { useEffect, useMemo, useState } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { BookOpen, Check, ChevronDown, FileUp, X } from "lucide-react";
import { importarQuestoes, listarQuestoes, questoesDasAulas, responderQuestao, type Questao } from "../db";
import type { PedidoQuestoes } from "./AgendaDia";
import { misturar } from "../alternativas";
import BateriaEnam from "./BateriaEnam";
import UmaPorVez from "./UmaPorVez";

/** Aba de questões comentadas: importar o pacote e resolver por matéria e prova. */
export default function Questoes({ onErro, pedido }: { onErro: (e: string) => void; pedido?: PedidoQuestoes | null }) {
  const [dasAulas, setDasAulas] = useState<{ aula: string; lista: Questao[]; daAula: boolean }[] | null>(null);
  useEffect(() => {
    if (pedido?.tipo !== "aulas") return setDasAulas(null);
    questoesDasAulas(pedido.itemIds).then(setDasAulas).catch((e) => onErro(String(e)));
  }, [pedido]);
  const [lista, setLista] = useState<Questao[]>([]);
  const [materia, setMateria] = useState("");
  const [prova, setProva] = useState("");
  const [so, setSo] = useState<"todas" | "novas" | "erradas">("novas");
  const [tema, setTema] = useState("");
  const [aviso, setAviso] = useState("");
  const [naBateria, setNaBateria] = useState(false); // com a bateria (ou as da aula) aberta, a lista comum some: uma questão na tela
  const [filtrar, setFiltrar] = useState(false);
  const [importando, setImportando] = useState(false);

  const carregar = () => listarQuestoes().then(setLista).catch((e) => onErro(String(e)));
  useEffect(() => { carregar(); }, []);

  async function importar() {
    const caminho = await open({ multiple: false, filters: [{ name: "Pacote Prumo", extensions: ["json"] }] });
    if (typeof caminho !== "string") return;
    setImportando(true);
    try {
      const r = await importarQuestoes(caminho);
      setAviso(`${r.total} questões importadas; ${r.comAula} ligadas a aulas. A incidência por aula foi atualizada.`);
      await carregar();
    } catch (e) {
      onErro(String(e));
    } finally {
      setImportando(false);
    }
  }

  const materias = useMemo(() => [...new Set(lista.map((q) => q.materia ?? "Sem matéria"))], [lista]);
  const provas = useMemo(() => [...new Set(lista.map((q) => q.prova))].sort(), [lista]);
  const temas = useMemo(() => [...new Set(lista.filter((q) => !materia || q.materia === materia).map((q) => q.tema).filter(Boolean) as string[])].sort(), [lista, materia]);
  const visiveis = lista.filter((q) =>
    (!materia || (q.materia ?? "Sem matéria") === materia) && (!prova || q.prova === prova) && (!tema || q.tema === tema) &&
    (so === "todas" || (so === "novas" ? q.respondidas === 0 : q.respondidas > q.acertos)));
  const feitas = lista.filter((q) => q.respondidas > 0);
  const acertos = feitas.filter((q) => q.acertos > 0).length;
  const sel = "rounded-md border border-line bg-surface px-3 py-2 text-[13.5px] outline-none focus:border-brass";

  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-4">
        <h1 className="font-display text-[34px] font-normal tracking-tight">Questões</h1>
        {feitas.length > 0 && <span className="text-[13px] text-ink-3">{feitas.length} resolvidas · {Math.round((acertos / feitas.length) * 100)}% de acerto</span>}
      </div>
      {aviso && <p className="mt-3 text-[13px] text-brass">{aviso}</p>}
      {dasAulas && (
        <section className="mt-6">
          <h2 className="font-display text-[22px] font-normal tracking-tight">Questões das aulas de hoje</h2>
          {!dasAulas.length && <p className="mt-2 text-[13px] text-ink-3">Nenhuma aula nova na programação de hoje.</p>}
          {dasAulas.map((a) => (
            <div key={a.aula} className="mt-5">
              <div className="eyebrow mb-1">{a.aula}</div>
              <p className="mb-3 text-[12.5px] text-ink-3">
                {a.lista.length ? (a.daAula ? "Questões ligadas a esta aula (inéditas ou que você errou)." : "Questões da matéria sobre o tema desta aula.")
                  : "Nenhuma questão pendente sobre o tema desta aula."}
              </p>
              <UmaPorVez lista={a.lista} />
            </div>
          ))}
        </section>
      )}
      {lista.length > 0 && <BateriaEnam lista={lista} onFim={carregar} onAtiva={setNaBateria} iniciarCom={pedido?.tipo === "bateria" ? pedido.n : undefined} />}
      {lista.length === 0 ? (
        <p className="mt-10 text-[14px] text-ink-3">Nenhuma questão ainda. <button onClick={importar} disabled={importando} className="underline hover:text-ink">{importando ? "Importando…" : "Importar o pacote (.json)"}</button></p>
      ) : !naBateria && !dasAulas?.some((a) => a.lista.length) && (
        <>
          <button onClick={() => setFiltrar(!filtrar)} aria-expanded={filtrar} className="mt-6 flex items-center gap-1 text-[13px] text-ink-3 hover:text-ink">
            {[materia || "Todas as matérias", tema, prova, so === "novas" ? "não resolvidas" : so === "erradas" ? "que errei" : ""].filter(Boolean).join(" · ")} <ChevronDown size={14} className={`transition-transform ${filtrar ? "rotate-180" : ""}`} />
          </button>
          {filtrar && <div className="surgir mt-3 flex flex-wrap items-center gap-2">
            <select id="q-materia" value={materia} onChange={(e) => { setMateria(e.target.value); setTema(""); }} className={sel}>
              <option value="">Todas as matérias</option>
              {materias.map((m) => <option key={m}>{m}</option>)}
            </select>
            {temas.length > 0 && (
              <select id="q-tema" value={tema} onChange={(e) => setTema(e.target.value)} className={sel}>
                <option value="">Todos os temas</option>
                {temas.map((t) => <option key={t}>{t}</option>)}
              </select>
            )}
            <select id="q-prova" value={prova} onChange={(e) => setProva(e.target.value)} className={sel}>
              <option value="">Todas as provas</option>
              {provas.map((p) => <option key={p}>{p}</option>)}
            </select>
            <select id="q-so" value={so} onChange={(e) => setSo(e.target.value as typeof so)} className={sel}>
              <option value="todas">Todas</option>
              <option value="novas">Não resolvidas</option>
              <option value="erradas">Que errei</option>
            </select>
            <button onClick={importar} disabled={importando} title="Importar um pacote de questões (.json)" className="ml-auto flex items-center gap-1.5 text-[12.5px] text-ink-3 hover:text-ink disabled:opacity-50"><FileUp size={14} /> {importando ? "Importando…" : "Importar pacote"}</button>
          </div>}
          <div className="mt-4">
            <UmaPorVez key={[materia, tema, prova, so].join("|")} lista={visiveis} onRespondida={carregar} />
          </div>
        </>
      )}
    </div>
  );
}

export function CartaoQuestao({ q, onRespondida, onResposta }: { q: Questao; onRespondida?: () => void; onResposta?: (certo: boolean) => void }) {
  const [marcada, setMarcada] = useState<string | null>(null);
  // Ordem sorteada ao abrir a questão; por dentro vale sempre a letra original do banco
  const [opcoes] = useState(() => misturar(q));
  const naTela = (original: string | null) => opcoes.find((o) => o.original === original)?.letra ?? original;
  const respondeu = marcada !== null;

  async function marcar(letra: string) {
    if (respondeu) return;
    // anulada: mostra o comentário, mas não registra acerto nem erro
    if (q.anulada) { setMarcada(letra); return; }
    setMarcada(letra);
    if (q.gabarito && /^[A-E]$/.test(q.gabarito)) await responderQuestao(q.id, letra, letra === q.gabarito);
    onResposta?.(letra === q.gabarito);
    onRespondida?.();
  }

  return (
    <article className="rounded-md border border-line bg-surface p-5">
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11.5px] text-ink-3">
        <span className="rounded-sm bg-sunken px-1.5 py-0.5 font-medium">{q.prova} · Questão {q.numero}</span>
        {q.materia && <span>{q.materia}</span>}
        {q.tema && <span className="rounded-sm border border-line px-1.5 py-0.5">{q.tema}</span>}
        {q.respondidas > 0 && <span>· já resolvida {q.respondidas}× ({q.acertos} acerto{q.acertos === 1 ? "" : "s"})</span>}
        {!!q.anulada && <span className="rounded-sm bg-q1/15 px-1.5 py-0.5 font-semibold text-q1">Anulada pela banca</span>}
        {q.gabarito_preliminar && <span className="rounded-sm bg-brass/20 px-1.5 py-0.5 font-semibold text-ink">Gabarito alterado após recurso: de {q.gabarito_preliminar} para {q.gabarito}</span>}
      </div>
      <div className="font-display text-[16.5px] leading-relaxed">
        {q.enunciado.split("\n").map((p, i) => <p key={i} className="mb-2">{p}</p>)}
      </div>
      <ul className="mt-2 flex flex-col gap-1.5">
        {opcoes.map(({ letra: rotulo, original: letra, texto }) => {
          const certa = respondeu && letra === q.gabarito;
          const errada = respondeu && letra === marcada && letra !== q.gabarito;
          return (
            <li key={letra}>
              <button onClick={() => marcar(letra)} disabled={respondeu}
                className={`flex w-full items-start gap-3 rounded-md border px-3 py-2 text-left text-[14px] leading-snug transition-colors ${
                  certa ? "border-q4 bg-q4/10" : errada ? "border-q1 bg-q1/10" : "border-line hover:border-brass"}`}>
                <span className="num mt-px w-4 shrink-0 font-semibold text-ink-3">{rotulo}</span>
                <span className="flex-1">{texto}</span>
                {certa && <Check size={16} className="shrink-0 text-q4" />}
                {errada && <X size={16} className="shrink-0 text-q1" />}
              </button>
            </li>
          );
        })}
      </ul>
      {respondeu && (
        <div className="surgir mt-4">
          <p className={`text-[14px] font-semibold ${!q.gabarito ? "text-ink-2" : marcada === q.gabarito ? "text-q4" : "text-q1"}`}>
            {q.anulada ? "Questão anulada pela banca: não conta acerto nem erro."
              : !q.gabarito ? "Gabarito não identificado: confira no comentário."
              : marcada === q.gabarito ? `Você acertou: letra ${naTela(q.gabarito)}.` : `Você errou: marcou ${naTela(marcada)}, o gabarito é ${naTela(q.gabarito)}.`}
          </p>
          {q.comentario ? (
            <div className="mt-3 border-l-2 border-brass pl-4">
              <div className="eyebrow mb-1.5">Por quê · comentário</div>
              <div className="text-[13.5px] leading-relaxed text-ink-2">
                {q.comentario.split("\n\n").map((p, i) => <p key={i} className="mb-2">{p}</p>)}
              </div>
            </div>
          ) : (
            <p className="mt-2 text-[12px] text-ink-3">Gabarito oficial definitivo{q.banca ? ` da ${q.banca}` : ""}. Comentário ainda não escrito: confira o porquê na lei seca ou na apostila.</p>
          )}
          {q.trecho_apostila && (
            <div className="mt-3 rounded-md bg-sunken/60 p-3.5">
              <div className="eyebrow mb-1.5 flex items-center gap-1.5"><BookOpen size={12} className="text-brass" /> Na sua apostila · {q.apostila_ref}</div>
              <p className="text-[13.5px] leading-relaxed text-ink-2">{q.trecho_apostila}</p>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
