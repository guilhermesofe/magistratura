import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, Building2, Castle, Eye, Footprints, Map as MapaIcone, RotateCcw } from "lucide-react";
import { confere, type JurisJogo } from "../../conteudo";
import { RITMO_INICIAL, responder, tocar, type Ritmo } from "../../jogos/motor";
import { afinarTexturas, pontosDoFio, MODELO_DO_MOVEL, TIPOS_MOVEL, caminhoMovel, materialTextura, modeloReal, caixa, cilindro, coluna, criarCena, esfera, fio, janela, lustre, movel, placa, planta, porta, quadro, type Cena } from "../../jogos/cena3d";
import { lerArquivo, lerPreferencia, salvarPreferencia } from "../../db";
import { prioridadeComplementar } from "../../agenda";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { dataLocal } from "../../sm2";
import { Palco, useRetorno } from "./Palco";
import SalaAtribuir from "./SalaAtribuir";
import { rotuloJuris } from "./NumeroTese";
import type { Material } from "./Arena";

/** Um palácio por área do direito; cada matéria é um cômodo (ala). */
const AREAS = [
  { id: "privado", nome: "Palácio do Direito Privado", estilo: "villa", cor: 0xc9a46a, materias: ["Direito Civil", "Direito Processual Civil", "Direito do Consumidor", "Direito Empresarial", "Direito da Criança e do Adolescente"] },
  { id: "penal", nome: "Fortaleza Penal", estilo: "castelo", cor: 0x8c8478, materias: ["Direito Penal", "Direito Processual Penal"] },
  { id: "publico", nome: "Palácio do Direito Público", estilo: "tribunal", cor: 0xe8e2d4, materias: ["Direito Constitucional", "Direito Administrativo", "Direito Tributário", "Direito Ambiental", "Direito Eleitoral", "Direito Previdenciário"] },
  { id: "humanistico", nome: "Biblioteca Humanística", estilo: "biblioteca", cor: 0x7a6a9b, materias: ["Formação Humanística", "Direitos Humanos", "Direito Internacional"] },
];

type Aula = Material["aulas"][number];
interface Local { aula: Aula; tipo: number; itens: string[]; juris: JurisJogo[] }
type Fase = "colocar" | "dicas" | "sem" | "inverso";
const FASES: { id: Fase; nome: string; desc: string }[] = [
  { id: "colocar", nome: "1 · Colocar", desc: "Percorra a rota e crie uma imagem absurda ligando cada móvel aos itens da aula" },
  { id: "dicas", nome: "2 · Refazer com dicas", desc: "Em cada móvel, escreva os itens; aparecem as iniciais" },
  { id: "sem", nome: "3 · Refazer sem dicas", desc: "Só o móvel e você: reconstrua a lista de memória" },
  { id: "inverso", nome: "4 · De trás para frente", desc: "A rota ao contrário, sem dicas" },
];

const palavras = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().split(/[^a-z0-9]+/).filter((p) => p.length >= 4);
/** O que você digitou corresponde a este item da apostila? */
export function casa(digitado: string, item: string) {
  if (confere(digitado, item)) return true;
  const d = new Set(palavras(digitado)), it = palavras(item);
  if (!it.length || !d.size) return false;
  const comuns = it.filter((p) => d.has(p) || [...d].some((x) => x.length >= 5 && (p.startsWith(x) || x.startsWith(p))));
  return comuns.length >= Math.max(1, Math.ceil(it.length * 0.5));
}
/** Liga a jurisprudência vigente às aulas pelo assunto (palavras em comum com o sumário da apostila). */
export function jurisDaAula(a: Aula, juris: JurisJogo[], max = 3) {
  const alvo = new Set(palavras([a.titulo, ...a.c.sumario.flatMap((s) => [s.t, ...s.f])].join(" ")));
  return juris.filter((j) => j.materia === a.materia)
    .map((j) => ({ j, n: new Set(palavras(j.assunto + " " + j.enunciado).filter((p) => alvo.has(p))).size }))
    .filter((x) => x.n >= 3).sort((x, y) => y.n - x.n).slice(0, max).map((x) => x.j);
}

interface Salvo { imagens: Record<string, string>; fase: number; degrau: number; volta: string | null }
const DEGRAUS = [1, 3, 7, 15, 30];

export default function Palacio({ m, onFim }: { m: Material; onFim?: (e: number, xp: number) => void }) {
  const [vista, setVista] = useState<{ tipo: "mapa" } | { tipo: "sala"; materia: string }>(() => { const sl = new URLSearchParams(location.search).get("sala"); return sl ? { tipo: "sala", materia: sl } : { tipo: "mapa" }; }); // ?sala= só na bancada de teste
  const [juris, setJuris] = useState<JurisJogo | null>(null);
  const [conceito, setConceito] = useState<{ t: string; d: string } | null>(null);
  const porMateria = useMemo(() => {
    const g = new Map<string, Aula[]>();
    for (const a of m.aulas) g.set(a.materia, [...(g.get(a.materia) ?? []), a]);
    return g;
  }, [m]);
  return (
    <div className="jogo-palco relative overflow-hidden rounded-2xl text-[#eef3ee]">
      {vista.tipo === "mapa"
        ? <Mapa m={m} porMateria={porMateria} onSala={(materia) => setVista({ tipo: "sala", materia })} />
        : <Sala aulas={porMateria.get(vista.materia) ?? []} juris={m.juris} materia={vista.materia} onVoltar={() => setVista({ tipo: "mapa" })} onFim={onFim} onJuris={setJuris} onConceito={setConceito} />}
      {conceito && (
        <div className="jogo-entra absolute bottom-4 left-1/2 z-30 w-[min(520px,92%)] -translate-x-1/2 rounded-xl border border-[#b08cff]/40 bg-[#140f20]/95 p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-3"><div className="font-display text-[16px] font-bold text-[#cdb6ff]">{conceito.t}</div><button onClick={() => setConceito(null)} className="text-white/60 hover:text-white">✕</button></div>
          <p className="mt-1 text-[14px] leading-relaxed">{conceito.d}</p>
        </div>
      )}
      {juris && (
        <div className="jogo-entra absolute bottom-4 left-1/2 z-30 w-[min(560px,92%)] -translate-x-1/2 rounded-xl border border-[#7cc4ff]/40 bg-[#0b1620]/95 p-4 shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div className="font-mono text-[13px] text-[#7cc4ff]">{rotuloJuris(juris)} · vigente</div>
            <button onClick={() => setJuris(null)} className="text-white/60 hover:text-white">✕</button>
          </div>
          <div className="mt-1 text-[12px] text-white/50">{juris.materia} · {juris.assunto}</div>
          <p className="mt-2 text-[14.5px] leading-relaxed">{juris.enunciado}</p>
        </div>
      )}
    </div>
  );
}

// ---------------- Mapa: o castelo (uma ala por área, uma torre por matéria), a vila e o lago ----------------
const CENTRO = new THREE.Vector3(0, 10, -40);
const PEDRA = 0x8c867a, PEDRA_ESC = 0x6e6a60;
/** Torre redonda com ameias, janelas acesas e coruchéu. */
function torre(g: THREE.Object3D, x: number, z: number, r: number, h: number, telhado: number, acesa = true) {
  const t = new THREE.Group(); t.position.set(x, CENTRO.y, z);
  cilindro(t, r, r * 1.08, h, acesa ? PEDRA : 0x4a4a46, 0, h / 2, 0, 20);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; caixa(t, 1, 1.4, 1, PEDRA, Math.cos(a) * r, h + 0.7, Math.sin(a) * r); }
  const c = new THREE.Mesh(new THREE.ConeGeometry(r * 1.25, r * 2.6, 20), new THREE.MeshStandardMaterial({ color: acesa ? telhado : 0x333333, roughness: 0.6 }));
  c.position.y = h + r * 1.3 + 0.6; c.castShadow = true; t.add(c);
  for (let a = 4; a < h - 2; a += 4.5) for (let k = 0; k < 4; k++) {
    const ang = (k / 4) * Math.PI * 2 + a;
    const jn = caixa(t, 0.8, 1.6, 0.3, acesa ? 0xffd27a : 0x1a1a1a, Math.cos(ang) * (r + 0.05), a, Math.sin(ang) * (r + 0.05), acesa ? { emissive: 0xffb84a, emissiveIntensity: 1 } : {});
    jn.rotation.y = -ang + Math.PI / 2;
  }
  g.add(t); return t;
}

/** Ligações entre cômodos: decisões vigentes de uma matéria que tocam o conteúdo das aulas de outra. */
function ligacoesEntreMaterias(porMateria: Map<string, Aula[]>, juris: JurisJogo[]) {
  const vocab = new Map<string, Set<string>>();
  for (const [mt, aulas] of porMateria) vocab.set(mt, new Set(palavras(aulas.flatMap((a) => [a.titulo, ...a.c.sumario.map((s) => s.t)]).join(" "))));
  const conta = new Map<string, number>();
  for (const j of juris) {
    if (!vocab.has(j.materia)) continue;
    const ps = new Set(palavras(j.enunciado));
    for (const [mt, v] of vocab) {
      if (mt === j.materia) continue;
      let n = 0; for (const p of ps) if (v.has(p)) n++;
      if (n >= 6) { const k = [j.materia, mt].sort().join("|"); conta.set(k, (conta.get(k) ?? 0) + 1); }
    }
  }
  // as 30 ligações mais fortes e, além delas, as 2 mais fortes de cada matéria (assim as complementares, com menos decisões, também ganham fios)
  const todas = [...conta.entries()].sort((a, b) => b[1] - a[1]);
  const escolhidas = new Set(todas.slice(0, 30).map(([k]) => k));
  for (const mt of vocab.keys()) todas.filter(([k]) => k.split("|").includes(mt)).slice(0, 2).forEach(([k]) => escolhidas.add(k));
  return todas.filter(([k]) => escolhidas.has(k));
}

/** Uma construção do modelo (torre, salão, ala): malhas próximas agrupadas, com a caixa que as envolve. */
interface Estrutura { malhas: THREE.Mesh[]; caixa: THREE.Box3; nome?: string }
/** Acha no modelo as estruturas que podem ser cômodos: as mais altas e destacadas (torres, salões), ordenadas em volta do centro. */
function estruturasDoModelo(obj: THREE.Object3D): Estrutura[] {
  obj.updateMatrixWorld(true);
  const geral = new THREE.Box3().setFromObject(obj), alturaTotal = geral.max.y - geral.min.y;
  const brutas: Estrutura[] = [];
  obj.traverse((o) => {
    const ms = o as THREE.Mesh;
    if (!ms.isMesh) return;
    const b = new THREE.Box3().setFromObject(ms), t = b.getSize(new THREE.Vector3());
    const pegada = Math.max(t.x, t.z);
    if (t.y >= alturaTotal * 0.12 && pegada <= 60 && t.y >= pegada * 0.5) brutas.push({ malhas: [ms], caixa: b });
  });
  // junta malhas da mesma construção (centros a menos de 8 unidades no chão)
  const juntas: Estrutura[] = [];
  for (const e of brutas.sort((a, b) => (b.caixa.max.y - b.caixa.min.y) - (a.caixa.max.y - a.caixa.min.y))) {
    const c = e.caixa.getCenter(new THREE.Vector3());
    const ja = juntas.find((j) => { const d = j.caixa.getCenter(new THREE.Vector3()); return Math.hypot(c.x - d.x, c.z - d.z) < 8; });
    if (ja) { ja.malhas.push(...e.malhas); ja.caixa.union(e.caixa); } else juntas.push({ malhas: [...e.malhas], caixa: e.caixa.clone() });
  }
  const cg = geral.getCenter(new THREE.Vector3());
  return juntas.slice(0, 24).sort((a, b) => {
    const ca = a.caixa.getCenter(new THREE.Vector3()), cb = b.caixa.getCenter(new THREE.Vector3());
    return Math.atan2(ca.z - cg.z, ca.x - cg.x) - Math.atan2(cb.z - cg.z, cb.x - cg.x);
  });
}

/** Telhas do diorama (Yarina Usenko, CC-BY) nos telhados do castelo: materiais escuros sem textura que ficam no alto das torres. */
function telhas(obj: THREE.Object3D) {
  // o arquivo do castelo perdeu as texturas originais: aplica pedra, tijolo e telha reais pelo nome do material
  const ld = new THREE.TextureLoader();
  const tex = (arq: string, rep: number, cor = true) => { const t = ld.load(`/texturas/${arq}`); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (cor) t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(rep, rep); return t; };
  const mat = (nome: string, rep: number, png = false) => new THREE.MeshStandardMaterial({
    map: tex(`${nome}_cor.${png ? "png" : "jpg"}`, rep), roughness: 0.95,
    ...(png ? {} : { normalMap: tex(`${nome}_normal.jpg`, rep, false), roughnessMap: tex(`${nome}_rugosidade.jpg`, rep, false) }),
  });
  const tijolo = mat("muralha", 6) /* muralha de Jungle Jim (CC-BY) */, rocha = (() => { const t = tex("rocha_scan_cor.jpg", 5); return new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); })() /* rocha do escaneamento do holofote */, telha = mat("telhado", 4, true), musgo = mat("telhado_musgo", 4, true);
  const QUAL: Record<string, THREE.Material> = { "Material.005": tijolo, "JANELAS.001": tijolo, "JANELAS.002": tijolo, "JANELAS": rocha, "Material.002": telha, "Material.007": musgo, "Material.011": telha };
  obj.traverse((o) => {
    const ms = o as THREE.Mesh;
    if (!ms.isMesh) return;
    const troca = (m: THREE.Material) => QUAL[m.name] ?? m;
    const novo = Array.isArray(ms.material) ? ms.material.map(troca) : troca(ms.material);
    if (novo === ms.material) return;
    const g = ms.geometry as THREE.BufferGeometry;
    if (!g.attributes.uv) { // sem coordenadas de textura: projeção pela posição (cilíndrica)
      const pos = g.attributes.position, uv = new Float32Array(pos.count * 2);
      for (let k = 0; k < pos.count; k++) { uv[k * 2] = Math.atan2(pos.getZ(k), pos.getX(k)) / Math.PI; uv[k * 2 + 1] = pos.getY(k) * 4; }
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    }
    ms.material = novo;
    if ((Array.isArray(ms.material) ? ms.material : [ms.material]).includes(rocha)) ms.userData.rochedo = true; // o morro de pedra do castelo
  });
}

/** O painel das fases do palácio volta quando os cômodos tiverem móveis escolhidos pelo estudante. */
const MOSTRAR_FASES = false as boolean;
// livro.glb: coordenadas medidas no Blender (x, y no chão; z para cima) -> cena, pela caixa do modelo carregado
const CAIXA_BLENDER = { x0: -56.3265, y0: -36.4365, z0: -23.203, sx: 103.0656, sy: 72.3171, sz: 46.406 };
function paraBlender(lb: THREE.Box3, v: THREE.Vector3) {
  const t = lb.getSize(new THREE.Vector3()), c = CAIXA_BLENDER;
  return new THREE.Vector3(c.x0 + ((v.x - lb.min.x) / t.x) * c.sx, c.y0 + ((lb.max.z - v.z) / t.z) * c.sy, c.z0 + ((v.y - lb.min.y) / t.y) * c.sz);
}
// mini mapa: itens em coordenadas do Blender (x, y no chão); retângulo (cômodo) ou círculo (torre, construção)
type ItemMapa = { nome: string; sub?: string; aceso?: boolean; sub2?: string; aceso2?: boolean; x0: number; y0: number; x1: number; y1: number; redondo?: boolean; alvo: [number, number, number | null]; alvo2?: [number, number, number] };
function doBlender(lb: THREE.Box3, x: number, y: number, z: number) {
  const t = lb.getSize(new THREE.Vector3()), c = CAIXA_BLENDER;
  return new THREE.Vector3(lb.min.x + ((x - c.x0) / c.sx) * t.x, lb.min.y + ((z - c.z0) / c.sz) * t.y, lb.max.z - ((y - c.y0) / c.sy) * t.z);
}

/** Estilo fixo de alguns cômodos (os outros alternam). */
/** Subsolo do castelo: por enquanto, só a St Olave's Church (o escaneamento inteiro, com as cadeiras). */
export const SUBSOLO = "Subsolo do Castelo";
const ESTILO_SALA: Record<string, "cripta" | "biblioteca" | "pedra" | "nobre"> = { [SUBSOLO]: "cripta", "Direito Penal": "cripta", "Direito Civil": "biblioteca", "Direito Constitucional": "nobre", "Direito Processual Penal": "pedra" };
/** Nome temático do cômodo (original, ligado ao estilo). */
export const nomeDoComodo = (materia: string) => {
  if (materia === SUBSOLO) return "Cripta de Santo Olavo · Subsolo do Castelo";
  const e = ESTILO_SALA[materia] ?? (["biblioteca", "pedra", "nobre"] as const)[materia.length % 3];
  const m = (materia.startsWith("Direitos") ? "dos " : materia.startsWith("Formação") ? "da " : "do ") + materia;
  if (materia === "Direito Penal") return "Torre de Direito Penal";
  return e === "cripta" ? `Cripta ${m}` : e === "biblioteca" ? `Biblioteca ${m}` : e === "pedra" ? `Salão de Pedra ${m}` : `Sala Nobre ${m}`;
};
/** Marcador da rota na cripta: lanterna de ferro com chama. */
function lanterna() {
  const g = new THREE.Group();
  cilindro(g, 0.5, 0.6, 0.3, 0x222222, 0, 0.15, 0, 12, { metalness: 0.7 });
  cilindro(g, 0.35, 0.35, 1.1, 0xffd27a, 0, 0.85, 0, 12, { emissive: 0xffa040, emissiveIntensity: 1.6, transparent: true, opacity: 0.85 });
  const tampa = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.7 })); tampa.position.y = 1.65; g.add(tampa);
  const luz = new THREE.PointLight(0xffb060, 6, 14, 1.8); luz.position.y = 1; g.add(luz);
  return g;
}

