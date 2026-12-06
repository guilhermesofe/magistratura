import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Coffee, Pause, Play, PlayCircle, X } from "lucide-react";
import { lerArquivo, lerPreferencia, listarPdfsDaBiblioteca, salvarPreferencia, type PdfDaBiblioteca } from "../db";
import { registrarFoco } from "../vidaDb";
import { dataLocal } from "../sm2";
import PreTeste from "./PreTeste";
import { SiteEmbutido } from "./TelaDividida";
import { salvarCredencial, usuarioSalvo } from "../sites";
import Leitor from "./Leitor";

export const BLOCOS = 5;
export const MIN_BLOCO = 30; // bloco do G7 em velocidade normal
export const MIN_PAUSA = 3;
export const MINIMO = 2;

type Fase = { tipo: "parado" } | { tipo: "bloco" | "pausa"; fim: number; restante?: number };

/** Aula do G7 de manhã: 5 blocos de 30 min com pausas de 3 min. */
export default function BlocosAula({ onErro }: { onErro: (e: string) => void }) {
  const [g7, setG7] = useState(false);
  const [login, setLogin] = useState<{ aberto: boolean; usuario: string; senha: string; salvo: string | null }>({ aberto: false, usuario: "", senha: "", salvo: null });
  // Apostila ao lado do G7: escolhe uma vez (fica lembrada) e abre o leitor com o G7 no quadro ao lado
  const [pdfs, setPdfs] = useState<PdfDaBiblioteca[] | null>(null);
  const [busca, setBusca] = useState("");
  const [apostila, setApostila] = useState<PdfDaBiblioteca | null>(null);
  const escolherApostila = async () => {
    try {
      // Uma linha por aula (a apostila, se houver; senão o 1º PDF da aula)
      const todos = await listarPdfsDaBiblioteca();
      const porAula = new Map<number, PdfDaBiblioteca>();
      for (const a of todos) { const j = porAula.get(a.item_id); if (!j || (a.tipo === "apostila" && j.tipo !== "apostila")) porAula.set(a.item_id, a); }
      setBusca(""); setPdfs([...porAula.values()]);
    } catch (e) { onErro(String(e)); }
  };
  const abrirApostila = (a: PdfDaBiblioteca) => {
    salvarPreferencia("aula.apostila", String(a.id)).catch(() => {});
    setPdfs(null); setG7(false); setApostila(a);
  };
  // Função estável: o relógio do bloco redesenha a tela a cada segundo e, sem isso, a apostila recarregava (piscava)
  const carregarApostila = useCallback(() => (apostila ? lerArquivo(apostila) : Promise.reject("nenhuma apostila")), [apostila]);
  const [ultimaApostila, setUltimaApostila] = useState<number | null>(null);
  useEffect(() => { lerPreferencia("aula.apostila").then((v) => v && setUltimaApostila(Number(v))).catch(() => {}); }, [apostila]);
  const [recarga, setRecarga] = useState(0); // muda a chave do G7 para recriá-lo com o login novo
  useEffect(() => { usuarioSalvo("g7").then((u) => setLogin((l) => ({ ...l, salvo: u }))).catch(() => {}); }, []);
  const salvarLogin = async () => {
    try {
      await salvarCredencial("g7", login.usuario.trim(), login.senha);
      setLogin({ aberto: false, usuario: "", senha: "", salvo: login.usuario.trim() });
      setRecarga((n) => n + 1);
    } catch (e) { onErro(String(e)); }
  };
  const chave = `aula.blocos.${dataLocal()}`;
  const [curso, setCurso] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    lerPreferencia("aula.semana").then((v) => setCurso((JSON.parse(v ?? "{}") as Record<string, string>)[String(new Date().getDay())] ?? null)).catch(() => setCurso(null));
  }, []);
  const [feitos, setFeitos] = useState(0);
  const [fase, setFase] = useState<Fase>({ tipo: "parado" });
  const [agora, setAgora] = useState(Date.now());

  useEffect(() => { lerPreferencia(chave).then((v) => setFeitos(Number(v) || 0)).catch((e) => onErro(String(e))); }, [chave]);
  useEffect(() => { const t = setInterval(() => setAgora(Date.now()), 1000); return () => clearInterval(t); }, []);

  const salvar = async (n: number) => {
    setFeitos(n);
    try { await salvarPreferencia(chave, String(n)); } catch (e) { onErro(String(e)); }
  };
  const concluirBloco = async () => {
    const n = Math.min(BLOCOS, feitos + 1);
    await salvar(n);
    registrarFoco(MIN_BLOCO).catch(() => {});
    setFase(n < BLOCOS ? { tipo: "pausa", fim: Date.now() + MIN_PAUSA * 60000 } : { tipo: "parado" });
  };

  // Tempo acabou
  const rodando = fase.tipo !== "parado" && fase.restante == null;
  const seg = fase.tipo === "parado" ? 0 : Math.max(0, Math.round(((fase.restante ?? fase.fim - agora)) / 1000));
  useEffect(() => {
    if (!rodando || seg > 0) return;
    if (fase.tipo === "bloco") concluirBloco();
    else setFase({ tipo: "parado" });
  }, [rodando, seg]);

  const comecar = () => setFase({ tipo: "bloco", fim: Date.now() + MIN_BLOCO * 60000 });
  const pausar = () => fase.tipo !== "parado" && setFase(fase.restante == null ? { ...fase, restante: fase.fim - Date.now() } : { tipo: fase.tipo, fim: Date.now() + fase.restante });
  const mmss = `${String(Math.floor(seg / 60)).padStart(2, "0")}:${String(seg % 60).padStart(2, "0")}`;
  const terminou = feitos >= BLOCOS;

  if (!curso) return null; // hoje não é dia de aula nova (ter/qui revisão, sáb simulado)
  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <PlayCircle size={26} className="shrink-0 text-brass" />
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Aula do G7 · {curso} · 09h00–11h45 · {MIN_BLOCO} min por bloco, pausa de {MIN_PAUSA}</div>
          <h2 className="mt-1 font-display text-[22px]">
            {terminou ? "Aula completa. Agora: anotar 3 ideias (até 12h)." : <>Bloco <span className="text-brass">{Math.min(feitos + 1, BLOCOS)}</span> de {BLOCOS}</>}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            {feitos >= MINIMO || terminou ? "O dia já conta na sequência." : `Dia ruim? ${MINIMO} blocos já contam.`}
          </p>
        </div>
        {fase.tipo !== "parado" ? (
          <div className="flex items-center gap-2">
            <span className={`flex items-center gap-1.5 font-display text-[28px] tabular-nums ${fase.tipo === "pausa" ? "text-ink-3" : ""}`}>
              {fase.tipo === "pausa" && <Coffee size={18} />}{mmss}
            </span>
            <button onClick={() => setG7(!g7)} title="Abrir o G7 aqui dentro" className="rounded-md border border-line px-3 py-2 text-[13px] text-ink-2 hover:border-brass">{g7 ? "Fechar G7" : "G7"}</button>
            <button onClick={pausar} title={fase.restante == null ? "Pausar" : "Continuar"} className="rounded-md border border-line p-2">{fase.restante == null ? <Pause size={15} /> : <Play size={15} />}</button>
            {fase.tipo === "bloco"
              ? <button onClick={concluirBloco} className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink"><Check size={14} /> Terminei o bloco</button>
              : <button onClick={comecar} className="rounded-md bg-brand px-3 py-2 text-[13px] font-semibold text-brand-ink">Pular pausa</button>}
          </div>
        ) : !terminou && (
          <div className="flex gap-2">
            <button onClick={() => setG7(!g7)} className="rounded-md border border-line px-3 py-2 text-[13px] text-ink-2 hover:border-brass">{g7 ? "Fechar o G7" : "Abrir o G7"}</button>
            <button onClick={comecar} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink"><Play size={14} /> Começar bloco {feitos + 1}</button>
          </div>
        )}
      </div>
      {g7 && createPortal(
        // Modo aula: o G7 ocupa a janela; uma barra fina em cima mantém o relógio do bloco (sem rolagem, nada fica por cima)
        <div className="fixed inset-0 z-50 flex flex-col bg-paper">
          <div className="flex items-center gap-3 border-b border-line px-4 py-2">
            <span className="eyebrow">Bloco {Math.min(feitos + 1, 5)} de 5</span>
            {fase.tipo !== "parado" && (
              <span className={`flex items-center gap-1.5 font-display text-[22px] tabular-nums ${fase.tipo === "pausa" ? "text-ink-3" : ""}`}>
                {fase.tipo === "pausa" && <Coffee size={16} />}{mmss}
              </span>
            )}
            <span className="flex-1" />
            {fase.tipo === "parado" && <button onClick={comecar} className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink"><Play size={13} /> Começar bloco {feitos + 1}</button>}
            {fase.tipo !== "parado" && <button onClick={pausar} title={fase.restante == null ? "Pausar" : "Continuar"} className="rounded-md border border-line p-1.5">{fase.restante == null ? <Pause size={14} /> : <Play size={14} />}</button>}
            {fase.tipo === "bloco" && <button onClick={concluirBloco} className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink"><Check size={13} /> Terminei o bloco</button>}
            {fase.tipo === "pausa" && <button onClick={comecar} className="rounded-md bg-brand px-3 py-1.5 text-[13px] font-semibold text-brand-ink">Pular pausa</button>}
            <button onClick={() => (pdfs ? setPdfs(null) : escolherApostila())} title="Apostila de um lado, G7 do outro"
              className="rounded-md border border-line px-3 py-1.5 text-[13px] text-ink-2">Apostila ao lado</button>
            <button onClick={() => setLogin((l) => ({ ...l, aberto: !l.aberto }))} title={login.salvo ? `Login salvo: ${login.salvo}` : "O Prumo preenche e-mail e senha do G7 sozinho"}
              className="rounded-md border border-line px-3 py-1.5 text-[13px] text-ink-2">{login.salvo ? "Login salvo ✓" : "Salvar login do G7"}</button>
            <button onClick={() => setG7(false)} className="flex items-center gap-1 rounded-md border border-line px-3 py-1.5 text-[13px] text-ink-2"><X size={13} /> Fechar G7</button>
          </div>
          {login.aberto && (
            <form onSubmit={(e) => { e.preventDefault(); salvarLogin(); }} className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-4 py-2 text-[13px]">
              <span className="text-ink-3">Login do G7 (fica guardado no cofre do Windows):</span>
              <input autoFocus value={login.usuario} onChange={(e) => setLogin({ ...login, usuario: e.target.value })} placeholder="e-mail ou CPF" className="rounded-md border border-line bg-paper px-2 py-1" />
              <input type="password" value={login.senha} onChange={(e) => setLogin({ ...login, senha: e.target.value })} placeholder="senha" className="rounded-md border border-line bg-paper px-2 py-1" />
              <button disabled={!login.usuario.trim() || !login.senha} className="rounded-md bg-brand px-3 py-1 font-semibold text-brand-ink disabled:opacity-50">Salvar</button>
            </form>
          )}
          {pdfs && (
            <div className="max-h-[60vh] overflow-auto border-b border-line bg-surface px-4 py-2 text-[13px]">
              <input autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Qual apostila? Digite a matéria ou o tema (fica lembrada)"
                className="mb-2 w-full rounded-md border border-line bg-paper px-2 py-1.5" />
              {pdfs.length === 0 && <div className="text-ink-3">Nenhuma apostila em PDF na biblioteca.</div>}
              {pdfs.filter((a) => { const t = busca.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
                return !t || t.split(/\s+/).every((w) => [a.materia, a.curso, a.titulo, a.aula].join(" ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().includes(w)); })
                .sort((a, b) => Number(b.id === ultimaApostila) - Number(a.id === ultimaApostila)).map((a) => (
                <button key={a.id} onClick={() => abrirApostila(a)} className={`block w-full rounded px-2 py-1 text-left hover:bg-sunken ${a.id === ultimaApostila ? "font-semibold" : ""}`}>
                  {a.id === ultimaApostila && "▶ "}{[a.materia, a.curso, a.aula != null ? `Aula ${a.aula}` : null, a.titulo].filter(Boolean).join(" · ")}
                </button>
              ))}
            </div>
          )}
          {/* Com o formulário aberto, o G7 sai da frente (o site fica por cima de tudo) */}
          <div className="min-h-0 flex-1">{!login.aberto && !pdfs && <SiteEmbutido key={recarga} id="g7" />}</div>
        </div>, document.body)}
      {apostila && (
        <Leitor arquivo={apostila} titulo={[apostila.materia, apostila.curso, apostila.aula != null ? `Aula ${apostila.aula}` : null, apostila.titulo].filter(Boolean).join(" · ")}
          carregar={carregarApostila} onAbrirFora={() => {}} paineisIniciais={["g7"]}
          onFechar={() => { setApostila(null); setG7(true); }} />
      )}
      {feitos === 0 && fase.tipo === "parado" && !g7 && <PreTeste curso={curso} />}
      <div className="mt-4 flex gap-2">
        {Array.from({ length: BLOCOS }, (_, i) => (
          <button key={i} title={i < feitos ? "Desmarcar" : "Marcar como feito"} onClick={() => salvar(i < feitos ? i : i + 1)}
            className={`h-2.5 flex-1 rounded-full ${i < feitos ? "bg-brass" : i === feitos && fase.tipo === "bloco" ? "bg-brass/40" : "bg-sunken"}`} />
        ))}
      </div>
    </section>
  );
}
