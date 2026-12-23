import { useCallback, useEffect, useState } from "react";
import { ArrowRight, BookOpen, Check, ListChecks } from "lucide-react";
import { concluirInedita, lerArquivo, lerPreferencia, listarPdfsDaBiblioteca, aulaDoDia, proximaAulaNova, salvarPreferencia, listarAulas, anotacoesDoItem, type PdfDaBiblioteca, type ProximaAula } from "../db";
import { registrarFoco } from "../vidaDb";
import { dataLocal } from "../sm2";
import { abrirVadeMecum } from "./BotaoVadeMecum";
import { abrirSite, SITES } from "../sites";
import Leitor from "./Leitor";
import QuestoesDaSessao from "./QuestoesDaSessao";

/** Aula nova em 2 passos: 1) leitura da apostila; 2) questões sobre a apostila lida. */
export const BLOCOS = 2;

/** Aula nova do dia: ler a apostila (sem vídeo) e responder as questões sobre ela. */
export default function BlocosAula({ onErro, onCompleta, onOutra }: { onErro: (e: string) => void; onCompleta?: () => void; onOutra?: () => void }) {
  const [curso, setCurso] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    lerPreferencia("aula.semana").then((v) => setCurso((JSON.parse(v ?? "{}") as Record<string, string>)[String(new Date().getDay())] ?? null)).catch(() => setCurso(null));
  }, []);
  const [proxima, setProxima] = useState<ProximaAula | null>(null);
  useEffect(() => { if (curso !== undefined) aulaDoDia(curso).then(setProxima).catch(() => setProxima(null)); }, [curso]);

  // Outra aula: qualquer uma, fora da ordem do dia
  const [aulas, setAulas] = useState<Awaited<ReturnType<typeof listarAulas>> | null>(null);
  const [buscaAula, setBuscaAula] = useState("");
  const abrirLista = () => listarAulas().then((l) => { setBuscaAula(""); setAulas(l); }).catch((e) => onErro(String(e)));
  const [jaVista, setJaVista] = useState(false);
  const escolher = (a: ProximaAula & { vista?: number }) => { setJaVista(!!a.vista); setAulas(null); setApostila(null); setPdfs(null); setFicha(null); setInicio(null); setFeitos(0); setProxima(a); };

  // Ficha da aula: as anotações presas a ela (doutrina, resumos)
  const [ficha, setFicha] = useState<{ id: number; tipo: string; texto: string }[] | null>(null);
  const verFicha = () => { if (ficha) { setFicha(null); return; } if (proxima) anotacoesDoItem(proxima.id).then(setFicha).catch((e) => onErro(String(e))); };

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
      const jaHoje = Number(await lerPreferencia(chaveDia)) || 0;
      await salvarPreferencia(chaveDia, String(Math.max(n, jaHoje))); // começar outra aula não desfaz a de hoje
      if (chaveAula) await salvarPreferencia(chaveAula, String(n));
      // Questões feitas: aula concluída (Data Zero) e a 1ª revisão fica agendada
      if (proxima && !jaVista && n >= BLOCOS && feitos < BLOCOS) await concluirInedita(proxima.id);
      if (n >= BLOCOS && feitos < BLOCOS) onCompleta?.();
    } catch (e) { onErro(String(e)); }
  };

  // Aula completa: oferece a próxima, na ordem do estudo e na mesma matéria
  const [mais, setMais] = useState(false);
  const [seguintes, setSeguintes] = useState<ProximaAula[]>([]);
  useEffect(() => {
    setSeguintes([]); if (feitos < BLOCOS || !proxima) return; let vivo = true;
    Promise.all([proximaAulaNova(proxima.curso === "Intensivo II" ? "Intensivo II" : "Complementares", proxima.id), listarAulas()]).then(([ordem, todas]) => {
      const mesma = todas.filter((a) => !a.vista && a.materia_id === proxima.materia_id && a.curso === proxima.curso && a.aula > proxima.aula).sort((a, b) => a.aula - b.aula)[0];
      if (vivo) setSeguintes([ordem, mesma].filter((a, i, l): a is ProximaAula => !!a && l.findIndex((x) => x?.id === a.id) === i));
    }).catch((e) => onErro(String(e)));
    return () => { vivo = false; };
  }, [feitos, proxima]); // eslint-disable-line react-hooks/exhaustive-deps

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

  if (!curso && !proxima) return (
    <section className="mb-8">
      <button onClick={abrirLista} className="rounded-md border border-line px-3 py-2 text-[13px] text-ink-2 hover:border-brass">Abrir uma aula</button>
      {aulas && <ListaAulas aulas={aulas} busca={buscaAula} setBusca={setBuscaAula} escolher={escolher} />}
    </section>
  );
  const terminou = feitos >= BLOCOS;
  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        {feitos === 0 ? <BookOpen size={26} className="shrink-0 text-brass" /> : <ListChecks size={26} className="shrink-0 text-brass" />}
        <div className="min-w-0 flex-1">
          <div className="eyebrow">{jaVista ? "Aula já vista" : "Aula nova"} · {proxima ? (proxima.curso === "Intensivo II" ? "Intensivo II" : "Complementares") : curso}</div>
          <h2 className="mt-1 font-display text-[22px]">
            {terminou ? "Aula completa" : feitos === 0 ? "Leia a apostila" : "Questões da apostila lida"}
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

      {terminou && seguintes.length > 0 && (
        <div className="mt-4 grid gap-2">
          {seguintes.map((a, i) => (
            <button key={a.id} onClick={() => { escolher(a); onOutra?.(); }} className={`flex items-center gap-2 rounded-md px-4 py-3 text-left text-[14px] ${i ? "border border-line text-ink-2 hover:border-brass" : "bg-brand font-semibold text-brand-ink"}`}>
              <span className="min-w-0 flex-1 truncate">{i ? "Continuar na mesma matéria" : "Ir para a próxima aula"}: {a.materia} · Aula {a.aula}</span><ArrowRight size={16} className="shrink-0" />
            </button>
          ))}
        </div>
      )}

      {aulas && <ListaAulas aulas={aulas} busca={buscaAula} setBusca={setBuscaAula} escolher={escolher} />}

      {ficha && (
        <div className="mt-3 max-h-[50vh] overflow-auto rounded-md border border-line bg-paper px-4 py-3 text-[13.5px]">
          {ficha.length === 0 ? <div className="text-ink-3">Esta aula ainda não tem anotações.</div>
            : ficha.map((n) => <div key={n.id} className="mb-3 whitespace-pre-wrap border-b border-line pb-3 last:border-0">{n.texto.replace(/\n?🔎.*$/s, "")}</div>)}
        </div>
      )}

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
          carregar={carregarApostila} paineisIniciais={[]} aoFim={feitos === 0 && proxima?.id === apostila.item_id ? { rotulo: "Terminei a leitura: ir para as questões", fazer: terminarLeitura } : undefined} onFechar={() => setApostila(null)} />
      )}

      {feitos === 1 && proxima && (
        <QuestoesDaSessao itemId={proxima.id} materiaId={proxima.materia_id} inedita onPendentes={onPendentes} onErro={onErro} />
      )}

      <div className="mt-3 flex flex-wrap gap-2 text-[12.5px]">
        {[
          { rotulo: "Escolher outra aula", fazer: aulas ? () => setAulas(null) : abrirLista },
          ...(!mais ? [{ rotulo: "Mais…", fazer: () => setMais(true) }] : [
          ...(feitos > 0 ? [{ rotulo: "← Voltar à leitura", fazer: () => salvar(0) }] : []),
          { rotulo: ficha ? "Fechar a ficha" : "Ficha da aula", fazer: verFicha },
          ...(feitos !== 1 && proxima ? [{ rotulo: "Questões", fazer: () => salvar(1) }] : []),
          { rotulo: "Vade Mecum", fazer: () => abrirVadeMecum() },
          { rotulo: "Dizer o Direito", fazer: () => abrirSite("dizer", SITES.dizer.inicio).catch((e) => onErro(String(e))) }]),
        ].map((b) => (
          <button key={b.rotulo} onClick={b.fazer} className="rounded-md border border-line px-2.5 py-1.5 text-ink-2 hover:border-brass hover:text-ink">{b.rotulo}</button>
        ))}
      </div>
    </section>
  );
}

