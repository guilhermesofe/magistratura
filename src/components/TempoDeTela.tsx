import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { lerPreferencia, salvarPreferencia } from "../db";
import { dataLocal } from "../sm2";

// Relógio de estudo: só soma com a janela do VerLex visível E em foco (minimizado ou com outro
// programa na frente, para sozinho) e pode ser pausado/continuado à mão. Fica sempre à vista.
const PREFIXO = "tempo_tela:";
const CHAVE_PAUSA = "tempo_tela_pausado";

export function emTela(): boolean {
  return document.visibilityState === "visible" && document.hasFocus();
}

export function relogio(seg: number): string {
  const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60), s = seg % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function horas(seg: number): string {
  const h = Math.floor(seg / 3600), m = Math.floor((seg % 3600) / 60);
  return h > 0 ? `${h}h${String(m).padStart(2, "0")}` : `${m} min`;
}

export default function TempoDeTela() {
  const [hoje, setHoje] = useState(0);
  const [total, setTotal] = useState(0);
  const [foco, setFoco] = useState(emTela());
  const [pausado, setPausado] = useState(false);
  const pausadoRef = useRef(false);
  const pendente = useRef(0); // segundos ainda não gravados
  const dia = useRef(dataLocal());

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const h = Number(await lerPreferencia(PREFIXO + dia.current)) || 0;
        const t = Number(await lerPreferencia(PREFIXO + "total")) || 0;
        const p = (await lerPreferencia(CHAVE_PAUSA)) === "1";
        if (vivo) { setHoje((x) => x + h); setTotal((x) => x + t); pausadoRef.current = p; setPausado(p); }
      } catch { /* fora do aplicativo: conta só nesta sessão */ }
    })();

    const gravar = async () => {
      const s = pendente.current;
      if (!s) return;
      pendente.current = 0;
      try {
        const d = dia.current;
        const h = Number(await lerPreferencia(PREFIXO + d)) || 0;
        const t = Number(await lerPreferencia(PREFIXO + "total")) || 0;
        await salvarPreferencia(PREFIXO + d, String(h + s));
        await salvarPreferencia(PREFIXO + "total", String(t + s));
      } catch {
        pendente.current += s;
      }
    };

    const tique = setInterval(() => {
      const on = emTela();
      setFoco(on);
      const d = dataLocal();
      if (d !== dia.current) {
        void gravar();
        dia.current = d;
        setHoje(0);
      }
      if (!on || pausadoRef.current) return;
      pendente.current += 1;
      setHoje((x) => x + 1);
      setTotal((x) => x + 1);
    }, 1000);
    const salvar = setInterval(() => void gravar(), 30_000);
    const aoSair = () => { if (!emTela()) void gravar(); };
    document.addEventListener("visibilitychange", aoSair);
    window.addEventListener("blur", aoSair);
    window.addEventListener("beforeunload", aoSair);
    return () => {
      vivo = false;
      clearInterval(tique);
      clearInterval(salvar);
      document.removeEventListener("visibilitychange", aoSair);
      window.removeEventListener("blur", aoSair);
      window.removeEventListener("beforeunload", aoSair);
      void gravar();
    };
  }, []);

  function alternar() {
    const p = !pausadoRef.current;
    pausadoRef.current = p;
    setPausado(p);
    salvarPreferencia(CHAVE_PAUSA, p ? "1" : null).catch(() => {});
  }

  // Reiniciar: sempre pergunta antes; zera só o de hoje ou também o total
  const [confirmar, setConfirmar] = useState(false);
  async function zerar(tudo: boolean) {
    pendente.current = 0;
    setHoje(0);
    if (tudo) setTotal(0); else setTotal((t) => Math.max(0, t - hoje));
    try {
      await salvarPreferencia(PREFIXO + dia.current, "0");
      await salvarPreferencia(PREFIXO + "total", String(tudo ? 0 : Math.max(0, total - hoje)));
    } catch { /* fora do aplicativo */ }
    setConfirmar(false);
  }

  const contando = foco && !pausado;
  const estado = pausado ? "Pausado" : foco ? "Contando" : "Fora da tela";

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex select-none items-center gap-3 rounded-2xl border border-brass/40 bg-ink/90 py-2 pl-4 pr-2 text-paper shadow-[0_10px_30px_rgba(0,0,0,0.35)] backdrop-blur-md"
      title={`Tempo com o VerLex na tela hoje. Só conta com a janela visível e em foco. Total: ${horas(total)}`}
    >
      <span className="relative flex h-2.5 w-2.5">
        {contando && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brass opacity-60" />}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${contando ? "bg-brass" : pausado ? "bg-paper/40" : "bg-q1/80"}`} />
      </span>
      <div className="leading-none">
        <div className={`num font-display text-[22px] tabular-nums tracking-wide ${contando ? "text-paper" : "text-paper/55"}`}>{relogio(hoje)}</div>
        <div className="mt-1 text-[10.5px] uppercase tracking-[0.14em] text-paper/55">
          {estado} · {horas(total)} no total
        </div>
      </div>
      {confirmar ? (
        <div className="flex items-center gap-1.5 text-[11.5px]">
          <span className="text-paper/80">Tem certeza?</span>
          <button onClick={() => zerar(false)} className="rounded-lg bg-brass/25 px-2 py-1 text-brass hover:bg-brass hover:text-ink">Zerar hoje</button>
          <button onClick={() => zerar(true)} className="rounded-lg bg-q1/25 px-2 py-1 text-[#ffb3b3] hover:bg-q1 hover:text-paper">Zerar tudo</button>
          <button onClick={() => setConfirmar(false)} className="rounded-lg px-2 py-1 text-paper/60 hover:text-paper">Não</button>
        </div>
      ) : (
        <button onClick={() => setConfirmar(true)} aria-label="Reiniciar o relógio" title="Reiniciar o relógio (pergunta antes)"
          className="grid h-9 w-9 place-items-center rounded-xl text-paper/50 transition-colors hover:bg-paper/10 hover:text-paper">
          <RotateCcw size={15} />
        </button>
      )}
      <button
        onClick={alternar}
        aria-label={pausado ? "Continuar a contagem" : "Pausar a contagem"}
        title={pausado ? "Continuar" : "Pausar"}
        className="grid h-9 w-9 place-items-center rounded-xl bg-brass/20 text-brass transition-colors hover:bg-brass hover:text-ink"
      >
        {pausado ? <Play size={16} fill="currentColor" /> : <Pause size={16} fill="currentColor" />}
      </button>
    </div>
  );
}
