import { abrirVadeMecum } from "./components/BotaoVadeMecum";
import { useCallback, useEffect, useState } from "react";
import SyncCelular from "./components/SyncCelular";
import EscolhaTema from "./components/EscolhaTema";
import { sincronizar } from "./syncDb";
import { BookMarked, CircleCheck, DatabaseBackup, Globe, LayoutDashboard, Library, Lightbulb, ListChecks, Target, Map as MapaIcone, PlusCircle, Scale, X, Gamepad2, Sun } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { Logotipo } from "./components/Marca";
import RelogioTimer from "./components/RelogioTimer";
import {
  cargaProximosDias, concluidosHoje, contarAgendadas, fazerBackup, filaDoDia, importarPacotesDoDownloads, lerPreferencia, listarMaterias, padronizarNomesDosArquivos, salvarPreferencia,
  type ItemFila, type Materia,
} from "./db";
import MetaDoDia from "./components/MetaDoDia";
import ModalOlfativo from "./components/ModalOlfativo";
import SessaoEstudo from "./components/SessaoEstudo";
import Arena from "./components/jogos/Arena";
import Cadastro from "./components/Cadastro";
import Materias from "./components/Materias";
import Biblioteca from "./components/Biblioteca";
import SitesContas from "./components/SitesContas";
import Curiosidades from "./components/Curiosidades";
import Questoes from "./components/Questoes";
import Edital from "./components/Edital";
import Treino from "./components/Treino";
import PraticaSentenca from "./components/PraticaSentenca";
import DesafioDoDia from "./components/DesafioDoDia";
import { openUrl } from "@tauri-apps/plugin-opener";
import RitmoG7 from "./components/RitmoG7";
import CadernoErros from "./components/CadernoErros";
import DiaADia from "./components/DiaADia";
import { sincronizarApostilas } from "./apostilasAuto";
import PalacioDoDia from "./components/PalacioDoDia";
import BlocosAula from "./components/BlocosAula";
import { VideoFlutuante } from "./components/TelaDividida";
import MapaPalacio from "./components/MapaPalacio";
import ObraDaNoite from "./components/ObraDaNoite";
import ProvaDoDia from "./components/ProvaDoDia";
import JogoDoDia from "./components/JogoDoDia";
import AgoraFaca from "./components/AgoraFaca";
import { CasaHoje } from "./components/DiaADia";
import { dataLocal } from "./sm2";
import CicloIntensivoI from "./components/CicloIntensivoI";
import Jurisprudencia from "./components/Jurisprudencia";
import type { PedidoQuestoes } from "./components/AgendaDia";

type Aba = "dia" | "desafio" | "hoje" | "biblioteca" | "cadastro" | "materias" | "sites" | "curiosidades" | "questoes" | "edital" | "treino" | "jurisprudencia" | "jogos";
const ABAS = [
  { id: "dia", rotulo: "Dia a dia", Icone: Sun },
  { id: "hoje", rotulo: "Revisões de hoje", Icone: LayoutDashboard },
  { id: "desafio", rotulo: "Meta do Dia", Icone: Target },
  { id: "biblioteca", rotulo: "Biblioteca", Icone: Library },
  { id: "edital", rotulo: "Editais TJMG e TJBA", Icone: MapaIcone },
  { id: "questoes", rotulo: "Questões comentadas", Icone: ListChecks },
  { id: "jogos", rotulo: "Palácio da memória", Icone: Gamepad2 },
  { id: "jurisprudencia", rotulo: "Jurisprudência STF/STJ", Icone: Scale },
  { id: "curiosidades", rotulo: "Curiosidades", Icone: Lightbulb },
  { id: "cadastro", rotulo: "Cadastrar", Icone: PlusCircle },
  { id: "materias", rotulo: "Matérias e gatilhos", Icone: BookMarked },
  { id: "sites", rotulo: "Configurações (logins)", Icone: Globe },
] as const;
// O G7 já tem questões, simulados, informativos e o roteiro: essas abas ficam escondidas (nada é apagado).
// O Prumo fica focado em revisões. "Mostrar mais" no fim do menu traz as abas de volta.
const NO_G7 = new Set<string>(["biblioteca", "questoes", "jurisprudencia", "edital", "curiosidades", "desafio", "cadastro", "materias"]);

export interface Painel {
  fila: ItemFila[];
  agendadas: number;
  concluidos: number;
  carga: { dia: string; n: number }[];
}

