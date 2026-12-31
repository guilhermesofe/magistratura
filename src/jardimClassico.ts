/** O JARDIM DOS BENS PÚBLICOS (Administrativo, Sala 5): jardim clássico visto pelas janelas. Terraço, leões, canteiros de buxo com lavanda e rosas,
 *  fonte de três taças no meio, ciprestes, a estátua no nicho de sebe e as árvores do fundo. Tudo dos modelos do usuário (créditos em docs/creditos-modelos.md). */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { plantar, plantarPes, SOL, type Pe, sorteio, type Muda } from "./mudas";
import { porUrna } from "./bichos";
import { PEDRA, ROSAS } from "./habitantes";
import { materiaisDaAgua, montarAgua } from "./agua";
type V3 = [number, number, number];
/** Manchas largas de verde mais claro ou mais seco (-1 a 1): nenhuma sebe tem um tom só. */
const manchaVerde = (x: number, z: number) => 0.55 * Math.sin(x * 0.73 + z * 0.41) + 0.45 * Math.sin(z * 1.17 - x * 0.9 + 2);
/** SOMBRAS DO JARDIM: uma pintura só, feita ao abrir (nada é calculado por quadro). O sol vem do fundo, à esquerda, como nas manchas do piso da sala: a sombra cai para a casa.
 *  Vermelho: coisas baixas (só escurecem o chão). Verde: coisas altas (escurecem também canteiro e sebe). */
