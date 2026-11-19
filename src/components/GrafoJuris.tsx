import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ForceGraph3D, { type ForceGraph3DInstance } from "3d-force-graph";
import * as THREE from "three";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { open } from "@tauri-apps/plugin-dialog";
import { AppWindow, ChevronDown, ChevronUp, ExternalLink, FileUp, Link2, Locate, Maximize2, Minimize2, Minus, Pencil, Plus, Scale, Search, Trash2, X } from "lucide-react";
import { invoke } from "@tauri-apps/api/core";
import { createPortal } from "react-dom";

export const abrirMapaJuris = () => invoke("abrir_mapa_juris").catch(() => {});
import {
  apostilasDaJuris, questoesLigadasJuris, type Questao, type TipoQuestaoJuris, comentariosJuris, desvincularJuris, excluirComentarioJuris, salvarComentarioJuris, excluirJuris, importarJuris, lerArquivo, listarJuris, listarMaterias, pdfPorId, 
  salvarJuris, todasApostilasDaJuris, vincularJuris, vinculosJuris,
  type ApostilaDaJuris, type Arquivo, type ComentarioJuris, type VinculoJuris,
} from "../db";
import { ROTULO_SITUACAO, ROTULO_TIPO, nomeCurto, superada, type Decisao, type Situacao, type TipoJuris, type Tribunal } from "../juris";
import Visualizador from "./Visualizador";
import { VIZINHAS } from "../agenda";
import InfoInstrumento from "./InfoInstrumento";
import { CartaoQuestao } from "./Questoes";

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

type TipoNo = "materia" | "assunto" | "decisao" | "apostila";
interface NoG { fx?: number; fy?: number; fz?: number; x?: number; y?: number; z?: number; id: string; tipo: TipoNo; rotulo: string; cor: string; tamanho: number; decisao?: Decisao; materia?: string; tribunal?: Tribunal; arquivoId?: number; pagina?: number; filhos: number }
interface ArestaG {
  source: string | NoG; target: string | NoG;
  tipo: "hierarquia" | "superada_por" | "relacionada" | "semelhante" | "apostila" | "assunto" | "ponte";
  /** Pontes entre matérias e entre assuntos: quantas ligações de decisões passam por ela */
  peso?: number;
  /** Cor da matéria de origem (as ligações têm a cor do grupo, como num mapa de comunidades) */
  cor?: string;
}

const VAZIA: Omit<Decisao, "id" | "chave"> = {
  tribunal: "STF", tipo: "sumula", numero: "", processo: null, materia: "Direito Constitucional", assunto: "", enunciado: "",
  situacao: "vigente", nota: null, efeito: null, julgado_em: null, url: null,
};