export default function App() {
  const [aba, setAba] = useState<Aba>("hoje");
  const [menu, setMenu] = useState(false); // modo guiado: o menu fica escondido
  const [palacioIds, setPalacioIds] = useState<number[] | null>(null);
  const abas = ABAS.filter(({ id }) => !NO_G7.has(id));
  const [painel, setPainel] = useState<Painel>({ fila: [], agendadas: 0, concluidos: 0, carga: [] });
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  // Fluxo da sessão: modal olfativo obrigatório → estudo
  const [item, setItem] = useState<ItemFila | null>(null);
  const [metaHoje, setMetaHoje] = useState<number | null>(null);
  const [ambientePronto, setAmbientePronto] = useState(false);
  // Botão "Ir" da programação: abre a aba de questões já na bateria ou nas questões das aulas do dia
  const [pedidoQuestoes, setPedidoQuestoes] = useState<PedidoQuestoes | null>(null);

  const recarregar = useCallback(async () => {
    try {
      const [fila, agendadas, concluidos, carga, m] = await Promise.all([
        filaDoDia(), contarAgendadas(), concluidosHoje(), cargaProximosDias(), listarMaterias(),
      ]);
      setPainel({ fila, agendadas, concluidos, carga });
      setMaterias(m);
      setErro(null);
    } catch (e) {
      setErro(String(e));
    }
  }, []);

  // Celular: sincroniza pelo Google Drive sozinho: ao abrir, a cada 30 segundos e ao voltar para a janela (silencioso se não houver link)
  useEffect(() => {
    const vai = () => sincronizar().then((r) => { if (r?.chegaram) { setAviso(`${r.chegaram} novidade(s) do celular na Caixa de entrada.`); recarregar(); } }).catch(() => {});
    vai();
    const t = setInterval(vai, 30_000);
    window.addEventListener("focus", vai);
    return () => { clearInterval(t); window.removeEventListener("focus", vai); };
  }, [recarregar]);

  // Backup automático: uma vez por semana, ao abrir o app (pasta Documentos)
  async function backupSemanal() {
    try {
      const ultimo = await lerPreferencia("backup.ultimo");
      if (ultimo && Date.now() - Number(ultimo) < 7 * 86_400_000) return;
      const pasta = await fazerBackup();
      await salvarPreferencia("backup.ultimo", String(Date.now()));
      setAviso(`Backup semanal automático salvo em ${pasta}`);
    } catch (e) {
      setErro(`Backup semanal automático não foi feito: ${e}`);
    }
  }

  // F2 abre o Vade Mecum de qualquer tela
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => { if (ev.key === "F2" && !document.querySelector("[data-leitor]")) { ev.preventDefault(); abrirVadeMecum(); } };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  useEffect(() => {
    recarregar();
    // Apostilas da pasta do PC entram sozinhas nas aulas (alimentam o palácio e os jogos)
    sincronizarApostilas().then((n) => { if (n) { setAviso(`${n} apostilas novas ligadas às aulas.`); recarregar(); } }).catch(() => {});
    // Pacotes baixados (biblioteca, questões, curiosidades) entram sozinhos ao abrir o app
    importarPacotesDoDownloads()
      .then((msg) => { if (msg) { setAviso(msg); recarregar(); } })
      .catch((e) => setErro(`Importação automática: ${e}`))
      // Depois de importar, cada arquivo ganha o nome "Matéria - Curso - Aula NN - Título - Tipo"
      .finally(() => padronizarNomesDosArquivos().catch(() => {}).then(backupSemanal));
  }, [recarregar]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 4500);
    return () => clearTimeout(t);
  }, [aviso]);

  function encerrar(msg?: string) {
    setItem(null);
    setAmbientePronto(false);
    if (msg) setAviso(msg);
    recarregar();
  }

  async function backup() {
    try {
      setAviso(`Backup salvo em ${await fazerBackup()}`);
      await salvarPreferencia("backup.ultimo", String(Date.now()));
    } catch (e) {
      setErro(`Não foi possível gravar o backup: ${e}`);
    }
  }

  const salvo = (msg: string) => {
    setAviso(msg);
    recarregar();
  };

  return (
    <div className="flex min-h-screen">
      <VideoFlutuante />
      <aside className={`sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface px-4 py-6 ${menu ? "md:flex" : ""}`}>
        <div className="px-1.5">
          <Logotipo />
        </div>

        <nav className="mt-9 flex flex-col gap-0.5">
          {abas.map(({ id, rotulo, Icone }) => (
            <button
              key={id}
              onClick={() => { setAba(id); setPedidoQuestoes(null); setPalacioIds(null); setMenu(false); }}
              className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13.5px] font-medium transition-colors ${
                aba === id ? "bg-sunken text-ink" : "text-ink-2 hover:bg-sunken/60 hover:text-ink"
              }`}
            >
              <Icone size={16} strokeWidth={1.75} className={aba === id ? "text-brass" : ""} />
              {rotulo}
              {id === "hoje" && (metaHoje ?? 0) > 0 && (
                <span className="num ml-auto rounded-full bg-brand px-1.5 text-[11px] font-semibold text-brand-ink">
                  {metaHoje}
                </span>
              )}
            </button>
          ))}
        </nav>

        <button
          onClick={() => openUrl("https://g7juridico.com.br").catch((e) => setErro(String(e)))}
          className="mt-5 flex items-center gap-2.5 rounded-lg border border-line px-2.5 py-2 text-[13.5px] font-medium text-ink-2 hover:border-brass hover:text-ink"
        >
          <ListChecks size={16} strokeWidth={1.75} className="text-brass" /> Abrir o G7
          <span className="ml-auto text-[10.5px] text-ink-3">questões</span>
        </button>

        <button
          onClick={() => invoke("abrir_vade_mecum").catch((e) => setErro(String(e)))}
          className="mt-2 flex items-center gap-2.5 rounded-lg border border-brass/40 px-2.5 py-2 text-left text-[13.5px] font-medium text-ink-2 transition-colors hover:border-brass hover:text-ink"
        >
          <Scale size={16} strokeWidth={1.75} className="text-brass" /> Vade Mecum
          <span className="ml-auto text-[10.5px] text-ink-3">nova janela</span>
        </button>

        <div className="mt-auto rounded-md border border-line p-3.5">
          <div className="eyebrow">Dados locais</div>
          <p className="mt-1.5 text-[12px] leading-relaxed text-ink-2">
            Histórico SM-2 e PDFs salvos neste computador. Faça um backup semanal.
          </p>
          <button
            onClick={backup}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-md border border-line py-1.5 text-[12.5px] font-medium text-ink-2 transition-colors hover:border-brass hover:text-ink"
          >
            <DatabaseBackup size={14} strokeWidth={1.75} /> Fazer backup
          </button>
        </div>
        <SyncCelular />
        <EscolhaTema />
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center gap-4 px-8 py-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button onClick={() => setMenu(!menu)} className="rounded-md border border-line px-2.5 py-1 text-[12.5px] text-ink-3 hover:text-ink">{menu ? "Fechar menu" : "Menu"}</button>
              {aba !== "hoje" && <button onClick={() => { setAba("hoje"); setPalacioIds(null); setMenu(false); }} className="rounded-md bg-ink px-3 py-1 text-[12.5px] font-semibold text-paper">← Voltar para o agora</button>}
            </div>
            <div className="hidden text-right sm:block">
              <div className="text-[13px] font-medium text-ink-2 first-letter:uppercase">
                {new Date().toLocaleDateString("pt-BR", { weekday: "long" })}
              </div>
              <div className="num text-[12px] text-ink-3">
                {new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
              </div>
            </div>
            <RelogioTimer />
            <span className="grid h-9 w-9 place-items-center rounded-md border border-brass/50 font-display text-[15px] uppercase text-brass">
              G
            </span>
          </div>
          {/* Navegação compacta para janelas estreitas */}
          <nav className={`${menu ? "flex" : "hidden"} gap-1 px-6 pb-2 md:hidden`}>
            {abas.map(({ id, rotulo }) => (
              <button
                key={id}
                onClick={() => { setAba(id); setPedidoQuestoes(null); setPalacioIds(null); setMenu(false); }}
                className={`rounded-md px-2.5 py-1 text-[13px] font-medium ${aba === id ? "bg-sunken text-ink" : "text-ink-3"}`}
              >
                {rotulo}
              </button>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-5xl px-8 pb-16 pt-8">
          {erro && (
            <div className="mb-6 flex items-start gap-3 rounded-md border border-q1/30 bg-q1/5 px-4 py-3 text-[13px] text-q1">
              <span className="flex-1">
                {erro.includes("plugin") || erro.includes("invoke")
                  ? "O banco local só está disponível no aplicativo. Rode com `npm run tauri dev`."
                  : erro}
              </span>
              <button onClick={() => setErro(null)} aria-label="Fechar aviso"><X size={15} /></button>
            </div>
          )}
          <div key={aba} className="surgir">
            {aba === "dia" && <DiaADia onErro={setErro} />}
            {/* Aula nova conforme pref aula.semana (seg/sex Intensivo II, qua/dom Complementares) */}
            {aba === "hoje" && (() => {
              const abrirPal = (ids: number[]) => { setPalacioIds(ids); setAba("jogos"); };
              const ciclo = <CicloIntensivoI onErro={setErro} onPalacio={(id) => abrirPal([id])} />;
              return (
                <AgoraFaca
                  passos={{
                    aula: [() => <BlocosAula onErro={setErro} />],
                    ciclo: [(prox) => <CicloIntensivoI auto onVazio={prox} onErro={setErro} onPalacio={(id) => abrirPal([id])} />],
                    prova: [() => <ProvaDoDia direto />],
                    revisoes: [(prox) => <JogoDoDia onFim={prox} />, (prox) => <CicloIntensivoI auto onVazio={prox} onErro={setErro} onPalacio={(id) => abrirPal([id])} />, () => <CadernoErros onErro={setErro} />],
                    palacio: [() => <><PalacioDoDia fila={painel.fila} onAbrir={abrirPal} /><ObraDaNoite /></>],
                    casa: [() => <section className="mb-8 rounded-lg border border-line bg-surface p-5"><CasaHoje hoje={dataLocal()} onErro={setErro} /></section>],
                    obra: [() => <ObraDaNoite />],
                  }}
                  todos={<>
                    <BlocosAula onErro={setErro} />
                    <ProvaDoDia />
                    {ciclo}
                    <RitmoG7 onErro={setErro} />
                    <PalacioDoDia fila={painel.fila} onAbrir={abrirPal} />
                    <ObraDaNoite />
                    <CadernoErros onErro={setErro} />
                    <MetaDoDia painel={painel} materias={materias} onIniciar={setItem} onMeta={(ids) => setMetaHoje(ids.length)} onAtualizar={recarregar}
                      onQuestoes={(p) => { setPedidoQuestoes(p); setAba("questoes"); }} onAviso={setAviso} />
                  </>} />
              );
            })()}
            {aba === "desafio" && <DesafioDoDia onErro={setErro} />}
            {aba === "biblioteca" && <Biblioteca materias={materias} onSalvo={salvo} onErro={setErro} onIniciar={setItem} />}
            {aba === "cadastro" && <Cadastro materias={materias} onSalvo={salvo} onErro={setErro} />}
            {aba === "edital" && <Edital onErro={setErro} />}
            {aba === "questoes" && <Questoes onErro={setErro} pedido={pedidoQuestoes} />}
            {aba === "jurisprudencia" && <Jurisprudencia />}
            {aba === "jogos" && !palacioIds && <MapaPalacio />}
            {aba === "jogos" && (palacioIds ? <Arena key="palacio-hoje" itemIds={palacioIds.length ? palacioIds : undefined} inicial="cidade" onFim={() => setPalacioIds(null)} /> : <Arena key="todos" />)}
            {aba === "curiosidades" && <Curiosidades onErro={setErro} />}
            {aba === "sites" && <SitesContas materias={materias} onSalvo={salvo} onErro={setErro} />}
            {aba === "materias" && <Materias materias={materias} onSalvo={salvo} onErro={setErro} />}
          </div>
        </main>
      </div>

      {item && !ambientePronto && (
        <ModalOlfativo item={item} onConfirmar={() => setAmbientePronto(true)} onCancelar={() => encerrar()} />
      )}
      {item && ambientePronto && <SessaoEstudo item={item} onEncerrar={encerrar} onErro={setErro} />}

      {aviso && (
        <div className="surgir fixed bottom-6 left-1/2 z-50 flex max-w-[90%] -translate-x-1/2 items-center gap-2.5 rounded-full bg-ink py-2.5 pl-3.5 pr-5 text-[13px] font-medium text-paper shadow-lg">
          <CircleCheck size={16} className="text-brass" /> {aviso}
        </div>
      )}
    </div>
  );
}

/** Aba de treino: escrita e oral do dia, e a prática de sentença com provas anteriores. */
export function TreinoComSentenca({ onErro }: { onErro: (e: string) => void }) {
  const fds = [0, 6].includes(new Date().getDay());
  const [parte, setParte] = useState<"dia" | "sentenca">(fds ? "sentenca" : "dia");
  const botao = (id: typeof parte, rotulo: string) => (
    <button onClick={() => setParte(id)} className={`rounded-md px-3 py-1.5 text-[13px] ${parte === id ? "bg-ink text-paper" : "text-ink-2 hover:bg-sunken"}`}>{rotulo}</button>
  );
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1">{botao("dia", "Escrita e oral do dia")}{botao("sentenca", "Prática de sentença")}</div>
      {parte === "dia" ? <Treino onErro={onErro} /> : <PraticaSentenca onErro={onErro} />}
    </div>
  );
}
