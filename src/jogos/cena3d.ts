/** Peças 3D do palácio da memória e da cidade da jurisprudência (three.js, tudo procedural). */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface Cena {
  scene: THREE.Scene; camera: THREE.PerspectiveCamera; controls: OrbitControls; renderer: THREE.WebGLRenderer;
  clicaveis: THREE.Object3D[]; animar: ((t: number) => void)[];
  /** Superfícies onde um objeto arrastado pode pousar (chão, paredes, móveis). */
  pousos: THREE.Object3D[];
  /** Chamado ao soltar um objeto arrastado. */
  aoSoltar?: (o: THREE.Object3D) => void;
  /** Clique num ponto da sala (para colocar itens): o ponto atingido e o objeto clicado, se houver. */
  aoClicarPonto?: (p: THREE.Vector3, o: THREE.Object3D | null) => void;
  /** Modo caminhar: setas/WASD andam à altura dos olhos (passo por segundo, em unidades da cena); 0 desliga. */
  andar: { velocidade: number }; voar: (alvo: THREE.Vector3, distancia?: number) => void; destruir: () => void;
}

export function criarCena(el: HTMLDivElement, onClique: (o: THREE.Object3D | null, instancia?: number) => void, ceu = 0x0f1f1a): Cena {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2.5, window.devicePixelRatio));
  // saída em sRGB (cores fiéis às fotos dos escaneamentos)
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  ANISO = renderer.capabilities.getMaxAnisotropy();
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(ceu);
  scene.fog = new THREE.Fog(ceu, 60, 220);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 600);
  camera.position.set(0, 30, 50);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.minDistance = 4;
  controls.maxDistance = 220;
  scene.add(new THREE.HemisphereLight(0xfff2d8, 0x223322, 0.75));
  const sol = new THREE.DirectionalLight(0xffe6b0, 1.1);
  sol.position.set(40, 80, 30);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -120, right: 120, top: 120, bottom: -120, far: 300 });
  scene.add(sol);

  const clicaveis: THREE.Object3D[] = [];
  const animar: ((t: number) => void)[] = [];
  let voo: { de: THREE.Vector3; para: THREE.Vector3; camDe: THREE.Vector3; camPara: THREE.Vector3; t0: number } | null = null;
  function voar(alvo: THREE.Vector3, distancia = 14) {
    const dir = camera.position.clone().sub(controls.target).normalize();
    voo = { de: controls.target.clone(), para: alvo.clone(), camDe: camera.position.clone(), camPara: alvo.clone().add(dir.multiplyScalar(distancia)).setY(Math.max(alvo.y + distancia * 0.55, 3)), t0: performance.now() };
  }
  const tam = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  tam();
  const ro = new ResizeObserver(tam); ro.observe(el);
  const ray = new THREE.Raycaster(), ponto = new THREE.Vector2();
  let baixo = { x: 0, y: 0 };
  let arrastando: THREE.Object3D | null = null;
  const pousos: THREE.Object3D[] = [];
  const raio = (e: PointerEvent) => { const r = renderer.domElement.getBoundingClientRect(); ponto.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ponto, camera); };
  const onDown = (e: PointerEvent) => {
    baixo = { x: e.clientX, y: e.clientY };
    raio(e);
    let o: THREE.Object3D | null = ray.intersectObjects(clicaveis, true)[0]?.object ?? null;
    while (o && !o.userData.arrasta) o = o.parent;
    if (o) { arrastando = o; controls.enabled = false; }
  };
  const onMove = (e: PointerEvent) => {
    if (!arrastando) return;
    raio(e);
    const dentro = (o: THREE.Object3D | null): boolean => { for (let x = o; x; x = x.parent) if (x === arrastando || x.userData.arrasta) return true; return false; };
    const hit = ray.intersectObjects(pousos, true).find((h) => !dentro(h.object));
    if (hit) { arrastando.position.copy(hit.point).add((hit.face?.normal.clone().transformDirection(hit.object.matrixWorld) ?? new THREE.Vector3(0, 1, 0)).multiplyScalar(0.8)); arrastando.userData.aoMover?.(); }
  };
  renderer.domElement.addEventListener("pointermove", onMove);
  const onUp = (e: PointerEvent) => {
    if (arrastando) { const a = arrastando; arrastando = null; controls.enabled = true; if (Math.hypot(e.clientX - baixo.x, e.clientY - baixo.y) > 5) { cenaObj.aoSoltar?.(a); return; } }
    if (Math.hypot(e.clientX - baixo.x, e.clientY - baixo.y) > 5) return; // foi arrasto, não clique
    if (cenaObj.aoClicarPonto) {
      raio(e);
      const marcado = ray.intersectObjects(clicaveis, true).find((h) => h.object.userData.itemSala);
      if (marcado) { cenaObj.aoClicarPonto(marcado.point, marcado.object); return; }
      const hit = ray.intersectObjects(pousos, true)[0];
      if (hit) cenaObj.aoClicarPonto(hit.point, null);
    }
    const r = renderer.domElement.getBoundingClientRect();
    ponto.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ponto, camera);
    const hit = ray.intersectObjects(clicaveis, true)[0];
    let o: THREE.Object3D | null = hit?.object ?? null;
    while (o && !o.userData.clique) o = o.parent;
    onClique(o, hit?.instanceId);
  };
  renderer.domElement.addEventListener("pointerdown", onDown);
  renderer.domElement.addEventListener("pointerup", onUp);
  // caminhar: setas/WASD movem câmera e alvo juntos no plano do chão (a altura dos olhos não muda); Shift corre
  const teclas = new Set<string>();
  const kd = (e: KeyboardEvent) => { if ((e.target as HTMLElement)?.tagName === "INPUT" || (e.target as HTMLElement)?.tagName === "TEXTAREA") return; teclas.add(e.key.toLowerCase()); if (andar.velocidade && /^(arrow|w$|a$|s$|d$)/.test(e.key.toLowerCase())) e.preventDefault(); };
  const ku = (e: KeyboardEvent) => teclas.delete(e.key.toLowerCase());
  window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
  const andar = { velocidade: 0 };
  let ultimo = performance.now();
  animar.push((t) => {
    const dt = Math.min(0.05, (t - ultimo) / 1000); ultimo = t;
    if (!andar.velocidade || !teclas.size) return;
    const frente = new THREE.Vector3(); camera.getWorldDirection(frente); frente.y = 0; frente.normalize();
    const lado = new THREE.Vector3().crossVectors(frente, new THREE.Vector3(0, 1, 0));
    const mv = new THREE.Vector3();
    if (teclas.has("w") || teclas.has("arrowup")) mv.add(frente);
    if (teclas.has("s") || teclas.has("arrowdown")) mv.sub(frente);
    if (teclas.has("d") || teclas.has("arrowright")) mv.add(lado);
    if (teclas.has("a") || teclas.has("arrowleft")) mv.sub(lado);
    if (!mv.lengthSq()) return;
    mv.normalize().multiplyScalar(andar.velocidade * dt * (teclas.has("shift") ? 2.2 : 1));
    camera.position.add(mv); controls.target.add(mv);
  });
  let id = 0;
  const loop = (t: number) => {
    if (voo) {
      const k = Math.min(1, (t - voo.t0) / 900), e = 1 - Math.pow(1 - k, 3);
      controls.target.lerpVectors(voo.de, voo.para, e);
      camera.position.lerpVectors(voo.camDe, voo.camPara, e);
      if (k >= 1) voo = null;
    }
    animar.forEach((f) => f(t));
    controls.update();
    renderer.render(scene, camera);
    id = requestAnimationFrame(loop);
  };
  id = requestAnimationFrame(loop);
  const cenaObj: Cena = {
    scene, camera, controls, renderer, clicaveis, animar, voar, pousos, andar,
    destruir() {
      cancelAnimationFrame(id); ro.disconnect(); controls.dispose(); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => { (x as THREE.MeshStandardMaterial).map?.dispose(); x.dispose(); }); });
      renderer.dispose(); renderer.domElement.remove();
    },
  };
  return cenaObj;
}

