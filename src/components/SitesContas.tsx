import EscolhaTema from "./EscolhaTema";
import SyncCelular from "./SyncCelular";
import { EditarSessoes } from "./EditarSessoes";
import { useEffect, useState } from "react";
import { Check, ChevronDown, ExternalLink, KeyRound, Link2, Search } from "lucide-react";
import { lerPreferencia, salvarLinkMateria, salvarPreferencia, type Materia } from "../db";
import { SITES, abrirSite, apagarCredencial, enderecoDoSite, salvarCredencial, usuarioSalvo, type IdSite } from "../sites";

const campo = "w-full rounded-md border border-line bg-surface px-3 py-2 text-[13.5px] text-ink outline-none placeholder:text-ink-3 focus:border-brass";
export const CHAVE_MODELO = (id: IdSite) => `modelo_busca_${id}`;

/** Sites com filtro guardado por matéria (o G7 guarda por aula, na sessão). */
type SitePorMateria = "qconcursos" | "dizer";

/** Login dos sites, modelo de busca e filtros guardados por matéria. */
export default function SitesContas({ materias, onSalvo, onErro }: {
  materias: Materia[]; onSalvo: (msg: string) => void; onErro: (e: string) => void;
}) {
  return (
    <div>
      <h1 className="mb-6 font-display text-[34px] font-normal tracking-tight">Configurações</h1>
      <EscolhaTema />
      <Dobra titulo="Celular"><SyncCelular /></Dobra>
      <Dobra titulo="Sessões do Arthur"><EditarSessoes onSalvo={onSalvo} onErro={onErro} /></Dobra>
      <Dobra titulo="Logins dos sites">
      <p className="mb-4 max-w-2xl text-[13px] text-ink-3">A senha fica no cofre do Windows e só preenche a tela de entrada; você clica em “Entrar”.</p>
      <div className="mb-10 grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
        {(Object.keys(SITES) as IdSite[]).map((id) => <CartaoSite key={id} id={id} onSalvo={onSalvo} onErro={onErro} />)}
      </div>

      </Dobra>
      <Dobra titulo="Filtros por matéria">
      <p className="mb-4 mt-1 max-w-2xl text-[13px] text-ink-3">
        Abra o site, monte o filtro da matéria (disciplina, assunto, banca, ano) e clique em “Guardar da janela”. A partir
        daí, “Questões” e “Jurisprudência” na sessão de estudo abrem direto nele.
      </p>
      <div className="overflow-x-auto rounded-md border border-line bg-surface">
        <div className="min-w-[760px]">
          {materias.map((m) => <LinhaMateria key={m.id} materia={m} onSalvo={onSalvo} onErro={onErro} />)}
        </div>
      </div>
      </Dobra>
    </div>
  );
}

