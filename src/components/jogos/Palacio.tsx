import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, Building2, Castle, Eye, Footprints, Map as MapaIcone, RotateCcw } from "lucide-react";
import { confere, type JurisJogo } from "../../conteudo";
import { RITMO_INICIAL, responder, tocar, type Ritmo } from "../../jogos/motor";
import { pontosDoFio, MODELO_DO_MOVEL, TIPOS_MOVEL, arvore, caminhoMovel, materialTextura, modeloReal, caixa, cilindro, coluna, criarCena, esfera, fio, janela, lustre, movel, placa, planta, porta, quadro, type Cena } from "../../jogos/cena3d";
import { lerArquivo, lerPreferencia, salvarPreferencia } from "../../db";
import { invoke } from "@tauri-apps/api/core";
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
/** Muralha reta com ameias. */
function muralha(g: THREE.Object3D, x1: number, z1: number, x2: number, z2: number, h: number) {
  const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), ang = Math.atan2(dz, dx);
  const w = new THREE.Group(); w.position.set((x1 + x2) / 2, CENTRO.y, (z1 + z2) / 2); w.rotation.y = -ang;
  caixa(w, L, h, 3, PEDRA, 0, h / 2, 0);
  for (let k = -L / 2 + 1; k < L / 2; k += 2.4) caixa(w, 1.2, 1.4, 3.2, PEDRA, k, h + 0.7, 0);
  g.add(w);
}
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
  return [...conta.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30);
}

/** Uma construção do modelo (torre, salão, ala): malhas próximas agrupadas, com a caixa que as envolve. */
interface Estrutura { malhas: THREE.Mesh[]; caixa: THREE.Box3 }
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

/** Estilo fixo de alguns cômodos (os outros alternam). */
/** Subsolo do castelo: por enquanto, só a St Olave's Church (o escaneamento inteiro, com as cadeiras). */
export const SUBSOLO = "Subsolo do Castelo";
const ESTILO_SALA: Record<string, "cripta" | "biblioteca" | "pedra" | "nobre"> = { [SUBSOLO]: "cripta", "Direito Penal": "cripta", "Direito Civil": "biblioteca", "Direito Constitucional": "nobre", "Direito Processual Penal": "pedra" };
/** Nome temático do cômodo (original, ligado ao estilo). */
export const nomeDoComodo = (materia: string) => {
  if (materia === SUBSOLO) return "St Olave's Church · Subsolo do Castelo";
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

/** Procura no modelo o maior vão coberto (teto de pedra com chão embaixo), como os arcos sob a plataforma. */
function vaoDoSubsolo(obj: THREE.Object3D) {
  const bx = new THREE.Box3().setFromObject(obj), ray = new THREE.Raycaster();
  const N = 20, celulas: { x: number; z: number; teto: number; chao: number }[] = [];
  for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) {
    const x = bx.min.x + ((i + 0.5) / N) * (bx.max.x - bx.min.x), z = bx.min.z + ((k + 0.5) / N) * (bx.max.z - bx.min.z);
    ray.set(new THREE.Vector3(x, bx.max.y + 10, z), new THREE.Vector3(0, -1, 0));
    const hits = ray.intersectObject(obj, true);
    for (let h = 0; h + 1 < hits.length; h++) {
      const a = hits[h], b = hits[h + 1];
      const na = a.face ? a.face.normal.clone().transformDirection(a.object.matrixWorld) : null;
      const nb = b.face ? b.face.normal.clone().transformDirection(b.object.matrixWorld) : null;
      const vao = a.point.y - b.point.y;
      void na; void nb; // as normais do modelo nem sempre são confiáveis: vale o vão entre duas superfícies
      const baixo = b.point.y < bx.min.y + (bx.max.y - bx.min.y) * 0.4; // o chão do vão fica na parte de baixo do castelo
      if (vao > 4 && vao < 30 && h > 0 && baixo) { celulas.push({ x, z, teto: a.point.y, chao: b.point.y }); break; }
    }
  }
  if (celulas.length < 3) return null;
  // agrupa as células vizinhas e fica com o maior grupo
  const passo = Math.max((bx.max.x - bx.min.x) / N, (bx.max.z - bx.min.z) / N) * 1.6;
  const grupos: (typeof celulas)[] = [];
  for (const c of celulas) {
    const g = grupos.find((gr) => gr.some((o) => Math.hypot(o.x - c.x, o.z - c.z) <= passo));
    if (g) g.push(c); else grupos.push([c]);
  }
  const g = grupos.sort((a, b) => b.length - a.length)[0];
  const xs = g.map((c) => c.x), zs = g.map((c) => c.z);
  const med = (l: number[]) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), teto: med(g.map((c) => c.teto)), chao: med(g.map((c) => c.chao)) };
}