const mats = new Map<string, THREE.MeshStandardMaterial>();
export const mat = (cor: number, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
  const k = cor + JSON.stringify(extra);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.75, ...extra }));
  return mats.get(k)!.clone();
};
export function caixa(g: THREE.Object3D, w: number, h: number, d: number, cor: number, x: number, y: number, z: number, extra = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(cor, extra));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
export function cilindro(g: THREE.Object3D, rt: number, rb: number, h: number, cor: number, x: number, y: number, z: number, seg = 16, extra = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(cor, extra));
  m.position.set(x, y, z); m.castShadow = true; g.add(m); return m;
}
export function esfera(g: THREE.Object3D, r: number, cor: number, x: number, y: number, z: number, extra = {}) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat(cor, extra));
  m.position.set(x, y, z); m.castShadow = true; g.add(m); return m;
}

/** Placa de texto que sempre olha para a câmera. */
export function placa(texto: string, { cor = "#f5d98f", fundo = "rgba(15,31,26,.82)", tamanho = 1, largura = 520 } = {}) {
  const c = document.createElement("canvas");
  const ctx = c.getContext("2d")!;
  const fonte = 30;
  ctx.font = `600 ${fonte}px Inter, system-ui, sans-serif`;
  const linhas: string[] = [];
  let linha = "";
  for (const p of texto.split(" ")) {
    const t = linha ? linha + " " + p : p;
    if (ctx.measureText(t).width > largura - 30 && linha) { linhas.push(linha); linha = p; } else linha = t;
  }
  linhas.push(linha);
  const ls = linhas.slice(0, 3);
  c.width = largura; c.height = ls.length * (fonte + 8) + 20;
  ctx.fillStyle = fundo; ctx.beginPath(); ctx.roundRect(0, 0, c.width, c.height, 18); ctx.fill();
  ctx.font = `600 ${fonte}px Inter, system-ui, sans-serif`; ctx.fillStyle = cor; ctx.textAlign = "center"; ctx.textBaseline = "top";
  ls.forEach((l, i) => ctx.fillText(l, c.width / 2, 10 + i * (fonte + 8)));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  const esc = tamanho * 4;
  s.scale.set(esc, esc * (c.height / c.width), 1);
  s.renderOrder = 10;
  return s;
}

