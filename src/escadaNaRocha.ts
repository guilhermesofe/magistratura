// TRIBUTÁRIO, a parte de fora (25/12): cada sala atravessa a rocha; sai-se do outro lado, sobe-se a escada encostada no paredão e entra-se na sala do andar de cima.
// Eixo: a porta de saída fica em x = 0, z = 0; a rocha vai até z = -D; dali para -z, a escada e o cânion. x corre pelo paredão. As peças vêm de scripts/escada-rocha.py.
// SÓ APARECE quando se sai: as duas portas de correr fecham a vista (ver GaleriaPorDentro, passagens).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Pedreiro, type V3 } from "./pedreiro";

/* ============ MEDIDAS (metros), as mesmas do script ============ */
export const ANDAR = 4.814; // quanto se sobe de uma sala para a outra
export const PORTA_DE_CIMA = 12.6; // onde fica a porta da sala seguinte, pelo paredão
const D = 1.8, X0 = 2.1, X1 = -2.037, XP = -3.402, XF = 15.01, ZF = -4.2, ZM = -1.411, Z2 = -2.822, M = ANDAR / 2, VAO = { L: 1.9, H: 3.05 };
const ACIMA = 5, ABAIXO = 5; // andares desenhados para cima e para baixo de quem está ali
const FORA = "/galerias/salas/tributario/fora/";
/** De que ponto do cânion se olha: ponto (nas medidas do arquivo), rumo do vazio (rad) e tamanho. */
const SITIO = { p: [-5, -13.6, -86] as V3, rumo: 0.25, k: 4 };
const SOL = new THREE.Vector3(0.62, 0.6, -0.5).normalize();

/** Altura do piso em (x, z) para quem está na altura y; null: ali não se pisa. */
export function pisoDeFora(x: number, z: number, y: number): number | null {
  const g = 0.3, w = z + D, perto = (h: number) => (Math.abs(h - y) < 0.6 ? h : null), em = (a: number, b: number, v: number) => v > a && v < b;
  if (w > -g) { // dentro da rocha: os dois túneis
    if (z > 0.4) return null;
    return Math.abs(x) < VAO.L / 2 - g ? perto(0) : Math.abs(x - PORTA_DE_CIMA) < VAO.L / 2 - g ? perto(ANDAR) : null;
  }
  const lance1 = em(ZF + g, Z2 - g, w), lance2 = em(Z2 + g, ZM - g, w);
  if (em(X1, X0 + g, x)) { // os lances são rampas lisas
    const t = Math.min(1, Math.max(0, (X0 - x) / (X0 - X1))), h = lance1 ? perto(M * t) : lance2 ? perto(ANDAR - M * t) : null; if (h !== null) return h; }
  if (em(XP + g, X1 + 0.01, x) && em(ZF + g, ZM - g, w)) return perto(M);
  if (Math.hypot(x - 2.14, w - ZM) < 0.26 || Math.hypot(x - 3.49, w - ZM) < 0.26) return null; // postes
  if (!(em(X0 + g, XF - g, x) && w > ZF + g) && !(em(XP + g, X0 + g + 0.01, x) && w > ZM + g)) return null;
  return perto(0) ?? perto(ANDAR);
}

