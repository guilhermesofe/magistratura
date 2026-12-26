// PEIXES de Direito Constitucional (usuário, 26/12: "vários peixinhos, deixe-os nadando naturalmente em todas as salas").
// O corpo e a batida da cauda são dos modelos enviados (scripts/peixes.mjs). O rumo é decidido aqui: cada um passeia, desliza, desvia da borda, da pedra e dos outros.
// Leve: poucos peixes, e a conta só anda no tanque que está à vista.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { BORDA, NIVEL, TRES_TACAS, type Agua } from "./agua";

/** Onde os peixes nadam, medido do centro da água: retângulo (a, b) ou círculo (r), menos as pedras do meio. */
export type Lago = { x: number; y: number; z: number; a: number; b: number; r?: number; /** x, z, meia-largura, meia-profundidade */ pedras: [number, number, number, number][]; /** comprimento do peixe */ tam: number; n: number; raso: boolean };
export type Peixe = { x: number; z: number; rumo: number; v: number; tam: number; fundo: number; /** ritmo próprio */ s: number; nado: number; curva: number; /** segundos que faltam da arrancada */ corre: number; /** o acaso de cada um */ k: number };

export const espelhoRaso = (h: number) => h < 0.15;
export function lagoDe(est: string, a: Agua): Lago | null {
  if (a.t === "taca") { const r = a.tres ? TRES_TACAS.bacia.dentro : a.R - 0.2, m = a.tres ? 0.5 : 0.42; return { x: a.x, y: a.tres ? TRES_TACAS.bacia.y : 0.38, z: a.z, a: r, b: r, r, pedras: [[0, 0, m, m]], tam: 0.24, n: 6, raso: true }; }
  if (est === "plintos" && a.livre) return null; // lâmina d'água em cima dos blocos: o cardume fica no tanque do fundo
  const B = Math.min(BORDA, a.w * 0.14), A = a.w / 2 - B, D = a.d / 2 - B, meio = a.vao ? a.vao / 2 : est === "cubo" ? 2.2 : 0, vao = Math.min(A, D) - meio, area = 4 * (A * D - meio * meio);
  return { x: a.x, y: (a.y ?? 0) + Math.max(0.03, a.h - NIVEL), z: a.z, a: A, b: D, pedras: meio ? [[0, 0, meio, meio]] : [], tam: Math.min(0.4, Math.max(0.17, vao * (meio ? 0.55 : 0.42))), n: Math.min(9, Math.max(2, Math.round(area / 1.1) + 1)), raso: espelhoRaso(a.h) };
}
/** Distância até a pedra mais próxima (negativa = dentro dela). */
export const folga = (l: Lago, x: number, z: number) => { let d = l.r ? l.r - Math.hypot(x, z) : Math.min(l.a - Math.abs(x), l.b - Math.abs(z));
  for (const [px, pz, w, p] of l.pedras) { const ex = Math.abs(x - px) - w, ez = Math.abs(z - pz) - p; d = Math.min(d, ex > 0 && ez > 0 ? Math.hypot(ex, ez) : Math.max(ex, ez)); } return d; };