/** Móveis: cada aula vira um móvel diferente, para a imagem mental não se confundir. */
const MADEIRA = [0x6b4423, 0x5b3b22, 0x7a5230, 0x4a3220, 0x8a5a2b];
export const TIPOS_MOVEL = ["estante", "mesa", "baú", "poltrona", "lareira", "relógio de pé", "globo", "estátua", "piano", "armário", "cômoda", "harpa", "aquário", "trono", "escrivaninha", "espelho", "canhão", "fonte", "balança", "cavalete"] as const;
export function movel(tipo: number, cor: number): THREE.Group {
  const g = new THREE.Group();
  const w = MADEIRA[tipo % MADEIRA.length];
  switch (TIPOS_MOVEL[tipo % TIPOS_MOVEL.length]) {
    case "estante": caixa(g, 3, 4.2, 0.9, w, 0, 2.1, 0); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) caixa(g, 0.3, 0.8, 0.6, [cor, 0x9b2c2c, 0x2c5f9b, 0xe2b553][(i + j) % 4], -1.1 + j * 0.37, 0.75 + i * 1, 0.1); break;
    case "mesa": caixa(g, 3.4, 0.25, 2, w, 0, 1.6, 0); [[-1.5, -0.8], [1.5, -0.8], [-1.5, 0.8], [1.5, 0.8]].forEach(([x, z]) => caixa(g, 0.2, 1.5, 0.2, w, x, 0.75, z)); caixa(g, 0.8, 0.12, 0.6, 0xf5ecd6, 0.4, 1.8, 0.1); break;
    case "baú": caixa(g, 2.6, 1.3, 1.5, w, 0, 0.65, 0); cilindro(g, 0.75, 0.75, 2.6, w, 0, 1.3, 0, 16).rotation.z = Math.PI / 2; caixa(g, 0.3, 0.4, 0.1, 0xe2b553, 0, 1.1, 0.78, { metalness: 0.8 }); break;
    case "poltrona": caixa(g, 2, 0.6, 1.8, cor, 0, 0.7, 0); caixa(g, 2, 1.8, 0.4, cor, 0, 1.5, -0.7); caixa(g, 0.35, 1.1, 1.8, cor, -1, 1, 0); caixa(g, 0.35, 1.1, 1.8, cor, 1, 1, 0); break;
    case "lareira": caixa(g, 3.6, 3, 1, 0x8c8478, 0, 1.5, 0); caixa(g, 2, 1.6, 0.4, 0x1a1210, 0, 0.9, 0.35); esfera(g, 0.4, 0xff8a2a, 0, 0.6, 0.3, { emissive: 0xff5a00, emissiveIntensity: 1.2 }); caixa(g, 4, 0.25, 1.3, w, 0, 3.1, 0); break;
    case "relógio de pé": caixa(g, 1.1, 4.4, 0.8, w, 0, 2.2, 0); cilindro(g, 0.4, 0.4, 0.1, 0xf5ecd6, 0, 3.6, 0.42, 24).rotation.x = Math.PI / 2; break;
    case "globo": cilindro(g, 0.15, 0.6, 1.8, w, 0, 0.9, 0); esfera(g, 1, 0x2c6f9b, 0, 2.6, 0); break;
    case "estátua": caixa(g, 1.6, 1.4, 1.6, 0xd8d2c4, 0, 0.7, 0); cilindro(g, 0.45, 0.55, 2, 0xe8e2d4, 0, 2.4, 0); esfera(g, 0.45, 0xe8e2d4, 0, 3.7, 0); break;
    case "piano": caixa(g, 3.2, 1.2, 1.6, 0x111111, 0, 1.6, 0, { roughness: 0.3 }); caixa(g, 3, 0.1, 0.5, 0xf5f5f5, 0, 2.25, 0.6); [[-1.4, -0.6], [1.4, -0.6], [0, 0.6]].forEach(([x, z]) => caixa(g, 0.18, 1, 0.18, 0x111111, x, 0.5, z)); break;
    case "armário": caixa(g, 2.6, 4.6, 1.2, w, 0, 2.3, 0); caixa(g, 0.05, 4.2, 0.05, 0x2a1b10, 0, 2.3, 0.62); break;
    case "cômoda": caixa(g, 2.8, 1.8, 1.2, w, 0, 0.9, 0); for (let i = 0; i < 3; i++) caixa(g, 2.5, 0.45, 0.05, cor, 0, 0.35 + i * 0.55, 0.62); break;
    case "harpa": caixa(g, 0.3, 3.6, 0.3, 0xe2b553, -0.8, 1.8, 0, { metalness: 0.6 }); caixa(g, 1.8, 0.3, 0.3, 0xe2b553, 0, 3.5, 0, { metalness: 0.6 }); for (let i = 0; i < 7; i++) caixa(g, 0.03, 2.8, 0.03, 0xffffff, -0.6 + i * 0.22, 1.9, 0); break;
    case "aquário": caixa(g, 2.6, 0.9, 1.2, w, 0, 0.45, 0); caixa(g, 2.4, 1.6, 1, 0x7cc4ff, 0, 1.75, 0, { transparent: true, opacity: 0.45 }); esfera(g, 0.18, 0xff8a2a, 0.3, 1.8, 0); break;
    case "trono": caixa(g, 1.8, 0.7, 1.6, 0x9b2c2c, 0, 0.9, 0); caixa(g, 1.8, 3, 0.3, 0xe2b553, 0, 2.2, -0.7, { metalness: 0.7 }); break;
    case "escrivaninha": caixa(g, 3, 1.6, 1.4, w, 0, 0.8, 0); caixa(g, 0.15, 0.5, 0.15, 0xe2b553, 0.9, 1.85, 0); esfera(g, 0.2, 0xfff2b0, 0.9, 2.2, 0, { emissive: 0xffd27a, emissiveIntensity: 1 }); break;
    case "espelho": caixa(g, 1.8, 3.4, 0.2, 0xe2b553, 0, 2.2, 0, { metalness: 0.7 }); caixa(g, 1.5, 3, 0.05, 0xcfe6f0, 0, 2.2, 0.12, { metalness: 1, roughness: 0.05 }); break;
    case "canhão": cilindro(g, 0.35, 0.5, 3, 0x333333, 0, 1, 0, 16, { metalness: 0.7 }).rotation.z = Math.PI / 2.4; cilindro(g, 0.7, 0.7, 0.2, w, -0.6, 0.7, 0.6).rotation.x = Math.PI / 2; cilindro(g, 0.7, 0.7, 0.2, w, -0.6, 0.7, -0.6).rotation.x = Math.PI / 2; break;
    case "fonte": cilindro(g, 1.6, 1.8, 0.7, 0xd8d2c4, 0, 0.35, 0, 24); cilindro(g, 0.25, 0.3, 1.6, 0xd8d2c4, 0, 1.4, 0); esfera(g, 0.5, 0x7cc4ff, 0, 2.3, 0, { transparent: true, opacity: 0.7 }); break;
    case "balança": cilindro(g, 0.12, 0.3, 3, 0xe2b553, 0, 1.5, 0, 12, { metalness: 0.7 }); caixa(g, 2.6, 0.1, 0.1, 0xe2b553, 0, 3, 0, { metalness: 0.7 }); cilindro(g, 0.5, 0.5, 0.08, 0xe2b553, -1.2, 2.2, 0, 20, { metalness: 0.7 }); cilindro(g, 0.5, 0.5, 0.08, 0xe2b553, 1.2, 2.2, 0, 20, { metalness: 0.7 }); break;
    default: caixa(g, 0.15, 3.2, 0.15, w, -0.6, 1.6, 0).rotation.z = 0.15; caixa(g, 0.15, 3.2, 0.15, w, 0.6, 1.6, 0).rotation.z = -0.15; caixa(g, 1.8, 1.3, 0.08, 0xf5ecd6, 0, 2.3, 0.15);
  }
  return g;
}

