import { useEffect, useState } from "react";
import { BookOpen, Check, Layers, Timer } from "lucide-react";
import { folhasDoItem, salvarCartao, salvarFolha, type Folha } from "../db";

const MINUTOS = 10;

/**
 * Folha em branco: 10 min escrevendo tudo o que lembra, sem a apostila; depois, com a apostila,
 * completa o que faltou (em outra cor). Cada linha do que faltou pode virar flashcard.
 */
export default function FolhaEmBranco({ itemId, onErro }: { itemId: number; onErro: (e: string) => void }) {
  const [anteriores, setAnteriores] = useState<Folha[]>([]);
  const [fase, setFase] = useState<"escrever" | "completar" | "pronta">("escrever");
  const [lembrado, setLembrado] = useState("");
  const [faltou, setFaltou] = useState("");
  const [id, setId] = useState<number | undefined>();
  const [segundos, setSegundos] = useState(0);
  const [viraram, setViraram] = useState<string[]>([]);
  useEffect(() => { folhasDoItem(itemId).then(setAnteriores).catch(() => {}); }, [itemId]);
  useEffect(() => {
    if (fase !== "escrever" || !lembrado) return;
    const t = setInterval(() => setSegundos((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [fase, !lembrado]);
  const restante = MINUTOS * 60 - segundos;

  async function gravar(proxima: typeof fase) {
    try { setId(await salvarFolha({ id, item_id: itemId, lembrado, faltou })); setFase(proxima); } catch (e) { onErro(String(e)); }
  }
  async function virarCartao(linha: string) {
    try { await salvarCartao({ item_id: itemId, frente: `Complete: ${linha.slice(0, 60)}${linha.length > 60 ? "…" : ""}`, verso: linha }); setViraram((v) => [...v, linha]); }
    catch (e) { onErro(String(e)); }
  }
  const campo = "w-full resize-y rounded-md border p-3 text-[14.5px] leading-relaxed outline-none";

  return (
    <div className="mt-4">
      {fase === "escrever" && (
        <>
          <div className="mb-2 flex items-center gap-2 text-[12.5px] text-ink-3">
            <Timer size={13} className="text-brass" />
            <span className={`num font-semibold ${restante <= 0 ? "text-brass" : ""}`}>
              {restante > 0 ? `${String(Math.floor(restante / 60)).padStart(2, "0")}:${String(restante % 60).padStart(2, "0")}` : "Tempo!"}
            </span>
            {lembrado ? "Feche a apostila e escreva tudo o que lembrar." : "O cronômetro começa quando você escrever a primeira letra."}
          </div>
          <textarea rows={12} value={lembrado} onChange={(e) => setLembrado(e.target.value)} placeholder="Tudo o que você lembra desta aula: conceitos, requisitos, prazos, exceções, súmulas…"
            className={`${campo} border-line bg-paper focus:border-brass`} />
          <button disabled={!lembrado.trim()} onClick={() => gravar("completar")}
            className="mt-2 flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40">
            <BookOpen size={14} /> Abrir a apostila e completar
          </button>
        </>
      )}
      {fase !== "escrever" && (
        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <div className="eyebrow mb-1.5">O que você lembrou</div>
            <div className="whitespace-pre-wrap rounded-md border border-line bg-surface p-3 text-[14px] leading-relaxed">{lembrado}</div>
          </div>
          <div>
            <div className="eyebrow mb-1.5 text-q1">O que faltou ou estava errado (uma ideia por linha)</div>
            {fase === "completar" ? (
              <>
                <textarea autoFocus rows={10} value={faltou} onChange={(e) => setFaltou(e.target.value)} placeholder="Com a apostila aberta, anote aqui o que não veio à memória…"
                  className={`${campo} border-q1/40 bg-q1/5 text-q1 focus:border-q1`} />
                <button onClick={() => gravar("pronta")} className="mt-2 flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink"><Check size={14} /> Salvar folha</button>
              </>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {faltou.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => (
                  <li key={l} className="flex items-start gap-2 rounded-md bg-q1/5 px-3 py-2 text-[13.5px] text-q1">
                    <span className="flex-1">{l}</span>
                    {viraram.includes(l)
                      ? <span className="shrink-0 text-[12px] text-q4">virou cartão</span>
                      : <button onClick={() => virarCartao(l)} className="flex shrink-0 items-center gap-1 text-[12px] text-ink-2 hover:text-ink"><Layers size={12} /> Virar flashcard</button>}
                  </li>
                ))}
                {!faltou.trim() && <li className="text-[13px] text-q4">Nada faltou. Excelente.</li>}
              </ul>
            )}
          </div>
        </div>
      )}
      {anteriores.length > 0 && (
        <details className="mt-4 text-[13px]">
          <summary className="cursor-pointer text-ink-3 hover:text-ink">Folhas anteriores desta aula ({anteriores.length}): compare o que melhorou</summary>
          {anteriores.map((f) => (
            <div key={f.id} className="mt-2 rounded-md border border-line p-3">
              <div className="text-[11.5px] text-ink-3">{f.criado_em.slice(0, 10).split("-").reverse().join("/")}</div>
              {f.faltou && <p className="mt-1 whitespace-pre-wrap text-q1">Faltou: {f.faltou}</p>}
            </div>
          ))}
        </details>
      )}
    </div>
  );
}
