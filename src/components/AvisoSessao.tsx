import { useEffect, useState } from "react";
import { DoorClosed } from "lucide-react";
import { db } from "../db";
import { dataLocal } from "../sm2";
import { avisoSessao, type Aviso, type Sessao } from "../sessao";

/** Faixa bem visível no topo: sessão do Arthur agora (ou em até 30 min) — não entrar no quarto. */
export function AvisoSessao() {
  const [aviso, setAviso] = useState<Aviso>(null);
  useEffect(() => {
    const ver = async () => {
      const lista = await (await db()).select<Sessao[]>(
        "SELECT hora, duracao_min FROM vida_compromissos WHERE data = $1 AND titulo LIKE 'Sessões do Arthur%'", [dataLocal()]);
      const d = new Date();
      setAviso(avisoSessao(lista, d.getHours() * 60 + d.getMinutes()));
    };
    ver().catch(() => {});
    const t = setInterval(() => ver().catch(() => {}), 30_000);
    return () => clearInterval(t);
  }, []);
  if (!aviso) return null;
  const agora = aviso.tipo === "agora";
  return (
    <div className={`flex items-center justify-center gap-3 px-6 py-3 text-[16px] font-semibold ${agora ? "bg-[#b3261e] text-white" : "bg-[#f4c542] text-[#3a2a00]"}`}>
      <DoorClosed size={22} />
      {agora
        ? <>Sessão do Arthur até {aviso.fim} — NÃO ENTRE NO QUARTO, silêncio.</>
        : <>Sessão do Arthur às {aviso.inicio} (em {aviso.faltam} min) — pegue o que precisa do quarto agora.</>}
    </div>
  );
}