/** Fio entre dois pontos (jurisprudência ↔ móvel), que pulsa. */
export const pontosDoFio = (a: THREE.Vector3, b: THREE.Vector3) =>
  new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, Math.max(2, a.distanceTo(b) * 0.25), 0)), b).getPoints(24);
export function fio(cena: Cena, a: THREE.Vector3, b: THREE.Vector3, cor = 0x7cc4ff) {
  const m = new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: 0.7 });
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pontosDoFio(a, b)), m);
  const fase = Math.random() * 6;
  cena.animar.push((t) => { m.opacity = 0.35 + 0.35 * Math.sin(t / 400 + fase); });
  cena.scene.add(l);
  return l;
}

// ---------------- Detalhes: cômodos, casas e paisagem ----------------

/** Quadro emoldurado na parede, com uma "pintura" gerada (paisagem de faixas). */
export function quadro(g: THREE.Object3D, x: number, y: number, z: number, rotY: number, semente: number, w = 2.4, h = 1.7) {
  const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = rotY;
  caixa(q, w + 0.3, h + 0.3, 0.12, 0xb8892c, 0, 0, 0, { metalness: 0.6, roughness: 0.4 });
  const c = document.createElement("canvas"); c.width = 128; c.height = 96;
  const ctx = c.getContext("2d")!;
  const paletas = [["#f2c57c", "#ddae7e", "#7fb685", "#426a5a"], ["#87b6d6", "#e8d8b0", "#5a7d5a", "#2f4a3a"], ["#e9a178", "#a8577e", "#3d2c5e", "#1d1a33"], ["#cfd8dc", "#90a4ae", "#546e7a", "#263238"]];
  const pal = paletas[semente % paletas.length];
  pal.forEach((cor, i) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, 96); for (let k = 0; k <= 128; k += 8) ctx.lineTo(k, 20 + i * 18 + Math.sin(k / 14 + semente + i) * 8); ctx.lineTo(128, 96); ctx.fill(); });
  ctx.fillStyle = "#fff6d0"; ctx.beginPath(); ctx.arc(30 + (semente * 17) % 70, 18, 7, 0, 7); ctx.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  tela.position.z = 0.07; q.add(tela);
  g.add(q); return q;
}