export function cardume(l: Lago, semente: number): Peixe[] {
  let k = (semente % 2147483646) + 1; const ac = () => (k = (k * 16807) % 2147483647) / 2147483647, ps: Peixe[] = []; for (let i = 0; i < 5; i++) ac();
  for (let i = 0; i < l.n; i++) { const tam = l.tam * (0.75 + 0.45 * ac()); let x = 0, z = 0, melhor = -9; // o lugar mais livre de uma dúzia de sorteios
    for (let t = 0; t < 24; t++) { const u = (2 * ac() - 1) * l.a, w = (2 * ac() - 1) * l.b, f = Math.min(folga(l, u, w) - tam / 2, ...ps.map((p) => Math.hypot(p.x - u, p.z - w) - tam)); if (f > melhor) { melhor = f; x = u; z = w; } }
    let rumo = 0; melhor = -9; for (let t = 0; t < 8; t++) { const g = ac() * 6.2832, f = Math.min(folga(l, x + Math.cos(g) * tam, z + Math.sin(g) * tam), folga(l, x - Math.cos(g) * tam * 0.5, z - Math.sin(g) * tam * 0.5)); if (f > melhor) { melhor = f; rumo = g; } }
    ps.push({ x, z, rumo, v: 0.1, tam, fundo: 0.05 + 0.14 * ((i + ac()) / l.n), s: ac() * 100, nado: ac() * 10, curva: 0, corre: 0, k: 1 + Math.floor(ac() * 2147483000) }); }
  return ps;
}
/** Vão entre dois corpos (negativo = encostados) e para que lado p deve se afastar. O corpo é uma linha de 0,8 comprimento com 0,13 de meia-largura. */
export function encosto(p: Peixe, o: Peixe) { let vao = 9, x = 0, z = 0; const a = Math.cos(p.rumo) * p.tam, b = Math.sin(p.rumo) * p.tam, c = Math.cos(o.rumo) * o.tam, d = Math.sin(o.rumo) * o.tam, L = (p.tam + o.tam) * 0.13;
  if (Math.hypot(p.x - o.x, p.z - o.z) > p.tam + o.tam) return { vao, x, z };
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const u = p.x + a * i * 0.2 - o.x - c * j * 0.2, w = p.z + b * i * 0.2 - o.z - d * j * 0.2, e = Math.hypot(u, w) || 1e-6; if (e - L < vao) { vao = e - L; x = u / e; z = w / e; } } return { vao, x, z }; }
const RUMOS = [0, 0.3, -0.3, 0.65, -0.65, 1.05, -1.05, 1.6, -1.6, 2.3, -2.3];
/** Um passo do cardume. t: segundos do relógio; dt: segundos desde o último passo. */
export function nadar(l: Lago, ps: Peixe[], t: number, dt: number) {
  for (const p of ps) { const { tam } = p, folgado = tam * 0.26, ac = () => (p.k = (p.k * 16807) % 2147483647) / 2147483647;
    /** quanto há de livre num rumo: pedra, borda e o lugar onde os outros vão estar */
    const livre = (g: number, d: number) => { const x = p.x + Math.cos(p.rumo + g) * d, z = p.z + Math.sin(p.rumo + g) * d, T = Math.min(1.5, d / Math.max(p.v, tam * 0.4)); let f = folga(l, x, z) - tam * 0.3;
      for (const o of ps) if (o !== p && Math.hypot(o.x - p.x, o.z - p.z) < 3 * tam + o.v) { const u = o.x + Math.cos(o.rumo) * o.v * T - x, w = o.z + Math.sin(o.rumo) * o.v * T - z; f = Math.min(f, Math.hypot(u, w) - (tam + o.tam) * 0.55); } return f; };
    const vista = tam * 0.9 + p.v * 0.6, passeio = 0.5 * Math.sin(t * 0.23 + p.s * 7) + 0.4 * Math.sin(t * 0.61 + p.s * 3); // sem pressa
    let quer = 0, nota = -99, frente = 0; for (const g of RUMOS) { const f = Math.min(livre(g, vista), livre(g, vista * 0.5) + tam * 0.05); if (!g) frente = f; const q = Math.min(f, tam * 0.35) / tam * 5 - 0.42 * Math.abs(g - passeio) - (g * p.curva < 0 ? 0.35 : 0); if (q > nota) { nota = q; quer = g; } } // vira para onde há espaço, e não muda de ideia no meio
    if (Math.abs(quer) < 0.31 && frente > 0) quer = passeio;
    // ARRANCADA (pedido do usuário): de vez em quando, ao acaso, um dispara e depois volta ao passeio. Só com o caminho livre.
    if (p.corre > 0) p.corre = frente < 0 ? 0 : p.corre - dt; else if (ac() < dt / 40 && livre(0, tam * 2) > 0 && livre(0, tam * 1.2) > 0) p.corre = 0.5 + 0.8 * ac();
    const impulso = Math.max(0, Math.sin(t * 0.37 + p.s * 11) * Math.sin(t * 0.21 + p.s * 5)); // ora bate a cauda, ora só desliza
    const alvo = p.corre > 0 ? tam * 2.8 : tam * (0.34 + 0.8 * impulso) * (frente < 0 ? 0.6 : 1); p.v += (alvo - p.v) * Math.min(1, dt * (p.corre > 0 ? 6 : alvo > p.v ? 1.6 : p.v > tam * 1.4 ? 1.7 : 0.7));
    p.curva += (Math.max(-2.6, Math.min(2.6, quer * 2)) - p.curva) * Math.min(1, dt * 3); p.rumo += p.curva * dt * (0.4 + Math.min(0.6, p.v / tam));
    const vao = () => ps.reduce((m, o) => (o === p ? m : Math.min(m, encosto(p, o).vao)), 9), antes = vao(), x0 = p.x, z0 = p.z;
    p.x += Math.cos(p.rumo) * p.v * dt; p.z += Math.sin(p.rumo) * p.v * dt; if (antes < tam * 0.5) { const v = vao(); if (v < tam * 0.09 && v < antes) { p.x = x0; p.z = z0; p.v *= 1 - Math.min(1, dt * 5); p.corre = 0; } } // nunca avança por cima de outro
    for (const o of ps) { if (o === p) continue; const e = encosto(p, o), falta = (tam + o.tam) * 0.06 - e.vao; if (falta <= 0) continue; const q = Math.min(falta, dt * tam * 0.9); p.x += e.x * q; p.z += e.z * q; } // perto demais: escorrega de lado
    const f = folga(l, p.x, p.z); if (f < folgado) { const h = 0.01, gx = folga(l, p.x + h, p.z) - folga(l, p.x - h, p.z), gz = folga(l, p.x, p.z + h) - folga(l, p.x, p.z - h), m = Math.hypot(gx, gz) || 1; p.x += (gx / m) * (folgado - f); p.z += (gz / m) * (folgado - f); } // rente à borda: acompanha a pedra
    p.nado += dt * (0.35 + 1.5 * (p.v / tam) + 0.25 * Math.abs(p.curva)); }
}