const semAcento = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function ListaAulas({ aulas, busca, setBusca, escolher }: {
  aulas: (ProximaAula & { vista: number; questoes: number })[]; busca: string; setBusca: (s: string) => void; escolher: (a: ProximaAula) => void;
}) {
  const t = semAcento(busca.trim());
  const lista = aulas.filter((a) => !t || t.split(/\s+/).every((w) => semAcento(`${a.materia} ${a.curso} aula ${a.aula} ${a.titulo}`).includes(w)));
  return (
    <div className="mt-3 max-h-[50vh] overflow-auto rounded-md border border-line bg-surface px-4 py-2 text-[13px]">
      <input autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Matéria, curso ou número da aula"
        className="mb-2 w-full rounded-md border border-line bg-paper px-2 py-1.5" />
      {lista.slice(0, 300).map((a) => (
        <button key={a.id} onClick={() => escolher(a)} className="flex w-full items-center gap-2 rounded px-2 py-1 text-left hover:bg-sunken">
          <span className={`h-2 w-2 shrink-0 rounded-full ${a.vista ? "bg-brass" : "bg-sunken"}`} title={a.vista ? "vista" : "pendente"} />
          <span className="flex-1">{a.materia} · {a.curso === "Intensivo II" ? "Intensivo II" : a.curso} · Aula {a.aula}{a.titulo && !/^aula\s*\d+$/i.test(a.titulo.trim()) ? ` · ${a.titulo}` : ""}</span>
          {a.questoes > 0 && <span className="text-[11.5px] text-ink-3">{a.questoes} questões</span>}
        </button>
      ))}
    </div>
  );
}