/** Janela com caixilho e luz entrando. */
export function janela(g: THREE.Object3D, x: number, y: number, z: number, rotY: number, noite = false) {
  const j = new THREE.Group(); j.position.set(x, y, z); j.rotation.y = rotY;
  caixa(j, 2.2, 3.2, 0.25, 0xe8e2d4, 0, 0, 0);
  caixa(j, 1.8, 2.8, 0.1, noite ? 0x1d2f4a : 0xcfe9ff, 0, 0, 0.1, { emissive: noite ? 0x0b1a33 : 0xa8d8ff, emissiveIntensity: noite ? 0.3 : 0.55 });
  caixa(j, 0.08, 2.8, 0.15, 0xe8e2d4, 0, 0, 0.15); caixa(j, 1.8, 0.08, 0.15, 0xe8e2d4, 0, 0.3, 0.15);
  caixa(j, 0.5, 3.4, 0.12, 0x7a1f2b, -1.3, 0.1, 0.2); caixa(j, 0.5, 3.4, 0.12, 0x7a1f2b, 1.3, 0.1, 0.2); // cortinas
  g.add(j); return j;
}

export function planta(g: THREE.Object3D, x: number, z: number, escala = 1) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.scale.setScalar(escala);
  cilindro(p, 0.45, 0.35, 0.8, 0xa0522d, 0, 0.4, 0);
  for (let i = 0; i < 6; i++) { const f = esfera(p, 0.45, i % 2 ? 0x2f7a4f : 0x3c8f5c, Math.cos(i) * 0.35, 1.1 + (i % 3) * 0.35, Math.sin(i) * 0.35); f.scale.set(1, 1.4, 1); }
  g.add(p); return p;
}

export function coluna(g: THREE.Object3D, x: number, z: number, h = 8.5, cor = 0xe8e2d4) {
  cilindro(g, 0.55, 0.6, h, cor, x, h / 2, z, 20);
  caixa(g, 1.5, 0.35, 1.5, cor, x, 0.18, z); caixa(g, 1.5, 0.35, 1.5, cor, x, h - 0.1, z);
}