/**
 * Universo 3D da jurisprudência do STF e do STJ (os dois tribunais juntos em cada matéria):
 * matérias são planetas ligados entre si pelas decisões que as cruzam; em volta de cada uma, os assuntos;
 * em volta de cada assunto, as decisões. Nada precisa ser clicado para abrir: quanto mais perto a câmera,
 * mais aparece (assuntos, depois decisões com o número, depois os vínculos entre elas). Tudo offline.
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
  const [legendaAberta, setLegendaAberta] = useState<boolean>(() => { try { return localStorage.getItem("mapa.legenda") !== "fechada"; } catch { return true; } });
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

  // O universo inteiro: matérias, assuntos e decisões (a câmera decide o que se vê, não o clique)
  const dados = useMemo(() => {
    const nos = new Map<string, NoG>();
    const arestas: ArestaG[] = [];
    const visiveis = decisoes.filter((d) => tribunais[d.tribunal] && (!soSuperadas || superada(d.situacao)) && (!achadas || achadas.has(d.id)));
    const contar = new Map<string, number>();
    for (const d of visiveis) for (const k of [`m:${d.materia}`, `a:${d.materia}/${d.assunto}`]) contar.set(k, (contar.get(k) ?? 0) + 1);
    for (const d of visiveis) {
      const km = `m:${d.materia}`, ka = `a:${d.materia}/${d.assunto}`, kd = `d:${d.id}`;
      if (!nos.has(km)) nos.set(km, { id: km, tipo: "materia", rotulo: d.materia.replace(/^Direito (d[aeo]s? )?/, ""), cor: corDe(d.materia), tamanho: 40, materia: d.materia, filhos: contar.get(km)! });
      if (!nos.has(ka)) { nos.set(ka, { id: ka, tipo: "assunto", rotulo: d.assunto, cor: corDe(d.materia), tamanho: 6, materia: d.materia, filhos: contar.get(ka)! }); arestas.push({ source: km, target: ka, tipo: "hierarquia", cor: corDe(d.materia) }); }
      nos.set(kd, { id: kd, tipo: "decisao", rotulo: nomeCurto(d), cor: superada(d.situacao) ? COR_SUPERADA : corDe(d.materia), tamanho: d.tipo === "sumula_vinculante" || d.tipo === "controle_concentrado" ? 1.6 : 1, decisao: d, materia: d.materia, tribunal: d.tribunal, filhos: 0 });
      arestas.push({ source: ka, target: kd, tipo: "hierarquia", cor: corDe(d.materia) });
    }
    // Cada matéria num ponto fixo de uma esfera grande, afins lado a lado: nada se amontoa no meio
    const ms = [...nos.values()].filter((n) => n.tipo === "materia")
      .sort((a, b) => ((VIZINHAS.indexOf(a.materia!) + 1 || 99) - (VIZINHAS.indexOf(b.materia!) + 1 || 99)) || a.rotulo.localeCompare(b.rotulo));
    const raioUniverso = 380 + 95 * ms.length;
    ms.forEach((n, i) => {
      const y = ms.length > 1 ? 1 - (2 * (i + 0.5)) / ms.length : 0, rr = Math.sqrt(1 - y * y), th = i * Math.PI * (3 - Math.sqrt(5));
      n.fx = raioUniverso * rr * Math.cos(th); n.fy = raioUniverso * y * 0.75; n.fz = raioUniverso * rr * Math.sin(th);
    });
    // Assuntos e decisões já nascem perto da sua matéria (o desenho assenta rápido, sem linhas cruzando o universo)
    const perto = (c: { x: number; y: number; z: number }, raio: number) => {
      const u = Math.random() * 2 - 1, t = Math.random() * Math.PI * 2, q = Math.sqrt(1 - u * u);
      return { x: c.x + raio * q * Math.cos(t), y: c.y + raio * u, z: c.z + raio * q * Math.sin(t) };
    };
    const centro = new Map<string, { x: number; y: number; z: number }>();
    for (const m of ms) centro.set(m.id, { x: m.fx!, y: m.fy!, z: m.fz! });
    for (const n of nos.values()) if (n.tipo === "assunto") { const p = perto(centro.get(`m:${n.materia}`)!, 170); Object.assign(n, p); centro.set(n.id, p); }
    for (const n of nos.values()) if (n.tipo === "decisao" && n.decisao) Object.assign(n, perto(centro.get(`a:${n.materia}/${n.decisao.assunto}`)!, 20));
    // Pontes: decisões ligadas entre matérias (ou assuntos) diferentes ligam as matérias (e os assuntos)
    const pontesM = new Map<string, number>(), pontesA = new Map<string, number>();
    const somar = (m: Map<string, number>, a: string, b: string) => { if (a === b) return; const k = a < b ? `${a}|${b}` : `${b}|${a}`; m.set(k, (m.get(k) ?? 0) + 1); };
    for (const v of vinculos) {
      const a = porId.get(v.de), b = porId.get(v.para);
      if (!a || !b || !nos.has(`d:${a.id}`) || !nos.has(`d:${b.id}`)) continue;
      arestas.push({ source: `d:${v.de}`, target: `d:${v.para}`, tipo: v.tipo });
      somar(pontesM, `m:${a.materia}`, `m:${b.materia}`);
      somar(pontesA, `a:${a.materia}/${a.assunto}`, `a:${b.materia}/${b.assunto}`);
    }
    // Assuntos de mesmo nome em matérias diferentes (ex.: Competência no Processo Civil e no Processo Penal)
    const porNome = new Map<string, string[]>();
    for (const n of nos.values()) if (n.tipo === "assunto" && n.rotulo !== "Outros temas") porNome.set(n.rotulo, [...(porNome.get(n.rotulo) ?? []), n.id]);
    for (const ids of porNome.values()) for (let i = 1; i < ids.length; i++) { arestas.push({ source: ids[0], target: ids[i], tipo: "assunto" }); somar(pontesM, `m:${nos.get(ids[0])!.materia}`, `m:${nos.get(ids[i])!.materia}`); }
    // Só as pontes mais fortes, para o universo não virar um novelo: as 3 maiores de cada matéria e assuntos com 3 ou mais ligações
    const fortes = new Set<string>();
    for (const m of new Set([...pontesM.keys()].flatMap((k) => k.split("|"))))
      [...pontesM].filter(([k]) => k.split("|").includes(m)).sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([k]) => fortes.add(k));
    for (const k of fortes) { const [a, b] = k.split("|"); arestas.push({ source: a, target: b, tipo: "ponte", peso: pontesM.get(k), cor: nos.get(a)?.cor }); }
    // entre assuntos: só as 2 pontes mais fortes de cada um, com 4 ou mais decisões ligadas
    const fortesA = new Set<string>();
    for (const as of new Set([...pontesA.keys()].flatMap((k) => k.split("|"))))
      [...pontesA].filter(([k, p]) => p >= 4 && k.split("|").includes(as)).sort((x, y) => y[1] - x[1]).slice(0, 2).forEach(([k]) => fortesA.add(k));
    for (const k of fortesA) { const [a, b] = k.split("|"); arestas.push({ source: a, target: b, tipo: "ponte", peso: pontesA.get(k), cor: nos.get(a)?.cor }); }
    if (mostrarApostilas)
      for (const a of nasApostilas) {
        if (!nos.has(`d:${a.juris_id}`)) continue;
        const ka = `p:${a.arquivo_id}`;
        if (!nos.has(ka)) nos.set(ka, { id: ka, tipo: "apostila", rotulo: titulos[a.arquivo_id] ?? "Apostila", cor: "#f5f0e1", tamanho: 4, arquivoId: a.arquivo_id, pagina: a.pagina, filhos: 0 });
        arestas.push({ source: `d:${a.juris_id}`, target: ka, tipo: "apostila" });
      }
    return { nodes: [...nos.values()], links: arestas };
  }, [decisoes, vinculos, porId, nasApostilas, titulos, tribunais, soSuperadas, achadas, mostrarApostilas, corDe]);

  // O grafo em si (WebGL). Recriado quando a área muda (tela cheia), senão o desenho fica preso à área antiga
  const caixa = useRef<HTMLDivElement>(null);
  const grafo = useRef<ForceGraph3DInstance | null>(null);
  const clique = useRef<(n: NoG) => void>(() => {});
  const enquadrar = useRef(true);
  const raio = useRef(600); // tamanho do universo, medido depois que o desenho assenta
  // Em evidência: o nó clicado e tudo o que está ligado a ele (o resto esmaece)
  const foco = useRef<Set<NoG> | null>(null);
  useEffect(() => {
    if (!caixa.current) return;
    const g = new ForceGraph3D(caixa.current, { controlType: "orbit" })
      .backgroundColor("#04060d")
      .showNavInfo(false)
      .nodeId("id")
      .nodeVal((n) => (n as NoG).tamanho)
      .nodeLabel((n) => rotuloHtml(n as NoG))
      .nodeThreeObject((n) => objeto(n as NoG))
      .linkColor((l) => { const a = l as ArestaG; return (a.tipo === "hierarquia" || a.tipo === "ponte") && a.cor ? `#${suave(a.cor, 0.1).getHexString()}` : COR_LIGACAO[a.tipo]; })
      .linkWidth(0) // linhas finas (1 px), como num mapa de comunidades; cilindros grossos viram novelo de perto
      .linkOpacity(0.32)
      .linkCurvature((l) => ((l as ArestaG).tipo === "hierarquia" ? 0 : (l as ArestaG).tipo === "ponte" ? 0.12 : 0.25))
      .linkDirectionalArrowLength((l) => ((l as ArestaG).tipo === "superada_por" ? 2.5 : 0))
      .linkDirectionalArrowRelPos(1)
      .linkDirectionalParticles((l) => ((l as ArestaG).tipo === "superada_por" || (l as ArestaG).tipo === "semelhante" ? 1 : 0))
      .linkDirectionalParticleWidth(1.2)
      .linkDirectionalParticleSpeed(0.004)
      .linkDirectionalParticleColor((l) => COR_LIGACAO[(l as ArestaG).tipo])
      .warmupTicks(80)
      .cooldownTicks(260)
      .onNodeClick((n) => clique.current(n as NoG))
      .onBackgroundClick(() => { foco.current = null; })
      .onEngineStop(() => {
        // mede o universo e enquadra a visão geral
        const ms = (g.graphData().nodes as (NoG & { x: number; y: number; z: number })[]).filter((n) => n.tipo === "materia");
        if (ms.length) raio.current = Math.max(250, ...ms.map((n) => Math.hypot(n.x, n.y, n.z)));
        if (enquadrar.current) { enquadrar.current = false; g.zoomToFit(900, 60); }
      });
    // Brilho suave (sem ofuscar), luz para dar volume, céu estrelado e giro lento enquanto ninguém mexe
    const bloom = new UnrealBloomPass(new THREE.Vector2(caixa.current.clientWidth, caixa.current.clientHeight), 0.38, 0.5, 0.55);
    g.postProcessingComposer().addPass(bloom);
    g.scene().add(estrelas());
    g.scene().add(new THREE.AmbientLight(0xc8d0ff, 0.55));
    const sol = new THREE.DirectionalLight(0xfff4e0, 1.1);
    sol.position.set(1, 1.4, 0.8);
    g.scene().add(sol);
    const controles = g.controls() as { autoRotate: boolean; autoRotateSpeed: number; addEventListener: (e: string, f: () => void) => void };
    controles.autoRotate = true;
    controles.autoRotateSpeed = 0.2;
    // roda do mouse mais suave (o padrão aproxima demais a cada giro)
    (controles as unknown as { zoomSpeed: number; enableDamping: boolean; dampingFactor: number }).zoomSpeed = 0.45;
    (controles as unknown as { enableDamping: boolean }).enableDamping = true;
    (controles as unknown as { dampingFactor: number }).dampingFactor = 0.08;
    let parado: number | undefined;
    controles.addEventListener("start", () => { controles.autoRotate = false; window.clearTimeout(parado); });
    controles.addEventListener("end", () => { parado = window.setTimeout(() => { controles.autoRotate = true; }, 15000); });
    // Galáxias: matérias se afastam muito, assuntos orbitam a matéria, decisões ficam junto do assunto
    g.d3Force("charge")?.strength((n: NoG) => (n.tipo === "materia" ? -400 : n.tipo === "assunto" ? -160 : -9)).distanceMax(420);
    g.d3Force("link")?.distance((l: ArestaG) => {
      const t = typeof l.source === "object" ? l.source.tipo : "";
      if (l.tipo === "hierarquia") return t === "materia" ? 170 : 16 + Math.sqrt((typeof l.source === "object" ? l.source.filhos : 1) || 1) * 2.2;
      if (l.tipo === "ponte") return t === "materia" ? 650 : 240;
      return 160;
    }).strength((l: ArestaG) => (l.tipo === "hierarquia" ? 0.9 : 0)); // pontes e vínculos só desenham; quem posiciona é a hierarquia
    grafo.current = g;

    // Nível de detalhe: a cada poucos quadros, mostra ou esconde conforme a distância da câmera
    let quadro = 0, rodando = true;
    const pos = new THREE.Vector3();
    const detalhe = () => {
      if (!rodando) return;
      requestAnimationFrame(detalhe);
      if (quadro++ % 5) return;
      const cam = g.camera().position, R = raio.current;
      const f = foco.current;
      // foco da câmera: o que está perto do centro da visão fica nítido; o que está longe dele, mais apagado
      const alvo = (g.controls() as { target: THREE.Vector3 }).target, distCam = cam.distanceTo(alvo);
      const { nodes, links } = g.graphData() as { nodes: (NoG & { __threeObj?: THREE.Object3D; x?: number; y?: number; z?: number })[]; links: (ArestaG & { __lineObj?: THREE.Object3D; __arrowObj?: THREE.Object3D })[] };
      const visivel = new Set<NoG>();
      const candidatos: { n: NoG & { __threeObj?: THREE.Object3D }; d: number }[] = [];
      for (const n of nodes) {
        const o = n.__threeObj; if (!o || n.x == null) continue;
        const d = cam.distanceTo(pos.set(n.x, n.y!, n.z!));
        const verAte = n.tipo === "materia" ? Infinity : n.tipo === "assunto" ? R * 2.4 : R * 0.7;
        const emFoco = !!f && f.has(n);
        o.visible = d < verAte || emFoco;
        const doCentro = pos.set(n.x, n.y!, n.z!).distanceTo(alvo);
        const nitidez = f ? (emFoco ? 1 : 0.12) : n.tipo === "materia" ? Math.max(0.55, 1 - Math.max(0, doCentro - distCam * 0.5) / (distCam * 0.9))
          : Math.max(0.22, 1 - Math.max(0, doCentro - distCam * 0.3) / (distCam * 0.6));
        esmaecer(o, nitidez);
        o.scale.setScalar(emFoco && n.tipo !== "materia" ? 1.7 : 1);
        if (o.visible) visivel.add(n);
        if (o.userData.rotulo) (o.userData.rotulo as THREE.Sprite).visible = false;
        const rotuloAte = n.tipo === "materia" ? Infinity : n.tipo === "assunto" ? R * 0.75 : R * 0.16;
        if (o.visible && (d < rotuloAte || emFoco)) candidatos.push({ n, d: emFoco ? -1 : d });
      }
      // Rótulos: todos os das matérias; dos assuntos e decisões, só os mais próximos (sem amontoar texto)
      candidatos.sort((a, b) => a.d - b.d);
      let nA = 0, nD = 0;
      for (const { n } of candidatos) {
        const o = n.__threeObj!;
        if (n.tipo === "assunto" && nA++ >= 22) continue;
        if (n.tipo === "decisao" && nD++ >= 28) continue;
        if (!o.userData.rotulo) { const t = texto(n); o.add(t); o.userData.rotulo = t; }
        (o.userData.rotulo as THREE.Sprite).visible = true;
      }
      for (const l of links) {
        const a = l.source as NoG & { x?: number; y?: number; z?: number }, b = l.target as NoG & { x?: number; y?: number; z?: number };
        let ver = visivel.has(a) && visivel.has(b);
        if (f) { // com foco, só as ligações que tocam o que está em evidência
          if (l.__lineObj) l.__lineObj.visible = ver && f.has(a) && f.has(b);
          if (l.__arrowObj) l.__arrowObj.visible = ver && f.has(a) && f.has(b);
          continue;
        }
        // ligações entre assuntos (mesmo nome ou pontes) só quando a câmera está na região; de longe ficam só as pontes entre matérias
        if (ver && (l.tipo === "assunto" || (l.tipo === "ponte" && a.tipo === "assunto")) && a.x != null)
          ver = Math.max(cam.distanceTo(pos.set(a.x, a.y!, a.z!)), cam.distanceTo(pos.set(b.x!, b.y!, b.z!))) < R * 0.9;
        if (ver && l.tipo !== "hierarquia" && l.tipo !== "ponte" && l.tipo !== "assunto" && a.x != null) {
          // vínculos entre decisões só bem de perto, para não virar um novelo
          ver = Math.max(cam.distanceTo(pos.set(a.x, a.y!, a.z!)), cam.distanceTo(pos.set(b.x!, b.y!, b.z!))) < R * 0.3;
        }
        if (l.__lineObj) l.__lineObj.visible = ver;
        if (l.__arrowObj) l.__arrowObj.visible = ver;
      }
    };
    requestAnimationFrame(detalhe);

    const ajustar = new ResizeObserver(() => {
      if (!caixa.current) return;
      g.width(caixa.current.clientWidth).height(caixa.current.clientHeight);
      bloom.setSize(caixa.current.clientWidth, caixa.current.clientHeight);
    });
    ajustar.observe(caixa.current);
    return () => { rodando = false; ajustar.disconnect(); g._destructor(); grafo.current = null; };
  }, [cheia]);
  useEffect(() => {
    enquadrar.current = true;
    const g = grafo.current;
    if (!g) return;
    g.graphData(dados as never);
    // as matérias têm lugar fixo: já dá para mostrar o universo inteiro, sem esperar o desenho assentar
    const ms = dados.nodes.filter((n) => n.tipo === "materia");
    if (ms.length) {
      const R = Math.max(250, ...ms.map((n) => Math.hypot(n.fx ?? 0, n.fy ?? 0, n.fz ?? 0)));
      raio.current = R;
      g.cameraPosition({ x: R * 0.35, y: R * 0.9, z: R * 2.5 }, { x: 0, y: 0, z: 0 }, 0);
    }
  }, [dados, cheia]);

  /** Leva a câmera até o nó, à distância em que o conteúdo dele aparece. */
  function irAte(id: string) {
    const g = grafo.current; if (!g) return;
    const n = (g.graphData().nodes as (NoG & { x?: number; y?: number; z?: number })[]).find((x) => x.id === id);
    if (!n || n.x == null) return;
    const R = raio.current;
    const dist = n.tipo === "decisao" ? R * 0.16 : n.tipo === "assunto" ? R * 0.5 : R * 0.95;
    const cam = g.camera().position, alvo = new THREE.Vector3(n.x, n.y!, n.z!);
    const dir = cam.clone().sub(alvo).normalize();
    const novo = alvo.clone().add(dir.multiplyScalar(dist));
    g.cameraPosition({ x: novo.x, y: novo.y, z: novo.z }, { x: n.x, y: n.y!, z: n.z! }, 1600);
  }
  /** Botões + e −: aproxima ou afasta, mantendo o ponto que está no centro. */
  function zoom(fator: number) {
    const g = grafo.current; if (!g) return;
    const cam = g.camera().position;
    let alvo = (g.controls() as { target: THREE.Vector3 }).target.clone();
    if (fator < 1) {
      // aproximando: o foco desliza aos poucos para a matéria ou o assunto mais perto do centro da tela
      const frente = alvo.clone().sub(cam).normalize(), p = new THREE.Vector3();
      let melhor: { v: THREE.Vector3; ang: number } | null = null;
      for (const n of g.graphData().nodes as NoG[]) {
        if ((n.tipo !== "materia" && n.tipo !== "assunto") || n.x == null) continue;
        p.set(n.x, n.y!, n.z!);
        const ang = 1 - frente.dot(p.clone().sub(cam).normalize());
        if (ang < 0.03 && (!melhor || ang < melhor.ang)) melhor = { v: p.clone(), ang };
      }
      if (melhor) alvo = alvo.lerp(melhor.v, 0.45);
    }
    const novo = alvo.clone().add(cam.clone().sub(alvo).multiplyScalar(fator));
    g.cameraPosition({ x: novo.x, y: novo.y, z: novo.z }, { x: alvo.x, y: alvo.y, z: alvo.z }, 600);
  }

  clique.current = (n) => {
    if (n.tipo === "apostila" && n.arquivoId) { abrirApostila(n.arquivoId); return; }
    const g = grafo.current;
    if (g) {
      // vizinhos diretos; numa decisão, também o assunto e a matéria dela; numa matéria, os assuntos dela
      const conj = new Set<NoG>([n]);
      for (const l of g.graphData().links as ArestaG[]) {
        const a = l.source as NoG, b = l.target as NoG;
        if (a === n) conj.add(b); else if (b === n) conj.add(a);
      }
      if (n.tipo === "decisao") for (const x of g.graphData().nodes as NoG[]) if (x.id === `m:${n.materia}`) conj.add(x);
      foco.current = conj;
    }
    if (n.tipo === "decisao") setSel(n);
    irAte(n.id);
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
        <div className="absolute left-3 top-3 max-h-[calc(100%-90px)] overflow-y-auto rounded-xl border border-white/10 bg-[#070a12]/75 px-4 py-3 text-[11.5px] leading-relaxed text-[#e6e6e6] shadow-2xl backdrop-blur-md">
          <button onClick={() => setLegendaAberta((v) => { try { localStorage.setItem("mapa.legenda", v ? "fechada" : "aberta"); } catch { /* sem armazenamento */ } return !v; })}
            className="flex w-full items-center gap-2 text-left" title={legendaAberta ? "Recolher a legenda" : "Mostrar a legenda"}>
            <span className="font-display text-[15px] tracking-wide text-[#f0d98a]">Universo da jurisprudência</span>
            {legendaAberta ? <ChevronUp size={14} className="ml-auto text-[#9aa4b2]" /> : <ChevronDown size={14} className="ml-auto text-[#9aa4b2]" />}
          </button>
          <div className="text-[#9aa4b2]">{total.toLocaleString("pt-BR")} decisões · {nSup} superadas/canceladas</div>
          {legendaAberta && (
            <div className="mt-2">
              {legenda.map((m) => <button key={m} onClick={() => irAte(`m:${m}`)} className="flex items-center gap-1.5 hover:text-white"><span className="h-2.5 w-2.5 rounded-full" style={{ background: corDe(m) }} />{m}</button>)}
              <div className="mt-1 flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: COR_SUPERADA }} />Superada ou cancelada</div>
              <div className="flex items-center gap-1.5"><span className="h-0.5 w-3" style={{ background: COR_LIGACAO.ponte }} />Ponte entre matérias e assuntos</div>
              <div className="flex items-center gap-1.5"><span className="h-0.5 w-3" style={{ background: COR_LIGACAO.superada_por }} />Superada por (seta)</div>
              <div className="flex items-center gap-1.5"><span className="h-0.5 w-3" style={{ background: COR_LIGACAO.relacionada }} />Relacionada (uma cita a outra)</div>
              <div className="flex items-center gap-1.5"><span className="h-0.5 w-3" style={{ background: COR_LIGACAO.semelhante }} />Mesmo ponto no STF e no STJ</div>
              <div className="flex items-center gap-1.5"><span className="h-0.5 w-3" style={{ background: COR_LIGACAO.assunto }} />Mesmo assunto em outra matéria</div>
              <div className="mt-1 flex items-center gap-1.5"><span className="text-[#f0d98a]">◆</span>STF <span className="ml-2">⬡</span>STJ</div>
              <div className="mt-1 text-[#9aa4b2]">Role o mouse ou use + e −: quanto mais perto, mais aparece · arraste para girar</div>
            </div>
          )}
        </div>
        <div className="absolute bottom-3 left-3 flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#070a12]/75 text-[#e6e6e6] backdrop-blur-md">
          <button onClick={() => zoom(0.82)} title="Aproximar (+)" className="grid h-9 w-9 place-items-center hover:bg-white/10"><Plus size={16} /></button>
          <button onClick={() => zoom(1.22)} title="Afastar (−)" className="grid h-9 w-9 place-items-center border-t border-white/10 hover:bg-white/10"><Minus size={16} /></button>
          <button onClick={() => grafo.current?.zoomToFit(900, 60)} title="Visão geral" className="grid h-9 w-9 place-items-center border-t border-white/10 hover:bg-white/10"><Locate size={15} /></button>
        </div>
        {sel && (
          <Painel no={sel} porId={porId} vinculos={vinculos} decisoes={decisoes} onFechar={() => { setSel(null); foco.current = null; }}
            onIr={(id) => { const d = porId.get(id); if (!d) return; setSel({ id: `d:${d.id}`, tipo: "decisao", rotulo: nomeCurto(d), cor: corDe(d.materia), tamanho: 1, decisao: d, filhos: 0 }); irAte(`d:${d.id}`); }}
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

/** Cores das ligações (suaves, para não cansar a vista). */
const COR_LIGACAO: Record<ArestaG["tipo"], string> = {
  hierarquia: "rgba(150,170,210,0.16)", ponte: "rgba(200,190,255,0.30)", superada_por: "#f08a8a", relacionada: "#e8c97a",
  semelhante: "#b9a2f0", apostila: "#ece6d4", assunto: "rgba(130,190,240,0.45)",
};

/** Cor um pouco menos saturada e mais escura que a da legenda: brilho confortável no fundo escuro. */
const suave = (c: string, quanto = 0.22) => new THREE.Color(c).lerp(new THREE.Color("#9aa3b5"), quanto).multiplyScalar(0.92);

const GEOMETRIA = {
  planeta: new THREE.SphereGeometry(1, 48, 32),
  assunto: new THREE.SphereGeometry(1, 24, 16),
  stf: new THREE.OctahedronGeometry(1, 0),
  stj: new THREE.IcosahedronGeometry(1, 0),
  anel: new THREE.TorusGeometry(1.75, 0.035, 8, 96),
};

/** Brilho em volta (atmosfera): gradiente radial num sprite, aditivo e discreto. */
let texturaHalo: THREE.Texture | null = null;
function halo(cor: THREE.Color, tamanho: number, opacidade: number): THREE.Sprite {
  if (!texturaHalo) {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const ctx = c.getContext("2d")!, gr = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.35, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 128, 128);
    texturaHalo = new THREE.CanvasTexture(c);
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo, color: cor, transparent: true, opacity: opacidade, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.scale.setScalar(tamanho);
  return sp;
}

/**
 * O nó em 3D. Matéria: planeta com atmosfera e anel inclinado. Assunto: lua com brilho leve.
 * Decisão: cristal — octaedro (STF) ou icosaedro (STJ); superada em arame cinza.
 * O rótulo das decisões só é criado quando a câmera chega perto (economiza memória).
 */
function objeto(n: NoG): THREE.Object3D {
  const grupo = new THREE.Group();
  const cor = suave(n.cor);
  const ehSup = !!n.decisao && superada(n.decisao.situacao);
  const material = (emissivo: number) => new THREE.MeshStandardMaterial({
    color: cor, emissive: cor, emissiveIntensity: emissivo, roughness: n.tipo === "decisao" ? 0.25 : 0.55, metalness: n.tipo === "decisao" ? 0.35 : 0.1,
    flatShading: n.tipo === "decisao", wireframe: ehSup, transparent: ehSup, opacity: ehSup ? 0.75 : 1,
  });
  if (n.tipo === "materia") {
    const r = 10;
    const corpo = new THREE.Mesh(GEOMETRIA.planeta, material(0.32)); corpo.scale.setScalar(r); grupo.add(corpo);
    const anel = new THREE.Mesh(GEOMETRIA.anel, new THREE.MeshBasicMaterial({ color: cor.clone().lerp(new THREE.Color("#ffffff"), 0.35), transparent: true, opacity: 0.35, depthWrite: false }));
    anel.scale.setScalar(r); anel.rotation.set(Math.PI / 2.6, 0.3, 0); grupo.add(anel);
    grupo.add(halo(cor, r * 5.5, 0.32));
  } else if (n.tipo === "assunto") {
    const r = 2.4 + Math.min(3, Math.log2(1 + n.filhos) * 0.45);
    const corpo = new THREE.Mesh(GEOMETRIA.assunto, material(0.28)); corpo.scale.setScalar(r); grupo.add(corpo);
    grupo.add(halo(cor, r * 4, 0.22));
  } else if (n.tipo === "decisao") {
    const r = n.tamanho > 1 ? 1.5 : 1.05;
    const corpo = new THREE.Mesh(n.tribunal === "STF" ? GEOMETRIA.stf : GEOMETRIA.stj, material(0.22));
    corpo.scale.setScalar(r); corpo.rotation.set(Math.random() * 3, Math.random() * 3, 0); grupo.add(corpo);
  } else {
    const corpo = new THREE.Mesh(GEOMETRIA.assunto, material(0.3)); corpo.scale.setScalar(2.5); grupo.add(corpo);
  }
  if (n.tipo === "materia") { const t = texto(n); grupo.add(t); grupo.userData.rotulo = t; }
  return grupo;
}

/** Nitidez de um nó (1 = normal; menos = mais apagado). Guarda a opacidade original de cada material. */
function esmaecer(o: THREE.Object3D, nitidez: number) {
  const k = Math.round(nitidez * 20) / 20; // em degraus, para não mexer nos materiais a cada quadro
  if (o.userData.nitidez === k) return;
  o.userData.nitidez = k;
  o.traverse((x) => {
    const m = (x as THREE.Mesh).material as THREE.Material & { opacity: number } | undefined;
    if (!m || x === o.userData.rotulo) return;
    if (m.userData.opacidade === undefined) m.userData.opacidade = m.opacity;
    m.transparent = k < 1 || m.userData.opacidade < 1;
    m.opacity = m.userData.opacidade * k;
  });
  if (o.userData.rotulo) ((o.userData.rotulo as THREE.Sprite).material as THREE.SpriteMaterial).opacity = Math.max(0.25, k);
}

/** Rótulo de texto sempre de frente para a câmera e do mesmo tamanho na tela, perto ou longe. */
function texto(n: NoG): THREE.Sprite {
  const tam = 40;
  const tela = document.createElement("canvas");
  const ctx = tela.getContext("2d")!;
  const rotulo = n.rotulo.length > 46 ? `${n.rotulo.slice(0, 45)}…` : n.rotulo;
  ctx.font = `600 ${tam}px system-ui, sans-serif`;
  tela.width = Math.ceil(ctx.measureText(rotulo).width) + 36; tela.height = tam + 26;
  ctx.font = `600 ${tam}px system-ui, sans-serif`;
  // fundo escuro arredondado: o texto fica legível por cima do brilho
  ctx.fillStyle = "rgba(4,7,14,0.62)";
  ctx.beginPath(); ctx.roundRect(0, 0, tela.width, tela.height, tela.height / 2); ctx.fill();
  ctx.fillStyle = n.tipo === "materia" ? `#${suave(n.cor, 0.05).lerp(new THREE.Color("#ffffff"), 0.3).getHexString()}` : n.tipo === "apostila" ? "#f5f0e1" : "#e9edf3";
  ctx.textBaseline = "middle";
  ctx.fillText(rotulo, 18, tela.height / 2 + 2);
  const textura = new THREE.CanvasTexture(tela);
  textura.anisotropy = 4;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: textura, depthWrite: false, depthTest: false, transparent: true, sizeAttenuation: false }));
  // sem atenuação: a escala é fração da altura da tela
  const altura = n.tipo === "materia" ? 0.036 : n.tipo === "assunto" ? 0.024 : 0.021;
  sprite.scale.set(altura * tela.width / tela.height, altura, 1);
  sprite.center.set(0.5, -0.6);
  sprite.renderOrder = 10;
  return sprite;
}

