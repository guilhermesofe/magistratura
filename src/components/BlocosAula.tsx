import { useCallback, useEffect, useState } from "react";
import { BookOpen, Check, ListChecks } from "lucide-react";
import { concluirInedita, lerArquivo, lerPreferencia, listarPdfsDaBiblioteca, aulaDoDia, salvarPreferencia, type PdfDaBiblioteca, type ProximaAula } from "../db";
import { registrarFoco } from "../vidaDb";
import { dataLocal } from "../sm2";
import { abrirVadeMecum } from "./BotaoVadeMecum";
import { abrirSite, SITES } from "../sites";
import Leitor from "./Leitor";
import QuestoesDaSessao from "./QuestoesDaSessao";

/** Aula nova em 2 passos: 1) leitura da apostila; 2) questões sobre a apostila lida. */
export const BLOCOS = 2;

/** Aula nova do dia: ler a apostila (sem vídeo) e responder as questões sobre ela. */
export default function BlocosAula({ onErro }: { onErro: (e: string) => void }) {
  const [curso, setCurso] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    lerPreferencia("aula.semana").then((v) => setCurso((JSON.parse(v ?? "{}") as Record<string, string>)[String(new Date().getDay())] ?? null)).catch(() => setCurso(null));
  }, []);
  const [proxima, setProxima] = useState<ProximaAula | null>(null);
  useEffect(() => { if (curso !== undefined) aulaDoDia(curso).then(setProxima).catch(() => setProxima(null)); }, [curso]);

  // Passo da aula: guardado na aula (continua no outro dia) e no dia (o "Agora" sabe se terminou)
  const chaveDia = `aula.leitura.${dataLocal()}`;
  const chaveAula = proxima ? `aula.leitura.item.${proxima.id}` : null;
  const [feitos, setFeitos] = useState(0);
  useEffect(() => {
    if (!chaveAula) return;
    lerPreferencia(chaveAula).then((v) => setFeitos(Number(v) || 0)).catch((e) => onErro(String(e)));
  }, [chaveAula]);
  const salvar = async (n: number) => {
    setFeitos(n);
    try {
      await salvarPreferencia(chaveDia, String(n));
      if (chaveAula) await salvarPreferencia(chaveAula, String(n));
      // Questões feitas: aula concluída (Data Zero) e a 1ª revisão fica agendada
      if (proxima && n >= BLOCOS && feitos < BLOCOS) await concluirInedita(proxima.id);
    } catch (e) { onErro(String(e)); }
  };

  // Apostila da aula: abre direto a do item; se não houver, a lista para escolher
  const [pdfs, setPdfs] = useState<PdfDaBiblioteca[] | null>(null);
  const [busca, setBusca] = useState("");
  const [apostila, setApostila] = useState<PdfDaBiblioteca | null>(null);
  const [inicio, setInicio] = useState<number | null>(null);
  const abrirApostila = async () => {
    try {
      const todos = await listarPdfsDaBiblioteca();
      const daAula = todos.filter((a) => proxima && a.item_id === proxima.id).sort((a, b) => Number(b.tipo === "apostila") - Number(a.tipo === "apostila"))[0];
      if (daAula) { setApostila(daAula); setInicio((t) => t ?? Date.now()); return; }
      const porAula = new Map<number, PdfDaBiblioteca>();
      for (const a of todos) { const j = porAula.get(a.item_id); if (!j || (a.tipo === "apostila" && j.tipo !== "apostila")) porAula.set(a.item_id, a); }
      setBusca(""); setPdfs([...porAula.values()]);
    } catch (e) { onErro(String(e)); }
  };
  const carregarApostila = useCallback(() => (apostila ? lerArquivo(apostila) : Promise.reject("nenhuma apostila")), [apostila]);
  const terminarLeitura = async () => {
    if (inicio) registrarFoco(Math.max(1, Math.round((Date.now() - inicio) / 60000))).catch(() => {});
    setApostila(null); await salvar(1);
  };
  const [pendentes, setPendentes] = useState(0);
  const onPendentes = useCallback((n: number) => setPendentes(n), []);

  if (!curso && !proxima) return null; // hoje não é dia de aula nova
  const terminou = feitos >= BLOCOS;
  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        {feitos === 0 ? <BookOpen size={26} className="shrink-0 text-brass" /> : <ListChecks size={26} className="shrink-0 text-brass" />}
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Aula nova · {proxima ? (proxima.curso === "Intensivo II" ? "Intensivo II" : "Complementares") : curso} · leitura da apostila e questões</div>
          <h2 className="mt-1 font-display text-[22px]">
            {terminou ? "Aula completa. Agora: anotar 3 ideias." : feitos === 0 ? "Leia a apostila" : "Questões da apostila lida"}
          </h2>
          {proxima && (
            <p className="mt-1 text-[14.5px] text-ink">
              <b>{proxima.materia}</b>{proxima.curso !== proxima.materia && proxima.curso !== curso ? ` · ${proxima.curso}` : ""} · Aula {proxima.aula}
              {proxima.titulo && !/^aula\s*\d+$/i.test(proxima.titulo.trim()) ? <span className="text-ink-3"> · {proxima.titulo}</span> : null}
            </p>
          )}
        </div>
        {!terminou && feitos === 0 && (
          <div className="flex gap-2">
            <button onClick={abrirApostila} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink"><BookOpen size={14} /> Abrir a apostila</button>
            <button onClick={terminarLeitura} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-[13px] text-ink-2 hover:border-brass"><Check size={14} /> Terminei a leitura</button>
          </div>
        )}
        {!terminou && feitos === 1 && (
          <button onClick={() => salvar(2)} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink">
            <Check size={14} /> {pendentes ? `Concluir (faltam ${pendentes})` : "Concluir a aula"}
          </button>
        )}
      </div>

      {pdfs && (
        <div className="mt-3 max-h-[50vh] overflow-auto rounded-md border border-line bg-surface px-4 py-2 text-[13px]">
          <input autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Qual apostila? Digite a matéria ou o tema"
            className="mb-2 w-full rounded-md border border-line bg-paper px-2 py-1.5" />
          {pdfs.length === 0 && <div className="text-ink-3">Nenhuma apostila em PDF na biblioteca.</div>}
          {pdfs.filter((a) => { const t = busca.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
            return !t || t.split(/\s+/).every((w) => [a.materia, a.curso, a.titulo, a.aula].join(" ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().includes(w)); })
            .map((a) => (
              <button key={a.id} onClick={() => { setPdfs(null); setApostila(a); setInicio((t) => t ?? Date.now()); }} className="block w-full rounded px-2 py-1 text-left hover:bg-sunken">
                {[a.materia, a.curso, a.aula != null ? `Aula ${a.aula}` : null, a.titulo].filter(Boolean).join(" · ")}
              </button>
            ))}
        </div>
      )}

      {apostila && (
        <Leitor arquivo={apostila} titulo={[apostila.materia, apostila.curso, apostila.aula != null ? `Aula ${apostila.aula}` : null, apostila.titulo].filter(Boolean).join(" · ")}
          carregar={carregarApostila} paineisIniciais={[]} onFechar={() => setApostila(null)} />
      )}

      {feitos === 1 && proxima && (
        <QuestoesDaSessao itemId={proxima.id} materiaId={proxima.materia_id} inedita onPendentes={onPendentes} onErro={onErro} />
      )}

      <div className="mt-3 flex flex-wrap gap-2 text-[12.5px]">
        {[
          ...(feitos > 0 ? [{ rotulo: "← Voltar à leitura", fazer: () => salvar(0) }] : []),
          { rotulo: "Vade Mecum", fazer: () => abrirVadeMecum() },
          { rotulo: "Dizer o Direito", fazer: () => abrirSite("dizer", SITES.dizer.inicio).catch((e) => onErro(String(e))) },
        ].map((b) => (
          <button key={b.rotulo} onClick={b.fazer} className="rounded-md border border-line px-2.5 py-1.5 text-ink-2 hover:border-brass hover:text-ink">{b.rotulo}</button>
        ))}
      </div>
      <div className="mt-4 flex gap-2">
        {["Leitura", "Questões"].map((r, i) => (
          <div key={r} title={r} className={`h-2.5 flex-1 rounded-full ${i < feitos ? "bg-brass" : "bg-sunken"}`} />
        ))}
      </div>
    </section>
  );
}
