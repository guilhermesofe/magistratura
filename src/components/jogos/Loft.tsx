import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ArrowLeft, Eye, Home, X } from "lucide-react";
import MemoriaCartas from "./MemoriaCartas";
import { acceleratedRaycast, computeBoundsTree, disposeBoundsTree } from "three-mesh-bvh";

// árvore de busca (BVH) nos testes de raio: colisão e câmera olham só os triângulos certos
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.BufferGeometry.prototype.disposeBoundsTree = disposeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;
import { paresDe, type Material } from "./Arena";

// altura do corte da maquete (acima do piso mais baixo) para lofts em que o padrão deixa o telhado
const CORTE: Record<string, number> = { "formacao-humanistica": 4.4 };

/** Dentro do prédio: o loft da matéria, carregado só ao entrar. Visto como maquete (teto cortado) ou de dentro, na altura dos olhos. */
export default function Loft({ arquivo, nome, onSair, m }: { arquivo: string; nome: string; onSair: () => void; m?: Material }) {
  // o jogo de cartas com o conteúdo só desta matéria (aulas vistas + jurisprudência vigente dela)
  const [jogo, setJogo] = useState(false);
  const paresMateria = () => {
    if (!m) return [];
    const so = { aulas: m.aulas.filter((a) => a.materia === nome), juris: m.juris.filter((j) => j.materia === nome) };
    return paresDe(so as Material);
  };
  const caixa = useRef<HTMLDivElement>(null);
  const [carga, setCarga] = useState(0);
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState("");
  const [modo, setModo] = useState<"maquete" | "dentro">("maquete");
  const api = useRef<{ modo: (m: "maquete" | "dentro") => void } | null>(null);

  const abrirRef = useRef<() => void>(() => {});
  const sairRef = useRef<(estrelas: number | null) => void>(() => {});
  const fecharJogo = (estrelas: number | null) => { setJogo(false); sairRef.current(estrelas); };
  abrirRef.current = () => setJogo(true);
  useEffect(() => {
    const abrirJogo = () => abrirRef.current();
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
    let andando = false, yaw = 0, pitch = 0, olho = 1.6, agachado = false;
    let sentado: THREE.Vector3 | null = null; // o assento onde está sentado (cadeira, sofá, banco, cama...)
    // --- o personagem (terceira pessoa ao andar; primeira pessoa sentado e no óculos)
    let quadril: THREE.Object3D | null = null;
    let boneco: THREE.Object3D | null = null, mixerB: THREE.AnimationMixer | null = null, oculos: THREE.Object3D | null = null, cabeca: THREE.Object3D | null = null;
    const acoes = new Map<string, THREE.AnimationAction>();
    let atual: THREE.AnimationAction | null = null, rumo = 0, noOculos = false, ocupado = false, carregandoB = false;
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
    const carregarBoneco = async () => {
      // o personagem original (FBX do Mixamo) e os movimentos (convertidos dos FBX de animação)
      const { FBXLoader } = await import("three/examples/jsm/loaders/FBXLoader.js");
      const [modelo, movs] = await Promise.all([
        new FBXLoader().setResourcePath("/modelos/personagem/").loadAsync("/modelos/personagem/personagem.fbx"),
        fetch("/modelos/personagem/movimentos.json").then((r) => r.json()) as Promise<object[]>,
      ]);
      if (!vivo) return;
      const g = { scene: modelo as THREE.Object3D, animations: movs.map((j) => THREE.AnimationClip.parse(j as THREE.AnimationClipJSON)) };
      // fica parado no lugar: tira o deslocamento horizontal da raiz (quem anda pelo loft é o código)
      // só a locomoção perde o deslocamento; sentar/levantar e gestos mantêm o movimento original (o corpo vai até o assento)
      const LOCOMOCAO = /walk|run|strafe|turn|stairs|jump/i;
      for (const c of g.animations) for (const t of c.tracks) {
        if (!LOCOMOCAO.test(c.name) || !/Hips\.position$/.test(t.name)) continue;
        const v = t.values; for (let i = 0; i < v.length; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; }
      }
      g.scene.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(g.scene, true), alt = b.getSize(new THREE.Vector3()).y || 1;
      g.scene.scale.multiplyScalar(1.75 / alt);
      g.scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          o.castShadow = false; (o as THREE.Mesh).frustumCulled = false;
        } if (/^Head$/.test(o.name)) cabeca = o; if (/^Hips$/.test(o.name)) quadril = o; });
      boneco = new THREE.Group(); boneco.add(g.scene); cena.add(boneco);
      boneco.traverse((o) => { o.userData.doBoneco = true; });
      mixerB = new THREE.AnimationMixer(g.scene);
      for (const c of g.animations) acoes.set(c.name, mixerB.clipAction(c));
      tocarB("idle");
      boneco.visible = andando && !sentado;
      // o óculos, preso na cabeça (aparece só ao pôr)
      try {
        const go = await new GLTFLoader().loadAsync("/modelos/personagem/oculos.glb");
        oculos = normaliza(go.scene, 0.15 / (1.75 / alt)); oculos.visible = false;
        if (cabeca) { (cabeca as THREE.Object3D).add(oculos); oculos.position.set(0, 0.09 / (1.75 / alt), 0.09 / (1.75 / alt)); }
      } catch { /* sem óculos: segue sem o objeto */ }
      desenhar();
    };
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
      const lado = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(0.22);
      for (const h of [0.3, 0.9, 1.5]) for (const l of [0, 1, -1]) {
        rc.set(de.clone().setY(de.y + h).addScaledVector(lado, l), dir); rc.far = dist + 0.3;
        if (rc.intersectObjects(perto(de, dist + 0.8), false).some((q) => !ehVidro(q.object) && !q.object.userData.doBoneco)) return true;
      }
      return false;
    };
    const ajustarOlho = () => {
      const t = teto(pe.x, pe.y + 0.3, pe.z);
      const livre = t ? t.distance + 0.3 : caixaLoft.max.y - pe.y;
      olho = Math.max(0.9, Math.min(1.6, livre * 0.62));
    };
    // ponto de partida: perto do centro, num piso coberto (com teto em cima) e o mais baixo possível
    // um piso de verdade: superfície virada para cima, com pelo menos 1,9 m livre em cima (não tampo de mesa nem cama)
    const pisoLivre = (x: number, z: number) => {
      let deY = caixaLoft.max.y + 1;
      for (let n = 0; n < 8; n++) {
        rc.set(new THREE.Vector3(x, deY, z), BAIXO); rc.far = 60;
        const h = rc.intersectObjects(malhas, false).find((q) => q.face && q.face.normal.clone().transformDirection(q.object.matrixWorld).y > 0.5);
        if (!h) return null;
        rc.set(h.point.clone().setY(h.point.y + 0.05), CIMA); rc.far = 1.9;
        if (!rc.intersectObjects(malhas, false).length) return h.point.y;
        deY = h.point.y - 0.05;
      }
      return null;
    };
    // ponto de partida: no nível de piso mais comum, onde há mais espaço livre em volta (o meio do maior cômodo)
    const partida = () => {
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
        return !rc.intersectObjects(malhas, false).length;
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
          soma += rc.intersectObjects(malhas, false)[0]?.distance ?? 5;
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
        const d = rc.intersectObjects(malhas, false)[0]?.distance ?? 60;
        if (d > longe) { longe = d; yaw = a; }
      }
    };
    const porCamera = () => {
      if (noOculos || !boneco) {
        // primeira pessoa: os olhos do personagem
        if (sentado) cam.position.set(sentado.x, sentado.y + 0.75, sentado.z);
        else cam.position.set(pe.x, pe.y + (agachado ? Math.min(olho, 1.0) : olho), pe.z);
        cam.rotation.set(pitch, yaw, 0, "YXZ");
      } else {
        // terceira pessoa: atrás e um pouco acima do personagem; não atravessa parede
        const base = ondeSentado ?? pe, cab = new THREE.Vector3(base.x, pe.y + (sentado ? 1.1 : 1.5), base.z);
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
    const mover = (dir: THREE.Vector3, dist: number) => {
      // tenta reto; se bater, desliza ao longo dos eixos
      for (const d of [dir, new THREE.Vector3(dir.x, 0, 0), new THREE.Vector3(0, 0, dir.z)]) {
        if (d.lengthSq() < 1e-4) continue;
        const u = d.clone().normalize(), passo = dist * d.length();
        if (bate(pe, u, passo)) continue;
        const novo = pe.clone().addScaledVector(u, passo);
        const h = piso(novo.x, novo.z, pe.y + 0.5);
        if (!h || pe.y - h.point.y > 0.6) continue; // sem chão (vão) ou degrau grande para baixo
        if (h.point.y - pe.y > 0.2) continue; // móvel (sofá, mesinha, cama): não sobe, contorna
        // o espaço do corpo (centro e 4 pontos a 22 cm): olhando de cima, não pode haver nada entre 15 cm e 1,75 m do chão
        let livre = true;
        const fr = u.clone().multiplyScalar(0.4), la = new THREE.Vector3(-u.z, 0, u.x).multiplyScalar(0.2);
        const pontos: [number, number][] = [[0, 0], [0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22], [fr.x, fr.z], [fr.x + la.x, fr.z + la.z], [fr.x - la.x, fr.z - la.z]];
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

    const porModo = (m: "maquete" | "dentro") => {
      const c = caixaLoft.getCenter(new THREE.Vector3()), s = caixaLoft.getSize(new THREE.Vector3());
      andando = m === "dentro"; ctl.enabled = !andando; destino = null;
      if (m === "maquete") {
        renderer.clippingPlanes = [corte];
        const r = Math.max(s.x, s.z);
        ctl.target.set(c.x, caixaLoft.min.y + 0.8, c.z);
        cam.position.set(c.x + r * 0.2, caixaLoft.min.y + r * 0.6 + 1.5, c.z + r * 0.45);
        ctl.minDistance = 2; ctl.maxDistance = r * 2.5; ctl.maxPolarAngle = Math.PI * 0.45; ctl.enablePan = true;
        ctl.update();
      } else {
        renderer.clippingPlanes = [];
        if (pe.lengthSq() === 0) partida();
        pitch = 0; rumo = yaw + Math.PI; porCamera();
        // carrega o personagem uma vez só (cliques repetidos enquanto carrega não criam outro)
        if (!boneco && !carregandoB) { carregandoB = true; carregarBoneco().then(porCamera).catch(() => { carregandoB = false; }); }
      }
      desenhar();
    };
    const tela = renderer.domElement;
    let baixo: { x: number; y: number } | null = null, arrastou = false;
    tela.addEventListener("pointerdown", (e) => { if (!andando) return; baixo = { x: e.clientX, y: e.clientY }; arrastou = false; });
    tela.addEventListener("pointermove", (e) => {
      if (!andando || !baixo || !e.buttons) return;
      const dx = e.clientX - baixo.x, dy = e.clientY - baixo.y; if (Math.hypot(dx, dy) > 4) arrastou = true;
      yaw -= dx * 0.004; pitch = Math.max(-1.3, Math.min(1.3, pitch - dy * 0.004)); baixo = { x: e.clientX, y: e.clientY }; porCamera();
    });
    const naCarta = (e: PointerEvent) => {
      if (!carta || !carta.visible) return false;
      const r = tela.getBoundingClientRect();
      rc.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam); rc.far = 80;
      const h = rc.intersectObject(carta, true)[0];
      if (h) { virarCarta(); return true; }
      return false;
    };
    let baixoM: { x: number; y: number } | null = null;
    tela.addEventListener("pointerdown", (e) => { baixoM = { x: e.clientX, y: e.clientY }; });
    tela.addEventListener("pointerup", (e) => {
      if (!andando && baixoM && Math.hypot(e.clientX - baixoM.x, e.clientY - baixoM.y) < 5) naCarta(e);
    });
    tela.addEventListener("pointerup", (e) => {
      if (!andando) return;
      if (baixo && !arrastou && naCarta(e)) { baixo = null; return; }
      if (baixo && !arrastou) {
        const r = tela.getBoundingClientRect();
        rc.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), cam); rc.far = 60;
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
        let pt: THREE.Object3D | null = h ? h.object : null;
        while (pt && !/^porta_/.test(pt.name)) pt = pt.parent;
        if (h && pt && h.distance < 3.5) {
          const u = pt.userData as { base?: number; aberta?: boolean; alvo?: number };
          if (u.base === undefined) u.base = pt.rotation.y;
          if (u.aberta) { u.alvo = u.base; u.aberta = false; }
          else {
            // gira para o lado de lá (longe de quem abre)
            const dob = pt.getWorldPosition(new THREE.Vector3()), meio = new THREE.Box3().setFromObject(pt).getCenter(new THREE.Vector3());
            const d = meio.sub(dob).setY(0), q = pe.clone().sub(dob).setY(0);
            const lado = Math.sign(d.x * q.z - d.z * q.x) || 1;
            u.alvo = u.base + lado * Math.PI / 2; u.aberta = true;
          }
          (u as { t0?: number }).t0 = undefined; portasAnimando.add(pt); baixo = null; return;
        }
        if (h) {
          const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : CIMA;
          const altura = h.point.y - pe.y, perto = h.point.clone().sub(pe).setY(0).length();
          // assento: superfície de cima, na altura de sentar (0,3 a 0,7 m do chão) e ao alcance
          if (n.y > 0.7 && altura > 0.3 && altura < 0.7 && perto < 4) { sentar(h.point.clone()); }
          else if (!sentado && !ocupado) destino = h.point.clone();
        }
      }
      baixo = null;
    });
    const tecla = (e: KeyboardEvent, on: boolean) => {
      if (!andando) return;
      const k = e.key.toLowerCase();
      if (on && (k === "c" || k === "control")) { e.preventDefault(); agachado = !agachado; porCamera(); return; }
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        e.preventDefault();
        if (on) { teclas.add(k); destino = null; if (sentado && !ocupado && !k.startsWith("arrowl") && !k.startsWith("arrowr")) levantar(); } else teclas.delete(k);
      }
    };
    const kd = (e: KeyboardEvent) => tecla(e, true), ku = (e: KeyboardEvent) => tecla(e, false);
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    const portasAnimando = new Set<THREE.Object3D>();
    // --- a carta: flutua sobre a maior mesa do loft; ao clicar vira uma carta do baralho, mostra a face e abre o jogo
    let carta: THREE.Object3D | null = null, virando: { obj: THREE.Object3D; t0: number; olhar: THREE.Vector3 } | null = null;
    const cartaBase = new THREE.Vector3();
    const normaliza = (raiz: THREE.Object3D, maior: number) => {
      // embrulha o modelo num grupo, centrado, com o lado maior medindo "maior" metros
      raiz.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(raiz, true), t = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
      const g = new THREE.Group(); raiz.position.sub(c); g.add(raiz);
      g.scale.setScalar(maior / Math.max(t.x, t.y, t.z, 1e-6));
      return g;
    };
    const maiorMesa = () => {
      // tampos planos, virados para cima, entre 0,62 e 0,85 m acima do piso onde estou; o maior grupo de pontos vence
      const c = caixaLoft.getCenter(new THREE.Vector3()), sz = caixaLoft.getSize(new THREE.Vector3()), P = 0.2;
      const nx = Math.min(70, Math.ceil(sz.x / P)), nz = Math.min(70, Math.ceil(sz.z / P));
      const cel = new Map<string, number>();
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const x = c.x - sz.x / 2 + (i + 0.5) * (sz.x / nx), z = c.z - sz.z / 2 + (j + 0.5) * (sz.z / nz);
        rc.set(new THREE.Vector3(x, pe.y + 1.5, z), BAIXO); rc.far = 1.4;
        const h = rc.intersectObjects(malhas, false)[0];
        if (!h || !h.face) continue;
        const ny = h.face.normal.clone().transformDirection(h.object.matrixWorld).y, alt = h.point.y - pe.y;
        if (ny > 0.9 && alt > 0.62 && alt < 0.85) cel.set(i + "," + j, h.point.y);
      }
      let melhor: { n: number; x: number; y: number; z: number } | null = null; const visto = new Set<string>();
      for (const [k, y0] of cel) {
        if (visto.has(k)) continue;
        const fila = [k]; visto.add(k); let n = 0, sx = 0, sz2 = 0, sy = 0;
        while (fila.length) {
          const q = fila.pop()!; const [i, j] = q.split(",").map(Number); const y = cel.get(q)!;
          n++; sx += c.x - sz.x / 2 + (i + 0.5) * (sz.x / nx); sz2 += c.z - sz.z / 2 + (j + 0.5) * (sz.z / nz); sy += y;
          for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const kk = (i + a) + "," + (j + b), yy = cel.get(kk);
            if (yy !== undefined && !visto.has(kk) && Math.abs(yy - y0) < 0.03) { visto.add(kk); fila.push(kk); }
          }
        }
        if (!melhor || n > melhor.n) melhor = { n, x: sx / n, y: sy / n, z: sz2 / n };
      }
      return melhor && melhor.n >= 4 ? new THREE.Vector3(melhor.x, melhor.y, melhor.z) : null;
    };
    const porCarta = async () => {
      if (pe.lengthSq() === 0) partida();
      const mesa = maiorMesa();
      if (!mesa || !vivo) return;
      const g = await new GLTFLoader().loadAsync("/modelos/cartas/voando.glb");
      if (!vivo) return;
      // em pé, com a animação do próprio modelo (as cartas voando)
      // a carta deitada no modelo: inclina ~65° para quem olha (verso e face aparecem enquanto gira)
      // a malha da carta direto (o esqueleto da animação do modelo achata a carta): proporção e textura originais
      let malha: THREE.Mesh | null = null;
      g.scene.traverse((o) => { if (!malha && (o as THREE.Mesh).isMesh) malha = o as THREE.Mesh; });
      if (!malha) return;
      const m0 = malha as THREE.Mesh;
      const geo = m0.geometry.clone(); geo.deleteAttribute("skinIndex"); geo.deleteAttribute("skinWeight");
      geo.computeBoundingBox(); const tb = geo.boundingBox!.getSize(new THREE.Vector3());
      // deixa a carta em pé, com a face larga no plano XY
      if (tb.y <= tb.x && tb.y <= tb.z) geo.rotateX(Math.PI / 2); else if (tb.x <= tb.z) geo.rotateY(Math.PI / 2);
      geo.center();
      const mat = (Array.isArray(m0.material) ? m0.material[0] : m0.material).clone() as THREE.MeshStandardMaterial;
      mat.side = THREE.DoubleSide;
      const peca = new THREE.Mesh(geo, mat);
      carta = normaliza(peca, 0.36); carta.name = "carta_mesa";
      const brilho = new THREE.PointLight(0xffe2a8, 1.4, 1.6, 2); brilho.position.set(0, 0.35, 0.25); carta.add(brilho);

      cartaBase.copy(mesa).setY(mesa.y + 0.42); carta.position.copy(cartaBase);
      carta.traverse((o) => { if ((o as THREE.Mesh).isMesh) malhas.push(o); });
      cena.add(carta); desenhar();
    };
    const virarCarta = async () => {
      if (!carta || virando) return;
      const g = await new GLTFLoader().loadAsync("/modelos/cartas/baralho.glb");
      g.scene.updateMatrixWorld(true);
      const nomes: THREE.Object3D[] = [];
      g.scene.traverse((o) => { if (/[ _]of[ _](Spades|Hearts|Diamonds|Clubs)$/.test(o.name)) nomes.push(o); });
      const escolhida = nomes[Math.floor(Math.random() * nomes.length)];
      const copia = escolhida.clone(true); escolhida.matrixWorld.decompose(copia.position, copia.quaternion, copia.scale);
      const face = normaliza(copia, 0.3);
      const giro = new THREE.Group(); giro.add(face); giro.position.copy(carta.position);
      cena.add(giro); carta.visible = false;
      virando = { obj: giro, t0: performance.now(), olhar: cam.position.clone() };
    };
    const deslizando = new Set<THREE.Object3D>();
    let chegada: (() => void) | null = null;
    const irAte = (alvo: THREE.Vector3) => new Promise<void>((ok) => { destino = alvo.clone(); chegada = ok; });
    // de que lado fica o encosto do assento (a parede/encosto mais perto, na altura das costas)
    const encosto = (assento: THREE.Vector3) => {
      let melhor: THREE.Vector3 | null = null, dm = 0.8;
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2, d = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
        rc.set(assento.clone().setY(assento.y + 0.35), d); rc.far = 0.8;
        const h = rc.intersectObjects(malhas, false).find((q) => !q.object.userData.doBoneco);
        if (h && h.distance < dm) { dm = h.distance; melhor = d; }
      }
      return melhor;
    };
    let ondeSentado: THREE.Vector3 | null = null, antesDeSentar: THREE.Vector3 | null = null;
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
      if (!emPe) {
        // sem espaço na frente: chega pelo lado livre mais perto e senta direto (a vista sentado é em primeira pessoa)
        let lado: THREE.Vector3 | null = null, dm = 1e9;
        for (let k = 0; k < 16; k++) for (const r of [0.6, 0.8, 1.0]) {
          const a = (k / 16) * Math.PI * 2, q = assento.clone().add(new THREE.Vector3(Math.sin(a) * r, 0, Math.cos(a) * r)).setY(pe.y);
          if (cabe(q)) { const dd = q.distanceTo(pe); if (dd < dm) { dm = dd; lado = q; } }
        }
        if (lado) { ocupado = false; await irAte(lado); ocupado = true; }
        antesDeSentar = pe.clone();
        ondeSentado = assento.clone().addScaledVector(frente, 0.42).setY(pe.y); // pés sob a mesa, quadril no assento
        sentado = assento; yaw = rumo + Math.PI; pitch = -0.1; tocarB("Sitting Idle", "sempre", 0.01); porCamera();
        setTimeout(() => encaixar(assento), 60);
        ocupado = false; return;
      }
      ocupado = false; await irAte(emPe); ocupado = true;
      antesDeSentar = pe.clone();
      // em pé na frente do assento, de costas para o encosto; a animação leva o corpo até o assento
      ondeSentado = pe.clone();
      sentado = assento; porCamera(); if (boneco) boneco.visible = true;
      await esperarB("Sitting");
      yaw = rumo + Math.PI; pitch = -0.1; tocarB("Sitting Idle"); porCamera();
      setTimeout(() => encaixar(assento), 350);
      ocupado = false;
    }
    async function levantar() {
      if (!sentado || ocupado) return; ocupado = true;
      if (boneco) boneco.visible = true;
      await esperarB("Sit To Stand");
      sentado = null; ondeSentado = null; if (antesDeSentar) pe.copy(antesDeSentar); tocarB("idle"); porCamera(); ocupado = false;
    }
    const assentoPerto = (mesa: THREE.Vector3) => {
      // cadeira em volta da mesa: tampo plano entre 0,38 e 0,6 m do piso, até 1,4 m da mesa; a mais perto de quem joga
      let melhor: THREE.Vector3 | null = null, dm = 1e9;
      for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) {
        const x = mesa.x + i * 0.2, z = mesa.z + j * 0.2; if (Math.hypot(i * 0.2, j * 0.2) > 1.4) continue;
        rc.set(new THREE.Vector3(x, pe.y + 0.65, z), BAIXO); rc.far = 0.5;
        const h = rc.intersectObjects(malhas, false)[0];
        if (!h || !h.face || h.face.normal.clone().transformDirection(h.object.matrixWorld).y < 0.9) continue;
        const alt = h.point.y - pe.y; if (alt < 0.38 || alt > 0.6) continue;
        const dd = h.point.distanceTo(pe); if (dd < dm) { dm = dd; melhor = h.point.clone(); }
      }
      return melhor;
    };
    async function porOculos() {
      if (!andando || !boneco) { abrirJogo(); return; }
      // senta numa cadeira da mesa, põe o óculos e entra na janela do jogo (primeira pessoa)
      if (!sentado) { const a = assentoPerto(cartaBase.clone().setY(pe.y)); if (a) await sentar(a); }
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
      if (carta && carta.visible) {
        // flutua e gira devagar
        // sempre de frente para quem olha, balançando de leve (como no modelo original)
        carta.position.y = cartaBase.y + Math.sin(agora / 600) * 0.05;
        carta.rotation.y = Math.atan2(cam.position.x - carta.position.x, cam.position.z - carta.position.z) + Math.sin(agora / 1300) * 0.35;
        // voo: inclina e ondula de leve
        const fil = carta.children[0]; if (fil) { fil.rotation.x = Math.sin(agora / 800) * 0.25; fil.rotation.z = Math.sin(agora / 1100) * 0.12; }
        desenhar();
      }
      if (virando) {
        const t = (agora - virando.t0) / 1000, g = virando.obj;
        g.lookAt(virando.olhar); g.rotateY(Math.PI); // a face para quem olha
        if (t < 0.25) g.scale.setScalar(0.3 + (t / 0.25) * 0.7);
        else if (t < 0.85) g.scale.setScalar(1);
        else g.rotateY(Math.min(1, (t - 0.85) / 0.45) * Math.PI); // vira
        g.position.y = cartaBase.y + 0.08 * Math.min(1, t);
        desenhar();
        if (t > 1.4) {
          cena.remove(g); virando = null;
          if (carta) carta.visible = true;
          porOculos().catch(() => abrirJogo());
        }
      }
      if (!andando) return;
      const frente = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw)), lado = new THREE.Vector3(-frente.z, 0, frente.x);
      const v = new THREE.Vector3();
      if (teclas.has("w") || teclas.has("arrowup")) v.add(frente);
      if (teclas.has("s") || teclas.has("arrowdown")) v.sub(frente);
      if (teclas.has("d")) v.add(lado);
      if (teclas.has("a")) v.sub(lado);
      if (teclas.has("arrowleft")) { yaw += 1.8 * dt; porCamera(); }
      if (teclas.has("arrowright")) { yaw -= 1.8 * dt; porCamera(); }
      if (destino) {
        const d = destino.clone().sub(pe).setY(0);
        if (d.length() < 0.3) destino = null;
        else {
          // vira devagar para onde vai
          const alvoYaw = Math.atan2(-d.x, -d.z); let dif = alvoYaw - yaw; dif = Math.atan2(Math.sin(dif), Math.cos(dif)); yaw += dif * Math.min(1, dt * 6);
          v.copy(d.normalize());
        }
      }
      if (mixerB) { mixerB.update(dt); if (boneco?.visible || sentado || noOculos) desenhar(); }
      if (v.lengthSq() > 0 && !sentado && !ocupado) {
        const vn = v.clone().normalize();
        const andou = mover(vn, 1.4 * dt);
        if (!andou) destino = null;
        // o personagem vira suave para a direção em que anda
        const alvoR = Math.atan2(vn.x, vn.z); let dr = alvoR - rumo; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); rumo += dr * Math.min(1, dt * 10);
        tocarB(andou ? "walking" : "idle");
        if (chegada && destino === null) { const f = chegada; chegada = null; f(); }
        porCamera();
      } else if (!sentado && !ocupado && boneco) {
        tocarB("idle");
        if (chegada) { const f = chegada; chegada = null; f(); }
      }
    };
    api.current = { modo: porModo };

    new GLTFLoader().loadAsync(`/lofts/${arquivo}.glb`, (e) => e.total && setCarga(e.loaded / e.total)).then((g) => {
      if (!vivo) return;
      // qualidade máxima: filtragem anisotrópica no máximo da placa em todas as texturas (nítidas vistas de lado)
      const aniso = renderer.capabilities.getMaxAnisotropy();
      g.scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (!m) return;
        if ("envMapIntensity" in m) m.envMapIntensity = 0.5;
        for (const t of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap, m.emissiveMap]) if (t) { t.anisotropy = aniso; t.needsUpdate = true; }
      });
      cena.add(g.scene);
      // céu panorâmico e cenário gigante (esferas de 100 m, prédios em volta) ficam fora da conta do loft
      caixaLoft = new THREE.Box3();
      g.scene.updateMatrixWorld(true);
      g.scene.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const b = new THREE.Box3().setFromObject(o), t = b.getSize(new THREE.Vector3());
        if (Math.max(t.x, t.y, t.z) > 60) return;
        malhas.push(o); caixaLoft.union(b);
      });
      if (caixaLoft.isEmpty()) caixaLoft.setFromObject(g.scene);
      indexar();
      const alto = caixaLoft.max.y - caixaLoft.min.y;
      // apartamento de um andar: corta um pouco abaixo do teto; pé-direito alto ou dois andares: corta perto do topo
      corte.constant = caixaLoft.min.y + (CORTE[arquivo] ?? (alto < 3.6 ? Math.min(alto - 0.35, 2.4) : alto * 0.92));
      porModo("maquete");
      setTimeout(() => { porCarta().catch(() => {}); }, 300);
      if (import.meta.env.DEV) Object.assign(window, { __loft: { sentar, levantar, assentoPerto, mesa: () => cartaBase, virarCarta, carta: () => carta, boneco: () => boneco, oculos: () => oculos, porOculos, tirarOculos, cam, pe, malhas, porModo, desenhar, corte, ctl, setYaw: (y: number) => { yaw = y; porCamera(); } } });
      setPronto(true);
    }).catch((e) => setErro(String(e)));

    const laco = () => {
      if (!vivo) return;
      requestAnimationFrame(laco);
      passo();
      if (ctl.enabled && ctl.update()) precisa = true;
      if (precisa) { precisa = false; renderer.render(cena, cam); }
    };
    laco();
    return () => {
      vivo = false; window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); ro.disconnect(); ctl.dispose(); pm.dispose();
      cena.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mt = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mt) ? mt : mt ? [mt] : []).forEach((x) => { Object.values(x).forEach((v) => v instanceof THREE.Texture && v.dispose()); x.dispose(); }); });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [arquivo]);

  const trocar = (md: "maquete" | "dentro") => { setModo(md); api.current?.modo(md); };
  return (
    <div className="absolute inset-0 z-10 bg-[#1b2421]">
      <div ref={caixa} className="absolute inset-0" />
      {!pronto && !erro && (
        <div className="absolute inset-0 grid place-items-center text-[#eef3ee]">
          <div className="flex w-72 flex-col items-center gap-3">
            <p className="text-sm">Abrindo o loft de {nome}… {Math.round(carga * 100)}%</p>
            <div className="h-2 w-full overflow-hidden rounded bg-white/15"><div className="h-full bg-[#e2b553] transition-all" style={{ width: `${carga * 100}%` }} /></div>
          </div>
        </div>
      )}
      {erro && <p className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-red-300">Não consegui abrir o loft: {erro}</p>}
      <div className="absolute left-4 top-4 flex items-center gap-2">
        <button onClick={onSair} className="flex items-center gap-2 rounded-xl bg-[#0f1f1a]/85 px-3 py-2 text-sm text-[#eef3ee] hover:bg-[#0f1f1a]"><ArrowLeft size={16} /> Voltar à cidade</button>
        <span className="rounded-xl bg-[#0f1f1a]/85 px-3 py-2 font-serif font-semibold text-[#f5d98f]">{nome}</span>
      </div>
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
                const ps = paresMateria();
                return ps.length >= 6 ? <MemoriaCartas pares={ps} onFim={(e) => fecharJogo(e)} />
                  : <p className="p-6 text-center text-sm text-[#eef3ee]">Ainda não há conteúdo suficiente de {nome} nas aulas já vistas para montar o jogo (são precisos 6 pares).</p>;
              })()}
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-[38px] shadow-[inset_0_0_120px_40px_rgba(0,0,0,.55)]" />
          </div>
        </div>
      )}
      {pronto && (
        <div className="absolute right-4 top-4 flex gap-1 rounded-xl bg-[#0f1f1a]/85 p-1">
          <button onClick={() => trocar("maquete")} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ${modo === "maquete" ? "bg-[#e2b553] text-[#0f1f1a]" : "text-[#eef3ee]"}`}><Home size={15} /> Maquete</button>
          <button onClick={() => trocar("dentro")} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm ${modo === "dentro" ? "bg-[#e2b553] text-[#0f1f1a]" : "text-[#eef3ee]"}`}><Eye size={15} /> Caminhar</button>
        </div>
      )}
    </div>
  );
}
