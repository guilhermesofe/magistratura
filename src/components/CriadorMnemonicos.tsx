import { useEffect, useState } from "react";
import { Check, Pencil, Plus, Sparkles, Trash2, X } from "lucide-react";
import { excluirMeuMnemonico, meusMnemonicos, mnemonicosDoItem, responderMeuMnemonico, salvarMeuMnemonico, type MeuMnemonico, type Mnemonico } from "../db";
import { conferirFrase, corrigirLista, sugerirSigla } from "../mnemonico";
import { CartaoMnemonico } from "./Mnemonicos";

type Rascunho = Omit<MeuMnemonico, "id" | "acertos" | "erros" | "item_id"> & { id?: number };
const VAZIO: Rascunho = { tema: "", itens: [], tecnica: "sigla", criacao: "", dispositivo: null };

const DICA = {
  sigla: "Junte as iniciais (ou as primeiras sílabas) dos itens numa palavra que dê para falar.",
  frase: "Crie uma frase absurda em que cada palavra comece com a letra de um item, na ordem.",
  imagem: "Imagine uma cena exagerada, em movimento, com um objeto para cada item, num lugar que você conhece bem (ex.: os cômodos da sua casa).",
};

/**
 * Mnemônicos: você cria a sigla, a frase ou a imagem para as listas e prazos da aula
 * e, nas revisões, testa "complete a lista" de memória.
 */
