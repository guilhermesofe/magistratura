import { useEffect, useState } from "react";
import { lerPreferencia, salvarPreferencia } from "../db";
import { linkValido } from "../sync";
import { CHAVE_LINK, sincronizar, backupNoDrive, STATUS_GALERIA } from "../syncDb";

/** Configurações: link da ponte do Google Drive e o botão de sincronizar com o celular (roda sozinho a cada 2 min). */
export default function SyncCelular() {
  const [link, setLink] = useState("");
  const [msg, setMsg] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [backup, setBackup] = useState(""), [galeria, setGaleria] = useState("");
  useEffect(() => {
    lerPreferencia(STATUS_GALERIA).then((v) => setGaleria(v ?? "")).catch(() => {});
    lerPreferencia("backup.status").then((v) => setBackup(v ?? "")).catch(() => {});
    lerPreferencia(CHAVE_LINK).then((v) => setLink(v ?? "")).catch(() => {});
    lerPreferencia("sync.ultimo").then((v) => v && setMsg(`Última: ${new Date(v).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}`)).catch(() => {});
  }, []);
  async function agora() {
    if (!linkValido(link)) { setMsg("Cole o link da ponte (termina em /exec?k=…)."); return; }
    setOcupado(true);
    try {
      await salvarPreferencia(CHAVE_LINK, link.trim());
      const r = await sincronizar();
      setMsg(r ? `Sincronizado.${r.chegaram ? ` ${r.chegaram} do celular.` : ""}` : "Link inválido.");
      if (r) setBackup((await backupNoDrive(true)) ?? "");
    } catch (e) { setMsg(`Erro: ${e instanceof Error ? e.message : e}`); }
    setOcupado(false);
  }
  return (
    <div className="max-w-md">
      <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Link da ponte do Drive"
        className="mt-2 w-full rounded border border-line bg-paper px-2 py-1 text-[12px] outline-none focus:border-brass" />
      <button onClick={agora} disabled={ocupado}
        className="mt-2 w-full rounded-md border border-line py-1.5 text-[12.5px] font-medium text-ink-2 hover:border-brass hover:text-ink disabled:opacity-50">
        {ocupado ? "Sincronizando…" : "Sincronizar agora"}
      </button>
      {msg && <p className="mt-1.5 text-[11.5px] text-ink-3">{msg}</p>}
      {galeria && <p className="mt-1 text-[11.5px] text-ink-3">{galeria}</p>}
      {backup && <p className="mt-1 text-[11.5px] text-ink-3">{backup}</p>}
    </div>
  );
}