const FIM = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}";
export type Especie = { geo: THREE.BufferGeometry; mat: (l: Lago, noite: boolean) => THREE.ShaderMaterial };
const uma = async (nome: string, quadros: number, ritmo: number): Promise<Especie> => {
  const [gl, nado] = await Promise.all([new GLTFLoader().loadAsync(`/galerias/salas/civica/peixes/${nome}.glb`), new THREE.TextureLoader().loadAsync(`/galerias/salas/civica/peixes/${nome}-nado.png`)]);
  nado.flipY = false; nado.generateMipmaps = false; nado.minFilter = nado.magFilter = THREE.NearestFilter; let geo!: THREE.BufferGeometry, foto!: THREE.Texture;
  gl.scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { geo = m.geometry; foto = (m.material as THREE.MeshStandardMaterial).map!; } });
  return { geo, mat: (l, noite) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { foto: { value: foto }, nado: { value: nado }, agua: { value: new THREE.Vector4(l.a, l.b, l.r ?? 0, l.pedras[0]?.[2] ?? 0) } },
    // jeito: momento da batida, curva do corpo, cor. O peixe é visto ATRAVÉS da água: vai para o plano logo abaixo da superfície, no mesmo raio do olhar; por isso cabe até num espelho raso, e a borda o esconde como deve.
    vertexShader: `attribute vec3 jeito; uniform sampler2D nado; varying vec2 vU; varying vec3 vN; varying vec2 vF, vA;
vec3 desvio(float f){ return (texelFetch(nado, ivec2(gl_VertexID, int(mod(f, ${quadros}.0))), 0).rgb - 0.5) * 0.5; }
void main(){ vU = uv; float f = jeito.x * ${(quadros * ritmo).toFixed(2)}, a = floor(f); vec3 p = position + mix(desvio(a), desvio(a + 1.0), f - a);
  float g = jeito.y * p.x * 0.22; p.z += g * p.x; // o corpo acompanha a curva
  vec4 P = modelMatrix * instanceMatrix * vec4(p, 1.0); vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
  float y0 = modelMatrix[3].y, fundo = max(y0 - P.y, 0.0), y = y0 - 0.008 - fundo * 0.045; vF = vec2(fundo, jeito.z);
  vec3 Q = P.xyz + (cameraPosition - P.xyz) * clamp((y - P.y) / max(cameraPosition.y - P.y, 0.05), 0.0, 1.0); vA = (transpose(mat3(modelMatrix)) * (Q - modelMatrix[3].xyz)).xz; gl_Position = projectionMatrix * viewMatrix * vec4(Q, 1.0); }`,
    fragmentShader: `uniform sampler2D foto; varying vec2 vU; varying vec3 vN; varying vec2 vF, vA; uniform vec4 agua;
void main(){ vec2 m = abs(vA); if (agua.z > 0.0 ? length(vA) > agua.z : m.x > agua.x || m.y > agua.y) discard; if (agua.z == 0.0 && max(m.x, m.y) < agua.w) discard; // só dentro da água
  vec3 c = texture2D(foto, vU).rgb, n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0); float l = dot(c, vec3(0.3, 0.55, 0.15));
  c = vF.y < 0.5 ? c : vF.y < 1.5 ? mix(vec3(l), c, 0.25) * vec3(1.15, 0.72, 0.30) * 1.25 : mix(c, vec3(l) * vec3(1.25, 0.42, 0.12) * 1.3, 0.75); // como veio, dourado, alaranjado
  c *= (0.62 + 0.55 * max(n.y, 0.0)) * ${noite ? "0.42" : "1.15"}; c = mix(c, vec3(0.035, 0.085, 0.17), 1.0 - exp(-vF.x * 2.6)); // mais fundo, mais azul
  gl_FragColor = vec4(c, 1.0);${FIM}` }) };
};
export const carregarPeixes = () => Promise.all([uma("koi", 60, 0.17), uma("carpa", 40, 0.55)]);