/** Painel do nó escolhido: o texto da decisão, a situação, os vínculos, onde aparece nas apostilas e nas questões. */
function Painel({ no, porId, vinculos, decisoes, onFechar, onIr, onEditar, onAbrirApostila, onMudou }: {
  no: NoG; porId: Map<number, Decisao>; vinculos: VinculoJuris[]; decisoes: Decisao[];
  onFechar: () => void; onIr: (id: number) => void; onEditar: (d: Decisao) => void; onAbrirApostila: (id: number) => void; onMudou: () => Promise<void>;
}) {
  const d = no.decisao;
  const [apostilas, setApostilas] = useState<ApostilaDaJuris[]>([]);
  const [questoes, setQuestoes] = useState<(Questao & { ligacao: TipoQuestaoJuris; alternativa_ligada: string | null })[]>([]);
  const [questaoAberta, setQuestaoAberta] = useState<(Questao & { ligacao: TipoQuestaoJuris; alternativa_ligada: string | null }) | null>(null);
  const [ligando, setLigando] = useState<null | VinculoJuris["tipo"]>(null);
  const [alvo, setAlvo] = useState("");
  const [confirmar, setConfirmar] = useState(false);
  useEffect(() => {
    if (!d) return;
    apostilasDaJuris(d.id).then(setApostilas).catch(() => setApostilas([]));
    questoesLigadasJuris(d.id).then(setQuestoes).catch(() => setQuestoes([]));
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
    <div className="absolute inset-0 z-20 grid place-items-center bg-[#02030a]/55 p-6 backdrop-blur-[2px]" onClick={onFechar}>
    <div onClick={(e) => e.stopPropagation()}
      className="surgir flex max-h-full w-full max-w-[760px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#121624]/95 to-[#0a0d15]/95 text-[13px] text-[#e6e6e6] shadow-[0_30px_120px_rgba(0,0,0,0.7)] ring-1 ring-[#d4af37]/10">
      <div className="flex items-start gap-3 border-b border-white/10 px-5 py-4" style={{ boxShadow: `inset 4px 0 0 ${no.cor}` }}>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-[#9aa4b2]">
            <span>{d.tribunal} · {ROTULO_TIPO[d.tipo]}{d.efeito ? ` · ${d.efeito}` : ""}</span>
            <InfoInstrumento decisao={d} escuro lado="direita" />
          </div>
          <div className="font-display text-[22px] leading-tight">{nomeCurto(d)}{d.processo && d.tipo !== "controle_concentrado" ? <span className="font-normal text-[#9aa4b2]"> · {d.processo}</span> : null}</div>
          <div className="text-[#9aa4b2]">{d.materia} · {d.assunto}</div>
        </div>
        <button onClick={() => onEditar(d)} title="Editar" className="text-[#9aa4b2] hover:text-white"><Pencil size={14} /></button>
        <button onClick={onFechar} aria-label="Fechar" className="text-[#9aa4b2] hover:text-white"><X size={15} /></button>
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {superada(d.situacao) && (
          <div className="rounded border border-[#ff6b6b]/60 bg-[#ff6b6b]/10 px-2 py-1.5 text-[#ffb3b3]">
            <b>{ROTULO_SITUACAO[d.situacao].toUpperCase()}</b>{d.nota ? ` · ${d.nota}` : ""}
          </div>
        )}
        {!superada(d.situacao) && d.situacao !== "vigente" && <div className="text-[#f3c969]">{ROTULO_SITUACAO[d.situacao]}{d.nota ? ` · ${d.nota}` : ""}</div>}
        <p className={`whitespace-pre-wrap text-[14.5px] leading-[1.7] ${superada(d.situacao) ? "text-[#b8b8b8] line-through decoration-[#ff6b6b]/60" : ""}`}>{d.enunciado}</p>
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
          <div className="mb-1.5 text-[11px] uppercase tracking-wide text-[#9aa4b2]">Nas questões de prova ({questoes.length})</div>
          {questoes.length ? (
            <ul className="space-y-1">{questoes.map((q) => (
              <li key={q.id}>
                <button onClick={() => setQuestaoAberta(q)} className="flex w-full items-start gap-2 rounded-lg border border-white/10 px-2.5 py-1.5 text-left hover:border-[#d4af37]/60 hover:bg-white/5">
                  <span className={`mt-0.5 shrink-0 rounded px-1.5 text-[10.5px] font-semibold uppercase ${q.ligacao === "distorcida" ? "bg-[#ff6b6b]/20 text-[#ffb3b3]" : q.ligacao === "cita" ? "bg-[#d4af37]/20 text-[#f3d77a]" : "bg-[#4ade80]/15 text-[#a8e6b8]"}`}>
                    {q.ligacao === "distorcida" ? `pegadinha · ${q.alternativa_ligada}` : q.ligacao === "cita" ? "cita" : `cobrada · ${q.alternativa_ligada}`}
                  </span>
                  <span className="min-w-0 flex-1"><b className="font-medium">{q.prova} · q. {q.numero}</b><span className="block truncate text-[12px] text-[#9aa4b2]">{q.enunciado}</span></span>
                </button>
              </li>
            ))}</ul>
          ) : <span className="text-[#9aa4b2]">Nenhuma questão do banco cobra esta decisão ainda.</span>}
          {questoes.some((q) => q.ligacao === "distorcida") && <p className="mt-1.5 text-[11.5px] text-[#9aa4b2]">“Pegadinha”: a banca trouxe esta tese distorcida numa alternativa errada.</p>}
        </div>
        <div className="pt-2">
          {confirmar
            ? <button onClick={async () => { await excluirJuris(d.id); onFechar(); await onMudou(); }} className="text-[#ff6b6b]">Confirmar exclusão do catálogo</button>
            : <button onClick={() => setConfirmar(true)} className="inline-flex items-center gap-1 text-[#9aa4b2] hover:text-[#ff6b6b]"><Trash2 size={12} /> Excluir</button>}
        </div>
      </div>
    </div>
    {questaoAberta && (
      <div className="absolute inset-0 z-30 grid place-items-center bg-[#02030a]/60 p-6" onClick={(e) => { e.stopPropagation(); setQuestaoAberta(null); }}>
        <div onClick={(e) => e.stopPropagation()} className="surgir flex max-h-full w-full max-w-[820px] flex-col overflow-hidden rounded-2xl border border-line bg-paper text-ink shadow-[0_30px_120px_rgba(0,0,0,0.7)]">
          <div className="flex items-center gap-2 border-b border-line px-5 py-3">
            <span className="text-[12px] uppercase tracking-wide text-ink-3">{questaoAberta.ligacao === "distorcida" ? `A alternativa ${questaoAberta.alternativa_ligada} distorce ${nomeCurto(d)}` : questaoAberta.ligacao === "cita" ? `Cita ${nomeCurto(d)}` : `Cobra ${nomeCurto(d)} (alternativa ${questaoAberta.alternativa_ligada})`}</span>
            <button onClick={() => setQuestaoAberta(null)} aria-label="Fechar a questão" className="ml-auto grid h-7 w-7 place-items-center rounded text-ink-3 hover:bg-sunken hover:text-ink"><X size={15} /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5"><CartaoQuestao q={questaoAberta} /></div>
        </div>
      </div>
    )}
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