export function porta(g: THREE.Object3D, x: number, z: number, rotY: number) {
  const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rotY;
  caixa(p, 3, 5, 0.3, 0x4a2c17, 0, 2.5, 0);
  caixa(p, 1.35, 4.6, 0.12, 0x6b4423, -0.72, 2.4, 0.18); caixa(p, 1.35, 4.6, 0.12, 0x6b4423, 0.72, 2.4, 0.18);
  esfera(p, 0.1, 0xe2b553, -0.2, 2.4, 0.3, { metalness: 0.9 }); esfera(p, 0.1, 0xe2b553, 0.2, 2.4, 0.3, { metalness: 0.9 });
  const arco = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.2, 8, 20, Math.PI), mat(0xe8e2d4)); arco.position.y = 5; p.add(arco);
  g.add(p); return p;
}

export function lustre(g: THREE.Object3D, x: number, y: number, z: number) {
  const l = new THREE.Group(); l.position.set(x, y, z);
  caixa(l, 0.06, 1.2, 0.06, 0xb8892c, 0, 0.6, 0, { metalness: 0.8 });
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 8, 28), mat(0xb8892c, { metalness: 0.8 })); aro.rotation.x = Math.PI / 2; l.add(aro);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; esfera(l, 0.13, 0xfff2b0, Math.cos(a), 0.2, Math.sin(a), { emissive: 0xffd27a, emissiveIntensity: 2 }); }
  g.add(l); return l;
}

export function tapete(g: THREE.Object3D, w: number, d: number, x: number, z: number, cor = 0x7a1f2b, borda = 0xe2b553) {
  caixa(g, w, 0.04, d, borda, x, 0.02, z);
  caixa(g, w - 0.6, 0.05, d - 0.6, cor, x, 0.03, z);
  caixa(g, w * 0.4, 0.06, d * 0.4, borda, x, 0.035, z, { roughness: 1 });
  caixa(g, w * 0.4 - 0.3, 0.07, d * 0.4 - 0.3, cor, x, 0.04, z);
}

export function cadeira(g: THREE.Object3D, x: number, z: number, rotY: number, cor = 0x5b3b22) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rotY;
  caixa(c, 0.9, 0.12, 0.9, cor, 0, 0.9, 0); caixa(c, 0.9, 1.1, 0.1, cor, 0, 1.5, -0.4);
  [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].forEach(([a, b]) => caixa(c, 0.08, 0.9, 0.08, cor, a, 0.45, b));
  g.add(c); return c;
}

