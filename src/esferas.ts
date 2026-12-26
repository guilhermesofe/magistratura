// ESFERAS DOS CONCEITOS (26/12, imagem do usuário em docs/imagens-tributario/esferas.jpg): um conceito que não ganha obra própria fica dentro de uma esfera
// de vidro SEMPRE TRANSPARENTE, com um anel de ouro em volta, flutuando perto da obra. Quais e onde: public/galerias/esferas.json. Prazo = ampulheta; sentido objetivo = motor (modelos dele); sentido subjetivo = homem e alma.
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { ouro } from "./ouro";

export const SIMBOLOS = ["ampulheta", "motor", "alma", "balanca", "lupa", "escada", "escudo"] as const;
export interface Esfera { simbolo: (typeof SIMBOLOS)[number]; titulo: string; /** palavras penduradas embaixo */ itens?: string[];
  /** para a direita (+) ou a esquerda (−) do meio da obra, de quem olha; altura do meio; raio; distância da parede (m) */ d: number; y: number; r: number; fora?: number }
let lista: Promise<Record<string, Esfera[]>> | null = null;
export const lerEsferas = () => (lista ??= fetch("/galerias/esferas.json").then((r) => r.json() as Promise<Record<string, Esfera[]>>).catch(() => { lista = null; return {} as Record<string, Esfera[]>; }));

