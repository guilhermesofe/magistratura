// ESFERAS DOS CONCEITOS (26/12, imagem do usuário em docs/imagens-tributario/esferas.jpg): um conceito que não ganha obra própria fica dentro de uma esfera
// de vidro SEMPRE TRANSPARENTE, com um anel de ouro em volta, flutuando perto da obra. Quais e onde: public/galerias/esferas.json. Prazo = ampulheta; sentido objetivo = motor (modelos dele); sentido subjetivo = homem e alma; interpretação = lupa sobre o livro; sentido material = camadas de ouro em volta do núcleo (o conteúdo), antes bolinhas de matéria que se juntam; sentido formal = vaso que se reconstrói; sentido lato = esfera armilar, tudo girando; sentido estrito = funil de que sai uma só esfera; planos da existência, validade e eficácia = escada de três degraus.
import { escrever, larguraCom, type Estilo } from "./estilos";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { F, filmeDoFunil, GRANDE, PEQUENA, QUANTAS, T } from "./funil";
import { ouro, salao } from "./ouro";
import { METAIS, placa, texturasDasPlacas } from "./placaDoBalao";

export const SIMBOLOS = ["ampulheta", "motor", "alma", "interpretacao", "materia", "vaso", "armilar", "funil", "existencia", "validade", "eficacia", "dama", "extunc", "exnunc", "modulacao", "discricionario", "vinculado", "abstrato", "concreto", "geral", "individual", "cogente", "dispositiva", "balanca", "escada", "escudo"] as const;
export interface Esfera { simbolo: (typeof SIMBOLOS)[number]; titulo: string; /** palavras penduradas embaixo */ itens?: string[];
  /** balões presos à esfera, um de cada lado; p: a textura ou a cor (placaDoBalao.ts) */ baloes?: BalaoDaEsfera[];
  /** para a direita (+) ou a esquerda (−) do meio da obra, de quem olha; altura do meio; raio; distância da parede (m) */ d: number; y: number; r: number; fora?: number; /** tamanho das letras (1 = o normal) */ le?: number; /** o raio com que a letra foi medida: mudar a esfera não muda a letra */ rl?: number }
/** A altura das letras (m) do nome, das legendas e dos balões: não segue a esfera depois que o usuário mexe nela (31/12). */
export const medidasDaLetra = ({ r, le = 1, rl = r }: Pick<Esfera, "r" | "le" | "rl">) => ({ titulo: (0.052 + rl * 0.05) * le, item: 0.046 * le, balao: (0.036 + rl * 0.05) * le });
export interface BalaoDaEsfera { t: string; p: string; /** negrito, itálico e sublinhado (estilos.ts) */ e?: Estilo[] }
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
/** Prata das esferas: a mesma textura polida do ouro, em prateado. */
const prateado = (op: THREE.MeshStandardMaterialParameters = {}) => ouro({ color: 0xe9eef6, roughness: 0.24, envMapIntensity: 1.45, emissive: 0x8d98a8, emissiveIntensity: 0.1, ...op });
const CICLO = 28; // segundos: a alma nasce do corpo, paira e se desfaz em fumaça
/** Sentido subjetivo: homem de estátua em meditação (scripts/corpo.py) e a alma dele subindo em fumaça dourada, como no vídeo do usuário. */
async function alma() {
  corpos ??= new GLTFLoader().loadAsync("/galerias/salas/homem-e-alma.glb"); corpos.catch(() => { corpos = null; });
  const { scene } = await corpos, g = new THREE.Group(), geo = (n: string) => (scene.getObjectByName(n) as THREE.Mesh).geometry, u = { t: { value: 0 }, vida: { value: 1 } };
  const pele = prateado({ transparent: true, roughness: 0.3, envMapIntensity: 1.2, emissiveIntensity: 0.04 }), polir = pele.onBeforeCompile; // de prata (27/12, pedido do usuário)
  pele.onBeforeCompile = (s, r) => { polir.call(pele, s, r); s.uniforms.vida = u.vida; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying float vAlt;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAlt = position.y;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vAlt; uniform float vida;").replace("#include <opaque_fragment>", `float bo = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2);
      vec3 nv = normalize(normal); outgoingLight *= 0.34 + 0.70 * clamp(dot(nv, normalize(vec3(-0.45, 0.75, 0.5))) * 0.5 + 0.5, 0.0, 1.0) + 0.16 * smoothstep(0.2, 0.9, dot(nv, normalize(vec3(-0.6, 0.5, 0.6)))); // volume: luz de cima, à esquerda
      outgoingLight = mix(outgoingLight, vec3(1.0, 0.86, 0.52), bo * (0.12 + 0.6 * smoothstep(0.3, 0.95, vAlt) * vida)); diffuseColor.a = mix(diffuseColor.a, 1.0, bo);
      #include <opaque_fragment>`); };
  pele.customProgramCacheKey = () => "prata-do-homem"; const E = 0.58, chao = -0.64, tampa = peca(geo("homem"), new THREE.MeshBasicMaterial({ colorWrite: false }), 0.4), homem = peca(geo("homem"), pele, 0.5); for (const m of [tampa, homem]) { m.scale.setScalar(E); m.position.set(0, chao, 0); g.add(m); }
  const mistura = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } as const; // entre somar luz e cobrir: aparece também em parede clara
  const espirito = peca(geo("alma"), new THREE.ShaderMaterial({ ...mistura, uniforms: u, vertexShader: `uniform float t, vida; varying vec3 n, v, p; ${RUIDO}
    void main() { p = position; float solto = 1.0 - smoothstep(0.25, 1.25, p.y); vec3 q = p; q.x += (0.05 + 0.30 * solto * solto) * sin(p.y * 3.4 - t * 0.55) * solto + 0.018 * sin(t * 0.4 + p.y * 2.0); q.z -= 0.22 * solto * solto;
      q += normal * (rr(p.xy * 9.0 + vec2(0.0, -t * 0.5)) - 0.4) * (0.012 + 0.07 * solto + 0.12 * (1.0 - vida)); vec4 m = modelViewMatrix * vec4(q, 1.0); n = normalMatrix * normal; v = -m.xyz; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float t, vida; varying vec3 n, v, p; ${RUIDO}
    void main() { float b = pow(1.0 - abs(dot(normalize(n), normalize(v))), 1.5), veu = ff(vec2(p.x * 5.0 + 0.6 * sin(p.y * 4.0 - t * 0.5), p.y * 2.6 - t * 0.35) + p.z * 3.0);
      float corpo = smoothstep(0.42, 1.12, p.y + (veu - 0.5) * 0.75), some = smoothstep(1.0 - vida - 0.12, 1.0 - vida + 0.22, veu * 0.75 + 0.12);
      float a = (0.30 + 0.34 * smoothstep(0.35, 0.75, veu) + 0.85 * b) * corpo * some; a = clamp(a, 0.0, 0.96); vec3 c = mix(vec3(0.70, 0.52, 0.20), vec3(1.0, 0.95, 0.76), clamp(b * 1.15 + smoothstep(0.55, 0.85, veu) * 0.35, 0.0, 1.0));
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
      float a = clamp(((1.0 - livre) * 1.6 + nevoa * 0.8) * forca * mix(0.6, 1.0, vida), 0.0, 0.94) * smoothstep(0.76, 0.62, length(p)); vec3 c = mix(vec3(0.68, 0.51, 0.21), vec3(1.0, 0.95, 0.76), smoothstep(0.15, 0.95, a));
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
      vec3 k = mix(vec3(0.68, 0.51, 0.21), vec3(1.0, 0.95, 0.76), smoothstep(0.15, 0.9, a)); gl_FragColor = vec4(k * a, a * 0.76); }` }), frente ? 0.7 : 0.2); m.scale.setScalar(E); m.position.set(0, chao, 0); m.frustumCulled = false; g.add(m); };
  casca(0.03, 0.75, false, 0); casca(0.07, 0.6, false, 2.1); casca(0.12, 0.5, false, 4.4); casca(0.022, 0.6, true, 1.3);
  fumo(-0.2, 2.6, 0.75, 0.25, -0.2, 1.12); fumo(-0.12, 0, 1, 0.3); fumo(0.05, 4.3, 0.85, 0.9);
  const passa = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const anda = (t: number) => { const f = (t % CICLO) / CICLO, sobe = passa(0, 0.38, f), vai = passa(0.8, 1, f); u.t.value = t % 3600; u.vida.value = passa(0.02, 0.26, f) * (1 - vai);
    espirito.scale.setScalar(0.5 * (0.86 + 0.14 * sobe)); espirito.position.set(0.03 * Math.sin(t * 0.28), -0.62 + 0.46 * sobe + 0.05 * vai, -0.05); espirito.rotation.y = 0.18 * Math.sin(t * 0.21); };
  return { g, anda };
}

