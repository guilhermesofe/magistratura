import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ForceGraph3D, { type ForceGraph3DInstance } from "3d-force-graph";
import * as THREE from "three";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { open } from "@tauri-apps/plugin-dialog";
import { AppWindow, ExternalLink, FileUp, Link2, Maximize2, Minimize2, Pencil, Plus, Scale, Search, Trash2, X } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { createPortal } from "react-dom";

export const abrirMapaJuris = () => invoke("abrir_mapa_juris").catch(() => {});
import {
  apostilasDaJuris, comentariosJuris, desvincularJuris, excluirComentarioJuris, salvarComentarioJuris, excluirJuris, importarJuris, lerArquivo, listarJuris, listarMaterias, pdfPorId, questoesDaJuris,
  salvarJuris, todasApostilasDaJuris, vincularJuris, vinculosJuris,
  type ApostilaDaJuris, type Arquivo, type ComentarioJuris, type VinculoJuris,
} from "../db";
import { ROTULO_SITUACAO, ROTULO_TIPO, nomeCurto, superada, type Decisao, type Situacao, type TipoJuris, type Tribunal } from "../juris";
import Visualizador from "./Visualizador";
import InfoInstrumento from "./InfoInstrumento";

/** Cor de cada matéria (as demais recebem uma cor da paleta extra, na ordem). */
const COR_MATERIA: Record<string, string> = {
  // tons de pedra preciosa, com luminosidade parecida: nenhuma matéria "apaga" a outra no fundo escuro
  "Direito Constitucional": "#ff6b6b", "Direito Administrativo": "#ffb547", "Direito Civil": "#4ade80", "Direito Processual Civil": "#2dd4bf",
  "Direito Penal": "#f43f5e", "Direito Processual Penal": "#a78bfa", "Direito Tributário": "#60a5fa", "Direito Empresarial": "#818cf8",
  "Direito do Consumidor": "#22d3ee", "Direito Ambiental": "#a3e635", "Direito Eleitoral": "#fb923c", "Direito da Criança e do Adolescente": "#f472b6",
  "Direito Previdenciário": "#facc15", "Direito Internacional": "#e879f9", "Direitos Humanos": "#fda4af", "Formação Humanística": "#c4b5fd",
};
const EXTRA = ["#fca5a5", "#5eead4", "#bef264", "#d8b4fe", "#7dd3fc", "#fdba74", "#86efac", "#f9a8d4"];
const COR_SUPERADA = "#6b7280";

type TipoNo = "nucleo" | "materia" | "assunto" | "decisao" | "apostila";
interface NoG { id: string; tipo: TipoNo; rotulo: string; cor: string; tamanho: number; decisao?: Decisao; materia?: string; tribunal?: Tribunal; arquivoId?: number; pagina?: number; filhos: number }
interface ArestaG { source: string; target: string; tipo: "hierarquia" | "superada_por" | "relacionada" | "semelhante" | "apostila" | "assunto" }

const VAZIA: Omit<Decisao, "id" | "chave"> = {
  tribunal: "STF", tipo: "sumula", numero: "", processo: null, materia: "Direito Constitucional", assunto: "", enunciado: "",
  situacao: "vigente", nota: null, efeito: null, julgado_em: null, url: null,
};

/**
 * Grafo de conhecimento 3D da jurisprudência do STF e do STJ, ligada por matéria e assunto:
 * núcleo → matérias → assuntos → decisões dos dois tribunais juntas; assuntos de mesmo nome em matérias
 * diferentes se ligam, e as decisões se ligam por superação, por citação e às apostilas onde aparecem.
 * Clicar num nó abre os seus filhos; tudo offline, a partir do catálogo guardado no VerLex.
 */
