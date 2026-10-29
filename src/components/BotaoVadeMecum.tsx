import { invoke } from "@tauri-apps/api/core";
import { Scale } from "lucide-react";

export const abrirVadeMecum = () => invoke("abrir_vade_mecum").catch(() => {});

/** Atalho para o Vade Mecum (janela própria), disponível nas telas de estudo e de leitura. */
export default function BotaoVadeMecum({ onClick, ativo = false }: { onClick?: () => void; ativo?: boolean } = {}) {
  return (
    <button onClick={onClick ?? abrirVadeMecum} title={onClick ? "Vade Mecum ao lado da apostila" : "Abrir o Vade Mecum (F2)"}
      className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[12.5px] hover:border-brass hover:text-ink ${ativo ? "border-brass bg-brass/15 text-ink" : "border-line text-ink-2"}`}>
      <Scale size={13} /> Vade Mecum
    </button>
  );
}