/* ============ LUZ ============ */
const f = (n: number) => n.toFixed(3);
/** Fim de tarde: sol de lado (com a sombra da escada na rocha), céu por cima e o claro quente que o cânion devolve. Dentro dos túneis, uma fita âmbar. */
export const LUZ_FORA = `
uniform sampler2D sombraDoSol; uniform mat4 paraSol;
float solAqui(vec3 p) {
  vec3 q = (paraSol * vec4(p, 1.0)).xyz * 0.5 + 0.5; if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return 1.0; float s = 0.0;
  for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -0.35 : 0.35, i == 0 || i == 2 ? -0.35 : 0.35) / 1024.0; float d = texture2D(sombraDoSol, q.xy + o).r; s += d > 0.999 ? 0.25 : step(q.z - 0.0042, d) * 0.25; }
  return s;
}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float dentro = max(p.z + ${f(D - 0.05)}, 0.0), aberto = exp(-dentro / 0.75);
  vec3 ceu = vec3(0.56, 0.68, 0.88) * (0.42 + 0.38 * n.y - 0.16 * n.z), volta = vec3(0.86, 0.55, 0.38) * (0.30 - 0.16 * n.y - 0.14 * n.z);
  vec3 total = (ceu + volta) * aberto + vec3(1.0, 0.82, 0.58) * 2.9 * max(dot(n, vec3(${f(SOL.x)}, ${f(SOL.y)}, ${f(SOL.z)})), 0.0) * step(0.0, dot(g, vec3(${f(SOL.x)}, ${f(SOL.y)}, ${f(SOL.z)})) + 0.1) * solAqui(p) * step(p.z, ${f(-D + 0.7)});
  if (p.z > ${f(-D - 0.06)}) { float y = mod(p.y + 0.4, ${f(ANDAR)}) - 0.4; total += vec3(1.0, 0.70, 0.42) * (0.18 + 0.75 / (0.5 + max(y, 0.0))) * smoothstep(-0.1, 0.5, dentro); }
  return total * 3.14159;
}`;
export interface SolDeFora { mapa: { value: THREE.Texture | null }; matriz: { value: THREE.Matrix4 } }
export const solDeFora = (): SolDeFora => ({ mapa: { value: null }, matriz: { value: new THREE.Matrix4() } });
/** Só da rocha de perto: mistura a foto com ela mesma noutra escala (não se vê repetir), mancha escura escorrida, e os vãos das portas. */
export const ROCHA_GLSL = `
float acaso(vec2 v) { return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
float nuvem(vec2 v) { vec2 i = floor(v), q = fract(v); q = q * q * (3.0 - 2.0 * q); return mix(mix(acaso(i), acaso(i + vec2(1.0, 0.0)), q.x), mix(acaso(i + vec2(0.0, 1.0)), acaso(i + vec2(1.0, 1.0)), q.x), q.y); }`;
export const FUROS = `{ float yf = mod(vPs.y + 0.3, ${f(ANDAR)}) - 0.3; if (yf < ${f(VAO.H + 0.2)} && min(abs(vPs.x), abs(vPs.x - ${f(PORTA_DE_CIMA)})) < ${f(VAO.L / 2 + 0.2)}) discard; }`;