/** Imóveis de tamanhos e arquiteturas diferentes: térrea, sobrado, colonial com varanda, chalé, moderna, casarão com torreão e prédio. */
export const ESTILOS_CASA = ["térrea", "sobrado", "colonial", "chalé", "moderna", "casarão", "prédio"] as const;
export function casa(g: THREE.Object3D, x: number, z: number, rotY: number, semente: number) {
  const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rotY;
  const paredes = [0xe8d8b0, 0xd9c2a0, 0xc9d6c0, 0xe0c0b0, 0xd0d8e8, 0xf0e6d6, 0xb8c4cc][semente % 7];
  const telhado = [0x8a3b2b, 0x5a4a3a, 0x3b4a6a, 0x6a3a3a, 0x2f2f2f][semente % 5];
  const estilo = ESTILOS_CASA[(semente * 3) % ESTILOS_CASA.length];
  const luz = { emissive: 0xffb84a, emissiveIntensity: 0.7 };
  const janelas = (w: number, d: number, andares: number, por: number) => {
    for (let a = 0; a < andares; a++) for (let k = 0; k < por; k++) caixa(c, 0.9, 1.1, 0.1, 0xffd27a, (k - (por - 1) / 2) * (w / por), 1.7 + a * 2.8, d / 2 + 0.05, luz);
  };
  const telhadoQuatro = (w: number, d: number, h: number, alto = 2.6) => { const t = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.75, alto, 4), mat(telhado)); t.position.y = h + alto / 2; t.rotation.y = Math.PI / 4; t.scale.set(w / Math.max(w, d), 1, d / Math.max(w, d)); t.castShadow = true; c.add(t); };
  const portaFrente = (d: number) => caixa(c, 1.1, 2.1, 0.1, 0x4a2c17, 0, 1.05, d / 2 + 0.06);
  switch (estilo) {
    case "térrea": { const w = 6, d = 5, h = 3.2; caixa(c, w, h, d, paredes, 0, h / 2, 0); telhadoQuatro(w, d, h); janelas(w, d, 1, 2); portaFrente(d); break; }
    case "sobrado": { const w = 6, d = 6, h = 6.2; caixa(c, w, h, d, paredes, 0, h / 2, 0); telhadoQuatro(w, d, h); janelas(w, d, 2, 3); portaFrente(d); caixa(c, 0.7, 2.4, 0.7, 0x8c8478, w * 0.25, h + 1.8, 0); caixa(c, 3, 0.15, 1.2, 0xe8e2d4, 0, 3.2, d / 2 + 0.6); break; }
    case "colonial": { const w = 9, d = 6, h = 3.8; caixa(c, w, h, d, paredes, 0, h / 2, 0); telhadoQuatro(w + 2, d + 3, h, 2.2); janelas(w, d, 1, 4); portaFrente(d);
      for (let k = 0; k < 5; k++) cilindro(c, 0.15, 0.15, h, 0xf5f0e4, -w / 2 + 0.5 + k * ((w - 1) / 4), h / 2, d / 2 + 1.3, 8); caixa(c, w + 1, 0.2, 2, 0x8c8478, 0, 0.1, d / 2 + 1); break; }
    case "chalé": { const w = 5, d = 6, h = 2.6; caixa(c, w, h, d, 0x7a5230, 0, h / 2, 0);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.01, w * 0.8, 4.5, 3), mat(telhado)); t.rotation.z = Math.PI / 2; t.rotation.y = Math.PI / 2; t.scale.set(1, d / 4.2, 1); t.position.y = h + 1.9; t.castShadow = true; c.add(t);
      janelas(w, d, 1, 2); portaFrente(d); caixa(c, 0.6, 3, 0.6, 0x6a6a6a, -w * 0.25, h + 2.5, 0); break; }
    case "moderna": { const w = 9, d = 6, h = 3.4; caixa(c, w, h, d, 0xf0f0ec, 0, h / 2, 0); caixa(c, w * 0.6, h, d * 0.8, 0x3a3a3a, w * 0.15, h * 1.5, -0.4);
      caixa(c, w * 0.55, h * 0.8, 0.1, 0x9fd3ff, -w * 0.15, h / 2, d / 2 + 0.05, { emissive: 0x2a5a80, emissiveIntensity: 0.6, metalness: 0.5, roughness: 0.1 });
      caixa(c, w * 0.5, h * 0.7, 0.1, 0x9fd3ff, w * 0.15, h * 1.5, d * 0.4 - 0.35, { emissive: 0x2a5a80, emissiveIntensity: 0.6 }); caixa(c, 4, 0.1, 2.5, 0x5fb0d8, -w * 0.25, 0.08, d / 2 + 2.2); break; }
    case "casarão": { const w = 11, d = 8, h = 6.5; caixa(c, w, h, d, paredes, 0, h / 2, 0); telhadoQuatro(w, d, h, 3); janelas(w, d, 2, 5); portaFrente(d);
      cilindro(c, 1.6, 1.6, h + 3, paredes, w / 2, (h + 3) / 2, d / 2, 16); const cone = new THREE.Mesh(new THREE.ConeGeometry(2, 3.5, 16), mat(telhado)); cone.position.set(w / 2, h + 4.75, d / 2); c.add(cone);
      caixa(c, 3, 0.2, 1, 0xe8e2d4, 0, h * 0.5, d / 2 + 0.5); break; }
    default: { const w = 7, d = 7, andares = 4 + (semente % 4), h = andares * 2.8 + 0.6; caixa(c, w, h, d, [0xb8c4cc, 0xc9b8a0, 0xa8b8a8][semente % 3], 0, h / 2, 0); janelas(w, d, andares, 3);
      caixa(c, w + 0.3, 0.4, d + 0.3, 0x6a6a6a, 0, h + 0.2, 0); portaFrente(d); }
  }
  caixa(c, 10, 0.06, 3, 0x3c8f5c, 0, 0.03, 5);
  g.add(c); return c;
}

export function arvore(g: THREE.Object3D, x: number, z: number, semente: number) {
  const a = new THREE.Group(); a.position.set(x, 0, z);
  const h = 2 + (semente % 3);
  cilindro(a, 0.25, 0.35, h, 0x5a3a22, 0, h / 2, 0, 8);
  if (semente % 2) { const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4, 8), mat(0x2f6a3f)); cone.position.y = h + 1.6; cone.castShadow = true; a.add(cone); }
  else [0, 1, 2].forEach((i) => esfera(a, 1.3 - i * 0.2, i % 2 ? 0x3c8f5c : 0x2f7a4f, (i - 1) * 0.5, h + 0.8 + i * 0.6, 0));
  g.add(a); return a;
}