/** janela: ocupa a janela própria inteira; onFechar: aberto por cima de outra tela (ex.: durante a aula), já em tela cheia. */
export default function GrafoJuris({ janela = false, onFechar }: { janela?: boolean; onFechar?: () => void } = {}) {
  const [cheia, setCheia] = useState(!!onFechar);
  useEffect(() => {
    if (!cheia) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { if (onFechar) onFechar(); else setCheia(false); } };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [cheia, onFechar]);
  const [decisoes, setDecisoes] = useState<Decisao[]>([]);
  const [vinculos, setVinculos] = useState<VinculoJuris[]>([]);
  const [nasApostilas, setNasApostilas] = useState<{ juris_id: number; arquivo_id: number; pagina: number }[]>([]);
  const [titulos, setTitulos] = useState<Record<number, string>>({});
  const [materias, setMaterias] = useState<string[]>([]);
  const [abertos, setAbertos] = useState<Set<string>>(() => new Set(["nucleo"]));
  const [tribunais, setTribunais] = useState<Record<Tribunal, boolean>>({ STF: true, STJ: true });
  const [soSuperadas, setSoSuperadas] = useState(false);
  const [mostrarApostilas, setMostrarApostilas] = useState(false);
  const [busca, setBusca] = useState("");
  const [sel, setSel] = useState<NoG | null>(null);
  const [editando, setEditando] = useState<(Omit<Decisao, "id" | "chave"> & { id?: number }) | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [leitor, setLeitor] = useState<{ arquivo: Arquivo; titulo: string } | null>(null);

  const recarregar = useCallback(async () => {
    const [d, v, a, m] = await Promise.all([listarJuris(), vinculosJuris(), todasApostilasDaJuris(), listarMaterias()]);
    setDecisoes(d); setVinculos(v); setNasApostilas(a); setMaterias(m.map((x) => x.nome));
    const t: Record<number, string> = {};
    for (const id of new Set(a.map((x) => x.arquivo_id))) {
      const p = await pdfPorId(id);
      if (p) t[id] = [p.materia, p.aula != null ? `Aula ${p.aula}` : null, p.titulo].filter(Boolean).join(" · ");
    }
    setTitulos(t);
  }, []);
  useEffect(() => { recarregar().catch((e) => setAviso(String(e))); }, [recarregar]);

  const corDe = useMemo(() => {
    const extras = new Map<string, string>();
    return (materia: string) => COR_MATERIA[materia] ?? extras.get(materia) ?? (extras.set(materia, EXTRA[extras.size % EXTRA.length]), extras.get(materia)!);
  }, []);
  const porId = useMemo(() => new Map(decisoes.map((d) => [d.id, d])), [decisoes]);

  // Busca: abre o caminho das decisões encontradas
  const achadas = useMemo(() => {
    const t = busca.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
    if (t.length < 2) return null;
    const palavra = new RegExp(`(^|[^a-z0-9])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\./g, "\\.?")}${t.length >= 5 ? "" : "($|[^a-z0-9])"}`); // palavra curta ("júri") precisa ser inteira; longa vale como começo
    return new Set(decisoes.filter((d) => {
      const texto = `${nomeCurto(d)} ${d.processo ?? ""} ${d.assunto} ${d.enunciado}`.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
      return palavra.test(texto) || palavra.test(texto.replace(/(\d)\.(\d)/g, "$1$2")); // "1068" acha "Tema 1.068"
    }).map((d) => d.id));
  }, [busca, decisoes]);

  // Monta o que está visível: os nós abertos mostram os filhos
  const dados = useMemo(() => {
    const nos = new Map<string, NoG>();
    const arestas: ArestaG[] = [];
    const visiveis = decisoes.filter((d) => tribunais[d.tribunal] && (!soSuperadas || superada(d.situacao)) && (!achadas || achadas.has(d.id)));
    const contar = new Map<string, number>();
    for (const d of visiveis) for (const k of ["nucleo", `m:${d.materia}`, `a:${d.materia}/${d.assunto}`]) contar.set(k, (contar.get(k) ?? 0) + 1);
    const aberto = (k: string) => abertos.has(k) || !!achadas;
    if (visiveis.length) nos.set("nucleo", { id: "nucleo", tipo: "nucleo", rotulo: "STF · STJ", cor: "#f5d76e", tamanho: 40, filhos: contar.get("nucleo")! });
    for (const d of visiveis) {
      const km = `m:${d.materia}`, ka = `a:${d.materia}/${d.assunto}`, kd = `d:${d.id}`;
      if (!aberto("nucleo")) break;
      if (!nos.has(km)) { nos.set(km, { id: km, tipo: "materia", rotulo: d.materia.replace(/^Direito (d[aeo]s? )?/, ""), cor: corDe(d.materia), tamanho: 16, materia: d.materia, filhos: contar.get(km)! }); arestas.push({ source: "nucleo", target: km, tipo: "hierarquia" }); }
      if (!aberto(km)) continue;
      if (!nos.has(ka)) { nos.set(ka, { id: ka, tipo: "assunto", rotulo: d.assunto, cor: corDe(d.materia), tamanho: 6, materia: d.materia, filhos: contar.get(ka)! }); arestas.push({ source: km, target: ka, tipo: "hierarquia" }); }
      if (!aberto(ka)) continue;
      nos.set(kd, { id: kd, tipo: "decisao", rotulo: nomeCurto(d), cor: superada(d.situacao) ? COR_SUPERADA : corDe(d.materia), tamanho: d.tipo === "sumula_vinculante" || d.tipo === "controle_concentrado" ? 3 : 2, decisao: d, materia: d.materia, tribunal: d.tribunal, filhos: 0 });
      arestas.push({ source: ka, target: kd, tipo: "hierarquia" });
    }
    // Assuntos de mesmo nome em matérias diferentes (ex.: Competência no Processo Civil e no Processo Penal)
    const porNome = new Map<string, string[]>();
    for (const n of nos.values()) if (n.tipo === "assunto" && n.rotulo !== "Outros temas") porNome.set(n.rotulo, [...(porNome.get(n.rotulo) ?? []), n.id]);
    for (const ids of porNome.values()) for (let i = 1; i < ids.length; i++) arestas.push({ source: ids[0], target: ids[i], tipo: "assunto" });
    for (const v of vinculos) if (nos.has(`d:${v.de}`) && nos.has(`d:${v.para}`)) arestas.push({ source: `d:${v.de}`, target: `d:${v.para}`, tipo: v.tipo });
    if (mostrarApostilas)
      for (const a of nasApostilas) {
        if (!nos.has(`d:${a.juris_id}`)) continue;
        const ka = `p:${a.arquivo_id}`;
        if (!nos.has(ka)) nos.set(ka, { id: ka, tipo: "apostila", rotulo: titulos[a.arquivo_id] ?? "Apostila", cor: "#f5f0e1", tamanho: 4, arquivoId: a.arquivo_id, pagina: a.pagina, filhos: 0 });
        arestas.push({ source: `d:${a.juris_id}`, target: ka, tipo: "apostila" });
      }
    return { nodes: [...nos.values()], links: arestas };
  }, [decisoes, vinculos, nasApostilas, titulos, abertos, tribunais, soSuperadas, achadas, mostrarApostilas, corDe]);

  // O grafo em si (WebGL): criado uma vez, alimentado a cada mudança
  const caixa = useRef<HTMLDivElement>(null);
  const grafo = useRef<ForceGraph3DInstance | null>(null);
  const clique = useRef<(n: NoG) => void>(() => {});
  const enquadrar = useRef(true);
  useEffect(() => {
    if (!caixa.current) return;
    const g = new ForceGraph3D(caixa.current, { controlType: "orbit" })
      .backgroundColor("#03050b")
      .showNavInfo(false)
      .nodeId("id")
      .nodeVal((n) => (n as NoG).tamanho)
      .nodeLabel((n) => rotuloHtml(n as NoG))
      .nodeThreeObject((n) => objeto(n as NoG))
      .linkColor((l) => ({ hierarquia: "rgba(160,180,220,0.22)", superada_por: "#ff5c5c", relacionada: "#f3c969", semelhante: "#c792ff", apostila: "#f5f0e1", assunto: "rgba(120,200,255,0.55)" })[(l as ArestaG).tipo])
      .linkWidth((l) => ({ hierarquia: 0.4, superada_por: 1.6, relacionada: 1, semelhante: 1.4, apostila: 0.8, assunto: 0.7 })[(l as ArestaG).tipo])
      .linkOpacity(0.6)
      .cooldownTime(6000)
      .linkCurvature((l) => ((l as ArestaG).tipo === "hierarquia" ? 0 : 0.25))
      .linkDirectionalArrowLength((l) => ((l as ArestaG).tipo === "superada_por" ? 5 : 0))
      .linkDirectionalArrowRelPos(1)
      .linkDirectionalParticles((l) => ((l as ArestaG).tipo === "hierarquia" ? 0 : 2))
      .linkDirectionalParticleWidth(1.6)
      .linkDirectionalParticleSpeed(0.006)
      .linkDirectionalParticleColor((l) => ({ hierarquia: "#fff", superada_por: "#ff8080", relacionada: "#ffe08a", semelhante: "#dcbcff", apostila: "#fff6dc", assunto: "#9fdcff" })[(l as ArestaG).tipo])
      .onNodeClick((n) => clique.current(n as NoG))
      // Enquadra tudo quando o desenho assenta (só depois de uma mudança no que aparece)
      .onEngineStop(() => { if (enquadrar.current) { enquadrar.current = false; g.zoomToFit(900, 90); } });
    // Brilho (bloom), céu estrelado e giro lento enquanto ninguém mexe
    const bloom = new UnrealBloomPass(new THREE.Vector2(caixa.current.clientWidth, caixa.current.clientHeight), 0.7, 0.45, 0.32);
    g.postProcessingComposer().addPass(bloom);
    g.scene().add(estrelas());
    g.scene().add(new THREE.AmbientLight(0xbfc8ff, 0.9));
    const controles = g.controls() as { autoRotate: boolean; autoRotateSpeed: number; addEventListener: (e: string, f: () => void) => void };
    controles.autoRotate = true;
    controles.autoRotateSpeed = 0.35;
    let parado: number | undefined;
    controles.addEventListener("start", () => { controles.autoRotate = false; window.clearTimeout(parado); });
    controles.addEventListener("end", () => { parado = window.setTimeout(() => { controles.autoRotate = true; }, 12000); });
    g.d3Force("charge")?.strength(-160);
    // distâncias por nível: matérias bem afastadas do núcleo, assuntos ao redor da matéria, decisões coladas ao assunto
    g.d3Force("link")?.distance((l: { tipo: ArestaG["tipo"]; source: NoG | string }) =>
      l.tipo !== "hierarquia" ? 140 : (typeof l.source === "object" ? l.source.tipo : "") === "nucleo" ? 170 : (typeof l.source === "object" ? l.source.tipo : "") === "materia" ? 70 : 28);
    grafo.current = g;
    const ajustar = new ResizeObserver(() => {
      if (!caixa.current) return;
      g.width(caixa.current.clientWidth).height(caixa.current.clientHeight);
      bloom.setSize(caixa.current.clientWidth, caixa.current.clientHeight);
    });
    ajustar.observe(caixa.current);
    return () => { ajustar.disconnect(); g._destructor(); };
  }, []);
  useEffect(() => {
    enquadrar.current = !sel || sel.tipo === "nucleo";
    grafo.current?.graphData(dados as never);
    // enquadra de novo quando o desenho já se espalhou (o fim da simulação pode demorar)
    const t = window.setTimeout(() => { if (enquadrar.current) grafo.current?.zoomToFit(900, 90); }, 2600);
    return () => window.clearTimeout(t);
  }, [dados]);

  clique.current = (n) => {
    setSel(n);
    if (n.tipo === "apostila" && n.arquivoId) { abrirApostila(n.arquivoId); return; }
    if (n.tipo !== "decisao" && n.tipo !== "apostila") setAbertos((a) => { const b = new Set(a); if (b.has(n.id)) b.delete(n.id); else b.add(n.id); return b; });
    // Aproxima a câmera do nó clicado
    const g = grafo.current; const p = n as NoG & { x?: number; y?: number; z?: number };
    if (g && p.x != null) {
      const dist = n.tipo === "decisao" ? 70 : n.tipo === "nucleo" ? 420 : 200, r = 1 + dist / Math.max(1, Math.hypot(p.x, p.y!, p.z!));
      g.cameraPosition({ x: p.x * r, y: p.y! * r, z: p.z! * r }, { x: p.x, y: p.y!, z: p.z! }, 900);
    }
  };

  async function abrirApostila(arquivoId: number) {
    const a = await pdfPorId(arquivoId);
    if (a) setLeitor({ arquivo: a, titulo: [a.materia, a.aula != null ? `Aula ${a.aula}` : null, a.titulo].filter(Boolean).join(" · ") });
  }

  async function importar() {
    const c = await open({ multiple: false, filters: [{ name: "Pacote de jurisprudência do VerLex", extensions: ["json"] }] });
    if (!c) return;
    try {
      const r = await importarJuris(c as string);
      setAviso(`${r.total} decisões importadas (${r.superadas} superadas ou canceladas).`);
      await recarregar();
    } catch (e) { setAviso(String(e)); }
  }

  const total = decisoes.length, nSup = decisoes.filter((d) => superada(d.situacao)).length;
  const legenda = [...new Set(decisoes.map((d) => d.materia))].sort((a, b) => a.localeCompare(b, "pt-BR"));

  const tela = (
    <div className={janela ? "flex h-screen flex-col gap-3 bg-paper p-3" : cheia ? "fixed inset-0 z-50 flex flex-col gap-3 bg-paper p-4" : "flex h-[calc(100vh-150px)] min-h-[520px] flex-col gap-3"}>
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[260px] flex-1">
          <Search size={14} className="absolute left-3 top-2.5 text-ink-3" />
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: SV 14, Tema 1.068, ADI 2.553, assunto ou palavra da tese"
            className="w-full rounded-md border border-line bg-surface py-2 pl-9 pr-3 text-[13px] outline-none focus:border-brass" />
        </label>
        {(["STF", "STJ"] as const).map((t) => (
          <button key={t} onClick={() => setTribunais((x) => ({ ...x, [t]: !x[t] }))}
            className={`rounded-md border px-3 py-1.5 text-[12.5px] ${tribunais[t] ? "border-brass bg-brass/15 text-ink" : "border-line text-ink-3"}`}>{t}</button>
        ))}
        <button onClick={() => setSoSuperadas((v) => !v)} className={`rounded-md border px-3 py-1.5 text-[12.5px] ${soSuperadas ? "border-q1 bg-q1/15 text-ink" : "border-line text-ink-2"}`}>Só superadas</button>
        <button onClick={() => setMostrarApostilas((v) => !v)} title="Liga cada decisão às apostilas onde ela aparece"
          className={`rounded-md border px-3 py-1.5 text-[12.5px] ${mostrarApostilas ? "border-brass bg-brass/15 text-ink" : "border-line text-ink-2"}`}>Apostilas</button>
        <button onClick={() => setAbertos(new Set(["nucleo"]))} className="rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass">Recolher tudo</button>
        <button onClick={() => setEditando({ ...VAZIA })} className="flex items-center gap-1.5 rounded-md bg-brand px-3 py-1.5 text-[12.5px] font-semibold text-brand-ink"><Plus size={13} /> Nova decisão</button>
        <button onClick={importar} title="Importar um pacote verlex-juris*.json" className="flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-[12.5px] text-ink-2 hover:border-brass"><FileUp size={13} /> Importar pacote</button>
        {!janela && !onFechar && (
          <button onClick={() => setCheia((v) => !v)} title={cheia ? "Sair da tela cheia (Esc)" : "Tela cheia"}
            className="grid h-8 w-8 place-items-center rounded-md border border-line text-ink-2 hover:border-brass">{cheia ? <Minimize2 size={14} /> : <Maximize2 size={14} />}</button>
        )}
        {!janela && (
          <button onClick={() => { abrirMapaJuris(); onFechar?.(); }} title="Abrir o mapa numa janela separada"
            className="grid h-8 w-8 place-items-center rounded-md border border-line text-ink-2 hover:border-brass"><AppWindow size={14} /></button>
        )}
        {onFechar && (
          <button onClick={onFechar} title="Fechar o mapa (Esc)" className="grid h-8 w-8 place-items-center rounded-md border border-line text-ink-2 hover:border-brass"><X size={14} /></button>
        )}
      </div>
      {aviso && <div className="flex items-center gap-2 rounded-md border border-line bg-surface px-3 py-2 text-[12.5px]">{aviso}<button onClick={() => setAviso(null)} className="ml-auto text-ink-3"><X size={13} /></button></div>}

      <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-line bg-[#03050b] shadow-[inset_0_0_120px_rgba(40,60,120,0.35)]">
        <div ref={caixa} className="absolute inset-0" />
        {!total && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center p-8 text-center text-[13.5px] text-[#c9d1d9]">
            <div><Scale size={28} className="mx-auto mb-3 text-[#d4af37]" />O catálogo ainda está vazio. Importe um pacote <b>verlex-juris.json</b> (ou deixe-o na pasta Downloads) ou cadastre uma decisão em <b>Nova decisão</b>.</div>
          </div>
        )}
        <div className="pointer-events-none absolute left-3 top-3 max-h-[calc(100%-24px)] overflow-hidden rounded-xl border border-white/10 bg-[#070a12]/70 px-4 py-3 text-[11.5px] leading-relaxed text-[#e6e6e6] shadow-2xl backdrop-blur-md">
          <div className="font-display text-[15px] tracking-wide text-[#f5d76e]">Mapa da jurisprudência</div>
          <div className="mb-2 text-[#9aa4b2]">{total.toLocaleString("pt-BR")} decisões · {nSup} superadas/canceladas</div>
          {legenda.map((m) => <div key={m} className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: corDe(m) }} />{m}</div>)}
          <div className="mt-1 flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COR_SUPERADA }} />Superada ou cancelada</div>
          <div className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-[#ff5c5c]" />Superada por (seta)</div>
          <div className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-[#f3c969]" />Relacionada (uma cita a outra)</div>
          <div className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-[#c792ff]" />Mesmo ponto no STF e no STJ</div>
          <div className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-[#78c8ff]" />Mesmo assunto em outra matéria</div>
          <div className="mt-1 flex items-center gap-1.5"><span className="text-[#f5d76e]">◆</span>STF <span className="ml-2">●</span>STJ</div>
          <div className="mt-1 text-[#9aa4b2]">Clique para abrir · arraste para girar · role para aproximar</div>
        </div>
        {sel && (
          <Painel no={sel} porId={porId} vinculos={vinculos} decisoes={decisoes} onFechar={() => setSel(null)}
            onIr={(id) => { const d = porId.get(id); if (!d) return; setAbertos((a) => new Set([...a, "nucleo", `m:${d.materia}`, `a:${d.materia}/${d.assunto}`])); setSel({ id: `d:${d.id}`, tipo: "decisao", rotulo: nomeCurto(d), cor: corDe(d.materia), tamanho: 2, decisao: d, filhos: 0 }); }}
            onEditar={(d) => setEditando(d)} onAbrirApostila={abrirApostila}
            onMudou={recarregar} />
        )}
      </div>

      {editando && (
        <Formulario valor={editando} materias={[...new Set([...materias, ...legenda])]} assuntos={[...new Set(decisoes.map((d) => d.assunto))]}
          onCancelar={() => setEditando(null)}
          onSalvar={async (v) => {
            try { await salvarJuris(v); setEditando(null); await recarregar(); setAviso(v.id ? "Decisão atualizada." : "Decisão incluída no catálogo."); }
            catch (e) { setAviso(String(e).includes("UNIQUE") ? "Já existe essa decisão no catálogo (mesmo tribunal, tipo e número)." : String(e)); }
          }} />
      )}
      {leitor && <Visualizador arquivo={leitor.arquivo} titulo={leitor.titulo} carregar={() => lerArquivo(leitor.arquivo)} onAbrirFora={() => {}} onFechar={() => setLeitor(null)} />}
    </div>
  );
  // Em tela cheia, sai do fluxo da página (ancestrais com transform prenderiam o "fixed")
  return cheia && !janela ? createPortal(tela, document.body) : tela;
}

function rotuloHtml(n: NoG): string {
  const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
  if (n.decisao) {
    const d = n.decisao;
    return `<div style="max-width:340px;font:12px system-ui;background:#111;color:#eee;padding:8px 10px;border-radius:6px;border-left:3px solid ${n.cor}">
      <b>${esc(nomeCurto(d))}</b>${superada(d.situacao) ? ` <span style="color:#ff6b6b">· ${ROTULO_SITUACAO[d.situacao].toUpperCase()}</span>` : ""}<br/>
      <span style="color:#aaa">${esc(d.assunto)}</span><br/>${esc(d.enunciado.slice(0, 260))}${d.enunciado.length > 260 ? "…" : ""}</div>`;
  }
  return `<div style="font:12px system-ui;background:#111;color:#eee;padding:6px 9px;border-radius:6px">${esc(n.rotulo)}${n.filhos ? ` · ${n.filhos}` : ""}</div>`;
}

/** Céu estrelado ao fundo (pontos espalhados numa esfera grande). */
function estrelas(): THREE.Points {
  const n = 2600, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 2600 + Math.random() * 2400, t = Math.random() * Math.PI * 2, f = Math.acos(2 * Math.random() - 1);
    pos.set([r * Math.sin(f) * Math.cos(t), r * Math.sin(f) * Math.sin(t), r * Math.cos(f)], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x9fb4ff, size: 3, sizeAttenuation: true, transparent: true, opacity: 0.7 }));
}

const GEOMETRIA = {
  esfera: new THREE.SphereGeometry(1, 32, 24),
  stf: new THREE.OctahedronGeometry(1.25, 0),
  halo: new THREE.SphereGeometry(1.6, 24, 16),
};

/** O nó em 3D: núcleo dourado, matérias e assuntos como esferas luminosas; decisões do STF em losango e do STJ em esfera. */
function objeto(n: NoG): THREE.Object3D {
  const grupo = new THREE.Group();
  const raio = Math.cbrt(n.tamanho) * 4;
  const cor = new THREE.Color(n.cor);
  const ehSup = n.decisao && superada(n.decisao.situacao);
  const geo = n.tipo === "decisao" && n.tribunal === "STF" ? GEOMETRIA.stf : GEOMETRIA.esfera;
  const corpo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: cor, emissive: cor, emissiveIntensity: n.tipo === "nucleo" ? 0.9 : n.tipo === "decisao" ? 0.45 : 0.4,
    roughness: 0.35, metalness: 0.25, wireframe: !!ehSup, transparent: true, opacity: ehSup ? 0.7 : 0.95,
  }));
  corpo.scale.setScalar(raio);
  grupo.add(corpo);
  if (n.tipo !== "decisao") {
    const halo = new THREE.Mesh(GEOMETRIA.halo, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: n.tipo === "nucleo" ? 0.18 : 0.1, depthWrite: false }));
    halo.scale.setScalar(raio);
    grupo.add(halo);
  }
  const rotulo = texto(n);
  rotulo.position.y = raio + (n.tipo === "decisao" ? 2.5 : 5);
  grupo.add(rotulo);
  return grupo;
}

