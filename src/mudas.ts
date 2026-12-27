/** MUDAS: as plantas e flores do usuário (créditos em docs/creditos-modelos.md), leves, plantadas aos montes nos jardins das salas. */
import * as THREE from "three";
import { paradaDe } from "./bichoForma";
type V3 = [number, number, number];
/** O relógio da brisa: um só para todos os jardins; a galeria acerta a cada quadro. */
export const VENTO = { value: 0 };
export const SOL = new THREE.Vector3(-0.55, 0.72, 0.42).normalize();
export const sorteio = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** Luz pintada: sol de frente, céu por cima e o miolo da planta mais escuro. */
const pintada = (geo: THREE.BufferGeometry, miolo: number, base = 0.6) => { const g = geo.clone(), P = g.getAttribute("position"), N = g.getAttribute("normal"), c = new Float32Array(P.count * 3), v = new THREE.Vector3(); g.computeBoundingBox(); const b = g.boundingBox!, r = Math.max(b.max.x, b.max.z);
  for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(N, k); const fora = miolo ? Math.min(1, Math.hypot(P.getX(k), P.getZ(k)) / r + Math.max(0, P.getY(k) - 0.55) * 0.9) : 1, luz = base + 0.62 * Math.max(0, miolo ? Math.abs(v.dot(SOL)) * 0.7 + 0.15 : v.dot(SOL)) + 0.12 * v.y, q = luz * (1 - miolo * (1 - fora)) * (miolo ? 1 : 0.72 + 0.28 * Math.min(1, P.getY(k) * 3)); c.set([q * 1.03, q, q * 0.93], k * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; };
export type Muda = { p: V3; h: number; giro?: number; tom?: number; larg?: number; /** cor das pétalas (só na flor-lilas); 0 = a da foto */ petala?: V3 };
/** Todas as mudas de uma espécie num desenho só. */
export const plantar = async (g: THREE.Group, nome: string, mudas: Muda[], o: { miolo?: number; cor?: V3; base?: number; corte?: number; /** alonga a haste: a flor fica miúda no alto */ haste?: number } = {}) => {
  const f = await paradaDe(nome), mat = new THREE.MeshBasicMaterial({ map: f.foto, vertexColors: true, alphaTest: o.corte ?? 0.4, side: THREE.DoubleSide, fog: false }), geo = pintada(f.geo, o.miolo ?? 0, o.base), m = new THREE.InstancedMesh(geo, mat, mudas.length), M = new THREE.Matrix4(), e = new THREE.Vector3(), giro = new THREE.Quaternion(), cor = new THREE.Color(), [r, v, b] = o.cor ?? [1, 1, 1];
  if (o.haste) { const P = geo.getAttribute("position").clone(), a = 0.5, H = a * o.haste + 1 - a; for (let k = 0; k < P.count; k++) { const y = P.getY(k); P.setXYZ(k, P.getX(k) / H, (y < a ? y * o.haste : a * o.haste + y - a) / H, P.getZ(k) / H); } geo.setAttribute("position", P); }
  mudas.forEach((d, k) => { m.setMatrixAt(k, M.compose(new THREE.Vector3(...d.p), giro.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, d.giro ?? 0), e.set(d.h * (d.larg ?? 1), d.h, d.h * (d.larg ?? 1)))); const t = d.tom ?? 1; m.setColorAt(k, cor.setRGB(r * t, v * t, b * t)); });
  // o verde é sempre de folha: o que puxa para o turquesa volta para a família do musgo e do bordo; pétala e flor branca não mudam
  const VERDE = "#include <map_fragment>\n{ vec3 c = diffuseColor.rgb; float q = smoothstep(0.8, 0.6, c.r / max(c.g, 1e-3)) * step(c.b, c.g); vec3 f = vec3(max(c.r, c.g * 0.47), c.g * 0.86, min(c.b, c.g * 0.27)); c = mix(c, f, q); c += vec3(0.032, 0.05, 0.012) * (1.0 - smoothstep(0.0, 0.16, c.g)) * step(c.b, c.g); diffuseColor.rgb = c; }"; // a folha deixa passar luz: nunca fica preta
  const brisa = (s: { uniforms: Record<string, unknown>; vertexShader: string }) => { s.uniforms.vento = VENTO; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float vento;").replace("#include <begin_vertex>", "#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ vec3 o = instanceMatrix[3].xyz; float q = position.y * position.y * 0.035; transformed.x += q * sin(vento * 1.25 + o.x * 1.7 + o.z); transformed.z += q * sin(vento * 0.95 + o.z * 1.9 + position.x * 2.0); }\n#endif"); };
  mat.onBeforeCompile = (s) => { brisa(s); s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", VERDE); }; mat.customProgramCacheKey = () => "verdeDeFolha2";
  if (mudas.some((d) => d.petala)) { const a = new Float32Array(mudas.length * 3); mudas.forEach((d, k) => a.set(d.petala ?? [0, 0, 0], k * 3)); m.geometry.setAttribute("petala", new THREE.InstancedBufferAttribute(a, 3));
    mat.onBeforeCompile = (s) => { brisa(s); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 petala; varying vec3 vPetala;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPetala = petala;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vPetala;").replace("#include <map_fragment>", VERDE + "\nfloat roxo = smoothstep(0.03, 0.12, diffuseColor.b - diffuseColor.g) * step(0.01, vPetala.x + vPetala.y); diffuseColor.rgb = mix(diffuseColor.rgb, vPetala * (0.1 + 0.8 * max(diffuseColor.r, diffuseColor.b)), roxo);"); }; mat.customProgramCacheKey = () => "petala2"; }
  m.name = `mudas-${nome}`; m.raycast = () => {}; m.computeBoundingSphere(); g.add(m); return m;
};

/** Como cada espécie nasce: altura (m), triângulos, luz, quanto entra na terra e quantos pés por touceira. */
export const ESPECIES = {
  "bananeira": { h: 2.1, tri: 900, base: 0.62, fundo: 0.04, cor: [0.85, 0.86, 0.8] }, "costela": { h: 0.95, tri: 845, base: 0.66, fundo: 0.03 }, "samambaia-larga": { h: 0.42, tri: 700, base: 1.05, fundo: 0.1, cor: [1.25, 1.35, 1] },
  "capim-alto": { h: 0.62, tri: 88, base: 0.62, fundo: 0.05, pes: 3, raio: 0.22, cor: [0.8, 0.8, 0.42] }, "folhagem-clara": { h: 0.36, tri: 500, base: 0.55, fundo: 0.05, cor: [0.36, 0.44, 0.36] }, "folhagem-azul": { h: 0.36, tri: 379, base: 0.6, fundo: 0.08, cor: [0.85, 1, 0.8] }, "palmeirinha": { h: 0.85, tri: 500, base: 0.62, fundo: 0.04 },
  "flor-lilas": { h: 0.46, tri: 359, base: 0.6, fundo: 0.03, pes: 8, raio: 0.32, haste: 4 }, "lavanda": { h: 0.55, tri: 16, base: 0.95, fundo: 0.06, pes: 4, raio: 0.22, cor: [1.1, 1.05, 1.1] }, "roseira-rosa": { h: 0.66, tri: 380, base: 0.62, fundo: 0.05, cor: [1.05, 1.05, 0.95] },
} satisfies Record<string, { h: number; tri: number; base: number; fundo: number; pes?: number; raio?: number; haste?: number; cor?: number[] }>;
export type Especie = keyof typeof ESPECIES;
export const PETALAS = { branca: [0.95, 0.93, 0.88], rosa: [0.95, 0.2, 0.36], amarela: [1, 0.62, 0.05], coral: [1, 0.2, 0.1], lilas: [0, 0, 0], vinho: [0.6, 0.08, 0.16] } satisfies Record<string, V3>;
export type Pe = { e: Especie; p: V3; t?: number; cores?: (keyof typeof PETALAS)[] };
/** Planta uma lista de touceiras. chao: a altura da terra em cada ponto (null = fora do canteiro). */
export function plantarPes(g: THREE.Group, pes: Pe[], ac: () => number, chao: (x: number, z: number, y: number) => number | null = (_x, _z, y) => y) {
  const por = new Map<Especie, Muda[]>();
  for (const { e, p: [x, y, z], t = 1, cores } of pes) { const c = ESPECIES[e] as { h: number; fundo: number; pes?: number; raio?: number }, n = c.pes ?? 1, l = por.get(e) ?? []; por.set(e, l);
    for (let k = 0; k < n; k++) { const a = k * 2.4 + ac() * 0.8, r = n > 1 ? (c.raio ?? 0) * t * Math.sqrt((k + 0.3) / n) : 0, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, Y = chao(X, Z, y); if (Y === null) continue; const h = c.h * t * (0.78 + 0.4 * ac()); l.push({ p: [X, Y - c.fundo * h, Z], h, giro: ac() * 6.28, tom: 0.88 + ac() * 0.22, petala: cores ? PETALAS[cores[Math.floor(ac() * cores.length)]] : undefined }); } }
  g.userData.mudas = [...por].reduce((s, [e, l]) => s + l.length * ESPECIES[e].tri, 0);
  return Promise.all([...por].filter(([, l]) => l.length).map(([e, l]) => plantar(g, e, l, { base: ESPECIES[e].base, cor: (ESPECIES[e] as { cor?: V3 }).cor, haste: (ESPECIES[e] as { haste?: number }).haste }))).catch(() => []); // sem a foto da planta, o jardim fica com as de sempre
}
/** O que nasce em volta do tronco da árvore do Constitucional, no canteiro de pedra: x, z a partir do tronco. */
export const EM_VOLTA_DO_TRONCO: [Especie, number, number, number, Pe["cores"]?][] = [
  ["flor-lilas", -0.5, 0.5, 0.75, ["branca", "lilas"]], ["flor-lilas", 0.5, -0.5, 0.75, ["branca", "lilas"]], ["flor-lilas", 0.3, 0.6, 0.65, ["rosa", "branca"]], ["flor-lilas", -0.3, -0.6, 0.65, ["rosa", "branca"]], ["flor-lilas", -0.6, 0.15, 0.6, ["amarela"]], ["flor-lilas", 0.62, -0.15, 0.6, ["amarela"]],
  ["folhagem-clara", 0.55, 0.45, 0.7], ["folhagem-clara", -0.55, -0.45, 0.7], ["folhagem-azul", -0.3, 0.3, 0.6], ["folhagem-azul", 0.3, -0.3, 0.6], ["lavanda", 0, 0.62, 0.7], ["lavanda", 0, -0.62, 0.7], ["capim-alto", 0.64, 0.12, 0.5], ["capim-alto", -0.64, -0.12, 0.5],
];

/** ROCHAS ESCANEADAS (Poly Haven, enviadas pelo usuário, scripts/rocha.py): c, l = comprimento e largura para 1 de altura. */
export const ROCHAS = { "rocha-parda": { c: 1.83, l: 1.27, tri: 2600, luz: 1.55 }, "rocha-longa": { c: 2.29, l: 1.21, tri: 1498, luz: 1.9 }, "rocha-baixa": { c: 2.87, l: 1.4, tri: 2400, luz: 1.55 }, "rocha-grande": { c: 2.08, l: 1.64, tri: 2600, luz: 1.55 }, "rocha-media": { c: 2.52, l: 1.39, tri: 1800, luz: 1.1 }, "rocha-alta": { c: 1.86, l: 1.03, tri: 1998, luz: 1.55 }, "rocha-chata": { c: 4.7, l: 2.3, tri: 900, luz: 2 }, "rocha-lisa": { c: 2.14, l: 1.29, tri: 900, luz: 1.05 }, "rocha-malhada": { c: 2.2, l: 1.44, tri: 1500, luz: 1.35 }, "rocha-rosada": { c: 2.76, l: 1.62, tri: 1500, luz: 1.35 }, "seixo-a": { c: 2, l: 1.5, tri: 140, luz: 1.15 }, "seixo-b": { c: 1.9, l: 1, tri: 160, luz: 1.15 }, "seixo-c": { c: 1.67, l: 1.67, tri: 140, luz: 1.15 }, "seixo-d": { c: 2.75, l: 2, tri: 140, luz: 1.15 }, "seixo-e": { c: 1.38, l: 1.38, tri: 160, luz: 1.15 }, "rocha-miuda-a": { c: 1.55, l: 1.49, tri: 700, luz: 1.3 }, "rocha-miuda-d": { c: 1.7, l: 1.33, tri: 700, luz: 1.3 } };
export type Rocha = { e: keyof typeof ROCHAS; p: V3; /** metade da largura (x), altura e metade da fundura (z) */ m: V3; giro: number; /** 0 a 1: quanto musgo em cima */ verde: number; tom: number };
/** A pedra entra inteira, nas proporções dela (no máximo um tico mais larga ou mais baixa: nada estica), com o pé enterrado e o musgo só na parte de cima. */
export const plantarRochas = (g: THREE.Object3D, lista: Rocha[], musgo: THREE.Texture | null) => Promise.all((Object.keys(ROCHAS) as Rocha["e"][]).map(async (e) => {
  const l = lista.filter((r) => r.e === e); if (!l.length) return; const f = await paradaDe(e), R = ROCHAS[e], geo = f.geo.clone(), mat = new THREE.MeshBasicMaterial({ map: f.foto, fog: false }), m = new THREE.InstancedMesh(geo, mat, l.length), M = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Quaternion(), cor = new THREE.Color();
  l.forEach((r, k) => { const a = (2 * r.m[0]) / R.c, b = (2 * r.m[2]) / R.l, h = 1.35 * r.m[1], u = Math.cbrt(a * b * h), t = (x: number) => Math.min(u * 1.16, Math.max(u * 0.86, x)); m.setMatrixAt(k, M.compose(new THREE.Vector3(r.p[0], r.p[1] - 0.27 * t(h), r.p[2]), q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, r.giro), v.set(t(a), t(h), t(b)))); m.setColorAt(k, cor.setRGB(R.luz * r.tom, R.luz * r.tom, r.verde)); }); // o azul da cor leva o musgo
  mat.onBeforeCompile = (s) => { s.uniforms.musgo = { value: musgo }; s.uniforms.sol = { value: SOL };
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform vec3 sol; varying vec4 vLado; varying vec3 vOnde;").replace("#include <begin_vertex>", "#include <begin_vertex>\n{ vec3 n = normalize(mat3(instanceMatrix) * normal); vOnde = (instanceMatrix * vec4(position, 1.0)).xyz; vLado = vec4(n, (0.5 + 0.62 * max(dot(n, sol), 0.0) + 0.14 * n.y) * (0.5 + 0.5 * smoothstep(0.2, 0.6, position.y))); }");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform sampler2D musgo; varying vec4 vLado; varying vec3 vOnde;").replace("#include <color_fragment>", `{ vec3 c = diffuseColor.rgb, v = texture2D(musgo, vOnde.xz * 1.7).rgb; float g = dot(c, vec3(0.333)), n = 0.5 * sin(vOnde.x * 5.3 + 1.7 * sin(vOnde.z * 4.1)) + 0.35 * sin(vOnde.z * 9.7 + vOnde.x * 3.0), onde = smoothstep(0.5, 0.86, vLado.y * 0.9 + 0.2 * n + (0.11 - g) * 1.6 + (vColor.b - 0.45) * 0.9); // nas covas e nos lados de cima
      diffuseColor.rgb = mix(c * vColor.r * vec3(1.0, 0.97, 0.94), v * 1.05, onde * ${musgo ? "0.9" : "0.0"}) * vLado.w; }`); };
  mat.customProgramCacheKey = () => "rocha-escaneada"; m.name = `rochas-${e}`; m.raycast = () => {}; m.computeBoundingSphere(); g.add(m);
})).catch(() => []);
