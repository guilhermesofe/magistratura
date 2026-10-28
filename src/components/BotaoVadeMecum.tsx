import { invoke } from "@tauri-apps/api/core";
import { Scale } from "lucide-react";

export const abrirVadeMecum = () => invoke("abrir_vade_mecum").catch(() => {});

/** Atalho para o Vade Mecum (janela própria), disponível nas telas de estudo e de leitura. */
export default function BotaoVadeMecum() {
  return (
    <button onClick={abrirVadeMecum} title="Abrir o Vade Mecum (F2)"
      className="flex items-center gap-1.5 rounded-md border border-line px-2.5 py-1.5 text-[12.5px] text-ink-2 hover:border-brass hover:text-ink">
      <Scale size={13} /> Vade Mecum
    </button>
  );
}