/** Uma parte das configurações: fechada até clicar. */
function Dobra({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <details className="group/d mb-3 rounded-lg border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center px-5 py-4 font-display text-[20px]">{titulo}<ChevronDown size={17} className="ml-auto text-ink-3 transition-transform group-open/d:rotate-180" /></summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}

function CartaoSite({ id, onSalvo, onErro }: { id: IdSite; onSalvo: (m: string) => void; onErro: (e: string) => void }) {
  const s = SITES[id];
  const [usuario, setUsuario] = useState<string | null>(null);
  const [form, setForm] = useState({ usuario: "", senha: "" });
  const [modelo, setModelo] = useState("");

  useEffect(() => {
    usuarioSalvo(id).then(setUsuario).catch((e) => onErro(String(e)));
    lerPreferencia(CHAVE_MODELO(id)).then((v) => setModelo(v ?? "")).catch((e) => onErro(String(e)));
  }, [id, onErro]);

  async function guardarLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!form.usuario || !form.senha) return onErro("Preencha usuário e senha.");
    try {
      await salvarCredencial(id, form.usuario, form.senha);
      setUsuario(form.usuario);
      setForm({ usuario: "", senha: "" });
      onSalvo(`Login do ${s.nome} guardado no cofre do Windows.`);
    } catch (err) {
      onErro(String(err));
    }
  }

  return (
    <section className="rounded-md border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <h3 className="flex-1 font-display text-[19px]">{s.nome}</h3>
        <button onClick={() => abrirSite(id, s.inicio).catch((e) => onErro(String(e)))}
          className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink hover:opacity-90">
          <ExternalLink size={13} /> Abrir
        </button>
      </div>

      <div className="mt-4 flex items-center gap-2 text-[13px]">
        <KeyRound size={14} className="text-brass" />
        {usuario ? (
          <>
            <span className="text-ink-2">Login guardado: <span className="font-medium text-ink">{usuario}</span></span>
            <button onClick={() => apagarCredencial(id).then(() => { setUsuario(null); onSalvo("Login removido."); }).catch((e) => onErro(String(e)))}
              className="ml-auto text-[12px] text-ink-3 hover:text-q1">Remover</button>
          </>
        ) : (
          <span className="text-ink-3">Nenhum login guardado.</span>
        )}
      </div>
      <form onSubmit={guardarLogin} className="mt-3 grid grid-cols-[1fr_1fr_auto] gap-2">
        <input id={`usuario-${id}`} autoComplete="off" className={campo} placeholder="E-mail ou usuário" value={form.usuario}
          onChange={(e) => setForm({ ...form, usuario: e.target.value })} />
        <input id={`senha-${id}`} type="password" autoComplete="new-password" className={campo} placeholder="Senha" value={form.senha}
          onChange={(e) => setForm({ ...form, senha: e.target.value })} />
        <button type="submit" className="rounded-md border border-line px-3 text-[12.5px] font-medium text-ink-2 hover:border-brass hover:text-ink">
          {usuario ? "Trocar" : "Guardar"}
        </button>
      </form>

      <label className="mt-5 block text-[12.5px] font-medium text-ink-2" htmlFor={`modelo-${id}`}>
        Modelo de busca (opcional) — use {"{termo}"} onde entra o tema da aula
      </label>
      <div className="mt-1.5 flex gap-2">
        <input id={`modelo-${id}`} className={campo} placeholder={`${s.inicio}...{termo}`} value={modelo} onChange={(e) => setModelo(e.target.value)} />
        <button onClick={() => salvarPreferencia(CHAVE_MODELO(id), modelo).then(() => onSalvo("Modelo de busca salvo.")).catch((e) => onErro(String(e)))}
          className="rounded-md border border-line px-3 text-[12.5px] font-medium text-ink-2 hover:border-brass hover:text-ink">Salvar</button>
      </div>
      <p className="mt-1.5 text-[11.5px] text-ink-3">Dica: faça uma busca no site, copie o endereço e troque o texto buscado por {"{termo}"}.</p>
    </section>
  );
}

function LinhaMateria({ materia, onSalvo, onErro }: { materia: Materia; onSalvo: (m: string) => void; onErro: (e: string) => void }) {
  const [links, setLinks] = useState({ qconcursos: materia.link_qconcursos ?? "", dizer: materia.link_dizer ?? "" });

  async function guardarDaJanela(id: SitePorMateria) {
    try {
      const url = await enderecoDoSite(id);
      if (!url) return onErro(`Abra o ${SITES[id].nome} e monte o filtro antes de guardar.`);
      await salvarLinkMateria(materia.id, id, url);
      setLinks((l) => ({ ...l, [id]: url }));
      onSalvo(`Filtro de ${materia.nome} guardado.`);
    } catch (e) {
      onErro(String(e));
    }
  }

  return (
    <div className="grid grid-cols-[200px_1fr_1fr] items-start gap-3 border-b border-line px-4 py-3 last:border-0">
      <div className="pt-2 text-[13.5px] font-medium">{materia.nome}</div>
      {(["qconcursos", "dizer"] as SitePorMateria[]).map((id) => (
        <div key={id}>
          <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-3">
            {id === "qconcursos" ? <Search size={11} /> : <Link2 size={11} />} {id === "qconcursos" ? "Filtro de questões" : "Busca de jurisprudência"}
            {links[id] && <Check size={12} className="text-flash" />}
          </div>
          <div className="flex gap-1.5">
            <input aria-label={`${SITES[id].nome} · ${materia.nome}`} className={`${campo} py-1.5 text-[12px]`} placeholder="Sem filtro guardado"
              value={links[id]} onChange={(e) => setLinks({ ...links, [id]: e.target.value })}
              onBlur={() => salvarLinkMateria(materia.id, id, links[id]).catch((e) => onErro(String(e)))} />
            <button onClick={() => guardarDaJanela(id)} title="Guardar o endereço aberto na janela do site"
              className="whitespace-nowrap rounded-md border border-line px-2 text-[11.5px] text-ink-2 hover:border-brass hover:text-ink">Guardar da janela</button>
          </div>
        </div>
      ))}
    </div>
  );
}