function Mapa({ m, porMateria, onSala }: { m: Material; porMateria: Map<string, Aula[]>; onSala: (materia: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  void onSala; // não se troca mais de cena: os cômodos ficam dentro do próprio castelo
  const cenaRef = useRef<Cena | null>(null);

  // o castelo é o Hohenzollern (escaneamento do castelo real); os outros castelos saíram do projeto
  // o castelo é o "Medieval Fantasy Book" (Pixel, CC-BY 4.0): leve, nítido de qualquer distância
  const modelo = "/modelos/livro.glb";
  // modo "andar pelo mapa": a câmera desce ao chão do livro, à altura de uma pessoa, e caminha com setas/WASD
  const [andando, setAndando] = useState(false);
  // barra de carregamento: tudo é carregado no começo (download do modelo + preparação dos cômodos), uma vez só
  const [carga, setCarga] = useState<{ pct: number; texto: string } | null>(modelo ? { pct: 0, texto: "Baixando o castelo…" } : null);
  // mini mapa (canto inferior direito): o livro inteiro e a planta do castelo; clicar leva até o lugar
  const [mini, setMini] = useState<{ livro: ItemMapa[]; castelo: ItemMapa[] } | null>(null);
  const [miniVista, setMiniVista] = useState<"livro" | "castelo">("livro");
  const [miniAndar, setMiniAndar] = useState<1 | 2>(1);
  const [miniAberto, setMiniAberto] = useState(false); // fechado (pequeno) até o mouse passar por cima
  const [miniFoto, setMiniFoto] = useState<string | null>(null); // o livro visto de cima (foto tirada no carregamento)
  const irRef = useRef<((x: number, y: number, z: number | null) => void) | null>(null);
  const andarRef = useRef<{ ligar: (sim: boolean) => void } | null>(null);
  useEffect(() => {
    const el = ref.current!;
    let cena: Cena;
    try { cena = criarCena(el, (o) => {
      // clicar numa torre: a câmera voa até ela e, ao chegar perto, entra no cômodo
      if (o?.userData.clique === "ala") { const p = topo.get(o.userData.materia); if (p) cena.voar(p.clone().setY(p.y - 8), 6); }
    }, 0x1b2b3a); } catch { return; } // sem 3D: criarCena já deixou o aviso na tela
    cenaRef.current = cena;
    if (import.meta.env.DEV) (window as unknown as { __cena: Cena }).__cena = cena; // inspeção no navegador durante o desenvolvimento
    // nomes dos lugares escondidos: só aparecem com o cursor em cima
    {
      const rotulos = new Set<THREE.Sprite>(); let coleta = 0;
      cena.animar.push((t: number) => {
        if (t - coleta < 800) return; coleta = t;
        cena.scene.traverse((o) => { const sp = o as THREE.Sprite; if (sp.isSprite && sp.renderOrder === 10 && !rotulos.has(sp)) { rotulos.add(sp); (sp.material as THREE.SpriteMaterial).opacity = 0; sp.visible = false; } });
      });
      const rc = new THREE.Raycaster(); rc.camera = cena.camera; const ndc = new THREE.Vector2();
      let aceso: THREE.Sprite | null = null;
      cena.renderer.domElement.addEventListener("pointermove", (e) => {
        const r = cena.renderer.domElement.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        rc.setFromCamera(ndc, cena.camera);
        const h = rc.intersectObjects([...rotulos], false)[0]?.object as THREE.Sprite | undefined;
        if (h === aceso) return;
        if (aceso) { (aceso.material as THREE.SpriteMaterial).opacity = 0; aceso.visible = false; }
        aceso = h ?? null; if (aceso) { (aceso.material as THREE.SpriteMaterial).opacity = 1; aceso.visible = true; }
      });
    }
    cena.scene.fog = new THREE.Fog(0x1b2b3a, 300, 700);
    cena.camera.position.set(150, 120, 170);
    // textura em 8K: a de 16K original ocupa ~1 GB de vídeo e derruba o WebGL
    const arquivoCastelo = modelo;
    // o escaneamento aéreo é bonito de longe e derrete de perto: a câmera não chega perto demais da montanha
    cena.controls.minDistance = 8;
    cena.controls.maxPolarAngle = Math.PI * 0.62; // dá para baixar a câmera e ver as torres inteiras
    cena.controls.target.set(0, 20, -40);
    // terreno, morro de pedra e lago
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: 0x3a6a46, roughness: 1 }));
    chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.scene.add(chao);
    // mundo único: o livro por fora e, escondidos sob ele, os interiores (corredor + cômodos). Entrar e sair não troca de cena.
    const mundo = { noAlto: false, obj: null as THREE.Object3D | null, ativo: false, olhos: 1.6, pessoa: 0.64, chaoExtra: [] as THREE.Object3D[], raios: null as THREE.Object3D | null, livre: (_p: THREE.Vector3, _o?: THREE.Object3D) => false, naEscada: false, livro: null as THREE.Box3 | null, onde: "fora" as "fora" | "dentro", portaria: null as THREE.Vector3 | null, centroCastelo: null as THREE.Vector3 | null };
    const morro = cilindro(cena.scene, 100, 118, CENTRO.y, PEDRA_ESC, CENTRO.x, CENTRO.y / 2, CENTRO.z, 40);
    morro.visible = false; // o Hohenzollern traz a própria montanha
    const topo = new Map<string, THREE.Vector3>();

    if (modelo) {
      // castelo próprio (arquivo .glb): cada cômodo é uma das torres e construções do próprio modelo
      const baixar = async (url: string) => {
        const r = await fetch(url); const total = Number(r.headers.get("content-length")) || 0;
        if (!r.body || !total) return r.arrayBuffer();
        const leitor = r.body.getReader(), partes: Uint8Array[] = []; let lido = 0;
        for (;;) { const { done, value } = await leitor.read(); if (done) break; partes.push(value); lido += value.length; setCarga({ pct: Math.round((60 * lido) / total), texto: "Baixando o castelo…" }); }
        const tudo = new Uint8Array(lido); let o = 0; for (const p of partes) { tudo.set(p, o); o += p.length; } return tudo.buffer;
      };
      (arquivoCastelo.startsWith("/") ? baixar(arquivoCastelo) : lerArquivo({ arquivo: modelo })).then((buf) => { setCarga({ pct: 62, texto: "Montando o castelo…" }); return buf; }).then((buf) => new GLTFLoader().parse(buf, "", (gltf) => {
        const obj = gltf.scene;
        if (gltf.animations.length) { // "The Life": pás do moinho, roda d'água, bandeiras e cervos se movendo
          const mixer = new THREE.AnimationMixer(obj); gltf.animations.forEach((c) => mixer.clipAction(c).play());
          let ant = performance.now(); cena.animar.push((t) => { mixer.update(Math.min(0.1, (t - ant) / 1000)); ant = t; });
        }
        const caixaM = new THREE.Box3().setFromObject(obj), tam = caixaM.getSize(new THREE.Vector3());
        const esc = 150 / Math.max(tam.x, tam.z, 1); obj.scale.setScalar(esc);
        const c2 = new THREE.Box3().setFromObject(obj), centro = c2.getCenter(new THREE.Vector3());
        obj.position.sub(new THREE.Vector3(centro.x - CENTRO.x, c2.min.y - CENTRO.y, centro.z - CENTRO.z));
        obj.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
        telhas(obj);
        afinarTexturas(obj);
        obj.updateMatrixWorld(true);
        obj.updateMatrixWorld(true);
        cena.scene.add(obj);
        // caminhar: segue o relevo do livro (raio para baixo a cada quadro) e deixa olhar para cima, para ver as torres inteiras
        const ray = new THREE.Raycaster();
        const caixaLivro = new THREE.Box3().setFromObject(obj);
        // REGUA mede portas, andares e cômodos; o personagem é bem menor que ela (os olhos dele ficam baixos),
        // para o castelo e as instalações parecerem enormes ao caminhar
        const REGUA = (caixaLivro.max.y - caixaLivro.min.y) * 0.035, OLHOS = REGUA * 0.3;
        mundo.olhos = REGUA; mundo.pessoa = OLHOS; mundo.livro = caixaLivro; mundo.obj = obj;
        cena.andar.colisores = [obj]; cena.andar.folga = OLHOS * 0.35;
        const pertoOriginal = cena.camera.near;
        const visao = { min: cena.controls.minDistance, max: cena.controls.maxDistance, polar: cena.controls.maxPolarAngle };
        cena.animar.push(() => {
          if (!mundo.ativo || mundo.onde !== "fora" || mundo.naEscada) return; // na escada, quem manda é a guia
          const c = cena.camera.position;
          ray.set(new THREE.Vector3(c.x, c.y + OLHOS * 0.6, c.z), new THREE.Vector3(0, -1, 0));
          const h = ray.intersectObjects([mundo.raios ?? obj, ...mundo.chaoExtra], true).find((q) => !(q.object as THREE.Sprite).isSprite && !mundo.livre(q.point, q.object));
          if (!h) return;
          const dy = h.point.y + OLHOS + cena.andar.salto - c.y, f = cena.andar.salto > 0 ? 0.6 : 0.15;
          c.y += dy * f; cena.controls.target.y += dy * f; // sobe e desce suave com o relevo (e com o pulo)
        });
        andarRef.current = {
          ligar: (sim) => {
            mundo.ativo = sim; mundo.onde = "fora";
            // os fios de jurisprudência são da visão geral: andando, eles cruzariam portas e pátios como traves soltas
            cena.scene.traverse((o) => { if ((o as THREE.Line).isLine) o.visible = !sim; });
            if (sim) {
              // começa na ponte levadiça, de frente para o portão do castelo
              const castelo = doBlender(caixaLivro, -12, 15.95, 0);
              const p0 = doBlender(caixaLivro, -4.2, 15.95, 0);
              ray.set(new THREE.Vector3(p0.x, caixaLivro.max.y + 20, p0.z), new THREE.Vector3(0, -1, 0));
              const h = ray.intersectObject(mundo.raios ?? obj, true).find((q) => !mundo.livre(q.point, q.object));
              const chao = h ? h.point : new THREE.Vector3(p0.x, caixaLivro.min.y, p0.z);
              cena.camera.position.set(chao.x, chao.y + OLHOS, chao.z);
              const olhar = castelo.clone().sub(chao).setY(0).normalize().multiplyScalar(OLHOS * 0.05);
              cena.controls.target.set(chao.x + olhar.x, chao.y + OLHOS, chao.z + olhar.z);
              cena.controls.minDistance = OLHOS * 0.04; cena.controls.maxDistance = OLHOS * 0.06; cena.controls.maxPolarAngle = Math.PI * 0.95;
              cena.controls.enableZoom = false; cena.controls.enablePan = false;
              // limites para a cabeça não "enlouquecer": olha para cima e para baixo só até certo ponto, giro mais lento
              cena.controls.minPolarAngle = Math.PI * 0.22; cena.controls.maxPolarAngle = Math.PI * 0.72; cena.controls.rotateSpeed = 0.35;
              cena.camera.near = OLHOS * 0.05; cena.camera.updateProjectionMatrix(); // tão perto das paredes, sem cortá-las
              cena.andar.velocidade = OLHOS * 3; // passo de gente pequena: o castelo demora a ser atravessado
            } else {
              cena.controls.minDistance = visao.min; cena.controls.maxDistance = visao.max; cena.controls.maxPolarAngle = visao.polar;
              cena.andar.velocidade = 0;
              cena.camera.near = pertoOriginal; cena.camera.updateProjectionMatrix();
              cena.controls.enableZoom = true; cena.controls.enablePan = true;
              cena.controls.minPolarAngle = 0; cena.controls.rotateSpeed = 1;
              cena.voar(CENTRO.clone(), 150);
            }
          },
        };
        // modelos baixados costumam vir escuros: luz de preenchimento quente sobre o castelo
        const preenche = new THREE.PointLight(0xffe2b0, 2.5, 0, 0); preenche.position.set(CENTRO.x + 60, CENTRO.y + 120, CENTRO.z + 120); cena.scene.add(preenche);
        cena.scene.add(new THREE.AmbientLight(0xfff2e0, 0.6));
        // modelo de peça única (ex.: castelo-ilha): as torres-cômodo vêm dos picos calculados no Blender (arquivo .json ao lado)
        const json = modelo.replace(/\.glb(\?.*)?$/, ".json");
        (modelo.startsWith("/") ? fetch(json).then((r) => (r.ok ? r.json() : null)) : Promise.resolve(null)).catch(() => null).then((cfg: { ancoras: { fx: number; fy: number; fz: number }[] } | null) => {
          if (!cfg?.ancoras?.length) { montarComodos(estruturasDoModelo(obj)); return; }
          morro.visible = false; // a ilha já traz penhasco e água
          const b = new THREE.Box3().setFromObject(obj), t = b.getSize(new THREE.Vector3());
          const est = cfg.ancoras.map((a) => {
            const topo = new THREE.Vector3(b.min.x + a.fx * t.x, b.min.y + a.fz * t.y, b.max.z - a.fy * t.z);
            const alt = Math.max(6, t.y * 0.12);
            const m = new THREE.Mesh(new THREE.CylinderGeometry(t.x * 0.025, t.x * 0.025, alt, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
            m.position.copy(topo).setY(topo.y - alt / 2); m.userData.ancora = true; cena.scene.add(m);
            return { malhas: [m], caixa: new THREE.Box3().setFromObject(m), nome: (a as { nome?: string }).nome };
          });
          montarComodos(est);
        });
      })).catch(() => montarComodos(null));
    }
    const nome = placa("Castelo da Magistratura", { tamanho: 12, largura: 760 }); nome.position.set(0, CENTRO.y + 92, CENTRO.z - 38); cena.scene.add(nome);

    // alas: uma por área; em cada ala, uma torre por matéria (o cômodo); só acendem as já estudadas
    function montarComodos(estruturas: Estrutura[] | null) {
    // com o modelo, as matérias já estudadas ganham primeiro uma estrutura do castelo; as demais, as que sobrarem
    const ordem = AREAS.flatMap((ar) => ar.materias).sort((a, b) => Number(porMateria.has(b)) - Number(porMateria.has(a)));
    // andares: cada torre tem 3 andares (um cômodo por andar); os demais prédios, 1. Primeiro o térreo de todos, depois os andares de cima
    const lugar = new Map<string, { e: Estrutura; andar: number }>();
    const ocupacao = new Map<Estrutura, number>();
    if (estruturas) {
      // matérias centrais no castelo (torres, portaria, muralha); complementares nas outras construções (moinho, casas)
      const CENTRAIS = new Set(["Direito Civil", "Direito Processual Civil", "Direito Penal", "Direito Processual Penal", "Direito Constitucional", "Direito Administrativo", "Direito Tributário", "Direito Empresarial"]);
      const doCastelo = (e: Estrutura) => /^(Torre|Portaria|Muralha)/.test(e.nome ?? "Torre");
      const vagasDe = (lista: Estrutura[], andares: number) => { const v: { e: Estrutura; andar: number }[] = []; for (let andar = 1; andar <= andares; andar++) for (const e of lista) v.push({ e, andar }); return v; };
      // só o castelo tem 3 andares; as instalações de fora têm 1 andar, com mais de um cômodo lado a lado quando faltar lugar
      const vagasCastelo = vagasDe(estruturas.filter(doCastelo), 3), vagasFora = vagasDe(estruturas.filter((e) => !doCastelo(e)), 3);
      const ocupar = (mt: string, v: { e: Estrutura; andar: number }) => { lugar.set(mt, v); ocupacao.set(v.e, (ocupacao.get(v.e) ?? 0) + 1); };
      // torres que já têm dono pelo nome (ex.: "Torre de Direito Penal"): a matéria fica no 1º andar dela
      for (const mt of ordem) { const i = vagasCastelo.findIndex((v) => v.andar === 1 && v.e.nome === `Torre de ${mt}`); if (i >= 0) ocupar(mt, vagasCastelo.splice(i, 1)[0]); }
      const prio = (mt: string) => prioridadeComplementar({ materia: mt, curso: "Disciplinas Complementares" });
      for (const mt of [...ordem].sort((x, y) => (CENTRAIS.has(x) ? 0 : prio(x)) - (CENTRAIS.has(y) ? 0 : prio(y)))) {
        if (lugar.has(mt)) continue;
        const fila = CENTRAIS.has(mt) ? vagasCastelo : vagasFora;
        const v = fila.shift();
        if (v) ocupar(mt, v);
      }
    }
    const variosAndares = new Set<string>();
    const POS_ALA = [{ x: -48, z: 26 }, { x: 48, z: 26 }, { x: -48, z: -24 }, { x: 48, z: -24 }];
    AREAS.forEach((ar, k) => {
      const ax = POS_ALA[k].x, az = CENTRO.z + POS_ALA[k].z;
      if (!estruturas) {
        caixa(cena.scene, 46, 13, 14, ar.cor, ax, CENTRO.y + 6.5, az);
        for (let q = -20; q <= 20; q += 4) [-1, 1].forEach((s) => caixa(cena.scene, 1.2, 2.2, 0.3, 0xffd27a, ax + q, CENTRO.y + 7, az + s * 7.05, { emissive: 0xffb84a, emissiveIntensity: 0.9 }));
        caixa(cena.scene, 47, 1, 15, 0x5a3a3a, ax, CENTRO.y + 13.5, az);
      }
      if (!estruturas) { const rot = placa(ar.nome, { tamanho: 7, largura: 700 }); rot.position.set(ax, CENTRO.y + 58, az); cena.scene.add(rot); }
      const corTelhado = [0x8a5a2b, 0x6b2b2b, 0x2f5a8a, 0x4e3a7a][k];
      ar.materias.forEach((mt, i) => {
        const n = porMateria.get(mt)?.length ?? 0, aceso = n > 0;
        const rotulo = `${mt.replace("Direito ", "")}${aceso ? ` · ${n} aulas` : " · ainda não estudada"}`;
        if (estruturas) {
          // cômodo = uma estrutura do próprio castelo: acende (ou escurece) e passa a ser clicável
          const vaga = lugar.get(mt);
          if (!vaga) return;
          const e = vaga.e, andar = vaga.andar, dividido = (ocupacao.get(e) ?? 1) > 1;
          if (dividido) variosAndares.add(mt);
          if (!dividido) e.malhas.forEach((ms) => {
            const mats = (Array.isArray(ms.material) ? ms.material : [ms.material]).map((x) => { if (ms.userData.ancora || !(x as THREE.MeshStandardMaterial).isMeshStandardMaterial) return x; const c = (x as THREE.MeshStandardMaterial).clone(); if (aceso) { c.emissive = new THREE.Color(0xffb84a); c.emissiveIntensity = 0.12; } else c.color?.multiplyScalar(0.45); return c; }); // marcadores invisíveis e materiais sem brilho ficam como estão
            ms.material = Array.isArray(ms.material) ? mats : mats[0];
            if (aceso) { ms.userData = { clique: "ala", materia: mt }; cena.clicaveis.push(ms); }
          });
          const t = e.caixa.max.clone(); t.x = (e.caixa.min.x + e.caixa.max.x) / 2; t.z = (e.caixa.min.z + e.caixa.max.z) / 2;
          const torreDoCastelo = /^(Torre|Portaria|Muralha)/.test(e.nome ?? "Torre");
          const dy = torreDoCastelo ? (andar - 1) * 5 : 0; // castelo: andares empilhados (o 1º embaixo)
          if (!torreDoCastelo) t.x += (andar - 1) * 7; // fora do castelo: cômodos lado a lado, no mesmo andar
          topo.set(mt, t.clone().setY(t.y + 2 + dy));
          if (aceso) { const b = esfera(cena.scene, 1.2, 0xffd27a, t.x, t.y + 3 + dy, t.z, { emissive: 0xffb84a, emissiveIntensity: 2 }); b.userData = { clique: "ala", materia: mt }; cena.clicaveis.push(b); }
          const p = placa(`${dividido ? (torreDoCastelo ? `${andar}º andar · ` : `cômodo ${andar} · `) : ""}${rotulo}${e.nome ? ` · ${e.nome}` : ""}`, { tamanho: 4, cor: aceso ? "#f5d98f" : "#8a8a80" });
          p.position.set(t.x, t.y + 8 + dy, t.z); cena.scene.add(p);
          if (aceso) { p.userData = { clique: "ala", materia: mt }; cena.clicaveis.push(p); } // clicar na placa do andar entra nele
          return;
        }
        const tx = ax - 20 + (i * 40) / Math.max(1, ar.materias.length - 1), tz = az + (i % 2 ? -9 : 9);
        const h = 22 + Math.min(26, n * 1.1);
        const t = torre(cena.scene, tx, tz, 3.6 + Math.min(2, n * 0.08), h, corTelhado, aceso);
        if (aceso) { t.userData = { clique: "ala", materia: mt }; cena.clicaveis.push(t); }
        topo.set(mt, new THREE.Vector3(tx, CENTRO.y + h + 4, tz));
        const p = placa(rotulo, { tamanho: 4, cor: aceso ? "#f5d98f" : "#8a8a80" });
        p.position.set(tx, CENTRO.y + h + 11, tz); cena.scene.add(p);
      });
    });


    // ---------- o castelo por dentro, no próprio castelo (sem trocar de cena) ----------
    // Medido no Blender (coordenadas do modelo): pátio x[-26,-12] y[8.9,23], chão -0.2; ala oeste e ala sul (vãos de 2,1 de largura,
    // 5 de altura); 6 torres; a escada de pedra do pátio sobe 5,4 em 6,5 de comprimento. O modelo NÃO é alterado: os vãos (portas,
    // corredores, interior das torres) são recortados na hora de desenhar e as paredes continuam inteiras por fora.
    function construirCasteloReal(obj: THREE.Object3D, castelo: { mt: string; andar: number; nome: string }[]) {
      const lb = mundo.livro!, t = lb.getSize(new THREE.Vector3());
      const BX0 = -56.3265, BY0 = -36.4365, BZ0 = -23.203, BSX = 103.0656, BSY = 72.3171, BSZ = 46.406;
      const k = t.x / BSX; // 1 unidade do Blender em unidades da cena
      const B = (x: number, y: number, z: number) => new THREE.Vector3(lb.min.x + ((x - BX0) / BSX) * t.x, lb.min.y + ((z - BZ0) / BSZ) * t.y, lb.max.z - ((y - BY0) / BSY) * t.z);
      const deB = (v: THREE.Vector3) => new THREE.Vector3(BX0 + ((v.x - lb.min.x) / t.x) * BSX, BY0 + ((lb.max.z - v.z) / t.z) * BSY, BZ0 + ((v.y - lb.min.y) / t.y) * BSZ);
      const CHAO = -0.2;
      // ---- vãos: caixas (centro, ângulo, meias-medidas) e cilindros (centro, raio, z) em coordenadas do Blender
      type Vao = { cx: number; cy: number; cz: number; a: number; hx: number; hy: number; hz: number } | { cil: true; cx: number; cy: number; r: number; z0: number; z1: number }
        | { arco: true; cx: number; cy: number; a: number; hw: number; hd: number; base: number; mola: number }; // porta em arco (a = direção da parede)
      const vaos: Vao[] = [];
      let noAnel = (_b: THREE.Vector3) => false;
      const dentro = (b: THREE.Vector3): boolean => noAnel(b) || vaos.some((v) => {
        if ("cil" in v) return b.z > v.z0 && b.z < v.z1 && Math.hypot(b.x - v.cx, b.y - v.cy) < v.r;
        if ("arco" in v) { const dx = b.x - v.cx, dy = b.y - v.cy, c = Math.cos(v.a), sn = Math.sin(v.a), uu = c * dx + sn * dy, dd = -sn * dx + c * dy; return Math.abs(uu) < v.hw && Math.abs(dd) < v.hd && b.z > v.base && (b.z < v.mola || (b.z - v.mola) ** 2 + uu * uu < v.hw * v.hw); }
        const dx = b.x - v.cx, dy = b.y - v.cy, c = Math.cos(v.a), sn = Math.sin(v.a);
        return Math.abs(c * dx + sn * dy) < v.hx && Math.abs(-sn * dx + c * dy) < v.hy && Math.abs(b.z - v.cz) < v.hz;
      });
      // materiais: os do castelo (com recorte) e cópias sem recorte para o que se constrói dentro (escadas, forros)
      const mats = new Set<THREE.MeshStandardMaterial>();
      obj.updateMatrixWorld(true);
      const ladoOriginal = new Map<THREE.Material, THREE.Side>();
      obj.traverse((o) => { const ms = o as THREE.Mesh; if (ms.isMesh) (Array.isArray(ms.material) ? ms.material : [ms.material]).forEach((m) => { if (!ladoOriginal.has(m)) ladoOriginal.set(m, m.side); m.side = THREE.DoubleSide; mats.add(m as THREE.MeshStandardMaterial); }); });
      const semCorte = new Map<THREE.Material, THREE.Material>(); for (const m of mats) semCorte.set(m, m.clone());
      // ---- a escada de pedra do próprio modelo (pátio, ao pé da muralha norte): copiada triângulo a triângulo, com a mesma textura
      const esc: { pos: number[]; uv: number[]; mat: THREE.Material | null } = { pos: [], uv: [], mat: null };
      obj.traverse((o) => {
        const ms = o as THREE.Mesh; if (!ms.isMesh) return;
        const geo = ms.geometry as THREE.BufferGeometry, pos = geo.attributes.position, uv = geo.attributes.uv; if (!pos) return;
        const idx = geo.index; const n = idx ? idx.count : pos.count;
        const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
        for (let q = 0; q < n; q += 3) {
          let ok = true; const ids: number[] = [];
          for (let r = 0; r < 3; r++) {
            const id = idx ? idx.getX(q + r) : q + r; ids.push(id);
            const b = deB(v[r].fromBufferAttribute(pos, id).applyMatrix4(ms.matrixWorld));
            if (!(b.x > -18.85 && b.x < -12.25 && b.y > 19.0 && b.y < 20.4 && b.z > -0.35 && b.z < 5.15)) { ok = false; break; }
            v[r].copy(b);
          }
          if (!ok) continue;
          for (let r = 0; r < 3; r++) { esc.pos.push(v[r].x + 18.76, v[r].y - 19.7, v[r].z + 0.29); esc.uv.push(uv ? uv.getX(ids[r]) : 0, uv ? uv.getY(ids[r]) : 0); }
          if (!esc.mat) esc.mat = semCorte.get(Array.isArray(ms.material) ? ms.material[0] : ms.material) ?? null;
        }
      });
      // o arco de pedra do portão, do lado do pátio (91 faces): copiado nas outras portas para o pátio
      const arco: { pos: number[]; uv: number[]; mat: THREE.Material | null } = { pos: [], uv: [], mat: null };
      obj.traverse((o) => {
        const ms = o as THREE.Mesh; if (!ms.isMesh) return;
        const geo = ms.geometry as THREE.BufferGeometry, pos = geo.attributes.position, uv = geo.attributes.uv; if (!pos) return;
        const idx = geo.index; const n = idx ? idx.count : pos.count;
        const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
        for (let q = 0; q < n; q += 3) {
          let ok = true; const ids: number[] = [];
          for (let r = 0; r < 3; r++) {
            const id = idx ? idx.getX(q + r) : q + r; ids.push(id);
            const b = deB(v[r].fromBufferAttribute(pos, id).applyMatrix4(ms.matrixWorld));
            if (!(b.x > -12.32 && b.x < -11.9 && b.y > 14.0 && b.y < 17.92 && b.z > -0.25 && b.z < 3.95)) { ok = false; break; }
            v[r].copy(b);
          }
          if (!ok) continue;
          for (let r = 0; r < 3; r++) { arco.pos.push(-(v[r].x + 12.0), v[r].y - 15.965, v[r].z); arco.uv.push(uv ? uv.getX(ids[r]) : 0, uv ? uv.getY(ids[r]) : 0); }
          if (!arco.mat) arco.mat = semCorte.get(Array.isArray(ms.material) ? ms.material[0] : ms.material) ?? null;
        }
      });
      { // só a escada em si: a maior peça ligada (sem pedrinhas e enfeites do chão que caíram dentro da caixa)
        const nT = esc.pos.length / 9, pai = Array.from({ length: nT }, (_, q) => q);
        const raiz = (q: number): number => { while (pai[q] !== q) { pai[q] = pai[pai[q]]; q = pai[q]; } return q; };
        const porVert = new Map<string, number>();
        for (let t = 0; t < nT; t++) for (let r = 0; r < 3; r++) {
          const o = t * 9 + r * 3, chave = `${esc.pos[o].toFixed(3)},${esc.pos[o + 1].toFixed(3)},${esc.pos[o + 2].toFixed(3)}`;
          const u0 = porVert.get(chave); if (u0 === undefined) porVert.set(chave, t); else { const a1 = raiz(u0), b1 = raiz(t); if (a1 !== b1) pai[a1] = b1; }
        }
        const tam = new Map<number, number>(); for (let t = 0; t < nT; t++) { const r0 = raiz(t); tam.set(r0, (tam.get(r0) ?? 0) + 1); }
        const maior = [...tam.entries()].sort((x, y) => y[1] - x[1])[0]?.[0];
        if (maior !== undefined) {
          const pos2: number[] = [], uv2: number[] = [];
          for (let t = 0; t < nT; t++) if (raiz(t) === maior) { pos2.push(...esc.pos.slice(t * 9, t * 9 + 9)); uv2.push(...esc.uv.slice(t * 6, t * 6 + 6)); }
          esc.pos = pos2; esc.uv = uv2;
        }
        // a escada que sobrou vai de novo do chão (0) exatamente até a borda de cima (comprimento e altura cheios)
        let s0 = Infinity, s1 = -Infinity, h0 = Infinity, h1 = -Infinity;
        for (let q = 0; q < esc.pos.length; q += 3) { s0 = Math.min(s0, esc.pos[q]); s1 = Math.max(s1, esc.pos[q]); h0 = Math.min(h0, esc.pos[q + 2]); h1 = Math.max(h1, esc.pos[q + 2]); }
        if (s1 > s0 && h1 > h0) for (let q = 0; q < esc.pos.length; q += 3) { esc.pos[q] = ((esc.pos[q] - s0) / (s1 - s0)) * 6.46; esc.pos[q + 2] = ((esc.pos[q + 2] - h0) / (h1 - h0)) * 5.4; }
      }
      const L_ESC = 6.46, H_ESC = 5.4;
      const g = new THREE.Group(); cena.scene.add(g);
      // uma cópia da escada: f = escala; ponto(s, w, h) -> posição no Blender
      const copiaEscada = (f: number, ponto: (s: number, w: number, h: number) => THREE.Vector3) => {
        if (!esc.pos.length) return;
        const arr = new Float32Array(esc.pos.length);
        for (let q = 0; q < esc.pos.length; q += 3) { const p = B(...(ponto(esc.pos[q] * f, esc.pos[q + 1] * f, esc.pos[q + 2] * f).toArray() as [number, number, number])); arr[q] = p.x; arr[q + 1] = p.y; arr[q + 2] = p.z; }
        const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(arr, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(esc.uv), 2)); geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, esc.mat ?? new THREE.MeshStandardMaterial({ color: 0x9a9a9a })); m.userData.piso = true; g.add(m);
      };
      // porta em arco na fachada do pátio, igual à do portão: F = ponto na fachada, (nx, ny) = para o pátio
      const portaEmArco = (fx: number, fy: number, nx: number, ny: number, esc = 1) => {
        const tx = ny, ty = -nx;
        vaos.push({ arco: true, cx: fx, cy: fy, a: Math.atan2(ty, tx), hw: 1.4 * esc, hd: 0.4, base: CHAO + 0.03, mola: CHAO + (2.17 - CHAO) * esc });
        if (!arco.pos.length) return;
        const arr = new Float32Array(arco.pos.length);
        for (let q = 0; q < arco.pos.length; q += 3) { const d = arco.pos[q] * esc, u0 = arco.pos[q + 1] * esc, z = CHAO + (arco.pos[q + 2] - CHAO) * esc; const p = B(fx + nx * d + tx * u0, fy + ny * d + ty * u0, z); arr[q] = p.x; arr[q + 1] = p.y; arr[q + 2] = p.z; }
        const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(arr, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(arco.uv), 2)); geo.computeVertexNormals();
        g.add(new THREE.Mesh(geo, arco.mat ?? new THREE.MeshStandardMaterial({ color: 0x9a9a9a })));
      };
      // pisos de madeira dos andares de cima
      const madeira = materialTextura("tabuas", 2, 2);
      { // a textura da madeira vai para a placa de vídeo assim que carrega (e não no 1º passo dentro da ala)
        const tex = (madeira as THREE.MeshStandardMaterial).map;
        const enviar = (n = 0) => { const img = tex?.image as HTMLImageElement | undefined; if (tex && img && (img.width || img.complete)) { try { cena.renderer.initTexture(tex); } catch { /* sem pressa */ } } else if (n < 40) setTimeout(() => enviar(n + 1), 250); };
        enviar();
      }
      const tabua = (geo: THREE.BufferGeometry, z: number) => { const m = new THREE.Mesh(geo, madeira); m.rotation.x = -Math.PI / 2; m.position.y = B(0, 0, z).y; m.userData.piso = true; g.add(m); return m; };
      const retangulo = (x0: number, x1: number, y0: number, y1: number, z: number) => {
        const a = B(x0, y0, z), b = B(x1, y1, z);
        const m = tabua(new THREE.PlaneGeometry(Math.abs(b.x - a.x), Math.abs(b.z - a.z)), z); m.position.x = (a.x + b.x) / 2; m.position.z = (a.z + b.z) / 2;
      };
      // forro de pedra dos corredores (as paredes do vão, na mesma textura): caixa fina
      let matPedra: THREE.Material | null = null, uvPedra: THREE.Vector2 | null = null; void uvPedra;
      { const rc = new THREE.Raycaster(B(-20, 16, 1), B(-30, 16, 1).sub(B(-20, 16, 1)).normalize()); const h = rc.intersectObject(obj, true)[0];
        if (h) { const ms = h.object as THREE.Mesh; const m0 = Array.isArray(ms.material) ? ms.material[h.face?.materialIndex ?? 0] : ms.material; matPedra = semCorte.get(m0) ?? m0; uvPedra = h.uv?.clone() ?? null; } }
      // a parede de fora do castelo tem faixas de tom pela altura: u = 0,888 - 0,0549·z (z do Blender), v = 0,965
      const uvDaAltura = (z: number) => [THREE.MathUtils.clamp(0.888 - 0.0549 * z, 0.62, 0.9), 0.965];
      const pedraPelaAltura = (geo: THREE.BufferGeometry, zDe: (q: number) => number) => {
        const n = geo.attributes.position.count, uv = new Float32Array(n * 2);
        for (let q = 0; q < n; q++) { const [a1, b1] = uvDaAltura(zDe(q)); uv[q * 2] = a1; uv[q * 2 + 1] = b1; }
        geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      };
      const bloco = (cx: number, cy: number, cz: number, a: number, lx: number, ly: number, lz: number) => {
        const geo = new THREE.BoxGeometry(lx * k, lz * k, ly * k);
        const yLoc = geo.attributes.position; pedraPelaAltura(geo, (q) => cz + yLoc.getY(q) / k);
        const m = new THREE.Mesh(geo, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88 })); m.position.copy(B(cx, cy, cz)); m.rotation.y = a; g.add(m);
      };
      const pl = (texto: string, x: number, y: number, z: number, aceso = true, tam = 0.45) => { const p = placa(texto, { tamanho: tam * k, largura: 700, cor: aceso ? "#f5d98f" : "#8a8a80" }); p.position.copy(B(x, y, z)); g.add(p); };
      const nomeSala = (nome: string, andar: number) => { const s0 = castelo.find((x) => x.nome === nome && x.andar === andar); return s0 ? { texto: `${s0.mt}${porMateria.has(s0.mt) ? "" : " · ainda não estudada"}`, aceso: porMateria.has(s0.mt) } : { texto: "cômodo livre", aceso: false }; };
      const PORTA = { larg: 0.95, alt: 1.55 }; // ~2 vezes a altura da pessoa
      // ---- planta de Bodiam (pátio pequeno, cômodos grandes): por dentro, o miolo do castelo inteiro deixa de ser desenhado
      // (sobram só as paredes de fora, as torres e o túnel do portão) e todas as paredes internas são novas, na mesma pedra.
      // Assim não sobram bordas nem pedras soltas da construção antiga. Por fora, nada muda (o modelo original aparece inteiro).
      const ZTETO = 4.8, HPATIO = 6.5, ESPP = 0.26, ZTELHADO = 30;
      // ala sul: a água de fora (das janelinhas) é a original do modelo; a de dentro (até o pátio) é a nova
      const SUL_ORIG = { x0: -24.4, x1: -13.5, y0: 6.92, y1: 8.6 } /* pontas escondidas nas torres dos cantos */, Z_CUME_SUL = 9.07;
      // ala oeste, entre as duas torres altas: a água de fora também é a original (o cume fica em x = -26,75)
      const OESTE_ORIG = { x0: -31, x1: -26.75, y0: 8.6, y1: 23.4 }; // de torre de canto a torre de canto
      const NORTE_ORIG = { x0: -26.75, x1: -21.8, y0: 23.3, y1: 28 }; // o trecho do norte que tinha telhado
      const naAguaOriginal = (x: number, y: number) => (x > SUL_ORIG.x0 && x < SUL_ORIG.x1 && y > SUL_ORIG.y0 - 3 && y < SUL_ORIG.y1) || (x > OESTE_ORIG.x0 && x < OESTE_ORIG.x1 && y > OESTE_ORIG.y0 && y < OESTE_ORIG.y1) || (x > NORTE_ORIG.x0 && x < NORTE_ORIG.x1 && y > NORTE_ORIG.y0 && y < NORTE_ORIG.y1); // acima do teto dos cômodos, o miolo do modelo também sai (fica o telhado/adarve no tamanho novo)
      const MIOLO = { x0: -28.06, x1: -9.98, y0: 6.92, y1: 24.99 }; // por dentro das paredes de fora (medidas), com folga
      const PATIO = { x0: -22.5, x1: -15.5, y0: 12.5, y1: 19.5 };   // o vão interno, bem menor que o do modelo
      const PORTAO = { x0: -12.45, x1: -9.6, y0: 14.5, y1: 17.5, alt: 3.5 }; // o túnel do portão fica como no original
      const noPortao = (x: number, y: number) => x > PORTAO.x0 && x < PORTAO.x1 && y > PORTAO.y0 && y < PORTAO.y1;
      let cascas: { x: number; y: number; r: number }[] = [];
      noAnel = (b: THREE.Vector3) => {
        const noPatio = b.x > PATIO.x0 && b.x < PATIO.x1 && b.y > PATIO.y0 && b.y < PATIO.y1;
        if (b.z < (noPatio ? CHAO + 0.12 : CHAO - 1) || b.z > ZTELHADO || b.x <= MIOLO.x0 || b.x >= MIOLO.x1 || b.y <= MIOLO.y0 || b.y >= MIOLO.y1) return false;
        if (noPortao(b.x, b.y) && b.z < ZTETO) return false;
        if (b.z <= ZTETO + 0.05) return true;
        if (naAguaOriginal(b.x, b.y) && b.z > 5.4) return false; // a água original das janelinhas fica (só acima da muralha)
        return !cascas.some((c) => Math.hypot(b.x - c.x, b.y - c.y) < c.r); // acima do teto: as torres ficam
      };
      // sem as folhas de madeira do portão (e suas ferragens): tiram-se só os triângulos de madeira/ferro de dentro do túnel
      // (textura fora da faixa da pedra), sem tocar nas paredes, no chão nem no teto do túnel
      obj.traverse((o) => {
        const ms = o as THREE.Mesh; if (!ms.isMesh) return;
        const geo = ms.geometry as THREE.BufferGeometry, pos = geo.attributes.position, uv = geo.attributes.uv, idx = geo.index; if (!pos || !uv || !idx) return;
        const v = new THREE.Vector3(), novo: number[] = []; let tirou = 0;
        for (let q = 0; q < idx.count; q += 3) {
          const ids = [idx.getX(q), idx.getX(q + 1), idx.getX(q + 2)];
          const bs = ids.map((id) => deB(v.fromBufferAttribute(pos, id).applyMatrix4(ms.matrixWorld)));
          const noTunel = bs.every((b) => b.x > -11.95 && b.x < -9.0 && b.y > 13.9 && b.y < 18.1 && b.z > -0.3 && b.z < 5.0); // (as pontas da trave entram nas paredes) // dentro do túnel do portão
          const parede = bs.every((b) => Math.abs(b.y - 14.62) < 0.04) || bs.every((b) => Math.abs(b.y - 17.37) < 0.04) || bs.every((b) => b.z < 0);
          const madeira = ids.every((id) => uv.getY(id) < 0.93);
          const tomDaPorta = ids.every((id) => Math.abs(uv.getY(id) - 0.713) < 0.02) && Math.max(...bs.map((b) => b.z)) < 3.5; // a madeira da porta (a grade tem outro tom)
          const desceAoChao = Math.min(...bs.map((p) => p.z)) < 2.8; // folhas e postes descem até o chão; a grade fica no alto
          const ys0 = bs.map((b) => b.y), zs0 = bs.map((b) => b.z);
          const traveSolta = bs.every((b) => b.x > -10.2 && b.x < -9.9) && Math.max(...ys0) - Math.min(...ys0) > 1.2 && Math.max(...zs0) < 3.65 && Math.max(...zs0) - Math.min(...zs0) < 0.15; // a trave baixa da grade, que ficou sozinha
          if ((noTunel && ((!parede && madeira && desceAoChao) || tomDaPorta)) || traveSolta) { tirou++; continue; }
          novo.push(...ids);
        }
        if (tirou) { geo.setIndex(novo); geo.computeBoundingSphere(); }
      });
      { // a ponta do telhado vermelho original junto à torre SE (lado do portão) ficou pendurada: sai
        obj.traverse((o) => {
          const ms = o as THREE.Mesh; if (!ms.isMesh) return;
          const geo = ms.geometry as THREE.BufferGeometry, pos = geo.attributes.position, uv = geo.attributes.uv, idx = geo.index; if (!pos || !uv || !idx) return;
          const v = new THREE.Vector3(), novo: number[] = []; let tirou = 0;
          for (let q = 0; q < idx.count; q += 3) {
            const ids = [idx.getX(q), idx.getX(q + 1), idx.getX(q + 2)];
            const bs = ids.map((id) => deB(v.fromBufferAttribute(pos, id).applyMatrix4(ms.matrixWorld)));
            const ponta = bs.every((b) => b.x > -13.5 && b.x < -9.0 && b.y > 5.0 && b.y < 14.6 && b.z > 4.4 && b.z < 9.5) && ids.every((id) => { const uu = uv.getX(id), vv = uv.getY(id); return uu > 0.68 && uu < 0.83 && vv > 0.55 && vv < 0.87; });
            if (ponta) { tirou++; continue; }
            novo.push(...ids);
          }
          if (tirou) { geo.setIndex(novo); geo.computeBoundingSphere(); }
        });
      }
      // paredes novas com portas em arco (a moldura de pedras é a do portão, na escala da porta)
      const ESC_PORTA = 0.43;
      const Z2 = CHAO + 2.5; // piso do 2º andar
      // guias de escada: na escada, a pessoa fica no centro dela, a altura acompanha os degraus (não cai) e,
      // andando para frente, a cabeça vira sozinha no sentido da escada (no caracol, vai girando junto)
      type Guia = { proj: (x: number, y: number) => { s: number; lat: number }; pos: (u: number) => [number, number, number]; tang: (u: number) => [number, number]; larg: number; centro?: [number, number] };
      const guias: Guia[] = [];
      const itensCastelo: ItemMapa[] = [];
      // Portas e janelas como em Bodiam: arco ogival (pontudo), com moldura de pedra saliente; janelas altas e estreitas.
      // Só o grande arco do portão (esc = 1) fica redondo, com as pedras do original.
      const ogiva = (path: THREE.Path | THREE.Shape, m: number, base: number, lp: number, reto: number) => { // contorno do vão: arco redondo, como a entrada
        const mola = base + reto;
        path.moveTo(m - lp, base); path.lineTo(m + lp, base); path.lineTo(m + lp, mola); path.absarc(m, mola, lp, 0, Math.PI, false); path.lineTo(m - lp, base);
      };
      type Vao2 = { t: number; base: number; lp: number; reto: number; redondo?: boolean; e?: number };
      const pedrasDasPortas: THREE.BufferGeometry[] = [];
      const paredesReg: { ax: number; ay: number; tx: number; ty: number; nx: number; ny: number; L: number; h: number; vaos: [number, number, number, number][] }[] = [];
      const pedraUV: [number, number] = (() => { let su = 0, sv = 0, n = 0; for (let q = 0; q < arco.uv.length; q += 2) { su += arco.uv[q]; sv += arco.uv[q + 1]; n++; } return n ? [su / n, sv / n] : [0.8, 0.965]; })();
      const muro = (ax: number, ay: number, bx: number, by: number, h: number, portasTerreo: { t: number; esc?: number }[] = [], doisAndares = false, janelas: number[] = []) => {
        const vs: Vao2[] = [];
        for (const p0 of portasTerreo) {
          if ((p0.esc ?? ESC_PORTA) !== ESC_PORTA) vs.push({ t: p0.t, base: CHAO, lp: 1.4 * (p0.esc ?? 1), reto: (2.17 - CHAO) * (p0.esc ?? 1), redondo: true, e: p0.esc ?? 1 });
          else { vs.push({ t: p0.t, base: CHAO, lp: 0.55, reto: 1.4 }); if (doisAndares) vs.push({ t: p0.t, base: Z2 - 0.04, lp: 0.55, reto: 1.44 }); } // soleira um pouco abaixo do piso de madeira (sem faixa de pedra no chão)
        }
        for (const tj of janelas) for (const base of [CHAO + 0.85, Z2 + 0.85]) vs.push({ t: tj, base, lp: 0.2, reto: 0.9 });
        const L = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / L, ty = (by - ay) / L, nx = -ty, ny = tx;
        paredesReg.push({ ax, ay, tx, ty, nx, ny, L, h, vaos: vs.map((v) => [v.t - v.lp - 0.15, v.t + v.lp + 0.15, v.base - 0.1, v.base + v.reto + v.lp + 0.15] as [number, number, number, number]) });
        const paraMundo = (geo: THREE.BufferGeometry, esp: number) => {
          const pos = geo.attributes.position, zs: number[] = [];
          for (let q = 0; q < pos.count; q++) { const u0 = pos.getX(q), z = pos.getY(q), d = pos.getZ(q) - esp / 2; zs.push(z); const w = B(ax + tx * u0 + nx * d, ay + ty * u0 + ny * d, z); pos.setXYZ(q, w.x, w.y, w.z); }
          geo.computeVertexNormals(); return zs;
        };
        const forma = new THREE.Shape([new THREE.Vector2(0, CHAO), new THREE.Vector2(L, CHAO), new THREE.Vector2(L, CHAO + h), new THREE.Vector2(0, CHAO + h)]);
        for (const v of vs) {
          const furo = new THREE.Path();
          if (v.redondo) { const mola = v.base + v.reto; furo.moveTo(v.t - v.lp, v.base); furo.lineTo(v.t + v.lp, v.base); furo.lineTo(v.t + v.lp, mola); furo.absarc(v.t, mola, v.lp, 0, Math.PI, false); furo.lineTo(v.t - v.lp, v.base); }
          else ogiva(furo, v.t, v.base, v.lp, v.reto);
          forma.holes.push(furo);
        }
        const geo = new THREE.ExtrudeGeometry(forma, { depth: ESPP, bevelEnabled: false, curveSegments: 12 });
        const zs = paraMundo(geo, ESPP); pedraPelaAltura(geo, (q) => zs[q]);
        g.add(new THREE.Mesh(geo, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88 })));
        for (const v of vs) {
          if (v.redondo) { // o arco do portão: as pedras do original, dos dois lados
            if (!arco.pos.length) continue;
            const e = v.e ?? 1, cxp = ax + tx * v.t, cyp = ay + ty * v.t;
            for (const lado of [1, -1]) {
              const arr = new Float32Array(arco.pos.length), nnx = nx * lado, nny = ny * lado, ttx = nny, tty = -nnx;
              for (let q = 0; q < arco.pos.length; q += 3) { const d = arco.pos[q] * e + ESPP / 2 - 0.02, u0 = arco.pos[q + 1] * e, z = v.base + (arco.pos[q + 2] - CHAO) * e; const p = B(cxp + nnx * d + ttx * u0, cyp + nny * d + tty * u0, z); arr[q] = p.x; arr[q + 1] = p.y; arr[q + 2] = p.z; }
              const ge = new THREE.BufferGeometry(); ge.setAttribute("position", new THREE.BufferAttribute(arr, 3)); ge.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(arco.uv), 2)); ge.computeVertexNormals();
              g.add(new THREE.Mesh(ge, arco.mat ?? new THREE.MeshStandardMaterial({ color: 0x9a9a9a })));
            }
            continue;
          }
          // pedras em volta do vão ogival, como as da entrada do castelo: blocos irregulares, salientes dos dois lados
          const janela = v.lp < 0.3, passo = janela ? 0.12 : 0.21, larg = janela ? 0.09 : 0.17, esp = ESPP + 0.1;
          const contorno: [number, number][] = []; // (u ao longo do muro, z), por fora do vão
          const n0 = Math.max(2, Math.round(v.reto / passo));
          for (let q = 0; q <= n0; q++) contorno.push([v.t - v.lp, v.base + (v.reto * q) / n0]);
          const mola = v.base + v.reto, nArc = Math.max(5, Math.round((v.lp * Math.PI) / passo));
          for (let q = 1; q < nArc; q++) { const a = Math.PI - Math.PI * (q / nArc); contorno.push([v.t + Math.cos(a) * v.lp, mola + Math.sin(a) * v.lp]); }
          for (let q = n0; q >= 0; q--) contorno.push([v.t + v.lp, v.base + (v.reto * q) / n0]);
          if (janela) { const nb = Math.max(2, Math.round((2 * v.lp) / passo)); for (let q = 1; q <= nb; q++) contorno.push([v.t + v.lp - (2 * v.lp * q) / nb, v.base]); } // peitoril
          for (let q = 0; q < contorno.length - 1; q++) {
            const [u0, z0] = contorno[q], [u1, z1] = contorno[q + 1], du = u1 - u0, dz = z1 - z0, L0 = Math.hypot(du, dz); if (L0 < 1e-4) continue;
            const sorte = Math.sin((u0 + z0) * 97.3) * 0.5 + 0.5; // irregular, mas sempre igual
            const lr = larg * (0.85 + sorte * 0.35), mu = (u0 + u1) / 2, mz = (z0 + z1) / 2;
            let nu = dz / L0, nz = -du / L0; // normal para fora do vão (aponta para longe do centro do vão)
            const cu = v.t, cz2 = v.base + v.reto * 0.6; if ((mu - cu) * nu + (mz - cz2) * nz < 0) { nu = -nu; nz = -nz; }
            const bx = new THREE.BoxGeometry(L0 * 0.94, lr, esp * (0.95 + sorte * 0.1));
            bx.rotateZ(Math.atan2(dz, du)); bx.translate(mu + nu * lr * 0.5, mz + nz * lr * 0.5, esp / 2);
            const zz = paraMundo(bx, esp); void zz;
            const nv = bx.attributes.position.count, uvs = new Float32Array(nv * 2); for (let k2 = 0; k2 < nv; k2++) { uvs[k2 * 2] = pedraUV[0]; uvs[k2 * 2 + 1] = pedraUV[1]; }
            bx.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
            pedrasDasPortas.push(bx);
          }
        }
      };
      // piso de pedra em todos os cômodos e teto sobre eles (o pátio fica a céu aberto, com a grama do modelo)
      {
        const anelDe = (z: number) => {
          const sh = new THREE.Shape([[MIOLO.x0 - 0.2, MIOLO.y0 - 0.2], [MIOLO.x1 + 0.2, MIOLO.y0 - 0.2], [MIOLO.x1 + 0.2, MIOLO.y1 + 0.2], [MIOLO.x0 - 0.2, MIOLO.y1 + 0.2]].map(([x, y]) => { const v = B(x, y, z); return new THREE.Vector2(v.x, -v.z); }));
          sh.holes.push(new THREE.Path([[PATIO.x0, PATIO.y0], [PATIO.x0, PATIO.y1], [PATIO.x1, PATIO.y1], [PATIO.x1, PATIO.y0]].map(([x, y]) => { const v = B(x, y, z); return new THREE.Vector2(v.x, -v.z); })));
          return new THREE.ShapeGeometry(sh);
        };
        const tg = anelDe(ZTETO); pedraPelaAltura(tg, () => ZTETO);
        const teto = new THREE.Mesh(tg, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88, side: THREE.DoubleSide })); teto.rotation.x = -Math.PI / 2; teto.position.y = B(0, 0, ZTETO).y; g.add(teto);
        const pg = anelDe(CHAO + 0.01); pedraPelaAltura(pg, () => 3);
        const piso = new THREE.Mesh(pg, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88, side: THREE.DoubleSide })); piso.rotation.x = -Math.PI / 2; piso.position.y = B(0, 0, CHAO + 0.01).y; piso.userData.piso = true; g.add(piso);
      }
      // Planta de Bodiam (great-castles.com/bodiamplan.html), girada para o portão ficar a leste como no nosso castelo:
      // ala do salão (oeste): 10 Grande Salão, 12/13 Despensa e Copa, 11 Cozinha · ala da capela (norte): 14 Antessala,
      // 15 Salão, 16 Câmara, 9 Capela · lado do portão (leste): 19 Aposentos, 1 Portão, 20 Estábulos, 21 Serviços ·
      // ala dos criados (sul): 17 Salão dos Criados, 18 Cozinha dos Criados
      const P = PATIO, W0 = MIOLO.x0, E1 = MIOLO.x1, S0 = MIOLO.y0, N1 = MIOLO.y1;
      // o pátio: paredes altas, com o arco do portão (tamanho do original) e uma porta para cada cômodo vizinho
      muro(P.x0, P.y0, P.x0, P.y1, HPATIO, [{ t: 13.5 - P.y0 }, { t: 17.0 - P.y0 }], false, [2.75, 5.9]);           // oeste: copa, grande salão
      // norte: a escada de pedra do pátio sobe encostada nela até o adarve (como no original); no canto de chegada
      // a parede fica na altura do adarve, para sair direto nele. (Câmara e Capela seguem ligadas pelas portas internas)
      const X_SAIDA = -17.0;
      muro(P.x0, P.y1, X_SAIDA, P.y1, HPATIO, [], false, []);
      muro(X_SAIDA, P.y1, P.x1, P.y1, 5.51 - CHAO);
      muro(P.x1, P.y1, P.x1, P.y0, HPATIO, [{ t: P.y1 - 18.6 }, { t: P.y1 - 15.995, esc: 1 }, { t: P.y1 - 13.4 }]); // leste: aposentos, PORTÃO, estábulos
      muro(P.x1, P.y0, P.x0, P.y0, HPATIO, [{ t: 1.5 }, { t: 5.0 }], false, [0.45, 3.25, 6.4]);                            // sul: cozinha dos criados, salão dos criados
      // o túnel do portão continua até o pátio (alvenaria dos dois lados, teto de pedra)
      muro(E1, 14.62, P.x1, 14.62, ZTETO); muro(P.x1, 17.37, E1, 17.37, ZTETO); // até a muralha de fora: sem vão no portão
      bloco((-12.2 + P.x1) / 2, 15.995, 3.7, 0, -12.2 - P.x1, 2.75, 0.12); // só no trecho novo (o túnel original já tem teto)
      // rachaduras nas paredes, como as do castelo por fora (sulco escuro com borda clara), em formatos e tamanhos variados
      const rachar = () => {
        let semente = 7; const rnd = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
        const pos: number[] = [], cor: number[] = [];
        const tri = (pts: THREE.Vector3[], c: [number, number, number]) => { for (const p0 of pts) { pos.push(p0.x, p0.y, p0.z); cor.push(...c); } };
        for (const w of paredesReg) {
          const qtd = Math.round((w.L * w.h) / 9 + rnd() * 1.5);
          for (let n = 0; n < qtd; n++) for (const lado of [1, -1]) {
            if (rnd() < 0.45) continue;
            // rachadura de verdade: traço fino e irregular (muitos trechos curtos), que afina até sumir, às vezes com um galho
            const u0r = 0.3 + rnd() * (w.L - 0.6), z0r = CHAO + 0.3 + rnd() * (w.h - 0.8);
            const caminho = (u: number, z: number, ang: number, n: number, larg0: number): [number, number, number][] | null => {
              const pts: [number, number, number][] = [[u, z, larg0]];
              for (let k2 = 0; k2 < n; k2++) {
                const comp = 0.06 + rnd() * 0.16; ang += (rnd() - 0.5) * 1.4; u += Math.cos(ang) * comp; z += Math.sin(ang) * comp;
                if (u < 0.1 || u > w.L - 0.1 || z < CHAO + 0.05 || z > CHAO + w.h - 0.1) return pts.length > 2 ? pts : null;
                pts.push([u, z, larg0 * (1 - (k2 + 1) / (n + 1))]);
              }
              return pts;
            };
            const principal = caminho(u0r, z0r, (rnd() < 0.7 ? -Math.PI / 2 : 0) + (rnd() - 0.5) * 1.2, 7 + Math.floor(rnd() * 8), 0.006 + rnd() * 0.006);
            if (!principal) continue;
            const trechos = [principal];
            if (rnd() < 0.5) { const b0 = principal[Math.floor(principal.length / 3)]; const galho = caminho(b0[0], b0[1], rnd() * Math.PI * 2, 3 + Math.floor(rnd() * 4), b0[2] * 0.7); if (galho) trechos.push(galho); }
            if (trechos.some((tr) => tr.some(([pu, pz]) => w.vaos.some(([u0, u1, z0, z1]) => pu > u0 && pu < u1 && pz > z0 && pz < z1)))) continue;
            const d = lado * (ESPP / 2 + 0.004), c: [number, number, number] = [0.24, 0.235, 0.22];
            const P3 = (uu: number, zz: number) => B(w.ax + w.tx * uu + w.nx * d, w.ay + w.ty * uu + w.ny * d, zz);
            for (const tr of trechos) for (let k2 = 0; k2 < tr.length - 1; k2++) {
              const [ua, za, la] = tr[k2], [ub, zb, lb2] = tr[k2 + 1], du = ub - ua, dz = zb - za, l = Math.hypot(du, dz); if (l < 1e-5) continue;
              const pu = -dz / l, pz = du / l, ha = Math.max(la, 0.0015) / 2, hb = Math.max(lb2, 0.0015) / 2;
              const a1 = P3(ua + pu * ha, za + pz * ha), a2 = P3(ua - pu * ha, za - pz * ha), b1 = P3(ub + pu * hb, zb + pz * hb), b2 = P3(ub - pu * hb, zb - pz * hb);
              tri([a1, b1, b2], c); tri([a1, b2, a2], c);
            }
          }
        }
        if (!pos.length) return;
        const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3));
        geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); // recebe a mesma luz da parede
      };
      const juntarPedras = () => { // todas as pedras das portas e janelas numa peça só (uma chamada de desenho)
        if (!pedrasDasPortas.length) return;
        const geo = mergeGeometries(pedrasDasPortas.map((x) => x.index ? x.toNonIndexed() : x), false); if (!geo) return;
        geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, arco.mat ?? matPedra ?? new THREE.MeshStandardMaterial({ color: 0x9a9a92 })));
      };
      // forro da muralha por dentro, em todo o contorno: perto dos cantos a muralha real se curva para dentro e seria
      // recortada; com o forro, nenhum cômodo vê o lado de fora. Aberturas: o portão e as passagens das torres.
      // o forro não entra nas torres (nas de canto ele cortaria a torre e a escada ao meio): ali, a parede da torre fecha o cômodo
      const CIRC = [[-26.16, 25.517, 1.6], [-26.223, 6.713, 1.4], [-11.548, 25.795, 1.6], [-11.548, 6.414, 1.6], [-29.353, 20.089, 1.25], [-29.411, 12.586, 1.22]];
      const forro = (ax: number, ay: number, bx: number, by: number, portas: { t: number }[]) => {
        const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, fora: [number, number][] = [];
        for (const [cx, cy, r] of CIRC) { // trecho do segmento dentro do círculo da torre
          const rr = r + 0.04, px = ax - cx, py = ay - cy, bq = px * ux + py * uy, cq = px * px + py * py - rr * rr, disc = bq * bq - cq;
          if (disc > 0) { const t1 = -bq - Math.sqrt(disc), t2 = -bq + Math.sqrt(disc); if (t2 > 0 && t1 < L) fora.push([Math.max(0, t1), Math.min(L, t2)]); }
        }
        fora.sort((x, y) => x[0] - y[0]);
        let t0 = 0; const trechos: [number, number][] = [];
        for (const [f0, f1] of fora) { if (f0 > t0 + 0.05) trechos.push([t0, f0]); t0 = Math.max(t0, f1); }
        if (L > t0 + 0.05) trechos.push([t0, L]);
        for (const [t0b, t1b] of trechos) muro(ax + ux * t0b, ay + uy * t0b, ax + ux * t1b, ay + uy * t1b, ZTETO, portas.filter((pt) => pt.t > t0b + 0.7 && pt.t < t1b - 0.7).map((pt) => ({ t: pt.t - t0b })), true);
      };
      forro(W0, S0, W0, N1, [{ t: 12.72 - S0 }, { t: 20.22 - S0 }]);   // oeste: torres Civil e Penal (térreo e 2º andar)
      forro(W0, N1, E1, N1, []);                                        // norte (as torres NO e NE abrem direto para os cômodos)
      forro(E1, S0, W0, S0, []);                                        // sul (torres SE e SO)
      muro(E1, N1, E1, 17.37, ZTETO); muro(E1, 14.62, E1, S0, ZTETO);         // leste, dos dois lados do portão
      bloco(E1, 15.995, (CHAO + 3.6 + ZTETO) / 2, Math.PI / 2, 2.75, ESPP, ZTETO - CHAO - 3.6); // sobre o portão
      // divisórias (porta em arco)
      muro(W0, 19.5, P.x0, 19.5, ZTETO, [{ t: (P.x0 - W0) / 2 }], true);            // antessala | grande salão
      muro(W0, 14.5, P.x0, 14.5, ZTETO, [{ t: (P.x0 - W0) - 1.4 }], true);          // grande salão | copa
      muro(-25.3, 12.5, -25.3, 14.5, ZTETO, [{ t: 1.0 }], true);                    // despensa | copa
      muro(W0, 12.5, P.x0, 12.5, ZTETO, [{ t: 1.35 }], true);                       // despensa | cozinha
      muro(P.x0, S0, P.x0, P.y0, ZTETO, [{ t: 9.7 - S0 }], true);                   // cozinha | salão dos criados
      muro(-24.3, 19.5, -24.3, N1, ZTETO, [{ t: (N1 - 19.5) / 2 }], true);          // antessala | salão (fora do círculo da torre NO)
      muro(-21.3, 19.5, -21.3, N1, ZTETO, [{ t: (N1 - 19.5) / 2 }], true);          // salão | câmara
      muro(-18.6, 19.5, -18.6, N1, ZTETO, [{ t: (N1 - 19.5) / 2 }], true);          // câmara | capela
      muro(P.x1, P.y1, P.x1, N1, ZTETO, [{ t: 22.2 - P.y1 }], true);                // capela | aposentos
      muro(P.x1, 10.5, E1, 10.5, ZTETO, [{ t: (E1 - P.x1) / 2 }], true);            // estábulos | serviços
      muro(-18.5, S0, -18.5, P.y0, ZTETO, [{ t: (P.y0 - S0) / 2 }], true);          // salão dos criados | cozinha dos criados
      muro(P.x1, S0, P.x1, P.y0, ZTETO, [{ t: 11.5 - S0 }], true);                  // cozinha dos criados | estábulos
      juntarPedras(); rachar();
      // os cômodos (as matérias da "Portaria" e da "Muralha Sul" ficam no grande salão e no salão dos criados)
      const COMODOS: [string, number, number, string?][] = [
        ["Grande Salão", -25.3, 17.0, "Portaria"], ["Despensa", -26.7, 13.5], ["Copa", -23.9, 13.5], ["Cozinha", -25.3, 9.7],
        ["Antessala", -26.3, 22.2], ["Salão", -22.8, 22.2], ["Câmara", -19.95, 22.2], ["Capela", -17.05, 22.2],
        ["Aposentos", -12.7, 21.2], ["Estábulos", -12.7, 12.5], ["Serviços", -12.7, 8.7],
        ["Salão dos Criados", -20.5, 9.7, "Muralha Sul"], ["Cozinha dos Criados", -17.0, 9.7],
      ];
      const RET: Record<string, [number, number, number, number]> = {
        "Grande Salão": [W0, P.x0, 14.5, 19.5], "Despensa": [W0, -25.3, 12.5, 14.5], "Copa": [-25.3, P.x0, 12.5, 14.5], "Cozinha": [W0, P.x0, S0, 12.5],
        "Antessala": [W0, -24.3, 19.5, N1], "Salão": [-24.3, -21.3, 19.5, N1], "Câmara": [-21.3, -18.6, 19.5, N1], "Capela": [-18.6, P.x1, 19.5, N1],
        "Aposentos": [P.x1, E1, 17.37, N1], "Estábulos": [P.x1, E1, 10.5, 14.62], "Serviços": [P.x1, E1, S0, 10.5],
        "Salão dos Criados": [P.x0, -18.5, S0, P.y0], "Cozinha dos Criados": [-18.5, P.x1, S0, P.y0],
      };
      itensCastelo.push({ nome: "Pátio", x0: P.x0, x1: P.x1, y0: P.y0, y1: P.y1, alvo: [(P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2, CHAO] });
      itensCastelo.push({ nome: "Portão", x0: P.x1, x1: E1, y0: 14.62, y1: 17.37, alvo: [-11, 15.995, CHAO] });
      for (const [nome, x, y, estrutura] of COMODOS) {
        const r0 = RET[nome], t0 = estrutura ? nomeSala(estrutura, 1) : null, t2 = estrutura ? nomeSala(estrutura, 2) : null;
        if (r0) itensCastelo.push({ nome, sub: t0?.texto, aceso: t0?.aceso, sub2: t2?.texto, aceso2: t2?.aceso, x0: r0[0], x1: r0[1], y0: r0[2], y1: r0[3], alvo: [x, y, CHAO], alvo2: [x + 0.6, y + 0.6, Z2] });
      }
      for (const [nome, x, y, estrutura] of COMODOS) {
        const t1 = estrutura ? nomeSala(estrutura, 1) : null, t2 = estrutura ? nomeSala(estrutura, 2) : null;
        pl(t1 ? `${nome} · ${t1.texto}` : nome, x, y, CHAO + 1.6, !!t1?.aceso, 0.4);
        pl(t2 ? `${nome} · 2º andar · ${t2.texto}` : `${nome} · 2º andar`, x, y, Z2 + 1.6, !!t2?.aceso, 0.4);
      }
      // 2º andar: em cada cômodo, a escada de pedra do castelo (reta, junto a uma parede) sobe ao piso de cima
      // [sx, sy, ângulo, comprimento]: começa em (sx, sy) e sobe na direção do ângulo
      const fE = (Z2 - CHAO) / H_ESC;
      const ESCADAS: [number, number, number, number][] = [ // o 1º degrau fica afastado da parede (dá para chegar de frente)
        [-27.6, 15.4, Math.PI / 2, 3.0],     // grande salão
        [-26.6, 11.0, 0, 3.0],               // cozinha (longe das torres do canto)
        [-26.6, 20.5, Math.PI / 2, 2.6],     // antessala
        [-24.0, 23.9, 0, 2.45],              // salão
        [-20.9, 20.4, Math.PI / 2, 3.0],     // câmara
        [-17.05, 21.0, Math.PI / 2, 2.6],    // capela
        [-10.45, 18.3, Math.PI / 2, 3.0],    // aposentos
        [-10.45, 11.3, Math.PI / 2, 2.8],    // estábulos
        [-14.9, 7.4, Math.PI / 2, 2.6],      // serviços (longe da torre do canto)
        [-21.6, 7.4, 0, 2.6],                // salão dos criados
        [-17.0, 7.6, Math.PI / 2, 2.6],      // cozinha dos criados
      ];
      const aberturas: [number, number][][] = [];
      { // a escada de pedra do pátio (a do modelo, na escala dela), encostada na parede norte, subindo para leste até o adarve
        const sx = P.x0 + 0.5, sy = P.y1 - 0.75, comp = X_SAIDA + 0.35 - sx, alt = 5.51 - CHAO, fx = comp / L_ESC, fz = alt / H_ESC, fw = 1.0;
        copiaEscada(1, (s0, w, h) => new THREE.Vector3(sx + s0 * fx, sy + w * fw, CHAO + h * fz));
        guias.push({
          proj: (x, y) => ({ s: (x - sx) / comp, lat: y - sy }),
          pos: (u) => [sx + u * comp, sy, CHAO + u * alt], tang: () => [1, 0], larg: 1.3, centro: [X_SAIDA + 0.6, P.y1 + 0.4],
        });
        // patamar de pedra no alto: do fim da escada até a parede baixa (e dali ao adarve)
        const yP0 = sy - 0.65, yP1 = P.y1, xP0 = X_SAIDA - 0.2, xP1 = P.x1 - 0.14, espP = 0.3;
        const geoP = new THREE.BoxGeometry((xP1 - xP0) * k, espP * k, (yP1 - yP0) * k);
        const yl = geoP.attributes.position; pedraPelaAltura(geoP, (q) => 5.51 - espP / 2 + yl.getY(q) / k);
        const pat = new THREE.Mesh(geoP, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88 })); pat.position.copy(B((xP0 + xP1) / 2, (yP0 + yP1) / 2, 5.51 - espP / 2)); pat.userData.piso = true; g.add(pat);
      }
      for (const [sx, sy, a, comp] of ESCADAS) {
        const ca = Math.cos(a), sa = Math.sin(a), fx = comp / (L_ESC * fE);
        guias.push({
          proj: (x, y) => ({ s: ((x - sx) * ca + (y - sy) * sa) / comp, lat: -(x - sx) * sa + (y - sy) * ca }),
          pos: (u) => [sx + ca * u * comp, sy + sa * u * comp, CHAO + u * (Z2 - CHAO)], tang: () => [ca, sa], larg: 1.3 * fE,
          centro: (() => { const r0 = Object.values(RET).find(([x0, x1, y0, y1]) => sx > x0 && sx < x1 && sy > y0 && sy < y1); return r0 ? [(r0[0] + r0[1]) / 2, (r0[2] + r0[3]) / 2] as [number, number] : undefined; })(),
        });
        copiaEscada(fE, (s0, w, h) => new THREE.Vector3(sx + ca * s0 * fx - sa * w, sy + sa * s0 * fx + ca * w, CHAO + h));
        // abertura no piso de cima, sobre a parte alta da escada (de 40% ao fim), um pouco mais larga que ela
        const l0 = comp * 0.4, l1 = comp - 0.05, mw = 0.42; // termina no último degrau: dali se pisa direto no piso de cima
        aberturas.push([[l0, -mw], [l1, -mw], [l1, mw], [l0, mw]].map(([u0, w]) => [sx + ca * u0 - sa * w, sy + sa * u0 + ca * w] as [number, number]));
        // parapeito baixo de pedra em volta da abertura, no 2º andar (aberto só onde se chega da escada)
        const H_PAR = 0.42, ESP_PAR = 0.08, Pt = (u0: number, w: number): [number, number] => [sx + ca * u0 - sa * w, sy + sa * u0 + ca * w];
        for (const lado of [-1, 1]) { const [mx, my] = Pt((l0 + l1) / 2, lado * (mw + ESP_PAR / 2)); bloco(mx, my, Z2 + H_PAR / 2, a, l1 - l0 + ESP_PAR, ESP_PAR, H_PAR); }
        { const [mx, my] = Pt(l0 - ESP_PAR / 2, 0); bloco(mx, my, Z2 + H_PAR / 2, a, ESP_PAR, 2 * mw + 2 * ESP_PAR, H_PAR); }
      }
      {
        const madeira2 = (madeira as THREE.Material).clone(); madeira2.side = THREE.DoubleSide;
        const V = (x: number, y: number) => { const v = B(x, y, Z2); return new THREE.Vector2(v.x, -v.z); };
        // contorno com um "recorte" que entra pelo portão e abre o pátio: o túnel e o pátio (pé-direito alto) ficam fora do piso de cima
        const sh = new THREE.Shape([V(W0, S0), V(E1, S0), V(E1, 14.62), V(P.x1, 14.62), V(P.x1, P.y0), V(P.x0, P.y0), V(P.x0, P.y1), V(P.x1, P.y1), V(P.x1, 17.37), V(E1, 17.37), V(E1, N1), V(W0, N1)]);
        for (const ab of aberturas) sh.holes.push(new THREE.Path(ab.map(([x, y]) => V(x, y))));
        const geo = new THREE.ShapeGeometry(sh);
        const m = new THREE.Mesh(geo, madeira2); m.rotation.x = -Math.PI / 2; m.position.y = B(0, 0, Z2).y; m.userData.piso = true; g.add(m);
      }
      // passagem: do ponto S (pátio ou sala) até o centro da torre T (recorta e forra o trecho dentro da muralha)
      const passagem = (sx: number, sy: number, tx: number, ty: number, r: number) => {
        const dx = tx - sx, dy = ty - sy, L = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
        vaos.push({ cx: (sx + tx) / 2, cy: (sy + ty) / 2, cz: Z2 + 0.03 + PORTA.alt / 2, a, hx: L / 2, hy: PORTA.larg / 2, hz: PORTA.alt / 2 }); // a mesma passagem no 2º andar
        vaos.push({ cx: (sx + tx) / 2, cy: (sy + ty) / 2, cz: CHAO + 0.03 + PORTA.alt / 2, a, hx: L / 2, hy: PORTA.larg / 2, hz: PORTA.alt / 2 }); // começa acima do chão (o piso não é recortado)
        // forro: do ponto onde o raio encontra a primeira parede até a parede da torre
        const rc = new THREE.Raycaster(B(sx, sy, CHAO + 0.6), B(tx, ty, CHAO + 0.6).sub(B(sx, sy, CHAO + 0.6)).normalize()); const h = rc.intersectObject(obj, true)[0];
        const d0 = h ? Math.min(L - r, h.distance / k) : 0, d1 = L - r * 0.9;
        if (d1 - d0 > 99) { // sem forro: as passagens já saem do corredor direto na torre
          const m0 = (d0 + d1) / 2, mx = sx + Math.cos(a) * m0, my = sy + Math.sin(a) * m0, nx = -Math.sin(a), ny = Math.cos(a), comp = d1 - d0;
          for (const l of [-1, 1]) bloco(mx + nx * l * (PORTA.larg / 2 + 0.04), my + ny * l * (PORTA.larg / 2 + 0.04), CHAO + PORTA.alt / 2, a, comp, 0.08, PORTA.alt);
          bloco(mx, my, CHAO + PORTA.alt + 0.04, a, comp, PORTA.larg + 0.16, 0.08);
        }
      };
      // ---- torres: interior oco, andares de madeira e a escada do modelo curvada em caracol junto à parede
      const TORRES: { nome: string; x: number; y: number; r: number; topo: number; pS: [number, number]; casca: number }[] = [
        { nome: "Torre de Direito Penal", x: -29.353, y: 20.089, r: 1.25, topo: 16, pS: [-27.3, 20.3], casca: 2.1 },
        { nome: "Torre de Direito Civil", x: -29.411, y: 12.586, r: 1.22, topo: 16, pS: [-27.3, 12.8], casca: 2.1 },
        { nome: "Torre NO", x: -26.16, y: 25.517, r: 1.6, topo: 9.9, pS: [-26.3, 23.6], casca: 2.27 },
        { nome: "Torre SO", x: -26.223, y: 6.713, r: 1.4, topo: 9.9, pS: [-26.3, 8.4], casca: 2.14 },
        { nome: "Torre NE", x: -11.548, y: 25.795, r: 1.6, topo: 7.2, pS: [-11.9, 23.9], casca: 2.34 },
        { nome: "Torre SE", x: -11.548, y: 6.414, r: 1.6, topo: 7.2, pS: [-11.9, 8.3], casca: 2.32 },
      ];
      // Dentro dos cômodos, a parede da torre é nova (curva de pedra): o modelo não é desenhado ali, e assim não sobram
      // a base larga da torre nem restos de muralha colados a ela. Fora dos cômodos, a torre é a do modelo.
      cascas = TORRES.map((tw) => ({ x: tw.x, y: tw.y, r: tw.casca })); // valem só acima do teto dos cômodos
      const paredeDaTorre = (tw: { x: number; y: number; r: number; pS: [number, number] }) => {
        const R = tw.r + 0.02, porta = Math.atan2(tw.pS[1] - tw.y, tw.pS[0] - tw.x), meiaPorta = (PORTA.larg / 2 + 0.08) / R, z1 = ZTETO + 0.05;
        const dentroMiolo = (a: number) => { const x = tw.x + Math.cos(a) * R, y = tw.y + Math.sin(a) * R; return x > MIOLO.x0 && x < MIOLO.x1 && y > MIOLO.y0 && y < MIOLO.y1; };
        const naPorta = (a: number) => { let d = a - porta; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < meiaPorta; };
        const pos: number[] = [], zs: number[] = [], N2 = 96;
        const quad = (a0: number, a1: number, zA: number, zB: number) => {
          const p = (a: number, z: number) => { const v = B(tw.x + Math.cos(a) * R, tw.y + Math.sin(a) * R, z); pos.push(v.x, v.y, v.z); zs.push(z); };
          p(a0, zA); p(a1, zA); p(a1, zB); p(a0, zA); p(a1, zB); p(a0, zB);
        };
        for (let q = 0; q < N2; q++) {
          const a0 = (q / N2) * Math.PI * 2, a1 = ((q + 1) / N2) * Math.PI * 2, am = (a0 + a1) / 2;
          if (!dentroMiolo(am)) continue;
          if (naPorta(am)) { quad(a0, a1, CHAO + PORTA.alt + 0.05, Z2 - 0.04); quad(a0, a1, Z2 + PORTA.alt + 0.05, z1); } else quad(a0, a1, CHAO, z1);
        }
        if (!pos.length) return;
        const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); pedraPelaAltura(geo, (q) => zs[q]); geo.computeVertexNormals();
        g.add(new THREE.Mesh(geo, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88, side: THREE.DoubleSide })));
      };
      for (const tw of TORRES) { const t0 = nomeSala(tw.nome, 1), t2 = nomeSala(tw.nome, 2); itensCastelo.push({ nome: tw.nome, sub: t0.texto, aceso: t0.aceso, sub2: t2.texto, aceso2: t2.aceso, alvo2: [tw.x + 0.3, tw.y + 0.3, Z2], redondo: true, x0: tw.x - tw.r * 1.1, x1: tw.x + tw.r * 1.1, y0: tw.y - tw.r * 1.1, y1: tw.y + tw.r * 1.1, alvo: [tw.x, tw.y, CHAO] }); }
      void portaEmArco; void retangulo;
      const H_ANDAR = Z2 - CHAO, fT = H_ANDAR / H_ESC; // o 2º andar da torre na mesma altura do 2º andar do castelo
      for (const tw of TORRES) {
        vaos.push({ cil: true, cx: tw.x, cy: tw.y, r: tw.r * 0.86, z0: CHAO + 0.12, z1: tw.topo }); // menor que a parede mais próxima (as torres afinam para cima) // raio pelo ponto mais próximo da parede (as torres são octogonais)
        passagem(tw.pS[0], tw.pS[1], tw.x, tw.y, tw.r);
        paredeDaTorre(tw);
        const porta = Math.atan2(tw.pS[1] - tw.y, tw.pS[0] - tw.x);
        const nAnd = 2; // térreo e 2º andar (alto, até o teto da torre): numa torre tão estreita, um 2º lance de escada fecharia a porta do 2º andar
        const Rc = tw.r - (1.3 * fT) / 2 - 0.1, varre = (L_ESC * fT) / Rc;
        let th0 = porta + 1.2; // o 1º degrau fica de lado, não na frente da porta
        // placa da porta (do lado de fora, no pátio ou na sala)
        const t1 = nomeSala(tw.nome, 1);
        pl(`${t1.texto}${nAnd > 1 ? " · 1º andar" : ""}`, tw.pS[0], tw.pS[1], CHAO + PORTA.alt + 0.45, t1.aceso, 0.32);
        { // piso de pedra no térreo da torre (há torre sem chão no modelo: por baixo é o morro)
          const cg = new THREE.CircleGeometry((tw.r - 0.03) * k, 32); pedraPelaAltura(cg, () => 3);
          const m = new THREE.Mesh(cg, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2;
          const c0 = B(tw.x, tw.y, CHAO + 0.01); m.position.copy(c0); m.userData.piso = true; g.add(m);
        }
        for (let andar = 1; andar <= nAnd; andar++) {
          const z = CHAO + (andar - 1) * H_ANDAR, ti = nomeSala(tw.nome, andar);
          for (const da of [2.2, -2.2]) { // seteira (janela estreita em arco) na parede da torre, como em Bodiam
            const ang = porta + da, rm = (tw.r * 0.86 + tw.casca) / 2;
            vaos.push({ arco: true, cx: tw.x + Math.cos(ang) * rm, cy: tw.y + Math.sin(ang) * rm, a: ang + Math.PI / 2, hw: 0.14, hd: (tw.casca - tw.r * 0.86) / 2 + 0.15, base: z + 0.9, mola: z + 1.55 });
          }
          pl(`${ti.texto}${nAnd > 1 ? ` · ${andar}º andar` : ""}`, tw.x, tw.y, z + 1.6, ti.aceso);
          if (andar > 1) { // piso com o vão por onde a escada chega
            const chegou = th0 - 0.35; // onde a escada de baixo termina; o vão fica sobre a parte alta dela
            // piso em leque: até a parede nova do lado dos cômodos (sem "lábio" para dentro deles) e até dentro da parede do modelo do lado de fora (sem fresta)
            const ini = chegou, tam = Math.PI * 2 - varre * 0.6, NP = 48, ppos: number[] = [], puv: number[] = [];
            for (let q = 0; q < NP; q++) {
              const a0 = ini + (tam * q) / NP, a1 = ini + (tam * (q + 1)) / NP;
              const raio = (a: number) => { const x = tw.x + Math.cos(a) * tw.r, y = tw.y + Math.sin(a) * tw.r; return x > MIOLO.x0 && x < MIOLO.x1 && y > MIOLO.y0 && y < MIOLO.y1 ? tw.r + 0.02 : tw.r - 0.03; }; // sem passar da parede do octógono (não aparece por fora)
              for (const [a, rr] of [[0, 0], [a0, raio(a0)], [a1, raio(a1)]] as [number, number][]) { const x = Math.cos(a) * rr * k, yy = Math.sin(a) * rr * k; ppos.push(x, yy, 0); puv.push(0.5 + x * 0.3, 0.5 + yy * 0.3); }
            }
            const pie = new THREE.BufferGeometry(); pie.setAttribute("position", new THREE.Float32BufferAttribute(ppos, 3)); pie.setAttribute("uv", new THREE.Float32BufferAttribute(puv, 2)); pie.computeVertexNormals();
            const m = tabua(pie, z); const c0 = B(tw.x, tw.y, z); m.position.x = c0.x; m.position.z = c0.z;
            const nucleo = new THREE.CircleGeometry((Rc - 0.65 * fT - 0.03) * k, 24);
            const m2 = tabua(nucleo, z); m2.position.x = c0.x; m2.position.z = c0.z;
          }
          if (andar < nAnd) {
            const a0 = th0;
            copiaEscada(fT, (s0, w, h) => { const th = a0 + s0 / Rc, rr = Rc + w; return new THREE.Vector3(tw.x + Math.cos(th) * rr, tw.y + Math.sin(th) * rr, z + h); });
            const vr = varre, cx0 = tw.x, cy0 = tw.y, zb = z;
            guias.push({
              proj: (x, y) => { let d = Math.atan2(y - cy0, x - cx0) - a0; d = ((d % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2); if (d > vr + 0.6) d -= Math.PI * 2; return { s: d / vr, lat: Math.hypot(x - cx0, y - cy0) - Rc }; },
              pos: (u) => [cx0 + Math.cos(a0 + u * vr) * Rc, cy0 + Math.sin(a0 + u * vr) * Rc, zb + u * H_ANDAR], tang: (u) => [-Math.sin(a0 + u * vr), Math.cos(a0 + u * vr)], larg: 1.3 * fT, centro: [cx0, cy0],
            });
            th0 = a0 + varre + 0.35;
          }
        }
      }
      // ---- o telhado vermelho de antes, no tamanho novo (alas oeste e sul, até a beira do pátio); na frente (portão) e no norte,
      // sem telhado: o piso do adarve, de pedra, estendido até o pátio. Tudo recortado em volta das torres.
      {
        const RU0 = 0.706, RU1 = 0.794, RV0 = 0.6, RV1 = 0.83; // só o miolo da faixa de telhas da textura (sem as bordas claras)
        const Z_FORA = 6.0, Z_DENTRO = CHAO + HPATIO, Z_ADARVE = 5.8, INC = 1.6, PASSO = 0.6; // caimento íngreme, como o das torres
        // onde era o adarve no original: a frente (leste) acima do canto SE, e o norte a partir do meio; o resto tinha telhado (fazia a volta)
        const ADARVE_N_X = -21.8, ADARVE_L_Y = 13.3; // na frente, o telhado vinha até junto do portão (onde ficou o resquício)
        const noAdarve = (x: number, y: number) => (x > P.x1 && y > ADARVE_L_Y) || (y > P.y1 && x > ADARVE_N_X);
        const W_ANEL = 0.75; // faixa de adarve em volta de todo o pátio (o telhado começa atrás dela)
        const Z_DEGRAU = 5.51; // o nível de baixo do adarve (no original, 29 cm abaixo do de cima): o "degrauzinho" que divide
        const alturaAdarve = new Map<string, number>();
        const noPatioR = (x: number, y: number) => x > P.x0 && x < P.x1 && y > P.y0 && y < P.y1;
        const distRet = (x: number, y: number, x0: number, x1: number, y0: number, y1: number) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
        const altura = (x: number, y: number) => {
          const dFora = Math.min(x - MIOLO.x0, MIOLO.x1 - x, y - MIOLO.y0, MIOLO.y1 - y);
          if (x > NORTE_ORIG.x0 - 2 && x < NORTE_ORIG.x1 && y > P.y1) return Math.min(Z_CUME_SUL + INC * Math.max(0, NORTE_ORIG.y0 - y), Z_CUME_SUL + INC * Math.max(0, x - OESTE_ORIG.x1), Z_DEGRAU + INC * Math.max(0, distRet(x, y, P.x0, P.x1, P.y0, P.y1) - W_ANEL), Z_DEGRAU + INC * Math.min(distRet(x, y, P.x1, MIOLO.x1, ADARVE_L_Y, MIOLO.y1), distRet(x, y, ADARVE_N_X, MIOLO.x1, P.y1, MIOLO.y1))); // norte: a partir do cume original, descendo até o adarve
          if (y > OESTE_ORIG.y0 && y < OESTE_ORIG.y1 && x < P.x0) return Math.min(Z_CUME_SUL + INC * Math.max(0, x - OESTE_ORIG.x1), Z_DEGRAU + INC * Math.max(0, distRet(x, y, P.x0, P.x1, P.y0, P.y1) - W_ANEL)); // oeste: a partir do cume original
          if (x > SUL_ORIG.x0 && x < SUL_ORIG.x1 && y < P.y0) return Math.min(Z_CUME_SUL + INC * Math.max(0, y - SUL_ORIG.y1), Z_DEGRAU + INC * Math.max(0, distRet(x, y, P.x0, P.x1, P.y0, P.y1) - W_ANEL)); // a partir do cume original
          const dPatio = distRet(x, y, P.x0, P.x1, P.y0, P.y1);
          const dAdarve = Math.min(distRet(x, y, P.x1, MIOLO.x1, ADARVE_L_Y, MIOLO.y1), distRet(x, y, ADARVE_N_X, MIOLO.x1, P.y1, MIOLO.y1));
          return Math.min(Z_FORA + INC * dFora, Z_DEGRAU + INC * Math.max(0, dPatio - W_ANEL), Z_DEGRAU + INC * dAdarve); void Z_DENTRO; // o beiral encosta no nível de baixo do adarve
        };
        const naTorre = (x: number, y: number) => TORRES.some((tw) => Math.hypot(x - tw.x, y - tw.y) < tw.casca - 0.38); // encosta na parede da torre sem passar dela
        const tPos: number[] = [], tUv: number[] = [], aPos: number[] = [], aZ: number[] = [];
        const nx = Math.ceil((MIOLO.x1 - MIOLO.x0) / PASSO), ny = Math.ceil((MIOLO.y1 - MIOLO.y0) / PASSO);
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
          const xa = MIOLO.x0 + i * PASSO, xb = Math.min(MIOLO.x1, xa + PASSO), ya = MIOLO.y0 + j * PASSO, yb = Math.min(MIOLO.y1, ya + PASSO), xm = (xa + xb) / 2, ym = (ya + yb) / 2;
          if (noPatioR(xm, ym)) continue;
          if (naAguaOriginal(xm, ym)) continue; // ali fica a água original
          if (!noAdarve(xm, ym) && naTorre(xm, ym)) continue;
          if (noAdarve(xm, ym)) { // adarve: chão de pedra plano, até encostar na muralha de fora e nas torres
            if (TORRES.some((tw) => Math.hypot(xm - tw.x, ym - tw.y) < tw.casca - 0.45)) continue;
            const ex0 = i === 0 ? xa - 0.16 : xa, ex1 = i === nx - 1 ? xb + 0.16 : xb, ey0 = j === 0 ? ya - 0.16 : ya, ey1 = j === ny - 1 ? yb + 0.16 : yb;
            const dFora = Math.min(xm - MIOLO.x0, MIOLO.x1 - xm, ym - MIOLO.y0, MIOLO.y1 - ym), zc = dFora < 1.0 ? Z_ADARVE : Z_DEGRAU;
            alturaAdarve.set(i + "," + j, zc);
            for (const [x, y] of [[ex0, ey0], [ex1, ey0], [ex1, ey1], [ex0, ey0], [ex1, ey1], [ex0, ey1]]) { const v = B(x, y, zc); aPos.push(v.x, v.y, v.z); aZ.push(zc); }
            continue;
          }
          // telhado: cada quadrado com uma "placa" da telha vermelha (a mesma do castelo)
          // telhas como no cone das torres: fileiras paralelas ao beiral, na mesma escala (a faixa da textura cobre
          // ~2,4 de largura e ~9,6 ao longo da água); cada placa pega o seu pedaço, sem emenda
          const gx = Math.abs(altura(xb, ym) - altura(xa, ym)), gy = Math.abs(altura(xm, yb) - altura(xm, ya));
          const NU = 4, NV = 16, du = (RU1 - RU0) / NU, dv = (RV1 - RV0) / NV;
          const [iu, iv] = gx >= gy ? [j % NU, i % NV] : [i % NU, j % NV]; // a água corre em x (alas oeste) ou em y (ala sul)
          const u0 = RU0 + iu * du, v0 = RV1 - iv * dv;
          const cs: [number, number, number, number][] = gx >= gy
            ? [[xa, ya, u0, v0], [xb, ya, u0, v0 - dv], [xb, yb, u0 + du, v0 - dv], [xa, yb, u0 + du, v0]]
            : [[xa, ya, u0, v0], [xb, ya, u0 + du, v0], [xb, yb, u0 + du, v0 - dv], [xa, yb, u0, v0 - dv]];
          for (const k of [0, 1, 2, 0, 2, 3]) { const [x, y, uu, vv] = cs[k]; const v = B(x, y, altura(x, y)); tPos.push(v.x, v.y, v.z); tUv.push(uu, vv); }
        }
        { // cumeeira e espigões: peça cinza só onde o telhado dobra para cima (as duas águas se encontram), nunca na beirada
          const noTelhado = (x: number, y: number) => x > MIOLO.x0 && x < MIOLO.x1 && y > MIOLO.y0 && y < MIOLO.y1 && !noAdarve(x, y) && distRet(x, y, P.x0, P.x1, P.y0, P.y1) > W_ANEL + 0.05 && !naTorre(x, y);
          const D = 0.12, pecas: THREE.BufferGeometry[] = [];
          for (let x = MIOLO.x0 + 0.2; x < MIOLO.x1 - 0.2; x += 0.1) for (let y = MIOLO.y0 + 0.2; y < MIOLO.y1 - 0.2; y += 0.1) {
            if (!noTelhado(x, y) || !noTelhado(x + D, y + D) || !noTelhado(x - D, y - D) || !noTelhado(x + D, y - D) || !noTelhado(x - D, y + D)) continue;
            const h = altura(x, y);
            const dobraX = altura(x + D, y) + altura(x - D, y) - 2 * h, dobraY = altura(x, y + D) + altura(x, y - D) - 2 * h;
            if (Math.min(dobraX, dobraY) > -0.12) continue; // não é cumeeira nem espigão
            const bx = new THREE.BoxGeometry(0.24 * k, 0.08 * k, 0.24 * k); // sobrepostas: peça contínua const c0 = B(x, y, h + 0.03); bx.translate(c0.x, c0.y, c0.z);
            pedraPelaAltura(bx, () => 8); pecas.push(bx);
          }
          if (pecas.length) { const geo = mergeGeometries(pecas.map((q) => q.toNonIndexed()), false); if (geo) { geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88 }))); } }
        }
        { // beiral: o telhado continua descendo para fora da muralha (oeste e sul) até encostar no telhado original das janelinhas
          const du = (RU1 - RU0) / 4, dv = (RV1 - RV0) / 16, INC_B = 1.8; // caimento do telhado original por fora (o beiral fica logo abaixo dele: as janelinhas encaixam por cima)
          const faixa = (ax: number, ay: number, bx: number, by: number, ox: number, oy: number, AB: number) => { // de A a B, saindo na direção (ox, oy)
            const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / PASSO);
            for (let q = 0; q < n; q++) {
              const x0 = ax + ((bx - ax) * q) / n, y0 = ay + ((by - ay) * q) / n, x1 = ax + ((bx - ax) * (q + 1)) / n, y1 = ay + ((by - ay) * (q + 1)) / n;
              if ([[x0, y0], [x1, y1], [x0 + ox * AB, y0 + oy * AB], [x1 + ox * AB, y1 + oy * AB]].some(([px, py]) => TORRES.some((tw) => Math.hypot(px - tw.x, py - tw.y) < tw.casca + 0.4))) continue; // não entra nas torres
              const h0 = altura(x0 - ox * 0.01, y0 - oy * 0.01), h1 = altura(x1 - ox * 0.01, y1 - oy * 0.01);
              if (Math.abs(h0 - h1) > 0.05 || h0 < Z_FORA - 0.05) continue; // só onde o beiral é reto (nos espigões e cantos ficaria torto)
              const pts: [number, number, number, number, number][] = [[x0, y0, h0, RU0 + (q % 4) * du, RV1], [x1, y1, h1, RU0 + (q % 4) * du + du, RV1], [x1 + ox * AB, y1 + oy * AB, h1 - 0.12 - INC_B * AB, RU0 + (q % 4) * du + du, RV1 - dv], [x0 + ox * AB, y0 + oy * AB, h0 - 0.12 - INC_B * AB, RU0 + (q % 4) * du, RV1 - dv]];
              for (const kk of [0, 1, 2, 0, 2, 3]) { const [x, y, z, uu, vv] = pts[kk]; const v = B(x, y, z); tPos.push(v.x, v.y, v.z); tUv.push(uu, vv); }
            }
          };
          faixa(MIOLO.x0, MIOLO.y0, SUL_ORIG.x0, MIOLO.y0, 0, -1, 1.55); faixa(SUL_ORIG.x1, MIOLO.y0, MIOLO.x1, MIOLO.y0, 0, -1, 1.55); // sul, fora da água original
        }
        if (tPos.length) {
          const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(tPos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(tUv, 2)); geo.computeVertexNormals();
          g.add(new THREE.Mesh(geo, matPedra ?? new THREE.MeshStandardMaterial({ color: 0xa04a30 })));
        }
        { // ameias na beira do pátio, onde o adarve encosta (como o adarve original tinha dos dois lados)
          const ZT = CHAO + HPATIO, COMP = 0.42, ALT = 0.42, PASSO_A = 0.9;
          for (let x = P.x0 + 0.3; x < P.x1 - 0.2; x += PASSO_A) { if (x < X_SAIDA - 0.3) bloco(x, P.y1, ZT + ALT / 2, 0, COMP, ESPP + 0.06, ALT); bloco(x, P.y0, ZT + ALT / 2, 0, COMP, ESPP + 0.06, ALT); }
          for (let y = P.y0 + 0.3; y < P.y1 - 0.2; y += PASSO_A) { bloco(P.x0, y, ZT + ALT / 2, Math.PI / 2, COMP, ESPP + 0.06, ALT); if (!(y > 14.5 && y < 17.5)) bloco(P.x1, y, ZT + ALT / 2, Math.PI / 2, COMP, ESPP + 0.06, ALT); } // (sobre o arco do portão, sem ameias)
        }
        {
          // espelhos (a face de pé) do degrau: entre o nível alto e o baixo do adarve
          const esp = (x: number, y: number, a: number, comp: number) => bloco(x, y, (Z_DEGRAU + Z_ADARVE) / 2, a, comp, 0.06, Z_ADARVE - Z_DEGRAU);
          for (const [kk, zc] of alturaAdarve) {
            if (zc !== Z_ADARVE) continue;
            const [ii, jj] = kk.split(",").map(Number), xa = MIOLO.x0 + ii * PASSO, ya = MIOLO.y0 + jj * PASSO;
            for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const viz = alturaAdarve.get((ii + di) + "," + (jj + dj)), xv = xa + PASSO / 2 + di * PASSO, yv = ya + PASSO / 2 + dj * PASSO;
              const foraDoMiolo = xv < MIOLO.x0 || xv > MIOLO.x1 || yv < MIOLO.y0 || yv > MIOLO.y1;
              if (viz === Z_ADARVE || foraDoMiolo || (viz === undefined && naTorre(xv, yv))) continue; // degrau só onde o nível de cima acaba
              if (di) esp(di > 0 ? xa + PASSO : xa, ya + PASSO / 2, Math.PI / 2, PASSO); else esp(xa + PASSO / 2, dj > 0 ? ya + PASSO : ya, 0, PASSO);
            }
          }
          // entre a faixa do pátio (nível baixo) e o beiral do telhado: o mesmo degrau, em pedra
          const passoE = 0.3;
          for (const [x0, y0, x1, y1] of [[P.x0 - W_ANEL, P.y0 - W_ANEL, P.x1 + W_ANEL, P.y0 - W_ANEL], [P.x0 - W_ANEL, P.y1 + W_ANEL, P.x1 + W_ANEL, P.y1 + W_ANEL], [P.x0 - W_ANEL, P.y0 - W_ANEL, P.x0 - W_ANEL, P.y1 + W_ANEL], [P.x1 + W_ANEL, P.y0 - W_ANEL, P.x1 + W_ANEL, P.y1 + W_ANEL]] as [number, number, number, number][]) {
            const L = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(L / passoE), hor = y0 === y1;
            for (let q = 0; q < n; q++) {
              const xm = x0 + ((x1 - x0) * (q + 0.5)) / n, ym = y0 + ((y1 - y0) * (q + 0.5)) / n;
              const fx = xm + (hor ? 0 : (x0 < P.x0 ? -0.05 : 0.05)), fy = ym + (hor ? (y0 < P.y0 ? -0.05 : 0.05) : 0);
              if (noAdarve(fx, fy) || naTorre(fx, fy) || true) continue; // o telhado já encosta no nível baixo: aqui não há degrau
              esp(xm, ym, hor ? 0 : Math.PI / 2, L / n + 0.01);
            }
          }
          const V = (x: number, y: number) => { const v = B(x, y, Z_DEGRAU + 0.02); return new THREE.Vector2(v.x, -v.z); };
          const sh = new THREE.Shape([V(P.x0 - W_ANEL, P.y0 - W_ANEL), V(P.x1 + W_ANEL, P.y0 - W_ANEL), V(P.x1 + W_ANEL, P.y1 + W_ANEL), V(P.x0 - W_ANEL, P.y1 + W_ANEL)]);
          sh.holes.push(new THREE.Path([V(P.x0, P.y0), V(P.x0, P.y1), V(P.x1, P.y1), V(P.x1, P.y0)]));
          const ga = new THREE.ShapeGeometry(sh); pedraPelaAltura(ga, () => Z_DEGRAU);
          const anel = new THREE.Mesh(ga, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88, side: THREE.DoubleSide })); anel.rotation.x = -Math.PI / 2; anel.position.y = B(0, 0, Z_DEGRAU + 0.02).y; anel.userData.piso = true; g.add(anel);
        }
        if (aPos.length) {
          const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(aPos, 3)); pedraPelaAltura(geo, (q) => aZ[q]); geo.computeVertexNormals();
          const chaoAdarve = new THREE.Mesh(geo, matPedra ?? new THREE.MeshStandardMaterial({ color: 0x8c8c88 })); chaoAdarve.userData.piso = true; g.add(chaoAdarve);
        }
      }
      // ---- o recorte na GPU: o fragmento do castelo que cai dentro de um vão não é desenhado
      const N = 64, uA = Array.from({ length: N }, () => new THREE.Vector4()), uB = Array.from({ length: N }, () => new THREE.Vector4()), uC = Array.from({ length: N }, () => new THREE.Vector4());
      vaos.slice(0, N).forEach((v, q) => { if ("cil" in v) { uA[q].set(v.cx, v.cy, v.z0, v.z1); uB[q].set(v.r, 0, 0, 1); } else if ("arco" in v) { uA[q].set(v.cx, v.cy, v.mola, v.a); uB[q].set(v.hw, v.hd, v.base, 2); } else { uA[q].set(v.cx, v.cy, v.cz, v.a); uB[q].set(v.hx, v.hy, v.hz, 0); }
        const alcance = "cil" in v ? v.r : "arco" in v ? Math.hypot(v.hw, v.hd) : Math.hypot(v.hx, v.hy), ang = "cil" in v ? 0 : v.a;
        uC[q].set(Math.cos(ang), Math.sin(ang), alcance + 0.01, 0); });
      const uS = new THREE.Vector3(BSX / t.x, BSY / t.z, BSZ / t.y), uOff = new THREE.Vector3(BX0 - lb.min.x * uS.x, BY0 + lb.max.z * uS.y, BZ0 - lb.min.y * uS.z);
      const uniforms = { uVaoA: { value: uA }, uVaoB: { value: uB }, uVaoC: { value: uC }, uNVao: { value: Math.min(N, vaos.length) }, uS: { value: uS }, uOff: { value: uOff },
        uAnel: { value: new THREE.Vector4(MIOLO.x0, MIOLO.x1, MIOLO.y0, MIOLO.y1) }, uAnel2: { value: new THREE.Vector4(CHAO + 0.12, ZTETO, ZTELHADO, 0) }, uPortao: { value: new THREE.Vector4(PORTAO.x0, PORTAO.x1, PORTAO.y0, PORTAO.y1) }, uDentro: { value: 0 }, uSul: { value: new THREE.Vector4(SUL_ORIG.x0, SUL_ORIG.x1, SUL_ORIG.y0 - 3, SUL_ORIG.y1) }, uOeste: { value: new THREE.Vector4(OESTE_ORIG.x0, OESTE_ORIG.x1, OESTE_ORIG.y0, OESTE_ORIG.y1) }, uNorte: { value: new THREE.Vector4(NORTE_ORIG.x0, NORTE_ORIG.x1, NORTE_ORIG.y0, NORTE_ORIG.y1) }, uPatio: { value: new THREE.Vector4(PATIO.x0, PATIO.x1, PATIO.y0, PATIO.y1) },
        uTorres: { value: Array.from({ length: 6 }, (_, q) => new THREE.Vector4(cascas[q]?.x ?? 0, cascas[q]?.y ?? 0, cascas[q]?.r ?? 0, 0)) } };
      // Desempenho: o recorte (discard) e a dupla face deixam a placa de vídeo desenhar tudo, inclusive o escondido.
      // Por isso o livro usa os materiais originais (rápidos) e só troca por cópias com recorte com a pessoa dentro do castelo.
      const deDentro = new Map<THREE.Material, THREE.Material>();
      for (const m0 of mats) {
        const m = m0.clone(); m.side = THREE.DoubleSide; deDentro.set(m0, m);
        m.onBeforeCompile = (sh) => {
          Object.assign(sh.uniforms, uniforms);
          sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundoV;").replace("#include <project_vertex>", "#include <project_vertex>\nvMundoV = (modelMatrix * vec4(transformed, 1.0)).xyz;");
          sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vMundoV;\nuniform vec4 uVaoA[${N}];\nuniform vec4 uVaoB[${N}];\nuniform vec4 uVaoC[${N}];\nuniform int uNVao;\nuniform vec3 uS;\nuniform vec3 uOff;\nuniform vec4 uAnel;\nuniform vec4 uAnel2;\nuniform vec4 uPortao;\nuniform vec4 uPatio;\nuniform vec4 uSul;\nuniform vec4 uOeste;\nuniform vec4 uNorte;\nuniform vec4 uTorres[6];\nuniform float uDentro;`)
            .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
            if (uDentro > 0.5) { vec3 bq = vec3(uOff.x + vMundoV.x * uS.x, uOff.y - vMundoV.z * uS.y, uOff.z + vMundoV.y * uS.z);
              bool portao = bq.x > uPortao.x && bq.x < uPortao.y && bq.y > uPortao.z && bq.y < uPortao.w && bq.z < uAnel2.y;
              bool patio = bq.x > uPatio.x && bq.x < uPatio.y && bq.y > uPatio.z && bq.y < uPatio.w;
              if (!portao && bq.z > (patio ? uAnel2.x : uAnel2.x - 1.2) && bq.z < uAnel2.z && bq.x > uAnel.x && bq.x < uAnel.y && bq.y > uAnel.z && bq.y < uAnel.w) {
                bool casca = false; if (bq.z > 5.4 && bq.x > uSul.x && bq.x < uSul.y && bq.y > uSul.z && bq.y < uSul.w) casca = true; if (bq.z > 5.4 && bq.x > uOeste.x && bq.x < uOeste.y && bq.y > uOeste.z && bq.y < uOeste.w) casca = true; if (bq.z > 5.4 && bq.x > uNorte.x && bq.x < uNorte.y && bq.y > uNorte.z && bq.y < uNorte.w) casca = true; if (bq.z > uAnel2.y + 0.05) { for (int t = 0; t < 6; t++) { vec2 dt = bq.xy - uTorres[t].xy; if (dot(dt, dt) < uTorres[t].z * uTorres[t].z) casca = true; } }
                if (!casca) discard; }
              for (int i = 0; i < ${N}; i++) { if (i >= uNVao) break; vec4 A = uVaoA[i]; vec4 Cq = uVaoC[i];
                vec2 dd0 = bq.xy - A.xy; if (dot(dd0, dd0) > Cq.z * Cq.z) continue; vec4 Bq = uVaoB[i];
                if (Bq.w > 1.5) { vec2 d = dd0; float c = Cq.x, sn = Cq.y; float uu = c * d.x + sn * d.y, dd = -sn * d.x + c * d.y;
                  if (abs(uu) < Bq.x && abs(dd) < Bq.y && bq.z > Bq.z && (bq.z < A.z || (bq.z - A.z) * (bq.z - A.z) + uu * uu < Bq.x * Bq.x)) discard; }
                else if (Bq.w > 0.5) { if (bq.z > A.z && bq.z < A.w && length(bq.xy - A.xy) < Bq.x) discard; }
                else { vec2 d = dd0; float c = Cq.x, sn = Cq.y; if (abs(c * d.x + sn * d.y) < Bq.x && abs(-sn * d.x + c * d.y) < Bq.y && abs(bq.z - A.z) < Bq.z) discard; } } }`);
        };
        m.customProgramCacheKey = () => "vaos-castelo";
        m.needsUpdate = true;
        m0.side = ladoOriginal.get(m0) ?? THREE.FrontSide; m0.needsUpdate = true;
      }
      // o castelo vira uma malha à parte (mesma geometria, só os triângulos dele): o recorte, caro, só roda nela
      const malhas: THREE.Mesh[] = [];
      {
        const todas: THREE.Mesh[] = []; obj.traverse((o) => { const ms = o as THREE.Mesh; if (ms.isMesh && !(o as THREE.SkinnedMesh).isSkinnedMesh) todas.push(ms); });
        const v = new THREE.Vector3();
        for (const ms of todas) {
          const geo = ms.geometry as THREE.BufferGeometry, idx = geo.index, pos = geo.attributes.position;
          if (!idx || !pos || geo.groups.length > 1 || Array.isArray(ms.material)) continue;
          const doCastelo: number[] = [], resto: number[] = [];
          for (let q = 0; q < idx.count; q += 3) {
            let sx = 0, sy = 0;
            for (let r = 0; r < 3; r++) { const b = deB(v.fromBufferAttribute(pos, idx.getX(q + r)).applyMatrix4(ms.matrixWorld)); sx += b.x; sy += b.y; }
            sx /= 3; sy /= 3;
            (sx > -32 && sx < -8.5 && sy > 3.5 && sy < 28.5 ? doCastelo : resto).push(idx.getX(q), idx.getX(q + 1), idx.getX(q + 2));
          }
          if (!doCastelo.length) continue;
          const gc = new THREE.BufferGeometry(); for (const [nome, at] of Object.entries(geo.attributes)) gc.setAttribute(nome, at);
          gc.setIndex(doCastelo); gc.computeBoundingSphere(); gc.computeBoundingBox();
          geo.setIndex(resto); geo.computeBoundingSphere(); geo.computeBoundingBox();
          const mc = new THREE.Mesh(gc, ms.material); mc.name = ms.name + " (castelo)"; ms.add(mc); mc.updateMatrixWorld(true);
          malhas.push(mc);
        }
      }
      const original = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>(malhas.map((ms) => [ms, ms.material]));
      let usandoDentro = false;
      const trocarMateriais = (dentroAgora: boolean) => {
        if (dentroAgora === usandoDentro) return; usandoDentro = dentroAgora;
        for (const ms of malhas) { const o0 = original.get(ms)!; ms.material = !dentroAgora ? o0 : Array.isArray(o0) ? o0.map((x) => deDentro.get(x) ?? x) : (deDentro.get(o0) ?? o0); }
      };
      // raios (chão e paredes): o livro dividido em blocos, só para os raios; cada raio testa só os blocos por onde passa
      const raios = new THREE.Group(); const matRaio = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
      {
        const NB = 12, cx0 = lb.min.x, cz0 = lb.min.z, bx = t.x / NB, bz = t.z / NB;
        const baldes = new Map<number, number[]>(); const v = new THREE.Vector3();
        const doLivro: THREE.Mesh[] = []; obj.traverse((o) => { if ((o as THREE.Mesh).isMesh) doLivro.push(o as THREE.Mesh); });
        for (const ms of doLivro) {
          const geo = ms.geometry as THREE.BufferGeometry, pos = geo.attributes.position, idx = geo.index; if (!pos) continue;
          const n = idx ? idx.count : pos.count;
          for (let q = 0; q < n; q += 3) {
            const tri: number[] = []; let sx = 0, sz = 0;
            for (let r = 0; r < 3; r++) { v.fromBufferAttribute(pos, idx ? idx.getX(q + r) : q + r).applyMatrix4(ms.matrixWorld); tri.push(v.x, v.y, v.z); sx += v.x; sz += v.z; }
            const i = Math.min(NB - 1, Math.max(0, Math.floor((sx / 3 - cx0) / bx))), j = Math.min(NB - 1, Math.max(0, Math.floor((sz / 3 - cz0) / bz)));
            const chave = i * NB + j; let b = baldes.get(chave); if (!b) baldes.set(chave, (b = [])); b.push(...tri);
          }
        }
        for (const arr of baldes.values()) { const gq = new THREE.BufferGeometry(); gq.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); gq.computeBoundingSphere(); gq.computeBoundingBox(); raios.add(new THREE.Mesh(gq, matRaio)); }
        raios.updateMatrixWorld(true);
      }
      mundo.raios = raios;
      g.updateMatrixWorld(true);
      // prepara já os materiais de dentro (sem isso, a 1ª entrada no castelo dá um tranco enquanto a placa monta o shader)
      // e desenha tudo uma vez, já no carregamento (sem cortar o que está fora da vista), para a placa de vídeo receber
      // de uma vez geometrias e texturas: sem isso, cada parte dá um tranco na primeira vez que aparece
      // Carregar tudo no começo, de uma vez (com barra de carregamento), para nada mais "agarrar" depois:
      // envia à placa de vídeo todas as geometrias, texturas e shaders, desenhando de dentro de cada lugar do castelo.
      // (O que entrar no castelo — móveis, salas — deve estar na cena antes desta volta, para ir junto.)
      let aquecendo = true;
      const aquecer = async () => {
        const quadro = () => new Promise<void>((r) => setTimeout(r, 0)); // deixa a barra se atualizar (funciona mesmo com a janela em segundo plano)
        const cortados: THREE.Object3D[] = [];
        const cam = cena.camera, p0 = cam.position.clone(), q0 = cam.quaternion.clone(), t0 = cena.controls.target.clone(), n0 = cam.near;
        try {
          trocarMateriais(true); g.visible = true; uniforms.uDentro.value = 1;
          cena.renderer.compile(cena.scene, cam);
          cena.scene.traverse((o) => { if (o.frustumCulled && !(o as THREE.Sprite).isSprite) { o.frustumCulled = false; cortados.push(o); } });
          cena.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (m && !Array.isArray(m) && m.map) try { cena.renderer.initTexture(m.map); } catch { /* segue */ } });
          cena.renderer.render(cena.scene, cam);
          cam.near = mundo.pessoa * 0.05; cam.updateProjectionMatrix();
          const pontos: [number, number, number][] = [[-10.5, 15.95, 0.3], [-19, 16, 0.3], [-27.1, 15, 0.3], [-27.1, 15, 2.8], [-19, 7.8, 0.3], [-19, 7.8, 2.8], [-19, 24, 0.3], [-10.9, 11, 0.3], [-10.9, 21, 0.3]];
          for (const tw of TORRES) for (let z = 0.3; z < tw.topo - 1; z += H_ANDAR) pontos.push([tw.x, tw.y, z]);
          for (let k = 0; k < pontos.length; k++) {
            const [x, y, z] = pontos[k];
            for (const giro of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
              cam.position.copy(B(x, y, z)); cam.lookAt(B(x + Math.cos(giro), y + Math.sin(giro), z)); cam.updateMatrixWorld(true);
              cena.renderer.render(cena.scene, cam);
            }
            setCarga({ pct: 70 + Math.round((30 * (k + 1)) / pontos.length), texto: "Preparando os cômodos…" });
            await quadro();
          }
        } catch { /* sem aquecimento: no pior caso, um tranco na primeira vez */ }
        finally {
          for (const o of cortados) o.frustumCulled = true;
          cam.position.copy(p0); cam.quaternion.copy(q0); cena.controls.target.copy(t0); cam.near = n0; cam.updateProjectionMatrix();
          uniforms.uDentro.value = 0; trocarMateriais(false); g.visible = false;
          try { // e a ponte, de onde se começa a andar (já com os materiais de fora)
            for (const giro of [Math.PI, 0]) { cam.position.copy(B(-5, 15.95, 0.3)); cam.lookAt(B(-5 + Math.cos(giro), 15.95, 0.3)); cam.updateMatrixWorld(true); cena.renderer.render(cena.scene, cam); }
          } catch { /* segue */ }
          cam.position.copy(p0); cam.quaternion.copy(q0); cam.near = n0; cam.updateProjectionMatrix(); aquecendo = false;
          setCarga(null);
        }
      };
      setCarga({ pct: 70, texto: "Preparando os cômodos…" });
      void aquecer();
      const livre = (p: THREE.Vector3) => dentro(deB(p));
      // no modo andar, o castelo já é o "de dentro" o tempo todo: o que se vê de fora (pelo portão) é o que se vê ao entrar
      const dentroDoCastelo = () => true; // sempre o mesmo castelo, de perto e de longe: nada de troca de cena
      {
        let antes: THREE.Vector3 | null = null;
        // subida automática: entrou na escada andando, ela sobe (ou desce) sozinha, rápido, girando junto no caracol
        let auto: { gu: Guia; u: number; sg: number; t0: number; vel0: number } | null = null;
        const DUR = 1.2; // segundos para vencer a escada inteira
        cena.animar.push((tt: number) => {
          if (aquecendo || !mundo.ativo) { mundo.naEscada = false; antes = null; auto = null; return; }
          const cam = cena.camera.position, olhoB = mundo.pessoa / k;
          if (auto) {
            const agora = performance.now(), dt = Math.min(0.05, (agora - auto.t0) / 1000); auto.t0 = agora; void tt;
            auto.u += (auto.sg * dt) / DUR;
            const fim = auto.sg > 0 ? auto.u >= 1 : auto.u <= 0;
            const uu = THREE.MathUtils.clamp(auto.u, 0, 1), [px, py, pz] = auto.gu.pos(uu), [tx, ty] = auto.gu.tang(uu);
            const sx2 = tx * auto.sg, sy2 = ty * auto.sg, avanco = fim ? 0.45 : 0; // no fim, um passo para fora da escada
            const novo = B(px + sx2 * avanco, py + sy2 * avanco, pz + olhoB);
            const olhar = cena.controls.target.clone().sub(cam), dy = olhar.y, L = Math.hypot(olhar.x, olhar.z) || mundo.pessoa * 0.05;
            const dirW = B(px + sx2, py + sy2, pz).sub(B(px, py, pz)).setY(0).normalize().multiplyScalar(L);
            cam.copy(novo); cena.controls.target.set(cam.x + dirW.x, cam.y + dy, cam.z + dirW.z);
            mundo.naEscada = true;
            if (fim) {
              const ce = auto.gu.centro; // chegou: a cabeça vira para o centro do cômodo (ou da torre)
              if (ce) { const d2 = B(ce[0], ce[1], pz).sub(B(px + sx2 * avanco, py + sy2 * avanco, pz)).setY(0); if (d2.lengthSq() > 1e-8) { d2.normalize().multiplyScalar(L); cena.controls.target.set(cam.x + d2.x, cam.y, cam.z + d2.z); } }
              cena.andar.velocidade = auto.vel0; auto = null; mundo.naEscada = false;
            }
            antes = cam.clone(); return;
          }
          const b = deB(cam), pe = b.z - olhoB;
          let achou: { gu: Guia; u: number; lat: number } | null = null;
          for (const gu of guias) {
            const { s: u, lat } = gu.proj(b.x, b.y);
            if (u < -0.03 || u > 1.03 || Math.abs(lat) > gu.larg / 2 + 0.25) continue;
            const [, , zEsc] = gu.pos(THREE.MathUtils.clamp(u, 0, 1));
            if (Math.abs(pe - zEsc) < 0.7) { achou = { gu, u, lat }; break; }
          }
          mundo.naEscada = !!achou && achou.u > 0.005 && achou.u < 0.995;
          if (achou && mundo.naEscada) {
            const { gu, u, lat } = achou, [px, py, pz] = gu.pos(THREE.MathUtils.clamp(u, 0, 1)), [tx, ty] = gu.tang(u);
            // centro da escada (sem cair pelos lados) e altura dos degraus
            // mesmo ponto ao longo da escada; puxa para o centro (lado) e põe os pés nos degraus (altura)
            const nlat = lat * 0.6, alvo = B(px - ty * nlat, py + tx * nlat, pz + olhoB);
            const novo = new THREE.Vector3(alvo.x, cam.y + (alvo.y - cam.y) * 0.5, alvo.z);
            const d = novo.sub(cam); cam.add(d); cena.controls.target.add(d);
            // vira a cabeça no sentido do movimento ao longo da escada
            if (antes) {
              const mv = deB(cam).sub(deB(antes)), ao2 = mv.x * tx + mv.y * ty;
              if (Math.abs(ao2) > 1e-4 && cena.andar.velocidade > 0 && (u < 0.25 || u > 0.75)) { // entrou pela base ou pelo topo: sobe/desce sozinho
                auto = { gu, u, sg: Math.sign(ao2), t0: performance.now(), vel0: cena.andar.velocidade };
                cena.andar.velocidade = 0; antes = cam.clone(); return;
              }
              if (Math.abs(ao2) > 1e-4) {
                const sg = Math.sign(ao2), alvoDir = B(b.x + tx * sg, b.y + ty * sg, deB(cam).z).sub(cam).setY(0).normalize();
                const olhar = cena.controls.target.clone().sub(cam), dy = olhar.y; olhar.setY(0); const L = olhar.length();
                if (L > 1e-6) { olhar.normalize().lerp(alvoDir, 0.12).normalize().multiplyScalar(L); olhar.y = dy; cena.controls.target.copy(cam).add(olhar); }
              }
            }
          }
          antes = cam.clone();
        });
      }
      cena.animar.push(() => { if (aquecendo) return; const d = dentroDoCastelo(); uniforms.uDentro.value = d ? 1 : 0; g.visible = d; trocarMateriais(d); }); // o que se construiu por dentro só aparece de dentro
      // o recorte só vale para o modelo original: paredes, pisos e escadas construídos por dentro (em g) sempre contam
      g.traverse((o) => { o.userData.nosso = true; });
      const ignorar = (p: THREE.Vector3, o?: THREE.Object3D) => !o?.userData.nosso && dentroDoCastelo() && livre(p);
      mundo.livre = ignorar; cena.andar.ignorar = ignorar;
      // mini mapa: ir até um lugar (liga o modo andar; sem altura dada, acha o chão de cima para baixo)
      irRef.current = (x, y, z) => {
        if (!mundo.ativo) { andarRef.current?.ligar(true); setAndando(true); }
        let zc = z;
        if (zc === null) { const rc = new THREE.Raycaster(B(x, y, 40), new THREE.Vector3(0, -1, 0)); const h = rc.intersectObject(mundo.raios ?? obj, true)[0]; zc = h ? deB(h.point).z : 0; }
        const olhoB = mundo.pessoa / k, cam = cena.camera;
        const dir = cam.getWorldDirection(new THREE.Vector3()).setY(0).normalize();
        cam.position.copy(B(x, y, zc + olhoB)); cena.controls.target.copy(cam.position).add(dir.multiplyScalar(mundo.pessoa * 0.05));
        cena.controls.update();
      };
      setMini((m0) => ({ livro: m0?.livro ?? [], castelo: itensCastelo }));
      if (import.meta.env.DEV) Object.assign(window, { __deB: deB, __B: B, __livre: livre, __esc: esc.pos.length, __obj: obj, __THREE: THREE });
      cena.andar.colisores = [raios, g];
      const chao: THREE.Object3D[] = []; g.traverse((o) => { if (o.userData.piso) chao.push(o); }); mundo.chaoExtra = chao;
    }

    // ---------- interiores (mesma cena, sob o livro): um corredor por prédio, com os cômodos das matérias dos dois lados ----------
    function construirInteriores(lugar: Map<string, { e: Estrutura; andar: number }>, estruturasCastelo: Estrutura[] = []) {
      if (!mundo.livro) return;
      const memo = new Map<string, THREE.MeshStandardMaterial>();
      const matI = (nome: Parameters<typeof materialTextura>[0], rx: number, ry: number) => {
        const k = `${nome}|${Math.max(1, Math.round(rx))}|${Math.max(1, Math.round(ry))}`;
        if (!memo.has(k)) memo.set(k, materialTextura(nome, Math.max(1, Math.round(rx)), Math.max(1, Math.round(ry))));
        return memo.get(k)!;
      };
      const u = mundo.olhos; // altura dos olhos = a régua dos interiores
      const base = mundo.livro.min.y - 400;
      const porPredio = new Map<Estrutura, { mt: string; andar: number }[]>();
      for (const [mt, v] of lugar) porPredio.set(v.e, [...(porPredio.get(v.e) ?? []), { mt, andar: v.andar }]);
      // o castelo é um prédio só por dentro: um corredor com os cômodos de todas as torres, portaria e muralha
      const doCastelo = (e: Estrutura) => /^(Torre|Portaria|Muralha)/.test(e.nome ?? "");
      const castelo: { mt: string; andar: number; nome: string }[] = [];
      const alas: { nome: string; entrada: THREE.Vector3; comodos: { mt: string; rotulo: string }[] }[] = [];
      const centros: THREE.Vector3[] = [];
      for (const [e, l] of porPredio) {
        const c = e.caixa.getCenter(new THREE.Vector3());
        if (doCastelo(e)) { centros.push(c); l.forEach((x) => castelo.push({ ...x, nome: e.nome ?? "" })); if (e.nome === "Portaria") mundo.portaria = c.clone(); }
        else alas.push({ nome: e.nome ?? "Instalação", entrada: c, comodos: l.sort((a, b) => a.andar - b.andar).map((x) => ({ mt: x.mt, rotulo: x.mt })) });
      }
      if (centros.length) mundo.centroCastelo = centros.reduce((a, b) => a.add(b), new THREE.Vector3()).multiplyScalar(1 / centros.length);

      const W = u * 8, D = u * 8, H = u * 2.6, CW = u * 3.2; // cômodo, pé-direito e largura do corredor
      const portas: { entrada: THREE.Vector3; inicio: THREE.Vector3; saida: THREE.Vector3; olhar: THREE.Vector3 }[] = [];
      alas.forEach((ala, k0) => { const k = k0 + 1;
        const g = new THREE.Group(); g.position.set(k * u * 120, base, 0); cena.scene.add(g);
        const metade = Math.ceil(ala.comodos.length / 2), L = Math.max(2, metade) * W + u * 6;
        const piso = new THREE.Mesh(new THREE.PlaneGeometry(CW, L), matI("tabuas", 1, L / CW)); piso.rotation.x = -Math.PI / 2; piso.position.set(0, 0, -L / 2); g.add(piso);
        const teto = piso.clone(); teto.rotation.x = Math.PI / 2; teto.position.y = H; g.add(teto);
        // paredes do corredor, com vãos de porta para cada cômodo
        const parede = (x: number, z0: number, z1: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, z1 - z0), matI("parede2", (z1 - z0) / (u * 3), 1)); m.position.set(x, H / 2, -(z0 + z1) / 2); g.add(m); };
        [-1, 1].forEach((lado) => {
          let z = 0;
          for (let i = 0; i < metade; i++) { const zc = u * 3 + i * W + W / 2; parede(lado * CW / 2, z, zc - u * 0.8); z = zc + u * 0.8; }
          parede(lado * CW / 2, z, L);
        });
        const fundo = new THREE.Mesh(new THREE.BoxGeometry(CW, H, 0.2), matI("parede2", 1, 1)); fundo.position.set(0, H / 2, -L); g.add(fundo);
        // porta de saída, no começo do corredor (brilha)
        const saida = new THREE.Mesh(new THREE.BoxGeometry(CW * 0.7, H * 0.85, 0.1), new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc060, emissiveIntensity: 1.2 }));
        saida.position.set(0, H * 0.42, 0.05); g.add(saida);
        const ps = placa(`Saída · ${ala.nome}`, { tamanho: u * 0.9, largura: 640 }); ps.position.set(0, H * 0.95, 0.3); g.add(ps);
        
        // cômodos dos dois lados
        ala.comodos.forEach((c, i) => {
          const lado = i % 2 ? 1 : -1, zc = u * 3 + Math.floor(i / 2) * W + W / 2, cx = lado * (CW / 2 + W / 2);
          const pisoC = new THREE.Mesh(new THREE.PlaneGeometry(W, D), matI("tabuas", W / (u * 3), D / (u * 3))); pisoC.rotation.x = -Math.PI / 2; pisoC.position.set(cx, 0, -zc); g.add(pisoC);
          const tetoC = pisoC.clone(); tetoC.rotation.x = Math.PI / 2; tetoC.position.y = H * 1.2; g.add(tetoC);
          const pc = (w: number, d: number, x: number, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, H * 1.2, d), matI("muralha", Math.max(w, d) / (u * 3), 1)); m.position.set(x, H * 0.6, -z); g.add(m); };
          pc(0.2, D, cx + lado * W / 2, zc); pc(W, 0.2, cx, zc - D / 2); pc(W, 0.2, cx, zc + D / 2);
          
          const aceso = porMateria.has(c.mt);
          const pl = placa(c.rotulo + (aceso ? "" : " · ainda não estudada"), { tamanho: u * 0.8, largura: 700, cor: aceso ? "#f5d98f" : "#8a8a80" });
          pl.position.set(lado * (CW / 2 - 0.05), H * 0.85, -zc); g.add(pl); // placa sobre a porta, no corredor
          const pl2 = placa(c.mt, { tamanho: u * 1.4, largura: 700 }); pl2.position.set(cx + lado * (W / 2 - 0.3), H * 0.8, -zc); g.add(pl2); // nome na parede do fundo do cômodo
        });
        g.updateMatrixWorld(true);
        const inicio = new THREE.Vector3(0, mundo.pessoa, -u * 1.5).add(g.position);
        portas.push({ entrada: ala.entrada, inicio, saida: new THREE.Vector3(0, 0, 0).add(g.position), olhar: new THREE.Vector3(0, mundo.pessoa, -u * 4).add(g.position) });
      });

      // o castelo por dentro segue a planta de fora: anel de corredores pela muralha e uma sala redonda em cada torre, com andares
      if (castelo.length && mundo.centroCastelo && mundo.obj) {
        const porNome = new Map<string, THREE.Vector3>(); for (const e of porPredio.keys()) if (e.nome) porNome.set(e.nome, e.caixa.getCenter(new THREE.Vector3()));
        void estruturasCastelo;
        void porNome;
        construirCasteloReal(mundo.obj, castelo);
      }
      { // mini mapa do livro: o castelo e as construções de fora, com as matérias de cada uma
        const lb = mundo.livro;
        const livroItens: ItemMapa[] = [{ nome: "Castelo da Magistratura", sub: "clique para ver a planta", x0: -31.5, x1: -8.5, y0: 3.5, y1: 28.5, alvo: [-4.2, 15.95, null] }];
        for (const [e, l] of porPredio) {
          if (doCastelo(e)) continue;
          const a = paraBlender(lb, e.caixa.min), b2 = paraBlender(lb, e.caixa.max), c = paraBlender(lb, e.caixa.getCenter(new THREE.Vector3()));
          livroItens.push({ nome: e.nome ?? "Construção", sub: l.map((x) => x.mt.replace(/^Direito (d[aeo]s? )?/, "")).join(" · "), aceso: l.some((x) => porMateria.has(x.mt)), redondo: true,
            x0: Math.min(a.x, b2.x), x1: Math.max(a.x, b2.x), y0: Math.min(a.y, b2.y), y1: Math.max(a.y, b2.y), alvo: [c.x + 2.2, c.y, null] });
        }
        setMini((m0) => ({ livro: livroItens, castelo: m0?.castelo ?? [] }));
        // foto do livro vista de cima, para o fundo do mini mapa (norte para cima, como no mapa)
        try {
          const t = lb.getSize(new THREE.Vector3()), cx = (lb.min.x + lb.max.x) / 2, cz = (lb.min.z + lb.max.z) / 2;
          const W = 512, H = Math.round((W * t.z) / t.x);
          const cam = new THREE.OrthographicCamera(-t.x / 2, t.x / 2, t.z / 2, -t.z / 2, 0.1, t.y * 4 + 400);
          cam.position.set(cx, lb.max.y + 200, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, lb.min.y, cz); cam.updateMatrixWorld(true);
          const escondidos: THREE.Object3D[] = [];
          cena.scene.traverse((o) => { if (o.visible && ((o as THREE.Line).isLine || (o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints)) { o.visible = false; escondidos.push(o); } });
          const alvoRT = new THREE.WebGLRenderTarget(W, H); const fogo = cena.scene.fog; cena.scene.fog = null;
          cena.renderer.setRenderTarget(alvoRT); cena.renderer.render(cena.scene, cam); cena.renderer.setRenderTarget(null); cena.scene.fog = fogo;
          for (const o of escondidos) o.visible = true;
          const px = new Uint8Array(W * H * 4); cena.renderer.readRenderTargetPixels(alvoRT, 0, 0, W, H, px); alvoRT.dispose();
          const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d")!; const img = ctx.createImageData(W, H);
          for (let yy = 0; yy < H; yy++) img.data.set(px.subarray((H - 1 - yy) * W * 4, (H - yy) * W * 4), yy * W * 4); // a placa lê de baixo para cima
          ctx.putImageData(img, 0, 0); setMiniFoto(cv.toDataURL("image/jpeg", 0.85));
        } catch { /* sem foto: fica o fundo verde */ }
      }

      // portas: chegar à entrada de um prédio (andando) leva ao corredor dele; a porta de saída devolve para fora, de frente para o prédio
      const fade = document.createElement("div");
      Object.assign(fade.style, { position: "absolute", inset: "0", background: "#000", opacity: "0", transition: "opacity .25s", pointerEvents: "none" });
      ref.current?.appendChild(fade);
      const piscar = (f: () => void) => { fade.style.opacity = "1"; setTimeout(() => { f(); fade.style.opacity = "0"; }, 260); };
      let atual = -1, ocupado = false;
      const chaoInterior: THREE.Object3D[] = [];
      cena.scene.traverse((o) => { if (o.userData.piso) chaoInterior.push(o); });
      const rayI = new THREE.Raycaster();
      cena.animar.push(() => {
        if (!mundo.ativo || mundo.onde !== "dentro") return;
        const c = cena.camera.position;
        rayI.set(new THREE.Vector3(c.x, c.y - mundo.pessoa * 0.4, c.z), new THREE.Vector3(0, -1, 0)); // pisa no degrau logo abaixo dos pés
        const h = rayI.intersectObjects(chaoInterior, false)[0];
        if (!h) return;
        const dy = h.point.y + mundo.pessoa - c.y;
        c.y += dy * 0.35; cena.controls.target.y += dy * 0.35;
      });
      cena.animar.push(() => {
        if (!mundo.ativo || ocupado) return;
        const c = cena.camera.position;
        if (mundo.onde === "fora") {
          portas.forEach((p, k) => {
            if (ocupado || Math.hypot(c.x - p.entrada.x, c.z - p.entrada.z) > u * 3.5) return;
            ocupado = true; atual = k; tocar("virar");
            piscar(() => { mundo.onde = "dentro"; cena.camera.position.copy(p.inicio); cena.controls.target.copy(p.olhar); ocupado = false; });
          });
        } else if (atual >= 0) {
          const p = portas[atual];
          if (Math.hypot(c.x - p.saida.x, c.z - p.saida.z) < u * 0.9) {
            ocupado = true; tocar("virar");
            piscar(() => {
              mundo.onde = "fora";
              const centro = mundo.centroCastelo ?? p.entrada;
              const fora = p.entrada.clone().sub(atual === 0 ? centro : p.entrada.clone().add(new THREE.Vector3(0, 0, -1))).setY(0).normalize();
              const pos = p.entrada.clone().add(fora.clone().multiplyScalar(u * 6));
              cena.camera.position.set(pos.x, p.entrada.y + mundo.pessoa, pos.z);
              cena.controls.target.set(pos.x - fora.x * mundo.pessoa * 1.5, p.entrada.y + mundo.pessoa, pos.z - fora.z * mundo.pessoa * 1.5);
              ocupado = false;
            });
          }
        }
      });
    }
    // chegar perto de uma torre NÃO troca de cena: entra-se andando, pelos vãos do próprio castelo
    void variosAndares;
    if (estruturas) construirInteriores(lugar, estruturas.filter((e) => /^(Torre|Portaria|Muralha)/.test(e.nome ?? "")));
    setCarga((c) => (c && c.pct < 70 ? null : c)); // sem castelo para preparar: a barra some aqui
    // fios entre os cômodos (torres): decisões vigentes que ligam uma matéria a outra
    const lig = ligacoesEntreMaterias(porMateria, m.juris);

    const max = lig[0]?.[1] ?? 1;
    lig.forEach(([k, n]) => {
      const [a, b] = k.split("|"); const pa = topo.get(a), pb = topo.get(b);
      if (pa && pb) fio(cena, pa, pb, n / max > 0.5 ? 0xffd27a : 0x7cc4ff);
    });
    }
    if (!modelo) montarComodos(null);
    return () => cena.destruir();
  }, [m, porMateria, modelo]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="relative">
      <div ref={ref} className="h-[680px] w-full" />
      <div className="pointer-events-none absolute left-4 top-4 rounded-xl bg-black/40 px-3 py-2 text-[13px] backdrop-blur">
        <div className="flex items-center gap-2 font-display text-[17px] font-extrabold"><Castle size={18} className="text-[#e2b553]" /> Castelo da Magistratura</div>

      </div>
      {carga && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#0f1f1a]/95">
          <div className="flex items-center gap-2 font-display text-[18px] font-extrabold text-[#f5d98f]"><Castle size={20} /> Castelo da Magistratura</div>
          <div className="h-2.5 w-72 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-[#e2b553] transition-[width] duration-200" style={{ width: `${carga.pct}%` }} /></div>
          <div className="text-[12.5px] text-white/70">{carga.texto} {carga.pct}%</div>
        </div>
      )}
      {mini && !carga && (() => {
        const vistaCastelo = miniVista === "castelo";
        const lista = vistaCastelo ? mini.castelo : mini.livro;
        const [X0, X1, Y0, Y1] = vistaCastelo ? [-31.6, -8.4, 4.0, 28.0] : [-56.3, 46.7, -36.4, 35.9];
        const W = miniAberto ? 250 : 92, H = Math.round((W * (Y1 - Y0)) / (X1 - X0));
        const sx = (x: number) => ((x - X0) / (X1 - X0)) * W, sy = (y: number) => ((Y1 - y) / (Y1 - Y0)) * H; // norte para cima
        return (
          <div onMouseEnter={() => setMiniAberto(true)} onMouseLeave={() => setMiniAberto(false)} className="absolute bottom-3 right-3 z-10 rounded-xl bg-black/60 p-2 text-white backdrop-blur transition-[width] duration-150" style={{ width: W + 16 }}>
            {miniAberto && <div className="mb-1 flex items-center justify-between text-[10.5px] text-white/75">
              <span>{vistaCastelo ? "Planta do castelo" : "Mapa do livro"}</span>
              {vistaCastelo && (
                <span className="flex gap-1">
                  {([1, 2] as const).map((a) => <button key={a} onClick={() => setMiniAndar(a)} className={`rounded px-1.5 py-0.5 ${miniAndar === a ? "bg-[#e2b553] text-black" : "bg-white/10 hover:bg-white/20"}`}>{a === 1 ? "Térreo" : "2º andar"}</button>)}
                  <button onClick={() => setMiniVista("livro")} className="rounded bg-white/10 px-1.5 py-0.5 hover:bg-white/20">← livro</button>
                </span>
              )}
            </div>}
            <svg width={W} height={H} className="block">
              <rect x={0} y={0} width={W} height={H} rx={6} fill={vistaCastelo ? "#3a3f3a" : "#3d5a3a"} />
              {!vistaCastelo && miniFoto && <image href={miniFoto} x={0} y={0} width={W} height={H} preserveAspectRatio="none" />}
              {lista.map((it, q) => {
                const x = sx(it.x0), y = sy(it.y1), w = sx(it.x1) - sx(it.x0), h = sy(it.y0) - sy(it.y1);
                const no2 = vistaCastelo && miniAndar === 2, sub = no2 ? it.sub2 : it.sub, aceso = no2 ? it.aceso2 : it.aceso;
                if (no2 && !it.alvo2) return null; // pátio e portão não têm 2º andar
                const clicar = () => { if (!vistaCastelo && it.nome === "Castelo da Magistratura") { setMiniVista("castelo"); return; } irRef.current?.(...(no2 && it.alvo2 ? it.alvo2 : it.alvo)); };
                return (
                  <g key={q} onClick={clicar} className="cursor-pointer">
                    <title>{it.nome}{no2 ? " · 2º andar" : ""}{sub ? ` — ${sub}` : ""}</title>
                    {vistaCastelo
                      ? it.redondo ? <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} fill={aceso ? "#e2b553" : "#8a8a80"} fillOpacity={0.85} stroke="#1b1b1b" strokeWidth={0.6} />
                        : <rect x={x} y={y} width={w} height={h} fill={it.nome === "Pátio" ? "#5a7a46" : aceso ? "#e2b553" : "#b9b2a2"} fillOpacity={0.85} stroke="#1b1b1b" strokeWidth={0.6} className="hover:opacity-80" />
                      : <rect x={x} y={y} width={w} height={h} rx={3} fill="#ffffff" fillOpacity={0.06} stroke={aceso ? "#f5d98f" : "#ffffffaa"} strokeWidth={0.9} strokeDasharray={it.nome === "Castelo da Magistratura" ? undefined : "2 1.5"} className="hover:fill-opacity-20" />}
                    {miniAberto && <text x={x + w / 2} y={vistaCastelo ? y + h / 2 - (sub ? 2 : -2) : y - 2} textAnchor="middle" fontSize={vistaCastelo ? 5.6 : 6.2} fontWeight={700} fill={vistaCastelo ? "#111" : "#fff"} stroke={vistaCastelo ? undefined : "#000"} strokeWidth={vistaCastelo ? 0 : 0.25} style={{ pointerEvents: "none" }}>{it.nome.replace("Torre de Direito ", "Torre ")}</text>}
                    {miniAberto && sub && <text x={x + w / 2} y={vistaCastelo ? y + h / 2 + 5 : y + h + 6} textAnchor="middle" fontSize={4.6} fill={vistaCastelo ? "#222" : "#f5d98f"} style={{ pointerEvents: "none" }}>{sub.length > 30 ? sub.slice(0, 29) + "…" : sub}</text>}
                  </g>
                );
              })}
            </svg>
          </div>
        );
      })()}
      {andando && <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1 text-[11.5px] text-white/80">Caminhe com ↑ ↓ ← → ou W A S D · Shift corre · arraste para olhar (inclusive para cima)</div>}
      <div className="absolute right-4 top-4 flex flex-col items-end gap-2">
        <div className="flex gap-2">
          <button onClick={() => cenaRef.current?.voar(CENTRO.clone(), 150)} className="flex items-center gap-1 rounded-lg bg-black/50 px-3 py-1.5 text-[12.5px] hover:bg-black/70"><MapaIcone size={14} /> Visão geral</button>
          <button onClick={() => { const n = !andando; setAndando(n); andarRef.current?.ligar(n); }} className={`rounded-lg px-3 py-1.5 text-[12.5px] ${andando ? "bg-[#e2b553] font-semibold text-black" : "bg-black/50 hover:bg-black/70"}`} title="Descer ao chão e caminhar pelo livro com ↑ ↓ ← → ou W A S D">{andando ? "Parar de andar" : "Andar pelo mapa"}</button>
        </div>
      </div>
    </div>
  );
}

