import { abrirVadeMecum } from "./components/BotaoVadeMecum";
import { useCallback, useEffect, useState } from "react";
import { useLembrado } from "./lembrar";
import { backupNoDrive, sincronizar } from "./syncDb";
import { AvisoSessao } from "./components/AvisoSessao";
import { CircleCheck, Globe, LayoutDashboard, Library, ListChecks, Menu as MenuIcone, Scale, X } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { Logotipo } from "./components/Marca";
import RelogioTimer from "./components/RelogioTimer";
import {
  cargaProximosDias, concluidosHoje, contarAgendadas, filaDoDia, importarPacotesDoDownloads, listarMaterias, padronizarNomesDosArquivos,
  type ItemFila, type Materia,
  apagarArquivosIdenticos,
} from "./db";
import MetaDoDia from "./components/MetaDoDia";
import ModalOlfativo from "./components/ModalOlfativo";
import SessaoEstudo from "./components/SessaoEstudo";
import Biblioteca from "./components/Biblioteca";
import SitesContas from "./components/SitesContas";
import Questoes from "./components/Questoes";
import { openUrl } from "@tauri-apps/plugin-opener";
import RitmoG7 from "./components/RitmoG7";
import CadernoErros from "./components/CadernoErros";
import DiaADia from "./components/DiaADia";
import Vida from "./components/Vida";
import { sincronizarApostilas } from "./apostilasAuto";
import GaleriaDoDia from "./components/GaleriaDoDia";
import BlocosAula from "./components/BlocosAula";
import { VideoFlutuante } from "./components/TelaDividida";
import ProvaDoDia from "./components/ProvaDoDia";
import JogoDoDia from "./components/JogoDoDia";
import AgoraFaca from "./components/AgoraFaca";
import { CasaHoje } from "./components/DiaADia";
import { dataLocal } from "./sm2";
import CicloIntensivoI from "./components/CicloIntensivoI";
import type { PedidoQuestoes } from "./components/AgendaDia";

type Aba = "hoje" | "biblioteca" | "sites" | "questoes";
const ABAS = [
  { id: "hoje", rotulo: "Agora", Icone: LayoutDashboard },
  { id: "biblioteca", rotulo: "Biblioteca", Icone: Library },
  { id: "questoes", rotulo: "Questões", Icone: ListChecks },
  { id: "sites", rotulo: "Configurações", Icone: Globe },
] as const;

export interface Painel {
  fila: ItemFila[];
  agendadas: number;
  concluidos: number;
  carga: { dia: string; n: number }[];
}

