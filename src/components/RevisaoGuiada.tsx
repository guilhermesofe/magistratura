import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Check, Landmark, PenLine, Plus, Timer, X } from "lucide-react";
import { openPath } from "@tauri-apps/plugin-opener";
import { caminhoArquivo, lerArquivo, listarArquivos, type Arquivo } from "../db";
import { tipoDeRevisao } from "../ciclo";
import { guardarEsquecidos, registrarRevisaoCiclo, type AulaCiclo } from "../cicloDb";
import { anotarErro, resumoErros } from "../errosDb";
import { novosRestantes } from "../erros";
import Leitor from "./Leitor";

type Passo = "escrever" | "conferir" | "esqueci" | "fim";
const MIN = { escrever: 10, conferir: 10 } as const;

/** Revisão guiada de uma aula: escrever no papel sem olhar → conferir com a apostila → anotar o que esqueceu → lembrei bem/pouco. */
export default function RevisaoGuiada({ aula, onFechar, onErro }: {
  aula: AulaCiclo; onFechar: (feito: boolean) => void; onErro: (e: string) => void;
}) {
  const tipo = tipoDeRevisao(aula.etapa);
  const [passo, setPasso] = useState<Passo>(tipo.folha ? "escrever" : "conferir");
  const [inicio, setInicio] = useState(Date.now());
  const [agora, setAgora] = useState(Date.now());
  const [linhas, setLinhas] = useState<{ errei: string; certo: string }[]>([{ errei: "", certo: "" }]);
  const [cabem, setCabem] = useState(5);
  const [resultado, setResultado] = useState<string | null>(null);
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { resumoErros().then((r) => setCabem(novosRestantes(r.criadosHoje))).catch(() => {}); }, []);

  const ir = (p: Passo) => { setPasso(p); setInicio(Date.now()); };
  const limite = passo === "escrever" ? MIN.escrever : passo === "conferir" ? MIN.conferir : 0;
  const seg = Math.floor((agora - inicio) / 1000);
  const resto = limite * 60 - seg;
  const relogio = limite ? `${resto < 0 ? "+" : ""}${String(Math.floor(Math.abs(resto) / 60)).padStart(2, "0")}:${String(Math.abs(resto) % 60).padStart(2, "0")}` : "";

  const abrirApostila = async () => {
    try {
      const arq = (await listarArquivos(aula.item_id)).find((a) => a.tipo === "apostila") ?? (await listarArquivos(aula.item_id))[0];
      if (!arq) return onErro("Esta aula ainda não tem apostila no Prumo. Abra pelo G7.");
      await openPath(await caminhoArquivo(arq));
    } catch (e) { onErro(String(e)); }
  };

  const terminar = async (bem: boolean) => {
    try {
      const validas = linhas.filter((l) => l.errei.trim());
      await guardarEsquecidos(aula.item_id, validas.map((l) => (l.certo.trim() ? `${l.errei.trim()} → ${l.certo.trim()}` : l.errei.trim())));
      for (const l of validas.filter((l) => l.certo.trim()).slice(0, cabem)) {
        await anotarErro({ disciplina: aula.materia, pergunta: l.errei, regra: l.certo, motivo: "regra", origem: `Revisão · ${aula.curso} · aula ${aula.aula}` });
      }
      const r = await registrarRevisaoCiclo(aula, bem);
      setResultado(r.proxima.split("-").reverse().join("/"));
      setPasso("fim");
    } catch (e) { onErro(String(e)); }
  };

  // Apostila no Leitor do Prumo: notas e galeria de obras ao lado do texto
  const [noLeitor, setNoLeitor] = useState<Arquivo | null>(null);
  const abrirNoLeitor = async () => {
    try {
      const todos = await listarArquivos(aula.item_id);
      const arq = todos.find((a) => a.tipo === "apostila") ?? todos[0];
      if (!arq) return onErro("Esta aula ainda não tem apostila no Prumo. Abra pelo G7.");
      setNoLeitor(arq);
    } catch (e) { onErro(String(e)); }
  };
  const carregarLeitor = useCallback(() => (noLeitor ? lerArquivo(noLeitor) : Promise.reject("nenhuma apostila")), [noLeitor]);

  const campo = "w-full rounded-md border border-line bg-paper px-3 py-2 text-[13.5px] outline-none focus:border-brass";

  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
      <div className="w-[min(680px,100%)] rounded-xl border border-line bg-surface p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <div className="eyebrow">{aula.materia} · {aula.curso} · aula {aula.aula} · {tipo.nome}</div>
            <h2 className="mt-1 font-display text-[24px] leading-tight">{aula.titulo.replace(/^Aula \d+ · /, "")}</h2>
          </div>
          <button onClick={() => onFechar(passo === "fim")} title="Fechar" className="text-ink-3 hover:text-ink"><X size={18} /></button>
        </div>

        <ol className="mt-4 flex gap-1.5 text-[11.5px]">
          {(tipo.folha ? ["escrever", "conferir", "esqueci"] : ["conferir", "esqueci"]).map((p, i) => (
            <li key={p} className={`flex-1 rounded-full px-2 py-1 text-center ${passo === p ? "bg-ink text-paper" : "bg-sunken text-ink-3"}`}>
              {i + 1}. {p === "escrever" ? "Escrever no papel" : p === "conferir" ? (tipo.folha ? "Conferir" : "Apostila") : "O que esqueci"}
            </li>
          ))}
        </ol>

        {passo === "escrever" && (
          <div className="mt-6 text-center">
            <PenLine size={30} className="mx-auto text-brass" />
            <p className="mt-3 text-[16px]">Pegue uma folha. Escreva o título no topo e <b>tudo o que lembrar</b>, sem olhar nada.</p>
            <p className="mt-1 text-[13px] text-ink-3">Travou? Espere alguns segundos tentando puxar da memória. É esse esforço que fixa.</p>
            <div className={`mt-5 font-display text-[44px] tabular-nums ${resto < 0 ? "text-brass" : ""}`}>{relogio}</div>
            <button onClick={() => ir("conferir")} className="mt-4 rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Terminei de escrever</button>
          </div>
        )}

        {passo === "conferir" && (
          <div className="mt-6 text-center">
            {tipo.folha ? (
              <>
                <BookOpen size={30} className="mx-auto text-brass" />
                <p className="mt-3 text-[16px]">Abra a apostila e confira com <b>caneta de outra cor</b>: o que acertou, o que errou e o que faltou.</p>
                <div className={`mt-5 font-display text-[44px] tabular-nums ${resto < 0 ? "text-brass" : ""}`}>{relogio}</div>
                <div className="mt-4 flex justify-center gap-2">
                  <button onClick={abrirApostila} className="flex items-center gap-1.5 rounded-md border border-line px-3.5 py-2.5 text-[14px] hover:border-brass"><BookOpen size={15} /> Abrir apostila</button>
                  <button onClick={() => ir("esqueci")} className="rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Conferi</button>
                </div>
              </>
            ) : (
              <>
                <Landmark size={30} className="mx-auto text-brass" />
                <p className="mt-3 text-[16px]">Passe pela apostila desta aula, com as notas e a galeria de obras ao lado do texto.</p>
                <div className="mt-4 flex justify-center gap-2">
                  <button onClick={abrirNoLeitor} className="flex items-center gap-1.5 rounded-md border border-line px-3.5 py-2.5 text-[14px] hover:border-brass"><BookOpen size={15} /> Abrir apostila</button>
                  <button onClick={() => ir("esqueci")} className="rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Feito</button>
                </div>
              </>
            )}
          </div>
        )}

        {passo === "esqueci" && (
          <div className="mt-6">
            <p className="text-[15px]">O que você <b>esqueceu ou errou</b>? Uma linha para cada. Com a regra certa preenchida, vira cartão no Caderno de erros{cabem ? ` (cabem ${cabem} hoje)` : " (limite de hoje atingido: fica só anotado)"}.</p>
            <div className="mt-3 grid gap-2">
              {linhas.map((l, i) => (
                <div key={i} className="grid gap-2 sm:grid-cols-2">
                  <input className={campo} placeholder="O que esqueci (ex.: prazo de resgate dos títulos)" value={l.errei}
                    onChange={(e) => setLinhas(linhas.map((x, j) => (j === i ? { ...x, errei: e.target.value } : x)))} />
                  <input className={campo} placeholder="O certo (ex.: até 10 anos, art. 182 §4º III)" value={l.certo}
                    onChange={(e) => setLinhas(linhas.map((x, j) => (j === i ? { ...x, certo: e.target.value } : x)))} />
                </div>
              ))}
              <button onClick={() => setLinhas([...linhas, { errei: "", certo: "" }])} className="flex items-center gap-1 justify-self-start text-[13px] text-ink-3 hover:text-ink"><Plus size={14} /> mais uma linha</button>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => terminar(false)} className="rounded-md border border-line px-4 py-2.5 text-[14px]">Lembrei pouco</button>
              <button onClick={() => terminar(true)} className="flex items-center gap-1.5 rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink"><Check size={15} /> Lembrei bem</button>
            </div>
          </div>
        )}

        {passo === "fim" && (
          <div className="mt-6 text-center">
            <Check size={30} className="mx-auto text-brass" />
            <p className="mt-3 text-[16px]">Revisão feita. Próxima desta aula: <b>{resultado}</b>.</p>
            <button onClick={() => onFechar(true)} className="mt-4 rounded-md bg-brand px-4 py-2.5 text-[14px] font-semibold text-brand-ink">Próxima aula</button>
          </div>
        )}

        {(passo === "escrever" || passo === "conferir") && <p className="mt-6 flex items-center justify-center gap-1 text-[12px] text-ink-3"><Timer size={12} /> O tempo é só um guia: passou, termine com calma.</p>}
      </div>
      {noLeitor && (
        <Leitor arquivo={noLeitor} titulo={`${aula.materia} · ${aula.curso} · Aula ${aula.aula}`} carregar={carregarLeitor} paineisIniciais={[]} onFechar={() => setNoLeitor(null)} />
      )}
    </div>,
    document.body,
  );
}