// ---------------- Sala: a matéria, com um móvel por aula ----------------
function Sala({ aulas, juris, materia, onVoltar, onFim, onJuris, onConceito }: {
  aulas: Aula[]; juris: JurisJogo[]; materia: string; onVoltar: () => void; onFim?: (e: number, xp: number) => void; onJuris: (j: JurisJogo) => void; onConceito: (c: { t: string; d: string }) => void}) {
  const locais = useMemo<Local[]>(() => aulas.map((a, i) => ({
    aula: a, tipo: (i * 7 + a.materia.length) % TIPOS_MOVEL.length,
    itens: a.c.sumario.map((s) => s.t).filter((t) => t.length <= 90).slice(0, 12), juris: jurisDaAula(a, juris),
  })).filter((l) => l.itens.length >= 2), [aulas, juris]);
  const ref = useRef<HTMLDivElement>(null);
  const cenaRef = useRef<Cena | null>(null);
  const pos = useRef<THREE.Vector3[]>([]);
  const [fase, setFase] = useState<Fase | null>(null);
  const [cenaPronta, setCenaPronta] = useState<Cena | null>(null);
  const ehCripta = (ESTILO_SALA[materia] ?? "") === "cripta";
  // Torre de Direito Penal: 1º andar = St Olave's Church (Intensivo I); 2º andar = Fortaleza de Najac (Intensivo II)
  const [andar, setAndar] = useState<1 | 2>(1);
  type Andar = { nome: string; modelo: string | null; arquivo: string | null; curso: string };
  const ANDARES: Record<1 | 2, Andar> = materia === SUBSOLO
    ? { 1: { nome: "Cripta de Santo Olavo", modelo: "/modelos/cripta.glb?v=4", arquivo: "constitucional-intensivo-i-1a5", curso: "Intensivo I · aulas 1 a 5" }, 2: { nome: "Cripta de Santo Olavo", modelo: "/modelos/cripta.glb?v=4", arquivo: "constitucional-intensivo-i-1a5", curso: "Intensivo I · aulas 1 a 5" } }
    : { 1: { nome: "Sala do 1º andar (provisória)", modelo: null, arquivo: "penal-intensivo-i", curso: "Intensivo I" }, 2: { nome: "Fortaleza de Najac", modelo: "/modelos/najac.glb?v=3", arquivo: "penal-intensivo-ii", curso: "Intensivo II" } };
  const andarAtual = ANDARES[andar];
  const [passo, setPasso] = useState(0);
  const [salvo, setSalvo] = useState<Salvo>({ imagens: {}, fase: 0, degrau: 0, volta: null });
  const [txt, setTxt] = useState("");
  const [achados, setAchados] = useState<Set<number>>(new Set());
  const [ritmo, setRitmo] = useState<Ritmo>(RITMO_INICIAL(4));
  const [fim, setFim] = useState(false);
  const [placar, setPlacar] = useState({ ok: 0, total: 0 });
  const ret = useRetorno();
  const chave = `palacio.${materia}`;
  useEffect(() => { lerPreferencia(chave).then((v) => v && setSalvo(JSON.parse(v))).catch(() => {}); }, [chave]);
  // onde você deixou cada bolinha (jurisprudência e conceitos) neste cômodo
  const posSalvas = useRef<Record<string, [number, number, number]>>({});
  const [posProntas, setPosProntas] = useState(false);
  useEffect(() => {
    setPosProntas(false);
    lerPreferencia(`palacio.bolas.${materia}`).then((v) => { posSalvas.current = v ? JSON.parse(v) : {}; }).catch(() => { posSalvas.current = {}; }).finally(() => setPosProntas(true));
  }, [materia]);

  // monta a sala 3D
  useEffect(() => {
    if (!posProntas) return;
    const el = ref.current!;
    let cena: Cena;
    try { cena = criarCena(el, (o) => {
      if (!o) return;
      if (o.userData.clique === "juris") { tocar("virar"); onJuris(o.userData.j); }
      if (o.userData.clique === "conceito") { tocar("virar"); onConceito({ t: o.userData.t, d: o.userData.d }); }
      if (o.userData.clique === "movel") cena.voar(o.position.clone().setY(2), 12);
    }, 0x1a120c); } catch { return; }
    cenaRef.current = cena;
    const n = locais.length;
    const lado = Math.max(28, Math.ceil(n / 4) * 10 + 12);
    // salão: piso de tábuas, paredes, tapete, lustres
    // cada cômodo tem o seu estilo: a cripta é só do Direito Penal; os demais alternam biblioteca, salão de pedra e sala nobre
    const estilo = ESTILO_SALA[materia] ?? (["biblioteca", "pedra", "nobre"] as const)[materia.length % 3];
    const antesDaCasca = cena.scene.children.length;
    const piso = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado), materialTextura(estilo === "pedra" ? "piso" : "tabuas", lado / 6, lado / 6));
    piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; cena.scene.add(piso);
    // cada matéria tem a sua cor de parede, para o cômodo não se confundir com os outros
    const CORES_SALA = [0x3e5a4e, 0x5a3e4e, 0x3e4a5a, 0x5a4e3e, 0x4e5a3e, 0x3e5a5a, 0x5a3e3e];
    const parede = CORES_SALA[materia.length % CORES_SALA.length];
    const h = 15, L = lado / 2;
    // paredes com rodapé de madeira (lambri) e friso dourado no alto
    ([[0, -L, 0], [0, L, 0], [-L, 0, 1], [L, 0, 1]] as const).forEach(([x, z, vert]) => {
      const [w, d] = vert ? [0.6, lado] : [lado, 0.6];
      caixa(cena.scene, w, h, d, parede, x, h / 2, z).material = materialTextura(estilo === "pedra" ? "pedra" : "parede2", lado / 5, h / 5);
      caixa(cena.scene, vert ? 0.75 : lado, 2.2, vert ? lado : 0.75, 0x5b3b22, x, 1.1, z);
      caixa(cena.scene, vert ? 0.8 : lado, 0.25, vert ? lado : 0.8, 0xb8892c, x, h - 0.6, z, { metalness: 0.6 });
    });
    // colunas nos cantos, porta de entrada e lustres
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => coluna(cena.scene, a * (L - 1.2), b * (L - 1.2), h - 0.3));
    porta(cena.scene, -L + 4.5, L - 0.45, Math.PI);
    // casca de pedra real: a cripta escaneada de St Olave's (artfletch, CC-BY 4.0) vira o salão; piso e paredes desenhados saem
    const casca = cena.scene.children.slice(antesDaCasca);
    if (estilo === "cripta" && !andarAtual.modelo) { // cômodo provisório, sem nada: à altura dos olhos
      cena.camera.position.set(0, 5, L * 0.75); cena.controls.target.set(0, 5, 0); cena.controls.maxPolarAngle = Math.PI * 0.85;
    }
    if (estilo === "cripta" && andarAtual.modelo) modeloReal(andarAtual.modelo, 1).then((cr) => {
      if (!cr) return;
      const t = new THREE.Box3().setFromObject(cr).getSize(new THREE.Vector3());
      const esc = (lado * 1.08) / Math.min(t.x, t.z);
      cr.scale.setScalar(esc);
      // só a face de dentro: vista de cima, o teto da cripta não tapa a sala
      cr.traverse((o) => { o.receiveShadow = true; const ms = o as THREE.Mesh; if (ms.isMesh) (Array.isArray(ms.material) ? ms.material : [ms.material]).forEach((x) => { x.side = THREE.DoubleSide; /* por dentro, à altura dos olhos: os dois lados, sem buracos */ }); });
      cena.scene.add(cr);
      cr.traverse((o) => { if ((o as THREE.Mesh).isMesh) cena.pousos.push(o); });
      casca.forEach((o) => { o.visible = andar === 2 && o === piso; }); // em Najac o escaneamento não tem chão: fica o piso de tábuas
      cr.updateMatrixWorld(true);
      // o piso acompanha o tamanho exato do escaneamento, e a câmera entra nele à altura dos olhos
      const bx = new THREE.Box3().setFromObject(cr), tm = bx.getSize(new THREE.Vector3()), ct = bx.getCenter(new THREE.Vector3());
      piso.scale.set(tm.x / lado, tm.z / lado, 1); piso.position.set(ct.x, bx.min.y + 0.05, ct.z);
      // à altura dos olhos, como quem está de pé na sala: olha para a frente, no mesmo nível
      // chão: em vários pontos da planta, a superfície mais baixa virada para cima; fica a mediana (ignora altar, escada e buracos)
      const chao = (() => {
        const r = new THREE.Raycaster(), alts: number[] = [];
        for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
          const x = bx.min.x + tm.x * (0.2 + a * 0.15), z = bx.min.z + tm.z * (0.2 + b * 0.15);
          r.set(new THREE.Vector3(x, bx.max.y + 5, z), new THREE.Vector3(0, -1, 0));
          const h = r.intersectObject(cr, true).filter((q) => q.face && q.face.normal.clone().transformDirection(q.object.matrixWorld).y > 0.3).pop();
          if (h) alts.push(h.point.y);
        }
        alts.sort((p, q) => p - q);
        return alts.length ? alts[Math.floor(alts.length / 2)] : bx.min.y;
      })();
      const fundo = Math.max(tm.x, tm.z), olhos = chao + Math.min(tm.y * 0.16, fundo * 0.06);
      // ponto de partida: o lugar do chão mais livre (longe de paredes, bancos e cadeiras), olhando para o lado mais aberto
      {
        const r = new THREE.Raycaster(); let melhor = { folga: -1, x: ct.x, z: ct.z, dir: new THREE.Vector3(0, 0, -1) };
        const dirs = Array.from({ length: 6 }, (_, k) => new THREE.Vector3(Math.cos((k / 6) * Math.PI * 2), 0, Math.sin((k / 6) * Math.PI * 2)));
        for (let a = 1; a < 5; a++) for (let b = 1; b < 5; b++) { // 16 pontos (o escaneamento é pesado para muitos raios)
          const x = bx.min.x + (tm.x * a) / 5, z = bx.min.z + (tm.z * b) / 5;
          r.set(new THREE.Vector3(x, olhos, z), new THREE.Vector3(0, -1, 0));
          const pe = r.intersectObject(cr, true)[0];
          if (!pe || Math.abs(pe.point.y - chao) > tm.y * 0.06) continue; // tem de haver chão livre embaixo (não banco nem altar)
          let folga = Infinity, maisAberta = dirs[0], maior = 0;
          for (const d of dirs) {
            r.set(new THREE.Vector3(x, olhos, z), d);
            const h = r.intersectObject(cr, true)[0], dist = h ? h.distance : fundo;
            folga = Math.min(folga, dist);
            if (dist > maior) { maior = dist; maisAberta = d; }
          }
          if (folga > melhor.folga) melhor = { folga, x, z, dir: maisAberta };
        }
        cena.camera.position.set(melhor.x, olhos, melhor.z);
        cena.controls.target.set(melhor.x + melhor.dir.x * fundo * 0.3, olhos, melhor.z + melhor.dir.z * fundo * 0.3);
      }
      cena.controls.minDistance = 0.5; cena.controls.maxDistance = fundo * 1.6;
      cena.andar.velocidade = fundo * 0.12; // anda pela sala com setas/WASD
      cena.controls.maxPolarAngle = Math.PI * 0.85; // pode olhar para cima e para baixo
      const ray = new THREE.Raycaster();
      marcadores.forEach((mk) => {
        ray.set(new THREE.Vector3(mk.x, 60, mk.z), new THREE.Vector3(0, -1, 0));
        const hit = ray.intersectObject(cr, true).find((h) => h.face && h.face.normal.y > -0.2);
        if (hit) { mk.g.position.y = hit.point.y; mk.num.position.y = hit.point.y + 3.2; }
      });
    });
    const nl = Math.max(1, Math.round(lado / 16));
    for (let i = 0; i < nl; i++) for (let k = 0; k < nl; k++) {
      const x = (i - (nl - 1) / 2) * (lado / nl), z = (k - (nl - 1) / 2) * (lado / nl);
      if (estilo !== "cripta") lustre(cena.scene, x, h - 2.4, z);
      const luz = new THREE.PointLight(0xffd8a0, 22, lado * 0.8, 1.6); luz.position.set(x, h - 2.6, z); cena.scene.add(luz);
    }
    // plantas nos cantos
    if (estilo !== "cripta") [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], i) => planta(cena.scene, a * (L - 3), b * (L - 3), 1.2 + (i % 2) * 0.3));
    const t = placa(nomeDoComodo(materia), { tamanho: 7, largura: 760 }); t.position.set(0, h + 1.5, -lado / 2 + 1); cena.scene.add(t);
    // arrumação confortável: os móveis de encostar vão às paredes (com folga entre eles);
    // os de centro formam grupos soltos pelo salão, com corredores livres para circular
    pos.current = [];
    const ENCOSTA = new Set(["estante", "armário", "relógio de pé", "espelho", "cômoda", "lareira", "piano", "escrivaninha", "harpa", "aquário", "cavalete"]);
    const naParede = locais.map((l, i) => ({ l, i })).filter(({ l }) => ENCOSTA.has(TIPOS_MOVEL[l.tipo]));
    const noCentro = locais.map((l, i) => ({ l, i })).filter(({ l }) => !ENCOSTA.has(TIPOS_MOVEL[l.tipo]));
    const lugarDe = new Map<number, [number, number, number, number]>(); // x, z, rotação, parede (-1 = centro)
    const porLado = Math.max(1, Math.ceil(naParede.length / 4));
    naParede.forEach(({ i }, k) => {
      const parede = k % 4, idx = Math.floor(k / 4);
      const s = -L + 6 + ((idx + 0.5) * (lado - 12)) / porLado;
      const d = L - 2.8;
      lugarDe.set(i, parede === 0 ? [s, -d, 0, 0] : parede === 1 ? [d, s, -Math.PI / 2, 1] : parede === 2 ? [-s, d, Math.PI, 2] : [-d, -s, Math.PI / 2, 3]);
    });
    // centro: grade com espaçamento largo (no mínimo 9 unidades), deixando livre a faixa junto às paredes
    const cols = Math.max(1, Math.ceil(Math.sqrt(noCentro.length)));
    const rows = Math.max(1, Math.ceil(noCentro.length / cols));
    const util = lado - 18, dx = cols > 1 ? Math.max(9, util / (cols - 1)) : 0, dz = rows > 1 ? Math.max(9, util / (rows - 1)) : 0;
    noCentro.forEach(({ i }, k) => {
      const c = k % cols, r = Math.floor(k / cols);
      const x = (c - (cols - 1) / 2) * Math.min(dx, util / Math.max(1, cols - 1) || 0) + (r % 2 ? 2 : -2);
      const z = (r - (rows - 1) / 2) * Math.min(dz, util / Math.max(1, rows - 1) || 0);
      lugarDe.set(i, [x, z, Math.atan2(-x, -z) + Math.PI, -1]); // de frente para quem entra pelo centro
    });
    // janelas e quadros espaçados pelas paredes, independentes dos móveis
    if (estilo !== "cripta") for (let pw = 0; pw < 4; pw++) for (let q = 0; q < Math.max(2, Math.round(lado / 14)); q++) { // nos escaneamentos (cripta, Najac) não entram janelas nem quadros desenhados
      const nq = Math.max(2, Math.round(lado / 14)), s = -L + ((q + 0.5) * lado) / nq;
      const [wx, wz, rot] = pw === 0 ? [s, -L + 0.5, 0] : pw === 1 ? [L - 0.5, s, -Math.PI / 2] : pw === 2 ? [-s, L - 0.5, Math.PI] : [-L + 0.5, -s, Math.PI / 2];
      if ((q + pw) % 2) modeloReal("/modelos/janela.glb", 6.5).then((jn) => { if (jn) { jn.position.set(wx, 7.5, wz); jn.rotation.y = rot; cena.scene.add(jn); } else janela(cena.scene, wx, 11, wz, rot); });
      else quadro(cena.scene, wx, 11.2, wz, rot, q + pw + materia.length);
    }
    const marcadores: { g: THREE.Object3D; num: THREE.Object3D; x: number; z: number }[] = [];
    const posBolas: Record<string, [number, number, number]> = posSalvas.current;
    const bandeja = { n: 0 }; // bolinhas ainda não colocadas: em fila, separadas, perto da entrada
    cena.aoSoltar = (o) => {
      posBolas[o.userData.chaveBola] = [o.position.x, o.position.y, o.position.z];
      salvarPreferencia(`palacio.bolas.${materia}`, JSON.stringify(posBolas)).catch(() => {});
      tocar("virar");
    };
    const souCripta = () => estilo === "cripta";
    locais.forEach((l, i) => {
      void souCripta; return; // cômodos vazios: os móveis (e o que vai em cada um) você escolhe depois
      const [x, z, rot] = lugarDe.get(i)!;
      // na cripta, cada lugar da rota é uma lanterna pousada na pedra (a própria cripta já tem os seus bancos e arcos)
      const g = estilo === "cripta" ? lanterna() : movel(l.tipo, [0x9b2c2c, 0x2c5f9b, 0x2f7a4f, 0x7a2f7a][i % 4]);
      // troca o móvel desenhado pelo modelo real equivalente, quando houver
      const real = MODELO_DO_MOVEL[TIPOS_MOVEL[l.tipo]];
      if (real && estilo !== "cripta") modeloReal(caminhoMovel(real), estilo === "nobre" ? 4.6 : 4.2).then((mr) => { if (mr) { g.clear(); g.add(mr); } });
      g.position.set(x, 0, z); g.rotation.y = rot; g.scale.setScalar(1.7);
      g.userData = { clique: "movel", i };
      cena.scene.add(g); cena.clicaveis.push(g);
      pos.current.push(new THREE.Vector3(x, 0, z));
      const num = placa(`${i + 1} · ${estilo === "cripta" ? "lanterna" : TIPOS_MOVEL[l.tipo]}`, { tamanho: estilo === "cripta" ? 1.8 : 3.2 }); num.position.set(x, estilo === "cripta" ? 4.5 : 9, z); cena.scene.add(num);
      marcadores.push({ g, num, x, z });
      // jurisprudência (azul STJ, dourada STF) e conceitos da apostila (lilás): bolinhas presas por fio ao lugar;
      // arraste qualquer uma para o objeto do cômodo que quiser associar; a posição fica salva
      const bolas = [
        ...l.juris.map((j) => ({ chave: `j${j.id}`, cor: j.tribunal === "STF" ? 0xe2b553 : 0x7cc4ff, emis: j.tribunal === "STF" ? 0x8a6a20 : 0x1d5a85, dado: { clique: "juris", j } })),
        ...l.aula.c.conceitos.slice(0, 3).map(([t, d], q) => ({ chave: `c${l.aula.id}-${q}`, cor: 0xb08cff, emis: 0x4a2a8a, dado: { clique: "conceito", t, d } })),
      ];
      bolas.forEach((b, q) => {
        const salvo = posBolas[b.chave];
        const n0 = bandeja.n++, porFila = Math.max(6, Math.floor((lado - 10) / 2.4));
        const p = salvo ? new THREE.Vector3(...salvo) : new THREE.Vector3(-L + 5 + (n0 % porFila) * 2.4, 1.2, L - 4 - Math.floor(n0 / porFila) * 2.4);
        void q;
        const o = esfera(cena.scene, 0.45, b.cor, p.x, p.y, p.z, { emissive: b.emis, emissiveIntensity: 1 });
        o.userData = { ...b.dado, arrasta: true, chaveBola: b.chave };
        cena.clicaveis.push(o);
        const base = new THREE.Vector3(x, 7, z);
        const linha = fio(cena, p, base, b.cor);
        o.userData.aoMover = () => linha.geometry.setFromPoints(pontosDoFio(o.position, base));
      });
    });
    // rota: tracejado no chão
    if (pos.current.length > 1) {
      const pts = pos.current.map((p) => p.clone().multiplyScalar(0.8).setY(0.08));
      const linha = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: 0xf5d98f, dashSize: 0.6, gapSize: 0.4 }));
      linha.computeLineDistances(); cena.scene.add(linha);
    }
    cena.scene.traverse((o) => { if ((o as THREE.Mesh).isMesh && !o.userData.arrasta) cena.pousos.push(o); });
    setCenaPronta(cena);
    // entra-se de pé, à altura dos olhos, já caminhando (setas/WASD): nada de vista de cima
    cena.camera.position.set(0, 5, L * 0.8);
    cena.controls.target.set(0, 5, L * 0.8 - 2);
    cena.controls.minDistance = 0.3; cena.controls.maxDistance = 4; cena.controls.maxPolarAngle = Math.PI * 0.9;
    cena.andar.velocidade = lado * 0.12;
    if (estilo === "cripta" && andarAtual.modelo) { cena.camera.position.set(0, lado * 0.55, lado * 0.95); cena.controls.target.set(0, 3, 0); cena.controls.maxDistance = lado * 2.5; } // dentro da cripta, à altura dos olhos
    return () => cena.destruir();
  }, [locais, materia, posProntas, andar]); // eslint-disable-line react-hooks/exhaustive-deps

  const ordem = fase === "inverso" ? [...locais.keys()].reverse() : [...locais.keys()];
  const atual = fase ? locais[ordem[passo]] : null;
  useEffect(() => { if (fase && pos.current[ordem[passo]]) cenaRef.current?.voar(pos.current[ordem[passo]].clone().setY(4), 24); }, [fase, passo]); // eslint-disable-line react-hooks/exhaustive-deps

  function tentar(e: React.FormEvent) {
    e.preventDefault();
    if (!atual || !txt.trim()) return;
    const k = atual.itens.findIndex((it, i) => !achados.has(i) && casa(txt, it));
    const ok = k >= 0;
    const r = responder(ritmo, ok);
    setRitmo(r.ritmo); ret.marcar(ok, r.ganho, r.ritmo.combo, r.subiu);
    if (ok) setAchados(new Set([...achados, k]));
    setTxt("");
  }
  async function avancar() {
    if (fase !== "colocar" && atual) setPlacar((p) => ({ ok: p.ok + achados.size, total: p.total + atual.itens.length }));
    setAchados(new Set()); setTxt("");
    if (passo + 1 < locais.length) { setPasso(passo + 1); return; }
    const faseN = FASES.findIndex((f) => f.id === fase);
    const total = placar.total + (atual?.itens.length ?? 0), ok = placar.ok + achados.size;
    const taxa = fase === "colocar" ? 1 : ok / Math.max(1, total);
    const degrau = taxa >= 0.8 ? Math.min(salvo.degrau + 1, DEGRAUS.length - 1) : 0;
    const novo = { ...salvo, fase: Math.max(salvo.fase, faseN + (taxa >= 0.6 ? 1 : 0)), degrau, volta: dataLocal(DEGRAUS[degrau]) };
    setSalvo(novo); await salvarPreferencia(chave, JSON.stringify(novo));
    setFim(true);
  }

  const imagem = atual ? salvo.imagens[`${atual.aula.id}`] ?? "" : "";
  const iniciais = (s: string) => s.split(" ").map((p) => (p.length > 3 ? p[0] + "…" : p)).join(" ");

  return (
    <div className="relative">
      <div ref={ref} className="h-[620px] w-full" />
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/55 px-3 py-1 text-[11.5px] text-white/75">Caminhe com ↑ ↓ ← → ou W A S D · Shift corre · arraste para olhar ao redor</div>
      <button onClick={onVoltar} className="absolute left-4 top-4 flex items-center gap-1 rounded-lg bg-black/50 px-3 py-1.5 text-[12.5px] hover:bg-black/70"><ArrowLeft size={14} /> Mapa dos palácios</button>
      {ehCripta && cenaPronta && andarAtual.arquivo && <SalaAtribuir key={andarAtual.arquivo} cena={cenaPronta} arquivo={andarAtual.arquivo} nome={andarAtual.nome} materia={materia === SUBSOLO ? "Direito Constitucional" : materia} subtitulo={materia === SUBSOLO ? `Subsolo do Castelo · Direito Constitucional · ${andarAtual.curso}` : `${andar}º andar da Torre de Direito Penal · ${andarAtual.curso}`} juris={juris} />}
      {ehCripta && materia !== SUBSOLO && (
        <div className="absolute left-4 top-14 z-20 flex flex-col gap-1 rounded-lg bg-black/60 p-1 text-[12px]">
          {([2, 1] as const).map((n) => ( /* 2º andar em cima, 1º embaixo */
            <button key={n} onClick={() => { setCenaPronta(null); setAndar(n); }} className={`rounded-md px-3 py-1.5 ${andar === n ? "bg-[#e2b553] font-semibold text-black" : "hover:bg-white/10"}`}>
              {n}º andar · {ANDARES[n].nome}
            </button>
          ))}
        </div>
      )}
      {MOSTRAR_FASES && !fase && !ehCripta && ( /* painel de fases sai enquanto os cômodos estão vazios */
        <div className="jogo-entra absolute right-3 top-3 w-[min(250px,70%)] rounded-lg bg-black/55 p-2.5 text-[12px] backdrop-blur">
          <div className="font-display text-[18px] font-extrabold">{nomeDoComodo(materia)}</div>
          <div className="text-[12.5px] text-white/60">{locais.length} móveis · {locais.reduce((s, l) => s + l.itens.length, 0)} itens das apostilas · {locais.reduce((s, l) => s + l.juris.length, 0)} decisões ligadas</div>
          {salvo.volta && <div className="mt-1 text-[12px] text-[#f5d98f]">{salvo.volta <= dataLocal() ? "Revisão do palácio vence hoje" : `Próxima revisão: ${salvo.volta.split("-").reverse().join("/")}`}</div>}
          <div className="mt-3 flex flex-col gap-2">
            {FASES.map((f, i) => (
              <button key={f.id} onClick={() => { setFase(f.id); setPasso(0); setFim(false); setPlacar({ ok: 0, total: 0 }); setRitmo(RITMO_INICIAL(4)); }}
                className={`rounded-lg border px-3 py-2 text-left text-[13px] ${i <= salvo.fase ? "border-[#e2b553]/50" : "border-white/15"} hover:bg-white/10`}>
                <b>{f.nome}</b><div className="text-[11.5px] text-white/55">{f.desc}</div>
              </button>
            ))}
          </div>
        </div>
      )}
      {fase && !fim && atual && (
        <div key={ret.chave} className={`jogo-entra absolute bottom-4 right-4 w-[min(440px,92%)] rounded-xl bg-black/70 p-4 backdrop-blur ${ret.classe}`}>
          {ret.ganho && <div key={ret.ganho.k} className="jogo-ganho absolute -top-6 right-6 font-display text-[22px] font-extrabold text-[#f5d98f]">+{ret.ganho.n}</div>}
          <div className="flex items-center justify-between text-[12px] text-white/60">
            <span className="flex items-center gap-1"><Footprints size={13} /> Lugar {passo + 1} de {locais.length} · {FASES.find((f) => f.id === fase)!.nome}</span>
            <span className="font-mono text-[#f5d98f]">{ritmo.xp} XP · combo {ritmo.combo}</span>
          </div>
          <div className="mt-1 font-display text-[17px] font-extrabold capitalize">{TIPOS_MOVEL[atual.tipo]} <span className="text-[13px] font-normal normal-case text-white/60">· Aula {atual.aula.aula}{fase === "colocar" || fase === "dicas" ? ` · ${atual.aula.titulo.replace(/^Aula \d+ [·—–-] /, "")}` : ""}</span></div>
          {fase === "colocar" ? (
            <>
              <ol className="mt-2 max-h-40 list-decimal overflow-y-auto pl-5 text-[13px] leading-snug text-white/85">{atual.itens.map((it) => <li key={it}>{it}</li>)}</ol>
              <label className="mt-2 block text-[12px] text-white/60" htmlFor="imagem-mental">Sua imagem mental (quanto mais absurda, melhor):</label>
              <textarea id="imagem-mental" value={imagem} rows={2} onChange={(e) => setSalvo({ ...salvo, imagens: { ...salvo.imagens, [`${atual.aula.id}`]: e.target.value } })}
                className="mt-1 w-full rounded-lg bg-white/10 p-2 text-[13px] outline-none focus:ring-1 focus:ring-[#e2b553]" placeholder={`Ex.: no ${TIPOS_MOVEL[atual.tipo]}, ${atual.itens[0]?.toLowerCase()} pegando fogo…`} />
            </>
          ) : (
            <>
              {imagem && fase === "dicas" && <div className="mt-1 text-[12px] italic text-white/55"><Eye size={12} className="inline" /> {imagem}</div>}
              <ul className="mt-2 grid grid-cols-1 gap-1 text-[13px]">
                {atual.itens.map((it, i) => (
                  <li key={it} className={`rounded px-2 py-1 ${achados.has(i) ? "bg-[#5fd39a]/20 text-[#bff0d6]" : "bg-white/5 text-white/40"}`}>
                    {achados.has(i) ? `✓ ${it}` : fase === "dicas" ? iniciais(it) : "• • •"}
                  </li>
                ))}
              </ul>
              <form onSubmit={tentar} className="mt-2 flex gap-2">
                <input autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} aria-label="Item lembrado" placeholder="Escreva um item e Enter"
                  className="flex-1 rounded-lg bg-white/10 px-3 py-1.5 text-[14px] outline-none focus:ring-1 focus:ring-[#e2b553]" />
              </form>
              <div className="mt-1 text-[11.5px] text-white/45">{achados.size} de {atual.itens.length} lembrados</div>
            </>
          )}
          <div className="mt-3 flex justify-end gap-2">
            <button onClick={avancar} className="rounded-lg bg-[#e2b553] px-4 py-1.5 text-[13.5px] font-semibold text-black">{passo + 1 < locais.length ? "Próximo lugar →" : "Fim da rota"}</button>
          </div>
        </div>
      )}
      {fim && (
        <div className="absolute inset-0 z-20 bg-black/60 p-6 backdrop-blur-sm">
          <Palco jogo={`palacio-${materia}`} titulo={`Palácio · ${materia}`} cenario="tribunal" ritmo={fase === "colocar" ? { ...ritmo, acertos: 1, erros: 0, xp: ritmo.xp + 40 } : { ...ritmo, acertos: placar.ok, erros: Math.max(0, placar.total - placar.ok) }}
            fim onFim={onFim} onDeNovo={() => { setFim(false); setFase(null); }}>{null}</Palco>
          <button onClick={() => { setFim(false); setFase(null); }} className="mx-auto mt-3 flex items-center gap-1 text-[13px] text-white/70 underline"><RotateCcw size={13} /> Voltar à sala</button>
        </div>
      )}
      {!locais.length && materia !== SUBSOLO && <div className="absolute inset-0 grid place-items-center text-white/60"><Building2 className="mr-2 inline" /> Nenhuma aula desta matéria com sumário na apostila.</div>}
    </div>
  );
}