/** Põe o cardume na água. relogio: o mesmo da água. */
export function porPeixes(sala: THREE.Object3D, l: Lago, especies: Especie[], relogio: { value: number }, noite: boolean, semente: number) {
  const ps = cardume(l, semente), carpas = l.n >= 5 ? Math.floor(l.n / 4) : 0, g = new THREE.Group(); g.position.set(l.x, l.y, l.z); g.name = "peixes";
  let antes = -1; const eixo = new THREE.Vector3(0, 1, 0), giro = new THREE.Quaternion(), lugar = new THREE.Vector3(), esc = new THREE.Vector3(), M = new THREE.Matrix4();
  const partes = [ps.slice(carpas), ps.slice(0, carpas)].flatMap((quem, e) => { if (!quem.length) return []; const geo = new THREE.InstancedBufferGeometry(); geo.index = especies[e].geo.index; for (const k of ["position", "normal", "uv"]) geo.setAttribute(k, especies[e].geo.getAttribute(k));
    const jeito = new THREE.InstancedBufferAttribute(new Float32Array(quem.length * 3), 3); jeito.setUsage(THREE.DynamicDrawUsage); geo.setAttribute("jeito", jeito); quem.forEach((_, k) => jeito.setZ(k, e ? 0 : [0, 0, 1, 0, 2][(k + semente) % 5]));
    const m = new THREE.InstancedMesh(geo, especies[e].mat(l, noite), quem.length); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.hypot(l.a, l.b) + 0.3); m.raycast = () => {}; g.add(m); return [{ m, quem, jeito }]; });
  const por = () => { for (const { m, quem, jeito } of partes) { quem.forEach((p, k) => { m.setMatrixAt(k, M.compose(lugar.set(p.x, -p.fundo, p.z), giro.setFromAxisAngle(eixo, -p.rumo), esc.setScalar(p.tam))); jeito.setXY(k, p.nado, p.curva); }); m.instanceMatrix.needsUpdate = jeito.needsUpdate = true; } };
  const passo = () => { const t = relogio.value; if (t === antes) return; const dt = antes < 0 || t < antes ? 0 : Math.min(0.05, t - antes); antes = t; nadar(l, ps, t, dt); por(); };
  for (let k = 0; k < 60; k++) nadar(l, ps, k / 20, 0.05); por(); for (const { m } of partes) m.onBeforeRender = passo; // só quem está à vista faz conta
  sala.add(g); return g;
}
