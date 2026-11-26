import BotaoVadeMecum from "./BotaoVadeMecum";
import GrafoJuris from "./GrafoJuris";
import { invoke } from "@tauri-apps/api/core";
import { useEffect, useRef, useState } from "react";
import { openPath, openUrl } from "@tauri-apps/plugin-opener";
import { ArrowUpRight, BookOpen, Network, Check, ExternalLink, Flame, Gavel, ListChecks, Music, X } from "lucide-react";
import { concluirInedita, registrarRevisao, type ItemFila } from "../db";
import MaterialDaAula from "./MaterialDaAula";
import Conexoes from "./Conexoes";
import QuestoesDaSessao from "./QuestoesDaSessao";
import MetodoRevisao from "./MetodoRevisao";
import FluxoRevisao from "./FluxoRevisao";
import MnemonicosDaAula from "./Mnemonicos";
import Anotacoes from "./Anotacoes";
import { metodoDaRevisao } from "../metodos";
import VideoaulaG7 from "./VideoaulaG7";
import { lerPreferencia } from "../db";
import { abrirSite, destino, type IdSite } from "../sites";
import { CHAVE_MODELO } from "./SitesContas";
import { FONTES } from "../fontes";
import { BOTOES, urlYoutube } from "../sm2";

// Cor aparece só no hover/foco, para manter a tela sóbria
const CORES_BOTOES = [
  "hover:border-q1 hover:text-q1 focus-visible:border-q1",
  "hover:border-q2 hover:text-q2 focus-visible:border-q2",
  "hover:border-q3 hover:text-q3 focus-visible:border-q3",
  "hover:border-q4 hover:text-q4 focus-visible:border-q4",
];

