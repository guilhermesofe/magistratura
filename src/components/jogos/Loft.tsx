import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ArrowLeft, BookOpen, Eye, Home, X } from "lucide-react";
import Leitor from "../Leitor";
import { useLembrado } from "../../lembrar";
import { lerArquivo, lerPreferencia, listarPdfsDaBiblioteca, salvarPreferencia, type PdfDaBiblioteca } from "../../db";
import Pegadinha from "./Pegadinha";
import ProvaPavilhao, { type ObraProva } from "./ProvaPavilhao";
import ConceitosObra, { type Conceito } from "./ConceitosObra";
import { questoesVistas, type QuestaoJogo } from "../../conteudo";
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from "three-mesh-bvh";

// árvore de busca (BVH) nos testes de raio: colisão e câmera olham só os triângulos certos
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;
import { dispositivosDeMaterial, tesesDe, type Jogo, type Material } from "./Arena";

// altura do corte da maquete (acima do piso mais baixo) para lofts em que o padrão deixa o telhado
// entrada fixa de cada galeria: onde o personagem começa (x, z) e para onde olha (x, z)
const ENTRADA: Record<string, { pe: [number, number]; olha: [number, number] }> = {
  "galerias/constitucional-1": { pe: [4.4, 8.5], olha: [-2, 8] },
  "galerias/civil-1": { pe: [4.3, -3.5], olha: [1.5, -3.4] },
};
// a aula de cada galeria: o botão "Apostila" abre o PDF dela durante a visita
const AULA_DA_GALERIA: Record<string, { materia: string; curso: string; aula: number }> = {
  "galerias/constitucional-1": { materia: "Direito Constitucional", curso: "Intensivo I", aula: 1 },
  "galerias/civil-1": { materia: "Direito Civil", curso: "Intensivo II", aula: 1 },
};
const CORTE: Record<string, number> = { "formacao-humanistica": 4.4 };
// galerias: corte da maquete em altura fixa (metros acima do piso), logo abaixo das vigas dos vãos
const CORTE_GALERIA = 2.15;

/** Dentro do prédio: o loft da matéria, carregado só ao entrar. Visto como maquete (teto cortado) ou de dentro, na altura dos olhos. */
// tema das questões reais mais ligado a cada pavilhão (se faltar, vale a matéria inteira)
const TEMAS_PAVILHAO: Record<string, string[]> = {
  "Pavilhão I": ["Poderes", "Organização do Estado"],
  "Pavilhão II": ["Controle de constitucionalidade"],
  "Pavilhão III": ["Direitos fundamentais"],
};
const questoesDoPavilhao = (qs: (QuestaoJogo & { tema?: string | null })[], pav: string) => {
  const temas = TEMAS_PAVILHAO[pav.split(" · ")[0]] ?? [];
  const l = qs.filter((q) => q.tema && temas.includes(q.tema));
  return l.length >= 10 ? l : qs;
};