let lidos: Promise<[GLTF, GLTF]> | null = null, folhas: THREE.CanvasTexture | null = null;
/** As duas páginas abertas do livro (metade esquerda e metade direita): a LINDB, que é a lei de como interpretar as leis. */
const paginas = () => {
  if (folhas) return folhas; const c = document.createElement("canvas"), W = 1024, H = 1440, x = c.getContext("2d")!, serifa = `Georgia, "Times New Roman", serif`; c.width = W * 2; c.height = H;
  x.fillStyle = "#f3e8cf"; x.fillRect(0, 0, W * 2, H);
  for (const lado of [0, 1]) { const b = x.createLinearGradient(W, 0, lado ? W * 2 : 0, 0); b.addColorStop(0, "rgba(92,62,28,0.50)"); b.addColorStop(0.1, "rgba(120,86,44,0.12)"); b.addColorStop(0.3, "rgba(120,86,44,0)"); b.addColorStop(0.93, "rgba(120,86,44,0)"); b.addColorStop(1, "rgba(120,86,44,0.25)"); x.fillStyle = b; x.fillRect(lado * W, 0, W, H); }
  const pagina = (px: number, titulo: string, artigos: [string, string][], pe: string) => {
    const e = px + 130, L = W - 250; x.strokeStyle = "#9a7434"; x.lineWidth = 3; x.strokeRect(px + 84, 74, W - 158, H - 148); x.lineWidth = 1.2; x.strokeRect(px + 94, 84, W - 178, H - 168);
    x.textAlign = "center"; x.fillStyle = "#7c2418"; x.font = `700 50px ${serifa}`; x.fillText(titulo, e + L / 2, 160); x.fillStyle = "#9a7434"; x.fillRect(e + L / 2 - 130, 188, 260, 2.5); x.textAlign = "left"; let y = 300;
    for (const [art, texto] of artigos) { x.fillStyle = "#7c2418"; x.font = `700 62px ${serifa}`; x.fillText(art, e, y); let linha = "", rec = x.measureText(art + " ").width; x.fillStyle = "#241a10"; x.font = `62px ${serifa}`;
      for (const p of texto.split(" ")) { if (x.measureText(linha + p).width > L - rec) { x.fillText(linha.trim(), e + rec, y); linha = ""; rec = 0; y += 86; } linha += p + " "; } x.fillText(linha.trim(), e + rec, y); y += 150; }
    x.textAlign = "center"; x.fillStyle = "#6b5330"; x.font = `italic 32px ${serifa}`; x.fillText(pe, e + L / 2, H - 112); };
  pagina(0, "COMO SE LÊ A LEI", [["Art. 3º", "Ninguém se escusa de cumprir a lei, alegando que não a conhece."], ["Art. 4º", "Quando a lei for omissa, o juiz decidirá o caso de acordo com a analogia, os costumes e os princípios gerais de direito."]], "Decreto-Lei nº 4.657/1942 — LINDB");
  pagina(W, "DA INTERPRETAÇÃO", [["Art. 5º", "Na aplicação da lei, o juiz atenderá aos fins sociais a que ela se dirige e às exigências do bem comum."], ["Art. 6º", "A Lei em vigor terá efeito imediato e geral, respeitados o ato jurídico perfeito, o direito adquirido e a coisa julgada."]], "Decreto-Lei nº 4.657/1942 — LINDB");
  folhas = new THREE.CanvasTexture(c); folhas.colorSpace = THREE.SRGBColorSpace; folhas.anisotropy = 8; return folhas;
};
const LEITURA = 46; // segundos: o livro abre, a lupa lê as duas páginas linha por linha, o livro fecha
/** Interpretação: a lupa flutuando sobre o livro aberto (modelos do usuário, por scripts/lupa-e-livro.py). A lente aumenta de verdade o texto que está embaixo dela. */
async function interpretacao() {
  lidos ??= Promise.all([new GLTFLoader().loadAsync("/galerias/salas/livro.glb"), new GLTFLoader().loadAsync("/galerias/salas/lupa.glb")]); lidos.catch(() => { lidos = null; });
  const [livro, vidroDele] = await lidos, g = new THREE.Group(), mesa = new THREE.Group(), copia = clone(livro.scene), foto = paginas(), o = ouro();
  const papel = new THREE.MeshStandardMaterial({ map: foto, roughness: 0.85, side: THREE.DoubleSide }), capa = ouro(); capa.side = THREE.DoubleSide;
  papel.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `diffuseColor *= texture2D(map, vec2(gl_FrontFacing ? 0.5 - 0.5 * vMapUv.x : 0.5 + 0.5 * vMapUv.x, vMapUv.y));`).replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += diffuseColor.rgb * 0.5;"); }; // luz própria: lê-se em qualquer sala; frente da folha = página da esquerda; verso = da direita
  papel.customProgramCacheKey = () => "papel-do-livro"; const filete = new THREE.BoxGeometry(1, 1, 1);
  const pecas: THREE.Mesh[] = []; copia.traverse((x) => { if ((x as THREE.Mesh).isMesh) pecas.push(x as THREE.Mesh); });
  for (const m of pecas) { const folha = m.parent!.name.startsWith("paper"), P = m.geometry.attributes.position, uv = new Float32Array(P.count * 2); m.geometry = m.geometry.clone();
    for (let i = 0; i < P.count; i++) { uv[i * 2] = folha ? P.getX(i) / 2 : P.getX(i) * 0.7; uv[i * 2 + 1] = folha ? (1 - P.getY(i)) / 2 : P.getZ(i); } m.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); m.material = folha ? papel : capa; m.frustumCulled = false;
    if (m.parent!.name.startsWith("cover")) { const s = m.parent!.name.startsWith("cover-r") ? 1 : -1; for (const [x, z, a, b] of [[1.02, 0.86, 1.72, 0.025], [1.02, -0.86, 1.72, 0.025], [0.16, 0, 0.035, 1.745], [1.88, 0, 0.035, 1.745]]) { const f = peca(filete, o); f.position.set(s * x, -2, z); f.scale.set(a, 0.5, b); m.parent!.add(f); } } }
  const mix = new THREE.AnimationMixer(copia), D = livro.animations[0].duration; mix.clipAction(livro.animations[0]).play();
  const K = 0.24; copia.scale.multiplyScalar(K); mesa.add(copia); mesa.rotation.x = 0.82; mesa.position.set(0, -0.17, 0); g.add(mesa);
  const lupa = new THREE.Group(); const corpoLupa = clone(vidroDele.scene); lupa.add(corpoLupa); corpoLupa.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; m.material = o; }); lupa.scale.setScalar(K * 0.8); mesa.add(lupa);
  const u = { foto: { value: foto }, volta: { value: new THREE.Matrix4() }, centro: { value: new THREE.Vector3() }, aberto: { value: 0 } };
  const lente = peca(new THREE.CircleGeometry(0.965, 48), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `uniform mat4 volta; varying vec3 p, c; varying vec2 d; void main() { d = position.xy; vec4 w = modelMatrix * vec4(position, 1.0); p = (volta * w).xyz; c = (volta * vec4(cameraPosition, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D foto; uniform vec3 centro; uniform float aberto; varying vec3 p, c; varying vec2 d;
    vec2 cai(vec3 q) { vec3 r = q - c; return (c + r * ((0.19 - c.y) / r.y)).xz; } // onde a vista bate na página
    void main() { vec2 m = cai(centro), h = m + (cai(p) - m) * mix(0.50, 0.66, dot(d, d)); // o meio aumenta o dobro; a beirada, menos
      vec2 k = vec2(0.5 + h.x / 4.82, 0.5 - h.y / 3.2); float dentro = step(0.0, k.x) * step(k.x, 1.0) * step(0.0, k.y) * step(k.y, 1.0); vec3 t = texture2D(foto, clamp(k, 0.0, 1.0)).rgb;
      gl_FragColor = vec4(t * (1.0 - 0.25 * pow(length(d), 6.0)), dentro * aberto);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), 1); lente.rotation.x = -Math.PI / 2; lente.onBeforeRender = () => { u.volta.value.copy(mesa.matrixWorld).multiply(escala).invert(); lente.getWorldPosition(u.centro.value).applyMatrix4(u.volta.value); };
  const escala = new THREE.Matrix4().makeScale(K, K, K), cristal = new THREE.SphereGeometry(0.965, 40, 20); cristal.scale(1, 0.12, 1); lupa.add(lente, peca(cristal, vidro(0xf4faff, 0.03, 0.4), 2));
  const passa = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); }, linhas = [-0.9, -0.3, 0.3];
  const anda = (t: number) => { const f = (t % LEITURA) / LEITURA, ab = passa(0, 0.15, f) * (1 - passa(0.86, 1, f)), le = passa(0.13, 0.2, f) * (1 - passa(0.8, 0.87, f)); mix.setTime(D * 0.47 * ab); u.aberto.value = le;
    const q = Math.min(5.999, Math.max(0, ((f - 0.18) / 0.63) * 6)), n = Math.floor(q), r = q - n, anda1 = passa(0, 0.8, r), volta = passa(0.8, 1, r), de = (k: number) => (k < 3 ? -1.75 : 0.65), prox = Math.min(5, n + 1); // seis linhas: três em cada página
    const x = (de(n) + 1.1 * anda1) * (1 - volta) + (n < 5 ? de(prox) : de(5) + 1.1) * volta, z = linhas[n % 3] * (1 - volta) + linhas[prox % 3] * volta;
    mesa.position.x = -0.26 * (1 - passa(0, 0.45, ab)); lupa.position.set(x * le + 0.55 * (1 - le), 1.05 + 1.5 * (1 - le) + 0.05 * Math.sin(t * 0.7), z * le - 0.9 * (1 - le)).multiplyScalar(K); lupa.rotation.set(0.12 + 0.3 * (1 - le), -2.5, 0.03 * Math.sin(t * 0.5)); };
  return { g, anda };
}

let cascaDele: Promise<GLTF> | null = null;
/** Sentido material (27/12, "Abstract Core" do usuário; antes eram as bolinhas): camadas de ouro, uma dentro da outra, abertas para quem olha, girando cada uma no seu tempo; no fundo de todas, aceso, o núcleo de prata: o CONTEÚDO, a substância.
    A luz sai do núcleo e corre pelas camadas. Uma casca só (scripts/nucleo.mjs), repetida em tamanhos diferentes. */
async function materia(): Promise<Animado> {
  cascaDele ??= new GLTFLoader().loadAsync("/galerias/salas/nucleo.glb"); cascaDele.catch(() => { cascaDele = null; });
  let forma!: THREE.BufferGeometry; (await cascaDele).scene.traverse((x) => { if ((x as THREE.Mesh).isMesh) forma = (x as THREE.Mesh).geometry; });
  const g = new THREE.Group(), todo = new THREE.Group(), QUANTAS = 14, FORA = 0.8, DENTRO = 0.27; g.add(todo); todo.rotation.set(0.2, Math.PI + 0.42, 0, "YXZ");
  const camadas = Array.from({ length: QUANTAS }, (_, i) => { const m = ouro({ roughness: 0.26, emissive: 0xffa62e, emissiveIntensity: 0 }), c = peca(forma, m), k = i / (QUANTAS - 1); c.scale.setScalar(FORA + (DENTRO - FORA) * k); todo.add(c); return { c, m, k }; });
  const miolo = prateado({ roughness: 0.2, emissive: 0xdfeaff, emissiveIntensity: 0.4 }), nucleo = peca(new THREE.SphereGeometry(0.17, 40, 28), miolo), halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), color: 0xe6efff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.raycast = () => {}; halo.renderOrder = 2; todo.add(nucleo, halo);
  const anda = (t: number) => { const pulso = 0.5 + 0.5 * Math.sin(t * 1.1); nucleo.scale.setScalar(1 + 0.06 * pulso); halo.scale.setScalar(0.72 + 0.08 * pulso); (halo.material as THREE.SpriteMaterial).opacity = 0.42 + 0.2 * pulso; miolo.emissiveIntensity = 0.34 + 0.16 * pulso; // núcleo de PRATA que brilha, sem estourar (usuário)
    for (const { c, m, k } of camadas) { const o = t * 0.35 - (1 - k) * 2.6; c.rotation.set(0.1 * k * Math.sin(o), 0.1 * k * Math.cos(o * 0.8), k * (4.6 + t * 0.42)); // as de dentro giram mais, como no modelo
      m.emissiveIntensity = 0.02 + 0.12 * k * k + 0.08 * Math.max(0, Math.sin(t * 1.1 - (1 - k) * 3.2)) ** 3; } };
  return { g, anda };
}

/** Abstrato (27/12, "Paradox" do usuário): quadrados de fio de ouro, um dentro do outro, cada um torcido um pouco mais que o anterior: no modelo são 99, +5° de volta e −4,1° no próprio plano a cada um. Começam chapados,
    um desenho simples, e se torcem até virar a figura que não existe no mundo: do concreto ao abstrato, e de volta. O fio do modelo sumia na parede: aqui é mais grosso, com menos quadrados e a mesma torção no total. */
async function abstrato(): Promise<Animado> {
  const g = new THREE.Group(), N = 84, FIO = 0.0038, LADO = 0.6, m = ouro({ roughness: 0.22, emissive: 0xffdf9c, emissiveIntensity: 0.12 }), fios = new THREE.InstancedMesh(new THREE.CylinderGeometry(FIO, FIO, 1, 6), m, N * 4); fios.raycast = () => {}; fios.frustumCulled = false; g.add(fios);
  const cor = new THREE.Color(), escuro = new THREE.Color(0xe9dcc4), claro = new THREE.Color(0xffffff); for (let i = 0; i < N * 4; i++) fios.setColorAt(i, cor.lerpColors(claro, escuro, Math.floor(i / 4) / N));
  const plano = new THREE.Matrix4(), giro = new THREE.Matrix4(), barra = new THREE.Matrix4(), q = [0, 1, 2, 3].map((k) => new THREE.Matrix4().makeRotationZ((k * Math.PI) / 2));
  const anda = (t: number) => { const f = (t % 26) / 26, torce = 0.04 + 0.96 * suave(0.03, 0.42, f) * (1 - suave(0.72, 0.99, f)); g.rotation.y = 0.35 * Math.sin(t * 0.16);
    for (let i = 0; i < N; i++) { const k = (i + 1) / N, h = LADO * k; plano.makeRotationY(torce * k * 8.64 + 0.05 * Math.sin(t * 0.5 - k * 4)).multiply(giro.makeRotationZ(-torce * k * 7.08));
      for (let b = 0; b < 4; b++) { barra.makeScale(1, 2 * (h + FIO), 1).setPosition(h, 0, 0).premultiply(q[b]).premultiply(plano); fios.setMatrixAt(i * 4 + b, barra); } } fios.instanceMatrix.needsUpdate = true; };
  return { g, anda };
}

let farolDele: Promise<[GLTF, THREE.Texture]> | null = null;
/** Geral (27/12, cena e farol do usuário): destinatários INDETERMINADOS. O farol de mármore e ouro gira um facho aberto; em volta, figuras anônimas, sem rosto. Quem o facho toca, acende; e quem entra depois no raio também. */
async function geral(): Promise<Animado> {
  farolDele ??= Promise.all([new GLTFLoader().loadAsync("/galerias/salas/farol.glb"), new THREE.TextureLoader().loadAsync("/galerias/salas/marmore-branco.jpg")]); farolDele.catch(() => { farolDele = null; });
  const [{ scene }, marmore] = await farolDele, g = new THREE.Group(), inclina = new THREE.Group(), K = 0.92, RF = 0.74; marmore.wrapS = marmore.wrapT = THREE.RepeatWrapping; marmore.colorSpace = THREE.SRGBColorSpace; marmore.anisotropy = 8; inclina.add(g); g.position.y = -0.4; g.rotation.x = 0.36;
  const o = ouro({ roughness: 0.24 }), lente = new THREE.MeshBasicMaterial({ color: 0xfff6d8, toneMapped: false }), mats: Record<string, THREE.Material> = { torre: pedraCom(marmore, 0xf4ede0, 0.5), rocha: pedraCom(marmore, 0x77736e, 0.42), ouro: o, vidro: lente, janelas: lente };
  const farol = scene.clone(true); farol.scale.setScalar(K); farol.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; m.material = mats[m.name] ?? o; m.raycast = () => {}; if (m.name === "rocha") m.scale.set(0.58, 0.62, 0.58); }); g.add(farol);
  // o chão escuro, para a luz aparecer, com o raio da norma marcado em ouro
  g.add(peca(new THREE.CylinderGeometry(RF, RF - 0.02, 0.035, 96).translate(0, -0.0185, 0), pedraCom(marmore, 0x36353d, 0.4)), peca(new THREE.TorusGeometry(RF, 0.011, 12, 120).rotateX(Math.PI / 2), o)); for (const r of [0.42, 0.58]) g.add(peca(new THREE.TorusGeometry(r, 0.0022, 6, 120).rotateX(Math.PI / 2).translate(0, 0.001, 0), o));
  // o facho: um leque largo, da lanterna até a beira, e a poça de luz no chão
  const ABRE = 0.62, ALTO = 0.802 * K, facho = new THREE.Group(), fan = (perto: number, longe: number, cima: number, baixo: number, fim = 0.3) => { const p: number[] = [], a: number[] = [], ix: number[] = [], n = 28; for (let i = 0; i <= n; i++) { const w = (i / n) * 2 - 1, v = w * ABRE, lado = Math.min(1, (1 - Math.abs(w)) * 2.6); p.push(Math.sin(v) * perto, cima, Math.cos(v) * perto, Math.sin(v) * longe, baixo, Math.cos(v) * longe); a.push(lado, lado * fim); if (i < n) { const k = i * 2; ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const b = new THREE.BufferGeometry(); b.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); b.setAttribute("color", new THREE.Float32BufferAttribute(a.flatMap((x) => [1, 1, 1, x]), 4)); b.setIndex(ix); return b; };
  const raio = (cor: number, op: number) => new THREE.MeshBasicMaterial({ color: cor, vertexColors: true, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), chaoLuz = raio(0xffd583, 0.92); const camadas = Array.from({ length: 18 }, (_, i) => fan(0.05, RF, ALTO + 0.012 * (i / 17 - 0.5), 0.006 + 0.34 * (i / 17))); facho.add(peca(mergeGeometries(camadas)!, raio(0xffeab4, 0.1), 2)); /* muitas camadas finas: um volume de luz */ facho.add(peca(fan(0.16, RF - 0.01, 0.004, 0.004, 0.8), chaoLuz, 1)); g.add(facho);
  const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), color: 0xffe7ac, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); brilho.position.y = ALTO; brilho.scale.setScalar(0.42); brilho.raycast = () => {}; brilho.renderOrder = 2; g.add(brilho);
  // as pessoas: qualquer uma. Sem rosto, sem nome, todas iguais; duas delas ainda vão entrar no raio
  const perfil = [[0, 0], [0.036, 0], [0.034, 0.012], [0.026, 0.05], [0.029, 0.095], [0.041, 0.128], [0.037, 0.143], [0.014, 0.152], [0.012, 0.162]].map(([x, y]) => new THREE.Vector2(x, y)), corpo = mergeGeometries([new THREE.LatheGeometry(new THREE.SplineCurve(perfil).getPoints(26), 24).scale(1.12, 1, 0.8), new THREE.SphereGeometry(0.0265, 22, 16).scale(0.92, 1.08, 0.96).translate(0, 0.186, 0)])!;
  const gente = Array.from({ length: 17 }, (_, i) => { const chega = i > 14, a = chega ? (i === 15 ? 0.62 : -0.95) : i * 2.39996 + 0.35, R = chega ? 0.6 : [0.45, 0.63, 0.54][i % 3], m = prateado({ transparent: chega, color: 0xa9b2c0, envMapIntensity: 0.95, emissive: 0xffb03c, emissiveIntensity: 0 }), p = peca(corpo, m); p.scale.setScalar(1.02 + 0.12 * (((i * 7) % 5) / 5)); p.rotation.y = a + 0.5 * Math.sin(i * 5); g.add(p); return { p, m, a, R, chega, frio: new THREE.Color(0xa9b2c0) }; });
  const quente = new THREE.Color(0xffd98a), VOLTA = 9, TUDO = 27, dist = (x: number) => Math.abs(((((x + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) - Math.PI);
  const anda = (t: number) => { const v = (t / VOLTA) * 2 * Math.PI; facho.rotation.y = v; (brilho.material as THREE.SpriteMaterial).opacity = 0.7 + 0.12 * Math.sin(t * 2.3); const c = t % TUDO;
    for (const q of gente) { let R = q.R; if (q.chega) { const k = suave(q.a > 0 ? 3 : 7, q.a > 0 ? 8 : 12, c), fim = 1 - suave(TUDO - 1.6, TUDO - 0.3, c); R = RF - 0.035 - (RF - 0.035 - q.R) * k; q.m.opacity = suave(q.a > 0 ? 2 : 6, q.a > 0 ? 3 : 7, c) * fim; q.p.visible = q.m.opacity > 0.01; }
      q.p.position.set(Math.sin(q.a) * R, 0.004 + (q.chega && R > q.R + 0.004 ? 0.006 * Math.abs(Math.sin(c * 5)) : 0), Math.cos(q.a) * R);
      const passou = (((v - q.a) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), dentro = 1 - suave(ABRE * 0.55, ABRE, dist(v - q.a)), rastro = Math.exp(-passou * 0.55), aceso = Math.max(dentro, 0.6 * rastro * (passou > ABRE * 0.4 ? 1 : 0)); q.m.emissiveIntensity = 0.03 + 0.85 * aceso; q.m.color.lerpColors(q.frio, quente, aceso); } }; // o brilho fica um pouco em quem já foi alcançado
  return { g: inclina, anda };
}

/** Individual (27/12, cena do usuário): destinatário DETERMINADO. A carta lacrada, com endereço certo, se vira, rompe o lacre e abre; sobe o conteúdo: uma nomeação, com nome, documento e endereço, e a luz corre debaixo do nome.
    O movimento (abre, a carta sobe) é o do "Letter Envelope" dele; o papel, o lacre e o texto são nossos. Tudo fictício: "Fulano de Tal". */
async function individual(): Promise<Animado> {
  await Promise.all(["700 40px", "500 40px", "italic 500 40px"].map((f) => document.fonts.load(`${f} "Newsreader Variable"`).catch(() => {})));
  const g = new THREE.Group(), env = new THREE.Group(), L = 1.16, A = 0.74, o = ouro({ roughness: 0.24 }); g.add(env);
  const papel = (l: number, h: number, desenha?: (x: CanvasRenderingContext2D, w: number, a: number) => void) => { const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round((1024 * h) / l); const x = c.getContext("2d")!; x.fillStyle = "#f3e9d5"; x.fillRect(0, 0, c.width, c.height); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { x.strokeStyle = r() > 0.5 ? "rgba(150,120,80,0.07)" : "rgba(255,255,255,0.16)"; x.lineWidth = 0.6 + r(); const a = r() * c.width, b = r() * c.height, q = r() * 6.3, k = 6 + r() * 22; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(q) * k, b + Math.sin(q) * k); x.stroke(); } desenha?.(x, c.width, c.height); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; return m; };
  const fonte = (x: CanvasRenderingContext2D, px: number, peso = "700", cor = "#3a2712") => { x.font = `${peso} ${px}px "Newsreader Variable", Georgia, serif`; x.fillStyle = cor; }, liso = papel(1, 1), folha = (map: THREE.Texture, cor = 0xffffff) => { const m = pedraCom(map, cor, 0.58, { side: THREE.DoubleSide, roughness: 0.8 }); return m; };
  const uvDe = (b: THREE.BufferGeometry) => { const p = b.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) / L + 0.5; u[i * 2 + 1] = p.getY(i) / L + 0.5; } b.setAttribute("uv", new THREE.BufferAttribute(u, 2)); return b; };
  const aba = (pts: [number, number][], cor: number, z: number, curva = 0.05) => { const s = new THREE.Shape(), n = pts.length, v = pts.map(([x, y]) => new THREE.Vector2(x, y)); for (let i = 0; i < n; i++) { const p = v[i], a = v[(i + n - 1) % n], b = v[(i + 1) % n], k = i === 1 && n === 3 ? curva : 0.004, e = p.clone().add(a.clone().sub(p).setLength(k)), f = p.clone().add(b.clone().sub(p).setLength(k)); if (i) s.lineTo(e.x, e.y); else s.moveTo(e.x, e.y); s.quadraticCurveTo(p.x, p.y, f.x, f.y); } s.closePath();
    const q = new THREE.Group(); q.add(peca(uvDe(new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: true, bevelSize: 0.0012, bevelThickness: 0.0012, bevelSegments: 2, curveSegments: 14 })), folha(liso, cor))); q.position.z = z; const l = s.getPoints(14).map((p) => new THREE.Vector3(p.x, p.y, 0.004)); q.add(peca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l, true, "catmullrom", 0.02), 160, 0.0032, 6, true), o)); return q; }; // filete de ouro na borda
  const x1 = L / 2, y1 = A / 2, costas = peca(new RoundedBoxGeometry(L, A, 0.006, 2, 0.003), folha(liso)); costas.position.z = -0.008; env.add(costas);
  // a frente (atrás de quem vê a aba): selo e endereço certo
  const frente = peca(new THREE.PlaneGeometry(L - 0.01, A - 0.01), folha(papel(L, A, (x, w, h) => { fonte(x, 62); x.fillText("Fulano de Tal", w * 0.3, h * 0.52); fonte(x, 44, "500"); x.fillText("Rua do Fórum, nº 1, apto. 101", w * 0.3, h * 0.63); x.fillText("CEP 01000-000", w * 0.3, h * 0.72); fonte(x, 34, "italic 500", "#7a5a2c"); x.fillText("Pessoal e intransferível", w * 0.06, h * 0.13); x.strokeStyle = "#b98a3c"; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.3, h * 0.55); x.lineTo(w * 0.72, h * 0.55); x.stroke(); }))); frente.position.z = -0.0116; frente.rotation.y = Math.PI; env.add(frente);
  const selo = new THREE.Group(); selo.add(peca(new RoundedBoxGeometry(0.15, 0.18, 0.006, 2, 0.002), o)); const efe = gravado("§", 0.12, 0.14, "#5a3608"); efe.position.z = 0.004; selo.add(efe); selo.position.set(-x1 + 0.13, y1 - 0.14, -0.014); selo.rotation.y = Math.PI; env.add(selo);
  // forro de ouro, abas dos lados e a de baixo
  const forro = peca(new THREE.PlaneGeometry(L - 0.03, A - 0.03), o); forro.position.z = -0.0046; env.add(forro); env.add(aba([[-x1, y1], [-0.02, -0.03], [-x1, -y1]], 0xece0c8, 0.006), aba([[x1, -y1], [0.02, -0.03], [x1, y1]], 0xece0c8, 0.006), aba([[-x1, -y1], [0, 0.05], [x1, -y1]], 0xf6ecd8, 0.0105));
  const tampa = new THREE.Group(), gira2 = aba([[x1, 0], [0, -0.47], [-x1, 0]], 0xfdf4e2, 0, 0.09); tampa.position.set(0, y1, 0.019); tampa.add(gira2); const dentro = peca(new THREE.ShapeGeometry(new THREE.Shape([[-x1 + 0.05, -0.012], [0, -0.42], [x1 - 0.05, -0.012]].map(([x, y]) => new THREE.Vector2(x, y)))), ouro({ roughness: 0.3, side: THREE.DoubleSide })); dentro.position.z = -0.0022; tampa.add(dentro); env.add(tampa);
  // o lacre de cera, que se parte em dois: metade sobe com a aba
  const cera = new THREE.MeshPhysicalMaterial({ color: 0x8c1420, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: 0x7a0f1a, emissiveIntensity: 0.35, envMap: salao(), envMapIntensity: 0.7 }), RC = 0.092, QUEBRA = [[-1, 0.02], [-0.6, -0.12], [-0.25, 0.1], [0.1, -0.08], [0.45, 0.12], [0.75, -0.05], [1, 0.03]], meia = (s: 1 | -1) => { const f = new THREE.Shape(), R = (a: number) => RC * (1 + 0.05 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 9)); QUEBRA.forEach(([x, y], i) => (i ? f.lineTo(x * RC * 0.97, y * RC) : f.moveTo(x * RC * 0.97, y * RC))); for (let i = 1; i < 26; i++) { const a = (s * Math.PI * i) / 26; f.lineTo(Math.cos(a) * R(a), Math.sin(a) * R(a)); } f.closePath(); const b = new THREE.Group(); b.add(peca(new THREE.ExtrudeGeometry(f, { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 4 }), cera)); const h = peca(new THREE.TorusGeometry(RC * 0.72, 0.0035, 8, 40, Math.PI * 0.9), o); h.rotation.z = (s > 0 ? 0 : Math.PI) + Math.PI * 0.05; h.position.z = 0.019; b.add(h); return b; };
  const cima = meia(1), baixo = meia(-1), sinal = gravado("§", 0.1, 0.11, "#ffdf9c"); cima.position.set(0, -0.405, 0.006); tampa.add(cima); baixo.position.set(0, y1 - 0.405, 0.026); env.add(baixo); sinal.position.set(0, y1 - 0.405, 0.0465); env.add(sinal);
  // o conteúdo: sujeito identificável
  const LC = 1.06, AC = 0.66, carta = new THREE.Group(), texto = papel(LC, AC, (x, w, h) => { x.strokeStyle = "#b98a3c"; x.lineWidth = 5; x.strokeRect(20, 20, w - 40, h - 40); x.lineWidth = 1.5; x.strokeRect(30, 30, w - 60, h - 60);
    x.fillStyle = "#e6d5b2"; x.strokeStyle = "#b98a3c"; x.lineWidth = 5; x.beginPath(); x.arc(w * 0.155, h * 0.36, 88, 0, 7); x.fill(); x.stroke(); x.save(); x.clip(); x.fillStyle = "#6b4a22"; x.beginPath(); x.arc(w * 0.155, h * 0.325, 34, 0, 7); x.fill(); x.beginPath(); x.ellipse(w * 0.155, h * 0.51, 62, 52, 0, 0, 7); x.fill(); x.restore();
    x.textAlign = "center"; fonte(x, 40, "700", "#8a5f1e"); x.letterSpacing = "8px"; x.fillText("NOMEAÇÃO", w * 0.6, h * 0.17); x.letterSpacing = "0px"; x.textAlign = "left"; fonte(x, 82); x.fillText("Fulano de Tal", w * 0.29, h * 0.345); fonte(x, 40, "500"); x.fillText("CPF 000.000.000-00", w * 0.29, h * 0.47); x.fillText("Rua do Fórum, nº 1, apto. 101", w * 0.29, h * 0.55);
    fonte(x, 45, "italic 500"); x.fillText("fica nomeado para o cargo de", w * 0.07, h * 0.75); fonte(x, 52); x.fillText("Juiz Substituto.", w * 0.07, h * 0.865); });
  carta.add(peca(new RoundedBoxGeometry(LC, AC, 0.003, 2, 0.0014), folha(liso))); const face = peca(new THREE.PlaneGeometry(LC, AC), folha(texto)); face.position.z = 0.0019; carta.add(face); const risca = new THREE.MeshBasicMaterial({ color: 0xffc34d, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), sob = peca(new THREE.PlaneGeometry(1, 0.012).translate(0.5, 0, 0), risca, 2); sob.position.set(-LC / 2 + LC * 0.29, AC * (0.5 - 0.382), 0.0028); carta.add(sob); env.add(carta);
  const TUDO = 24, anda = (t: number) => { const c = t % TUDO, f = (a: number, b: number, d: number, e: number) => suave(a, b, c) * (1 - suave(d, e, c)), vira = f(3, 4.8, 22.4, 24), rompe = f(5.6, 5.9, 21.2, 21.5), abre = f(5.9, 7.6, 19.6, 21.2), sobe = f(7.7, 10, 17.5, 19.4);
    env.rotation.y = Math.PI * (1 - vira) + 0.05 * Math.sin(t * 0.6); tampa.rotation.x = -3.26 * abre; tampa.position.z = 0.019 - 0.028 * suave(0.5, 1, abre); carta.position.set(0, -0.02 + 0.56 * sobe, 0.001); carta.rotation.x = 0; env.position.y = -0.27 * sobe; env.position.z = 0.25; const treme = c > 5.2 && c < 5.75 ? 0.006 * Math.sin(c * 70) : 0; env.position.x = treme;
    sinal.visible = rompe < 0.02; cima.rotation.z = 0.06 * rompe; baixo.rotation.z = -0.1 * rompe; baixo.position.y = y1 - 0.405 - 0.012 * rompe; sob.scale.x = Math.max(1e-4, 0.475 * LC * suave(10.3, 11.8, c)); risca.opacity = 0.95 * f(10.2, 10.5, 17, 17.6); };
  return { g, anda };
}

const SUMIU = new THREE.Matrix4().makeScale(0, 0, 0);
/** Livro de cristal: a capa é vidro, com o relevo do couro dele; o que era dourado pintado na capa vira prata polida. */
function livroDeCristal(map: THREE.Texture, normalMap: THREE.Texture | null) {
  const m = vidro(0xf4f8ff, 0.24, 0.85, { map, normalMap, envMapIntensity: 5, emissive: 0xdfe9f6, emissiveIntensity: 0.16 }), antes = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { antes.call(m, s, r); s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", `vec3 capa = texture2D(map, vMapUv).rgb; float tom = max(capa.r, 1e-3), prata = smoothstep(0.10, 0.24, capa.r) * smoothstep(0.42, 0.52, capa.g / tom) * smoothstep(0.42, 0.24, capa.b / tom), claro = dot(capa, vec3(0.4, 0.4, 0.2)); diffuseColor.rgb *= mix(vec3(0.72 + 1.2 * claro), vec3(0.55 + 0.9 * claro), prata);`)
    .replace("#include <opaque_fragment>", "diffuseColor.a = max(diffuseColor.a + 0.35 * smoothstep(0.10, 0.34, claro), prata * 0.92); outgoingLight = mix(outgoingLight, vec3(0.30, 0.32, 0.36) + 1.5 * claro + 0.35 * reflectedLight.indirectSpecular, prata);\n#include <opaque_fragment>"); };
  m.customProgramCacheKey = () => "livro-de-cristal"; return m;
}
let trancado: Promise<[GLTF, GLTF, THREE.Texture]> | null = null;
/** Cogente, ordem pública (27/12, cena e livro do usuário): o livro da lei acorrentado, com um cadeado pesado, e as DUAS partes puxando a corrente: uma, a outra, as duas juntas. Mesmo de acordo, não abrem nem mudam nada.
    O livro é transparente, com os detalhes em prata (pedido do usuário). PEGA: onde a corrente passa em cada mão (esquerda, direita), nas cinco formas do corpo (scripts/duas-partes.py escreve). */
const PEGA = [[[0.012, 1.0, 0.415], [-0.012, 0.975, 0.225]], [[0.012, 1.025, 0.283], [-0.012, 1.007, 0.087]], [[0.012, 1.05, 0.14], [-0.012, 1.04, -0.06]], [[0.012, 1.05, 0.115], [-0.012, 1.04, -0.085]], [[0.012, 1.05, 0.1], [-0.012, 1.04, -0.1]]];
/** Um puxão de gente, de 0 a 1: abaixa um pouco antes, senta para trás com o peso, dá novos trancos e solta devagar. */
const puxao = (c: number, a: number, b: number) => { const u = c - a; if (u < 0 || c > b + 1.7) return 0; const vai = suave(0.35, 1.25, u), novos = u > 1.5 ? ((v) => (v < 0.22 ? suave(0, 0.22, v) : 1 - suave(0.3, 1.15, v)))((u - 1.5) % 1.25) : 0; return (vai * (0.84 + 0.16 * novos) - 0.09 * suave(0, 0.2, u) * (1 - suave(0.25, 0.55, u))) * (1 - suave(b, b + 1.7, c)); };
async function cogente(): Promise<Animado> {
  trancado ??= Promise.all([new GLTFLoader().loadAsync("/galerias/salas/livro-trancado.glb"), new GLTFLoader().loadAsync("/galerias/salas/duas-partes.glb"), new THREE.TextureLoader().loadAsync("/galerias/salas/marmore-branco.jpg"), document.fonts.load('700 40px "Newsreader Variable"').catch(() => {})]).then(([a, b, c]) => [a, b, c] as [GLTF, GLTF, THREE.Texture]); trancado.catch(() => { trancado = null; });
  const [{ scene: doLivro }, { scene: daParte }, marmore] = await trancado, inclina = new THREE.Group(), g = new THREE.Group(), o = ouro({ roughness: 0.22 }), CHAO = -0.5, S = 0.43; inclina.add(g); g.rotation.x = 0.14; g.position.y = 0.02; marmore.wrapS = marmore.wrapT = THREE.RepeatWrapping; marmore.colorSpace = THREE.SRGBColorSpace; marmore.anisotropy = 8;
  g.add(peca(new THREE.CylinderGeometry(0.72, 0.7, 0.035, 96).translate(0, CHAO - 0.018, 0), pedraCom(marmore, 0x36353d, 0.4)), peca(new THREE.TorusGeometry(0.72, 0.011, 12, 120).rotateX(Math.PI / 2).translate(0, CHAO, 0), o));
  // o livro, com o couro e as páginas dele; as cantoneiras no nosso ouro
  const livro = new THREE.Group(), l = doLivro.clone(true); l.rotation.y = -Math.PI / 2; l.scale.setScalar(S); l.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; const v = m.material as THREE.MeshStandardMaterial, metal = v.name.startsWith("Metal"); m.material = metal ? prateado({ roughness: 0.22, normalMap: v.normalMap }) : livroDeCristal(v.map!, v.normalMap); m.renderOrder = metal ? 0 : 1; m.raycast = () => {}; }); livro.add(l); livro.position.y = CHAO + S * 1.005; g.add(livro);
  // corrente: elos de ouro, um deitado, um em pé
  const PASSO = 0.05, elo = (() => { const a = 0.016, h = 0.0165, p: THREE.Vector3[] = []; for (let i = 0; i < 28; i++) { const q = (i / 28) * Math.PI * 2; p.push(new THREE.Vector3(Math.cos(q) * a, Math.sin(q) * a + Math.sign(Math.sin(q)) * h * Math.min(1, Math.abs(Math.sin(q)) * 3), 0)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, true), 40, 0.0068, 8, true); })();
  const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), poe = (im: THREE.InstancedMesh, i: number, p: THREE.Vector3, t: THREE.Vector3, n: THREE.Vector3) => { Y.copy(t).normalize(); Z.copy(n).addScaledVector(Y, -n.dot(Y)).normalize(); X.crossVectors(Y, Z); if (i % 2) { const q = X.clone(); X.copy(Z); Z.copy(q).negate(); } M.makeBasis(X, Y, Z).setPosition(p); im.setMatrixAt(i, M); };
  const elos = (n: number, forma = elo) => { const im = new THREE.InstancedMesh(forma, o, n); im.frustumCulled = false; im.raycast = () => {}; return im; };
  const volta = (a: number, b: number, r: number, para: (u: number, v: number) => THREE.Vector3) => { const pts: THREE.Vector3[] = []; for (const [cx, cy, q] of [[a - r, b - r, 0], [r - a, b - r, 1], [r - a, r - b, 2], [a - r, r - b, 3]]) for (let i = 0; i <= 6; i++) { const w = (q + i / 6) * Math.PI / 2; pts.push(para(cx + Math.cos(w) * r, cy + Math.sin(w) * r)); } const c = new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.1); c.arcLengthDivisions = 600; const n = 2 * Math.round(c.getLength() / PASSO / 2), im = elos(n); for (let i = 0; i < n; i++) { const p = c.getPointAt(i / n); poe(im, i, p, c.getTangentAt(i / n), p.clone().normalize()); } livro.add(im); };
  const FZ = 0.43 * S + 0.012, HX = 0.86 * S + 0.02, HY = S + 0.016; volta(HX, FZ, 0.03, (u, v) => new THREE.Vector3(u, 0, v)); volta(HY, FZ, 0.03, (u, v) => new THREE.Vector3(0, u, v));
  // o cadeado pesado, no cruzamento
  const cad = new THREE.Group(), escuro = ouro({ color: 0xe9bd70, roughness: 0.38 }), arco = new THREE.CatmullRomCurve3([[-0.062, 0, 0], [-0.062, 0.06, 0], [-0.045, 0.105, 0], [0, 0.124, 0], [0.045, 0.105, 0], [0.062, 0.06, 0], [0.062, 0, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  cad.add(peca(new THREE.TubeGeometry(arco, 48, 0.0175, 14), prateado({ roughness: 0.2 })), peca(new RoundedBoxGeometry(0.235, 0.205, 0.07, 5, 0.022).translate(0, -0.095, 0), o), peca(new RoundedBoxGeometry(0.2, 0.17, 0.008, 3, 0.004).translate(0, -0.095, 0.0365), escuro));
  const buraco = new THREE.MeshBasicMaterial({ color: 0x1b0f04 }), chave = new THREE.Shape(); chave.absarc(0, 0, 0.0155, -1.1, Math.PI + 1.1, false); chave.lineTo(-0.013, -0.045); chave.lineTo(0.013, -0.045); chave.closePath(); const furo = peca(new THREE.ShapeGeometry(chave, 16).translate(0, -0.052, 0.0412), buraco); cad.add(furo, peca(new THREE.TorusGeometry(0.03, 0.0035, 8, 40).translate(0, -0.062, 0.041), o));
  for (const [t, y, w] of [["ORDEM", -0.128, 0.12], ["PÚBLICA", -0.156, 0.14]] as const) { const p = gravado(t, w, 0.032, "#2c1804"); p.position.set(0, y, 0.0415); cad.add(p); } cad.position.set(0, -0.02, FZ + 0.045); livro.add(cad);
  const brasa = new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), color: 0xff9a3c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); brasa.scale.setScalar(0.62); brasa.position.set(0, -0.1, FZ + 0.01); brasa.raycast = () => {}; livro.add(brasa);
  // as duas partes, cada uma com uma ponta da corrente
  const K = 0.31, PX = 0.6, PZ = 0.25, FINA = 0.62, passo = PASSO * FINA, fina = elo.clone().scale(FINA, FINA, FINA), prata = prateado({ roughness: 0.26 }), partes = [-1, 1].map((s) => { const corpo = daParte.clone(true), im = elos(24, fina); let malha!: THREE.Mesh; corpo.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.material = prata; m.raycast = () => {}; m.frustumCulled = false; m.morphTargetInfluences = [0, 0, 0, 0]; malha = m; } }); corpo.scale.multiplyScalar(K); corpo.rotation.y = -s * Math.PI / 2; corpo.position.set(s * PX, CHAO, PZ); g.add(corpo, im); return { s, malha, im }; });
  const TUDO = 16, A = new THREE.Vector3(), N = new THREE.Vector3(0, 0, 1), Tg = new THREE.Vector3(), P = new THREE.Vector3(), cam = Array.from({ length: 27 }, () => new THREE.Vector3());
  const naMao = (s: number, k: number, x: number, v: THREE.Vector3) => { const i = Math.min(3, Math.floor(x)), a = PEGA[i][k], b = PEGA[i + 1][k], q = (j: number) => a[j] + (b[j] - a[j]) * (x - i); return v.set(s * (PX - q(2) * K), CHAO + q(1) * K, PZ + s * q(0) * K); };
  const RETA = naMao(1, 0, 2, new THREE.Vector3()).distanceTo(new THREE.Vector3(0.118, livro.position.y - 0.1, FZ + 0.05)) + 0.001; // comprimento da corrente do cadeado à 1ª mão: não estica, só perde a barriga
  const anda = (t: number) => { const c = t % TUDO, f = [Math.max(puxao(c, 0.8, 3.6), puxao(c, 8.6, 13)), Math.max(puxao(c, 4.6, 7.4), puxao(c, 8.72, 13.1))], peso = f.map((e) => suave(0.45, 1, e)), total = Math.max(...peso), juntos = Math.min(...peso), treme = Math.sin(t * 9.1) * 0.6 + Math.sin(t * 14.3 + 1) * 0.4;
    livro.rotation.z = 0.007 * (peso[0] - peso[1]) + 0.0015 * treme * total; cad.rotation.z = 0.06 * (peso[0] - peso[1]) + 0.012 * treme * total; cad.rotation.x = 0.05 * total; (brasa.material as THREE.SpriteMaterial).opacity = 0.1 + 0.45 * juntos + 0.18 * total;
    partes.forEach(({ s, malha, im }, i) => { const e = Math.min(1, Math.max(0, 0.1 + 0.035 * Math.sin(t * 1.25 + i * 2) + 0.9 * f[i] + 0.008 * treme * peso[i])), x = e * 4, j = Math.min(3, Math.floor(x)), w = malha.morphTargetInfluences!; w.fill(0); if (j) w[j - 1] = 1 - (x - j); w[j] = x - j;
      // o caminho da corrente: cadeado, barriga, 1ª mão, 2ª mão e a ponta solta, que balança
      A.set(s * 0.118, livro.position.y - 0.1, FZ + 0.05); naMao(s, 0, x, cam[20]); naMao(s, 1, x, cam[21]); const d = A.distanceTo(cam[20]), barriga = Math.sqrt(Math.max(0, 0.375 * d * (RETA - d))); for (let k = 0; k < 20; k++) { const u = k / 20; cam[k].lerpVectors(A, cam[20], u); cam[k].y -= 4 * barriga * u * (1 - u); }
      const solta = 0.018 * Math.sin(t * 2.1 + i) * (0.4 + total); for (let k = 0; k < 5; k++) { const u = (k + 1) / 5; cam[22 + k].copy(cam[21]); cam[22 + k].x += s * (0.045 * Math.sqrt(u) + solta * u * u); cam[22 + k].y += 0.004 - 0.2 * u * u; cam[22 + k].z += 0.012 * u * s; }
      let k = 0, falta = passo * 0.4; for (let q = 0; q < 26 && k < im.count; q++) { Tg.subVectors(cam[q + 1], cam[q]); const l = Tg.length(); while (falta <= l && k < im.count) { P.copy(cam[q]).addScaledVector(Tg, falta / l); poe(im, k++, P, Tg, N); falta += passo; } falta -= l; }
      for (; k < im.count; k++) im.setMatrixAt(k, SUMIU); im.instanceMatrix.needsUpdate = true; }); };
  return { g: inclina, anda };
}

let aperto: Promise<GLTF> | null = null;
/** Dispositiva, supletiva (27/12, cena e aperto de mãos do usuário): as duas partes, de mãos dadas, sobre o pergaminho aberto. No silêncio delas vale o texto-base impresso; se quiserem, a pena risca e escreve a regra do acordo.
    O exemplo é o art. 490 do Código Civil ("salvo cláusula em contrário"). */
async function dispositiva(): Promise<Animado> {
  aperto ??= new GLTFLoader().loadAsync("/galerias/salas/aperto-de-maos.glb"); aperto.catch(() => { aperto = null; }); await Promise.all(["700 40px", "500 40px", "italic 500 40px"].map((f) => document.fonts.load(`${f} "Newsreader Variable"`).catch(() => {})));
  const { scene } = await aperto, g = new THREE.Group(), o = ouro({ roughness: 0.24 }), prata = prateado({ roughness: 0.24 }), maos = scene.clone(true), mat: Record<string, THREE.Material> = { maoA: prata, punhoA: o, maoB: o, punhoB: prata }; maos.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.material = mat[m.name] ?? o; m.raycast = () => {}; } }); const cumpre = new THREE.Group(); maos.scale.setScalar(0.43); cumpre.add(maos); g.add(cumpre);
  // o pergaminho, enrolado nas duas pontas, com varas de ouro
  const L = 1.04, A = 0.62, W = 1500, H = Math.round((W * A) / L), folha = new THREE.Group(); folha.position.set(0, -0.33, 0.12); folha.rotation.x = -0.62; g.add(folha);
  const lona = (desenha: (x: CanvasRenderingContext2D) => void, w = W, h = H) => { const c = document.createElement("canvas"); c.width = w; c.height = h; desenha(c.getContext("2d")!); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; return m; }, letra = (x: CanvasRenderingContext2D, px: number, peso: string, cor: string) => { x.font = `${peso} ${px}px "Newsreader Variable", Georgia, serif`; x.fillStyle = cor; };
  let r0 = 0, r1 = 0; const ESQ = 120, LINHA = 545, ACORDO = 705, CORPO = 74, papel = (x: CanvasRenderingContext2D) => { const f = x.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.62); f.addColorStop(0, "#f2e2bd"); f.addColorStop(0.75, "#e3cb98"); f.addColorStop(1, "#b98f55"); x.fillStyle = f; x.fillRect(0, 0, W, H); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { const a = r() * W, b = r() * H, q = 20 + r() * 120, m = x.createRadialGradient(a, b, 0, a, b, q); m.addColorStop(0, `rgba(150,105,50,${0.02 + r() * 0.05})`); m.addColorStop(1, "rgba(150,105,50,0)"); x.fillStyle = m; x.fillRect(a - q, b - q, 2 * q, 2 * q); } for (let i = 0; i < 5000; i++) { x.strokeStyle = r() > 0.5 ? "rgba(120,80,35,0.09)" : "rgba(255,248,225,0.13)"; const a = r() * W, b = r() * H, k = 8 + r() * 30; x.beginPath(); x.moveTo(a, b); x.lineTo(a + k, b + (r() - 0.5) * 8); x.stroke(); } };
  const base = lona((x) => { papel(x); x.textAlign = "center"; letra(x, 60, "700", "#8a5a1a"); x.letterSpacing = "10px"; x.fillText("TEXTO-BASE DA LEI", W / 2, 160); x.letterSpacing = "0px"; x.strokeStyle = "#a9752c"; x.lineWidth = 4; x.beginPath(); x.moveTo(W * 0.3, 195); x.lineTo(W * 0.7, 195); x.stroke(); x.textAlign = "left"; letra(x, CORPO, "italic 500", "#4a2f12"); x.fillText("Salvo cláusula em contrário,", ESQ, 315); letra(x, CORPO, "500", "#33200c"); x.fillText("as despesas de escritura e registro", ESQ, 430); x.fillText("ficam a cargo ", ESQ, LINHA); r0 = ESQ + x.measureText("ficam a cargo ").width; letra(x, CORPO, "700", "#33200c"); x.fillText("do comprador.", r0, LINHA); r1 = r0 + x.measureText("do comprador.").width; letra(x, 44, "500", "#7a5a2c"); x.textAlign = "right"; x.fillText("CC, art. 490", W - 110, H - 75); });
  const curva = (x: number, y: number) => 0.012 * Math.sin(x * 5 + 1) * (1 - Math.abs(2 * y / A) ** 2), malha = new THREE.PlaneGeometry(L, A, 32, 16); { const p = malha.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, curva(p.getX(i), p.getY(i))); malha.computeVertexNormals(); } folha.add(peca(malha, pedraCom(base, 0xffffff, 0.62, { side: THREE.DoubleSide })));
  const rolo = pedraCom(lona(papel), 0xf0dcb2, 0.5); for (const s of [1, -1]) { const y = s * (A / 2 + 0.018); folha.add(peca(new THREE.CylinderGeometry(0.036, 0.036, L, 32).rotateZ(Math.PI / 2).translate(0, y, 0.012), rolo), peca(new THREE.CylinderGeometry(0.014, 0.014, L + 0.09, 16).rotateZ(Math.PI / 2).translate(0, y, 0.012), o)); for (const q of [1, -1]) folha.add(peca(new THREE.SphereGeometry(0.03, 20, 14).translate(q * (L / 2 + 0.05), y, 0.012), o), peca(new THREE.CylinderGeometry(0.039, 0.039, 0.012, 28).rotateZ(Math.PI / 2).translate(q * (L / 2 + 0.004), y, 0.012), o)); }
  // o que a pena faz: risca "do comprador" e escreve a regra das partes. Cada faixa aparece da esquerda para a direita
  const lx = (p: number) => (p / W - 0.5) * L, ly = (p: number) => (0.5 - p / H) * A, faixa = (x0: number, x1: number, yc: number, alto: number, desenha: (x: CanvasRenderingContext2D, w: number, h: number) => void) => { const w = Math.round(x1 - x0), m = lona((x) => desenha(x, w, alto), w, alto), k = peca(new THREE.PlaneGeometry(1, (alto / H) * A).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ map: m, transparent: true, depthWrite: false }), 2); k.position.set(lx(x0), ly(yc), 0.0145); folha.add(k); const largo = (w / W) * L; return (q: number, op: number) => { k.visible = q > 0.002 && op > 0.01; k.scale.x = Math.max(1e-4, q * largo); m.repeat.x = Math.max(1e-4, q); (k.material as THREE.MeshBasicMaterial).opacity = op; }; };
  const risco = faixa(r0 - 14, r1 + 10, LINHA - 22, 40, (x, w) => { x.strokeStyle = "#8c1420"; x.lineWidth = 11; x.lineCap = "round"; x.beginPath(); x.moveTo(8, 24); x.bezierCurveTo(w * 0.3, 8, w * 0.6, 34, w - 8, 15); x.stroke(); });
  const novo = "de cada um, meio a meio.", mede = document.createElement("canvas").getContext("2d")!; letra(mede, 88, "italic 700", "#000"); const n0 = 250, n1 = n0 + mede.measureText(novo).width + 24, escrito = faixa(n0, n1, ACORDO - 26, 140, (x) => { letra(x, 88, "italic 700", "#16357e"); x.fillText(novo, 8, 96); });
  // a pena
  const pena = new THREE.Group(), C = 0.44, plumas = lona((x) => { let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, e = (v: number) => 118 * Math.sin(Math.PI * Math.min(1, v * 0.93 + 0.05)) ** 0.62 * (0.75 + 0.25 * v); for (const l of [-1, 1]) for (let i = 0; i < 520; i++) { const v = i / 520, y = 1010 - v * 900, a = e(v) * (l < 0 ? 0.72 : 1) * (0.94 + 0.06 * r()); if ((v > 0.33 && v < 0.345 && l > 0) || (v > 0.61 && v < 0.62 && l < 0)) continue; const cinza = 205 + Math.round(48 * r()); x.strokeStyle = `rgb(${cinza},${cinza - 4},${cinza - 14})`; x.lineWidth = 3.4; x.beginPath(); x.moveTo(128, y); x.quadraticCurveTo(128 + l * a * 0.55, y - 14, 128 + l * a, y - 62 - 26 * v); x.stroke(); } }, 256, 1024), pl = new THREE.PlaneGeometry(0.13, C * 0.8, 8, 24).translate(0, C * 0.6, 0); const dobra = (y: number) => 0.055 * (y / C) ** 2; { const p = pl.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) + dobra(y)); p.setZ(i, 2.2 * (p.getX(i) - dobra(y)) ** 2); } pl.computeVertexNormals(); }
  pena.add(peca(pl, pedraCom(plumas, 0xffffff, 0.7, { side: THREE.DoubleSide, alphaTest: 0.35 }))); const haste = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => { const y = 0.035 + (C * 0.93 * i) / 8; return new THREE.Vector3(dobra(y), y, 0.001); })); pena.add(peca(new THREE.TubeGeometry(haste, 40, 0.0045, 8), o), peca(new THREE.ConeGeometry(0.0085, 0.05, 14).rotateX(Math.PI).translate(0, 0.025, 0), o)); folha.add(pena);
  const TUDO = 22, pousa = new THREE.Vector3(0.43, -0.2, 0.03), alvo = new THREE.Vector3(), anda = (t: number) => { const c = t % TUDO, some = 1 - suave(19.2, 20.6, c), q1 = suave(5.6, 6.6, c), q2 = Math.min(1, Math.max(0, (c - 7.4) / 3.6)), ergue = suave(4, 5.3, c) * (1 - suave(11.6, 13, c)); risco(q1, some); escrito(q2, some);
    const vai = suave(6.7, 7.35, c), xr = lx(r0 + (r1 - r0) * q1), xe = lx(n0 + (n1 - n0) * q2), treme = q2 > 0 && q2 < 1 ? 1 : 0; alvo.set(xr + (xe - xr) * vai, ly(LINHA - 24) + (ly(ACORDO) - ly(LINHA - 24)) * vai + treme * 0.011 * Math.sin(t * 21), 0.016 + 0.05 * Math.sin(Math.PI * vai)); pena.position.lerpVectors(pousa, alvo, ergue); pena.position.z += 0.1 * Math.sin(Math.PI * ergue); pena.rotation.set(0.12 + 0.62 * ergue, 0, 0.06 - (0.5 + 0.06 * treme * Math.sin(t * 21)) * ergue);
    const acordo = suave(12.8, 13.4, c) * (1 - suave(16.4, 17.4, c)); cumpre.position.y = 0.27 + 0.006 * Math.sin(t * 1.1) + 0.035 * acordo * Math.sin((c - 12.8) * 7); cumpre.rotation.z = 0.05 * acordo * Math.sin((c - 12.8) * 7 + 0.5); cumpre.rotation.y = 0.12 * Math.sin(t * 0.45); };
  return { g, anda };
}

let blocosDele: Promise<[GLTF, THREE.Texture, THREE.Texture]> | null = null;
/** Concreto (27/12, os blocos de concreto do usuário): primeiro só o contorno de ouro, a ideia; então o bloco de verdade CAI, assenta com peso e encaixa nos pinos do outro, até ficar de pé uma parede, com o contorno virando friso de ouro (ele pediu para deixar). Par do abstrato. */
async function concreto(): Promise<Animado> {
  blocosDele ??= Promise.all([new GLTFLoader().loadAsync("/galerias/salas/blocos.glb"), ...["", "-relevo"].map((n) => new THREE.TextureLoader().loadAsync(`/galerias/salas/concreto${n}.webp`))] as [Promise<GLTF>, Promise<THREE.Texture>, Promise<THREE.Texture>]); blocosDele.catch(() => { blocosDele = null; });
  const [{ scene }, foto, poros] = await blocosDele, pecas: Record<string, THREE.Mesh> = {}; for (const x of [foto, poros]) { x.wrapS = THREE.RepeatWrapping; x.wrapT = THREE.MirroredRepeatWrapping; x.anisotropy = 8; x.flipY = false; } foto.colorSpace = THREE.SRGBColorSpace; scene.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) pecas[m.name] = m; });
  const g = new THREE.Group(), tudo = new THREE.Group(), K = 0.335, VOLTA = 24; g.add(tudo); tudo.scale.setScalar(K); g.rotation.x = 0.2; tudo.position.y = -0.5;
  g.add(peca(new THREE.CylinderGeometry(0.72, 0.74, 0.03, 80).translate(0, -0.516, 0), ouro({ roughness: 0.24 })));
  const caixa = (() => { const c = (l: number, x: number, y: number, z: number, e: number) => { const t = new THREE.CylinderGeometry(0.019, 0.019, l, 12); if (e === 0) t.rotateZ(Math.PI / 2); if (e === 2) t.rotateX(Math.PI / 2); return t.translate(x, y, z); }, l: THREE.BufferGeometry[] = []; for (const a of [-1, 1]) for (const b of [-1, 1]) l.push(c(2, 0, 0.5 + a / 2, b / 2, 0), c(1, a, 0.5, b / 2, 1), c(1, a, 0.5 + b / 2, 0, 2)); for (const a of [-1, 1]) for (const b of [0, 1]) for (const d of [-0.5, 0.5]) l.push(new THREE.SphereGeometry(0.026, 14, 10).translate(a, b, d)); return mergeGeometries(l)!; })();
  const blocos = ([["bloco", -1.004, 0, 0], ["bloco", 1.004, 0, 0], ["bloco", 0, 1, 0], ["topo", 0, 2, 0]] as const).map(([nome, x, y], i) => { const m = pedraCom(foto, 0xffffff, 0.62, { bumpMap: poros, bumpScale: 2.2, roughness: 0.95, transparent: true }), b = peca(pecas[nome].geometry, m), fio = peca(caixa, ouro({ transparent: true, opacity: 0, roughness: 0.2, emissive: 0xffc860, emissiveIntensity: 0 }), 1), po = new THREE.Group(); b.rotation.y = i === 1 ? Math.PI : 0; fio.position.set(x, y, 0);
    const nuvens = Array.from({ length: 10 }, (_, k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: clarao(), color: 0xd9d2c4, transparent: true, opacity: 0, depthWrite: false })), a = (k / 10) * Math.PI * 2; s.raycast = () => {}; s.renderOrder = 1.5; po.add(s); return { s, dx: Math.cos(a), dz: Math.sin(a) }; }); po.position.set(x, y, 0); tudo.add(b, fio, po); return { b, m, fio: fio.material as THREE.MeshStandardMaterial, nuvens, x, y, bate: 2.6 + i * 2.7 }; });
  const anda = (t: number) => { const c = t % VOLTA, fim = 1 - suave(VOLTA - 2.2, VOLTA - 0.6, c); let treme = 0;
    for (const q of blocos) { const d = c - q.bate, cai = Math.min(1, Math.max(0, (d + 0.62) / 0.62)), h = 1.15 * (1 - cai * cai), quica = d > 0 && d < 0.22 ? 0.035 * Math.sin((d / 0.22) * Math.PI) : 0; // cai acelerando, bate, um repique mínimo de coisa pesada
      q.b.position.set(q.x, q.y + h + quica, 0); q.m.opacity = suave(-0.62, -0.42, d) * fim; q.b.visible = q.m.opacity > 0.01; q.m.depthWrite = q.m.opacity > 0.9; q.fio.opacity = suave(-2.3, -1.4, d) * fim; q.fio.depthWrite = q.fio.opacity > 0.9; q.fio.emissiveIntensity = 0.5 * (1 - suave(0, 0.9, d)) + 0.6 * (d > 0 ? Math.exp(-d * 3) : 0) + 0.06; // o contorno fica, como friso de ouro; aceso até o bloco chegar if (d > 0) treme += Math.exp(-d * 9) * Math.sin(d * 60) * 0.012;
      for (const { s, dx, dz } of q.nuvens) { const e = Math.min(1, Math.max(0, d / 1.3)), r = 1 - (1 - e) ** 3; s.position.set(dx * (1.02 + 0.35 * r), 0.08 + 0.14 * r, dz * (0.52 + 0.35 * r)); s.scale.setScalar(0.25 + 0.55 * r); s.material.opacity = d > 0 ? 0.42 * (1 - e) : 0; } }
    tudo.position.y = -0.5 + treme; };
  return { g, anda };
}

let vasoDele: Promise<[GLTF, THREE.Texture, THREE.Texture]> | null = null;
const REFAZ = 30; // segundos: os cacos soltos se encaixam um a um, o vaso inteiro gira, e se desfaz
/** Sentido formal: a ânfora de ouro que se reconstrói, a matéria ganhando FORMA (cacos do vaso do usuário, silhueta e relevo por scripts/vaso.py). As emendas brilham quando fecham. */
async function vaso() {
  vasoDele ??= Promise.all([new GLTFLoader().loadAsync("/galerias/salas/vaso.glb"), ...["relevo", "patina"].map((n) => new THREE.TextureLoader().loadAsync(`/galerias/salas/vaso-${n}.webp`))] as [Promise<GLTF>, Promise<THREE.Texture>, Promise<THREE.Texture>]); vasoDele.catch(() => { vasoDele = null; });
  const [{ scene }, relevo, patina] = await vasoDele; for (const x of [relevo, patina]) { x.wrapS = THREE.RepeatWrapping; x.anisotropy = 8; }
  const copia = scene.clone(true), g = new THREE.Group(), K = 1.2, liso = ouro(), o = ouro({ normalMap: relevo, roughness: 0.24 }, { mapa: patina, media: 0.8 }); o.side = liso.side = THREE.DoubleSide;
  const cacos = copia.children.filter((c) => c.name.startsWith("caco")).map((c, i, l) => { const emenda = ouro(); emenda.side = THREE.DoubleSide; emenda.emissive.set(0xffc25a);
    c.traverse((x) => { const m = x as THREE.Mesh; if (!m.isMesh) return; m.material = m.name.startsWith("quebra") ? emenda : m.name.startsWith("liso") ? liso : o; });
    const fora = c.position.clone().normalize(), a = i * 2.4; if (Math.abs(fora.x) + Math.abs(fora.z) < 0.5) fora.set(Math.cos(a), fora.y, Math.sin(a)).normalize();
    return { c, emenda, casa: c.position.clone(), longe: c.position.clone().multiplyScalar(0.7).addScaledVector(fora, 0.15), giro: new THREE.Vector3(Math.sin(a) * 1.3, Math.cos(a) * 1.6, Math.sin(a * 1.7) * 1.1), vez: i / l.length }; });
  copia.scale.setScalar(K); g.add(copia);
  const passa = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const anda = (t: number) => { const f = (t % REFAZ) / REFAZ; copia.rotation.set(0.12, t * 0.25, 0);
    cacos.forEach(({ c, emenda, casa, longe, giro, vez }, i) => { const chega = 0.04 + vez * 0.34, sai = 0.8 + vez * 0.08, j = passa(chega, chega + 0.14, f) * (1 - passa(sai, sai + 0.11, f)), s = 1 - j;
      c.position.lerpVectors(longe, casa, j); c.position.y += s * 0.02 * Math.sin(t * 0.9 + i * 2); c.rotation.set(giro.x * s, giro.y * s, giro.z * s); emenda.emissiveIntensity = 0.12 + 1.1 * passa(0.75, 1, j) * (1 - passa(0.5, 0.62, f)) + 0.5 * s; }); };
  return { g, anda };
}

/** Sentido lato: a esfera armilar, o sentido que abrange TUDO: quatro aros um dentro do outro, planetas, gaiola e núcleo de luz, todos girando ao mesmo tempo.
    Desenho nosso (o modelo que o usuário mandou como exemplo veio sem autor nem licença). Cada aro é uma malha só: leve. */
function armilar() {
  const g = new THREE.Group(), o = ouro(), claro = ouro({ roughness: 0.18 }); claro.emissive.set(0xffc25a); claro.emissiveIntensity = 0.25;
  const eixoZ = new THREE.Vector3(0, 0, 1), junta = (l: THREE.BufferGeometry[]) => mergeGeometries(l.map((x) => { const y: THREE.BufferGeometry = x.index ? x.toNonIndexed() : x; y.deleteAttribute("uv"); return y; }))!;
  const fio = (R: number, f: number): THREE.BufferGeometry => new THREE.TorusGeometry(R, f, 10, 120), traco = (x: number, y: number, w: number, h: number, giro = 0): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, 0.012).rotateZ(giro).translate(x, y, 0);
  const marcas = (n: number, R: number, forte: number) => Array.from({ length: n }, (_, i) => traco(0, R, i % forte ? 0.0032 : 0.008, i % forte ? 0.016 : 0.034).rotateZ((i / n) * Math.PI * 2));
  const ROMANOS = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"], L: Record<string, number> = { I: 0.017, V: 0.036, X: 0.036 };
  const romano = (t: string) => { let x = -[...t].reduce((s, c) => s + L[c], 0) / 2; const l: THREE.BufferGeometry[] = []; for (const c of t) { const m = x + L[c] / 2; if (c === "I") l.push(traco(m, 0, 0.008, 0.05)); else if (c === "V") l.push(traco(m - 0.0075, 0, 0.0075, 0.052, 0.3), traco(m + 0.0075, 0, 0.0075, 0.052, -0.3)); else l.push(traco(m, 0, 0.0075, 0.056, 0.5), traco(m, 0, 0.0075, 0.056, -0.5)); x += L[c]; } return l; };
  const pinos = (R: number, r2: number) => [1, -1].flatMap((s) => [new THREE.SphereGeometry(0.013, 14, 10).translate(s * R, 0, 0), new THREE.CylinderGeometry(0.005, 0.005, r2 - R, 10).rotateZ(Math.PI / 2).translate(s * (R + r2) / 2, 0, 0)]);
  // de fora para dentro: cada aro fica preso por dois pinos no de fora e gira no próprio eixo
  const RAIOS = [0.655, 0.535, 0.445, 0.36], volta = [0.16, -0.27, 0.36, -0.48], aros: THREE.Group[] = []; let pai: THREE.Object3D = g;
  RAIOS.forEach((R, i) => { const aro = new THREE.Group(), l: THREE.BufferGeometry[] = [fio(R, i ? 0.0095 : 0.014), ...(i ? pinos(R, RAIOS[i - 1] - (i === 1 ? 0.082 : 0.03)) : [])];
    if (!i) l.push(fio(R - 0.082, 0.007), fio(R - 0.017, 0.0035), ...Array.from({ length: 60 }, (_, k) => traco(0, R - 0.0125, 0.0035, 0.013).rotateZ((k / 60) * Math.PI * 2)), /* hastes que prendem os dois fios */ ...Array.from({ length: 12 }, (_, k) => traco(0, R - 0.047, 0.006, 0.066).rotateZ(((k + 0.5) / 12) * Math.PI * 2)), ...ROMANOS.flatMap((t, k) => romano(t).map((x) => x.translate(0, R - 0.048, 0).rotateZ(-(k / 12) * Math.PI * 2))));
    else l.push(fio(R - 0.03, 0.006), ...marcas(72, R - 0.016, 6));
    aro.add(new THREE.Mesh(junta(l), o)); aro.rotation.z = [0, 0.5, 1.35, 0.7][i]; const mesa = new THREE.Group(); mesa.add(aro); pai.add(mesa); aros.push(mesa); pai = aro; });
  // planetas correndo em cima de cada aro
  const planetas = [[1, 0.043, 0.3, 0], [2, 0.034, -0.42, 2], [3, 0.027, 0.6, 4]].map(([i, r, v, f]) => { const p = new THREE.Group(), b = junta([new THREE.SphereGeometry(r, 24, 16), new THREE.TorusGeometry(r * 1.45, r * 0.09, 8, 40).rotateX(1.2)]); b.translate(0, RAIOS[i], 0); p.add(new THREE.Mesh(b, claro)); aros[i].children[0].add(p); return { p, v, f }; });
  // a gaiola, o eixo com a flecha e o núcleo de luz
  const G = 0.215, gaiola = new THREE.Mesh(junta([...Array.from({ length: 6 }, (_, i) => new THREE.TorusGeometry(G, 0.0045, 8, 72).rotateY((i / 6) * Math.PI)), ...[-0.5, 0, 0.5].map((h) => new THREE.TorusGeometry(G * Math.cos(h), h ? 0.0045 : 0.008, 8, 72).rotateX(Math.PI / 2).translate(0, G * Math.sin(h), 0))]), o); pai.add(gaiola);
  const flecha = new THREE.Mesh(junta([new THREE.CylinderGeometry(0.0045, 0.0045, 0.6, 10), new THREE.ConeGeometry(0.016, 0.05, 16).translate(0, 0.315, 0), new THREE.SphereGeometry(0.013, 14, 10).translate(0, -0.3, 0)]), o); pai.add(flecha);
  const nucleo = new THREE.Group(), sol = new THREE.Mesh(new THREE.SphereGeometry(0.066, 32, 20), claro), raios = new THREE.Mesh(junta([0.3, 1.35, 2.4].map((a) => new THREE.TorusGeometry(0.098, 0.0028, 8, 64).rotateX(a).rotateY(a * 1.7))), claro); nucleo.add(sol, raios, peca(new THREE.SphereGeometry(0.125, 32, 20), vidro(0xffe9c4, 0.16, 0.9, { emissive: 0xffd08a, emissiveIntensity: 0.5 }), 1)); pai.add(nucleo);
  const anda = (t: number) => { aros.forEach((a, i) => { a.rotation.set(0.35 * +!i, 0, 0); if (i) a.quaternion.setFromAxisAngle(eixos[i], t * volta[i] + i * 0.75); else a.rotation.y = 0.5 + t * volta[0]; });
    for (const { p, v, f } of planetas) p.rotation.z = f + t * v; gaiola.rotation.y = -t * 0.4; raios.rotation.set(t * 0.5, t * 0.7, 0); claro.emissiveIntensity = 0.3 + 0.1 * Math.sin(t * 1.1); };
  const eixos = aros.map((a) => new THREE.Vector3(1, 0, 0).applyAxisAngle(eixoZ, a.children[0].rotation.z)); return { g, anda };
}

type Animado = { g: THREE.Group; anda: (t: number) => void };
const suave = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
let funilDele: Promise<GLTF> | null = null;
/** A queda e os quiques da "Ball fall animation" do usuário, em segundos: [começa, termina, altura]; os quiques, pela metade. */
const QUIQUES = [[0.42, 1.64, 0.41], [1.64, 2.5, 0.23], [2.5, 3, 0.07]];
/** Sentido estrito: bolas grandes de ouro enchem o funil até a borda e ficam presas; UMA só, menor e de prata, escorre entre elas e cai, do mesmo tamanho (ideia, funil e queda do usuário). */
async function funil(): Promise<Animado> {
  funilDele ??= new GLTFLoader().loadAsync("/galerias/salas/funil.glb"); funilDele.catch(() => { funilDele = null; }); const { scene } = await funilDele;
  const g = new THREE.Group(), o = ouro(), { BOCA, ALTO, BICO, FIM, PONTA } = F, w = new THREE.Matrix4(), v = new THREE.Vector3(); o.side = THREE.DoubleSide;
  // o funil dele: o cone um pouco mais baixo e o cano mais curto, para caber a queda; cone de cristal (vê-se a pilha), cano de ouro
  scene.updateMatrixWorld(true); let malha!: THREE.Mesh; scene.traverse((x) => { if ((x as THREE.Mesh).isMesh) malha = x as THREE.Mesh; }); const forma = malha.geometry.clone().applyMatrix4(malha.matrixWorld), p = forma.attributes.position, cx = forma.boundingBox ?? (forma.computeBoundingBox(), forma.boundingBox!), alto = cx.max.y - cx.min.y, pesc = cx.min.y + alto * 0.55, esc = BOCA / cx.max.x;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * esc, y > pesc ? FIM + ((y - pesc) / (cx.max.y - pesc)) * (ALTO - FIM) : PONTA + ((y - cx.min.y) / (pesc - cx.min.y)) * (FIM - PONTA), p.getZ(i) * esc); }
  forma.computeVertexNormals(); const ix = [...forma.index!.array], de = (cano: boolean) => { const q = forma.clone(), l: number[] = []; for (let i = 0; i < ix.length; i += 3) if ((Math.max(p.getY(ix[i]), p.getY(ix[i + 1]), p.getY(ix[i + 2])) < FIM + 0.012) === cano) l.push(ix[i], ix[i + 1], ix[i + 2]); q.setIndex(l); return q; };
  const aro = (R: number, y: number, f: number) => peca(new THREE.TorusGeometry(R, f, 12, 96).rotateX(Math.PI / 2).translate(0, y, 0), o);
  g.add(peca(de(false), vidro(0xffe9c4, 0.13, 0.9, { side: THREE.DoubleSide, emissive: 0xffd99a, emissiveIntensity: 0.25 }), 2), peca(de(true), o), aro(BOCA, ALTO, 0.014), aro(BOCA * 0.6, FIM + (ALTO - FIM) * 0.5, 0.006), aro(BICO + 0.006, FIM + 0.01, 0.012));
  // as grandes, de ouro, ficam presas; a pequena, de prata, escorre entre elas (movimento em src/funil.ts) e cai, do mesmo tamanho
  const { p: onde, quadros } = filmeDoFunil(), n = QUANTAS + 1, bolas = new THREE.InstancedMesh(new THREE.SphereGeometry(GRANDE, 36, 24), ouro({ roughness: 0.2 }), QUANTAS); bolas.frustumCulled = false; g.add(bolas);
  const prata = peca(new THREE.SphereGeometry(PEQUENA, 40, 26), ouro({ color: 0xdde8f8, roughness: 0.14, envMapIntensity: 1.7, emissive: 0x9fb4d0, emissiveIntensity: 0.22 })), CHAO = -0.835; g.add(prata);
  const anda = (t: number) => { const s = t % T.fim, q = Math.min(s * 30, quadros - 1.001), a = Math.floor(q), k = q - a, vive = 1 - suave(T.some, T.fim - 0.2, s), lugar = (i: number) => { const A = (a * n + i) * 3, B = A + n * 3; return v.set(onde[A] + (onde[B] - onde[A]) * k, onde[A + 1] + (onde[B + 1] - onde[A + 1]) * k, onde[A + 2] + (onde[B + 2] - onde[A + 2]) * k); };
    for (let i = 0; i < QUANTAS; i++) { const e = Math.max(1e-4, suave(0, 0.2, s - 0.15 - i * 0.27) * vive); bolas.setMatrixAt(i, w.makeScale(e, e, e).setPosition(lugar(i))); } bolas.instanceMatrix.needsUpdate = true;
    prata.position.copy(lugar(QUANTAS)); prata.scale.setScalar(Math.max(1e-4, suave(T.nasce - 0.5, T.nasce, s) * vive));
    const c = s - T.sai; if (c > 0) { const alto = PONTA - CHAO, x = QUIQUES.find(([a, b]) => c >= a && c < b); prata.position.y = c < QUIQUES[0][0] ? PONTA - alto * (c / QUIQUES[0][0]) ** 2 : CHAO + (x ? 4 * x[2] * alto * ((c - x[0]) / (x[1] - x[0])) * (1 - (c - x[0]) / (x[1] - x[0])) : 0); } };
  return { g, anda };
}

let damaDele: Promise<GLTF> | null = null;
/** Jurisprudência: a Dama da Justiça (escultura do usuário, scripts/dama-da-justica.py), de prata; a balança e a espada, de ouro. Os pratos balançam de leve nas correntes. */
async function dama(): Promise<Animado> {
  damaDele ??= new GLTFLoader().loadAsync("/galerias/salas/dama-da-justica.glb"); damaDele.catch(() => { damaDele = null; }); const { scene } = await damaDele, g = new THREE.Group(), d = scene.clone();
  const prata = prateado({ vertexColors: true, side: THREE.DoubleSide }), o = ouro({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.22 });
  d.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.material = m.name === "corpo" ? prata : o; m.raycast = () => {}; } }); d.rotation.y = FRENTE_DA_DAMA; g.add(d);
  const [a, b] = ["prato-a", "prato-b"].map((q) => d.getObjectByName(q)!), anda = (t: number) => { a.rotation.set(0.055 * Math.sin(t * 1.15), 0, 0.045 * Math.sin(t * 0.93 + 1)); b.rotation.set(0.05 * Math.sin(t * 1.05 + 2.2), 0, 0.05 * Math.sin(t * 1.21 + 0.4)); };
  return { g, anda };
}
const FRENTE_DA_DAMA = 0.08;

/** Letras gravadas numa placa (largura l, altura h). */
const gravado = (texto: string, l: number, h: number, cor: string) => { const c = document.createElement("canvas"), k = 700; c.width = Math.round(l * k); c.height = Math.round(h * k); const x = c.getContext("2d")!; let px = c.height * 0.72; const f = () => { x.font = `700 ${px}px "Newsreader Variable", Georgia, serif`; x.letterSpacing = `${px * 0.06}px`; }; f(); const w = x.measureText(texto).width; if (w > c.width) { px *= c.width / w; f(); } x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = cor; x.fillText(texto, c.width / 2, c.height * 0.55);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return peca(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }), 3); };
/** Efeitos no tempo: a placa de três setas (ideia do modelo do usuário) e, embaixo, a linha do tempo com a decisão no meio. 0 ex tunc: só a seta para trás é de ouro, e a luz volta ao passado;
    1 ex nunc: só a da frente, e a luz segue daqui em diante; null modulação: TODAS são de ouro, uma de cada vez, mas o destaque é o FUTURO: a linha vai mais longe e a luz salta até uma data lá na frente; só dali em diante há efeitos. */
async function efeitos(qual: 0 | 1 | null): Promise<Animado> {
  await document.fonts.load('700 40px "Newsreader Variable"').catch(() => {});
  const g = new THREE.Group(), o = ouro({ roughness: 0.22 }), cristal = vidro(0xffe9c4, 0.16, 0.8, { emissive: 0xffd99a, emissiveIntensity: 0.25 }), ANTES = 0.52, DEPOIS = qual === null ? 0.74 : 0.52, MARCO = 0.47, Y = -0.37, Z = 0.1;
  const seta = (d: number) => [[-0.42 + d, 0.09 - d], [0.26 + d, 0.09 - d], [0.26 + d, 0.155 - 2 * d], [0.47 - 1.7 * d, 0], [0.26 + d, -0.155 + 2 * d], [0.26 + d, -0.09 + d], [-0.42 + d, -0.09 + d]].map(([x, y]) => new THREE.Vector2(x, y));
  const talha = (s: THREE.Shape, f: number, bis: number) => new THREE.ExtrudeGeometry(s, { depth: f, bevelEnabled: true, bevelSize: bis, bevelThickness: bis, bevelSegments: 3, curveSegments: 4 }).translate(0, 0, -f / 2);
  const chapa = talha(new THREE.Shape(seta(0.012)), 0.03, 0.003), aro = new THREE.Shape(seta(0)); aro.holes.push(new THREE.Path(seta(0.016))); const moldura = talha(aro, 0.046, 0.004);
  // o poste, com pé e remate
  const quina = (l: number, h: number) => new RoundedBoxGeometry(l, h, l, 4, 0.012); g.add(peca(quina(0.085, 1.38).translate(0, 0.01, 0), o), peca(quina(0.13, 0.035).translate(0, 0.71, 0), o), peca(new THREE.SphereGeometry(0.038, 28, 18).translate(0, 0.762, 0), o), peca(quina(0.3, 0.05).translate(0, -0.705, 0), o), peca(quina(0.2, 0.045).translate(0, -0.66, 0), o));
  const placas = (["EX TUNC", "EX NUNC", "PRO FUTURO"] as const).map((nome, i) => { const p = new THREE.Group(), lado = i ? 1 : -1, meu = qual === null || qual === i, m = meu ? ouro({ roughness: 0.3 }) : cristal; if (meu) (m as THREE.MeshStandardMaterial).emissive.set(0xffb43a);
    const corpo = new THREE.Group(); corpo.add(peca(chapa, m, meu ? 0 : 1), peca(moldura, o)); if (lado < 0) corpo.rotation.y = Math.PI; for (const x of [-0.385, 0.33]) for (const z of [-0.024, 0.024]) corpo.add(peca(new THREE.SphereGeometry(0.011, 14, 10).translate(x, 0, z), o)); p.add(corpo);
    const t = gravado(nome, 0.56, 0.13, meu ? "#4a2c08" : "rgba(255,240,205,0.85)"); t.position.set(-lado * 0.05, 0, 0.0215); p.add(t); p.position.set(0, [0.53, 0.265, -0.005][i], 0.085); p.rotation.y = [0.1, -0.1, 0.2][i]; p.scale.setScalar(qual === null && i === 2 ? 0.98 : 0.86); g.add(p);
    // a placa da vez brilha: contorno aceso e um clarão em volta dela
    const neon = new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), aura = new THREE.MeshBasicMaterial({ color: 0xffc855, map: clarao(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    if (meu) { const c = peca(moldura, neon, 3), h = peca(new THREE.PlaneGeometry(1.5, 0.66), aura, 1); c.scale.set(1.012, 1.03, 1.15); h.position.z = -0.032; corpo.add(c); p.add(h); }
    return { p, m: m as THREE.MeshStandardMaterial, neon, aura, meu, lado }; });
  // a linha do tempo: a decisão no meio; o marco do momento fixado, só na modulação
  const linha = peca(new THREE.CylinderGeometry(0.011, 0.011, ANTES + DEPOIS, 14).rotateZ(Math.PI / 2), o); linha.position.set((DEPOIS - ANTES) / 2, Y, Z); g.add(linha); for (const x of [-ANTES, DEPOIS]) { const b = peca(new THREE.SphereGeometry(0.024, 18, 12), o); b.position.set(x, Y, Z); g.add(b); }
  const no = peca(new THREE.SphereGeometry(0.058, 32, 20), o); no.position.set(0, Y, Z); g.add(no); for (const [nome, x, y] of [["PASSADO", -0.37, Y + 0.085], ["DECISÃO", 0, Y - 0.105], ["FUTURO", DEPOIS - 0.14, Y + (qual === null ? 0.125 : 0.085)]] as const) { const t = gravado(nome, 0.27, 0.075, "#fff3d2"); t.position.set(x, y, Z + 0.012); g.add(t); }
  const marco = peca(new THREE.TorusGeometry(0.05, 0.011, 14, 48).rotateY(1.05), ouro()), onda = peca(new THREE.TorusGeometry(1, 0.05, 10, 56), new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), 2); for (const m of [marco, onda]) { m.position.set(MARCO, Y, Z); m.visible = qual === null; g.add(m); }
  const luz = new THREE.MeshBasicMaterial({ color: 0xfff0b8, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), rastro = peca(new THREE.CylinderGeometry(0.0165, 0.0165, 1, 16).rotateZ(Math.PI / 2), luz, 2), conta = peca(new THREE.SphereGeometry(0.031, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfffbe6, toneMapped: false }), 2); g.add(rastro, conta);
  const anda = (t: number) => { // na modulação, os dois primeiros passam depressa e mais discretos; o do futuro leva o dobro do tempo
    const c = qual === null ? t % 14 : t % 5.2, i = qual ?? (c < 3.3 ? 0 : c < 6.6 ? 1 : 2), k = qual === null ? (i === 2 ? (c - 6.6) / 7.4 : (c % 3.3) / 3.3) : c / 5.2, longe = i === 2, forte = qual === null && !longe ? 0.5 : 1, s = i ? 1 : -1, de = longe ? MARCO : 0, ate = i ? (longe ? DEPOIS : 0.36) : ANTES;
    const alcance = qual === null ? ate : 0.52, salto = longe ? suave(0.08, 0.4, k) : 1, vai = longe ? suave(0.44, 0.7, k) : suave(0.06, 0.62, k), some = 1 - suave(0.88, 0.98, k), acende = suave(0, 0.1, k) * some;
    conta.position.set(salto < 1 ? MARCO * salto : s * (de + (alcance - de) * vai), Y + (longe ? 0.2 * 4 * salto * (1 - salto) : 0), Z); conta.scale.setScalar(Math.max(1e-4, acende * (longe ? 1.25 : 1)));
    const L = Math.max(1e-4, (alcance - de) * vai); rastro.scale.set(L, longe ? 1.35 : 1, longe ? 1.35 : 1); rastro.position.set(s * (de + L / 2), Y, Z); luz.opacity = 0.95 * forte * some * Math.min(1, vai * 8);
    if (qual === null) { const b = longe ? suave(0.38, 0.6, k) : 0; onda.scale.setScalar(0.05 + 0.14 * b); (onda.material as THREE.MeshBasicMaterial).opacity = b > 0 && b < 1 ? 1 - b : 0; } // chegou a data fixada
    placas.forEach((q, j) => { const a = q.meu && j === i ? acende * forte : 0, brilho = !q.meu ? 0 : qual === null ? a : 0.86 + 0.14 * Math.sin(t * 2.2); if (q.meu) q.m.emissiveIntensity = (qual === null && j === 2 ? 0.12 : 0.04) + 0.5 * brilho; q.neon.opacity = 0.95 * brilho; q.aura.opacity = brilho; q.p.position.x = q.lado * 0.04 * a * (0.7 + 0.3 * Math.sin(t * 3)); }); };
  return { g, anda };
}

/** Pedra ou concreto com luz própria e volume: a mesma cor em qualquer sala, clara ou escura. */
const pedraCom = (foto: THREE.Texture, cor: number, luz: number, op: THREE.MeshStandardMaterialParameters = {}) => { const m = new THREE.MeshStandardMaterial({ map: foto, ...op, color: cor, roughness: 0.9 }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * ${luz.toFixed(2)} * (0.45 + 0.55 * clamp(dot(normalize(normal), normalize(vec3(-0.3, 0.8, 0.5))), 0.0, 1.0));`); }; m.customProgramCacheKey = () => `pedra-do-muro${luz}`; return m; };
let escolhe: Promise<[GLTF, THREE.Texture]> | null = null;
/** Discricionariedade (27/12, imagem e ideia do usuário): o homem de prata no cruzamento, dois portais de ouro, os dois abertos; ele escolhe ora uma, ora outra, e entra. Em volta, um muro baixo de pedra, inteiro:
    há margem de escolha, mas ninguém pula os limites da lei.
    vinculado: os mesmos dois caminhos, mas o muro vira um corredor que só chega a UM deles: o outro se vê, mas fica do lado de fora. */
