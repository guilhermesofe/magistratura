import { useEffect, useRef, useState } from "react";
import { openPath, openUrl } from "@tauri-apps/plugin-opener";
import { BookOpen, Check, ExternalLink, Flame, Music, X } from "lucide-react";
import { concluirInedita, registrarRevisao, type ItemFila } from "../db";
import { FONTES } from "../fontes";
import { BOTOES, urlYoutube } from "../sm2";

const CORES_BOTOES = [
  "border-red-300 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950 dark:text-red-300",
  "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300",
  "border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300",
  "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
];

export default function SessaoEstudo({ item, onEncerrar, onErro }: {
  item: ItemFila; onEncerrar: (msg?: string) => void; onErro: (e: string) => void;
}) {
  const f = FONTES[item.fonte];
  const temVerso = item.fonte === "flashcard" || item.fonte === "oral";
  const [revelado, setRevelado] = useState(!temVerso);
  const salvando = useRef(false);

  // Gatilho sonoro: no estudo teórico, abre a trilha no navegador logado (YouTube Premium)
  useEffect(() => {
    if (item.fonte === "pdf" && item.gatilho_sonoro) abrirTrilha();
  }, [item.id]);

  function abrirTrilha() {
    if (item.gatilho_sonoro) openUrl(urlYoutube(item.gatilho_sonoro)).catch((e) => onErro(String(e)));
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
    <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="sticky top-0 flex items-center gap-3 border-b border-slate-200 bg-white px-5 py-4 dark:border-slate-800 dark:bg-slate-900">
          <span className={`grid h-9 w-9 place-items-center rounded-lg ${f.cor}`}><f.Icone size={18} /></span>
          <div className="flex-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{f.rotulo}</div>
            <div className="text-sm text-slate-500">{item.materia}</div>
          </div>
          <button onClick={() => onEncerrar()} className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800" aria-label="Fechar">
            <X size={17} />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-3 rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-red-600 text-white"><Music size={19} /></span>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-red-600 dark:text-red-400">Gatilho Sonoro</div>
              <div className="truncate text-sm text-slate-600 dark:text-slate-300">
                {item.gatilho_sonoro ? "Toca na sua conta YouTube Premium, em 2º plano" : "Nenhuma trilha definida para esta matéria"}
              </div>
            </div>
            {item.gatilho_sonoro && (
              <button onClick={abrirTrilha} className="flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700">
                <ExternalLink size={14} /> Abrir trilha
              </button>
            )}
          </div>

          <div className="mt-5">
            {item.fonte === "pdf" && (
              <div>
                <h2 className="mb-3 font-display text-xl font-semibold">{item.titulo}</h2>
                {item.caminho_pdf ? (
                  <button
                    onClick={() => openPath(item.caminho_pdf!).catch((e) => onErro(String(e)))}
                    className="flex w-full items-center gap-2.5 rounded-xl border border-blue-200 bg-blue-50 p-4 font-semibold text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300"
                  >
                    <BookOpen size={18} /> Abrir aula em PDF
                  </button>
                ) : (
                  <p className="text-sm text-slate-500">Nenhum arquivo PDF vinculado.</p>
                )}
              </div>
            )}

            {item.fonte === "qconcursos" && (
              <div>
                <h2 className="mb-3 font-display text-xl font-semibold">{item.titulo}</h2>
                {item.url_caderno && (
                  <button
                    onClick={() => openUrl(item.url_caderno!).catch((e) => onErro(String(e)))}
                    className="flex w-full items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 font-semibold text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
                  >
                    <ExternalLink size={18} /> Abrir bateria no Qconcursos
                  </button>
                )}
                <p className="mt-2 text-xs text-slate-400">Resolva o caderno e avalie o desempenho para reagendar o tema.</p>
              </div>
            )}

            {temVerso && (
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {item.fonte === "oral" ? "Pergunta discursiva" : "Frente"}
                </div>
                <div className="whitespace-pre-wrap rounded-xl bg-slate-100 p-4 font-display text-lg leading-snug dark:bg-slate-800">
                  {item.frente || item.titulo}
                </div>
                {revelado ? (
                  <>
                    <div className="mb-2 mt-4 text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
                      {item.fonte === "oral" ? "Roteiro de resposta" : "Verso"}
                    </div>
                    <div className="whitespace-pre-wrap rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-[15px] leading-relaxed dark:border-emerald-800 dark:bg-emerald-950">
                      {item.verso || "(sem resposta cadastrada)"}
                    </div>
                  </>
                ) : (
                  <button
                    onClick={() => setRevelado(true)}
                    className="mt-3 w-full rounded-xl border border-dashed border-slate-300 py-3 font-semibold text-blue-600 dark:border-slate-700"
                  >
                    Revelar resposta <span className="text-xs text-slate-400">(Espaço)</span>
                  </button>
                )}
                {item.fonte === "oral" && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-700 dark:bg-violet-950 dark:text-violet-300">
                    <Flame size={15} /> Regra Prova Oral: revisões sempre agendadas para mais de 30 dias.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6">
            {item.status === "inedita" ? (
              <button onClick={concluir} className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-bold text-white hover:bg-blue-700">
                <Check size={18} /> Concluir · registrar Data Zero
              </button>
            ) : (
              <>
                <div className="mb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Como foi sua evocação? (SM-2)
                </div>
                <div className={`grid grid-cols-4 gap-2 ${revelado ? "" : "pointer-events-none opacity-40"}`}>
                  {BOTOES.map((b, idx) => (
                    <button
                      key={b.tecla}
                      onClick={() => avaliar(b.qualidade, b.rotulo)}
                      className={`flex flex-col items-center gap-0.5 rounded-xl border py-3 font-bold ${CORES_BOTOES[idx]}`}
                    >
                      <span className="text-[11px] tabular-nums opacity-70">{b.tecla}</span>
                      {b.rotulo}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