export default function CriadorMnemonicos({ itemId, onErro }: { itemId: number; onErro: (e: string) => void }) {
  const [meus, setMeus] = useState<MeuMnemonico[] | null>(null);
  const [prontos, setProntos] = useState<Mnemonico[]>([]);
  const [modo, setModo] = useState<"testar" | "criar">("testar");
  const [rascunho, setRascunho] = useState<Rascunho | null>(null);
  const carregar = () => meusMnemonicos(itemId).then((l) => { setMeus(l); if (!l.length) setModo("criar"); }).catch((e) => onErro(String(e)));
  useEffect(() => {
    carregar();
    mnemonicosDoItem(itemId, false).then(setProntos).catch(() => {});
  }, [itemId]);
  if (!meus) return null;

  const aba = (m: typeof modo, rotulo: string) => (
    <button onClick={() => setModo(m)} className={`px-3 py-1 text-[12.5px] ${modo === m ? "bg-ink text-paper" : "text-ink-3 hover:text-ink"}`}>{rotulo}</button>
  );
  return (
    <div className="mt-4">
      <span className="inline-flex overflow-hidden rounded-md border border-line">{aba("testar", `Complete a lista (${meus.length})`)}{aba("criar", "Criar e editar")}</span>
      {modo === "testar" ? (
        meus.length ? <Teste lista={meus} onFim={carregar} />
          : <p className="mt-3 text-[13px] text-ink-3">Crie primeiro um mnemônico para uma lista desta aula.</p>
      ) : (
        <div className="mt-3 flex flex-col gap-2">
          {rascunho ? <Editor r={rascunho} onSalvar={async (r) => {
            try { await salvarMeuMnemonico({ ...r, item_id: itemId }); setRascunho(null); await carregar(); } catch (e) { onErro(String(e)); }
          }} onCancelar={() => setRascunho(null)} />
            : <button onClick={() => setRascunho({ ...VAZIO })} className="flex items-center justify-center gap-1.5 rounded-md border border-dashed border-line py-2.5 text-[13px] text-ink-2 hover:border-brass hover:text-ink"><Plus size={14} /> Novo mnemônico</button>}
          {meus.map((m) => (
            <div key={m.id} className="flex items-start gap-3 rounded-md border border-line bg-surface px-3 py-2.5 text-[13.5px]">
              <div className="min-w-0 flex-1">
                <div className="text-ink-3">{m.tema}</div>
                <div className="font-display text-[19px] text-brass">{m.criacao}</div>
                <div className="text-[12.5px] text-ink-2">{m.itens.join(" · ")}</div>
              </div>
              <span className="num shrink-0 text-[11.5px] text-ink-3">{m.acertos}✓ {m.erros}✗</span>
              <button onClick={() => setRascunho(m)} aria-label="Editar" className="text-ink-3 hover:text-ink"><Pencil size={13} /></button>
              <button onClick={() => excluirMeuMnemonico(m.id).then(carregar)} aria-label="Excluir" className="text-ink-3 hover:text-q1"><Trash2 size={13} /></button>
            </div>
          ))}
          {prontos.length > 0 && (
            <>
              <div className="eyebrow mt-3 flex items-center gap-1.5"><Sparkles size={12} className="text-brass" /> Já conhecidos desta aula (para inspirar)</div>
              <div className="grid gap-2 sm:grid-cols-2">{prontos.map((m) => <CartaoMnemonico key={m.id} m={m} />)}</div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Editor({ r: inicial, onSalvar, onCancelar }: { r: Rascunho; onSalvar: (r: Rascunho) => void; onCancelar: () => void }) {
  const [r, setR] = useState(inicial);
  const [textoItens, setTextoItens] = useState(inicial.itens.join("\n"));
  const itens = textoItens.split("\n").map((x) => x.trim()).filter(Boolean);
  const frase = r.tecnica === "frase" ? conferirFrase(r.criacao, itens) : null;
  const campo = "w-full rounded-md border border-line bg-paper px-3 py-2 text-[14px] outline-none focus:border-brass";
  const pronto = r.tema.trim() && itens.length >= 2 && r.criacao.trim() && (!frase || frase.ok);
  return (
    <div className="rounded-md border border-brass/50 bg-surface p-3">
      <input className={campo} placeholder="Tema da lista (ex.: Requisitos da usucapião extraordinária)" value={r.tema} onChange={(e) => setR({ ...r, tema: e.target.value })} />
      <textarea className={`${campo} mt-2`} rows={4} placeholder={"Itens, um por linha, na ordem\nex.: Posse\nmansa e pacífica\n15 anos (10 com moradia)"} value={textoItens} onChange={(e) => setTextoItens(e.target.value)} />
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12.5px]">
        {(["sigla", "frase", "imagem"] as const).map((t) => (
          <button key={t} onClick={() => setR({ ...r, tecnica: t, criacao: t === "sigla" && !r.criacao ? sugerirSigla(itens) : r.criacao })}
            className={`rounded-md border px-2.5 py-1 ${r.tecnica === t ? "border-brass bg-brass/15 text-ink" : "border-line text-ink-2"}`}>{t === "sigla" ? "Sigla" : t === "frase" ? "Frase" : "Imagem"}</button>
        ))}
        {r.tecnica === "sigla" && itens.length > 1 && (
          <span className="ml-1 text-ink-3">sugestões:
            {[sugerirSigla(itens), sugerirSigla(itens, 2)].map((s) => <button key={s} onClick={() => setR({ ...r, criacao: s })} className="ml-1.5 font-semibold text-brass hover:underline">{s}</button>)}
          </span>
        )}
      </div>
      <p className="mt-1.5 text-[12px] text-ink-3">{DICA[r.tecnica]}</p>
      <textarea className={`${campo} mt-1.5`} rows={r.tecnica === "imagem" ? 3 : 1} value={r.criacao} onChange={(e) => setR({ ...r, criacao: e.target.value })}
        placeholder={r.tecnica === "sigla" ? "LIMPE" : r.tecnica === "frase" ? "Lula Ia Montar Pão Escuro" : "Na porta de casa, um juiz gigante…"} />
      {frase && r.criacao.trim() && (
        <p className={`mt-1 text-[12px] ${frase.ok ? "text-q4" : "text-q1"}`}>
          {frase.ok ? "As iniciais batem com os itens." : `As iniciais precisam ser ${frase.esperado}; a frase tem ${frase.obtido || "—"}.`}
        </p>
      )}
      <input className={`${campo} mt-2`} placeholder="Dispositivo (opcional): CC, art. 1.238" value={r.dispositivo ?? ""} onChange={(e) => setR({ ...r, dispositivo: e.target.value || null })} />
      <div className="mt-2 flex justify-end gap-2 text-[12.5px]">
        <button onClick={onCancelar} className="text-ink-3 hover:text-ink">Cancelar</button>
        <button disabled={!pronto} onClick={() => onSalvar({ ...r, itens })} className="rounded-md bg-brand px-3 py-1.5 font-semibold text-brand-ink disabled:opacity-40">Salvar</button>
      </div>
    </div>
  );
}

function Teste({ lista, onFim }: { lista: MeuMnemonico[]; onFim: () => void }) {
  const [k, setK] = useState(0);
  const [respostas, setRespostas] = useState<string[]>([]);
  const [resultado, setResultado] = useState<ReturnType<typeof corrigirLista> | null>(null);
  const m = lista[k];
  useEffect(() => { setRespostas(m ? m.itens.map(() => "") : []); setResultado(null); }, [k, m?.id]);
  if (!m) {
    return (
      <div className="mt-3 rounded-md border border-line bg-surface p-4 text-center text-[13.5px]">
        Todas as listas testadas. <button onClick={() => { setK(0); onFim(); }} className="text-brass hover:underline">Testar de novo</button>
      </div>
    );
  }
  async function conferir() {
    const r = corrigirLista(respostas, m.itens);
    setResultado(r);
    await responderMeuMnemonico(m.id, r.faltaram.length === 0).catch(() => {});
  }
  return (
    <div className="mt-3 rounded-md border border-line bg-surface p-5">
      <div className="num text-[12px] text-ink-3">Lista {k + 1} de {lista.length}</div>
      <div className="mt-1 text-[14px] text-ink-2">{m.tema}</div>
      <div className="font-display text-[24px] text-brass">{m.tecnica === "imagem" ? "Lembre a cena…" : m.criacao}</div>
      {m.tecnica === "imagem" && <p className="text-[12.5px] italic text-ink-3">Percorra a cena de cabeça antes de escrever.</p>}
      <ol className="mt-3 flex flex-col gap-1.5">
        {respostas.map((v, i) => {
          const certo = resultado && corrigirLista([v], m.itens).achados.length > 0;
          return (
            <li key={i} className="flex items-center gap-2">
              <span className="num w-5 text-[12px] text-ink-3">{i + 1}.</span>
              <input value={v} disabled={!!resultado} onChange={(e) => setRespostas(respostas.map((x, j) => (j === i ? e.target.value : x)))}
                className={`flex-1 rounded-md border bg-paper px-3 py-1.5 text-[14px] outline-none focus:border-brass ${resultado ? (certo ? "border-q4" : "border-q1") : "border-line"}`} />
            </li>
          );
        })}
      </ol>
      {!resultado ? (
        <button onClick={conferir} className="mt-3 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink">Conferir</button>
      ) : (
        <div className="mt-3">
          <p className={`flex items-center gap-1.5 text-[13.5px] font-semibold ${resultado.faltaram.length ? "text-q1" : "text-q4"}`}>
            {resultado.faltaram.length ? <X size={15} /> : <Check size={15} />}
            {resultado.faltaram.length ? `Faltou: ${resultado.faltaram.map((i) => m.itens[i]).join(", ")}` : "Lista completa!"}
          </p>
          <p className="mt-1 text-[12.5px] text-ink-3">Lista certa: {m.itens.join(" · ")}{m.dispositivo ? ` (${m.dispositivo})` : ""}{m.tecnica === "imagem" ? ` · Cena: ${m.criacao}` : ""}</p>
          <button onClick={() => setK(k + 1)} className="mt-2 rounded-md border border-line px-3 py-1.5 text-[12.5px] hover:border-brass">Próxima lista</button>
        </div>
      )}
    </div>
  );
}