async function discricionario(vinculado = false): Promise<Animado> {
  escolhe ??= Promise.all([new GLTFLoader().loadAsync("/galerias/salas/homem-que-escolhe.glb"), new THREE.TextureLoader().loadAsync("/galerias/salas/civica/travertino.jpg"), document.fonts.load('700 40px "Newsreader Variable"').catch(() => {})]).then(([a, b]) => [a, b] as [GLTF, THREE.Texture]); escolhe.catch(() => { escolhe = null; });
  const [{ scene }, foto] = await escolhe, g = new THREE.Group(), o = ouro({ roughness: 0.24 }), sorte = (i: number) => { const s = Math.sin(i * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s); }; foto.wrapS = foto.wrapT = THREE.RepeatWrapping; foto.colorSpace = THREE.SRGBColorSpace; foto.anisotropy = 8;
  const pedra = (cor: number, luz: number) => pedraCom(foto, cor, luz), RM = 0.655, AM = 0.15, LONGE = 0.47, MEIO = 0.76;
  // chão e os dois caminhos que se cruzam, com filete de ouro
  g.add(peca(new THREE.CylinderGeometry(RM + 0.04, RM + 0.02, 0.035, 72).translate(0, -0.0185, 0), pedra(0x8d8676, 0.4)));
  for (const s of [1, -1]) { const c = new THREE.Group(); c.rotation.y = s * MEIO; c.add(peca(new THREE.BoxGeometry(0.17, 0.012, RM * 2 - 0.04).translate(0, 0.006 - (s > 0 ? 0 : 0.0006), 0), pedra(0xfffaf0, 0.55))); for (const x of [-0.085, 0.085]) for (const z of [1, -1]) c.add(peca(new THREE.BoxGeometry(0.006, 0.016, RM - 0.13).translate(x, 0.007, z * (RM / 2 + 0.055)), o)); g.add(c); }
  // o muro: três fiadas desencontradas de pedras irregulares e as de cima, mais largas
  const bruta = new RoundedBoxGeometry(1, 1, 1, 3, 0.2), P = bruta.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.09 * Math.sin(x * 7 + z * 5) * Math.cos(y * 6 + x * 3); P.setXYZ(i, x * k, y * (1 + 0.05 * Math.sin(x * 9 + z * 4)), z * k); } bruta.computeVertexNormals();
  const lista: [THREE.Matrix4, THREE.Color][] = [], q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); let n = 0;
  // por onde passa o muro (u de 0 a 1): a volta inteira ou o corredor em diagonal, de pontas redondas. Devolve x, z e para onde a pedra olha
  const RC = 0.25, reto = 0.42, volta1 = vinculado ? 4 * reto + 2 * Math.PI * RC : 2 * Math.PI * RM, traca = (u: number): [number, number, number] => { u = ((u % 1) + 1) % 1; if (!vinculado) return [Math.sin(u * Math.PI * 2) * RM, Math.cos(u * Math.PI * 2) * RM, u * Math.PI * 2];
    let d = u * volta1, x: number, z: number, a: number; const arco1 = Math.PI * RC; if (d < 2 * reto) { x = RC; z = reto - d; a = Math.PI / 2; } else if ((d -= 2 * reto) < arco1) { a = Math.PI / 2 + d / RC; x = Math.sin(a) * RC; z = -reto + Math.cos(a) * RC; } else if ((d -= arco1) < 2 * reto) { x = -RC; z = -reto + d; a = -Math.PI / 2; } else { a = -Math.PI / 2 + (d - 2 * reto) / RC; x = Math.sin(a) * RC; z = reto + Math.cos(a) * RC; }
    const c = Math.cos(-MEIO), s = Math.sin(-MEIO); return [x * c + z * s, z * c - x * s, a - MEIO]; };
  for (const f of [0, 1, 2, 3]) { const capa = f === 3, quantas = Math.round((volta1 / (2 * Math.PI * RM)) * (capa ? 30 : 38) * (vinculado ? 1.15 : 1)), cortes = Array.from({ length: quantas }, (_, i) => (i + (f % 2) / 2 + (sorte(++n) - 0.5) * 0.4) / quantas); cortes.forEach((a, i) => { const b = i + 1 < quantas ? cortes[i + 1] : cortes[0] + 1, [mx, mz, m] = traca((a + b) / 2), l = (b - a) * volta1, h = capa ? 0.03 : 0.0415, fora = (sorte(++n) - 0.5) * 0.008;
    lista.push([new THREE.Matrix4().compose(new THREE.Vector3(mx + Math.sin(m) * fora, capa ? AM - 0.015 : 0.02 + f * 0.04, mz + Math.cos(m) * fora), q.setFromAxisAngle(up, m + (sorte(++n) - 0.5) * 0.07).clone(), new THREE.Vector3(l * 0.985, h, (capa ? 0.088 : 0.07) + 0.01 * sorte(++n))), new THREE.Color().setHSL(0.09 + 0.03 * sorte(++n), 0.1 + 0.14 * sorte(++n), 0.3 + 0.22 * sorte(++n))]); }); }
  const muro = new THREE.InstancedMesh(bruta, pedra(0xffffff, 0.75), lista.length); lista.forEach(([m, c], i) => { muro.setMatrixAt(i, m); muro.setColorAt(i, c); }); muro.raycast = () => {}; g.add(muro);
  const limite = new THREE.MeshBasicMaterial({ color: 0xffdf94, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }); g.add(peca(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 96 }, (_, i) => { const [x, z] = traca(i / 96); return new THREE.Vector3(x, AM + 0.004, z); }), true), 240, 0.007, 8, true), limite, 2)); // acende quando ele escolhe: a escolha é aqui dentro
  const placa = new THREE.Group(); placa.add(peca(new RoundedBoxGeometry(0.46, 0.085, 0.014, 3, 0.006), o)); const dizeres = gravado("LIMITES DA LEI", 0.42, 0.062, "#3f2606"); dizeres.position.z = 0.0085; placa.add(dizeres); placa.position.set(0, 0.078, RM + 0.052); if (vinculado) { const [x, z, a] = traca((reto * 1.05) / volta1); placa.position.set(x + Math.sin(a) * 0.05, 0.078, z + Math.cos(a) * 0.05); placa.rotation.y = a; } g.add(placa);
  // os portais (sem porta, 27/12): só o batente e a luz do outro lado
  const L = 0.27, H = 0.62;
  const portas = [-1, 1].map((s) => { const p = new THREE.Group(); const longe = vinculado && s > 0 ? 0.42 : LONGE; p.position.set(s * Math.sin(MEIO) * longe, 0.012, -Math.cos(MEIO) * longe); p.rotation.y = -s * (vinculado && s > 0 ? 0.66 : 0.52);
    for (const x of [-1, 1]) p.add(peca(new RoundedBoxGeometry(0.034, H + 0.034, 0.05, 3, 0.006).translate((x * (L + 0.034)) / 2, (H + 0.034) / 2, 0), o)); p.add(peca(new RoundedBoxGeometry(L + 0.09, 0.04, 0.06, 3, 0.006).translate(0, H + 0.03, 0), o));
    const luz = new THREE.MeshBasicMaterial({ color: 0xfff3cf, toneMapped: false, transparent: true, side: THREE.DoubleSide }), claro = peca(new THREE.PlaneGeometry(L, H).translate(0, H / 2, -0.026), luz), tapete = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, map: clarao(), blending: THREE.AdditiveBlending }), noChao = peca(new THREE.PlaneGeometry(0.46, 0.62).rotateX(-Math.PI / 2).translate(0, 0.006, 0.16), tapete, 1); p.add(claro, noChao);
    g.add(p); return { s, tapete, claro, luz }; });
  // o homem
  const homem = scene.clone(), malha = (() => { let m!: THREE.Mesh; homem.traverse((x) => { if ((x as THREE.Mesh).isMesh) m = x as THREE.Mesh; }); return m; })(), pele = prateado({ transparent: true, roughness: 0.36, envMapIntensity: 1.3 }), K = 0.54 / 1.744; malha.material = pele; malha.raycast = () => {}; malha.renderOrder = 0.5; malha.frustumCulled = false; const corpo = new THREE.Group(); corpo.add(homem); g.add(corpo);
  g.position.y = -0.36; const inclina = new THREE.Group(); inclina.add(g); g.rotation.x = 0.36;
  const anda1 = (k: number, amp: number, tempo: number) => { const f = malha.morphTargetInfluences!, passo = k * 8, a = ((Math.floor(passo) % 8) + 8) % 8, r = passo - Math.floor(passo); f.fill(0); f[a] += (1 - r) * amp * tempo; f[(a + 1) % 8] += r * amp * tempo; };
  if (vinculado) { const VOLTA = 13, INICIO = -0.4, rumo = Math.PI - MEIO; return { g: inclina, anda: (t: number) => { const k = t % VOLTA, liso = (a: number, b: number) => { const x = Math.min(1, Math.max(0, (k - a) / (b - a))); return x * x * (3 - 2 * x) * 0.35 + x * 0.65; }, v1 = liso(1, 3.6), v2 = liso(6.6, 9.6), d = INICIO + -INICIO * v1 + 0.45 * v2, olha = suave(3.8, 4.6, k) * (1 - suave(5.6, 6.5, k)), anda2 = Math.max(suave(1, 1.3, k) * (1 - suave(3.4, 3.7, k)), suave(6.6, 6.9, k) * (1 - suave(9.4, 9.7, k)));
    corpo.position.set(Math.sin(MEIO) * d, 0.013, -Math.cos(MEIO) * d); corpo.rotation.y = rumo + 1.35 * olha; corpo.scale.setScalar(K); pele.opacity = suave(0.1, 0.9, k) * (1 - suave(9.2, 9.7, k)); corpo.visible = pele.opacity > 0.01; anda1((d - INICIO) / 0.29, 0.72, anda2); // olha para o outro caminho, vê o muro, e segue pelo único que a lei permite
    for (const p of portas) { const certo = p.s > 0, chega = certo ? 0.45 + 0.5 * suave(6.4, 7.6, k) * (1 - suave(10.4, 12, k)) : 0; p.claro.visible = certo; p.luz.opacity = chega; p.tapete.opacity = 0.85 * chega; }
    limite.opacity = 0.15 + 0.8 * suave(4, 4.7, k) * (1 - suave(9.6, 11, k)) * (0.85 + 0.15 * Math.sin(t * 2.4)); } }; }
  const VEZ = 11, anda = (t: number) => { const c = (t / VEZ) % 2, i = Math.floor(c), k = (c - i) * VEZ, s = i ? 1 : -1, para = Math.PI + s * -MEIO, vira = Math.PI + s * 0.55 * suave(0.8, 1.7, k) * (1 - suave(2.4, 3.3, k)) + (para - Math.PI) * suave(2.4, 3.3, k); // olha uma, olha a outra, decide
    const vai = Math.min(1, Math.max(0, (k - 4) / 3.2)), foi = vai * vai * (3 - 2 * vai) * 0.35 + vai * 0.65, dist = foi * (LONGE + 0.03), entrou = suave(0.93, 1, vai), volta = suave(9.6, 10.6, k), naPorta = vai > 0 && vai < 1, aberta = suave(3.2, 4.4, k) * (1 - suave(7.5, 8.6, k));
    if (k < 9) { corpo.position.set(s * Math.sin(MEIO) * dist, 0.013, -Math.cos(MEIO) * dist); corpo.rotation.y = vira; pele.opacity = 1 - entrou; } else { corpo.position.set(0, 0.013, 0); corpo.rotation.y = Math.PI; pele.opacity = volta; } corpo.visible = pele.opacity > 0.01; corpo.scale.setScalar(K);
    anda1(foi * 2, 0.72, naPorta ? suave(0, 0.1, vai) * (1 - suave(0.94, 1, vai)) : 0);
    for (const p of portas) { const q1 = 0.4 + (p.s === s ? 0.55 : -0.25) * aberta; p.luz.opacity = q1; p.tapete.opacity = 0.85 * q1; }
    limite.opacity = 0.15 + 0.75 * suave(2.4, 3.4, k) * (1 - suave(8, 9.5, k)) * (0.85 + 0.15 * Math.sin(t * 2.4)); };
  return { g: inclina, anda };
}