/** Rótulo de texto que acompanha o nó, sempre de frente para a câmera. */
function texto(n: NoG): THREE.Object3D {
  // a decisão mostra o número em destaque (ajuda a fixar número ↔ lugar ↔ cor)
  const tam = n.tipo === "nucleo" ? 48 : n.tipo === "materia" ? 34 : n.tipo === "decisao" ? 26 : 24;
  const tela = document.createElement("canvas");
  const ctx = tela.getContext("2d")!;
  const rotulo = n.rotulo.length > 46 ? `${n.rotulo.slice(0, 45)}…` : n.rotulo;
  ctx.font = `600 ${tam}px system-ui, sans-serif`;
  tela.width = Math.ceil(ctx.measureText(rotulo).width) + 28; tela.height = tam + 22;
  ctx.font = `600 ${tam}px system-ui, sans-serif`;
  // fundo escuro arredondado: o texto fica legível por cima do brilho
  ctx.fillStyle = "rgba(4,7,14,0.72)";
  ctx.beginPath(); ctx.roundRect(0, 0, tela.width, tela.height, tela.height / 2); ctx.fill();
  ctx.fillStyle = n.tipo === "apostila" ? "#f5f0e1" : n.tipo === "nucleo" ? "#f5d76e" : n.tipo === "decisao" ? "#f2f4f8" : n.cor;
  ctx.textBaseline = "middle";
  ctx.fillText(rotulo, 14, tela.height / 2 + 1);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(tela), depthWrite: false, transparent: true }));
  const escala = n.tipo === "nucleo" ? 0.3 : n.tipo === "materia" ? 0.22 : n.tipo === "decisao" ? 0.11 : 0.15;
  sprite.scale.set(tela.width * escala, tela.height * escala, 1);
  return sprite;
}

