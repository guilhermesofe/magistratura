import { useCallback, useEffect, useState } from "react";
import { CalendarDays, DatabaseBackup, Target } from "lucide-react";
import { contarAgendadas, fazerBackup, filaDoDia, listarMaterias, type ItemFila, type Materia } from "./db";
import MetaDoDia from "./components/MetaDoDia";
import ModalOlfativo from "./components/ModalOlfativo";
import SessaoEstudo from "./components/SessaoEstudo";
import Cadastro from "./components/Cadastro";
import Materias from "./components/Materias";

type Aba = "hoje" | "cadastro" | "materias";
const ABAS: { id: Aba; rotulo: string }[] = [
  { id: "hoje", rotulo: "Meta do Dia" },
  { id: "cadastro", rotulo: "Cadastrar" },
  { id: "materias", rotulo: "Matérias & Gatilhos" },
];

export default function App() {
  const [aba, setAba] = useState<Aba>("hoje");
  const [fila, setFila] = useState<ItemFila[]>([]);
  const [agendadas, setAgendadas] = useState(0);
  const [materias, setMaterias] = useState<Materia[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  // Fluxo da sessão: modal olfativo obrigatório → estudo
  const [item, setItem] = useState<ItemFila | null>(null);
  const [ambientePronto, setAmbientePronto] = useState(false);

  const recarregar = useCallback(async () => {
    try {
      const [f, a, m] = await Promise.all([filaDoDia(), contarAgendadas(), listarMaterias()]);
      setFila(f);
      setAgendadas(a);
      setMaterias(m);
      setErro(null);
    } catch (e) {
      setErro(String(e));
    }
  }, []);

  useEffect(() => {
    recarregar();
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
    } catch (e) {
      setErro(`Falha no backup: ${e}`);
    }
  }

  return (
    <div className="min-h-screen pb-12">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3.5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Target size={21} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-xl font-semibold leading-tight">Orquestração Magistral</h1>
            <p className="truncate text-[13px] font-medium text-slate-500 dark:text-slate-400">
              Dr. Guilherme Soares Ferreira · OAB/MG 204.257
            </p>
          </div>
          <span className="hidden items-center gap-1.5 text-sm font-medium text-slate-500 sm:flex">
            <CalendarDays size={15} />
            {new Date().toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" })}
          </span>
          <button
            onClick={backup}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <DatabaseBackup size={15} /> Backup
          </button>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 px-6">
          {ABAS.map((a) => (
            <button
              key={a.id}
              onClick={() => setAba(a.id)}
              className={`border-b-2 px-3 pb-2.5 text-sm font-semibold transition ${
                aba === a.id
                  ? "border-blue-600 text-blue-600 dark:text-blue-400"
                  : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
            >
              {a.rotulo}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto mt-6 max-w-6xl px-6">
        {erro && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {erro.includes("plugin") || erro.includes("invoke")
              ? "O banco local só está disponível no aplicativo. Rode com `npm run tauri dev`."
              : erro}
          </div>
        )}
        {aba === "hoje" && <MetaDoDia fila={fila} agendadas={agendadas} materias={materias} onIniciar={setItem} />}
        {aba === "cadastro" && (
          <Cadastro materias={materias} onSalvo={(msg) => { setAviso(msg); recarregar(); }} onErro={setErro} />
        )}
        {aba === "materias" && (
          <Materias materias={materias} onSalvo={(msg) => { setAviso(msg); recarregar(); }} onErro={setErro} />
        )}
      </main>

      {item && !ambientePronto && (
        <ModalOlfativo item={item} onConfirmar={() => setAmbientePronto(true)} onCancelar={() => encerrar()} />
      )}
      {item && ambientePronto && <SessaoEstudo item={item} onEncerrar={encerrar} onErro={setErro} />}

      {aviso && (
        <div className="fixed bottom-6 left-1/2 z-50 max-w-[90%] -translate-x-1/2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xl dark:bg-white dark:text-slate-900">
          {aviso}
        </div>
      )}
    </div>
  );
}
