import { useEffect, useRef, useState } from "react";
import { Check, Plus, RotateCcw, Timer, X } from "lucide-react";
import { MINUTOS_REVISAO, NOVOS_POR_DIA, novosRestantes, viraCartao, type Motivo } from "../erros";
import { anotarErro, errosParaHoje, resumoErros, reverErro, type ErroG7 } from "../errosDb";

const MOTIVOS: { id: Motivo; rotulo: string }[] = [
  { id: "regra", rotulo: "Não sabia a regra" },
  { id: "atencao", rotulo: "Desatenção" },
  { id: "chute", rotulo: "Chutei" },
];

/** Rever os erros do G7 (1, 7 e 30 dias) e anotar novos (máx. 5 por dia). */
export default function CadernoErros({ onErro, onVazio }: { onErro: (e: string) => void; onVazio?: () => void }) {
  const [fila, setFila] = useState<ErroG7[]>([]);
  const [resumo, setResumo] = useState({ hoje: 0, criadosHoje: 0, ativos: 0, fixados: 0 });
  const [revendo, setRevendo] = useState(false);
  const [virado, setVirado] = useState(false);
  const [novo, setNovo] = useState(false);
  const [inicio, setInicio] = useState<number | null>(null);
  const [agora, setAgora] = useState(Date.now());
  const carregar = () => Promise.all([errosParaHoje(), resumoErros()]).then(([f, r]) => { setFila(f); setResumo(r); }).catch((e) => onErro(String(e)));
  useEffect(() => { Promise.all([errosParaHoje(), carregar()]).then(([l]) => { if (!l.length) onVazio?.(); }).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!inicio) return; const t = setInterval(() => setAgora(Date.now()), 15000); return () => clearInterval(t); }, [inicio]);

  const minutos = inicio ? Math.floor((agora - inicio) / 60000) : 0;
  const passou = minutos >= MINUTOS_REVISAO;
  const atual = fila[0];

  const responder = async (lembrou: boolean) => {
    if (!atual) return;
    try { await reverErro(atual, lembrou); setVirado(false); setFila(fila.slice(1)); resumoErros().then(setResumo); } catch (e) { onErro(String(e)); }
  };

  return (
    <section className="mb-8 rounded-lg border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <div className="eyebrow">Erros do G7 · revisão em 1, 7 e 30 dias</div>
          <h2 className="mt-1 font-display text-[22px]">
            {resumo.hoje ? <>Hoje: revisar <span className="text-brass">{resumo.hoje}</span> {resumo.hoje === 1 ? "cartão" : "cartões"}</> : "Nenhum cartão para hoje"}
          </h2>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            Máximo de {MINUTOS_REVISAO} min · {resumo.ativos} em revisão · {resumo.fixados} fixados · novos hoje: {resumo.criadosHoje}/{NOVOS_POR_DIA}
          </p>
        </div>
        {!revendo && resumo.hoje > 0 && (
          <button onClick={() => { setRevendo(true); setInicio(Date.now()); setAgora(Date.now()); }} className="rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink">Começar revisão</button>
        )}
        <button onClick={() => setNovo(!novo)} className="flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-[13px] text-ink-2 hover:border-brass hover:text-ink">
          <Plus size={14} /> Anotar erro
        </button>
      </div>

      {novo && <NovoErro restantes={novosRestantes(resumo.criadosHoje)} onSalvo={() => { setNovo(false); carregar(); }} onCancelar={() => setNovo(false)} onErro={onErro} />}

      {revendo && (
        <div className="mt-5">
          <div className={`mb-3 flex items-center gap-1.5 text-[12.5px] ${passou ? "font-semibold text-brass" : "text-ink-3"}`}>
            <Timer size={13} /> {minutos} de {MINUTOS_REVISAO} min{passou && " — tempo esgotado: pare aqui, o resto fica para amanhã"}
          </div>
          {atual ? (
            <div className="rounded-md border border-line bg-paper p-5">
              <div className="text-[11.5px] uppercase tracking-wide text-ink-3">{[atual.disciplina, atual.origem].filter(Boolean).join(" · ")}</div>
              <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed">{atual.pergunta}</p>
              {virado ? (
                <>
                  <div className="mt-4 border-t border-line pt-4 whitespace-pre-wrap text-[14.5px] leading-relaxed text-ink">{atual.regra}</div>
                  {atual.fonte && <div className="mt-2 text-[12px] text-ink-3">Fonte: {atual.fonte}</div>}
                  <div className="mt-5 flex gap-2">
                    <button onClick={() => responder(false)} className="flex items-center gap-1.5 rounded-md border border-line px-3.5 py-2 text-[13px]"><X size={14} /> Esqueci (amanhã)</button>
                    <button onClick={() => responder(true)} className="flex items-center gap-1.5 rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink"><Check size={14} /> Lembrei</button>
                  </div>
                </>
              ) : (
                <button onClick={() => setVirado(true)} className="mt-5 flex items-center gap-1.5 rounded-md border border-line px-3.5 py-2 text-[13px]"><RotateCcw size={14} /> Tente lembrar a regra e vire</button>
              )}
            </div>
          ) : (
            <div className="rounded-md border border-dashed border-line p-5 text-center text-[13.5px] text-ink-2">
              Revisão de hoje concluída. <button onClick={() => { setRevendo(false); setInicio(null); }} className="ml-1 text-brass underline">Fechar</button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function NovoErro({ restantes, onSalvo, onCancelar, onErro }: { restantes: number; onSalvo: () => void; onCancelar: () => void; onErro: (e: string) => void }) {
  const [f, setF] = useState({ disciplina: "", pergunta: "", regra: "", motivo: "regra" as Motivo, fonte: "", origem: "" });
  const primeiro = useRef<HTMLInputElement>(null);
  useEffect(() => { primeiro.current?.focus(); }, []);
  const cartao = viraCartao(f.motivo);
  const bloqueado = cartao && restantes === 0;
  const ok = f.pergunta.trim() && f.regra.trim() && !bloqueado;
  const campo = "w-full rounded-md border border-line bg-paper px-3 py-2 text-[13.5px] outline-none focus:border-brass";
  const salvar = async () => { if (!ok) return; try { await anotarErro(f); onSalvo(); } catch (e) { onErro(String(e)); } };

  return (
    <div className="mt-5 grid gap-3 rounded-md border border-line bg-paper p-4">
      <div className="flex flex-wrap gap-2">
        {MOTIVOS.map((m) => (
          <button key={m.id} onClick={() => setF({ ...f, motivo: m.id })}
            className={`rounded-full border px-3 py-1 text-[12.5px] ${f.motivo === m.id ? "border-brass bg-sunken text-ink" : "border-line text-ink-3"}`}>{m.rotulo}</button>
        ))}
      </div>
      <p className="text-[12px] text-ink-3">
        {cartao
          ? (restantes ? `Vira cartão de revisão (1, 7 e 30 dias). Ainda cabem ${restantes} hoje.` : `Limite de ${NOVOS_POR_DIA} cartões novos por dia atingido. Anote amanhã.`)
          : "Fica só anotado, sem cartão: esse erro não se resolve decorando."}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input ref={primeiro} className={campo} placeholder="Disciplina (ex.: Penal)" value={f.disciplina} onChange={(e) => setF({ ...f, disciplina: e.target.value })} />
        <input className={campo} placeholder="Origem (ex.: Simulado 5 – Intensivo I)" value={f.origem} onChange={(e) => setF({ ...f, origem: e.target.value })} />
      </div>
      <textarea className={campo} rows={2} placeholder="Pergunta curta (frente do cartão)" value={f.pergunta} onChange={(e) => setF({ ...f, pergunta: e.target.value })} />
      <textarea className={campo} rows={3} placeholder="A regra certa (verso)" value={f.regra} onChange={(e) => setF({ ...f, regra: e.target.value })} />
      <input className={campo} placeholder="Fonte: apostila / aula (opcional)" value={f.fonte} onChange={(e) => setF({ ...f, fonte: e.target.value })} />
      <div className="flex justify-end gap-2">
        <button onClick={onCancelar} className="rounded-md px-3 py-2 text-[13px] text-ink-3">Cancelar</button>
        <button disabled={!ok} onClick={salvar} className="rounded-md bg-brand px-3.5 py-2 text-[13px] font-semibold text-brand-ink disabled:opacity-40">Salvar</button>
      </div>
    </div>
  );
}