/** Painel do nó escolhido: o texto da decisão, a situação, os vínculos, onde aparece nas apostilas e nas questões. */
function Painel({ no, porId, vinculos, decisoes, onFechar, onIr, onEditar, onAbrirApostila, onMudou }: {
  no: NoG; porId: Map<number, Decisao>; vinculos: VinculoJuris[]; decisoes: Decisao[];
  onFechar: () => void; onIr: (id: number) => void; onEditar: (d: Decisao) => void; onAbrirApostila: (id: number) => void; onMudou: () => Promise<void>;
}) {
  const d = no.decisao;
  const [apostilas, setApostilas] = useState<ApostilaDaJuris[]>([]);
  const [questoes, setQuestoes] = useState<{ id: number; prova: string; numero: number }[]>([]);
  const [ligando, setLigando] = useState<null | VinculoJuris["tipo"]>(null);
  const [alvo, setAlvo] = useState("");
  const [confirmar, setConfirmar] = useState(false);
  useEffect(() => {
    if (!d) return;
    apostilasDaJuris(d.id).then(setApostilas).catch(() => setApostilas([]));
    const n = Number(d.numero).toLocaleString("pt-BR");
    const termos = d.tipo === "sumula_vinculante" ? [`SV ${d.numero}`, `Súmula Vinculante ${d.numero}`]
      : d.tipo === "sumula" ? [`Súm. ${d.numero}/${d.tribunal}`, `Súmula ${d.numero}/${d.tribunal}`, `Súmula ${d.numero} do ${d.tribunal}`]
      : d.tipo === "tema_rg" || d.tipo === "repetitivo" ? [`Tema ${n} `, `Tema ${n} –`, `Tema ${n})`, `Tema ${n},`] : d.processo ? [d.processo] : [];
    questoesDaJuris(termos).then(setQuestoes).catch(() => setQuestoes([]));
  }, [d?.id]);
  if (!d) return (
    <div className="absolute right-3 top-3 w-[300px] rounded-md bg-black/60 p-3 text-[12.5px] text-[#e6e6e6]">
      <div className="flex items-start gap-2"><b className="flex-1">{no.rotulo}</b><button onClick={onFechar}><X size={14} /></button></div>
      <div className="mt-1 text-[#9aa4b2]">{no.filhos} decisões · clique de novo para {no.tipo === "apostila" ? "abrir" : "recolher"}</div>
    </div>
  );
  const sai = vinculos.filter((v) => v.de === d.id), entra = vinculos.filter((v) => v.para === d.id);
  const candidatos = alvo.trim().length >= 2 ? decisoes.filter((x) => x.id !== d.id && nomeCurto(x).toLowerCase().includes(alvo.trim().toLowerCase())).slice(0, 8) : [];
  const chip = (id: number, tipo: VinculoJuris["tipo"], de: number, para: number) => {
    const x = porId.get(id); if (!x) return null;
    return (
      <span key={`${tipo}${de}-${para}`} className="inline-flex items-center gap-1 rounded border border-white/20 px-1.5 py-0.5">
        <button onClick={() => onIr(id)} className="hover:underline">{nomeCurto(x)}</button>
        <button title="Desfazer o vínculo" onClick={async () => { await desvincularJuris(de, para, tipo); await onMudou(); }} className="text-[#9aa4b2] hover:text-white"><X size={11} /></button>
      </span>
    );
  };
  return (
    <div className="absolute bottom-3 right-3 top-3 flex w-[400px] flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0a0d15]/85 text-[12.5px] text-[#e6e6e6] shadow-[0_20px_80px_rgba(0,0,0,0.6)] backdrop-blur-md">
      <div className="flex items-start gap-2 border-b border-white/10 p-3" style={{ borderLeft: `4px solid ${no.cor}` }}>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-[#9aa4b2]">
            <span>{d.tribunal} · {ROTULO_TIPO[d.tipo]}{d.efeito ? ` · ${d.efeito}` : ""}</span>
            <InfoInstrumento decisao={d} escuro lado="direita" />
          </div>
          <div className="text-[15px] font-semibold">{nomeCurto(d)}{d.processo && d.tipo !== "controle_concentrado" ? <span className="font-normal text-[#9aa4b2]"> · {d.processo}</span> : null}</div>
          <div className="text-[#9aa4b2]">{d.materia} · {d.assunto}</div>
        </div>
        <button onClick={() => onEditar(d)} title="Editar" className="text-[#9aa4b2] hover:text-white"><Pencil size={14} /></button>
        <button onClick={onFechar} aria-label="Fechar" className="text-[#9aa4b2] hover:text-white"><X size={15} /></button>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        {superada(d.situacao) && (
          <div className="rounded border border-[#ff6b6b]/60 bg-[#ff6b6b]/10 px-2 py-1.5 text-[#ffb3b3]">
            <b>{ROTULO_SITUACAO[d.situacao].toUpperCase()}</b>{d.nota ? ` · ${d.nota}` : ""}
          </div>
        )}
        {!superada(d.situacao) && d.situacao !== "vigente" && <div className="text-[#f3c969]">{ROTULO_SITUACAO[d.situacao]}{d.nota ? ` · ${d.nota}` : ""}</div>}
        <p className={`whitespace-pre-wrap leading-relaxed ${superada(d.situacao) ? "text-[#b8b8b8] line-through decoration-[#ff6b6b]/60" : ""}`}>{d.enunciado}</p>
        {d.situacao === "vigente" && d.nota && <p className="text-[#9aa4b2]">{d.nota}</p>}
        {d.mnemonico && <div className="rounded border border-[#d4af37]/40 bg-[#d4af37]/10 px-2 py-1 text-[#f3e3a8]">Mnemônico: {d.mnemonico}</div>}
        {d.julgado_em && <div className="text-[#9aa4b2]">Julgado em {d.julgado_em.split("-").reverse().join("/")}</div>}
        {d.url && <a href={d.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#8ab4ff] hover:underline"><ExternalLink size={12} /> Ver no site do tribunal</a>}

        <div>
          <div className="mb-1 text-[11px] uppercase tracking-wide text-[#9aa4b2]">Vínculos</div>
          <div className="flex flex-wrap gap-1.5">
            {sai.filter((v) => v.tipo === "superada_por").map((v) => <span key={`s${v.para}`} className="inline-flex items-center gap-1 text-[#ffb3b3]">Superada por {chip(v.para, v.tipo, v.de, v.para)}</span>)}
            {entra.filter((v) => v.tipo === "superada_por").map((v) => <span key={`e${v.de}`} className="inline-flex items-center gap-1 text-[#a8e6b8]">Superou {chip(v.de, v.tipo, v.de, v.para)}</span>)}
            {[...sai, ...entra].filter((v) => v.tipo === "semelhante").map((v) => <span key={`m${v.de}-${v.para}`} className="inline-flex items-center gap-1 text-[#dcbcff]">Mesmo ponto: {chip(v.de === d.id ? v.para : v.de, v.tipo, v.de, v.para)}</span>)}
            {[...sai, ...entra].filter((v) => v.tipo === "relacionada").map((v) => chip(v.de === d.id ? v.para : v.de, v.tipo, v.de, v.para))}
            {!sai.length && !entra.length && <span className="text-[#9aa4b2]">Nenhum.</span>}
          </div>
          <div className="mt-1.5 flex gap-2 text-[11.5px]">
            <button onClick={() => setLigando("superada_por")} className="inline-flex items-center gap-1 text-[#9aa4b2] hover:text-white"><Link2 size={11} /> Superada por…</button>
            <button onClick={() => setLigando("relacionada")} className="inline-flex items-center gap-1 text-[#9aa4b2] hover:text-white"><Link2 size={11} /> Relacionar com…</button>
          </div>
          {ligando && (
            <div className="mt-1.5">
              <input autoFocus value={alvo} onChange={(e) => setAlvo(e.target.value)} placeholder="Ex.: Tema 1.068, SV 26, Súmula 377"
                className="w-full rounded border border-white/20 bg-black/30 px-2 py-1 outline-none focus:border-[#d4af37]" />
              {candidatos.map((x) => (
                <button key={x.id} onClick={async () => {
                  await vincularJuris(d.id, x.id, ligando);
                  if (ligando === "superada_por" && d.situacao === "vigente") await salvarJuris({ ...d, situacao: "superada", nota: d.nota || `Superada: ${nomeCurto(x)}` });
                  setLigando(null); setAlvo(""); await onMudou();
                }} className="block w-full truncate rounded px-2 py-1 text-left hover:bg-white/10">{nomeCurto(x)} · {x.assunto}</button>
              ))}
            </div>
          )}
        </div>

        <Comentarios jurisId={d.id} />

        <div>
          <div className="mb-1 text-[11px] uppercase tracking-wide text-[#9aa4b2]">Nas apostilas</div>
          {apostilas.length ? apostilas.map((a) => (
            <button key={a.arquivo_id} onClick={() => onAbrirApostila(a.arquivo_id)} className="block w-full truncate rounded px-1 py-0.5 text-left hover:bg-white/10">{a.titulo} · p. {a.pagina}</button>
          )) : <span className="text-[#9aa4b2]">Aparece aqui depois que a apostila da matéria for aberta e a decisão for achada nela.</span>}
        </div>
        <div>
          <div className="mb-1 text-[11px] uppercase tracking-wide text-[#9aa4b2]">Questões que citam</div>
          {questoes.length ? <div className="text-[#cfd6df]">{questoes.map((q) => `${q.prova} · q. ${q.numero}`).join(" | ")}</div> : <span className="text-[#9aa4b2]">Nenhuma questão comentada cita esta decisão ainda.</span>}
        </div>
        <div className="pt-2">
          {confirmar
            ? <button onClick={async () => { await excluirJuris(d.id); onFechar(); await onMudou(); }} className="text-[#ff6b6b]">Confirmar exclusão do catálogo</button>
            : <button onClick={() => setConfirmar(true)} className="inline-flex items-center gap-1 text-[#9aa4b2] hover:text-[#ff6b6b]"><Trash2 size={12} /> Excluir</button>}
        </div>
      </div>
    </div>
  );
}

/** Seus comentários sobre a decisão: incluir, editar e excluir (aparecem também na apostila). */
function Comentarios({ jurisId }: { jurisId: number }) {
  const [lista, setLista] = useState<ComentarioJuris[]>([]);
  const [novo, setNovo] = useState("");
  const [editando, setEditando] = useState<{ id: number; texto: string } | null>(null);
  const carregar = useCallback(() => comentariosJuris(jurisId).then(setLista).catch(() => setLista([])), [jurisId]);
  useEffect(() => { carregar(); }, [carregar]);
  const caixa = "w-full rounded border border-white/20 bg-black/30 px-2 py-1.5 text-[12.5px] outline-none focus:border-[#d4af37]";
  return (
    <div>
      <div className="mb-1 text-[11px] uppercase tracking-wide text-[#9aa4b2]">Meus comentários</div>
      {lista.map((c) => editando?.id === c.id ? (
        <div key={c.id} className="mb-2">
          <textarea autoFocus rows={3} value={editando.texto} onChange={(e) => setEditando({ id: c.id, texto: e.target.value })} className={caixa} />
          <div className="mt-1 flex gap-3 text-[11.5px]">
            <button disabled={!editando.texto.trim()} onClick={async () => { await salvarComentarioJuris({ id: c.id, juris_id: jurisId, texto: editando.texto.trim() }); setEditando(null); carregar(); }} className="text-[#f3d77a] disabled:opacity-40">Salvar</button>
            <button onClick={() => setEditando(null)} className="text-[#9aa4b2]">Cancelar</button>
          </div>
        </div>
      ) : (
        <div key={c.id} className="group mb-2 rounded border-l-2 border-[#d4af37]/60 bg-white/5 px-2 py-1.5">
          <p className="whitespace-pre-wrap">{c.texto}</p>
          <div className="mt-0.5 flex gap-3 text-[11px] text-[#9aa4b2]">
            <span>{c.alterado_em.slice(0, 10).split("-").reverse().join("/")}</span>
            <button onClick={() => setEditando({ id: c.id, texto: c.texto })} className="hover:text-white">Editar</button>
            <button onClick={async () => { await excluirComentarioJuris(c.id); carregar(); }} className="hover:text-[#ff6b6b]">Excluir</button>
          </div>
        </div>
      ))}
      <textarea rows={2} value={novo} onChange={(e) => setNovo(e.target.value)} placeholder="Escreva um comentário: como cai em prova, exceções, ligação com outra matéria…" className={caixa} />
      <button disabled={!novo.trim()} onClick={async () => { await salvarComentarioJuris({ juris_id: jurisId, texto: novo.trim() }); setNovo(""); carregar(); }}
        className="mt-1 rounded bg-[#d4af37] px-2.5 py-1 text-[12px] font-semibold text-[#111] disabled:opacity-40">Adicionar comentário</button>
    </div>
  );
}

/** Inclusão e edição de decisão pelo próprio programa. */
function Formulario({ valor, materias, assuntos, onSalvar, onCancelar }: {
  valor: Omit<Decisao, "id" | "chave"> & { id?: number }; materias: string[]; assuntos: string[];
  onSalvar: (v: Omit<Decisao, "id" | "chave"> & { id?: number }) => void; onCancelar: () => void;
}) {
  const [v, setV] = useState(valor);
  const campo = "w-full rounded border border-line bg-paper px-2 py-1.5 text-[13px] outline-none focus:border-brass";
  const set = <K extends keyof typeof v>(k: K, x: (typeof v)[K]) => setV((o) => ({ ...o, [k]: x }));
  const pronto = v.numero.trim() && v.enunciado.trim() && v.materia.trim();
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onCancelar}>
      <form onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); if (pronto) onSalvar(v); }}
        className="surgir grid max-h-[90vh] w-full max-w-[640px] grid-cols-2 gap-3 overflow-y-auto rounded-lg border border-line bg-surface p-5 text-[12.5px]">
        <div className="col-span-2 text-[15px] font-semibold">{v.id ? "Editar decisão" : "Nova decisão"}</div>
        <label>Tribunal<select className={campo} value={v.tribunal} onChange={(e) => set("tribunal", e.target.value as Tribunal)}><option>STF</option><option>STJ</option></select></label>
        <label>Tipo<select className={campo} value={v.tipo} onChange={(e) => set("tipo", e.target.value as TipoJuris)}>
          {Object.entries(ROTULO_TIPO).map(([k, r]) => <option key={k} value={k}>{r}</option>)}</select></label>
        <label>Número (ou ADI 2553, ADPF 54…)<input className={campo} value={v.numero} onChange={(e) => set("numero", e.target.value)} /></label>
        <label>Processo paradigma<input className={campo} value={v.processo ?? ""} onChange={(e) => set("processo", e.target.value)} placeholder="RE 1.235.340" /></label>
        <label>Matéria<input className={campo} list="jg-materias" value={v.materia} onChange={(e) => set("materia", e.target.value)} /></label>
        <label>Assunto<input className={campo} list="jg-assuntos" value={v.assunto} onChange={(e) => set("assunto", e.target.value)} /></label>
        <datalist id="jg-materias">{materias.map((m) => <option key={m} value={m} />)}</datalist>
        <datalist id="jg-assuntos">{assuntos.map((m) => <option key={m} value={m} />)}</datalist>
        <label className="col-span-2">Enunciado ou tese<textarea rows={5} className={campo} value={v.enunciado} onChange={(e) => set("enunciado", e.target.value)} /></label>
        <label>Situação<select className={campo} value={v.situacao} onChange={(e) => set("situacao", e.target.value as Situacao)}>
          {Object.entries(ROTULO_SITUACAO).map(([k, r]) => <option key={k} value={k}>{r}</option>)}</select></label>
        <label>Efeito<input className={campo} list="jg-efeitos" value={v.efeito ?? ""} onChange={(e) => set("efeito", e.target.value)} /></label>
        <datalist id="jg-efeitos"><option value="vinculante" /><option value="erga omnes e vinculante" /><option value="precedente qualificado" /><option value="persuasivo" /></datalist>
        <label className="col-span-2">Observação (ex.: superada pelo Tema 1.068; revisada pela SV 26)<input className={campo} value={v.nota ?? ""} onChange={(e) => set("nota", e.target.value)} /></label>
        <label>Julgado em<input type="date" className={campo} value={v.julgado_em ?? ""} onChange={(e) => set("julgado_em", e.target.value)} /></label>
        <label>Endereço no site do tribunal<input className={campo} value={v.url ?? ""} onChange={(e) => set("url", e.target.value)} /></label>
        <div className="col-span-2 flex justify-end gap-2 pt-1">
          <button type="button" onClick={onCancelar} className="rounded border border-line px-3 py-1.5">Cancelar</button>
          <button disabled={!pronto} className="rounded bg-brand px-3 py-1.5 font-semibold text-brand-ink disabled:opacity-40">Salvar</button>
        </div>
      </form>
    </div>
  );
}