const QUICA = 1.2, QUIQUES_ATE = 16; // segundos de cada quique; quiques até recomeçar
/** Os três planos do negócio jurídico: a mesma escada de três degraus em três esferas; em cada uma, o SEU degrau é de ouro maciço e a esferinha SOBE até ele: quica duas vezes em cada degrau por onde passa e fica quicando no seu (ideia da "Ball Bouncing Down Stairs" do usuário).
    0 existência: aros se fecham nela (passa a existir); 1 validade: leva o aro do selo; 2 eficácia: no 3º, cada batida irradia ondas (produz efeitos). */
function plano(n: 0 | 1 | 2): Animado {
  const g = new THREE.Group(), escada = new THREE.Group(), o = ouro(), L = 0.29, H = 0.17, F = 0.52, B = 0.088, cristal = vidro(0xffe9c4, 0.15, 0.8, { emissive: 0xffd99a, emissiveIntensity: 0.25 }), aceso = ouro({ roughness: 0.22 }); aceso.emissive.set(0xffb43a);
  const barra = (a: number, b: number, c: number, x: number, y: number, z: number): THREE.BufferGeometry => new THREE.BoxGeometry(a, b, c).translate(x, y, z), quinas: THREE.BufferGeometry[] = [], f = 0.009;
  for (const i of [0, 1, 2]) { const x = (i - 1) * L, h = H * (i + 1), meu = i === n;
    escada.add(peca(new RoundedBoxGeometry(L - 0.006, h, F, 4, 0.012).translate(x, h / 2, 0), meu ? aceso : cristal, meu ? 0 : 1));
    if (!meu) for (const s of [1, -1]) { const X = x + (s * (L - 0.012)) / 2, Z = (s * F) / 2; for (const y of [f / 2, h - f / 2]) quinas.push(barra(L - 0.012, f, f, x, y, Z), barra(f, f, F, X, y, 0)); for (const u of [1, -1]) quinas.push(barra(f, h, f, X, h / 2, (u * F) / 2)); }
    const m = new THREE.Group(); for (let k = 0; k <= i; k++) m.add(new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.085, 0.02, 3, 0.005).translate(x + (k - i / 2) * 0.042, h - 0.085, F / 2), o)); for (const y of [-0.05, 0.05]) m.add(new THREE.Mesh(new RoundedBoxGeometry(0.03 + 0.042 * i + 0.02, 0.011, 0.02, 2, 0.004).translate(x, h - 0.085 + y, F / 2), o)); escada.add(m); }
  escada.add(new THREE.Mesh(mergeGeometries(quinas)!, o));
  const bola = peca(new THREE.SphereGeometry(B, 40, 26), ouro({ roughness: 0.15 })), alvo = new THREE.Vector3((n - 1) * L, H * (n + 1) + B, 0); escada.add(bola);
  const luz = (op: number) => new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: op, depthWrite: false }), ondas = Array.from({ length: n === 1 ? 0 : 3 }, () => { const m = peca(new THREE.TorusGeometry(1, n ? 0.022 : 0.03, 10, 80), luz(0), 2); m.position.copy(alvo); escada.add(m); return m; });
  const selo = n === 1 ? peca(new THREE.TorusGeometry(B * 1.5, 0.0095, 12, 80), ouro()) : null; if (selo) { selo.position.copy(alvo); escada.add(selo); }
  escada.position.y = -H * 1.5 - B * 0.7; g.add(escada); g.scale.setScalar(1.28); g.rotation.set(0.34, -0.5, 0);
  const anda = (t: number) => { const conta = t / QUICA, k = conta % 1, b = Math.floor(conta) % QUIQUES_ATE, onde = (i: number) => Math.min(n, Math.floor(i / 2)), de = onde(b), para = b === QUIQUES_ATE - 1 ? de : onde(b + 1), anda1 = de + (para - de) * k, alto = 4 * k * (1 - k), la = n ? (de === n ? 1 : para === n ? suave(0.7, 1, k) : 0) : 1, vive = n ? (b ? 1 : suave(0, 0.5, k)) * (b === QUIQUES_ATE - 1 ? 1 - suave(0.5, 1, k) : 1) : 1, bate = Math.max(0, 1 - Math.min(k, 1 - k) / 0.07), amassa = 0.13 * bate; // amassa de leve quando bate
    bola.position.set((anda1 - 1) * L, H * (anda1 + 1) + B + (n === 2 && de === 2 ? 0.17 : 0.25) * alto - B * amassa, 0); bola.scale.set(1 + amassa * 0.5, 1 - amassa, 1 + amassa * 0.5).multiplyScalar(Math.max(0.0001, vive)); aceso.emissiveIntensity = 0.12 + 0.32 * la * Math.exp(-k * 5); escada.rotation.y = 0.16 * Math.sin(t * 0.35);
    if (selo) { selo.position.copy(bola.position); selo.scale.setScalar(Math.max(0.0001, la * vive)); selo.rotation.set(1.25 + 0.2 * Math.sin(t * 0.8), t * 0.9, 0); }
    ondas.forEach((m, i) => { const q = n ? (t / QUICA / 3 + i / 3) % 1 : (t * 0.22 + i / 3) % 1; if (!n) m.position.copy(bola.position); m.scale.setScalar(n ? B * 0.6 + q * 0.36 : B * (2.5 - 1.4 * q)); m.rotation.set(n ? 1.25 : i * 1.1 + t * 0.5, n ? 0 : t * 0.6 + i, 0); if (n) m.position.y = alvo.y - B * 0.8; (m.material as THREE.MeshBasicMaterial).opacity = n ? 0.95 * (1 - q) * la * vive : 0.7 * q * (1 - suave(0.85, 1, q)); }); };
  return { g, anda };
}