export default function Loft({ arquivo, nome, onSair, m }: { arquivo: string; nome: string; onSair: () => void; m?: Material }) {
  // os jogos com o conteúdo só desta matéria (aulas vistas + jurisprudência vigente dela)
  const [jogo, setJogo] = useState(false);
  // galerias: a prova da saída de cada pavilhão (na prancheta)
  const [obras, setObras] = useState<(ObraProva & Conceito & { pavilhao: string })[]>([]);
  const [questoes, setQuestoes] = useState<QuestaoJogo[]>([]);
  const temConceitos = useRef<(n: string) => boolean>(() => false);
  const leitorAberto = useRef(false);
  const fecharObraRef = useRef<() => void>(() => {});
  const moverNumero = useRef<(k: number, p: [number, number, number]) => void>(() => {});
  const escolhaPonto = useRef<((p: [number, number, number]) => void) | null>(null);
  const [pedido, setPedido] = useState<{ n: number; t: number } | null>(null);
  const pedirConceito = useRef<(n: number) => void>(() => {});
  pedirConceito.current = (n) => setPedido({ n, t: Date.now() });
  const [prova, setProva] = useState<string | null>(null);
  const [aprovados, setAprovados] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem("verlex-pavilhoes-aprovados") || "[]"); } catch { return []; } });
  useEffect(() => {
    if (!arquivo.startsWith("galerias/")) return;
    // conceitos editados por você (no app) substituem os do arquivo, obra a obra
    Promise.all([fetch(`/${arquivo}.obras.json`).then((r) => r.json()).catch(() => []), lerPreferencia(`galeria.conceitos.v2.${arquivo}`).catch(() => null)])
      .then(([base, ed]) => {
        const meus = JSON.parse(ed ?? "{}") as Record<string, (ObraProva & Conceito & { pavilhao: string })[]>;
        setObras([...(base as (ObraProva & Conceito & { pavilhao: string })[]).filter((o) => !meus[o.id.split("-")[0]]), ...Object.values(meus).flat()]);
      });
    // questões reais (FGV/Cebraspe, gabarito oficial, sem anuladas) da matéria desta galeria
    fetch(`/${arquivo}.questoes.json`).then((r) => r.json()).then(setQuestoes)
      .catch(() => questoesVistas().then((q) => setQuestoes(q.filter((x) => x.materia === nome))).catch(() => setQuestoes([])));
  }, [arquivo, nome]);
  const pavilhoes = [...new Set(obras.map((o) => o.pavilhao))];
  temConceitos.current = (n) => obras.some((o) => o.id.split("-")[0] === n);
  const materialDaMateria = (): Material | null => m ? ({ aulas: m.aulas.filter((a) => a.materia === nome), juris: m.juris.filter((j) => j.materia === nome) } as Material) : null;
  const jogosDaProva = (mm: Material): Jogo[] => [
    ...(tesesDe(mm).length >= 4 ? ["pegadinha" as Jogo] : []),
    ...(dispositivosDeMaterial(mm).length >= 3 ? ["lacunas" as Jogo] : []),
  ];
  const fimDaProva = (pav: string, aprovado: boolean) => {
    if (aprovado && !aprovados.includes(`${arquivo}|${pav}`)) {
      const l = [...aprovados, `${arquivo}|${pav}`]; setAprovados(l);
      try { localStorage.setItem("verlex-pavilhoes-aprovados", JSON.stringify(l)); } catch { /* sem armazenamento */ }
    }
    setProva(null);
  };
  const tesesMateria = () => {
    if (!m) return [];
    const so = { aulas: m.aulas.filter((a) => a.materia === nome), juris: m.juris.filter((j) => j.materia === nome) };
    return tesesDe(so as Material);
  };
  const caixa = useRef<HTMLDivElement>(null);
  const [carga, setCarga] = useState(0);
  const [etapa, setEtapa] = useState("");
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState("");
  const [modo, setModo] = useLembrado<"maquete" | "dentro">(`galeria.modo.${arquivo}`, "maquete");
  // atualizou caminhando: volta caminhando (a cena começa na maquete)
  useEffect(() => { if (pronto && modo === "dentro") api.current?.modo("dentro"); }, [pronto]);
  const api = useRef<{ deslocar: (px: number) => void; modo: (m: "maquete" | "dentro") => void; marcar: (l: { numero: number; ponto: [number, number, number]; superficie?: boolean }[], atual: number) => void; focar: (p: [number, number, number] | null, dist?: number) => void; centro: () => [number, number, number] | undefined } | null>(null);
  // obra clicada (número da obra, ex.: "100"): os conceitos dela passam um a um
  const [obraAberta, setObraAberta] = useState<string | null>(null);
  const [apostila, setApostila] = useState<PdfDaBiblioteca | null>(null);
  const [avisoApostila, setAvisoApostila] = useState("");
  const [ladoApostila, setLadoApostila] = useState<"dir" | "esq">("dir");
  const aulaGaleria = AULA_DA_GALERIA[arquivo];
  leitorAberto.current = !!apostila;
  // função estável: a galeria redesenha sempre e, sem isso, a apostila recarregava
  const carregarApostila = useCallback(() => (apostila ? lerArquivo(apostila) : Promise.reject("sem apostila")), [apostila]);
  const abrirApostila = async () => {
    try {
      const a = aulaGaleria, lista = (await listarPdfsDaBiblioteca()).filter((p) => p.materia === a.materia && p.curso === a.curso && p.aula === a.aula);
      const pdf = lista.find((p) => p.tipo === "apostila") ?? lista[0];
      if (pdf) { setAvisoApostila(""); setApostila(pdf); } else setAvisoApostila("A apostila desta aula ainda não está na biblioteca.");
    } catch (e) { setAvisoApostila(String(e)); }
  };

  const abrirRef = useRef<() => void>(() => {});
  const sairRef = useRef<(estrelas: number | null) => void>(() => {});
  const fecharJogo = (estrelas: number | null) => { setJogo(false); sairRef.current(estrelas); };
  abrirRef.current = () => setJogo(true);
  useEffect(() => {
    const abrirJogo = () => abrirRef.current();
    // barra de carregamento: tudo do loft carrega antes de entrar (loft, mapas)
    const pesos: Record<string, number> = { loft: 0.5, fbx: 0.17, mov: 0.2, resto: 0.13 }, feito: Record<string, number> = {};
    const parte = (k: string, f: number) => { feito[k] = Math.max(feito[k] ?? 0, Math.min(1, f)); setCarga(Object.entries(pesos).reduce((a, [n, w]) => a + w * (feito[n] ?? 0), 0)); };
    const el = caixa.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(2.5, window.devicePixelRatio));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.localClippingEnabled = true;
    el.appendChild(renderer.domElement);
    const cena = new THREE.Scene();
    cena.background = new THREE.Color(0x1b2421);
    const pm = new THREE.PMREMGenerator(renderer);
    cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    cena.add(new THREE.HemisphereLight(0xffffff, 0x6b6259, 1.0));
    const sol = new THREE.DirectionalLight(0xfff0dc, 0.6); sol.position.set(0.4, 1, 0.3); cena.add(sol);
    const cam = new THREE.PerspectiveCamera(55, 1, 0.05, 500);
    const ctl = new OrbitControls(cam, renderer.domElement);
    ctl.enableDamping = true;
    // o teto sai na maquete: corta tudo acima desta altura
    const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 2.4);
    let precisa = true, vivo = true;
    const desenhar = () => { precisa = true; };
    ctl.addEventListener("change", desenhar);
    const tam = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); desenhar(); };
    tam(); const ro = new ResizeObserver(tam); ro.observe(el);
    let caixaLoft = new THREE.Box3();

    // --- caminhar: os pés em "pe", os olhos a "olho" metros do piso; arrastar olha, setas/WASD andam, clique no chão vai até lá
    let escuro = 1, fundo: { m: THREE.MeshBasicMaterial; c: THREE.Color }[] | null = null;
    let passeio: { c: THREE.Vector3; h: number; r: number; az0: number; t0: number; n: string } | null = null;
    const PASSEIO = 16000;
    let foco: { de: THREE.Vector3; deOlhar: THREE.Vector3; ate: THREE.Vector3; olhar: THREE.Vector3; t0: number; orb?: { az: number; el: number; r: number }; base?: { az: number; el: number; r: number }; manual?: boolean } | null = null;
    const dirFoco = new THREE.Vector3(1, 0, 0);
    // os números presos na obra (um por conceito); o atual fica dourado
    let marcas: THREE.Sprite[] = [];
    const texNumero = (n: number, atual: boolean) => {
      const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
      g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.fillStyle = atual ? "#e2b553" : "rgba(15,31,26,.85)"; g.fill();
      g.lineWidth = 6; g.strokeStyle = atual ? "#0f1f1a" : "#e2b553"; g.stroke();
      g.fillStyle = atual ? "#0f1f1a" : "#ffffff"; g.font = "bold 64px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 64, 68);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
    };
    const limparMarcas = () => { for (const m of marcas) { m.material.map?.dispose(); m.material.dispose(); cena.remove(m); } marcas = []; };
    let andando = false, yaw = 0, pitch = 0, olho = 1.6, agachado = false, salto = 0, vSalto = 0; // salto: pulo (espaço)
    let sentado: THREE.Vector3 | null = null; // o assento onde está sentado (cadeira, sofá, banco, cama...)
    // --- sem personagem: você anda em primeira pessoa. As referências ficam vazias (sentar e deitar só mexem a câmera)
    let quadril = null as THREE.Object3D | null;
    let boneco = null as THREE.Object3D | null, mixerB = null as THREE.AnimationMixer | null, oculos = null as THREE.Object3D | null, cabeca = null as THREE.Object3D | null;
    const acoes = new Map<string, THREE.AnimationAction>();
    let atual: THREE.AnimationAction | null = null, rumo = 0, noOculos = false, ocupado = false;
    const tocarB = (nome: string, vezes: "sempre" | "uma" = "sempre", fade = 0.3) => {
      const a = acoes.get(nome); if (!a || a === atual) return a;
      a.reset(); a.setLoop(vezes === "uma" ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = vezes === "uma";
      a.enabled = true; a.setEffectiveWeight(1);
      if (atual) a.crossFadeFrom(atual, fade, false); a.play(); atual = a;
      return a;
    };
    const esperarB = (nome: string) => new Promise<void>((ok) => {
      const a = tocarB(nome, "uma"); if (!a) return ok();
      setTimeout(ok, Math.max(200, (a.getClip().duration - 0.2) * 1000));
    });
    const pe = new THREE.Vector3(), teclas = new Set<string>();
    let destino: THREE.Vector3 | null = null;
    const malhas: THREE.Object3D[] = [];
    const rc = new THREE.Raycaster();
    const BAIXO = new THREE.Vector3(0, -1, 0), CIMA = new THREE.Vector3(0, 1, 0);
    // --- índice espacial próprio: os triângulos do loft numa grade de 1 m; colisão só olha as células perto
    let indice: Map<string, THREE.Mesh[]> | null = null;
    const moveis: THREE.Object3D[] = []; // portas (se mexem): testadas à parte
    const MAT_COL = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, visible: false });
    const indexar = () => {
      // "porta" sem espaço livre dos dois lados (ex.: porta de geladeira, de armário) não é passagem: fica fixa
      const portasCand = new Set<THREE.Object3D>();
      for (const m of malhas) { let q: THREE.Object3D | null = m; while (q && !/^porta/.test(q.name)) q = q.parent; if (q) portasCand.add(q); }
      for (const pt of portasCand) {
        const bx = new THREE.Box3().setFromObject(pt), c0 = bx.getCenter(new THREE.Vector3()), t = bx.getSize(new THREE.Vector3());
        const nrm = t.x < t.z ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
        const livreLado = (s: number) => {
          const q = c0.clone().addScaledVector(nrm, s * 0.5);
          rc.set(new THREE.Vector3(q.x, bx.min.y + 1.75, q.z), BAIXO); rc.far = 1.65;
          const h = rc.intersectObjects(malhas, false).find((x) => { let o: THREE.Object3D | null = x.object; while (o && o !== pt) o = o.parent; return !o && !x.object.userData.doBoneco; });
          return !h || h.point.y - bx.min.y <= 0.15;
        };
        if (!(livreLado(1) && livreLado(-1))) pt.name = "fixo_" + pt.name;
      }
      const cel = new Map<string, number[]>(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
      for (const m of malhas as THREE.Mesh[]) {
        let q: THREE.Object3D | null = m; while (q && !/^porta/.test(q.name)) q = q.parent;
        if (q) { moveis.push(m); continue; }
        if (ehVidro(m) || m.userData.doBoneco || !m.geometry) continue;
        const pos = m.geometry.getAttribute("position"); if (!pos) continue;
        const idx = m.geometry.index, n = idx ? idx.count : pos.count, M = m.matrixWorld;
        for (let i = 0; i < n; i += 3) {
          const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
          a.fromBufferAttribute(pos, i0).applyMatrix4(M); b.fromBufferAttribute(pos, i1).applyMatrix4(M); c.fromBufferAttribute(pos, i2).applyMatrix4(M);
          const x0 = Math.floor(Math.min(a.x, b.x, c.x)), x1 = Math.floor(Math.max(a.x, b.x, c.x)), z0 = Math.floor(Math.min(a.z, b.z, c.z)), z1 = Math.floor(Math.max(a.z, b.z, c.z));
          if ((x1 - x0) * (z1 - z0) > 400) continue; // triângulo gigante (céu/terreno): fora
          for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) {
            const k = x + "," + z; let arr = cel.get(k); if (!arr) cel.set(k, (arr = []));
            arr.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
          }
        }
      }
      indice = new Map();
      for (const [k, arr] of cel) {
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3)); g.computeBoundingSphere(); g.computeBoundingBox(); g.computeBoundsTree();
        const mm = new THREE.Mesh(g, MAT_COL); mm.updateMatrixWorld(true); indice.set(k, [mm]);
      }
    };
    const perto = (p: THREE.Vector3, r = 1.6): THREE.Object3D[] => {
      if (!indice) return malhas;
      const out: THREE.Object3D[] = [...moveis];
      for (let x = Math.floor(p.x - r); x <= Math.floor(p.x + r); x++) for (let z = Math.floor(p.z - r); z <= Math.floor(p.z + r); z++) {
        const l = indice.get(x + "," + z); if (l) out.push(...l);
      }
      return out;
    };
    const horizontal = (h: THREE.Intersection) => !h.face || Math.abs(h.face.normal.clone().transformDirection(h.object.matrixWorld).y) > 0.5;
    const piso = (x: number, z: number, deY: number) => {
      rc.set(new THREE.Vector3(x, deY, z), BAIXO); rc.far = 50;
      return rc.intersectObjects(perto(new THREE.Vector3(x, 0, z), 0.6), false).find(horizontal);
    };
    const teto = (x: number, y: number, z: number) => { rc.set(new THREE.Vector3(x, y, z), CIMA); rc.far = 30; return rc.intersectObjects(perto(new THREE.Vector3(x, 0, z), 0.6), false)[0]; };
    // vidro (transparente) e porta aberta não bloqueiam o caminho
    const ehVidro = (o: THREE.Object3D) => {
      const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
      return !!m && ((m.transparent && m.opacity < 0.75) || (m.transmission ?? 0) > 0.3);
    };
    const bate = (de: THREE.Vector3, dir: THREE.Vector3, dist: number) => {
      // o corpo tem largura: testa o centro e os dois ombros, nos pés, no quadril e na cabeça
      const lado = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(suave ? 0.08 : 0.18);
      for (const h of [0.3, 0.9, 1.5]) for (const l of [0, 1, -1]) {
        rc.set(de.clone().setY(de.y + h).addScaledVector(lado, l), dir); rc.far = dist + (suave ? 0.08 : 0.3);
        if (rc.intersectObjects(perto(de, dist + 0.8), false).some((q) => !ehVidro(q.object) && !q.object.userData.doBoneco)) return true;
      }
      return false;
    };
    const ajustarOlho = () => {
      const t = teto(pe.x, pe.y + 0.3, pe.z);
      const livre = t ? t.distance + 0.3 : caixaLoft.max.y - pe.y;
      olho = Math.max(0.9, Math.min(1.6, livre * 0.62));
    };
    const pisoLivre = (x: number, z: number) => {
      // desce pelas superfícies viradas para cima com 1,9 m livres em cima; prefere a que tem teto (dentro de casa, não o telhado)
      let deY = caixaLoft.max.y + 1, primeiro: number | null = null;
      const ponto = new THREE.Vector3(x, 0, z);
      for (let n = 0; n < 10; n++) {
        rc.set(new THREE.Vector3(x, deY, z), BAIXO); rc.far = 60;
        const h = rc.intersectObjects(perto(ponto, 0.5), false).find((q) => q.face && q.face.normal.clone().transformDirection(q.object.matrixWorld).y > 0.5);
        if (!h) break;
        rc.set(h.point.clone().setY(h.point.y + 0.05), CIMA); rc.far = 1.9;
        if (!rc.intersectObjects(perto(ponto, 0.5), false).length) {
          if (primeiro === null) primeiro = h.point.y;
          rc.set(h.point.clone().setY(h.point.y + 0.05), CIMA); rc.far = 4.5;
          if (rc.intersectObjects(perto(ponto, 0.5), false).length) return h.point.y; // coberto
        }
        deY = h.point.y - 0.05;
      }
      return primeiro;
    };
    // ponto de partida: no nível de piso mais comum, onde há mais espaço livre em volta (o meio do maior cômodo)
    const partida = () => {
      const ent = ENTRADA[arquivo];
      if (ent) {
        const y = pisoLivre(ent.pe[0], ent.pe[1]);
        if (y !== null) {
          pe.set(ent.pe[0], y, ent.pe[1]); ajustarOlho();
          const dx = ent.olha[0] - ent.pe[0], dz = ent.olha[1] - ent.pe[1];
          yaw = Math.atan2(-dx, -dz); // dir = (-sin yaw, 0, -cos yaw)
          return;
        }
      }
      const c = caixaLoft.getCenter(new THREE.Vector3()), s = caixaLoft.getSize(new THREE.Vector3());
      const cand: THREE.Vector3[] = [];
      for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
        const x = c.x + (i / 7) * s.x * 0.47, z = c.z + (j / 7) * s.z * 0.47, y = pisoLivre(x, z);
        if (y !== null) cand.push(new THREE.Vector3(x, y, z));
      }
      // começa sob um teto (dentro de casa), não no terraço ou no jardim, se houver pontos cobertos
      // com folga em volta (não encostado em balcão, mesa ou parede)
      const folgados = cand.filter((q) => [0, 1, 2, 3, 4, 5, 6, 7].every((k) => {
        const ang = (k / 8) * Math.PI * 2; rc.set(q.clone().setY(q.y + 0.9), new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang))); rc.far = 0.5;
        return !rc.intersectObjects(perto(q, 1), false).length;
      }));
      if (folgados.length >= 3) cand.splice(0, cand.length, ...folgados);
      const cobertos = cand.filter((q) => { const t = teto(q.x, q.y + 0.3, q.z); return !!t && t.distance < 4.5; });
      if (cobertos.length >= 3) cand.splice(0, cand.length, ...cobertos);
      const conta = new Map<number, number>();
      for (const q of cand) { const k = Math.round(q.y * 5); conta.set(k, (conta.get(k) ?? 0) + 1); }
      const nivel = [...conta.entries()].sort((x, y) => y[1] - x[1])[0]?.[0] ?? 0;
      let melhor: THREE.Vector3 | null = null, nota = -1;
      for (const q of cand) {
        if (Math.abs(Math.round(q.y * 5) - nivel) > 1) continue;
        let soma = 0;
        for (let k = 0; k < 8; k++) {
          const ang = (k / 8) * Math.PI * 2; rc.set(q.clone().setY(q.y + 1.2), new THREE.Vector3(Math.sin(ang), 0, Math.cos(ang))); rc.far = 5;
          soma += rc.intersectObjects(perto(q, 5.2), false)[0]?.distance ?? 5;
        }
        if (soma > nota) { nota = soma; melhor = q; }
      }
      pe.copy(melhor ?? new THREE.Vector3(c.x, caixaLoft.min.y, c.z));
      ajustarOlho();
      // olha para o lado mais aberto (o mais longe até a primeira parede)
      let longe = -1;
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2, dir = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
        rc.set(pe.clone().setY(pe.y + olho), dir); rc.far = 60;
        const d = rc.intersectObjects(perto(pe, 8), false)[0]?.distance ?? 60;
        if (d > longe) { longe = d; yaw = a; }
      }
    };
    const porCamera = () => {
      if (noOculos || !boneco) {
        // primeira pessoa: os olhos do personagem
        if (sentado) cam.position.set(sentado.x, sentado.y + 0.75, sentado.z);
        else cam.position.set(pe.x, pe.y + (agachado ? Math.min(olho, 1.0) : olho) + salto, pe.z);
        cam.rotation.set(pitch, yaw, 0, "YXZ");
      } else {
        // terceira pessoa: atrás e um pouco acima do personagem; não atravessa parede
        const base = deitado && sentado ? sentado : (ondeSentado ?? pe), cab = new THREE.Vector3(base.x, deitado && sentado ? sentado.y + 0.9 : pe.y + (sentado ? 1.1 : 1.5), base.z);
        const atras = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
        const desejada = cab.clone().addScaledVector(atras, 2.3 * Math.cos(pitch * 0.6)).add(new THREE.Vector3(0, 0.35 - Math.sin(pitch) * 1.4, 0));
        const dir = desejada.clone().sub(cab), dist = dir.length(); dir.normalize();
        rc.set(cab, dir); rc.far = dist;
        const h = rc.intersectObjects(perto(cab, 3), false).find((q) => !ehVidro(q.object));
        cam.position.copy(h ? cab.clone().addScaledVector(dir, Math.max(0.3, h.distance - 0.2)) : desejada);
        cam.lookAt(cab.x - atras.x * 0.8, cab.y - 0.15 + Math.sin(pitch) * 0.8, cab.z - atras.z * 0.8);
      }
      if (boneco) { boneco.visible = andando && !noOculos; boneco.position.copy(ondeSentado ?? pe); boneco.rotation.y = rumo; }
      desenhar();
    };
    let suave = false; // seguindo uma rota já calculada (o mapa já tem a margem): colisão mais leve
    const mover = (dir: THREE.Vector3, dist: number) => {
      // tenta reto; se bater, desliza ao longo dos eixos
      for (const d of [dir, new THREE.Vector3(dir.x, 0, 0), new THREE.Vector3(0, 0, dir.z)]) {
        if (d.lengthSq() < 1e-4) continue;
        const u = d.clone().normalize(), passo = dist * d.length();
        if (bate(pe, u, passo)) continue;
        const novo = pe.clone().addScaledVector(u, passo);
        const h = piso(novo.x, novo.z, pe.y + 0.5);
        if (!h || pe.y - h.point.y > 0.6) continue; // sem chão (vão) ou degrau grande para baixo
        if (h.point.y - pe.y > (galeria ? 0.5 : 0.2) + salto) continue; // móvel (sofá, mesinha, cama): não sobe, contorna; na galeria sobe o degrau do jardim (50 cm, mais o pulo)
        // o espaço do corpo (centro e 4 pontos a 22 cm): olhando de cima, não pode haver nada entre 15 cm e 1,75 m do chão
        let livre = true;
        const fr = u.clone().multiplyScalar(0.3), la = new THREE.Vector3(-u.z, 0, u.x).multiplyScalar(0.16);
        const pontos: [number, number][] = suave ? [[0, 0], [u.x * 0.12, u.z * 0.12]] : [[0, 0], [0.18, 0], [-0.18, 0], [0, 0.18], [0, -0.18], [fr.x, fr.z], [fr.x + la.x, fr.z + la.z], [fr.x - la.x, fr.z - la.z]];
        for (const [ox, oz] of pontos) {
          rc.set(new THREE.Vector3(novo.x + ox, h.point.y + 1.75, novo.z + oz), BAIXO); rc.far = 1.6;
          const q = rc.intersectObjects(perto(novo, 0.6), false).find((x) => !ehVidro(x.object) && !x.object.userData.doBoneco);
          if (q && q.point.y - h.point.y > 0.15) { livre = false; break; }
        }
        if (!livre) continue;
        novo.y = h.point.y; pe.copy(novo); ajustarOlho(); return true;
      }
      return false;
    };

    let tampaCorte: THREE.Object3D | null = null, corteMaquete = 2.4;
    const galeria = arquivo.startsWith("galerias/");
    const porModo = (m: "maquete" | "dentro") => {
      if (tampaCorte) { tampaCorte.visible = m === "maquete"; tampaCorte.position.y = corteMaquete - 0.005; }
      const c = caixaLoft.getCenter(new THREE.Vector3()), s = caixaLoft.getSize(new THREE.Vector3());
      andando = m === "dentro"; ctl.enabled = !andando; destino = null;
      if (m === "maquete") {
        renderer.clippingPlanes = []; corte.constant = corteMaquete; // corte por material: as esculturas ficam inteiras
        const r = Math.max(s.x, s.z);
        ctl.target.set(c.x, caixaLoft.min.y + 0.8, c.z);
        cam.position.set(c.x + r * 0.2, caixaLoft.min.y + r * 0.6 + 1.5, c.z + r * 0.45);
        ctl.minDistance = 2; ctl.maxDistance = r * 2.5; ctl.maxPolarAngle = Math.PI * 0.45; ctl.enablePan = true;
        ctl.update();
      } else {
        renderer.clippingPlanes = []; corte.constant = 1e6; // por dentro: nada cortado
        if (pe.lengthSq() === 0) partida();
        pitch = 0; rumo = yaw + Math.PI; porCamera();
        // carrega o personagem uma vez só (cliques repetidos enquanto carrega não criam outro)
      }
      desenhar();
    };
    const tela = renderer.domElement;
    let baixo: { x: number; y: number } | null = null, arrastou = false;
    const raioTela = (e: PointerEvent) => { const r = tela.getBoundingClientRect(); rc.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam); rc.far = 60; };
    let baixoMaq: { x: number; y: number } | null = null;
    const numeroObra = (o: THREE.Object3D) => /^sculpture[._]?(\d+)$/.exec(o.name)?.[1];
    // a obra aberta e de onde você veio (maquete ou caminhando): ao fechar os números, volta para lá
    let obraAtual: THREE.Object3D | null = null, origemObra: "maquete" | "dentro" = "dentro";
    // em pé de frente para a obra, a ~2,6 m, olhando para ela (a frente é o lado da entrada da galeria)
    const frenteDaObra = (so: THREE.Object3D) => {
      const cx = new THREE.Box3().setFromObject(so), c = cx.getCenter(new THREE.Vector3());
      const ent = ENTRADA[arquivo], d = (ent ? new THREE.Vector3(ent.pe[0], 0, ent.pe[1]) : c.clone().add(new THREE.Vector3(1, 0, 0))).sub(c).setY(0).normalize();
      const dist = Math.max(2.2, cx.getSize(new THREE.Vector3()).y * 1.1);
      pe.set(c.x + d.x * dist, cx.min.y, c.z + d.z * dist); yaw = Math.atan2(d.x, d.z); pitch = 0.05; sentado = null;
      dirFoco.copy(d);
    };
    const abrirObra = (so: THREE.Object3D, origem: "maquete" | "dentro") => {
      obraAtual = so; origemObra = origem;
      if (origem === "maquete") { frenteDaObra(so); porCamera(); }
      else { const c = new THREE.Box3().setFromObject(so).getCenter(new THREE.Vector3()); dirFoco.copy(pe).sub(c).setY(0).normalize(); }
      // passeio: a câmera roda em volta da obra, aproximando e afastando; depois vêm os conceitos
      const cx = new THREE.Box3().setFromObject(so), cc = cx.getCenter(new THREE.Vector3()), tam = cx.getSize(new THREE.Vector3());
      passeio = { c: cc, h: tam.y, r: Math.max(tam.x, tam.z, tam.y * 0.6), az0: Math.atan2(dirFoco.x, dirFoco.z), t0: performance.now(), n: numeroObra(so)! };
      foco = null; fimPasseio();
    };
    const fimPasseio = () => { if (!passeio) return; const n = passeio.n; passeio = null; setObraAberta(n); };
    // número preso na obra: pode ser arrastado para outro lugar da peça
    let marcaArrastada: THREE.Sprite | null = null;
    tela.addEventListener("pointerdown", (e) => {
      // obra aberta: a sala escurece aos poucos; ao fechar, volta a clarear
      const alvoEsc = obraAtual && (foco || passeio) ? 0.28 : 1;
      if (Math.abs(escuro - alvoEsc) > 0.005) {
        escuro += (alvoEsc - escuro) * 0.08;
        if (!fundo) { fundo = []; cena.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; if (!m || !m.color || o.type === "Sprite") return; let q: THREE.Object3D | null = o; while (q && !numeroObra(q)) q = q.parent; if (!q) fundo!.push({ m, c: m.color.clone() }); }); }
        for (const f of fundo) f.m.color.copy(f.c).multiplyScalar(escuro);
        precisa = true;
      }
      if (passeio) { baixo = null; baixoMaq = null; fimPasseio(); return; }
      if (!andando) { baixoMaq = { x: e.clientX, y: e.clientY }; return; } baixo = { x: e.clientX, y: e.clientY }; arrastou = false;
      if (marcas.length) { raioTela(e); marcaArrastada = (rc.intersectObjects(marcas, false)[0]?.object as THREE.Sprite) ?? null; }
    });
    // na obra: a rodinha aproxima e afasta
    tela.addEventListener("wheel", (e) => {
      if (!foco) return; e.preventDefault();
      const v = foco.ate.clone().sub(foco.olhar), o = foco.orb ?? { az: Math.atan2(v.x, v.z), el: Math.asin(Math.max(-1, Math.min(1, v.y / v.length()))), r: v.length() };
      foco.manual = true; foco.orb = { ...o, r: Math.max(0.35, Math.min(6, o.r * (e.deltaY > 0 ? 1.12 : 0.89))) };
    }, { passive: false });
    tela.addEventListener("pointermove", (e) => {
      if (!andando || !baixo || !e.buttons) return;
      const dx = e.clientX - baixo.x, dy = e.clientY - baixo.y; if (Math.hypot(dx, dy) > 4) arrastou = true;
      if (marcaArrastada) {
        if (!arrastou) return;
        // o número só anda sobre a obra: fora dela, fica onde estava
        raioTela(e); const hp = obraAtual ? rc.intersectObject(obraAtual, true)[0] : undefined;
        if (hp) { const n = hp.face ? hp.face.normal.clone().transformDirection(hp.object.matrixWorld) : new THREE.Vector3(); marcaArrastada.position.copy(hp.point).addScaledVector(n, 0.05); marcaArrastada.userData.ponto = hp.point.clone(); desenhar(); }
        return;
      }
      if (foco) {
        // na obra: arrastar gira em volta do ponto do conceito (a câmera continua mirando nele)
        const o = foco.orb ?? (() => { const v = foco.ate.clone().sub(foco.olhar); return { az: Math.atan2(v.x, v.z), el: Math.asin(Math.max(-1, Math.min(1, v.y / v.length()))), r: v.length() }; })();
        foco.manual = true; foco.orb = { az: o.az - dx * 0.006, el: Math.max(-1.2, Math.min(1.35, o.el + dy * 0.006)), r: o.r };
        baixo = { x: e.clientX, y: e.clientY }; return;
      }
      yaw -= dx * 0.004; pitch = Math.max(-1.3, Math.min(1.3, pitch - dy * 0.004)); baixo = { x: e.clientX, y: e.clientY }; porCamera();
    });
    tela.addEventListener("pointerup", (e) => {
      if (!andando) {
        // na maquete: clicar numa obra leva para a frente dela (caminhar) e abre os conceitos
        const b = baixoMaq; baixoMaq = null;
        if (!b || Math.hypot(e.clientX - b.x, e.clientY - b.y) > 5) return;
        raioTela(e); rc.far = 500;
        let so: THREE.Object3D | null = rc.intersectObjects(malhas, false)[0]?.object ?? null;
        while (so && !numeroObra(so)) so = so.parent;
        if (so && temConceitos.current(numeroObra(so)!)) { porModo("dentro"); setModo("dentro"); abrirObra(so, "maquete"); }
        return;
      }
      if (marcaArrastada && arrastou) {
        const p = marcaArrastada.userData.ponto as THREE.Vector3 | undefined;
        if (p) moverNumero.current(marcaArrastada.userData.indice as number, [+p.x.toFixed(3), +p.y.toFixed(3), +p.z.toFixed(3)]);
        marcaArrastada = null; baixo = null; return;
      }
      marcaArrastada = null;
      if (baixo && !arrastou) {
        const r = tela.getBoundingClientRect();
        rc.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam); rc.far = 60;
        // número na obra: vai direto ao conceito
        // escolhendo o lugar de um número: o clique na obra marca o ponto
        if (escolhaPonto.current) { const hp = obraAtual ? rc.intersectObject(obraAtual, true)[0] : undefined; if (hp) { escolhaPonto.current([+hp.point.x.toFixed(3), +hp.point.y.toFixed(3), +hp.point.z.toFixed(3)]); escolhaPonto.current = null; } baixo = null; return; }
        const mk = marcas.length ? rc.intersectObjects(marcas, false)[0] : undefined;
        if (mk) { pedirConceito.current(mk.object.userData.indice as number); baixo = null; return; }
        // com os números abertos, clicar fora da obra fecha
        if (foco && obraAtual) {
          let q: THREE.Object3D | null = rc.intersectObjects(malhas, false)[0]?.object ?? null;
          while (q && q !== obraAtual) q = q.parent;
          if (!q) fecharObraRef.current();
          baixo = null; return;
        }
        const h = rc.intersectObjects(malhas, false)[0];
        // porta: abre/fecha girando na dobradiça (o objeto "porta_N" tem a origem na dobradiça)
        let pc: THREE.Object3D | null = h ? h.object : null;
        while (pc && !/^portacorrer_/.test(pc.name)) pc = pc.parent;
        const vidro = h && !pc && ehVidro(h.object) ? h.object : null;
        const correr = pc ?? (vidro && (() => { const t = new THREE.Box3().setFromObject(vidro).getSize(new THREE.Vector3()); return t.y > 1.6 && Math.max(t.x, t.z) > 0.5 && Math.max(t.x, t.z) < 2.2 && Math.min(t.x, t.z) < 0.12; })() ? vidro : null);
        if (h && correr && h.distance < 4) {
          const u = correr.userData as { base?: THREE.Vector3; aberta?: boolean; mover?: THREE.Vector3; alvoP?: THREE.Vector3 };
          if (!u.base) {
            u.base = correr.position.clone();
            const t = new THREE.Box3().setFromObject(correr).getSize(new THREE.Vector3());
            // desliza ao longo do comprimento, quase a largura toda (no espaço do pai)
            const dirMundo = t.x >= t.z ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
            const pai = correr.parent!; const q = pai.getWorldQuaternion(new THREE.Quaternion()).invert();
            const esc = pai.getWorldScale(new THREE.Vector3());
            u.mover = dirMundo.applyQuaternion(q).multiplyScalar((Math.max(t.x, t.z) * 0.92) / Math.max(1e-6, esc.x));
          }
          u.aberta = !u.aberta; u.alvoP = u.aberta ? u.base.clone().add(u.mover!) : u.base.clone();
          (u as { t0?: number }).t0 = undefined; deslizando.add(correr); baixo = null; return;
        }
        // obra (sculpture.N): abre os conceitos dela
        let so: THREE.Object3D | null = h ? h.object : null;
        // o carregador tira o ponto dos nomes: "sculpture.100" chega como "sculpture100"
        const numObra = (o: THREE.Object3D) => /^sculpture[._]?(\d+)$/.exec(o.name)?.[1];
        while (so && !numObra(so)) so = so.parent;
        if (h && so && h.distance < 10 && temConceitos.current(numObra(so)!)) { abrirObra(so, "dentro"); baixo = null; return; }
        let pt: THREE.Object3D | null = h ? h.object : null;
        while (pt && !/^porta_/.test(pt.name)) pt = pt.parent;
        if (h && pt && h.distance < 3.5) { alternarPorta(pt); baixo = null; return; }
        if (h) {
          const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : CIMA;
          const altura = h.point.y - pe.y, perto = h.point.clone().sub(pe).setY(0).length();
          // assento: superfície de cima, na altura de sentar (0,3 a 0,7 m do chão) e ao alcance
          if (n.y > 0.7 && altura > 0.3 && altura < 0.75 && perto < 4) { const cm = cama(h.point); if (cm) deitar(cm); else sentar(h.point.clone()); }
          else if (!sentado && !ocupado) irAte(h.point.clone());
        }
      }
      baixo = null;
    });
    const tecla = (e: KeyboardEvent, on: boolean) => {
      if (!andando || foco || leitorAberto.current) return;
      const k = e.key.toLowerCase();
      if (on && (k === "c" || k === "control")) { e.preventDefault(); agachado = !agachado; porCamera(); return; }
      // espaço: pula (só com os pés no chão)
      if (e.code === "Space") { e.preventDefault(); if (on && !sentado && salto === 0) vSalto = 3.6; return; }
      // PgUp olha para cima, PgDn olha para baixo
      if (e.key === "PageUp" || e.key === "PageDown") { e.preventDefault(); if (on) teclas.add(e.key); else teclas.delete(e.key); return; }
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        e.preventDefault();
        if (on) { teclas.add(k); if (!k.startsWith("arrow")) destino = null; if (sentado && !ocupado && !k.startsWith("arrow")) levantar(); } else teclas.delete(k);
      }
    };
    // na obra: ↑ ↓ sobem e descem a câmera, para alcançar qualquer número
    const sobe = (e: KeyboardEvent) => {
      if (!foco || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return; e.preventDefault();
      const d = e.key === "ArrowUp" ? 0.2 : -0.2; foco.olhar.y += d; foco.ate.y += d; foco.deOlhar.copy(foco.olhar); foco.de.copy(foco.ate); foco.t0 = 0; precisa = true;
    };
    window.addEventListener("keydown", sobe, true);
    const kd = (e: KeyboardEvent) => tecla(e, true), ku = (e: KeyboardEvent) => tecla(e, false);
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    const portasAnimando = new Set<THREE.Object3D>();
    function alternarPorta(pt: THREE.Object3D) {
      const u = pt.userData as { base?: number; aberta?: boolean; alvo?: number; t0?: number };
      if (u.base === undefined) u.base = pt.rotation.y;
      if (u.aberta) { u.alvo = u.base; u.aberta = false; }
      else {
        // gira para o lado de lá: testa os dois sentidos e fica com o que deixa a folha mais longe de quem abre
        const centroCom = (r: number) => { const ant = pt.rotation.y; pt.rotation.y = r; pt.updateMatrixWorld(true); const c = new THREE.Box3().setFromObject(pt).getCenter(new THREE.Vector3()); pt.rotation.y = ant; pt.updateMatrixWorld(true); return c.setY(pe.y); };
        const a1 = u.base + Math.PI / 2, a2 = u.base - Math.PI / 2;
        u.alvo = centroCom(a1).distanceTo(pe) >= centroCom(a2).distanceTo(pe) ? a1 : a2; u.aberta = true;
      }
      u.t0 = undefined; portasAnimando.add(pt);
    }
    const deslizando = new Set<THREE.Object3D>();
    let chegada: ((ok: boolean) => void) | null = null;
    // --- mapa de caminhada (grade de 10 cm): onde o corpo cabe; paredes e móveis bloqueiam; portas são passagem
    const NAV = 0.1;
    let nav: { x0: number; z0: number; nx: number; nz: number; livre: Uint8Array; porta: Uint8Array; y: number } | null = null;
    const portasDoLoft = () => { const l = new Set<THREE.Object3D>(); for (const m of moveis) { let q: THREE.Object3D | null = m; while (q && !/^porta/.test(q.name)) q = q.parent; if (q) l.add(q); } return [...l]; };
    const mapear = () => {
      const x0 = caixaLoft.min.x, z0 = caixaLoft.min.z, nx = Math.ceil((caixaLoft.max.x - x0) / NAV), nz = Math.ceil((caixaLoft.max.z - z0) / NAV);
      const bloq = new Uint8Array(nx * nz), porta = new Uint8Array(nx * nz), y = pe.y;
      // porta fechada é passagem (ele abre); porta aberta é obstáculo onde a folha está
      const ehPorta = (o: THREE.Object3D) => { if (!moveis.includes(o)) return false; let q: THREE.Object3D | null = o; while (q && !/^porta/.test(q.name)) q = q.parent; return !(q?.userData as { aberta?: boolean } | undefined)?.aberta; };
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x = x0 + (i + 0.5) * NAV, z = z0 + (j + 0.5) * NAV, p = new THREE.Vector3(x, y + 1.75, z);
        rc.set(p, BAIXO); rc.far = 2.1;
        const hs = rc.intersectObjects(perto(p, 0.3), false).filter((q) => !ehVidro(q.object) && !q.object.userData.doBoneco);
        const obst = hs.find((q) => q.point.y - y > 0.15 && q.point.y - y < 1.75);
        const chao = hs.find((q) => Math.abs(q.point.y - y) <= 0.25);
        if (obst && ehPorta(obst.object)) porta[i * nz + j] = 1;
        else if (obst || !chao) bloq[i * nz + j] = 1;
      }
      // margem do corpo: ~12 cm em volta de tudo que bloqueia (dá para circular perto dos móveis)
      const livre = new Uint8Array(nx * nz), R = 1;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        let ok = 1;
        for (let a = -R; a <= R && ok; a++) for (let b = -R; b <= R; b++) {
          const ii = i + a, jj = j + b;
          if (a * a + b * b > R * R + 1) continue; // (R=1: a cruz e as diagonais)
          if (ii < 0 || jj < 0 || ii >= nx || jj >= nz || bloq[ii * nz + jj]) { ok = 0; break; }
        }
        livre[i * nz + j] = ok || porta[i * nz + j] ? 1 : 0;
      }
      // vão das portas: um corredor reto atravessando cada porta (largura da folha, 60 cm para cada lado) é passagem
      for (const pt of portasDoLoft()) {
        const u = pt.userData as { aberta?: boolean; base?: number };
        const rotAntes = pt.rotation.y; if (u.base !== undefined) { pt.rotation.y = u.base; pt.updateMatrixWorld(true); }
        const bx = new THREE.Box3().setFromObject(pt); pt.rotation.y = rotAntes; pt.updateMatrixWorld(true);
        const t = bx.getSize(new THREE.Vector3()), c0 = bx.getCenter(new THREE.Vector3()), aoX = t.x >= t.z;
        const meia = Math.max(t.x, t.z) / 2 - 0.08;
        for (let al = -meia; al <= meia; al += NAV / 2) for (let pr = -0.6; pr <= 0.6; pr += NAV / 2) {
          const x = c0.x + (aoX ? al : pr), z = c0.z + (aoX ? pr : al);
          const i = Math.floor((x - x0) / NAV), j = Math.floor((z - z0) / NAV);
          if (i >= 0 && j >= 0 && i < nx && j < nz) { livre[i * nz + j] = 1; porta[i * nz + j] = porta[i * nz + j] || (Math.abs(pr) < 0.06 ? 1 : 0); }
        }
      }
      nav = { x0, z0, nx, nz, livre, porta, y };
    };
    const celula = (p: THREE.Vector3) => nav ? [Math.floor((p.x - nav.x0) / NAV), Math.floor((p.z - nav.z0) / NAV)] as [number, number] : [0, 0] as [number, number];
    const caminho = (de: THREE.Vector3, ate: THREE.Vector3): THREE.Vector3[] | null => {
      if (!nav) mapear();
      const N = nav!, { nx, nz, livre } = N;
      const ok = (i: number, j: number) => i >= 0 && j >= 0 && i < nx && j < nz && livre[i * nz + j] === 1;
      const maisPerto = (c: [number, number]) => {
        if (ok(c[0], c[1])) return c;
        for (let r = 1; r <= 8; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && ok(c[0] + a, c[1] + b)) return [c[0] + a, c[1] + b] as [number, number];
        return null;
      };
      const ini = maisPerto(celula(de)), fim = maisPerto(celula(ate));
      if (!ini || !fim) return null;
      // A* em 8 direções
      const id = (i: number, j: number) => i * nz + j, G = new Float32Array(nx * nz).fill(Infinity), veio = new Int32Array(nx * nz).fill(-1);
      // fila de prioridade (heap binário) pelo custo estimado
      const hf: number[] = [], hi: number[] = [];
      const pushH = (f: number, c: number) => { hf.push(f); hi.push(c); let k = hf.length - 1; while (k > 0) { const pp = (k - 1) >> 1; if (hf[pp] <= hf[k]) break; [hf[pp], hf[k]] = [hf[k], hf[pp]]; [hi[pp], hi[k]] = [hi[k], hi[pp]]; k = pp; } };
      const popH = () => { const c = hi[0]; const lf = hf.pop()!, li = hi.pop()!; if (hf.length) { hf[0] = lf; hi[0] = li; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < hf.length && hf[l] < hf[m]) m = l; if (r < hf.length && hf[r] < hf[m]) m = r; if (m === k) break; [hf[m], hf[k]] = [hf[k], hf[m]]; [hi[m], hi[k]] = [hi[k], hi[m]]; k = m; } } return c; };
      G[id(ini[0], ini[1])] = 0; pushH(0, id(ini[0], ini[1]));
      const H = (i: number, j: number) => Math.hypot(i - fim[0], j - fim[1]);
      let achou = false, voltas = 0;
      const fechado = new Uint8Array(nx * nz);
      while (hf.length && voltas++ < 400000) {
        const cc = popH(); if (fechado[cc]) continue; fechado[cc] = 1;
        const i = Math.floor(cc / nz), j = cc % nz;
        if (i === fim[0] && j === fim[1]) { achou = true; break; }
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
          const ii = i + a, jj = j + b; if (!ok(ii, jj)) continue;
          if (a && b && (!ok(i + a, j) || !ok(i, j + b))) continue; // não corta quina
          const g = G[id(i, j)] + (a && b ? 1.414 : 1);
          if (g < G[id(ii, jj)]) { G[id(ii, jj)] = g; veio[id(ii, jj)] = id(i, j); pushH(g + H(ii, jj), id(ii, jj)); }
        }
      }
      if (!achou) return null;
      const cel: [number, number][] = []; for (let c = id(fim[0], fim[1]); c !== -1; c = veio[c]) cel.push([Math.floor(c / nz), c % nz]);
      cel.reverse();
      // encurta: pula pontos enquanto a linha reta entre eles só passa por células livres
      const reta = (a: [number, number], b: [number, number]) => {
        const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2);
        for (let k = 0; k <= n; k++) { const t = k / Math.max(1, n); if (!ok(Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t))) return false; }
        return true;
      };
      const pts: [number, number][] = [cel[0]]; let k = 0;
      while (k < cel.length - 1) { let m = cel.length - 1; while (m > k + 1 && !reta(cel[k], cel[m])) m--; pts.push(cel[m]); k = m; }
      return pts.slice(1).map(([i, j]) => new THREE.Vector3(N.x0 + (i + 0.5) * NAV, pe.y, N.z0 + (j + 0.5) * NAV));
    };
    let rota: THREE.Vector3[] = [];
    const irAte = (alvo: THREE.Vector3) => new Promise<boolean>((ok) => {
      const r = caminho(pe, alvo);
      if (!r || !r.length) { ok(false); return; }
      // o último ponto é o alvo de verdade, se ele estiver livre; senão, a célula livre mais perto
      rota = r; destino = rota.shift()!; chegada = ok;
    });
    // de que lado fica o encosto do assento (a parede/encosto mais perto, na altura das costas)
    const encosto = (assento: THREE.Vector3) => {
      let melhor: THREE.Vector3 | null = null, dm = 0.8;
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2, d = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
        rc.set(assento.clone().setY(assento.y + 0.35), d); rc.far = 0.8;
        const h = rc.intersectObjects(perto(assento, 1.2), false).find((q) => !q.object.userData.doBoneco);
        if (h && h.distance < dm) { dm = h.distance; melhor = d; }
      }
      return melhor;
    };
    let ondeSentado: THREE.Vector3 | null = null, antesDeSentar: THREE.Vector3 | null = null;
    let frenteLivre = true, frenteAssento = new THREE.Vector3(0, 0, 1), assentoAtual = new THREE.Vector3();
    let cabeFn: ((q: THREE.Vector3) => boolean) | null = null;
    // encaixa o corpo na cadeira: o quadril fica sobre o centro do assento, 10 cm acima dele
    const encaixar = (assento: THREE.Vector3) => {
      if (!boneco || !quadril || !ondeSentado || !mixerB) return;
      mixerB.update(0); boneco.position.copy(ondeSentado); boneco.updateMatrixWorld(true);
      const q = quadril.getWorldPosition(new THREE.Vector3());
      ondeSentado.x += assento.x - q.x; ondeSentado.z += assento.z - q.z; ondeSentado.y += assento.y + 0.1 - q.y;
      porCamera();
    };
    async function sentar(assento: THREE.Vector3) {
      if (ocupado) return; ocupado = true;
      const costas = encosto(assento) ?? pe.clone().sub(assento).setY(0).normalize().negate();
      const frente = costas.clone().negate();
      // o corpo cabe ali? (de cima: nada entre 15 cm e 1,75 m do chão, no centro e a 22 cm em volta)
      const cabe = (q: THREE.Vector3) => [[0, 0], [0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]].every(([ox, oz]) => {
        rc.set(new THREE.Vector3(q.x + ox, pe.y + 1.75, q.z + oz), BAIXO); rc.far = 1.6;
        const h = rc.intersectObjects(perto(q, 0.6), false).find((x) => !ehVidro(x.object) && !x.object.userData.doBoneco);
        return !h || h.point.y - pe.y <= 0.15;
      });
      // em pé na frente do assento, no ponto livre mais perto (cadeira encostada na mesa pode não ter espaço)
      let emPe: THREE.Vector3 | null = null;
      for (const d of [0.5, 0.45, 0.4, 0.35]) { const q = assento.clone().addScaledVector(frente, d).setY(pe.y); if (cabe(q)) { emPe = q; break; } }
      rumo = Math.atan2(frente.x, frente.z);
      frenteLivre = !!emPe; frenteAssento = frente.clone(); assentoAtual = assento.clone(); cabeFn = cabe;
      if (!emPe) {
        // sem espaço na frente: chega pelo lado livre mais perto e senta direto (a vista sentado é em primeira pessoa)
        let lado: THREE.Vector3 | null = null, dm = 1e9;
        for (let k = 0; k < 16; k++) for (const r of [0.6, 0.8, 1.0]) {
          const a = (k / 16) * Math.PI * 2, q = assento.clone().add(new THREE.Vector3(Math.sin(a) * r, 0, Math.cos(a) * r)).setY(pe.y);
          if (cabe(q)) { const dd = q.distanceTo(pe); if (dd < dm) { dm = dd; lado = q; } }
        }
        if (lado) { ocupado = false; const foi = await irAte(lado); ocupado = true; if (!foi) { ocupado = false; return; } }
        antesDeSentar = pe.clone();
        ondeSentado = assento.clone().addScaledVector(frente, 0.42).setY(pe.y); // pés sob a mesa, quadril no assento
        sentado = assento; yaw = rumo + Math.PI; pitch = -0.1; tocarB("Sitting Idle", "sempre", 0.01); porCamera();
        setTimeout(() => encaixar(assento), 60);
        ocupado = false; return;
      }
      ocupado = false; const chegou = await irAte(emPe); ocupado = true;
      if (!chegou) { ocupado = false; return; } // sem caminho até a cadeira: não vai
      antesDeSentar = pe.clone();
      // em pé na frente do assento, de costas para o encosto; a animação leva o corpo até o assento
      ondeSentado = pe.clone();
      sentado = assento; porCamera(); if (boneco) boneco.visible = true;
      await esperarB("Sitting");
      yaw = rumo + Math.PI; pitch = -0.1; tocarB("Sitting Idle"); porCamera();
      setTimeout(() => encaixar(assento), 350);
      ocupado = false;
    }
    // --- cama: superfície longa e larga na altura de cama (só ali ele deita; cadeira, banco e poltrona: só senta)
    let deitado = false;
    const cama = (p: THREE.Vector3) => {
      const alt = p.y, cel: [number, number][] = [];
      for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++) {
        const x = p.x + i * 0.1, z = p.z + j * 0.1;
        rc.set(new THREE.Vector3(x, alt + 0.4, z), BAIXO); rc.far = 0.5;
        const h = rc.intersectObjects(perto(new THREE.Vector3(x, 0, z), 0.5), false)[0];
        if (h && Math.abs(h.point.y - alt) < 0.08) cel.push([x, z]);
      }
      if (cel.length < 100) return null;
      // eixos principais da superfície (comprimento e largura)
      const mx = cel.reduce((a, c) => a + c[0], 0) / cel.length, mz = cel.reduce((a, c) => a + c[1], 0) / cel.length;
      let sxx = 0, szz = 0, sxz = 0; for (const [x, z] of cel) { sxx += (x - mx) ** 2; szz += (z - mz) ** 2; sxz += (x - mx) * (z - mz); }
      const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz), ax = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang)), lx = new THREE.Vector3(-ax.z, 0, ax.x);
      let c0 = 1e9, c1 = -1e9, l0 = 1e9, l1 = -1e9;
      for (const [x, z] of cel) { const c = (x - mx) * ax.x + (z - mz) * ax.z, l = (x - mx) * lx.x + (z - mz) * lx.z; c0 = Math.min(c0, c); c1 = Math.max(c1, c); l0 = Math.min(l0, l); l1 = Math.max(l1, l); }
      const comp = c1 - c0, larg = l1 - l0;
      if (comp < 1.7 || larg < 0.8) return null;
      const centro = new THREE.Vector3(mx + ax.x * (c0 + c1) / 2 + lx.x * (l0 + l1) / 2, alt, mz + ax.z * (c0 + c1) / 2 + lx.z * (l0 + l1) / 2);
      // cabeceira: das quatro direções das paredes, a que tem algo mais alto encostado mais perto (camas seguem as paredes)
      let cabeceira = new THREE.Vector3(1, 0, 0), dmin = 1e9;
      for (const d of [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)]) {
        rc.set(centro.clone().setY(alt + 0.35), d); rc.far = Math.max(comp, larg) / 2 + 0.4;
        const h = rc.intersectObjects(perto(centro, 2), false)[0];
        if (h && h.distance < dmin) { dmin = h.distance; cabeceira = d; }
      }
      return { centro, cabeceira };
    };
    async function deitar(c: { centro: THREE.Vector3; cabeceira: THREE.Vector3 }) {
      if (ocupado) return; ocupado = true;
      // chega ao lado da cama, num ponto onde o corpo cabe
      const lado = new THREE.Vector3(-c.cabeceira.z, 0, c.cabeceira.x);
      antesDeSentar = null;
      for (const s of [1, -1]) for (const d of [0.75, 0.95, 1.15]) {
        if (antesDeSentar) break;
        const q = c.centro.clone().addScaledVector(lado, s * d).setY(pe.y);
        rc.set(q.clone().setY(pe.y + 1.75), BAIXO); rc.far = 1.6;
        const h = rc.intersectObjects(perto(q, 0.6), false)[0];
        if (!h || h.point.y - pe.y <= 0.15) { ocupado = false; const foi = await irAte(q); ocupado = true; if (!foi) { ocupado = false; return; } antesDeSentar = pe.clone(); break; }
      }
      if (!antesDeSentar) { ocupado = false; return; } // não há como chegar à cama: não deita
      await esperarB("Laying");
      tocarB("Laying Idle");
      ondeSentado = c.centro.clone().setY(pe.y); sentado = c.centro; deitado = true;
      // encaixa: quadril no centro do colchão e a cabeça para a cabeceira
      const encaixarDeitado = () => {
        if (!boneco || !quadril || !cabeca || !ondeSentado || !mixerB || !deitado) return;
        mixerB.update(0); boneco.position.copy(ondeSentado); boneco.updateMatrixWorld(true);
        const q = quadril.getWorldPosition(new THREE.Vector3()), k = cabeca.getWorldPosition(new THREE.Vector3());
        const atual = Math.atan2(k.x - q.x, k.z - q.z), quer = Math.atan2(c.cabeceira.x, c.cabeceira.z);
        rumo += quer - atual; boneco.rotation.y = rumo; boneco.updateMatrixWorld(true);
        const q2 = quadril.getWorldPosition(new THREE.Vector3());
        ondeSentado.x += c.centro.x - q2.x; ondeSentado.z += c.centro.z - q2.z; ondeSentado.y += c.centro.y + 0.12 - q2.y;
        porCamera();
      };
      setTimeout(encaixarDeitado, 600); setTimeout(encaixarDeitado, 1200);
      porCamera(); ocupado = false;
    }
    async function levantar() {
      if (!sentado || ocupado) return; ocupado = true;
      if (boneco) boneco.visible = true;
      if (deitado) { await esperarB("Getting Up"); deitado = false; }
      else if (!frenteLivre && cabeFn) {
        // algo na frente (mesa): levanta para o lugar livre mais perto, ao lado ou atrás da cadeira (nunca sobre a mesa)
        let melhor: THREE.Vector3 | null = null, dm = 1e9;
        for (let k = 0; k < 24; k++) for (const r of [0.55, 0.75, 0.95]) {
          const a = (k / 24) * Math.PI * 2, d = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
          if (d.dot(frenteAssento) > 0.5) continue; // não à frente
          const q = assentoAtual.clone().addScaledVector(d, r).setY(pe.y);
          if (cabeFn(q) && r < dm) { dm = r; melhor = q; }
        }
        sentado = null; ondeSentado = null; antesDeSentar = null;
        if (melhor) pe.copy(melhor);
        tocarB("idle", "sempre", 0.2); porCamera(); ocupado = false; return;
      } else await esperarB("Sit To Stand");
      sentado = null; ondeSentado = null; if (antesDeSentar) pe.copy(antesDeSentar); tocarB("idle"); porCamera(); ocupado = false;
    }
    const assentoPerto = (mesa: THREE.Vector3) => {
      // cadeira em volta da mesa: tampo plano entre 0,38 e 0,6 m do piso, até 1,4 m da mesa; a mais perto de quem joga
      let melhor: THREE.Vector3 | null = null, dm = 1e9;
      for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
        const x = mesa.x + i * 0.2, z = mesa.z + j * 0.2; if (Math.hypot(i * 0.2, j * 0.2) > 1.4) continue;
        rc.set(new THREE.Vector3(x, pe.y + 0.65, z), BAIXO); rc.far = 0.5;
        const h = rc.intersectObjects(perto(new THREE.Vector3(x, 0, z), 0.5), false)[0];
        if (!h || !h.face || h.face.normal.clone().transformDirection(h.object.matrixWorld).y < 0.9) continue;
        const alt = h.point.y - pe.y; if (alt < 0.38 || alt > 0.6) continue;
        const dd = h.point.distanceTo(pe); if (dd < dm) { dm = dd; melhor = h.point.clone(); }
      }
      return melhor;
    };
    async function porOculos() {
      if (!andando || !boneco) { abrirJogo(); return; }
      // senta numa cadeira da mesa, põe o óculos e entra na janela do jogo (primeira pessoa)
      if (!sentado) { const a = assentoPerto(pe.clone()); if (a) await sentar(a); }
      ocupado = true; const sent = sentado; sentado = null; porCamera();
      if (oculos) oculos.visible = true;
      await esperarB("putting on glasses");
      sentado = sent; noOculos = true; porCamera(); ocupado = false;
      abrirJogo();
    }
    async function tirarOculos(estrelas: number | null) {
      noOculos = false; ocupado = true; const sent = sentado; sentado = null; porCamera();
      await esperarB("taking off the glasses");
      if (oculos) oculos.visible = false;
      // reação ao resultado
      if (estrelas !== null) await esperarB(estrelas >= 2 ? (sent ? "Sitting Clap" : "Clapping") : "thoughtful head shake");
      sentado = sent; if (sent) tocarB("Sitting Idle"); else tocarB("idle"); porCamera(); ocupado = false;
    }
    sairRef.current = (e) => { tirarOculos(e).catch(() => {}); };
    let travadoDesde = 0;
    let ultimo = performance.now();
    const passo = () => {
      const agora = performance.now(), dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
      // porta abrindo/fechando: 0,9 s, acelera e freia suave (como uma porta de verdade)
      for (const pt of portasAnimando) {
        const u = pt.userData as { alvo: number; de?: number; t0?: number };
        if (u.t0 === undefined) { u.t0 = agora; u.de = pt.rotation.y; }
        const t = Math.min(1, (agora - u.t0) / 900), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        pt.rotation.y = u.de! + (u.alvo - u.de!) * e;
        if (t >= 1) { u.t0 = undefined; portasAnimando.delete(pt); }
        pt.updateMatrixWorld(true); desenhar();
      }
      for (const pc of deslizando) {
        const u = pc.userData as { alvoP: THREE.Vector3; deP?: THREE.Vector3; t0?: number };
        if (u.t0 === undefined) { u.t0 = agora; u.deP = pc.position.clone(); }
        const t = Math.min(1, (agora - u.t0) / 1000), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        pc.position.lerpVectors(u.deP!, u.alvoP, e);
        if (t >= 1) { u.t0 = undefined; deslizando.delete(pc); }
        pc.updateMatrixWorld(true); desenhar();
      }
      if (!andando) return;
      const frente = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), lado = new THREE.Vector3(-frente.z, 0, frente.x);
      const v = new THREE.Vector3();
      if (teclas.has("w")) v.add(frente);
      if (teclas.has("s")) v.sub(frente);
      if (teclas.has("d")) v.add(lado);
      if (teclas.has("a")) v.sub(lado);
      if (teclas.has("arrowleft")) { yaw += 1.8 * dt; porCamera(); }
      if (teclas.has("arrowright")) { yaw -= 1.8 * dt; porCamera(); }
      // seta para cima (ou PgUp) olha para cima; seta para baixo (ou PgDn) olha para baixo
      if (vSalto || salto) { salto += vSalto * dt; vSalto -= 9.8 * dt; if (salto <= 0) { salto = 0; vSalto = 0; } porCamera(); }
      if (teclas.has("PageUp") || teclas.has("arrowup")) { pitch = Math.min(1.3, pitch + 1.2 * dt); porCamera(); }
      if (teclas.has("PageDown") || teclas.has("arrowdown")) { pitch = Math.max(-1.3, pitch - 1.2 * dt); porCamera(); }
      if (destino) {
        const d = destino.clone().sub(pe).setY(0);
        if (d.length() < (rota.length ? 0.12 : 0.2)) destino = rota.length ? rota.shift()! : null;
        // porta fechada no caminho: para, abre (animação) e segue
        if (destino && boneco && !ocupado) for (const pt of portasDoLoft()) {
          const u = pt.userData as { aberta?: boolean };
          const c = new THREE.Box3().setFromObject(pt).getCenter(new THREE.Vector3()).setY(pe.y);
          if (!u.aberta && c.distanceTo(pe) < 0.9 && c.clone().sub(pe).dot(destino.clone().sub(pe)) > 0) {
            ocupado = true; rumo = Math.atan2(c.x - pe.x, c.z - pe.z);
            esperarB(c.clone().sub(pe).dot(new THREE.Vector3(Math.sin(rumo), 0, Math.cos(rumo))) > 0 ? "Open Door Outwards" : "Opening Door Inwards").then(() => { ocupado = false; });
            setTimeout(() => alternarPorta(pt), 500);
            break;
          }
        }
        if (destino && destino.clone().sub(pe).setY(0).length() < 0.05) destino = null;
        else {
          // vira devagar para onde vai
          const alvoYaw = Math.atan2(-d.x, -d.z); let dif = alvoYaw - yaw; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); yaw += dif * Math.min(1, dt * 6);
          v.copy(d.normalize());
        }
      }
      if (mixerB) { mixerB.update(dt); if (boneco?.visible || sentado || noOculos) desenhar(); }
      if (v.lengthSq() > 0 && !sentado && !ocupado) {
        const vn = v.clone().normalize();
        suave = !!destino && teclas.size === 0;
        const andou = mover(vn, 1.4 * dt);
        if (andou) travadoDesde = 0;
        else if (destino && rota.length && teclas.size === 0) {
          if (!travadoDesde) travadoDesde = agora;
          else if (agora - travadoDesde > 1500) {
            // travou (porta, objeto): recalcula o caminho até o fim da rota
            travadoDesde = 0; const fim = rota[rota.length - 1]; mapear(); const r = caminho(pe, fim);
            if (r && r.length) { rota = r; destino = rota.shift()!; } else { rota = []; destino = null; }
          }
        }
        if (!andou && !rota.length) destino = null;
        // o personagem vira suave para a direção em que anda
        const alvoR = Math.atan2(vn.x, vn.z); let dr = alvoR - rumo; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); rumo += dr * Math.min(1, dt * 10);
        tocarB(andou ? "walking" : "idle");
        if (chegada && destino === null) { const f = chegada; chegada = null; rota = []; f(true); }
        porCamera();
      } else if (!sentado && !ocupado && boneco) {
        tocarB("idle");
        if (chegada && destino === null) { const f = chegada; chegada = null; rota = []; f(true); }
      }
    };
    // painel aberto ao lado: a imagem desliza para a obra ficar livre na outra metade
    const deslocar = (px: number) => { const w = tela.clientWidth, h = tela.clientHeight; if (px) cam.setViewOffset(w, h, px, 0, w, h); else cam.clearViewOffset(); precisa = true; };
    // ponto sempre colado na superfície da obra (mesmo se a obra mudou de lugar depois de salvo)
    const naObra = (p: THREE.Vector3) => {
      if (!obraAtual) return p;
      const c = new THREE.Box3().setFromObject(obraAtual).getCenter(new THREE.Vector3()); c.y = p.y;
      const raios: [THREE.Vector3, THREE.Vector3][] = [[p.clone().addScaledVector(dirFoco, 3), dirFoco.clone().negate()]];
      const paraC = c.clone().sub(p); if (paraC.lengthSq() > 1e-6) { paraC.normalize(); raios.push([p.clone().addScaledVector(paraC, -3), paraC]); }
      let melhor: THREE.Vector3 | null = null, dm = Infinity; rc.far = 6;
      for (const [de, d] of raios) { rc.set(de, d); for (const h of rc.intersectObject(obraAtual, true)) { const dd = h.point.distanceTo(p); if (dd < dm) { dm = dd; melhor = h.point.clone(); } } }
      rc.far = Infinity; return melhor ?? p;
    };
    api.current = { deslocar, modo: porModo, centro: () => { if (!obraAtual) return undefined; const c = new THREE.Box3().setFromObject(obraAtual).getCenter(new THREE.Vector3()); return [c.x, c.y, c.z]; }, marcar: (lista, atual) => {
      limparMarcas();
      lista.forEach((m, k) => {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texNumero(m.numero, k === atual), depthTest: false, transparent: true }));
        // o número fica sempre sobre a peça: sem lugar escolhido, procura a superfície da obra na frente do ponto
        sp.position.copy(naObra(new THREE.Vector3(...m.ponto))).addScaledVector(dirFoco, 0.03);
        // tamanho fixo na tela: não cresce quando a câmera chega perto
        sp.material.sizeAttenuation = false; sp.scale.setScalar(k === atual ? 0.07 : 0.05); sp.renderOrder = 999; sp.userData.indice = k;
        cena.add(sp); marcas.push(sp);
      });
      desenhar();
    }, focar: (p, dist = 2) => {
      if (!p) {
        foco = null; limparMarcas();
        // fechou os números: volta à maquete (se veio de lá) ou fica de frente para a obra
        if (obraAtual && origemObra === "maquete") { obraAtual = null; porModo("maquete"); setModo("maquete"); desenhar(); return; }
        if (obraAtual) { frenteDaObra(obraAtual); obraAtual = null; } teclas.clear(); porCamera(); desenhar(); return; }
      const alvo = naObra(new THREE.Vector3(...p)), olhoDe = cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(2).add(cam.position);
      if (obraAtual) { const dd = dirFoco.clone().add(new THREE.Vector3(0, 0.12, 0)).normalize(); rc.set(alvo.clone().addScaledVector(dd, 8), dd.clone().negate()); rc.far = 8; const h = rc.intersectObject(obraAtual, true)[0]; rc.far = Infinity; if (h) dist = Math.max(dist, 8 - h.distance + 0.3); }
      foco = { de: cam.position.clone(), deOlhar: foco ? foco.olhar.clone() : olhoDe, ate: alvo.clone().addScaledVector(dirFoco, dist).add(new THREE.Vector3(0, dist * 0.12, 0)), olhar: alvo, t0: performance.now() };
    } };

    const urlGlb = arquivo.includes("/") ? `/${arquivo}.glb` : `/lofts/${arquivo}.glb`;
    // o arquivo só vale se começar com "glTF": se ainda não chegou (ao-vivo baixando, ou só o ponteiro do LFS), espera e tenta de novo
    const esperarArquivo = async () => {
      for (let n = 0; vivo; n++) {
        try {
          const r = await fetch(urlGlb + `?checar=${Date.now()}`, { cache: "no-store" });
          const leitor = r.body?.getReader(); const pedaco = leitor ? (await leitor.read()).value : undefined; leitor?.cancel().catch(() => {});
          if (r.ok && pedaco && pedaco.length >= 4 && String.fromCharCode(...pedaco.slice(0, 4)) === "glTF") return;
        } catch { /* tenta de novo */ }
        setEtapa("A galeria nova ainda está chegando. Aguarde, eu tento de novo sozinho…");
        await new Promise((ok) => setTimeout(ok, 8000));
      }
    };
    // se o arquivo trocar no meio (atualização chegando), espera e tenta de novo em vez de dar erro
    const carregarGlb = async (): Promise<Awaited<ReturnType<GLTFLoader["loadAsync"]>>> => {
      for (let n = 0; ; n++) {
        await esperarArquivo();
        try { return await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(urlGlb + (import.meta.env.DEV ? `?v=${Date.now()}` : ""), (e) => e.total && parte("loft", e.loaded / e.total)); }
        catch (e) { if (n >= 20 || !vivo) throw e; setEtapa("A galeria nova ainda está chegando. Aguarde, eu tento de novo sozinho…"); await new Promise((ok) => setTimeout(ok, 5000)); }
      }
    };
    carregarGlb().then(async (g) => {
      if (!vivo) return;
      // qualidade máxima: filtragem anisotrópica no máximo da placa em todas as texturas (nítidas vistas de lado)
      const aniso = renderer.capabilities.getMaxAnisotropy();
      g.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (!m) return;
        if ("envMapIntensity" in m) m.envMapIntensity = 0.5;
        // obra é maciça: os dois lados das faces aparecem, nunca dá para ver o oco por dentro
        for (let q: THREE.Object3D | null = o; q; q = q.parent) if (numeroObra(q)) { m.side = THREE.DoubleSide; if ("envMapIntensity" in m) m.envMapIntensity = 0.15; break; }
        // galeria com a luz do Cycles assada na textura: mostra a cor como está, sem tone mapping
        if ((m as unknown as THREE.MeshBasicMaterial).isMeshBasicMaterial) m.toneMapped = false;
        for (const t of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap, m.emissiveMap]) if (t) { t.anisotropy = aniso; t.needsUpdate = true; }
      });
      cena.add(g.scene);
      // céu panorâmico e cenário gigante (esferas de 100 m, prédios em volta) ficam fora da conta do loft
      caixaLoft = new THREE.Box3();
      g.scene.updateMatrixWorld(true);
      g.scene.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        // tampa do corte das galerias (o topo das paredes na maquete): não é chão nem parede
        // plantas e pedras do canteiro (instâncias): aparecem, mas não são obstáculo nem chão
        if ((o as THREE.InstancedMesh).isInstancedMesh) return;
        if (o.name === "tampa_corte") { tampaCorte = o; ((o as THREE.Mesh).material as THREE.Material).toneMapped = false; return; }
        const b = new THREE.Box3().setFromObject(o), t = b.getSize(new THREE.Vector3());
        if (Math.max(t.x, t.y, t.z) > 60) return;
        malhas.push(o); caixaLoft.union(b);
      });
      if (caixaLoft.isEmpty()) caixaLoft.setFromObject(g.scene);
      indexar();
      const alto = caixaLoft.max.y - caixaLoft.min.y;
      // apartamento de um andar: corta um pouco abaixo do teto; pé-direito alto ou dois andares: corta perto do topo
      corte.constant = caixaLoft.min.y + (CORTE[arquivo] ?? (alto < 3.6 ? Math.min(alto - 0.35, 2.4) : alto * 0.92));
      if (arquivo.startsWith("galerias/")) corte.constant = CORTE_GALERIA;
      else if (CORTE[arquivo] === undefined && alto >= 3.6) {
        // telhado: a superfície mais alta que cobre boa parte da planta; o corte fica logo abaixo dele (andares e mezaninos ficam)
        const c = caixaLoft.getCenter(new THREE.Vector3()), sz = caixaLoft.getSize(new THREE.Vector3()), topos: number[] = [];
        for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
          const x = c.x - sz.x * 0.45 + (i / 15) * sz.x * 0.9, z = c.z - sz.z * 0.45 + (j / 15) * sz.z * 0.9;
          rc.set(new THREE.Vector3(x, caixaLoft.max.y + 1, z), BAIXO); rc.far = sz.y + 2;
          const h = rc.intersectObjects(perto(new THREE.Vector3(x, 0, z), 0.5), false)[0]; if (h) topos.push(h.point.y);
        }
        topos.sort((a, b) => b - a);
        if (topos.length > 20) {
          const alto25 = topos[Math.floor(topos.length * 0.25)];
          if (alto25 - caixaLoft.min.y > 2.6) corte.constant = Math.min(corte.constant, alto25 - 0.25);
        }
      }
      corteMaquete = corte.constant;
      g.scene.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh || /^sculpture/.test(o.name)) return;
        for (const m of ([] as THREE.Material[]).concat((o as THREE.Mesh).material)) m.clippingPlanes = [corte];
      });
      parte("loft", 1); parte("fbx", 1); parte("mov", 1); setEtapa("Preparando o caminho");
      // sem personagem: você anda em primeira pessoa (os seus olhos). Antes de entrar: ponto de partida e mapa de caminhada
      partida();
      if (!vivo) return;
      setEtapa("Montando o mapa de caminhada"); await new Promise((r) => setTimeout(r, 30));
      mapear(); parte("resto", 1);
      if (boneco) boneco.visible = false;
      porModo("maquete");
      if (import.meta.env.DEV) Object.assign(window, { __loft: { caminho, mapear, nav: () => nav, sentar, levantar, cama, deitar, assentoPerto, boneco: () => boneco, oculos: () => oculos, porOculos, tirarOculos, cam, pe, malhas, porModo, desenhar, corte, ctl, setYaw: (y: number) => { yaw = y; porCamera(); } } });
      setPronto(true);
    }).catch((e) => setErro(String(e)));

    const laco = () => {
      if (!vivo) return;
      requestAnimationFrame(laco);
      passo();
      if (passeio) {
        const t = (performance.now() - passeio.t0) / PASSEIO;
        if (t >= 1) fimPasseio();
        else {
          const az = passeio.az0 + t * Math.PI * 2, r = passeio.r * (1.15 + 0.6 * Math.cos(t * Math.PI * 4)), y = passeio.c.y + passeio.h * (0.05 + 0.3 * Math.sin(t * Math.PI * 3));
          // nunca atravessa parede: encurta o raio até cair num lugar livre da sala
          let rr = r; const livreEm = (x: number, z: number) => { if (!nav) return true; const i = Math.floor((x - nav.x0) / NAV), j = Math.floor((z - nav.z0) / NAV); return i >= 0 && j >= 0 && i < nav.nx && j < nav.nz && nav.livre[i * nav.nz + j] === 1; };
          for (let k = 0; k < 12 && !livreEm(passeio.c.x + Math.sin(az) * rr, passeio.c.z + Math.cos(az) * rr); k++) rr *= 0.88;
          const alvo = new THREE.Vector3(passeio.c.x + Math.sin(az) * rr, y, passeio.c.z + Math.cos(az) * rr);
          cam.position.lerp(alvo, t < 0.06 ? 0.05 : 0.2);
          cam.lookAt(passeio.c.x, passeio.c.y + passeio.h * 0.1 * Math.sin(t * Math.PI * 5), passeio.c.z);
          precisa = true;
        }
      }
      if (foco) {
        // câmera da obra: desliza até o ponto do conceito (aproxima ou afasta)
        const t = Math.min(1, (performance.now() - foco.t0) / 1200), k = t * t * (3 - 2 * t);
        // como vídeo de museu: chegando ao número, a câmera desliza bem devagar em arco e se aproxima um pouco
        const dt = performance.now() - foco.t0;
        if (dt > 1200 && !foco.manual) {
          if (!foco.base) { const v = foco.ate.clone().sub(foco.olhar); foco.base = { az: Math.atan2(v.x, v.z), el: Math.asin(Math.max(-1, Math.min(1, v.y / v.length()))), r: v.length() }; foco.de.copy(foco.ate); foco.deOlhar.copy(foco.olhar); }
          const e = (dt - 1200) / 1000, b = foco.base;
          const suave = (x: number) => x * x * (3 - 2 * x), ida = suave(Math.min(1, e / 14));
          foco.orb = { az: b.az - 0.55 + 1.1 * ida + 0.08 * Math.sin(e / 3), el: b.el + 0.15 * Math.sin(e / 5), r: b.r * (1.15 - 0.4 * ida) };
        }
        if (foco.orb) {
          const { az, el } = foco.orb, dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
          // zoom nunca entra na obra: a câmera para a 30 cm da superfície, vindo de fora
          if (obraAtual) { rc.set(foco.olhar.clone().addScaledVector(dir, 8), dir.clone().negate()); rc.far = 8; const h = rc.intersectObject(obraAtual, true)[0]; rc.far = Infinity; if (h) foco.orb.r = Math.max(foco.orb.r, 8 - h.distance + 0.3); }
          foco.ate.copy(foco.olhar).addScaledVector(dir, foco.orb.r);
        }
        cam.position.lerpVectors(foco.de, foco.ate, k);
        cam.lookAt(foco.deOlhar.clone().lerp(foco.olhar, k));
        precisa = true;
      }
      if (ctl.enabled && ctl.update()) precisa = true;
      if (precisa) { precisa = false; renderer.render(cena, cam); }
    };
    laco();
    return () => {
      vivo = false; window.removeEventListener("keydown", kd); window.removeEventListener("keydown", sobe, true); window.removeEventListener("keyup", ku); ro.disconnect(); ctl.dispose(); pm.dispose();
      cena.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mt = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => { Object.values(x).forEach((v) => v instanceof THREE.Texture && v.dispose()); x.dispose(); }); });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [arquivo]);

  const trocar = (md: "maquete" | "dentro") => { setModo(md); api.current?.modo(md); };
  const daObra = obraAberta ? obras.filter((o) => o.id.split("-")[0] === obraAberta).sort((a, b) => a.numero - b.numero) : [];
  const conceitos = daObra.filter((o) => o.numero > 0), sobreObra = daObra.find((o) => o.numero === 0);
  // salva a lista inteira de conceitos desta obra (o que você escreveu, acrescentou ou retirou)
  const salvarConceitos = async (lista: Conceito[]) => {
    const n = obraAberta!, pav = daObra[0]?.pavilhao ?? pavilhoes[0] ?? "";
    // número novo sem lugar: nasce no meio da obra (colado na superfície); depois é só arrastar
    const meio = api.current?.centro();
    const nova = lista.map((c) => ({ ...c, ...(c.numero > 0 && !c.ponto && meio ? { ponto: meio, superficie: true } : {}), id: `${n}-${c.numero}`, pavilhao: pav }));
    const chave = `galeria.conceitos.v2.${arquivo}`;
    const meus = JSON.parse((await lerPreferencia(chave).catch(() => null)) ?? "{}");
    meus[n] = nova; await salvarPreferencia(chave, JSON.stringify(meus));
    setObras((o) => [...o.filter((x) => x.id.split("-")[0] !== n), ...nova]);
  };
  // número arrastado na obra: grava o novo lugar (e o conceito passa a usar esse ponto)
  moverNumero.current = (k, p) => {
    const lista = daObra.map((c) => ({ ...c })), alvo = lista.filter((c) => c.numero > 0 && c.ponto)[k];
    if (!alvo) return; alvo.ponto = p; alvo.superficie = true;
    salvarConceitos(lista).catch(() => {});
  };
  const fecharObra = () => { setObraAberta(null); setPedido(null); escolhaPonto.current = null; api.current?.focar(null); };
  fecharObraRef.current = fecharObra;
  return (
    <div className="absolute inset-0 z-10 bg-[#1b2421]">
      <div ref={caixa} className="absolute inset-0" />
      {obraAberta && modo === "dentro" && (
        <ConceitosObra key={obraAberta} onEditando={(e) => api.current?.deslocar(e ? 190 : 0)} itens={conceitos} sobre={sobreObra} todos={daObra} onFechar={fecharObra}
          pedido={pedido} onSalvar={salvarConceitos} pedirPonto={(cb) => { escolhaPonto.current = cb; }} onFoco={(c, k) => {
            if (c.ponto) api.current?.focar(c.ponto, c.dist);
            api.current?.marcar(conceitos.filter((x) => x.ponto).map((x) => ({ numero: x.numero, ponto: x.ponto!, superficie: x.superficie })), k);
          }} />
      )}
      {!pronto && !erro && (
        <div className="absolute inset-0 grid place-items-center text-[#eef3ee]">
          <div className="flex w-72 flex-col items-center gap-3">
            <p className="text-sm">Abrindo a galeria de {nome}… {Math.round(carga * 100)}%</p>
            {etapa && <p className="text-xs text-white/60">{etapa}</p>}
            <div className="h-2 w-full overflow-hidden rounded bg-white/15"><div className="h-full bg-[#e2b553] transition-all" style={{ width: `${carga * 100}%` }} /></div>
          </div>
        </div>
      )}
      {erro && <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-red-300">Não consegui abrir a galeria: {erro}</p>}
      {obraAberta && <>
        {/* cinema: vinheta escura e faixas pretas em cima e embaixo */}
        <div className="pointer-events-none absolute inset-0 z-[15] bg-[radial-gradient(ellipse_at_38%_50%,transparent_30%,rgba(0,0,0,.85)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[15] h-[9%] bg-black" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[9%] bg-black" />
      </>}
      {!obraAberta && <div className="absolute left-4 top-4 flex items-center gap-2">
        <button onClick={onSair} className="flex items-center gap-2 rounded-xl bg-[#0f1f1a]/85 px-3 py-2 text-sm text-[#eef3ee] hover:bg-[#0f1f1a]"><ArrowLeft size={16} /> Voltar à cidade</button>
        <span className="rounded-xl bg-[#0f1f1a]/85 px-3 py-2 font-serif font-semibold text-[#f5d98f]">{nome}</span>
      </div>}
      {jogo && (
        // a visão do óculos: o jogo numa janela com a moldura das lentes (realidade virtual)
        <div className="absolute inset-0 z-20 grid place-items-center bg-black/70 p-3" style={{ backdropFilter: "blur(3px)" }}>
          <div className="relative flex h-full max-h-[96%] w-full max-w-[1100px] flex-col overflow-hidden rounded-[48px] border-[10px] border-[#0b0f0d] bg-[#0f1f1a]/95 shadow-[0_0_0_2px_#e2b55355,inset_0_0_80px_rgba(0,0,0,.65)]">
            <div className="flex items-center justify-between px-6 pt-4 text-[#eef3ee]">
              <span className="font-serif text-lg font-semibold text-[#f5d98f]">Óculos · {nome}</span>
              <button onClick={() => fecharJogo(null)} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm hover:bg-white/10"><X size={16} /> Tirar o óculos</button>
            </div>
            <div className="flex-1 overflow-auto px-5 pb-5 pt-2">
              {(() => {
                const ts = tesesMateria();
                return ts.length >= 4 ? <Pegadinha teses={ts} onFim={(e) => fecharJogo(e)} />
                  : <p className="p-6 text-center text-sm text-[#eef3ee]">Ainda não há conteúdo suficiente de {nome} nas aulas já vistas para montar o jogo.</p>;
              })()}
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-[38px] shadow-[inset_0_0_120px_40px_rgba(0,0,0,.55)]" />
          </div>
        </div>
      )}
      {prova && (() => {
        const mm = materialDaMateria() ?? ({ aulas: [], juris: [] } as unknown as Material);
        return (
          <div className="absolute inset-0 z-30">
            <ProvaPavilhao galeria={nome} pavilhao={prova} obras={obras.filter((o) => o.pavilhao === prova)}
              material={mm} jogos={jogosDaProva(mm)} questoes={questoesDoPavilhao(questoes, prova)}
              onFim={(ok) => fimDaProva(prova, ok)} onFechar={() => setProva(null)} />
          </div>
        );
      })()}
      {pronto && !obraAberta && pavilhoes.length > 0 && (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-wrap justify-center gap-1 rounded-xl bg-[#0f1f1a]/85 p-1">
          {pavilhoes.map((p, k) => {
            const ok = aprovados.includes(`${arquivo}|${p}`), aberto = k === 0 || aprovados.includes(`${arquivo}|${pavilhoes[k - 1]}`);
            return (
              <button key={p} disabled={!aberto} onClick={() => setProva(p)} title={aberto ? "Sair do pavilhão: fazer a prova" : "Passe na prova do pavilhão anterior"}
                className={`rounded-lg px-3 py-1.5 text-sm ${ok ? "text-[#5fd39a]" : aberto ? "text-[#eef3ee] hover:bg-white/10" : "text-[#eef3ee]/35"}`}>
                {ok ? "✓ " : aberto ? "" : "🔒 "}Prova · {p.split(" · ")[0]}
              </button>
            );
          })}
        </div>
      )}
      {pronto && (
        <div className="absolute right-4 top-4 flex gap-1 rounded-xl bg-[#0f1f1a]/85 p-1">
          {!obraAberta && <>
          <button onClick={() => trocar("maquete")} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ${modo === "maquete" ? "bg-[#e2b553] text-[#0f1f1a]" : "text-[#eef3ee]"}`}><Home size={15} /> Maquete</button>
          <button onClick={() => trocar("dentro")} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ${modo === "dentro" ? "bg-[#e2b553] text-[#0f1f1a]" : "text-[#eef3ee]"}`}><Eye size={15} /> Caminhar</button>
          </>}
          {aulaGaleria && <button onClick={abrirApostila} title="Abrir a apostila desta aula" className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm text-[#eef3ee] hover:bg-white/10"><BookOpen size={15} /> Apostila</button>}
        </div>
      )}
      {avisoApostila && <div className="absolute right-4 top-16 rounded-lg bg-[#0f1f1a]/90 px-3 py-2 text-sm text-[#eef3ee]">{avisoApostila}</div>}
      {apostila && (<>
        {/* a apostila ocupa a metade direita: a galeria continua visível e usável à esquerda */}
        {/* a apostila é um quadro flutuante: a galeria continua inteira atrás; o botão troca o quadro de lado */}
        <style>{`[data-leitor]{top:4.5rem !important;bottom:1rem !important;${ladoApostila === "dir" ? "left:auto !important;right:1rem !important" : "right:auto !important;left:1rem !important"};width:min(46vw,760px) !important;border-radius:16px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.45)}`}</style>
        <button onClick={() => setLadoApostila((l) => (l === "dir" ? "esq" : "dir"))} className="fixed top-4 z-[61] rounded-lg bg-[#0f1f1a]/90 px-3 py-1.5 text-sm text-[#eef3ee]" style={ladoApostila === "dir" ? { right: "1rem" } : { left: "1rem" }}>
          {ladoApostila === "dir" ? "← Apostila para a esquerda" : "Apostila para a direita →"}
        </button>
        <Leitor arquivo={apostila} titulo={[apostila.materia, apostila.curso, apostila.aula != null ? `Aula ${apostila.aula}` : null, apostila.titulo].filter(Boolean).join(" · ")}
          carregar={carregarApostila} onFechar={() => setApostila(null)} />
      </>)}
    </div>
  );
}