export function poste(g: THREE.Object3D, x: number, z: number) {
  cilindro(g, 0.1, 0.14, 4.5, 0x222222, x, 2.25, z, 8, { metalness: 0.6 });
  esfera(g, 0.32, 0xfff2b0, x, 4.6, z, { emissive: 0xffd27a, emissiveIntensity: 1.6 });
}

// ---------------- Modelos e texturas reais (Poly Haven, CC0; janela de Saandy, CC-BY 4.0) ----------------
import { GLTFLoader as Carregador } from "three/examples/jsm/loaders/GLTFLoader.js";

/** Móvel desenhado → modelo real equivalente (em public/modelos). */
export const MODELO_DO_MOVEL: Record<string, string> = {
  "estante": "wooden_bookshelf_worn", "mesa": "gothic_coffee_table", "baú": "treasure_chest", "poltrona": "Rockingchair_01",
  "relógio de pé": "vintage_grandfather_clock_01", "estátua": "gothic_statue", "armário": "vintage_cabinet_01", "cômoda": "vintage_wooden_drawer_01",
  "espelho": "ornate_mirror_01", "escrivaninha": "dining_table", "trono": "painted_wooden_sofa", "aquário": "wine_barrel_01",
  "globo": "antique_ceramic_vase_01", "harpa": "wooden_candlestick", "cavalete": "mantel_clock_01", "fonte": "potted_plant_02",
};
const cacheModelos = new Map<string, Promise<THREE.Group | null>>();
/** Carrega um .gltf/.glb de public/ (uma vez só) e devolve uma cópia já com a altura pedida e apoiada no chão. */
/** Filtragem anisotrópica máxima do vídeo: pedra e tijolo nítidos mesmo vistos de lado ou de longe. */
let ANISO = 8;
export function afinarTexturas(obj: THREE.Object3D) {
  obj.traverse((o) => {
    const ms = o as THREE.Mesh;
    if (!ms.isMesh) return;
    (Array.isArray(ms.material) ? ms.material : [ms.material]).forEach((m) => {
      const mm = m as THREE.MeshStandardMaterial;
      for (const t of [mm.map, mm.normalMap, mm.roughnessMap, mm.aoMap, mm.emissiveMap]) if (t) { t.anisotropy = ANISO; t.needsUpdate = true; }
      if (mm.map) mm.map.colorSpace = THREE.SRGBColorSpace;
    });
  });
}

export async function modeloReal(caminho: string, altura: number): Promise<THREE.Group | null> {
  if (!cacheModelos.has(caminho)) cacheModelos.set(caminho, new Promise((ok) => new Carregador().load(caminho, (g) => ok(g.scene), undefined, () => ok(null))));
  const base = await cacheModelos.get(caminho)!;
  if (!base) return null;
  const c = base.clone(true);
  const caixa = new THREE.Box3().setFromObject(c), t = caixa.getSize(new THREE.Vector3());
  c.scale.setScalar(altura / Math.max(t.y, 0.001));
  const c2 = new THREE.Box3().setFromObject(c), m = c2.getCenter(new THREE.Vector3());
  c.position.set(-m.x, -c2.min.y, -m.z);
  c.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
  afinarTexturas(c);
  const g = new THREE.Group(); g.add(c); return g;
}
export const caminhoMovel = (id: string) => `/modelos/${id}/${id}_1k.gltf`;

const cacheTex = new Map<string, THREE.Texture>();
/** Material com textura real (cor, relevo e rugosidade), repetida `rx` × `ry` vezes. */
export function materialTextura(nome: "parede" | "pedra" | "madeira" | "piso" | "muralha" | "parede2" | "tabuas" | "portao", rx: number, ry: number) {
  const ld = new THREE.TextureLoader();
  const t = (suf: string, cor = false) => {
    const k = `${nome}_${suf}`;
    if (!cacheTex.has(k)) { const x = ld.load(`/texturas/${k}.jpg`); x.wrapS = x.wrapT = THREE.RepeatWrapping; if (cor) x.colorSpace = THREE.SRGBColorSpace; cacheTex.set(k, x); }
    const x = cacheTex.get(k)!.clone(); x.repeat.set(rx, ry); x.needsUpdate = true; return x;
  };
  const mat = new THREE.MeshStandardMaterial({ map: t("cor", true), normalMap: t("normal"), roughnessMap: t("rugosidade"), roughness: 1 });
  for (const x of [mat.map, mat.normalMap, mat.roughnessMap]) if (x) x.anisotropy = ANISO;
  return mat;
}