const CAI = { x: -0.5, z: -0.62 };
class Sombras {
  private cv = document.createElement("canvas"); private c: CanvasRenderingContext2D; private E = 48;
  constructor(private x0: number, private z0: number, private W: number, private D: number) { this.cv.width = Math.round(W * this.E); this.cv.height = Math.round(D * this.E); this.c = this.cv.getContext("2d")!; this.c.fillStyle = "#000"; this.c.fillRect(0, 0, this.cv.width, this.cv.height); this.c.globalCompositeOperation = "lighten"; }
  /** Arrasta a planta baixa (elipse ou retângulo) ao longo da sombra, de y0 a y1; raio(t) afina a peça para cima. */
  peca(x: number, z: number, a: number, b: number, y0: number, y1: number, o: { reta?: boolean; alta?: boolean; raio?: (t: number) => number; macia?: number; forca?: number } = {}) {
    const { c, E } = this, n = Math.max(1, Math.ceil(((y1 - y0) * 0.8 * E) / 5)), v = Math.round(255 * (o.forca ?? 1)); c.filter = `blur(${((o.macia ?? 0.025) * E).toFixed(1)}px)`; c.fillStyle = o.alta ? `rgb(0,${v},0)` : `rgb(${v},0,0)`; c.beginPath();
    for (let k = 0; k <= n; k++) { const t = k / n, y = y0 + (y1 - y0) * t, r = o.raio?.(t) ?? 1, X = (x + CAI.x * y - this.x0) * E, Z = (z + CAI.z * y - this.z0) * E, A = Math.max(0.5, a * r * E), B = Math.max(0.5, b * r * E); if (o.reta) c.rect(X - A, Z - B, 2 * A, 2 * B); else { c.moveTo(X + A, Z); c.ellipse(X, Z, A, B, 0, 0, 7); } } c.fill(); }
  textura() { const t = new THREE.CanvasTexture(this.cv); t.flipY = false; t.anisotropy = 4; return t; }
  /** A sombra das peças altas também passa por cima da terra e das sebes. */
  sobre(t: THREE.Texture) { return (m: THREE.MeshBasicMaterial) => { m.onBeforeCompile = (s) => { s.uniforms.sombraDoJardim = { value: t }; s.uniforms.ondeSombra = { value: new THREE.Vector4(this.x0, this.z0, this.W, this.D) }; s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vJardim;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvJardim = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vJardim; uniform sampler2D sombraDoJardim; uniform vec4 ondeSombra;").replace("#include <map_fragment>", `#include <map_fragment>\n{ vec2 q = (vJardim.xz - ondeSombra.xy) / ondeSombra.zw; if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) diffuseColor.rgb *= 1.0 - 0.42 * texture2D(sombraDoJardim, q).g * step(vJardim.y, 2.4); }`); }; m.customProgramCacheKey = () => "sombraDoJardim"; return m; }; }
  chao(g: THREE.Group, y: number, t: THREE.Texture) { const geo = new THREE.PlaneGeometry(this.W, this.D).rotateX(-Math.PI / 2), uv = geo.getAttribute("uv"); for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - uv.getY(k)); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); m.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <map_fragment>", "vec4 so = texture2D(map, vMapUv); diffuseColor = vec4(0.016, 0.02, 0.028, 0.48 * max(so.r, so.g));"); }; m.material.customProgramCacheKey = () => "sombraNoChao"; m.position.set(this.x0 + this.W / 2, y, this.z0 + this.D / 2); m.renderOrder = 1; m.raycast = () => {}; m.name = "sombras"; g.add(m); }
}
/** Banco de pedra: tampo com a beira arredondada sobre dois pés, encostado na balaustrada. */
/** O banco de ferro e madeira do usuário (31/12: "coloque o que mais combina"), com o sol pintado como no resto do jardim; um arquivo só para os três. */
async function bancos(g: THREE.Group, lugares: V3[]) {
  const m = (await new GLTFLoader().loadAsync("/galerias/salas/bancos/ferro.glb")).scene;
  m.traverse((o) => { const q = o as THREE.Mesh; o.raycast = () => {}; if (!q.isMesh) return; const v = q.material as THREE.MeshStandardMaterial, n = q.geometry.getAttribute("normal"), c = new Float32Array(n.count * 3), d = new THREE.Vector3();
    for (let k = 0; k < n.count; k++) { d.fromBufferAttribute(n, k).applyAxisAngle(THREE.Object3D.DEFAULT_UP, -Math.PI / 2); const l = 0.85 + 0.75 * Math.max(0, d.dot(SOL)) + 0.1 * d.y; c.set([l, l * 0.97, l * 0.9], k * 3); }
    q.geometry.setAttribute("color", new THREE.BufferAttribute(c, 3)); q.material = new THREE.MeshBasicMaterial({ map: v.map, color: v.map ? 0xffffff : v.color, vertexColors: true, side: THREE.DoubleSide, fog: false }); });
  for (const p of lugares) { const b = m.clone(); b.position.set(...p); b.rotation.y = -Math.PI / 2; /* encosto na balaustrada, assento para a casa (usuário, 31/12: "está virado para o outro lado") */ g.add(b); }
}
/** BUXO podado: três cascas de folha miúda, uma por cima da outra (a de dentro fechada e escura), com a superfície levemente irregular e raminhos soltos. */
class Buxo {
  /** Uma moita baixa de forração, irregular, para a terra não aparecer. */
  tufo(x: number, z: number, y: number, r: number) { this.bola(x, z, y - 0.1, r, 0.62); }
  fora = { p: [] as number[], u: [] as number[], c: [] as number[] }; dentro = { p: [] as number[], u: [] as number[], c: [] as number[] };
  constructor(private ac: () => number) {}
  private ondula(p: THREE.Vector3) { return 0.5 * Math.sin(p.x * 5.1 + p.z * 3.7 + p.y * 2.3) + 0.3 * Math.sin(p.x * 9.7 - p.z * 11.3 + p.y * 8.1) + 0.2 * Math.sin(p.z * 17.9 + p.y * 15.1 + p.x * 4); }
  /** Uma face em grade: ponto(i, j) de 0 a 1 dá o lugar e a normal. */
  luz = 1;
  private face(nu: number, nv: number, ponto: (i: number, j: number) => [THREE.Vector3, THREE.Vector3], lu: number, lv: number, pe: number, topo: number, folha = 1.5) {
    for (const [casca, sai, escuro] of [[0, -0.045, 0.42], [1, 0, 0.8], [2, 0.04, 1.06]] as const) { const a = casca ? this.fora : this.dentro, du = casca * 0.37 + this.ac(), dv = casca * 0.61;
      const V = (i: number, j: number) => { const [p, n] = ponto(i / nu, j / nv), q = p.clone().addScaledVector(n, sai + 0.035 * this.ondula(p)), alto = Math.min(1, Math.max(0, (p.y - pe) / Math.max(0.3, topo - pe))), l = this.luz * escuro * (0.56 + 0.52 * Math.max(0, n.dot(SOL)) + 0.12 * n.y) * (0.6 + 0.4 * Math.sqrt(alto)) * (1 + 0.09 * this.ondula(p.clone().multiplyScalar(0.31))); return { q, u: du + ((i / nu) * lu) / folha, v: dv + ((j / nv) * lv) / folha, l }; };
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const A = V(i, j), B = V(i + 1, j), C = V(i + 1, j + 1), D = V(i, j + 1); for (const e of [A, B, C, A, C, D]) { a.p.push(e.q.x, e.q.y, e.q.z); a.u.push(e.u, e.v); const m = manchaVerde(e.q.x, e.q.z); a.c.push(e.l * (1.62 + 0.42 * m), e.l * (1.04 + 0.1 * m), e.l * 1.22); } } }
    const n = Math.round(lu * lv * 26); for (let k = 0; k < n; k++) { const [p, nn] = ponto(this.ac(), this.ac()), t = 0.05 + 0.05 * this.ac(), u = new THREE.Vector3(this.ac() - 0.5, this.ac() - 0.5, this.ac() - 0.5).cross(nn).normalize(), w = nn.clone().multiplyScalar(0.8).addScaledVector(u.clone().cross(nn), this.ac() - 0.5).normalize(), c = p.clone().addScaledVector(nn, 0.045 + 0.035 * this.ondula(p)), us = this.ac(), vs = this.ac(), s = (2 * t) / folha, l = this.luz * (0.72 + 0.5 * Math.max(0, nn.dot(SOL))) * (0.75 + 0.35 * this.ac()), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => c.clone().addScaledVector(u, i * t).addScaledVector(w, j * t));
      for (const k2 of [0, 1, 2, 0, 2, 3]) { this.fora.p.push(...Q[k2].toArray()); this.fora.u.push(us + (k2 === 1 || k2 === 2 ? s : 0), vs + (k2 > 1 ? s : 0)); const m = manchaVerde(c.x, c.z); this.fora.c.push(l * (1.75 + 0.45 * m), l * (1.12 + 0.12 * m), l * 1.2); } }
  }
  /** Sebe reta: x0..x1, z0..z1, do chão y até h. passo: tamanho da grade. */
  sebe(x0: number, x1: number, z0: number, z1: number, y: number, h: number, passo = 0.3) {
    const W = x1 - x0, D = z1 - z0, k = (l: number) => Math.max(1, Math.round(l / passo)), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), f = h > 1 ? 1.6 : 0.85, V = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c), neg = (v: THREE.Vector3) => v.clone().negate();
    this.face(k(W), k(h), (i, j) => [V(x0 + i * W, y + j * h, z1), Z], W, h, y, y + h, f); this.face(k(W), k(h), (i, j) => [V(x1 - i * W, y + j * h, z0), neg(Z)], W, h, y, y + h, f);
    this.face(k(D), k(h), (i, j) => [V(x1, y + j * h, z1 - i * D), X], D, h, y, y + h, f); this.face(k(D), k(h), (i, j) => [V(x0, y + j * h, z0 + i * D), neg(X)], D, h, y, y + h, f);
    this.face(k(W), k(D), (i, j) => [V(x0 + i * W, y + h, z1 - j * D), Y], W, D, y, y + h - 0.01, f);
  }
  /** Bola (ou cone, com alto > 1) de buxo. y: o chão. */
  bola(x: number, z: number, y: number, r: number, alto = 1) { const n = Math.min(26, Math.max(8, Math.round(r * 22))); this.face(n, Math.round(n * 0.6), (i, j) => { const a = -i * Math.PI * 2, t = Math.PI * (0.86 - 0.86 * j), s = Math.sin(t), v = new THREE.Vector3(Math.cos(a) * s, Math.cos(t), Math.sin(a) * s); return [new THREE.Vector3(x + v.x * r, y + (v.y + 0.86) * r * alto, z + v.z * r), v]; }, Math.PI * 2 * r, Math.PI * r, y, y + 1.6 * r * alto, r > 1 ? 1.6 : 0.85); }
  montar(g: THREE.Group, folha: THREE.Texture, sombreia: (m: THREE.MeshBasicMaterial) => THREE.MeshBasicMaterial) { for (const [b, corte] of [[this.dentro, 0], [this.fora, 0.45]] as const) { const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(b.u, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3));
    const m = new THREE.Mesh(geo, sombreia(new THREE.MeshBasicMaterial({ map: folha, vertexColors: true, alphaTest: corte, alphaToCoverage: corte > 0, side: corte ? THREE.DoubleSide : THREE.FrontSide, fog: false }))); m.raycast = () => {}; g.add(m); } }
}
/** O meio do jardim: no centro de uma janela (vãos de 2,8 m), não atrás de uma pilastra. */
export const eixoDoJardim = (C: number) => -(Math.floor(C / 5.6) + 0.5) * 2.8;
/** Do meio da saída do terraço até o primeiro pilar da balaustrada: cabem a passagem e o leão. */
export const SAIDA_DO_TERRACO = 2.5;
/** Quantos panos de 3,08 m (um pilar a cada um) a balaustrada tem do lado do fundo. `fim`: o d da sebe que fecha o jardim; antes dela fica a passagem. */
export const panosDoFundo = (fim: number) => Math.ceil((-(fim + 5) - SAIDA_DO_TERRACO) / 3.08);
/** Bancos de pedra: distância do meio do jardim (d) e da parede (u). */
export const BANCOS_DO_JARDIM = { u: 3.58, d: [-7.3, 4.75, 8.4] };
/** Por onde se anda no jardim. u: da parede para fora; d: do meio do jardim; fim: o d da sebe que fecha o fundo; lado: o d da sebe do lado. */
export function livreNoJardim(u: number, d: number, fim: number, lado: number, g = 0.3): boolean {
  if (u < 0.1 + g || u > 18.45 - g || d > lado - g || d < fim + g) return false;
  const cx = (a: number, b: number, w: number, h: number) => Math.abs(u - a) < w + g && Math.abs(d - b) < h + g, bola = (a: number, b: number, r: number) => Math.hypot(u - a, d - b) < r + g;
  if (Math.abs(u - 4.2) < 0.2 + g && Math.abs(d) > SAIDA_DO_TERRACO - 0.2 - g && d > -(SAIDA_DO_TERRACO + 3.08 * panosDoFundo(fim) + 0.2 + g)) return false; // balaustrada
  if (u < 0.5 + g && Math.abs((((d % 2.8) + 2.8) % 2.8) - 1.4) < 0.27 + g) return false; // floreiras ao pé das pilastras
  if ([-2, 2].some((s) => cx(4.3, s, 0.77, 0.33)) || bola(10.6, 0, 1.55) || [3.4, -3.4, -9.9].some((s) => bola(10.6, s, 0.32))) return false; // leões, fonte, urnas
  if (BANCOS_DO_JARDIM.d.some((s) => cx(BANCOS_DO_JARDIM.u, s, 0.39, 0.9)) || [5.2, 9.4, -6.4, -10.4, 3.1, -3.1].some((s) => bola(3.55, -s, 0.28))) return false;
  for (const a of [5.4, 12.2]) for (const [d0, d1] of [[1.9, 9.3], [-9.3, -1.9], [-17.7, -10.3]]) if (cx(a + 1.85, (d0 + d1) / 2, 1.85, (d1 - d0) / 2)) return false; // canteiros
  if (u > 16.3 - g && Math.abs(d) > 1.8 - g) return false; // a faixa plantada do fundo
  return !(u > 4.7 && d > lado - 2.1 - g); // ciprestes e flores ao pé da sebe do lado
}
/** Onde os bichos pousam e voam no jardim (a galeria lê). */
export const POUSOS_DO_JARDIM: { p: V3; t: "chao" | "alto" | "flor" | "agua" }[] = [];
/** x0: a face de fora da parede das janelas; o jardim vai para +x. */
export async function jardimClassico(g: THREE.Group, x0: number, C: number, pedra: THREE.Material) {
  const Y = -0.05, zc = eixoDoJardim(C), ac = sorteio(77), X = (u: number) => x0 + u, J = new Buxo(sorteio(5)), zf = -C - 13;
  // gramado: verde em faixas de corte, com manchas; e o caminho de saibro com o largo da fonte
  { const t = await new THREE.TextureLoader().loadAsync("/galerias/salas/nogueira/relva.webp"); /* a grama 3D do usuário fotografada de cima (scripts/hera-densa.py) */ t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(66, 74, 66, 74), new THREE.MeshBasicMaterial({ map: t, vertexColors: true, fog: false })), P = m.geometry.getAttribute("position"), cor = new Float32Array(P.count * 3), uv = m.geometry.getAttribute("uv");
    for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), l = (0.98 + 0.07 * Math.sign(Math.sin(y * 1.9)) + 0.07 * Math.sin(x * 0.7 + y * 0.4) + 0.05 * Math.sin(x * 1.9 - y * 1.3)) * (x > -14 ? 0.82 : 1); const m = manchaVerde(x * 0.8, y * 0.8); cor.set([l * (1.08 + 0.14 * m), l * (1 + 0.03 * m), l * 0.88], k * 3); uv.setXY(k, x / 0.8, y / 0.8); } m.geometry.setAttribute("color", new THREE.BufferAttribute(cor, 3)); m.rotation.x = -Math.PI / 2; m.position.set(X(4.3 + 33), Y, zc - 6); m.raycast = () => {}; g.add(m); }
  const ts = await new THREE.TextureLoader().loadAsync("/galerias/salas/nogueira/pedrisco.webp"); // scripts/jardim-fotos.py
  ts.colorSpace = THREE.SRGBColorSpace; ts.wrapS = ts.wrapT = THREE.RepeatWrapping; ts.anisotropy = 8; const pedrisco = new THREE.MeshBasicMaterial({ map: ts, color: 0xf4eee2, fog: false });
  const fu = 10.6, saibro = (geo: THREE.BufferGeometry, x: number, y: number, z: number) => { const P = geo.getAttribute("position"), uv = geo.getAttribute("uv"); for (let k = 0; k < P.count; k++) uv.setXY(k, (P.getX(k) + x) / 0.62, (P.getY(k) - z) / 0.62); const m = new THREE.Mesh(geo, pedrisco); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.raycast = () => {}; g.add(m); };
  saibro(new THREE.PlaneGeometry(15.4, 2.5), X(4.3 + 7.7), Y + 0.008, zc); saibro(new THREE.CircleGeometry(3.1, 48), X(fu), Y + 0.012, zc); saibro(new THREE.PlaneGeometry(1.7, 34), X(fu), Y + 0.006, zc - 6);
  let sobre: (m: THREE.MeshBasicMaterial) => THREE.MeshBasicMaterial, terra: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial> | undefined;
  const S = new Sombras(X(-0.3), zc - 21, 21, 33), sombra = (x: number, z: number, a: number, b: number, h: number, o?: Parameters<Sombras["peca"]>[6]) => S.peca(x, z, a, b, 0, h, o);
  // sebes: a alta esconde a sala de trás; a do fundo abre o nicho da estátua
  J.luz = 1.55; J.sebe(X(0.15), X(30), -0.95, -0.2, Y, 6.4, 0.8); J.luz = 1; /* de costas para o sol: clareia, para a folha aparecer */ const fundo = 18.6; for (const [a, b] of [[zf, zc - 2.1], [zc + 2.1, -0.9]]) J.sebe(X(fundo), X(fundo + 1.2), a, b, Y, 2.5, 0.5); J.sebe(X(fundo + 2), X(fundo + 3), zc - 2.6, zc + 2.6, Y, 3.6, 0.5); for (const s of [-1, 1]) { J.sebe(X(fundo + 1), X(fundo + 2.2), zc + s * 2.45 - 0.35, zc + s * 2.45 + 0.35, Y, 3.1, 0.4); J.bola(X(fundo + 0.6), zc + s * 2.65, Y + 2.45, 0.5); }
  // quatro canteiros de buxo em volta da fonte, com lavanda na beira, rosas no meio e bolas nos cantos
  const lavPerto: Muda[] = [], rosPerto: Muda[] = [], lav: Muda[] = [], ros: Muda[] = [], rosa: Muda[] = [], urnas: Muda[] = [];
  for (const u0 of [5.4, 12.2]) for (const s of [-1, 1]) for (const n of [0, 1]) { if (n && s > 0) continue; // para o lado da sala de trás, só um
      const a = u0, b = u0 + 3.7, d0 = 1.9 + n * 8.4, d1 = d0 + 7.4, zA = s > 0 ? zc + d0 : zc - d1, zB = s > 0 ? zc + d1 : zc - d0, h = 0.46, e = 0.38;
      J.sebe(X(a), X(b), zA, zA + e, Y, h); J.sebe(X(a), X(b), zB - e, zB, Y, h); J.sebe(X(a), X(a + e), zA + e, zB - e, Y, h); J.sebe(X(b - e), X(b), zA + e, zB - e, Y, h); sombra(X((a + b) / 2), (zA + zB) / 2, (b - a) / 2 + 0.04, (zB - zA) / 2 + 0.04, h, { reta: true });
      for (const [x, z] of [[a + 0.2, zA + 0.2], [b - 0.2, zA + 0.2], [a + 0.2, zB - 0.2], [b - 0.2, zB - 0.2]]) { J.bola(X(x), z, Y + 0.32, 0.36); sombra(X(x), z, 0.36, 0.36, 0.85); }
      const m = (zA + zB) / 2, cu = (a + b) / 2; J.bola(X(cu), m, Y, 0.52, 1.75); sombra(X(cu), m, 0.5, 0.5, 1.6, { alta: true, raio: (t) => 1 - 0.6 * t }); // cone no meio
      for (let z = zA + 0.75; z < zB - 0.7; z += 0.52) for (const x of [a + 1.1, a + 1.62, b - 1.62, b - 1.1]) { const zz = z + (ac() - 0.5) * 0.22, xx = x + (ac() - 0.5) * 0.2; if (Math.hypot(xx - cu, zz - m) > 0.7) J.tufo(X(xx), zz, Y, 0.24 + ac() * 0.11); } // forração: a terra quase não aparece
      if (u0 < 6) for (let z = zA + 0.62; z < zB - 0.55; z += 0.36) for (const x of [a + 0.7, b - 0.7]) lavPerto.push({ p: [X(x) + (ac() - 0.5) * 0.14, Y, z + (ac() - 0.5) * 0.1], h: 0.6 + ac() * 0.14, giro: ac() * 6, tom: 0.92 + ac() * 0.2 }); // perto do terraço, as plantas inteiras; ao longe, as leves
      else for (let z = zA + 0.65; z < zB - 0.6; z += 0.21) for (const x of [a + 0.6, a + 0.8, b - 0.8, b - 0.6]) lav.push({ p: [X(x) + (ac() - 0.5) * 0.12, Y - 0.05, z + (ac() - 0.5) * 0.1], h: 0.62 + ac() * 0.16, giro: ac() * 6, tom: 0.92 + ac() * 0.2, larg: 0.85 });
      for (const q of [-1, 1]) for (const [k, w] of [[1.3, -0.3], [2.45, 0.3]]) (u0 < 6 ? rosPerto : ros).push({ p: [X(cu + w) + (ac() - 0.5) * 0.2, Y, m + q * k], h: 0.95 + ac() * 0.25, giro: ac() * 6, tom: 0.95 + ac() * 0.15, larg: 1.05 }); }
  // a terra úmida com casca dos canteiros (a mesma do Civil) e a faixa plantada ao pé da sebe do fundo
  { const t = await new THREE.TextureLoader().loadAsync("/galerias/salas/civil/terra.jpg"); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; const p: number[] = [], u: number[] = [], c: number[] = [];
    const cama = (a: number, b: number, z0: number, z1: number) => { const nx = 6, nz = Math.max(4, Math.round((z1 - z0) / 0.6)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (const [di, dj] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const x = X(a + ((b - a) * (i + di)) / nx), z = z0 + ((z1 - z0) * (j + dj)) / nz, beira = (i + di) % nx === 0 || (j + dj) % nz === 0, l = beira ? 0.5 : 1.0 + 0.2 * Math.sin(x * 3.1 + z * 2.3); p.push(x, Y + (beira ? 0.02 : 0.07 + 0.03 * Math.sin(x * 2.7 - z * 1.9)), z); u.push(x * 0.62, z * 0.62); c.push(l, l * 0.92, l * 0.84); } };
    for (const u0 of [5.4, 12.2]) for (const [z0, z1] of [[zc + 1.9, zc + 9.3], [zc - 9.3, zc - 1.9], [zc - 17.7, zc - 10.3]]) cama(u0 + 0.36, u0 + 3.34, z0 + 0.36, z1 - 0.36);
    for (const [z0, z1] of [[zc + 1.9, zc + 9.5], [zc - 20, zc - 1.9]]) cama(16.35, 18.62, z0, z1);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); geo.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, vertexColors: true, side: THREE.DoubleSide, fog: false })); terra = m; m.name = "terra"; m.raycast = () => {}; g.add(m); }
  // flores do campo e folhagens: cada canteiro com as suas cores, e uma faixa colorida ao pé da sebe do fundo
  const flores: Pe[] = [], CORES: NonNullable<Pe["cores"]>[] = [["branca", "rosa"], ["amarela", "branca"], ["coral", "amarela"], ["lilas", "branca"]]; let canteiro = 0;
  for (const u0 of [5.4, 12.2]) for (const m of [zc + 5.6, zc - 5.6, zc - 14]) { const cores = CORES[canteiro++ % 4]; for (const s of [-1, 1]) flores.push({ e: "flor-lilas", p: [X(u0 + 1.85 + s * 0.62), Y, m + s * 0.45], t: 1.5, cores }, { e: "flor-lilas", p: [X(u0 + 1.85 - s * 0.62), Y, m + s * 0.45], t: 1.45, cores }); }
  for (const [k, z] of [zc + 4.8, zc - 4.8, zc - 9.6].entries()) flores.push({ e: "flor-lilas", p: [X(16.9), Y, z], t: 1.6, cores: CORES[(k + 2) % 4] }, { e: "folhagem-azul", p: [X(17), Y, z + 1], t: 1.7 }, { e: "folhagem-clara", p: [X(17), Y, z - 1], t: 1.7 });
  for (let z = zc + 8.6; z > zc - 19; z -= 0.85) if (Math.abs(z - zc) > 2.1) flores.push({ e: (["capim-alto", "samambaia-larga", "folhagem-azul", "capim-alto", "lavanda"] as const)[Math.floor(ac() * 5)], p: [X(16.62 + ac() * 0.3), Y + 0.04, z + ac() * 0.3], t: 1.15 + ac() * 0.4 });
  for (const z of [zc + 7.2, zc + 2.4, zc - 2.4, zc - 7.2, zc - 12]) rosa.push({ p: [X(16.9), Y - 0.05, z + (ac() - 0.5) * 0.4], h: 0.95 + ac() * 0.2, giro: ac() * 6, larg: 0.95 });
  for (const s of [-1, 1]) for (const z of [zc + s * 3.4]) urnas.push({ p: [X(fu), Y, z], h: 1.55 }); urnas.push({ p: [X(fu), Y, zc - 9.9], h: 1.55 });
  for (const q of urnas) sombra(q.p[0], q.p[2], 0.34, 0.34, 1.75, { alta: true, raio: (t) => (t < 0.55 ? 0.75 : 1.15) });
  // ciprestes em fila, junto da sebe do fundo; carvalhos e cedros atrás dela
  const cip: Muda[] = []; for (const z of [zc + 9, zc + 6.1, zc + 3.3, zc - 3.3, zc - 6.1, zc - 9, zc - 12, zc - 15.4, zc - 19]) { cip.push({ p: [X(17.7), Y - 0.2, z], h: 6.4 + ac() * 1.1, giro: ac() * 6, larg: 0.92, tom: 0.92 + ac() * 0.16 }); sombra(X(17.7), z, 0.85, 0.85, 6.6, { alta: true, macia: 0.1, raio: (t) => 1 - 0.85 * t }); }
  for (const [u, z, h] of [[8.2, -2.15, 5.0], [11.2, -1.9, 6.2], [14.4, -2.1, 5.4]]) { cip.push({ p: [X(u), Y - 0.2, z], h, giro: ac() * 6, larg: 0.95, tom: 0.95 + ac() * 0.14 }); sombra(X(u), z, 0.75, 0.75, h, { alta: true, macia: 0.09, raio: (t) => 1 - 0.85 * t }); } // quebram o paredão da sebe do lado
  for (const [u, r] of [[5.2, 0.62], [6.4, 0.85], [9.7, 0.8], [12.8, 0.9], [16, 0.75]]) { J.bola(X(u), -1.45, Y - 0.1, r, 1.15); sombra(X(u), -1.45, r, r, r * 1.9); }
  for (const u of [5.8, 7.2, 9, 10.3, 12, 13.5, 15.2]) rosa.push({ p: [X(u), Y - 0.05, -2.25 + (ac() - 0.5) * 0.3], h: 0.8 + ac() * 0.35, giro: ac() * 6, larg: 1.1 });
  const carv: Muda[] = ([[26, zc + 5, 12.5], [31, zc - 5.5, 14.5], [25.5, zc - 15, 12], [33, zc - 21, 14], [35, zc + 13, 13], [9, zc - 34, 13], [18, zc - 36, 14]] as V3[]).map(([u, z, h]) => ({ p: [X(u), Y - 1.6, z] as V3, h, giro: ac() * 6, tom: 0.94 + ac() * 0.12 })), ced: Muda[] = ([[23.5, zc - 9.5, 9.5], [37, zc + 1.5, 13], [38, zc - 13, 14], [29, zc - 28, 12], [22.8, zc + 9.4, 8.6]] as V3[]).map(([u, z, h]) => ({ p: [X(u), Y - 1.3, z] as V3, h, giro: ac() * 6, tom: 0.92 + ac() * 0.14 }));
  // variedade no fundo: árvores de verão do pacote do usuário (scripts/arvores-pacote.py), entre os carvalhos e cedros
  const TOM: Record<string, V3> = { platano: [1.3, 1.25, 0.6], faia: [0.62, 0.8, 0.55], nogueira: [1.05, 1.2, 0.7], betula: [1.2, 1.35, 1.0], pinheiro: [0.5, 0.68, 0.62] };
  const variadas: Record<string, [number, number, number][]> = { platano: [[28, zc + 0.5, 14], [21, zc - 30, 13]], faia: [[23, zc - 3.5, 9.5], [30, zc + 9, 11.5]], nogueira: [[24, zc - 20, 9], [12, zc - 32, 10]], betula: [[23.5, zc + 4, 10], [27, zc - 11, 11.5], [5, zc - 33, 10.5]], pinheiro: [[25.5, zc - 6.5, 16], [27, zc + 7, 15], [24, zc - 25, 15]] };
  for (let z = -3; z > zf; z -= 3.1) J.bola(X(21.6 + ac() * 1.6 + (Math.abs(z - zc) < 4 ? 2.4 : 0)), z, Y - 0.6, 1.5 + ac() * 0.6, 1.25); // arbustos altos entre a sebe e as árvores: sem vão de céu embaixo
  // o fim do jardim: sebe fechando de ponta a ponta, com bolas, arbustos e copas atrás (sem corte seco nem céu debaixo da árvore)
  J.sebe(X(-0.2), X(fundo + 1.2), zf - 0.9, zf, Y, 2.5, 0.5); for (let u = 1.2; u < 19; u += 3.4) J.bola(X(u), zf - 0.45, Y + 2.4, 0.42); for (let u = 0.6; u < 24; u += 2.7) J.bola(X(u + ac()), zf - 3.2 - ac() * 1.5, Y - 0.6, 2.1 + ac() * 0.7, 1.25);
  J.sebe(X(44), X(45), zf - 16, 3, Y, 6, 2.4); J.sebe(X(20), X(45), zf - 9, zf - 8, Y, 5.5, 2);
  // terraço: leões guardando a saída da balaustrada e urnas de rosas
  const leao: Muda[] = [-1, 1].map((s) => ({ p: [X(4.3), Y + 0.5, zc + s * 2.0] as V3, h: 0.62, giro: -Math.PI / 2, tom: 0.95 })), rosas: Muda[] = [5.2, 9.4, -6.4, -10.4, 3.1, -3.1].map((d) => ({ p: [X(3.55), Y, zc - d] as V3, h: 1.02, giro: ac() * 6, tom: 1.05 }));
  for (const s of [-1, 1]) for (const [bx, by, bz, y0] of [[1.44, 0.34, 0.56, 0.1], [1.54, 0.11, 0.66, 0], [1.52, 0.07, 0.64, 0.43]]) /* corpo, soco e tampo com moldura */ { const b = new RoundedBoxGeometry(bx, by, bz, 2, by < 0.2 ? 0.022 : 0.006), P = b.getAttribute("position"), n = b.getAttribute("normal"), uv = b.getAttribute("uv"), c = new Float32Array(P.count * 3); for (let k = 0; k < P.count; k++) { const l = 0.85 + 0.75 * Math.max(0, n.getX(k) * SOL.x + n.getY(k) * SOL.y + n.getZ(k) * SOL.z); c.set([l, l * 0.97, l * 0.9], k * 3); uv.setXY(k, (Math.abs(n.getX(k)) > 0.5 ? P.getZ(k) : P.getX(k)) / 1.6, (Math.abs(n.getY(k)) > 0.5 ? P.getZ(k) : P.getY(k)) / 1.6); } b.setAttribute("color", new THREE.BufferAttribute(c, 3)); const m = new THREE.Mesh(b, pedra); m.position.set(X(4.3), Y + y0 + by / 2, zc + s * 2.0); g.add(m); if (y0) continue; sombra(X(4.3), zc + s * 2, 0.75, 0.31, 0.5, { reta: true }); sombra(X(4.3), zc + s * 2, 0.5, 0.2, 1.05); }
  for (const d of BANCOS_DO_JARDIM.d) sombra(X(BANCOS_DO_JARDIM.u), zc + d, 0.36, 0.86, 0.42, { reta: true }); // bancos encostados na balaustrada
  // a balaustrada (salasNogueira.ts): base, corrimão, pilaretes e balaústres, com a claridade passando entre eles
  for (const s of [1, -1]) for (let k = 0; k <= (s > 0 ? 33 : 11 * panosDoFundo(zf - zc)); k++) { const z = zc + s * (SAIDA_DO_TERRACO + k * 0.28), pilar = k % 11 === 0; S.peca(X(4.2), z, 0.16, 0.15, 0, 0.12, { reta: true }); S.peca(X(4.2), z, 0.16, 0.15, 0.78, 0.92, { reta: true }); if (pilar) S.peca(X(4.2), z, 0.18, 0.17, 0, 1.02, { reta: true }); else S.peca(X(4.2), z, 0.055, 0.055, 0.12, 0.8); }
  for (const q of rosas) sombra(q.p[0], q.p[2], 0.3, 0.3, 1.0, { raio: (t) => (t < 0.5 ? 0.7 : 1.15) });
  sombra(X(fu), zc, 1.5, 1.5, 0.4, { alta: true }); S.peca(X(fu), zc, 0.2, 0.2, 0.3, 2.6, { alta: true }); for (const [r, y] of [[0.78, 1.35], [0.5, 2.02], [0.33, 2.46]]) S.peca(X(fu), zc, r, r, y - 0.15, y, { alta: true }); S.peca(X(fundo + 0.6), zc, 0.75, 0.75, 0, 3, { alta: true, raio: (t) => 1 - 0.6 * t });
  // hera inteira, em 3D, saindo do pé e da face das sebes altas; e tufos de grama na beira do caminho
  const moitas: Muda[] = [], tufos: Muda[] = [], sh = sorteio(21);
  for (let u = 4.9; u < 18; u += 1.9) for (const [y, f] of [[0, 0.75]]) moitas.push({ p: [X(u + (sh() - 0.5) * 0.5 + (y ? 0.6 : 0)), Y + y - 0.12, -1.06 + (y ? 0.12 : -0.05)], h: f * (0.8 + 0.45 * sh()), giro: sh() * 6, tom: 0.85 + sh() * 0.3 });
  for (let u = 0.9; u < 4.2; u += 0.8) moitas.push({ p: [X(u), Y - 0.1, -1.02], h: 0.5 + 0.3 * sh(), giro: sh() * 6, tom: 0.9 + sh() * 0.2 });
  for (let u = 0.6; u < 18; u += 1.5) moitas.push({ p: [X(u + (sh() - 0.5) * 0.6), Y - 0.1, zf + 0.12], h: 0.55 + 0.4 * sh(), giro: sh() * 6, tom: 0.85 + sh() * 0.3 });
  for (const s of [-1, 1]) for (let u = 4.55; u < 18.5; u += 0.085) { if (Math.abs(u - fu) < 2.9) continue; const beira = sh() < 0.55; tufos.push({ p: [X(u), Y - 0.004, zc + s * (beira ? 1.27 + sh() * 0.05 : 1.34 + sh() * 0.5)], h: beira ? 0.09 + sh() * 0.06 : 0.07 + sh() * 0.05, giro: sh() * 6, larg: 1.5, tom: 0.85 + sh() * 0.35 }); }
  // flores do campo (scripts/campo-florido.py): duas fileiras soltas em cada canteiro e a beira das sebes do lado e do fundo
  const campo: Record<string, Muda[]> = { "campo-amarelo": [], "campo-azul": [], "campo-laranja": [] }, CAMPO = Object.keys(campo), flor = (e: number, u: number, z: number, h: number) => campo[CAMPO[e % 3]].push({ p: [X(u), Y - 0.02, z], h: h * (0.85 + 0.3 * sh()), giro: sh() * 6, larg: e % 3 ? 0.62 : 0.9, tom: 0.92 + sh() * 0.16 });
  { let c = 0; for (const u0 of [5.4, 12.2]) for (const m of [zc + 5.6, zc - 5.6, zc - 14]) { c++; for (const s of [-1, 1]) for (const [k, q] of [-2.8, -1.85, -0.85, 0.85, 1.85, 2.8].entries()) flor(c + (k % 2), u0 + 1.85 + s * 0.85 + (sh() - 0.5) * 0.2, m + q + (sh() - 0.5) * 0.4, 0.98); } }
  for (let u = 5; u < 17.5; u += 1.1) flor(Math.floor(sh() * 3), u, -2.75 + (sh() - 0.5) * 0.4, 0.6); for (let z = zc + 8.8; z > zc - 19; z -= 1.3) if (Math.abs(z - zc) > 2.4) flor(Math.floor(sh() * 3), 16.55, z, 0.7);
  const mapa = S.textura(); S.chao(g, Y + 0.018, mapa); sobre = S.sobre(mapa);
  const folha = await new THREE.TextureLoader().loadAsync("/galerias/salas/nogueira/hera.webp" /* a hera 3D do usuário: scripts/hera-densa.py; folha grande na sebe alta, miúda no buxo */); folha.colorSpace = THREE.SRGBColorSpace; folha.wrapS = folha.wrapT = THREE.RepeatWrapping; folha.anisotropy = 8; J.montar(g, folha, sobre); sobre(terra!.material);
  // céu com nuvens de verdade (o zênite fica na base da foto) e um pouco de névoa clara no horizonte
  const ceu = await new THREE.TextureLoader().loadAsync("/galerias/salas/domos/azul-nuvens.jpg"); ceu.colorSpace = THREE.SRGBColorSpace; ceu.wrapS = THREE.RepeatWrapping; const eg = new THREE.SphereGeometry(80, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2 + 0.12), eu = eg.getAttribute("uv"); for (let k = 0; k < eu.count; k++) eu.setY(k, Math.min(1, (1 - eu.getY(k)) * 1.06)); const esf = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ map: ceu, side: THREE.BackSide, fog: false, depthWrite: false })); esf.renderOrder = -10; esf.position.set(0, -1, zc); esf.rotation.y = 2.4; esf.raycast = () => {}; g.add(esf);
  const fonte = async () => { const m = (await new GLTFLoader().loadAsync("/galerias/salas/civica/fonte-tres-tacas.glb")).scene; m.position.set(X(fu), Y, zc); m.traverse((o) => { const q = o as THREE.Mesh; o.raycast = () => {}; if (!q.isMesh) return; const v = q.material as THREE.MeshStandardMaterial, n = q.geometry.getAttribute("normal"), P = q.geometry.getAttribute("position"), c = new Float32Array(n.count * 3), d = new THREE.Vector3(); for (let k = 0; k < n.count; k++) { d.fromBufferAttribute(n, k); const l = 0.72 + 0.62 * Math.max(0, d.dot(SOL)) + 0.1 * d.y; const px = P.getX(k), py = P.getY(k), pz = P.getZ(k), a = Math.atan2(pz, px), ruido = 0.5 + 0.28 * Math.sin(a * 7 + py * 5) + 0.22 * Math.sin(a * 17 - py * 11), molhado = Math.max(0, 1 - py / 0.22) * 0.75 + Math.max(0, -d.y) * 0.6 + (Math.hypot(d.x, d.z) > 0.7 ? 0.28 : 0), musgo = Math.min(0.75, molhado * (0.35 + 0.9 * ruido)); /* pátina: limo no pé, embaixo das taças e onde a água escorre */ c.set([l * (0.60 - 0.38 * musgo), l * (0.545 - 0.25 * musgo), l * (0.445 - 0.32 * musgo)], k * 3); } q.geometry.setAttribute("color", new THREE.BufferAttribute(c, 3)); q.material = new THREE.MeshBasicMaterial({ map: v.map, vertexColors: true, fog: false }); }); g.add(m);
    const agua = materiaisDaAgua(false), n = new THREE.Group(); n.position.y = Y; montarAgua(n, { t: "taca", x: X(fu), z: zc, R: 1.3, tres: true }, agua, pedra, pedra); n.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m?.isShaderMaterial) m.fragmentShader = m.fragmentShader.replace(/#define MAR_FUNDO vec3\([^)]*\)/, "#define MAR_FUNDO vec3(0.13, 0.19, 0.17)").replace(/#define MAR_CRISTA vec3\([^)]*\)/, "#define MAR_CRISTA vec3(0.30, 0.38, 0.36)"); }); /* água rasa e clara de jardim, não o azul do mar */ g.add(n); esf.onBeforeRender = () => { agua.tempo.value = (performance.now() / 1000) % 3600; }; }; // a água corre enquanto o céu está à vista
  await Promise.all([bancos(g, BANCOS_DO_JARDIM.d.map((d): V3 => [X(BANCOS_DO_JARDIM.u), Y, zc + d])), ...CAMPO.map((e) => plantar(g, e, campo[e], { base: 0.75, corte: 0.3 })), plantar(g, "hera-moita", moitas, { miolo: 0.5, base: 0.7, cor: [0.8, 0.85, 0.7] }), plantar(g, "relva", tufos, { base: 0.6, cor: [0.7, 0.72, 0.6] }), plantarPes(g, flores, sorteio(31)), plantar(g, "lavanda-fina", lavPerto, { base: 0.85 }), plantar(g, "roseira-fina", rosPerto, { base: 0.85, miolo: 0.25 }), plantar(g, "lavanda", lav, { base: 0.95, cor: [1.1, 1.05, 1.1] }), plantar(g, "roseira", ros, { base: 0.85, miolo: 0.25 }), plantar(g, "roseira-cha", rosa, { base: 0.85, miolo: 0.25 }), ...urnas.map((q, k) => porUrna(g, { nome: "urna-campo", h: q.h, pedra: PEDRA.travertino, flores: [[ROSAS.lilas, ROSAS.rosa], [ROSAS.violeta, ROSAS.branca], [ROSAS.lilas, ROSAS.violeta]][k % 3] }, ...q.p, new THREE.Color(1.02, 0.99, 0.92), k * 1.7)), plantar(g, "urna-rosas", rosas, { base: 0.75 }), plantar(g, "leao-fino", leao, { base: 0.6, corte: 0 }),
    plantar(g, "gauleses-fino", [{ p: [X(fundo + 0.6), Y, zc], h: 3.0, giro: Math.PI }], { base: 0.26, corte: 0, cor: [0.74, 0.69, 0.59] }), plantar(g, "cipreste-italiano", cip, { base: 0.62, cor: [1.15, 1.25, 1.1], corte: 0.35 }), ...Object.entries(variadas).map(([e, l]) => plantar(g, `arvore-${e}`, l.map(([u, z, h]) => ({ p: [X(u), Y - 1.5, z] as V3, h, giro: ac() * 6, tom: 0.94 + ac() * 0.12 })), { base: 0.9, cor: TOM[e] })), plantar(g, "carvalho", carv, { miolo: 0.45, base: 0.85, cor: [1.2, 1.5, 0.85], casca: [0.82, 0.7, 0.56] }), plantar(g, "cedro", ced, { miolo: 0.5, base: 0.85, cor: [1.15, 1.45, 0.9], casca: [0.8, 0.68, 0.55] }), fonte()]);
  return { fonte: { x: X(fu), y: Y, z: zc } };
}

