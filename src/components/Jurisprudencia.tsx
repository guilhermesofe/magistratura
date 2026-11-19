import { useEffect, useState } from "react";
import { listarJuris } from "../db";
import GrafoJuris from "./GrafoJuris";
import TreinoNumeros from "./TreinoNumeros";

/** Aba de jurisprudência: o grafo 3D do STF e do STJ e o treino para decorar os números. */
export default function Jurisprudencia() {
  const [parte, setParte] = useState<"grafo" | "numeros">("grafo");
  const [materias, setMaterias] = useState<string[]>([]);
  useEffect(() => { listarJuris().then((l) => setMaterias([...new Set(l.map((d) => d.materia))].sort((a, b) => a.localeCompare(b, "pt-BR")))).catch(() => {}); }, [parte]);
  const aba = (id: typeof parte, rotulo: string) => (
    <button onClick={() => setParte(id)} className={`rounded-md px-3 py-1.5 text-[13px] ${parte === id ? "bg-ink text-paper" : "text-ink-2 hover:bg-sunken"}`}>{rotulo}</button>
  );
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1">{aba("grafo", "Grafo 3D")}{aba("numeros", "Decorar números")}</div>
      {parte === "grafo" ? <GrafoJuris /> : <TreinoNumeros materias={materias} />}
    </div>
  );
}