/* ============ PEÇAS ============ */
export interface MateriaisDeFora { paraSala: { value: THREE.Matrix4 }; penhasco: THREE.Material; aco: THREE.Material; portal: THREE.Material; pisoTunel: THREE.Material; folha: THREE.Material; canion: THREE.MeshBasicMaterial; ceuAberto: THREE.Material; fita: THREE.Material; sol: SolDeFora }
/** O cânion ao longe: a foto do usuário, com a bruma dourada da distância. Some por trás da rocha de perto. */
export function pintarCanion(m: THREE.MeshBasicMaterial, paraSala: { value: THREE.Matrix4 }) {
  m.onBeforeCompile = (s) => { s.uniforms.paraSala = paraSala;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 pc; uniform mat4 paraSala;").replace("#include <begin_vertex>", "#include <begin_vertex>\npc = (paraSala * modelMatrix * vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 pc;").replace("#include <map_fragment>", `#include <map_fragment>
      if (pc.z > -13.0 && pc.x > -34.0 && pc.x < 46.0) discard;
      diffuseColor.rgb = pow(diffuseColor.rgb, vec3(1.0, 1.04, 1.1)) * vec3(1.32, 1.18, 1.06);
      float longe = length(pc); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.68, 0.56), 0.5 * (1.0 - exp(-longe / 420.0)));`); };
  m.customProgramCacheKey = () => "tributario-canion"; return m;
}
const portas = (): [number, number][] => { const l: [number, number][] = []; for (let k = -ABAIXO; k <= ACIMA; k++) l.push([0, k], [PORTA_DE_CIMA, k]); return l; };
/** Batentes de concreto em todos os andares; os dois túneis abertos; portas fechadas nos outros andares. */
function vaos(p: Pedreiro) {
  const a = VAO.L / 2, h = VAO.H, e = 0.36, z0 = -D - 0.05, z1 = -D + 0.75;
  for (const [x, k] of portas()) {
    const y = k * ANDAR, abre = (x === 0 && k === 0) || (x > 0 && k === 1);
    p.caixa("portal", x - a - e, x - a, y - 0.2, y + h + e, z0, z1, k); p.caixa("portal", x + a, x + a + e, y - 0.2, y + h + e, z0, z1, k); p.caixa("portal", x - a, x + a, y + h, y + h + e, z0, z1, k);
    p.caixa("pisoTunel", x - a, x + a, y - 0.2, y, z0, abre ? 0 : z1);
    if (!abre) { p.caixa("folha", x - a, x + a, y, y + h, z1 - 0.06, z1, k); p.caixa("fita", x - a + 0.05, x + a - 0.05, y + h - 0.03, y + h - 0.01, z1 - 0.2, z1 - 0.16); continue; }
    const f0 = x ? -0.42 : -0.1; // onde o túnel começa, depois da porta de correr
    for (const s of [-1, 1]) { p.poly("portal", [[x + s * a, y, z1], [x + s * a, y, f0], [x + s * a, y + h, f0], [x + s * a, y + h, z1]], [-s, 0, 0], [x + s * a, y, z1]);
      p.poly("portal", [[x + s * a, y, f0], [x + s * (a + 0.4), y, f0], [x + s * (a + 0.4), y + h + 0.3, f0], [x + s * a, y + h + 0.3, f0]], [0, 0, 1]); p.caixa("fita", x + s * (a - 0.05), x + s * (a - 0.02), y + 0.004, y + 0.03, z1, f0 - 0.05); }
    p.poly("portal", [[x - a, y + h, z1], [x + a, y + h, z1], [x + a, y + h, f0], [x - a, y + h, f0]], [0, -1, 0]);
    if (x) p.poly("pisoTunel", [[x - 1.2, y + 0.001, 0], [x + 1.2, y + 0.001, 0], [x + 1.2, y + 0.001, f0], [x - 1.2, y + 0.001, f0]], [0, 1, 0]);
  }
}
/** A rocha de perto: malha com o relevo da própria foto; plana só o bastante para a escada encostar, e some para trás nas beiradas. */
export function rocha(altura: (u: number, v: number) => number, passo = 0.3): THREE.BufferGeometry {
  const xa = -36, xb = 48, ya = -30, yb = 34, nx = Math.round((xb - xa) / passo), ny = Math.round((yb - ya) / passo), P = new Float32Array((nx + 1) * (ny + 1) * 3), U = new Float32Array((nx + 1) * (ny + 1) * 2), I: number[] = [];
  const onda = (x: number, y: number) => 0.5 + 0.25 * Math.sin(x * 0.31 + 1.7 * Math.sin(y * 0.13)) + 0.25 * Math.sin(y * 0.22 + 1.3 * Math.sin(x * 0.17 + 2));
  for (let j = 0, i = 0; j <= ny; j++) for (let k = 0; k <= nx; k++, i++) {
    const x = xa + ((xb - xa) * k) / nx, y = ya + ((yb - ya) * j) / ny, fora = Math.max(0, XP - 1.2 - x, x - XF - 1.2), solto = Math.min(1, fora / 6), beira = Math.max(0, fora - 14) / 16, alto = Math.max(0, y - 20) / 14;
    let z = -D + 0.5 - 0.62 * altura(x / 7, y / 7) + 0.25 * solto - solto * 2.4 * onda(x, y) - solto * 0.8 * altura(x / 19 + 0.3, y / 19) + 16 * beira * beira + 7 * alto * alto;
    if (!solto) z = Math.max(z, -D + 0.02);
    P.set([x, y, z], i * 3); U.set([x, y], i * 2);
    if (j < ny && k < nx) I.push(i, i + nx + 1, i + 1, i + 1, i + nx + 1, i + nx + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("medida", new THREE.BufferAttribute(U, 2)); g.setAttribute("uv", new THREE.BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const guardado = new Map<string, Promise<Record<string, THREE.BufferGeometry>>>();
const traz = (nome: string) => { let p = guardado.get(nome); if (!p) { p = new GLTFLoader().loadAsync(FORA + nome).then(({ scene }) => { const r: Record<string, THREE.BufferGeometry> = {}; scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.setAttribute("medida", m.geometry.getAttribute("uv")); r[m.name] = m.geometry; } }); return r; }); p.catch(() => guardado.delete(nome)); guardado.set(nome, p); } return p; };
const lerAltura = async () => { const im = await new THREE.ImageLoader().loadAsync(FORA + "penhasco-altura.png"), c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d", { willReadFrequently: true })!; x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, 256, 256).data;
  const em = (i: number, j: number) => d[(((j % 256) + 256) % 256) * 1024 + (((i % 256) + 256) % 256) * 4] / 255;
  return (u: number, v: number) => { const a = u * 256 - 0.5, b = (1 - v) * 256 - 0.5, i = Math.floor(a), j = Math.floor(b), s = a - i, t = b - j; return (em(i, j) * (1 - s) + em(i + 1, j) * s) * (1 - t) + (em(i, j + 1) * (1 - s) + em(i + 1, j + 1) * s) * t; }; };

/** Monta a parte de fora no grupo g (na porta de saída da sala de baixo). nivel: o andar da sala de baixo (0 = a primeira). Devolve quem prepara a sombra do sol, uma vez só. */
export async function construirFora(g: THREE.Group, mats: MateriaisDeFora, nivel: number): Promise<(r: THREE.WebGLRenderer) => void> {
  g.updateWorldMatrix(true, false); mats.paraSala.value.copy(g.matrixWorld).invert();
  const [esc, can, altura] = await Promise.all([traz("escada.glb"), traz("canion.glb"), lerAltura()]);
  const p = new Pedreiro(); vaos(p); p.montar(g, mats as unknown as Record<string, unknown>);
  const n = ABAIXO + ACIMA + 1, torre = new THREE.InstancedMesh(esc.andar, mats.aco, n), m = new THREE.Matrix4(); torre.name = "escada"; torre.frustumCulled = false;
  for (let i = 0; i < n; i++) torre.setMatrixAt(i, m.makeTranslation(0, (i - ABAIXO) * ANDAR, -D)); g.add(torre);
  for (const [nome, k] of [["fecha-desce", 0], ["fecha-sobe", 1]] as const) { const q = new THREE.Mesh(esc[nome], mats.aco); q.position.set(0, k * ANDAR, -D); q.name = nome; g.add(q); } // a escada continua, mas o passeio é só entre as duas salas
  const r = new THREE.Mesh(rocha(altura), mats.penhasco); r.name = "penhasco"; g.add(r);
  const c = new THREE.Mesh(can.canion, mats.canion), { p: s, rumo, k } = SITIO; c.name = "canion"; c.scale.setScalar(k); c.rotation.y = rumo + Math.PI / 2; c.position.set(-s[0] * k, -s[1] * k - nivel * ANDAR, -s[2] * k).applyAxisAngle(new THREE.Vector3(0, 1, 0), c.rotation.y); c.frustumCulled = false; g.add(c);
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(760, 48, 24), mats.ceuAberto); ceu.name = "ceu-de-fora"; ceu.frustumCulled = false; g.add(ceu);
  return (rr) => { // sombra da escada na rocha e nela mesma: um desenho só, visto do sol (nada se mexe ali)
    const alvo = new THREE.WebGLRenderTarget(1024 * 2, 1024 * 2, { depthTexture: new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType) }), R = 13, cam = new THREE.OrthographicCamera(-R, R, R, -R, 1, 61), meio = new THREE.Vector3(5.2, ANDAR / 2, -D - 2), so = new THREE.Scene();
    const t = new THREE.InstancedMesh(esc.andar, new THREE.MeshBasicMaterial(), n); t.instanceMatrix.copy(torre.instanceMatrix); t.frustumCulled = false; so.add(t);
    cam.position.copy(meio).addScaledVector(SOL, 30); cam.lookAt(meio); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const antes = rr.getRenderTarget(); rr.setRenderTarget(alvo); rr.clear(); rr.render(so, cam); rr.setRenderTarget(antes); (t.material as THREE.Material).dispose(); t.dispose();
    mats.sol.mapa.value = alvo.depthTexture; mats.sol.matriz.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  };
}

/* ============ AS PORTAS DE CORRER ============ */
/** Folha de corten com puxador de latão, no vão (largura l) que olha para +z. Quem a move é a galeria. */
export function folhaDeCorrer(nome: string, l: number, mats: { corten: THREE.Material; latao: THREE.Material }) {
  const p = new Pedreiro(), g = new THREE.Group(), a = l / 2 + 0.06, h = VAO.H + 0.06; p.caixa("corten", -a, a, 0.006, h, -0.03, 0.03); for (const z of [-0.05, 0.05]) p.caixa("latao", a - 0.3, a - 0.26, 0.85, 1.75, z - 0.02, z + 0.02);
  p.montar(g, mats); g.name = nome; g.userData.passo = l + 0.12; return g;
}