/** A fachada vista do jardim com as plantas do usuário (31/12: "Coloca e onde vc achar melhor tbm"; scripts/heras-cartao.py): hera em cortina caindo da platibanda,
 * cipós subindo nas pilastras, hera fechada nos arcos cegos e arbustos, sempre nascendo de floreira (nunca da pedra do piso). xf = o plano da parede; `ao` = o z da porta. */
export async function herasNaFachada(g: THREE.Group, xf: number, B: number, nz: number, ao: number, fim: number) {
  const vira = Math.PI / 2, ac = sorteio(77), cortina: Muda[] = [], cipo: Muda[] = [], parede: Muda[] = [], moita: Muda[] = [], lado = () => (ac() < 0.5 ? vira : -vira) /* de costas é a mesma planta espelhada: não repete */;
  for (let k = 1; k * B < fim - 0.5; k++) { const z = -k * B, naPorta = Math.abs(z - ao) < B; // uma pilastra com cortina, outra com cipó
    if (k % 2) { const h = 1.9 + ac() * 1.3; cortina.push({ p: [xf + 0.43, 6.54 - h, z + (ac() - 0.5) * 0.5] as V3, h, giro: lado(), larg: 0.7 + ac() * 0.35, tom: 0.9 + ac() * 0.2 }); }
    else if (!naPorta) cipo.push({ p: [xf + 0.16, FLOREIRA, z] as V3, h: 2.6 + ac() * 1.1, giro: lado(), larg: 0.75, tom: 0.95 + ac() * 0.15 }); // na porta não: as folhas dela abrem ali
    moita.push({ p: [xf + 0.32, FLOREIRA - 0.06, z + (ac() - 0.5) * 0.12] as V3, h: 0.46 + ac() * 0.16, giro: lado(), larg: 0.8, tom: 0.9 + ac() * 0.2 }); }
  for (let k = nz; (k + 0.5) * B < fim - 0.5; k++) parede.push({ p: [xf - 0.15, -0.1, -(k + 0.5) * B] as V3, h: 3.75, giro: lado(), tom: 0.9 + ac() * 0.2 });
  await Promise.all([plantar(g, "hera-cortina", cortina, { vento: 0.12, base: 0.9, cor: [0.82, 0.95, 0.62] }), plantar(g, "hera-cipo", cipo, { vento: 0, base: 0.9, cor: [1.25, 1.4, 0.95] }), plantar(g, "hera-de-parede", parede, { vento: 0, base: 0.8 }), plantar(g, "hera-moita-pequena", moita, { base: 0.8 })]);
}
/** a altura da terra nas floreiras de pedra (salasNogueira.ts → fachada) */
export const FLOREIRA = 0.24;