export default function App() {
  const [abaGuardada, setAba] = useLembrado<Aba>("aba", "hoje");
  // aba lembrada de uma tela que não existe mais: volta para o agora
  const aba: Aba = (["hoje", "biblioteca", "sites", "questoes"] as string[]).includes(abaGuardada) ? abaGuardada : "hoje";
  const [menu, setMenu] = useState(false); // modo guiado: o menu fica escondido
  const [painel, setPainel] = useState<Painel>({ fila: [], agendadas: 0, concluidos: 0, carga: [] });
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  // Fluxo da sessão: modal olfativo obrigatório → estudo
  const [item, setItem] = useState<ItemFila | null>(null);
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

  const backupSemanal = () => backupNoDrive().catch(() => {});

  // F2 abre o Vade Mecum de qualquer tela
  useEffect(() => {
    const tecla = (ev: KeyboardEvent) => { if (ev.key === "F2" && !document.querySelector("[data-leitor]")) { ev.preventDefault(); abrirVadeMecum(); } };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, []);

  useEffect(() => {
    recarregar();
    // Apostilas da pasta do PC entram sozinhas nas aulas (alimentam o palácio e os jogos)
    sincronizarApostilas().then((n) => { if (n) { setAviso(`${n} apostilas novas ligadas às aulas.`); recarregar(); } }).catch(() => {})
      // depois: apaga apostilas/slides idênticos repetidos na mesma aula (mesmo conteúdo, mesmo com nome diferente)
      .then(() => apagarArquivosIdenticos()).then((n) => { if (n) { setAviso(`${n} arquivos repetidos apagados das aulas.`); recarregar(); } }).catch(() => {});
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
          {ABAS.map(({ id, rotulo, Icone }) => (
            <button
              key={id}
              onClick={() => { setAba(id); setPedidoQuestoes(null); setMenu(false); }}
              className={`flex items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13.5px] font-medium transition-colors ${
                aba === id ? "bg-sunken text-ink" : "text-ink-2 hover:bg-sunken/60 hover:text-ink"
              }`}
            >
              <Icone size={16} strokeWidth={1.75} className={aba === id ? "text-brass" : ""} />
              {rotulo}
            </button>
          ))}
        </nav>

        <button
          onClick={() => openUrl("https://g7juridico.com.br").catch((e) => setErro(String(e)))}
          className="mt-5 flex items-center gap-2.5 rounded-lg border border-line px-2.5 py-2 text-[13.5px] font-medium text-ink-2 hover:border-brass hover:text-ink"
        >
          <ListChecks size={16} strokeWidth={1.75} className="text-brass" /> Abrir o G7
        </button>

        <button
          onClick={() => invoke("abrir_vade_mecum").catch((e) => setErro(String(e)))}
          className="mt-2 flex items-center gap-2.5 rounded-lg border border-brass/40 px-2.5 py-2 text-left text-[13.5px] font-medium text-ink-2 transition-colors hover:border-brass hover:text-ink"
        >
          <Scale size={16} strokeWidth={1.75} className="text-brass" /> Vade Mecum
        </button>

      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 bg-paper/85 backdrop-blur-md">
          <AvisoSessao />
          <div className="mx-auto flex max-w-5xl items-center gap-4 px-8 py-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button onClick={() => setMenu(!menu)} aria-label={menu ? "Fechar menu" : "Menu"} title="Menu" className="rounded-md p-1.5 text-ink-3 hover:bg-sunken hover:text-ink">{menu ? <X size={18} /> : <MenuIcone size={18} />}</button>
              {aba !== "hoje" && <button onClick={() => { setAba("hoje"); setMenu(false); }} className="text-[13px] text-ink-2 hover:text-ink">← Agora</button>}
              {/* Agora · Meu dia · Vida · Andamento: sempre à vista, sem descer a tela (quem preenche é o AgoraFaca) */}
              <div id="abas-agora" className={aba === "hoje" ? "" : "hidden"} />
            </div>
            <span className="hidden text-[13px] text-ink-3 sm:block">{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</span>
            <RelogioTimer />
          </div>
          {/* Navegação compacta para janelas estreitas */}
          <nav className={`${menu ? "flex" : "hidden"} gap-1 px-6 pb-2 md:hidden`}>
            {ABAS.map(({ id, rotulo }) => (
              <button
                key={id}
                onClick={() => { setAba(id); setPedidoQuestoes(null); setMenu(false); }}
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
            {/* Uma coisa de cada vez: terminou, aparece a próxima (a fila é do usuário: "Meu dia" → Arrumar) */}
            {aba === "hoje" && <AgoraFaca cartoes={{
              aula: (a) => <BlocosAula onErro={setErro} onCompleta={a.feito} onOutra={a.mais} />,
              prova: (a) => <ProvaDoDia onFeita={a.feito} />,
              jogo: (a) => <JogoDoDia onFim={a.seguir} />,
              ciclo: (a) => <CicloIntensivoI umaPorVez onVazio={a.vazio} onErro={setErro} />,
              erros: (a) => <CadernoErros onVazio={a.vazio} onErro={setErro} />,
              galeria: (a) => <GaleriaDoDia onVazio={a.vazio} onErro={setErro} />,
              casa: () => <CasaHoje hoje={dataLocal()} onErro={setErro} />,
            }} gavetas={[
              { rotulo: "Vida", corpo: () => <><DiaADia onErro={setErro} /><Vida onErro={setErro} /></> },
              { rotulo: "Andamento", corpo: () => <><RitmoG7 onErro={setErro} />
                <MetaDoDia painel={painel} materias={materias} onIniciar={setItem} onAtualizar={recarregar}
                  onQuestoes={(p) => { setPedidoQuestoes(p); setAba("questoes"); }} onAviso={setAviso} /></> },
            ]} />}
            {aba === "biblioteca" && <Biblioteca materias={materias} onSalvo={salvo} onErro={setErro} onIniciar={setItem} />}
            {aba === "questoes" && <Questoes onErro={setErro} pedido={pedidoQuestoes} />}
            {aba === "sites" && <SitesContas materias={materias} onSalvo={salvo} onErro={setErro} />}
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
