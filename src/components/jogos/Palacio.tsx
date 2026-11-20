import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, Building2, Castle, Eye, Footprints, Map as MapaIcone, RotateCcw } from "lucide-react";
import { confere, type JurisJogo } from "../../conteudo";
import { RITMO_INICIAL, responder, tocar, type Ritmo } from "../../jogos/motor";
import { afinarTexturas, pontosDoFio, MODELO_DO_MOVEL, TIPOS_MOVEL, caminhoMovel, materialTextura, modeloReal, caixa, cilindro, coluna, criarCena, esfera, fio, janela, lustre, movel, placa, planta, porta, quadro, type Cena } from "../../jogos/cena3d";
import { lerArquivo, lerPreferencia, salvarPreferencia } from "../../db";
import { prioridadeComplementar } from "../../agenda";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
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
  const cenaRef = useRef<Cena | null>(null);

  // o castelo é o Hohenzollern (escaneamento do castelo real); os outros castelos saíram do projeto
  // o castelo é o "Medieval Fantasy Book" (Pixel, CC-BY 4.0): leve, nítido de qualquer distância
  const modelo = "/modelos/livro.glb";
  // modo "andar pelo mapa": a câmera desce ao chão do livro, à altura de uma pessoa, e caminha com setas/WASD
  const [andando, setAndando] = useState(false);
  const andarRef = useRef<{ ligar: (sim: boolean) => void } | null>(null);
  useEffect(() => {
    const el = ref.current!;
    let cena: Cena;
    try { cena = criarCena(el, (o) => {
      // clicar numa torre: a câmera voa até ela e, ao chegar perto, entra no cômodo
      if (o?.userData.clique === "ala") { const p = topo.get(o.userData.materia); if (p) cena.voar(p.clone().setY(p.y - 8), 6); }
    }, 0x1b2b3a); } catch { return; } // sem 3D: criarCena já deixou o aviso na tela
    cenaRef.current = cena;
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
    const mundo = { ativo: false, olhos: 1.6, livro: null as THREE.Box3 | null, onde: "fora" as "fora" | "dentro", portaria: null as THREE.Vector3 | null, centroCastelo: null as THREE.Vector3 | null };
    const morro = cilindro(cena.scene, 100, 118, CENTRO.y, PEDRA_ESC, CENTRO.x, CENTRO.y / 2, CENTRO.z, 40);
    morro.visible = false; // o Hohenzollern traz a própria montanha
    const topo = new Map<string, THREE.Vector3>();

    if (modelo) {
      // castelo próprio (arquivo .glb): cada cômodo é uma das torres e construções do próprio modelo
      (arquivoCastelo.startsWith("/") ? fetch(arquivoCastelo).then((r) => r.arrayBuffer()) : lerArquivo({ arquivo: modelo })).then((buf) => new GLTFLoader().parse(buf, "", (gltf) => {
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
        const OLHOS = (caixaLivro.max.y - caixaLivro.min.y) * 0.035;
        mundo.olhos = OLHOS; mundo.livro = caixaLivro;
        const visao = { min: cena.controls.minDistance, max: cena.controls.maxDistance, polar: cena.controls.maxPolarAngle };
        cena.animar.push(() => {
          if (!mundo.ativo || mundo.onde !== "fora") return;
          const c = cena.camera.position;
          ray.set(new THREE.Vector3(c.x, caixaLivro.max.y + 20, c.z), new THREE.Vector3(0, -1, 0));
          const h = ray.intersectObject(obj, true)[0];
          if (!h) return;
          const dy = h.point.y + OLHOS - c.y;
          c.y += dy * 0.3; cena.controls.target.y += dy * 0.3;
        });
        andarRef.current = {
          ligar: (sim) => {
            mundo.ativo = sim; mundo.onde = "fora";
            if (sim) {
              // começa de frente para o castelo: diante da portaria, olhando para o centro do castelo
              const castelo = mundo.centroCastelo ?? cena.controls.target.clone();
              const porta = mundo.portaria ?? castelo.clone().add(new THREE.Vector3(0, 0, 20));
              const fora = porta.clone().sub(castelo).setY(0).normalize();
              const p0 = porta.clone().add(fora.multiplyScalar(OLHOS * 9));
              ray.set(new THREE.Vector3(p0.x, caixaLivro.max.y + 20, p0.z), new THREE.Vector3(0, -1, 0));
              const h = ray.intersectObject(obj, true)[0];
              const chao = h ? h.point : new THREE.Vector3(p0.x, caixaLivro.min.y, p0.z);
              cena.camera.position.set(chao.x, chao.y + OLHOS, chao.z);
              const olhar = castelo.clone().sub(chao).setY(0).normalize().multiplyScalar(2);
              cena.controls.target.set(chao.x + olhar.x, chao.y + OLHOS * 1.15, chao.z + olhar.z);
              cena.controls.minDistance = 0.3; cena.controls.maxDistance = 4; cena.controls.maxPolarAngle = Math.PI * 0.9;
              cena.andar.velocidade = OLHOS * 4;
            } else {
              cena.controls.minDistance = visao.min; cena.controls.maxDistance = visao.max; cena.controls.maxPolarAngle = visao.polar;
              cena.andar.velocidade = 0;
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
        const inicio = new THREE.Vector3(0, u, -u * 1.5).add(g.position);
        portas.push({ entrada: ala.entrada, inicio, saida: new THREE.Vector3(0, 0, 0).add(g.position), olhar: new THREE.Vector3(0, u, -u * 4).add(g.position) });
      });

      // o castelo por dentro segue a planta de fora: anel de corredores pela muralha e uma sala redonda em cada torre, com andares
      if (castelo.length && mundo.centroCastelo) {
        const doCasteloE = [...porPredio.keys()].filter(doCastelo);
        const todas = estruturasCastelo.length ? estruturasCastelo : doCasteloE;
        const cc = mundo.centroCastelo;
        const ang = (e: Estrutura) => { const c = e.caixa.getCenter(new THREE.Vector3()); return Math.atan2(c.z - cc.z, c.x - cc.x); };
        const anel = [...todas].sort((a, b) => ang(a) - ang(b));
        const pts0 = anel.map((e) => e.caixa.getCenter(new THREE.Vector3()).sub(cc).setY(0));
        const dmed = pts0.reduce((acc, p, i) => acc + p.distanceTo(pts0[(i + 1) % pts0.length]), 0) / pts0.length;
        const S = (u * 16) / Math.max(dmed, 0.001); // escala: entre duas torres vizinhas, ~16 passos
        const g = new THREE.Group(); g.position.set(-u * 200, base, 0); cena.scene.add(g);
        const pts = pts0.map((p) => p.clone().multiplyScalar(S));
        const HT = H * 1.25, R = u * 4.2;
        const salaDe = new Map<Estrutura, { mt: string; andar: number }[]>();
        for (const x of castelo) { const e = anel.find((q) => q.nome === x.nome); if (e) salaDe.set(e, [...(salaDe.get(e) ?? []), { mt: x.mt, andar: x.andar }]); }
        // pátio central a céu aberto: o vão no meio do castelo
        const forma = new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x * 0.78, -p.z * 0.78)));
        const patio = new THREE.Mesh(new THREE.ShapeGeometry(forma), new THREE.MeshStandardMaterial({ color: 0x5a7a46, roughness: 1 }));
        patio.rotation.x = -Math.PI / 2; patio.position.y = -0.02; patio.userData.piso = true; g.add(patio);
        const solPatio = new THREE.DirectionalLight(0xfff2d8, 0.9); solPatio.position.set(0, H * 6, 0); solPatio.target.position.set(0, 0, 0); g.add(solPatio, solPatio.target);
        // corredores do anel (de uma torre à seguinte)
        pts.forEach((a, i) => {
          const b = pts[(i + 1) % pts.length], dir = b.clone().sub(a), L = dir.length() - R * 1.6; if (L <= 0) return;
          const meio = a.clone().add(b).multiplyScalar(0.5), giro = Math.atan2(dir.x, dir.z);
          const seg = new THREE.Group(); seg.position.copy(meio); seg.rotation.y = giro; g.add(seg);
          const piso = new THREE.Mesh(new THREE.PlaneGeometry(CW, L), matI("tabuas", 1, L / CW)); piso.rotation.x = -Math.PI / 2; piso.userData.piso = true; seg.add(piso);
          const teto = piso.clone(); teto.rotation.x = Math.PI / 2; teto.position.y = H; seg.add(teto);
          // parede de fora inteira; a de dentro (voltada ao pátio) com janelas
          const ladoPatio = (() => { const n = new THREE.Vector3(Math.cos(giro), 0, -Math.sin(giro)); return n.dot(meio.clone().negate()) > 0 ? 1 : -1; })();
          [-1, 1].forEach((l) => {
            if (l !== ladoPatio) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, H, L), matI("muralha", L / (u * 3), 1)); m.position.set(l * CW / 2, H / 2, 0); seg.add(m); return; }
            const nJ = Math.max(1, Math.floor(L / (u * 4))), passo = L / nJ;
            for (let q = 0; q < nJ; q++) {
              const z0 = -L / 2 + q * passo;
              const peit = new THREE.Mesh(new THREE.BoxGeometry(0.2, H * 0.35, passo), matI("muralha", passo / (u * 3), 0.35)); peit.position.set(l * CW / 2, H * 0.175, z0 + passo / 2); seg.add(peit);
              const verga = new THREE.Mesh(new THREE.BoxGeometry(0.2, H * 0.25, passo), matI("muralha", passo / (u * 3), 0.25)); verga.position.set(l * CW / 2, H * 0.875, z0 + passo / 2); seg.add(verga);
              const pilar = new THREE.Mesh(new THREE.BoxGeometry(0.2, H * 0.4, passo * 0.35), matI("muralha", 0.4, 0.4)); pilar.position.set(l * CW / 2, H * 0.55, z0 + passo * 0.175); seg.add(pilar);
            }
          });
          /* sem luz pontual: muitas derrubam a fluidez */
        });
        // salas redondas nas torres (e salas na portaria e na muralha), com os andares empilhados
        anel.forEach((e, i) => {
          const c = pts[i], salas = (salaDe.get(e) ?? []).sort((a, b) => a.andar - b.andar), nAnd = Math.max(1, ...salas.map((x) => x.andar));
          for (let andar = 1; andar <= nAnd; andar++) {
            const y = (andar - 1) * HT * 1.4;
            const sala = new THREE.Group(); sala.position.set(c.x, y, c.z); g.add(sala);
            const piso = new THREE.Mesh(new THREE.CircleGeometry(R, 28), matI("tabuas", 3, 3)); piso.rotation.x = -Math.PI / 2; piso.userData.piso = true; sala.add(piso);
            const teto = piso.clone(); teto.rotation.x = Math.PI / 2; teto.position.y = HT; sala.add(teto);
            // parede redonda com vão de porta voltado para o centro (o corredor) no térreo
            const vao = andar === 1 ? 0.55 : 0, rumo = Math.atan2(-c.x, -c.z);
            const pr = new THREE.Mesh(new THREE.CylinderGeometry(R, R, HT, 32, 1, true, rumo + vao / 2 + Math.PI / 2, Math.PI * 2 - vao), matI("muralha", 6, 1));
            (pr.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide; pr.position.y = HT / 2; sala.add(pr);
            /* sem luz pontual: muitas derrubam a fluidez */
            const s0 = salas.find((x) => x.andar === andar);
            const texto = s0 ? `${s0.mt}${porMateria.has(s0.mt) ? "" : " · ainda não estudada"}` : "(cômodo livre)";
            const pl = placa(`${e.nome ?? ""}${nAnd > 1 ? ` · ${andar}º andar` : ""}`, { tamanho: u * 0.8, largura: 700 }); pl.position.set(0, HT * 0.92, 0); sala.add(pl);
            const pl2 = placa(texto, { tamanho: u * 1.2, largura: 700, cor: s0 && porMateria.has(s0.mt) ? "#f5d98f" : "#8a8a80" }); pl2.position.set(0, HT * 0.62, 0); sala.add(pl2);
            // escada em caracol de verdade, encostada na parede (do lado oposto à porta), até o andar de cima
            if (andar < nAnd) {
              const n = 16, subida = HT * 1.4, giroTotal = Math.PI * 1.5, r = R * 0.62;
              for (let k = 0; k < n; k++) {
                const a = rumo + Math.PI * 0.35 + (k / n) * giroTotal;
                const degrau = new THREE.Mesh(new THREE.BoxGeometry(u * 0.9, subida / n, u * 1.5), matI("tabuas", 1, 1));
                degrau.position.set(Math.sin(a) * r, (k + 0.5) * (subida / n), Math.cos(a) * r);
                degrau.rotation.y = a; degrau.userData.piso = true; sala.add(degrau);
              }
              const corrimao = new THREE.Mesh(new THREE.CylinderGeometry(u * 0.12, u * 0.12, subida + HT * 0.3, 10), matI("tabuas", 1, 2));
              corrimao.position.set(0, subida / 2, 0); sala.add(corrimao); // eixo central da escada
            }
          }
        });
        // a entrada do castelo por dentro fica na portaria (ou na primeira sala do anel)
        const iPort = Math.max(0, anel.findIndex((e) => e.nome === "Portaria"));
        const cp = pts[iPort], foraP = cp.clone().normalize();
        const saidaLocal = cp.clone().add(foraP.clone().multiplyScalar(R * 0.85));
        const saidaM = new THREE.Mesh(new THREE.BoxGeometry(u * 2, H * 0.9, 0.1), new THREE.MeshStandardMaterial({ color: 0xffe2a0, emissive: 0xffc060, emissiveIntensity: 1.2 }));
        saidaM.position.set(saidaLocal.x, H * 0.45, saidaLocal.z); saidaM.lookAt(new THREE.Vector3(0, H * 0.45, 0)); g.add(saidaM);
        const ps = placa("Saída · Castelo da Magistratura", { tamanho: u * 0.9, largura: 700 }); ps.position.set(saidaLocal.x, H * 1.05, saidaLocal.z); g.add(ps);
        g.updateMatrixWorld(true);
        const inicio = cp.clone().add(foraP.clone().multiplyScalar(R * 0.4)).setY(u).add(g.position);
        portas.unshift({ entrada: mundo.portaria ?? cc, inicio, saida: saidaLocal.clone().add(g.position), olhar: new THREE.Vector3(0, u, 0).add(g.position) });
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
        rayI.set(new THREE.Vector3(c.x, c.y + u * 0.45, c.z), new THREE.Vector3(0, -1, 0)); // pisa no degrau logo abaixo dos pés
        const h = rayI.intersectObjects(chaoInterior, false)[0];
        if (!h) return;
        const dy = h.point.y + u - c.y;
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
              cena.camera.position.set(pos.x, p.entrada.y + u, pos.z);
              cena.controls.target.set(pos.x - fora.x * 2, p.entrada.y + u, pos.z - fora.z * 2);
              ocupado = false;
            });
          }
        }
      });
    }
    // chegar perto de uma torre acesa leva para dentro do cômodo (como atravessar a porta)
    let entrou = false;
    const centros = [...topo.entries()].filter(([mt]) => porMateria.has(mt));
    cena.animar.push(() => {
      if (entrou || mundo.ativo) return;
      for (const [mt, p] of centros) {
        if (variosAndares.has(mt)) continue; // em torre de vários andares, entra-se pela placa do andar
        const c = cena.camera.position;
        if (Math.hypot(c.x - p.x, c.z - p.z) < (modelo ? 12 : 9) && c.y < p.y + 6) { entrou = true; tocar("virar"); onSala(mt); return; }
      }
    });
    if (estruturas) construirInteriores(lugar, estruturas.filter((e) => /^(Torre|Portaria|Muralha)/.test(e.nome ?? "")));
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