export default function SessaoEstudo({ item, onEncerrar, onErro }: {
  item: ItemFila; onEncerrar: (msg?: string) => void; onErro: (e: string) => void;
}) {
  const f = FONTES[item.fonte];
  const temVerso = item.fonte === "flashcard" || item.fonte === "oral";
  const [revelado, setRevelado] = useState(!temVerso);
  const salvando = useRef(false);
  const [mapa, setMapa] = useState(false);
  const [confirmarConclusao, setConfirmarConclusao] = useState(false);
  const [pendentes, setPendentes] = useState(0);

  // Enquanto a sessão está aberta, só ela rola (evita duas barras de rolagem)
  useEffect(() => {
    const antes = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = antes; };
  }, []);

  async function irPara(site: IdSite) {
    try {
      await abrirSite(site, destino(site, item, await lerPreferencia(CHAVE_MODELO(site))));
    } catch (e) {
      onErro(String(e));
    }
  }

  function abrirTrilha() {
    // YouTube Music como aplicativo (janela própria), com o login do Google salvo no Chrome
    if (item.gatilho_sonoro) {
      const url = urlYoutube(item.gatilho_sonoro).replace("://www.youtube.com/", "://music.youtube.com/");
      invoke("abrir_como_app", { url }).catch(() => openUrl(url).catch((e) => onErro(String(e))));
    }
  }

  async function avaliar(qualidade: number, rotulo: string) {
    if (salvando.current) return;
    salvando.current = true;
    try {
      const r = await registrarRevisao(item, qualidade);
      onEncerrar(`${rotulo} · próxima revisão em ${r.intervalo} ${r.intervalo === 1 ? "dia" : "dias"}.`);
    } catch (e) {
      salvando.current = false;
      onErro(String(e));
    }
  }

  async function concluir() {
    if (salvando.current) return;
    salvando.current = true;
    try {
      await concluirInedita(item.id);
      onEncerrar(`Data Zero registrada · ${item.materia}. 1ª revisão amanhã.`);
    } catch (e) {
      salvando.current = false;
      onErro(String(e));
    }
  }

  // Atalhos: Espaço revela; 1–4 avaliam
  useEffect(() => {
    function tecla(ev: KeyboardEvent) {
      if (item.status !== "revisao") return;
      if (ev.key === " " && !revelado) { ev.preventDefault(); setRevelado(true); return; }
      const b = BOTOES.find((x) => x.tecla === ev.key);
      if (b && revelado) avaliar(b.qualidade, b.rotulo);
    }
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  });

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-paper">
      <div className="sticky top-0 z-10 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-8 py-3.5">
          <span className={`h-2 w-2 rounded-full ${f.ponto}`} />
          <span className="text-[13px] font-medium">{f.rotulo}</span>
          <span className="text-[13px] text-ink-3">· {item.materia}</span>
          <button onClick={() => irPara("qconcursos")} title="Questões desta matéria no Qconcursos"
            className="ml-auto flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-ink-2 transition-colors hover:border-brass hover:text-ink">
            <ListChecks size={13} strokeWidth={1.75} className="text-brass" /> Questões
          </button>
          <button onClick={() => irPara("dizer")} title="Jurisprudência no Buscador Dizer o Direito"
            className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-ink-2 transition-colors hover:border-brass hover:text-ink">
            <Gavel size={13} strokeWidth={1.75} className="text-brass" /> Jurisprudência
          </button>
          {item.gatilho_sonoro && (
            <button
              onClick={abrirTrilha}
              className="flex items-center gap-2 rounded-full border border-line px-3 py-1.5 text-[12.5px] text-ink-2 transition-colors hover:border-brass hover:text-ink"
            >
              <Music size={13} strokeWidth={1.75} className="text-brass" /> Trilha da matéria
              <ExternalLink size={12} className="text-ink-3" />
            </button>
          )}
          <BotaoVadeMecum />
          <button onClick={() => setMapa(true)} title="Mapa da jurisprudência (tela cheia; dá para passar a uma janela separada)"
            className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
            <Network size={13} /> Jurisprudência
          </button>
          {mapa && <GrafoJuris onFechar={() => setMapa(false)} />}
          <button
            onClick={() => onEncerrar(`Sessão interrompida: ${item.titulo.split(" · ")[0]} de ${item.materia} continua pendente na programação de hoje. Ao começar de novo, ela recomeça do início.`)}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-3 transition-colors hover:bg-sunken hover:text-ink"
            aria-label="Sair sem concluir"
            title="Sair sem concluir: a aula continua pendente, sem duplicar"
          >
            <X size={17} />
          </button>
        </div>
      </div>

      <div className="surgir mx-auto max-w-3xl px-8 pb-20 pt-14">
        {item.fonte === "pdf" && (
          <div>
            <div className="eyebrow">{item.status === "inedita" ? "Aula inédita" : "Revisão da aula"}{item.curso ? ` · ${item.curso}` : ""}</div>
            <h1 className="mt-3 font-display text-[38px] font-normal leading-[1.1] tracking-tight [text-wrap:balance]">{item.titulo}</h1>
            <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-ink-2">
              {item.status === "inedita"
                ? "Leia a aula com a trilha tocando. Ao concluir, a Data Zero é registrada e a primeira revisão fica para amanhã."
                : "Releia os pontos centrais e avalie o quanto você lembrou antes de abrir o material."}
            </p>
            {item.gatilho_sonoro && (
              <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-3">
                <Music size={13} className="text-brass" /> Sugestão de trilha:
                <button onClick={abrirTrilha} className="font-medium text-ink-2 underline decoration-brass/50 underline-offset-2 hover:text-ink">
                  {nomeDaTrilha(item.gatilho_sonoro, item.materia)}
                </button>
                <span className="text-[12px]">(abre só se você clicar)</span>
              </p>
            )}
            {item.caminho_pdf && (
              <Acao onClick={() => openPath(item.caminho_pdf!).catch((e) => onErro(String(e)))} Icone={BookOpen}
                titulo="Abrir PDF vinculado" detalhe={item.caminho_pdf} />
            )}
            {item.status === "revisao" && <FluxoRevisao />}
            <VideoaulaG7 item={item} onErro={onErro} />
            <MaterialDaAula itemId={item.id} titulo={item.titulo} onErro={onErro} />
          </div>
        )}

        {item.fonte === "qconcursos" && (
          <div>
            <div className="eyebrow">Bateria de questões</div>
            <h1 className="mt-3 font-display text-[38px] font-normal leading-[1.1] tracking-tight [text-wrap:balance]">{item.titulo}</h1>
            <p className="mt-4 max-w-lg text-[14.5px] leading-relaxed text-ink-2">
              Resolva o caderno e avalie seu desempenho para reagendar o tema.
            </p>
            {item.url_caderno && (
              <Acao onClick={() => abrirSite("qconcursos", item.url_caderno!).catch((e) => onErro(String(e)))} Icone={ExternalLink}
                titulo="Abrir no Qconcursos" detalhe={item.url_caderno} />
            )}
          </div>
        )}

        {temVerso && (
          <div>
            <div className="eyebrow">{item.fonte === "oral" ? "Pergunta discursiva" : "Pergunta"}</div>
            <p className="mt-4 whitespace-pre-wrap font-display text-[30px] font-normal leading-[1.25] tracking-tight [text-wrap:pretty]">
              {item.frente || item.titulo}
            </p>
            {revelado ? (
              <div className="surgir mt-10 border-l-2 border-brass pl-6">
                <div className="eyebrow">{item.fonte === "oral" ? "Roteiro de resposta" : "Resposta"}</div>
                <p className="mt-3 whitespace-pre-wrap text-[16px] leading-[1.7] text-ink-2">
                  {item.verso || "Sem resposta cadastrada."}
                </p>
              </div>
            ) : (
              <button
                onClick={() => setRevelado(true)}
                className="mt-10 flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-line py-5 text-[14px] text-ink-2 transition-colors hover:border-brass hover:text-ink"
              >
                Revelar resposta <Tecla>Espaço</Tecla>
              </button>
            )}
            {item.fonte === "oral" && (
              <p className="mt-6 flex items-center gap-2 text-[12.5px] text-oral">
                <Flame size={14} strokeWidth={1.75} /> Prova Oral: a próxima revisão será agendada para mais de 30 dias.
              </p>
            )}
          </div>
        )}

        {(item.status === "revisao" || item.fonte === "pdf") && <Conexoes itemId={item.id} materiaId={item.materia_id} onErro={onErro} />}

        {item.status === "revisao" && <MetodoRevisao itemId={item.id} titulo={item.titulo} revisoesFeitas={item.n_revisoes ?? 0} onErro={onErro} />}
        <Anotacoes materiaId={item.materia_id} itemId={item.id} titulo="Minhas anotações desta aula e da matéria" onErro={onErro} />
        <MnemonicosDaAula itemId={item.id} daMateria={item.status === "revisao" && metodoDaRevisao(item.n_revisoes ?? 0, item.id).id === "mnemonicos"} onErro={onErro} />
        {(item.status === "revisao" || item.fonte === "pdf") && (
          <QuestoesDaSessao itemId={item.id} materiaId={item.materia_id} inedita={item.status === "inedita"} onPendentes={setPendentes} onErro={onErro} />
        )}

        <div className="mt-14 border-t border-line pt-8">
          {pendentes > 0 && (
            <p className="mb-4 text-center text-[12.5px] text-ink-3">
              Faltam {pendentes} {pendentes === 1 ? "questão" : "questões"} para responder antes de {item.status === "inedita" ? "concluir" : "avaliar"}.
            </p>
          )}
          {item.status === "inedita" ? (
            confirmarConclusao ? (
              <div className="flex gap-2">
                <button onClick={() => { setConfirmarConclusao(false); concluir(); }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-md bg-brand py-3.5 text-[14px] font-semibold text-brand-ink hover:opacity-90">
                  <Check size={17} /> Sim, concluir a aula
                </button>
                <button onClick={() => setConfirmarConclusao(false)} className="rounded-md border border-line px-4 text-[13.5px] text-ink-2 hover:text-ink">Ainda não</button>
              </div>
            ) : (
            <button
              onClick={() => setConfirmarConclusao(true)}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-brand py-3.5 text-[14px] font-semibold text-brand-ink transition-opacity hover:opacity-90"
            >
              <Check size={17} /> Concluir e registrar Data Zero
            </button>
            )
          ) : (
            <div className={revelado ? "" : "pointer-events-none opacity-35"}>
              <div className="eyebrow mb-4 text-center">Como foi sua evocação?</div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {BOTOES.map((b, idx) => (
                  <button
                    key={b.tecla}
                    onClick={() => avaliar(b.qualidade, b.rotulo)}
                    className={`group flex flex-col items-center gap-2 rounded-md border border-line bg-surface py-4 transition-colors ${CORES_BOTOES[idx]}`}
                  >
                    <span className="text-[14px] font-semibold">{b.rotulo}</span>
                    <Tecla>{b.tecla}</Tecla>
                  </button>
                ))}
              </div>
              {!revelado && <p className="mt-3 text-center text-[12px] text-ink-3">Revele a resposta para avaliar.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Tecla({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="num rounded border border-line bg-sunken px-1.5 py-px font-sans text-[10.5px] font-medium text-ink-3">
      {children}
    </kbd>
  );
}

function Acao({ onClick, Icone, titulo, detalhe }: {
  onClick: () => void; Icone: typeof BookOpen; titulo: string; detalhe: string;
}) {
  return (
    <button
      onClick={onClick}
      className="group mt-8 flex w-full items-center gap-4 rounded-md border border-line bg-surface p-4 text-left transition-colors hover:border-brass"
    >
      <span className="grid h-10 w-10 place-items-center rounded-md bg-sunken text-ink-2"><Icone size={18} strokeWidth={1.75} /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-medium">{titulo}</span>
        <span className="block truncate text-[12px] text-ink-3">{detalhe}</span>
      </span>
      <ArrowUpRight size={16} className="text-ink-3 transition-colors group-hover:text-brass" />
    </button>
  );
}

/** Nome legível da trilha: o texto cadastrado, ou "Trilha de Direito Civil" quando é só um link. */
function nomeDaTrilha(gatilho: string, materia: string) {
  return /^https?:\/\/|^[\w-]{11,}$/.test(gatilho.trim()) ? `Trilha de ${materia}` : gatilho.trim();
}