const LENTA = 0.2; // a ampulheta do modelo vira a cada 10 s; aqui, a cada 50 s
let janelas: THREE.CanvasTexture | null = null;
/** O que o vidro reflete: só janelas macias num fundo escuro. Fundo escuro = nada de névoa branca: o vidro fica transparente de verdade. */
const reflexo = () => {
  if (janelas) return janelas; const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "#000"; x.fillRect(0, 0, 512, 256); x.filter = "blur(2.5px)";
  for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { x.fillStyle = `rgba(255,${250 - j * 8},${240 - j * 16},${0.95 - j * 0.3 - i * 0.12})`; x.fillRect(k * 128 + 20 + i * 24, 34 + j * 27, 20, 23); } // janelas altas, em caixilhos
  x.fillStyle = "rgba(255,214,150,0.30)"; for (let k = 0; k < 4; k++) x.fillRect(k * 128 + 60, 172, 58, 12); // a luz quente do rodapé, embaixo
  janelas = new THREE.CanvasTexture(c); janelas.mapping = THREE.EquirectangularReflectionMapping; janelas.colorSpace = THREE.SRGBColorSpace; return janelas;
};
/** Vidro leve: quase nada no meio, mais forte na beirada, e os brilhos por cima (sem redesenhar a sala por trás, que pesaria). */
function vidro(cor: number, meio: number, beira: number, op: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.12, metalness: 0, envMap: reflexo(), envMapIntensity: 7, transparent: true, depthWrite: false, ...op });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `float beiraV = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.6);
    diffuseColor.a = clamp(mix(${meio.toFixed(3)}, ${beira.toFixed(3)}, beiraV) + dot(reflectedLight.directSpecular + reflectedLight.indirectSpecular, vec3(0.9)), 0.0, 1.0);
    #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => `vidro${meio}|${beira}`; return m;
}
const risca = (g: THREE.BufferGeometry, cor: number, opacity: number) => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(g, 25), new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity, toneMapped: false })); l.renderOrder = 2; return l; };
const peca = (g: THREE.BufferGeometry, m: THREE.Material, ordem = 0) => { const x = new THREE.Mesh(g, m); x.renderOrder = ordem; return x; };
const giro = (pts: [number, number][], n = 40) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), n);

// Os símbolos cabem numa esfera de raio 0,62 em volta da origem (o vidro tem raio 1)
function balanca() {
  const g = new THREE.Group(), o = ouro(), curva = new THREE.CatmullRomCurve3([[-0.46, 0.27], [-0.36, 0.33], [-0.18, 0.3], [0, 0.36], [0.18, 0.4], [0.36, 0.43], [0.46, 0.39]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  g.add(peca(giro([[0, -0.6], [0.24, -0.6], [0.24, -0.565], [0.19, -0.55], [0.18, -0.52], [0.11, -0.5], [0.075, -0.455], [0.04, -0.43], [0.028, -0.38], [0.028, 0.2], [0.05, 0.22], [0.05, 0.25], [0.03, 0.27], [0.03, 0.4], [0.055, 0.44], [0.055, 0.48], [0.03, 0.51], [0.02, 0.55], [0, 0.58]]), o), peca(new THREE.TubeGeometry(curva, 48, 0.017, 10), o));
  const fio = new THREE.CylinderGeometry(0.0045, 0.0045, 1, 5), y = new THREE.Vector3(0, 1, 0);
  for (const [x, alto, baixo] of [[-0.46, 0.27, -0.22], [0.46, 0.39, -0.1]]) {
    const p = peca(giro([[0, -0.055], [0.08, -0.05], [0.14, -0.025], [0.165, 0], [0.172, 0], [0.145, -0.034], [0.08, -0.062], [0, -0.067]]), o); p.position.set(x, baixo, 0); g.add(p, peca(new THREE.SphereGeometry(0.024, 14, 10), o));
    g.children[g.children.length - 1].position.set(x, alto, 0);
    for (let k = 0; k < 3; k++) { const a = (k * 2 * Math.PI) / 3 + 0.5, b = new THREE.Vector3(x + 0.165 * Math.cos(a), baixo, 0.165 * Math.sin(a)), t = new THREE.Vector3(x, alto, 0), f = peca(fio, o), dir = t.clone().sub(b); f.scale.y = dir.length(); f.position.copy(b).add(t).multiplyScalar(0.5); f.quaternion.setFromUnitVectors(y, dir.normalize()); g.add(f); }
  }
  return g;
}
function lupa() {
  const g = new THREE.Group(), o = ouro(), quadro = (r: number, c: number) => { const s = new THREE.Shape(); s.moveTo(-r + c, -r).lineTo(r - c, -r).quadraticCurveTo(r, -r, r, -r + c).lineTo(r, r - c).quadraticCurveTo(r, r, r - c, r).lineTo(-r + c, r).quadraticCurveTo(-r, r, -r, r - c).lineTo(-r, -r + c).quadraticCurveTo(-r, -r, -r + c, -r); return s; };
  const aro = quadro(0.31, 0.08); aro.holes.push(quadro(0.255, 0.05)); const ga = new THREE.ExtrudeGeometry(aro, { depth: 0.06, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 4, curveSegments: 14 }); ga.translate(0, 0.2, -0.03);
  const lente = new THREE.SphereGeometry(1, 32, 20); lente.scale(0.262, 0.262, 0.035); lente.translate(0, 0.2, 0);
  const cabo = giro([[0, -0.62], [0.045, -0.61], [0.058, -0.58], [0.058, -0.28], [0.05, -0.26], [0.05, -0.245], [0.03, -0.235], [0.03, -0.17], [0.045, -0.155], [0.045, -0.12], [0, -0.11]], 28);
  g.add(peca(ga, o), peca(cabo, o), peca(lente, vidro(0xf4faff, 0.1, 0.5), 1)); g.rotation.set(-0.12, 0.3, -0.62); return g;
}
function escada() {
  const g = new THREE.Group(), m = vidro(0xffe3ae, 0.2, 0.5, { emissive: 0xffcf80, emissiveIntensity: 0.4, envMapIntensity: 3 }), s = new THREE.Shape(), N = 5, L = 0.98, H = 0.86; s.moveTo(-L / 2, -H / 2);
  for (let k = 0; k < N; k++) { s.lineTo(-L / 2 + (L * k) / N, -H / 2 + (H * (k + 1)) / N); s.lineTo(-L / 2 + (L * (k + 1)) / N, -H / 2 + (H * (k + 1)) / N); } s.lineTo(L / 2, -H / 2); s.closePath();
  const e = new THREE.ExtrudeGeometry(s, { depth: 0.44, bevelEnabled: false }); e.translate(0, 0, -0.22); g.add(peca(e, m, 1), risca(e, 0xfff0c8, 0.95)); g.rotation.set(0.32, -0.5, 0, "XYZ"); g.scale.setScalar(0.92); return g;
}
function escudo() {
  const g = new THREE.Group(), forma = (k: number) => { const s = new THREE.Shape(); s.moveTo(0, 0.56 * k).quadraticCurveTo(0.2 * k, 0.42 * k, 0.44 * k, 0.4 * k).lineTo(0.44 * k, 0).bezierCurveTo(0.44 * k, -0.3 * k, 0.2 * k, -0.48 * k, 0, -0.6 * k).bezierCurveTo(-0.2 * k, -0.48 * k, -0.44 * k, -0.3 * k, -0.44 * k, 0).lineTo(-0.44 * k, 0.4 * k).quadraticCurveTo(-0.2 * k, 0.42 * k, 0, 0.56 * k); return s; };
  const aro = forma(1); aro.holes.push(forma(0.84)); const ex = (s: THREE.Shape, depth: number) => { const e = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.016, bevelSegments: 3, curveSegments: 20 }); e.translate(0, 0, -depth / 2); return e; };
  const beira = ex(aro, 0.1), dentro = ex(forma(0.84), 0.03), nervura = new THREE.BoxGeometry(0.02, 0.94, 0.09); nervura.translate(0, -0.03, 0);
  g.add(peca(dentro, vidro(0xf2f6fa, 0.22, 0.6, { emissive: 0xffffff, emissiveIntensity: 0.3 }), 1), peca(beira, vidro(0xffffff, 0.42, 0.9, { emissive: 0xffffff, emissiveIntensity: 0.4 }), 2), peca(nervura, vidro(0xffffff, 0.45, 0.8, { emissive: 0xffffff, emissiveIntensity: 0.4 }), 2)); g.rotation.y = -0.25; return g;
}
let modelo: Promise<GLTF> | null = null;
async function ampulheta() {
  modelo ??= new GLTFLoader().loadAsync("/galerias/salas/ampulheta.glb"); modelo.catch(() => { modelo = null; });
  const { scene, animations } = await modelo, copia = clone(scene), g = new THREE.Group(), k = 1.32 / 156.7;
  const mats: Record<string, [THREE.Material, number]> = { hourglass_wood_mat: [ouro({ side: THREE.DoubleSide }), 0], hourglass_glass_mat: [vidro(0xffffff, 0.12, 0.85, { emissive: 0xffffff, emissiveIntensity: 0.4 }), 2], sand_mat: [new THREE.MeshStandardMaterial({ color: 0xf6dfae, roughness: 0.8, transparent: true, opacity: 0.72, emissive: 0xe3bd7c, emissiveIntensity: 0.4, side: THREE.DoubleSide }), 1] };
  copia.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const [mt, ordem] = mats[(m.material as THREE.Material).name]; m.material = mt; m.renderOrder = ordem; m.frustumCulled = false; });
  copia.scale.multiplyScalar(k); copia.position.y = -78.33 * k; g.add(copia);
  const mix = new THREE.AnimationMixer(copia); mix.clipAction(animations[0]).play(); return { g, anda: (t: number) => mix.setTime((t * LENTA) % animations[0].duration) };
}

let motorDele: Promise<GLTF> | null = null;
const VOLTA = { de: 3.9583, ate: 9.4583, passo: 0.5 }; // trecho do modelo em que o virabrequim dá duas voltas exatas: emenda sem tranco; na metade da velocidade
/** Sentido objetivo: motor de quatro pistões funcionando; bloco de cristal, contrapesos translúcidos, o que trabalha em ouro. */
async function motor() {
  motorDele ??= new GLTFLoader().loadAsync("/galerias/salas/motor.glb"); motorDele.catch(() => { motorDele = null; });
  const { scene, animations } = await motorDele, copia = clone(scene), g = new THREE.Group(), o = ouro();
  const cristal = vidro(0xffffff, 0.1, 0.7, { emissive: 0xffffff, emissiveIntensity: 0.35, side: THREE.DoubleSide }), mel = vidro(0xffe3ae, 0.22, 0.75, { emissive: 0xffcf80, emissiveIntensity: 0.35, side: THREE.DoubleSide });
  const mats: Record<string, THREE.Material> = { "Material.008": cristal, Material: cristal, "Material.007": mel };
  copia.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; const t = mats[(m.material as THREE.Material).name]; m.material = t ?? o; m.renderOrder = t ? 1 : 0; m.frustumCulled = false; });
  const mix = new THREE.AnimationMixer(copia); mix.clipAction(animations[0]).play(); mix.setTime(VOLTA.de);
  const cx = new THREE.Box3().setFromObject(copia, true), k = 1.5 / cx.getSize(new THREE.Vector3()).length(); copia.position.sub(cx.getCenter(new THREE.Vector3())); const dentro = new THREE.Group(); dentro.add(copia); dentro.scale.setScalar(k); dentro.rotation.y = -0.6; g.add(dentro);
  return { g, anda: (t: number) => mix.setTime(VOLTA.de + ((t * VOLTA.passo) % (VOLTA.ate - VOLTA.de))) };
}

let corpos: Promise<GLTF> | null = null;
const RUIDO = `float hh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float rr(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hh(i), hh(i + vec2(1.0, 0.0)), f.x), mix(hh(i + vec2(0.0, 1.0)), hh(i + vec2(1.0, 1.0)), f.x), f.y); }
float ff(vec2 p) { return rr(p) * 0.55 + rr(p * 2.03 + 7.1) * 0.28 + rr(p * 4.1 + 3.7) * 0.17; }`;
const CICLO = 28; // segundos: a alma nasce do corpo, paira e se desfaz em fumaça
/** Sentido subjetivo: homem de estátua em meditação (scripts/corpo.py) e a alma dele subindo em fumaça azul, como no vídeo do usuário. */
async function alma() {
  corpos ??= new GLTFLoader().loadAsync("/galerias/salas/homem-e-alma.glb"); corpos.catch(() => { corpos = null; });
  const { scene } = await corpos, g = new THREE.Group(), geo = (n: string) => (scene.getObjectByName(n) as THREE.Mesh).geometry, u = { t: { value: 0 }, vida: { value: 1 } };
  const pele = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.38, envMap: reflexo(), envMapIntensity: 0.9, emissive: 0xfff1dc, emissiveIntensity: 0.3, transparent: true, opacity: 0.9 });
  pele.onBeforeCompile = (s) => { s.uniforms.vida = u.vida; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vAlt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlt = position.y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vAlt; uniform float vida;").replace("#include <opaque_fragment>", `float bo = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2);
      vec3 nv = normalize(normal); outgoingLight *= 0.52 + 0.62 * clamp(dot(nv, normalize(vec3(-0.45, 0.75, 0.5))) * 0.5 + 0.5, 0.0, 1.0) + 0.16 * smoothstep(0.2, 0.9, dot(nv, normalize(vec3(-0.6, 0.5, 0.6)))); // volume: luz de cima, à esquerda
      outgoingLight = mix(outgoingLight, vec3(0.32, 0.66, 1.0), bo * (0.25 + 0.6 * smoothstep(0.3, 0.95, vAlt) * vida)); diffuseColor.a = mix(diffuseColor.a, 1.0, bo);
      #include <opaque_fragment>`); };
  const E = 0.58, chao = -0.64, tampa = peca(geo("homem"), new THREE.MeshBasicMaterial({ colorWrite: false }), 0.4), homem = peca(geo("homem"), pele, 0.5); for (const m of [tampa, homem]) { m.scale.setScalar(E); m.position.set(0, chao, 0); g.add(m); }
  const mistura = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const; // entre somar luz e cobrir: aparece também em parede clara
  const espirito = peca(geo("alma"), new THREE.ShaderMaterial({ ...mistura, uniforms: u, vertexShader: `uniform float t, vida; varying vec3 n, v, p; ${RUIDO}
    void main() { p = position; float solto = 1.0 - smoothstep(0.25, 1.25, p.y); vec3 q = p; q.x += (0.05 + 0.30 * solto * solto) * sin(p.y * 3.4 - t * 0.55) * solto + 0.018 * sin(t * 0.4 + p.y * 2.0); q.z -= 0.22 * solto * solto;
      q += normal * (rr(p.xy * 9.0 + vec2(0.0, -t * 0.5)) - 0.4) * (0.012 + 0.07 * solto + 0.12 * (1.0 - vida)); vec4 m = modelViewMatrix * vec4(q, 1.0); n = normalMatrix * normal; v = -m.xyz; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float t, vida; varying vec3 n, v, p; ${RUIDO}
    void main() { float b = pow(1.0 - abs(dot(normalize(n), normalize(v))), 1.5), veu = ff(vec2(p.x * 5.0 + 0.6 * sin(p.y * 4.0 - t * 0.5), p.y * 2.6 - t * 0.35) + p.z * 3.0);
      float corpo = smoothstep(0.42, 1.12, p.y + (veu - 0.5) * 0.75), some = smoothstep(1.0 - vida - 0.12, 1.0 - vida + 0.22, veu * 0.75 + 0.12);
      float a = (0.30 + 0.34 * smoothstep(0.35, 0.75, veu) + 0.85 * b) * corpo * some; a = clamp(a, 0.0, 0.96); vec3 c = mix(vec3(0.16, 0.50, 0.90), vec3(0.86, 0.97, 1.0), clamp(b * 1.15 + smoothstep(0.55, 0.85, veu) * 0.35, 0.0, 1.0));
      gl_FragColor = vec4(c * a, a * 0.80); }` }), 0.8);
  espirito.frustumCulled = false; g.add(espirito);
  const foto = await new THREE.TextureLoader().loadAsync("/galerias/salas/fumaca.webp"); // fumaça de verdade, do modelo que o usuário escolheu
  const fumo = (z: number, semente: number, forca: number, ordem: number, baixo = 0, k = 1) => { const m = peca(new THREE.PlaneGeometry(1.5, 1.6), new THREE.ShaderMaterial({ ...mistura, uniforms: { ...u, foto: { value: foto }, s: { value: semente }, forca: { value: forca } }, vertexShader: "varying vec2 p; void main() { p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float t, vida, s, forca; uniform sampler2D foto; varying vec2 p; ${RUIDO}
    float le(vec2 q, float qual) { vec2 c = texture2D(foto, clamp(vec2(q.x + 0.5, q.y), 0.0, 1.0)).rg; return mix(c.r, c.g, qual) * step(abs(q.x), 0.5) * step(0.0, q.y) * step(q.y, 1.0); }
    float sobe(vec2 q, float qual, float fase) { // a foto corre para cima em dois tempos que se revezam: sobe sem parar e sem emenda
      float a = fract(t * 0.05 + fase), b = fract(a + 0.5); vec2 w = vec2(ff(q * vec2(3.0, 2.4) + vec2(fase * 9.0, -t * 0.12)), ff(q * vec2(2.6, 2.2) + vec2(4.0, fase * 5.0 - t * 0.10))) - 0.5;
      vec2 torce = w * vec2(0.30, 0.10) * smoothstep(0.02, 0.4, q.y); return le(q - vec2(0.0, (a - 0.5) * 0.24) + torce * (0.6 + a), qual) * (1.0 - abs(2.0 * a - 1.0)) + le(q - vec2(0.0, (b - 0.5) * 0.24) + torce * (0.6 + b), qual) * (1.0 - abs(2.0 * b - 1.0)); }
    void main() { float y = (p.y + 0.42) / 1.16, gira = t * 0.22 + s, livre = 1.0, meio = 0.05 * sin(p.y * 5.0 - t * 0.4) * smoothstep(0.0, 0.3, y);
      for (int k = 0; k < 2; k++) { float g = gira + float(k) * 1.5708, c = cos(g), larg = max(abs(c), 0.34); // duas folhas cruzadas em volta do eixo, girando como no modelo
        vec2 q = vec2((p.x - meio) / (1.02 * larg) * (c < 0.0 ? -1.0 : 1.0), y); float peso = 0.25 + 0.75 * abs(c);
        livre *= (1.0 - peso * 0.80 * sobe(q + vec2(0.0, 0.03), 0.0, float(k) * 0.33)) * (1.0 - peso * 0.72 * sobe(vec2(-q.x, q.y * 1.12 - 0.16), 1.0, float(k) * 0.33 + 0.17)); }
      float nevoa = exp(-pow((p.x - meio) / mix(0.05, 0.24, smoothstep(0.0, 0.7, y)), 2.0)) * smoothstep(-0.02, 0.14, y) * (1.0 - smoothstep(0.5, 0.95, y)) * ff(vec2(p.x * 5.0, p.y * 3.0 - t * 0.3)) * 0.34;
      float a = clamp(((1.0 - livre) * 1.6 + nevoa * 0.8) * forca * mix(0.6, 1.0, vida), 0.0, 0.94) * smoothstep(0.76, 0.62, length(p)); vec3 c = mix(vec3(0.17, 0.52, 0.92), vec3(0.84, 0.96, 1.0), smoothstep(0.15, 0.95, a));
      gl_FragColor = vec4(c * a, a * 0.78);
    }` }), ordem); m.position.set(0, baixo, z); m.scale.setScalar(k); g.add(m); };
  // a fumaça contorna o corpo todo do homem: cascas em volta da pele (por trás dele, aparecem só na beirada) e fios finos que passam pela frente
  const casca = (longe: number, forca: number, frente: boolean, semente: number) => { const m = peca(geo("contorno"), new THREE.ShaderMaterial({ ...mistura, side: frente ? THREE.FrontSide : THREE.BackSide, uniforms: { ...u, foto: { value: foto }, longe: { value: longe }, forca: { value: forca }, s: { value: semente } },
    vertexShader: `uniform float t, longe, s; varying vec3 n, v, p; ${RUIDO}
    void main() { p = position; float o = rr(vec2(p.x * 5.0 + s, p.y * 5.0 - t * 0.35) + p.z * 4.0); vec3 q = position + normal * longe * (0.45 + 1.1 * o); q.y += longe * 0.5 * o; vec4 m = modelViewMatrix * vec4(q, 1.0); n = normalMatrix * normal; v = -m.xyz; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float t, forca, s; uniform sampler2D foto; varying vec3 n, v, p; ${RUIDO}
    void main() { float nv = abs(dot(normalize(n), normalize(v))); vec2 w = vec2(ff(p.xy * 4.0 + vec2(s, -t * 0.2)), ff(p.yx * 4.0 + vec2(-t * 0.15, s))) - 0.5;
      vec2 uv = vec2(0.5 + 0.36 * sin(p.x * 3.4 + p.z * 2.2 + s + w.x * 1.6), fract(p.y * 0.55 - t * 0.035 + s * 0.3 + w.y * 0.25)); vec2 c = texture2D(foto, uv).rg; float fios = max(c.r, c.g), veu = smoothstep(0.40, 0.74, ff(vec2(p.x * 7.0 + s, p.y * 5.0 - t * 0.3) + w * 2.0 + p.z * 3.0));
      float a = clamp((${frente ? "fios * 0.9 + veu * 0.10" : "0.03 + veu * veu * 0.55 + fios * 1.3"}) * (1.0 - 0.72 * smoothstep(0.36, 0.44, abs(p.x))) * (1.0 - 0.5 * smoothstep(0.16, 0.05, p.y)) * smoothstep(0.0, ${frente ? "0.6" : "0.5"}, nv) * forca, 0.0, 0.9);
      vec3 k = mix(vec3(0.17, 0.52, 0.92), vec3(0.84, 0.96, 1.0), smoothstep(0.15, 0.9, a)); gl_FragColor = vec4(k * a, a * 0.76); }` }), frente ? 0.7 : 0.2); m.scale.setScalar(E); m.position.set(0, chao, 0); m.frustumCulled = false; g.add(m); };
  casca(0.03, 0.75, false, 0); casca(0.07, 0.6, false, 2.1); casca(0.12, 0.5, false, 4.4); casca(0.022, 0.6, true, 1.3);
  fumo(-0.2, 2.6, 0.75, 0.25, -0.2, 1.12); fumo(-0.12, 0, 1, 0.3); fumo(0.05, 4.3, 0.85, 0.9);
  const passa = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const anda = (t: number) => { const f = (t % CICLO) / CICLO, sobe = passa(0, 0.38, f), vai = passa(0.8, 1, f); u.t.value = t % 3600; u.vida.value = passa(0.02, 0.26, f) * (1 - vai);
    espirito.scale.setScalar(0.5 * (0.86 + 0.14 * sobe)); espirito.position.set(0.03 * Math.sin(t * 0.28), -0.62 + 0.46 * sobe + 0.05 * vai, -0.05); espirito.rotation.y = 0.18 * Math.sin(t * 0.21); };
  return { g, anda };
}

/** Etiqueta: papel de vidro areia, fio de ouro, letras claras. alt: altura da letra (m). */
function etiqueta(texto: string, alt: number) {
  const px = 64, fonte = `600 ${px}px "Instrument Sans Variable", system-ui, sans-serif`, c = document.createElement("canvas"), x = c.getContext("2d")!; const t = texto.toUpperCase(); x.font = fonte;
  const w = Math.ceil(x.measureText(t).width + px * 1.1), h = Math.round(px * 1.75); c.width = w + 8; c.height = h + 8; x.font = fonte; x.textAlign = "center"; x.textBaseline = "middle";
  x.beginPath(); x.roundRect(4, 4, w, h, 18); const f = x.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "rgba(120,98,66,0.80)"); f.addColorStop(1, "rgba(84,66,42,0.80)"); x.fillStyle = f; x.fill(); x.lineWidth = 4; x.strokeStyle = "#f2d9a0"; x.stroke();
  x.fillStyle = "#fffaf0"; x.fillText(t, c.width / 2, c.height / 2 + px * 0.05);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const k = alt / px, m = peca(new THREE.PlaneGeometry(c.width * k, c.height * k), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }), 5);
  return { m, larg: c.width * k, alt: c.height * k };
}
let luz: THREE.CanvasTexture | null = null; // clarão macio no chão, embaixo da esfera
const clarao = () => { if (luz) return luz; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,214,140,1)"); g.addColorStop(0.5, "rgba(255,214,140,0.35)"); g.addColorStop(1, "rgba(255,214,140,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (luz = new THREE.CanvasTexture(c)); };

/** Monta uma esfera com o meio em (0, e.y, 0) do chão. anda(t, olho): flutua devagar, balança o anel, vira a etiqueta para quem olha. */
export async function fazerEsfera(e: Esfera, semente: number) {
  await document.fonts.load('600 40px "Instrument Sans Variable"').catch(() => {});
  const g = new THREE.Group(), corpo = new THREE.Group(), R = e.r; g.name = "esfera-conceito"; corpo.position.y = e.y; g.add(corpo);
  let mexe: ((t: number) => void) | null = null, dentro: THREE.Group;
  const animado = e.simbolo === "ampulheta" ? ampulheta : e.simbolo === "motor" ? motor : e.simbolo === "alma" ? alma : null;
  if (animado) { const a = await animado(); dentro = a.g; mexe = a.anda; } else dentro = { balanca, lupa, escada, escudo }[e.simbolo as "lupa"]();
  const gira = new THREE.Group(); gira.add(dentro); gira.scale.setScalar(R * 1.12); corpo.add(gira);
  const bola = new THREE.SphereGeometry(R, 56, 36); corpo.add(peca(bola, vidro(0xffffff, 0.0, 0.16, { side: THREE.BackSide, envMapIntensity: 3 }), 0), peca(bola, vidro(0xffffff, 0.02, 0.5, { emissive: 0xfff6e6, emissiveIntensity: 0.28 }), 3));
  const anel = peca(new THREE.TorusGeometry(R * 1.24, Math.max(0.007, R * 0.022), 12, 120), ouro()); anel.rotation.order = "YXZ"; corpo.add(anel);
  // etiquetas: num painel que se vira para quem olha
  const painel = new THREE.Group(), fio = new THREE.MeshBasicMaterial({ color: 0xffe2a4, transparent: true, opacity: 0.9, toneMapped: false }); corpo.add(painel);
  const liga = (a: [number, number], b: [number, number]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = peca(new THREE.PlaneGeometry(0.005, l), fio, 4); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = -Math.atan2(b[0] - a[0], b[1] - a[1]); const p = peca(new THREE.CircleGeometry(0.011, 16), fio, 4); p.position.set(a[0], a[1], 0.001); painel.add(m, p); };
  const letra = 0.052 + R * 0.05, tit = etiqueta(e.titulo, letra), yT = R * 1.02 + 0.1 + tit.alt / 2; tit.m.position.y = yT; painel.add(tit.m); liga([0, R], [0, yT - tit.alt / 2]);
  const it = (e.itens ?? []).map((t) => etiqueta(t, 0.046)), n = it.length;
  it.forEach((q, i) => { const meio = (n - 1) / 2, k = i - meio, lado = Math.sign(k), fundo = Math.abs(k) < 1, x = n === 1 ? 0 : fundo && n % 2 === 0 ? lado * (q.larg / 2 + 0.03) : lado * R * 1.25, y = fundo ? -R - 0.3 : -R - 0.1, a = n === 1 ? 0 : k * 0.42; q.m.position.set(x, y, 0); painel.add(q.m); liga([Math.sin(a) * R, -Math.cos(a) * R], [x * 0.82, y + q.alt / 2]); });
  const chao = peca(new THREE.PlaneGeometry(R * 3.4, R * 3.4), new THREE.MeshBasicMaterial({ map: clarao(), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false }), 0); chao.rotation.x = -Math.PI / 2; chao.position.y = 0.012; g.add(chao);
  const v = new THREE.Vector3(), fase = semente * 1.7, ladoAnel = semente % 2 ? 1 : -1;
  const anda = (t: number, olho: THREE.Vector3) => {
    corpo.position.y = e.y + 0.035 * Math.sin(t * 0.55 + fase); // sobe e desce 3,5 cm em 11 s
    v.copy(olho); g.worldToLocal(v); const vira = Math.atan2(v.x, v.z); painel.rotation.y = vira;
    gira.rotation.y = vira + 0.32 * Math.sin(t * 0.22 + fase); // o símbolo olha para a pessoa e se mexe de leve
    const sobe = Math.atan2(v.y - e.y, Math.hypot(v.x, v.z)); // o anel abre igual para quem olha de cima ou de baixo
    anel.rotation.set(Math.PI / 2 + 0.3 - sobe + 0.04 * Math.sin(t * 0.3 + fase), vira, 0); anel.rotateY((0.2 + 0.03 * Math.cos(t * 0.26 + fase)) * ladoAnel);
    mexe?.(t + fase * 9);
  };
  return { g, anda };
}
/** Onde a esfera fica: ao lado da obra, medido por quem a olha. meio: o meio da obra, na parede; n: para onde ela olha. */
export const lugarDaEsfera = (e: Pick<Esfera, "d" | "r" | "fora">, meio: { x: number; z: number }, n: { x: number; z: number }) => { const f = Math.max(e.fora ?? 0.8, e.r * 1.24 + 0.12); return { x: meio.x + n.x * f + n.z * e.d, z: meio.z + n.z * f - n.x * e.d }; };