/** Etiqueta: papel de vidro areia, fio de ouro, letras claras. O que vem entre parênteses no fim, como "(lato sensu)", desce para uma segunda linha, em itálico. alt: altura da letra (m). */
function etiqueta(texto: string, alt: number) {
  const px = 64, passo = px * 1.18, fonte = `600 ${px}px "Instrument Sans Variable", system-ui, sans-serif`, c = document.createElement("canvas"), x = c.getContext("2d")!; const [, nome, latim] = /^(.*?\S)\s*(\([^()]+\))\s*$/.exec(texto) ?? ["", texto, ""], ls = nome.toUpperCase().split("\n") /* a quebra de linha é a que o usuário deu */, fina = `italic 500 ${px * 0.8}px "Newsreader Variable", Georgia, serif`; x.font = fina; const larga = latim ? x.measureText(latim).width : 0; x.font = fonte;
  const w = Math.ceil(Math.max(larga, ...ls.map((l) => x.measureText(l).width)) + px * 1.1), h = Math.round(px * (latim ? 2.6 : 1.75) + passo * (ls.length - 1)); c.width = w + 8; c.height = h + 8; x.font = fonte; x.textAlign = "center"; x.textBaseline = "middle";
  x.beginPath(); x.roundRect(4, 4, w, h, 18); const f = x.createLinearGradient(0, 0, 0, h); f.addColorStop(0, "rgba(120,98,66,0.80)"); f.addColorStop(1, "rgba(84,66,42,0.80)"); x.fillStyle = f; x.fill(); x.lineWidth = 4; x.strokeStyle = "#f2d9a0"; x.stroke();
  x.fillStyle = "#fffaf0"; ls.forEach((l, i) => x.fillText(l, c.width / 2, c.height / 2 + (i - (ls.length - 1) / 2) * passo + px * (latim ? -0.4 : 0.05))); if (latim) { x.font = fina; x.fillStyle = "#f6dfae"; x.fillText(latim, c.width / 2, c.height / 2 + px * 0.6); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const k = alt / px, m = peca(new THREE.PlaneGeometry(c.width * k, c.height * k), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }), 5);
  return { m, larg: c.width * k, alt: c.height * k, varias: ls.length > 1 };
}
/** Balão preso à esfera: a mesma placa dos balões da parede (textura e entalhe). alt: altura da letra (m). */
function balao({ t, p, e }: BalaoDaEsfera, alt: number) {
  const px = 44, fonte = `600 ${px}px "Newsreader Variable", Georgia, serif`, c = document.createElement("canvas"), x = c.getContext("2d")!, linhas: string[] = []; x.font = fonte;
  const inicios: number[] = [], texto = t.trim() ? t : "…"; let comeco = 0; // inicios: a letra do texto em que cada linha começa (o negrito e cia. seguem as letras)
  const mede = (q: string, o: number) => larguraCom(q, o, e, fonte, (s, f) => { x.font = f; return x.measureText(s).width; }), por = (l: string, o: number) => { if (l.trim()) { linhas.push(l.trim()); inicios.push(o + l.length - l.trimStart().length); } };
  for (const par of texto.split("\n")) { let l = "", o = comeco; comeco += par.length + 1; for (const q of par.split(" ")) { const n = l ? `${l} ${q}` : q; if (l && mede(n, o) > 430) { por(l, o); o += l.length + 1; l = q; } else l = n; } por(l, o); }
  const w = Math.ceil(Math.max(120, ...linhas.map((l, i) => mede(l, inicios[i]))) + 92), h = Math.ceil(linhas.length * px * 1.22 + 62); c.width = w + 12; c.height = h + 12;
  placa(x, { x: c.width / 2, y: c.height / 2, w, h }, p, 13, (q, f) => { q.beginPath(); q.roundRect(6 - f, 6 - f, w + 2 * f, h + 2 * f, Math.max(4, 26 + f)); });
  x.font = fonte; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = METAIS[p]?.letra ?? "#fff"; linhas.forEach((l, i) => escrever(x, l, inicios[i], e, c.width / 2, c.height / 2 + (i - (linhas.length - 1) / 2) * px * 1.22 + px * 0.04, px));
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const k = alt / px, m = peca(new THREE.PlaneGeometry(c.width * k, c.height * k), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }), 5);
  return { m, larg: c.width * k, alt: c.height * k };
}
let luz: THREE.CanvasTexture | null = null; // clarão macio no chão, embaixo da esfera
const clarao = () => { if (luz) return luz; const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d")!, g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,214,140,1)"); g.addColorStop(0.5, "rgba(255,214,140,0.35)"); g.addColorStop(1, "rgba(255,214,140,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return (luz = new THREE.CanvasTexture(c)); };

/** Monta uma esfera com o meio em (0, e.y, 0) do chão. anda(t, olho): flutua devagar, balança o anel, vira a etiqueta para quem olha. */
export async function fazerEsfera(e: Esfera, semente: number) {
  await Promise.all(['600 40px "Instrument Sans Variable"', ...["600", "800", "italic 600", "italic 800"].map((f) => `${f} 40px "Newsreader Variable"`)].map((f) => document.fonts.load(f))).catch(() => {});
  const g = new THREE.Group(), corpo = new THREE.Group(), R = e.r; g.name = "esfera-conceito"; corpo.position.y = e.y; g.add(corpo);
  let mexe: ((t: number) => void) | null = null, dentro: THREE.Group;
  const animado = ({ ampulheta, motor, alma, interpretacao, materia, vaso, armilar, funil, existencia: () => plano(0), validade: () => plano(1), eficacia: () => plano(2), dama, extunc: () => efeitos(0), exnunc: () => efeitos(1), modulacao: () => efeitos(null), discricionario, vinculado: () => discricionario(true), abstrato, concreto, geral, individual, cogente, dispositiva } as Partial<Record<Esfera["simbolo"], () => Animado | Promise<Animado>>>)[e.simbolo];
  if (animado) { const a = await animado(); dentro = a.g; mexe = a.anda; } else dentro = { balanca, escada, escudo }[e.simbolo as "escudo"]();
  const gira = new THREE.Group(); gira.add(dentro); gira.scale.setScalar(R * 1.12); corpo.add(gira);
  const bola = new THREE.SphereGeometry(R, 56, 36); corpo.add(peca(bola, vidro(0xffffff, 0.0, 0.16, { side: THREE.BackSide, envMapIntensity: 3 }), 0)); const casca = new THREE.Group(); /* a parte que se pega, e onde os números se prendem */ casca.add(peca(bola, vidro(0xffffff, 0.02, 0.5, { emissive: 0xfff6e6, emissiveIntensity: 0.28 }), 3)); corpo.add(casca);
  const anel = peca(new THREE.TorusGeometry(R * 1.24, Math.max(0.007, R * 0.022), 12, 120), ouro()); anel.rotation.order = "YXZ"; corpo.add(anel);
  const baloes: THREE.Mesh[] = [];
  // etiquetas: num painel que se vira para quem olha
  const painel = new THREE.Group(), fio = new THREE.MeshBasicMaterial({ color: 0xffe2a4, transparent: true, opacity: 0.9, toneMapped: false }); corpo.add(painel);
  const liga = (a: [number, number], b: [number, number]) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = peca(new THREE.PlaneGeometry(0.005, l), fio, 4); m.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); m.rotation.z = -Math.atan2(b[0] - a[0], b[1] - a[1]); const p = peca(new THREE.CircleGeometry(0.011, 16), fio, 4); p.position.set(a[0], a[1], 0.001); painel.add(m, p); };
  const letra = medidasDaLetra(e), k = Math.max(1, e.le ?? 1), tit = etiqueta(e.titulo, letra.titulo), yT = R * 1.02 + 0.1 + tit.alt / 2; tit.m.position.y = yT; painel.add(tit.m); liga([0, R], [0, yT - tit.alt / 2]);
  const it = (e.itens ?? []).map((t) => etiqueta(t, letra.item)), n = it.length;
  const largas = n > 2 && it.some((q, i) => i + 2 < n && (q.larg + it[i + 2].larg) / 2 + 0.05 > R * 1.25); let baixo = n ? 0.38 * k : 0;
  if (largas || n > 3 || it.some((q) => q.varias)) { let y = -R - 0.09, antes = -R; it.forEach((q) => { const yc = y - q.alt / 2; q.m.position.set(0, yc, 0); painel.add(q.m); liga([0, antes], [0, y]); antes = y - q.alt; y = antes - 0.045; }); baixo = -y - R + 0.06; } // muitas, compridas ou de várias linhas: uma embaixo da outra, na ordem, num fio só
  else it.forEach((q, i) => { const meio = (n - 1) / 2, k = i - meio, lado = Math.sign(k), fundo = Math.abs(k) < 1, x = n === 1 ? 0 : fundo && n % 2 === 0 ? lado * (q.larg / 2 + 0.03) : lado * R * 1.25, y = fundo ? -R - 0.1 - 0.2 * k : -R - 0.1, a = n === 1 ? 0 : k * 0.42; q.m.position.set(x, y, 0); painel.add(q.m); liga([Math.sin(a) * R, -Math.cos(a) * R], [x * 0.82, y + q.alt / 2]); });
  // balões: um para cada lado, empilhados, cada um com o seu fio; andam com a esfera
  if (e.baloes?.length) { await Promise.all([texturasDasPlacas(), document.fonts.load('600 40px "Newsreader Variable"')]).catch(() => {});
    for (const lado of [1, -1]) { const l = e.baloes.filter((_, i) => (i % 2 ? -1 : 1) === lado).map((b) => balao(b, letra.balao)), FOLGA = 0.05; let y = (l.reduce((s, b) => s + b.alt, 0) + FOLGA * (l.length - 1)) / 2;
      for (const b of l) { const x = lado * (R * 1.36 + 0.06 + b.larg / 2), yb = y - b.alt / 2, a = Math.max(-1, Math.min(1, yb / (R * 1.6))); y -= b.alt + FOLGA; b.m.position.set(x, yb, 0.004); painel.add(b.m); baloes.push(b.m); liga([lado * Math.cos(a) * R, Math.sin(a) * R], [x - (lado * b.larg) / 2, yb]); } } }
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
  return { g, anda, casca, chao, baloes, itens: it.map((q) => q.m), baixo };
}
/** Onde a esfera fica: ao lado da obra, medido por quem a olha. meio: o meio da obra, na parede; n: para onde ela olha. */
export const lugarDaEsfera = (e: Pick<Esfera, "d" | "r" | "fora">, meio: { x: number; z: number }, n: { x: number; z: number }) => { const f = Math.max(e.fora ?? 0.8, e.r * 1.24 + 0.12); return { x: meio.x + n.x * f + n.z * e.d, z: meio.z + n.z * f - n.x * e.d }; };