function Mapa({ m, porMateria, onSala }: { m: Material; porMateria: Map<string, Aula[]>; onSala: (materia: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const cenaRef = useRef<Cena | null>(null);

  const [modelo, setModelo] = useState<string | null>(null);
  const subsoloRef = useRef<{ cr: THREE.Object3D; girar: () => void; tamanho: (k: number) => void } | null>(null);
  useEffect(() => {
    const teste = new URLSearchParams(location.search).get("modelo") ?? (location.pathname.endsWith("jogos-teste.html") ? "/castelo-teste.glb" : null); // bancada de teste no navegador
    if (teste) { setModelo(teste); return; }
    lerPreferencia("palacio.modelo").then((v) => v && setModelo(v)).catch(() => {});
  }, []);
  useEffect(() => {
    const el = ref.current!;
    const cena = criarCena(el, (o) => {
      // clicar numa torre: a câmera voa até ela e, ao chegar perto, entra no cômodo
      if (o?.userData.clique === "subsolo") { tocar("virar"); onSala(SUBSOLO); return; }
      if (o?.userData.clique === "ala") { const p = topo.get(o.userData.materia); if (p) cena.voar(p.clone().setY(p.y - 8), 6); }
    }, 0x1b2b3a);
    cenaRef.current = cena;
    cena.scene.fog = new THREE.Fog(0x1b2b3a, 300, 700);
    cena.camera.position.set(150, 120, 170);
    cena.controls.target.set(0, 20, -40);
    // terreno, morro de pedra e lago
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: 0x3a6a46, roughness: 1 }));
    chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.scene.add(chao);
    const morro = cilindro(cena.scene, 100, 118, CENTRO.y, PEDRA_ESC, CENTRO.x, CENTRO.y / 2, CENTRO.z, 40);
    // subsolo: a St Olave's Church inteira (com as cadeiras) encaixada no vão sob a plataforma do castelo
    function subsolo(obj: THREE.Object3D) {
      const v = vaoDoSubsolo(obj);
      const ray = new THREE.Raycaster();
      const superficies = [obj, morro];
      const fator = { v: 1.35 }; // a St Olave's maior, com o teto no piso do castelo
      // encaixa a cripta em (x, z): chão do vão embaixo e o teto dela encostando no piso do castelo (a parte de baixo da plataforma)
      function encaixar(cr: THREE.Object3D, pl: THREE.Object3D, lz: THREE.PointLight, x: number, z: number) {
        ray.set(new THREE.Vector3(x, CENTRO.y + 400, z), new THREE.Vector3(0, -1, 0));
        const desce = ray.intersectObjects(superficies, true);
        const chao = desce.length ? Math.min(...desce.map((h) => h.point.y)) : CENTRO.y;
        ray.set(new THREE.Vector3(x, chao + 0.3, z), new THREE.Vector3(0, 1, 0));
        const sobe = ray.intersectObjects(superficies, true)[0];
        const teto = sobe ? sobe.point.y : chao + 15;
        cr.scale.setScalar(1);
        const t = new THREE.Box3().setFromObject(cr).getSize(new THREE.Vector3());
        cr.scale.setScalar((Math.max(1, teto - chao) / t.y) * fator.v);
        cr.position.set(x, chao, z);
        pl.position.set(x, teto - 1.5, z);
        lz.position.set(x, chao + (teto - chao) * 0.6, z);
        return { chao, teto };
      }
      modeloReal("/modelos/cripta.glb?v=4", 1).then(async (cr) => {
        if (!cr) return;
        cr.traverse((o) => { const ms = o as THREE.Mesh; if (ms.isMesh) { ms.userData = { clique: "subsolo" }; (Array.isArray(ms.material) ? ms.material : [ms.material]).forEach((x) => { x.side = THREE.DoubleSide; }); } });
        cr.userData.arrasta = true; // arraste para pôr onde quiser; ao soltar, ela se reencaixa sob o piso do castelo
        const pl = placa("Subsolo · St Olave's Church", { tamanho: 4, largura: 640 });
        const lz = new THREE.PointLight(0xffc070, 30, 60, 1.6);
        cena.scene.add(cr, pl, lz); cena.clicaveis.push(cr);
        let salvo: { x: number; z: number; giro: number; fator?: number } | null = null;
        try { const t = await lerPreferencia("palacio.subsolo"); salvo = t ? JSON.parse(t) : null; } catch { try { const t = localStorage.getItem("palacio.subsolo"); salvo = t ? JSON.parse(t) : null; } catch { /* sem preferência */ } }
        // lugar marcado pelo estudante em 20/11/2026 (sob a plataforma, ao lado do pilar): fica fixo como padrão
        const x = salvo?.x ?? -5.952, z = salvo?.z ?? -41.79;
        void v;
        cr.rotation.y = salvo?.giro ?? 0;
        if (salvo?.fator) fator.v = salvo.fator;
        encaixar(cr, pl, lz, x, z);
        const guardar = () => { const d = JSON.stringify({ x: cr.position.x, z: cr.position.z, giro: cr.rotation.y, fator: fator.v }); salvarPreferencia("palacio.subsolo", d).catch(() => {}); try { localStorage.setItem("palacio.subsolo", d); } catch { /* sem armazenamento */ } };
        subsoloRef.current = {
          cr,
          girar: () => { cr.rotation.y += Math.PI / 2; encaixar(cr, pl, lz, cr.position.x, cr.position.z); guardar(); },
          tamanho: (k: number) => { fator.v = Math.max(0.3, fator.v * k); encaixar(cr, pl, lz, cr.position.x, cr.position.z); guardar(); },
        };
        cena.pousos.push(obj, morro);
        cena.aoSoltar = (o) => {
          if (o !== cr) return;
          encaixar(cr, pl, lz, cr.position.x, cr.position.z);
          subsoloRef.current?.tamanho(1);
          tocar("acerto");
        };
      });
    }
    { const t = new THREE.TextureLoader().load("/texturas/rocha_scan_cor.jpg"); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(36, 0.6); t.colorSpace = THREE.SRGBColorSpace; morro.material = new THREE.MeshStandardMaterial({ map: t, roughness: 1 }); }
    const lago = new THREE.Mesh(new THREE.CircleGeometry(110, 48), new THREE.MeshStandardMaterial({ color: 0x2a5a80, roughness: 0.15, metalness: 0.4 }));
    lago.rotation.x = -Math.PI / 2; lago.position.set(-200, 0.08, -60); cena.scene.add(lago);
    const topo = new Map<string, THREE.Vector3>();

    if (modelo) {
      // castelo próprio (arquivo .glb): cada cômodo é uma das torres e construções do próprio modelo
      (modelo.startsWith("/") ? fetch(modelo).then((r) => r.arrayBuffer()) : lerArquivo({ arquivo: modelo })).then((buf) => new GLTFLoader().parse(buf, "", (gltf) => {
        const obj = gltf.scene;
        const caixaM = new THREE.Box3().setFromObject(obj), tam = caixaM.getSize(new THREE.Vector3());
        const esc = 150 / Math.max(tam.x, tam.z, 1); obj.scale.setScalar(esc);
        const c2 = new THREE.Box3().setFromObject(obj), centro = c2.getCenter(new THREE.Vector3());
        obj.position.sub(new THREE.Vector3(centro.x - CENTRO.x, c2.min.y - CENTRO.y, centro.z - CENTRO.z));
        obj.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
        telhas(obj);
        obj.updateMatrixWorld(true);
        subsolo(obj);
        obj.updateMatrixWorld(true);
        cena.scene.add(obj);
        // modelos baixados costumam vir escuros: luz de preenchimento quente sobre o castelo
        const preenche = new THREE.PointLight(0xffe2b0, 2.5, 0, 0); preenche.position.set(CENTRO.x + 60, CENTRO.y + 120, CENTRO.z + 120); cena.scene.add(preenche);
        cena.scene.add(new THREE.AmbientLight(0xfff2e0, 0.6));
        montarComodos(estruturasDoModelo(obj));
      })).catch(() => montarComodos(null));
    } else {
      // muralhas com ameias e torres de canto
      const W = 82, D = 62;
      muralha(cena.scene, -W, CENTRO.z - D, W, CENTRO.z - D, 9); muralha(cena.scene, -W, CENTRO.z + D, -12, CENTRO.z + D, 9); muralha(cena.scene, 12, CENTRO.z + D, W, CENTRO.z + D, 9);
      muralha(cena.scene, -W, CENTRO.z - D, -W, CENTRO.z + D, 9); muralha(cena.scene, W, CENTRO.z - D, W, CENTRO.z + D, 9);
      [[-W, -D], [W, -D], [-W, D], [W, D]].forEach(([x, z]) => torre(cena.scene, x, CENTRO.z + z, 6, 16, 0x3b4a6a));
      // portão com torres e ponte levadiça
      torre(cena.scene, -14, CENTRO.z + D, 5, 18, 0x6b2b2b); torre(cena.scene, 14, CENTRO.z + D, 5, 18, 0x6b2b2b);
      caixa(cena.scene, 10, 9, 2, 0x3a2414, 0, CENTRO.y + 4.5, CENTRO.z + D + 0.5);
      caixa(cena.scene, 10, 0.8, 36, 0x6b4423, 0, CENTRO.y / 2 + 0.5, CENTRO.z + D + 18).rotation.x = -0.27;
      // grande salão: nave alta com vitrais acesos
      const salao = new THREE.Group(); salao.position.copy(CENTRO);
      caixa(salao, 18, 20, 52, 0x9a9282, 0, 10, 0);
      const tel = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 14, 54, 3), new THREE.MeshStandardMaterial({ color: 0x3b4a6a }));
      tel.rotation.x = Math.PI / 2; tel.position.y = 24.5; tel.scale.set(1, 1, 0.6); salao.add(tel);
      for (let k = -22; k <= 22; k += 5.5) [-1, 1].forEach((lado) => caixa(salao, 0.3, 9, 2.4, 0xffcf7a, lado * 9.05, 12, k, { emissive: 0xffa040, emissiveIntensity: 1.1 }));
      cena.scene.add(salao);
      // torre de menagem, a mais alta
      torre(cena.scene, 0, CENTRO.z - 38, 8, 58, 0x6b2b2b);
      // pátio, jardim e passarelas cobertas
      caixa(cena.scene, 70, 0.1, 36, 0x4a7a50, 0, CENTRO.y + 0.05, CENTRO.z + 40);
      [-1, 1].forEach((s) => caixa(cena.scene, 4, 3, 50, PEDRA, s * 26, CENTRO.y + 14, CENTRO.z));
      for (let k = 0; k < 10; k++) arvore(cena.scene, -30 + k * 6.6, CENTRO.z + 52, k);
    }
    const nome = placa("Castelo da Magistratura", { tamanho: 12, largura: 760 }); nome.position.set(0, CENTRO.y + 92, CENTRO.z - 38); cena.scene.add(nome);

    // alas: uma por área; em cada ala, uma torre por matéria (o cômodo); só acendem as já estudadas
    function montarComodos(estruturas: Estrutura[] | null) {
    // com o modelo, as matérias já estudadas ganham primeiro uma estrutura do castelo; as demais, as que sobrarem
    const ordem = AREAS.flatMap((ar) => ar.materias).sort((a, b) => Number(porMateria.has(b)) - Number(porMateria.has(a)));
    const lugar = new Map<string, Estrutura>();
    if (estruturas) ordem.forEach((mt, k) => { if (estruturas[k]) lugar.set(mt, estruturas[k]); });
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
          const e = lugar.get(mt);
          if (!e) return;
          e.malhas.forEach((ms) => {
            const mats = (Array.isArray(ms.material) ? ms.material : [ms.material]).map((x) => { const c = (x as THREE.MeshStandardMaterial).clone(); if (aceso) { c.emissive = new THREE.Color(0xffb84a); c.emissiveIntensity = 0.12; } else c.color?.multiplyScalar(0.45); return c; });
            ms.material = Array.isArray(ms.material) ? mats : mats[0];
            if (aceso) { ms.userData = { clique: "ala", materia: mt }; cena.clicaveis.push(ms); }
          });
          const t = e.caixa.max.clone(); t.x = (e.caixa.min.x + e.caixa.max.x) / 2; t.z = (e.caixa.min.z + e.caixa.max.z) / 2;
          topo.set(mt, t.clone().setY(t.y + 2));
          if (aceso) esfera(cena.scene, 1.4, 0xffd27a, t.x, t.y + 3, t.z, { emissive: 0xffb84a, emissiveIntensity: 2 });
          const p = placa(rotulo, { tamanho: 4, cor: aceso ? "#f5d98f" : "#8a8a80" });
          p.position.set(t.x, t.y + 8, t.z); cena.scene.add(p);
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
    // chegar perto de uma torre acesa leva para dentro do cômodo (como atravessar a porta)
    let entrou = false;
    const centros = [...topo.entries()].filter(([mt]) => porMateria.has(mt));
    cena.animar.push(() => {
      if (entrou) return;
      for (const [mt, p] of centros) {
        const c = cena.camera.position;
        if (Math.hypot(c.x - p.x, c.z - p.z) < (modelo ? 12 : 9) && c.y < p.y + 6) { entrou = true; tocar("virar"); onSala(mt); return; }
      }
    });
    // fios entre os cômodos (torres): decisões vigentes que ligam uma matéria a outra
    const lig = ligacoesEntreMaterias(porMateria, m.juris);

    const max = lig[0]?.[1] ?? 1;
    lig.forEach(([k, n]) => {
      const [a, b] = k.split("|"); const pa = topo.get(a), pb = topo.get(b);
      if (pa && pb) fio(cena, pa, pb, n / max > 0.5 ? 0xffd27a : 0x7cc4ff);
    });
    }
    if (!modelo) montarComodos(null);
    // paisagem com peças reais (diorama "Grandma's House", de Yarina Usenko, CC-BY 4.0):
    // floresta de pinheiros e bétulas, pedras, lanternas no caminho, gazebo e ovelhas à beira do lago, ponte
    const peca = (nome: string, altura: number, x: number, z: number, rot = 0, y = 0) =>
      modeloReal(`/modelos/paisagem/${nome}.glb`, altura).then((g) => { if (g) { g.position.set(x, y, z); g.rotation.y = rot; cena.scene.add(g); } else if (nome.includes("pine") || nome.includes("birch")) arvore(cena.scene, x, z, Math.round(x + z)); });
    const ARVORES = ["big_pine", "small_pine", "big_birch", "small_birch"];
    for (let i = 0; i < 170; i++) {
      const x = ((i * 97) % 760) - 380, z = ((i * 61) % 760) - 380;
      const livre = Math.hypot(x - CENTRO.x, z - CENTRO.z) > 125 && Math.hypot(x + 200, z + 60) > 115;
      if (livre) peca(ARVORES[i % 4], 14 + (i % 5) * 3, x, z, i);
    }
    for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; peca(i % 3 ? "rocks" : "stone_props", 3 + (i % 3), CENTRO.x + Math.cos(a) * 128, CENTRO.z + Math.sin(a) * 128, a); }
    for (let k = 0; k < 6; k++) peca("lanterns", 4, (k % 2 ? 9 : -9), CENTRO.z + 75 + k * 14);
    peca("gazebo", 12, -110, 20, 0.6); peca("birdbath", 3, -98, 32); peca("fence", 3, -120, 34, 0.2);
    peca("bridge", 6, -140, -10, Math.PI / 3); peca("holofote", 10, 95, CENTRO.z + 70, -0.8); peca("sheep", 3, -95, 45, 1); peca("cats", 2, -104, 18, 2);
    return () => cena.destruir();
  }, [m, porMateria, modelo]); // eslint-disable-line react-hooks/exhaustive-deps

  async function escolherModelo() {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const c = await open({ multiple: false, filters: [{ name: "Modelo 3D (.glb)", extensions: ["glb"] }] });
    if (typeof c !== "string") return;
    const nome = await invoke<string>("importar_pdf", { origem: c }); // copia para a biblioteca do app
    await salvarPreferencia("palacio.modelo", nome); setModelo(nome);
  }
  return (
    <div className="relative">
      <div ref={ref} className="h-[680px] w-full" />
      <div className="pointer-events-none absolute left-4 top-4 rounded-xl bg-black/40 px-3 py-2 text-[13px] backdrop-blur">
        <div className="flex items-center gap-2 font-display text-[17px] font-extrabold"><Castle size={18} className="text-[#e2b553]" /> Castelo da Magistratura</div>

      </div>
      <div className="absolute right-4 top-4 flex flex-col items-end gap-2">
        <div className="flex gap-2">
          <button onClick={() => cenaRef.current?.voar(CENTRO.clone(), 150)} className="flex items-center gap-1 rounded-lg bg-black/50 px-3 py-1.5 text-[12.5px] hover:bg-black/70"><MapaIcone size={14} /> Visão geral</button>
          <button onClick={() => subsoloRef.current?.girar()} className="rounded-lg bg-black/50 px-3 py-1.5 text-[12.5px] hover:bg-black/70" title="Gira a St Olave's no subsolo; para mudar de lugar, arraste-a">Girar subsolo</button>
          <button onClick={() => subsoloRef.current?.tamanho(1.1)} className="rounded-lg bg-black/50 px-2.5 py-1.5 text-[12.5px] hover:bg-black/70" title="Aumentar a St Olave's">Subsolo +</button>
          <button onClick={() => subsoloRef.current?.tamanho(1 / 1.1)} className="rounded-lg bg-black/50 px-2.5 py-1.5 text-[12.5px] hover:bg-black/70" title="Diminuir a St Olave's">Subsolo −</button>
          <button onClick={() => escolherModelo().catch(() => {})} className="rounded-lg bg-black/50 px-3 py-1.5 text-[12.5px] hover:bg-black/70" title="Usar o seu próprio modelo 3D (.glb) como castelo">{modelo ? "Trocar modelo 3D" : "Usar meu modelo 3D"}</button>
          {modelo && <button onClick={() => { salvarPreferencia("palacio.modelo", null).catch(() => {}); setModelo(null); }} className="rounded-lg bg-black/50 px-3 py-1.5 text-[12.5px] hover:bg-black/70">Castelo padrão</button>}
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
    ? { 1: { nome: "St Olave's Church", modelo: "/modelos/cripta.glb?v=4", arquivo: null, curso: "" }, 2: { nome: "St Olave's Church", modelo: "/modelos/cripta.glb?v=4", arquivo: null, curso: "" } }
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
    const cena = criarCena(el, (o) => {
      if (!o) return;
      if (o.userData.clique === "juris") { tocar("virar"); onJuris(o.userData.j); }
      if (o.userData.clique === "conceito") { tocar("virar"); onConceito({ t: o.userData.t, d: o.userData.d }); }
      if (o.userData.clique === "movel") cena.voar(o.position.clone().setY(2), 12);
    }, 0x1a120c);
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
      const chao = (() => { const r = new THREE.Raycaster(new THREE.Vector3(ct.x, bx.max.y + 5, ct.z), new THREE.Vector3(0, -1, 0)); const h = r.intersectObject(cr, true).filter((x) => x.face && x.face.normal.y > 0.3).pop(); return h ? h.point.y : bx.min.y; })();
      const olhos = chao + tm.y * 0.16, fundo = Math.max(tm.x, tm.z);
      cena.camera.position.set(ct.x, olhos, ct.z + fundo * 0.28);
      cena.controls.target.set(ct.x, olhos, ct.z - fundo * 0.05);
      cena.controls.minDistance = 0.5; cena.controls.maxDistance = fundo * 1.6;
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
      if (souCripta()) return; // St Olave's Church: os itens são colocados por você (painel)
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
    cena.camera.position.set(0, lado * 0.75, lado * 0.85);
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
      <button onClick={onVoltar} className="absolute left-4 top-4 flex items-center gap-1 rounded-lg bg-black/50 px-3 py-1.5 text-[12.5px] hover:bg-black/70"><ArrowLeft size={14} /> Mapa dos palácios</button>
      {ehCripta && cenaPronta && andarAtual.arquivo && <SalaAtribuir key={andarAtual.arquivo} cena={cenaPronta} arquivo={andarAtual.arquivo} nome={andarAtual.nome} subtitulo={`${andar}º andar da Torre de Direito Penal · ${andarAtual.curso}`} juris={juris} />}
      {ehCripta && materia !== SUBSOLO && (
        <div className="absolute left-4 top-14 z-20 flex flex-col gap-1 rounded-lg bg-black/60 p-1 text-[12px]">
          {([2, 1] as const).map((n) => ( /* 2º andar em cima, 1º embaixo */
            <button key={n} onClick={() => { setCenaPronta(null); setAndar(n); }} className={`rounded-md px-3 py-1.5 ${andar === n ? "bg-[#e2b553] font-semibold text-black" : "hover:bg-white/10"}`}>
              {n}º andar · {ANDARES[n].nome}
            </button>
          ))}
        </div>
      )}
      {!fase && !ehCripta && (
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
