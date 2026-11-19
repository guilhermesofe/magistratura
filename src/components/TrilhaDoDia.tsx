import { useEffect, useMemo, useState } from "react";
import { Award, Check, Lock, Pause, Play, Shield, Star, Trophy, X } from "lucide-react";
import type { ItemFila, Materia } from "../db";
import { lerPreferencia, salvarPreferencia } from "../db";
import { dataLocal } from "../sm2";
import { CONQUISTAS, PERFIL_VAZIO, concluirFase, faseAtual, fasesDoDia, nivel, semana, vencerDia, xpDaFase, type EstadoDia, type Fase, type Perfil } from "../trilha";
import MetodoRevisao from "./MetodoRevisao";
import TreinoNumeros from "./TreinoNumeros";
import Questoes from "./Questoes";
import DesafioDoDia from "./DesafioDoDia";
import Treino from "./Treino";
import PraticaSentenca from "./PraticaSentenca";
import Flashcards from "./Flashcards";

const CHAVE_PERFIL = "trilha.perfil";
const chaveDia = (d: string) => `trilha.dia.${d}`;

/** "Iniciar o dia": trilha de fases, sem horários. Tudo acontece aqui dentro; cada fase destrava a próxima. */
export default function TrilhaDoDia({ fila, onIniciar, onErro, onFechar }: {
  fila: ItemFila[]; materias: Materia[]; onIniciar: (i: ItemFila) => void; onErro: (e: string) => void; onFechar: () => void;
}) {
  const hoje = dataLocal();
  const fases = useMemo(() => fasesDoDia(new Date()), []);
  const [estado, setEstado] = useState<EstadoDia>({ data: hoje, feitas: {} });
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_VAZIO);
  const [aberta, setAberta] = useState<Fase | null>(null);
  const [avaliar, setAvaliar] = useState<Fase | null>(null);
  const [vitoria, setVitoria] = useState<{ escudo: boolean } | null>(null);

  useEffect(() => {
    lerPreferencia(chaveDia(hoje)).then((v) => v && setEstado(JSON.parse(v))).catch(() => {});
    // O programa dita a ordem: ao abrir, já entra na fase onde você parou
    lerPreferencia(chaveDia(hoje)).then((v) => { const e: EstadoDia = v ? JSON.parse(v) : { data: hoje, feitas: {} }; const i = faseAtual(fases, e); if (!e.pausado && i < fases.length) setAberta(fases[i]); }).catch(() => {});
    lerPreferencia(CHAVE_PERFIL).then((v) => v && setPerfil({ ...PERFIL_VAZIO, ...JSON.parse(v) })).catch(() => {});
  }, [hoje, fases]);
  const salvar = (e: EstadoDia, p: Perfil) => {
    setEstado(e); setPerfil(p);
    salvarPreferencia(chaveDia(hoje), JSON.stringify(e)).catch(() => {});
    salvarPreferencia(CHAVE_PERFIL, JSON.stringify(p)).catch(() => {});
  };

  const atual = faseAtual(fases, estado);
  const aula = fila.find((i) => i.status === "inedita");
  const revisao = fila.find((i) => i.status === "revisao");
  // Só o que já foi visto: matérias das revisões (aulas já assistidas)
  const materiasVistas = useMemo(() => [...new Set(fila.filter((i) => i.status === "revisao").map((i) => i.materia))], [fila]);
  const idsVistos = fila.filter((i) => i.status === "revisao").map((i) => i.id);

  function terminar(f: Fase, est: number) {
    const e = { ...estado, feitas: { ...estado.feitas, [f.id]: est } };
    let p = concluirFase(perfil, f, est);
    let escudo = false;
    if (faseAtual(fases, e) >= fases.length) {
      const r = vencerDia(p, hoje); p = r.perfil; escudo = r.usouEscudo;
      setVitoria({ escudo });
    }
    salvar(e, p);
    setAvaliar(null);
    const prox = faseAtual(fases, e);
    setAberta(prox < fases.length ? fases[prox] : null);
  }

  const nv = nivel(perfil.xp);
  const escudoDisponivel = perfil.escudoSemana !== semana(hoje);
  const estrelasHoje = Object.values(estado.feitas).reduce((a, b) => a + (b ?? 0), 0);

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-paper">
      <div className="mx-auto max-w-5xl px-4 py-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="eyebrow"><span className="text-brass">§</span> Trilha do dia</div>
            <h1 className="mt-1 font-display text-[30px] leading-tight">{nv.nome}</h1>
            <div className="mt-2 h-2 w-64 overflow-hidden rounded-full bg-sunken"><div className="h-full bg-brass transition-all" style={{ width: `${Math.round(nv.progresso * 100)}%` }} /></div>
            <div className="mt-1 text-[12px] text-ink-3">{perfil.xp} XP{nv.proximo ? ` · faltam ${nv.falta} para ${nv.proximo}` : ""}</div>
          </div>
          <div className="flex items-center gap-5 text-[13px]">
            <span title="Sequência de dias">🔥 {perfil.sequencia} {perfil.sequencia === 1 ? "dia" : "dias"}</span>
            <span title="Escudo da semana: cobre 1 dia perdido" className={escudoDisponivel ? "text-brass" : "text-ink-3"}><Shield size={15} className="inline" /> {escudoDisponivel ? "escudo pronto" : "escudo usado"}</span>
            <span><Star size={15} className="inline text-brass" /> {estrelasHoje}/{fases.length * 3}</span>
            <button onClick={() => { const pausado = !estado.pausado; salvar({ ...estado, pausado }, perfil); const i = faseAtual(fases, estado); setAberta(!pausado && i < fases.length ? fases[i] : null); }} className="rounded-md border border-line px-3 py-1.5">
              {estado.pausado ? <><Play size={14} className="inline" /> Retomar de onde parei</> : <><Pause size={14} className="inline" /> Pausar</>}
            </button>
            <button onClick={onFechar} className="rounded-md p-1.5 hover:bg-sunken" title="Fechar (o progresso fica salvo)"><X size={18} /></button>
          </div>
        </header>

        {estado.pausado ? (
          <div className="mt-24 text-center">
            <Pause size={40} className="mx-auto text-ink-3" />
            <p className="mt-4 font-display text-[22px]">Dia pausado</p>
            <p className="text-ink-3">Seu progresso está salvo. Retome quando voltar.</p>
          </div>
        ) : aberta ? (
          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-[24px]">{aberta.nome}</h2>
              <div className="flex gap-2">
                <button onClick={() => setAberta(null)} className="rounded-md border border-line px-3 py-1.5 text-[13px]">Ver o mapa</button>
                <button onClick={() => setAvaliar(aberta)} className="rounded-md bg-ink px-3 py-1.5 text-[13px] text-paper">Concluir fase</button>
              </div>
            </div>
            <ConteudoFase f={aberta} aula={aula} revisao={revisao} materiasVistas={materiasVistas} idsVistos={idsVistos} onIniciar={onIniciar} onErro={onErro} />
          </section>
        ) : (
          <Mapa fases={fases} estado={estado} atual={atual} onAbrir={setAberta} />
        )}

        {perfil.conquistas.length > 0 && !aberta && (
          <section className="mt-10">
            <div className="eyebrow mb-2">Conquistas</div>
            <div className="flex flex-wrap gap-2">
              {CONQUISTAS.map((c) => (
                <span key={c.id} title={c.descricao} className={`rounded-full border px-3 py-1 text-[12px] ${perfil.conquistas.includes(c.id) ? "border-brass text-ink" : "border-line text-ink-3 opacity-50"}`}>
                  <Award size={12} className="inline" /> {c.nome}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      {avaliar && (
        <Modal>
          <h3 className="font-display text-[22px]">Como foi “{avaliar.nome}”?</h3>
          <p className="mt-1 text-[13px] text-ink-3">Seja honesto: as estrelas ajustam o peso da matéria.</p>
          <div className="mt-5 grid grid-cols-3 gap-3">
            {[1, 2, 3].map((n) => (
              <button key={n} onClick={() => terminar(avaliar, n)} className="rounded-lg border border-line p-3 hover:border-brass">
                <div className="text-brass">{"★".repeat(n)}{"☆".repeat(3 - n)}</div>
                <div className="mt-1 text-[12px]">{n === 1 ? "Errei bastante" : n === 2 ? "Fui bem" : "Domínio total"}</div>
                <div className="text-[11px] text-ink-3">+{xpDaFase(avaliar, n)} XP</div>
              </button>
            ))}
          </div>
          <button onClick={() => setAvaliar(null)} className="mt-4 text-[13px] text-ink-3">Ainda não terminei</button>
        </Modal>
      )}

      {vitoria && (
        <Modal>
          <Trophy size={48} className="mx-auto text-brass" />
          <h3 className="mt-3 text-center font-display text-[28px]">Dia vencido!</h3>
          <p className="mt-2 text-center text-ink-2">{estrelasHoje} estrelas · sequência de {perfil.sequencia} {perfil.sequencia === 1 ? "dia" : "dias"} · {perfil.xp} XP</p>
          {vitoria.escudo && <p className="mt-2 text-center text-[13px] text-brass"><Shield size={13} className="inline" /> O escudo da semana salvou sua sequência.</p>}
          <p className="mt-2 text-center text-[13px] text-ink-3">Nada fica para amanhã: o dia está fechado.</p>
          <button onClick={() => setVitoria(null)} className="mx-auto mt-5 block rounded-md bg-ink px-4 py-2 text-paper">Fechar</button>
        </Modal>
      )}
    </div>
  );
}

function Modal({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><div className="w-full max-w-md rounded-xl bg-paper p-6 shadow-xl">{children}</div></div>;
}

/** Mapa em zigue-zague, como uma trilha de jogo. */
function Mapa({ fases, estado, atual, onAbrir }: { fases: Fase[]; estado: EstadoDia; atual: number; onAbrir: (f: Fase) => void }) {
  return (
    <ol className="relative mx-auto mt-10 flex max-w-md flex-col items-center gap-6">
      {fases.map((f, i) => {
        const est = estado.feitas[f.id];
        const feita = est != null;
        const travada = i > atual;
        const desloc = ["0px", "70px", "100px", "70px", "0px", "-70px", "-100px", "-70px"][i % 8];
        return (
          <li key={f.id} className="flex flex-col items-center" style={{ transform: `translateX(${desloc})` }}>
            <button disabled={travada} onClick={() => onAbrir(f)}
              className={`grid h-20 w-20 place-items-center rounded-full border-4 text-[13px] font-semibold shadow transition
                ${feita ? "border-brass bg-brass/20" : i === atual ? "animate-pulse border-brass bg-paper" : "border-line bg-sunken text-ink-3"}
                ${f.id === "chefao" ? "h-24 w-24" : ""}`}>
              {feita ? <Check size={28} className="text-brass" /> : travada ? <Lock size={22} /> : f.id === "chefao" ? <Trophy size={30} /> : <Play size={26} />}
            </button>
            <div className="mt-1.5 text-center text-[13px] font-medium">{f.nome}</div>
            {feita ? <div className="text-brass">{"★".repeat(est!)}{"☆".repeat(3 - est!)}</div> : <div className="max-w-[180px] text-center text-[11px] text-ink-3">{f.descricao}</div>}
          </li>
        );
      })}
    </ol>
  );
}

function ConteudoFase({ f, aula, revisao, materiasVistas, idsVistos, onIniciar, onErro }: {
  f: Fase; aula?: ItemFila; revisao?: ItemFila; materiasVistas: string[]; idsVistos: number[]; onIniciar: (i: ItemFila) => void; onErro: (e: string) => void;
}) {
  const vazio = (t: string) => <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink-3">{t}</p>;
  switch (f.id) {
    case "aquecimento":
      return revisao ? <Flashcards itemId={revisao.id} onErro={onErro} /> : vazio("Sem flashcards vencidos hoje: siga para a próxima fase.");
    case "aula":
      return aula ? (
        <div className="rounded-lg border border-line p-6">
          <div className="text-[13px] text-ink-3">{aula.materia}</div>
          <div className="font-display text-[20px]">{aula.titulo}</div>
          <p className="mt-2 text-[13px] text-ink-2">Assista em blocos de 30 min e feche com um resumo de 5 linhas. A sessão abre por cima da trilha e volta para cá ao encerrar.</p>
          <button onClick={() => onIniciar(aula)} className="mt-4 rounded-md bg-ink px-4 py-2 text-paper"><Play size={14} className="inline" /> Abrir a aula</button>
        </div>
      ) : vazio("Nenhuma aula nova na fila.");
    case "revisao":
      return revisao ? <MetodoRevisao itemId={revisao.id} titulo={revisao.titulo} revisoesFeitas={0} onErro={onErro} /> : vazio("Nenhuma revisão vencida hoje.");
    case "juris":
      return <TreinoNumeros materias={materiasVistas} />;
    case "questoes":
      return idsVistos.length ? <Questoes onErro={onErro} pedido={{ tipo: "aulas", itemIds: idsVistos }} /> : vazio("Ainda não há aula revisada para gerar questões.");
    case "arena":
      return <DesafioDoDia onErro={onErro} />;
    case "oral":
    case "escrita":
      return f.nome.startsWith("Sentença") ? <PraticaSentenca onErro={onErro} /> : <Treino onErro={onErro} />;
    case "chefao":
      return idsVistos.length ? <Questoes onErro={onErro} pedido={{ tipo: "aulas", itemIds: idsVistos }} /> : vazio("Sem matéria vista ainda para o simulado.");
  }
}
