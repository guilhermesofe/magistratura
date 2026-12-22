// O mapa mental na parede da galeria: acha a parede no clique e faz um "papel" que acompanha a curva dela, sem esticar e sem entrar
// em canto, chão ou teto.
import * as THREE from "three";
import { bancoDeAdesivos, figura } from "./adesivos";
import { arranjar, desenhar, folha, medirNaTela, type Caixa, type Foco, type MapaMental, type Seta } from "./mapaMental";

const FORA = 0.02; // distância da parede (m)
const dentro = (o: THREE.Object3D | null, s: (o: THREE.Object3D) => boolean) => { for (; o; o = o.parent) if (s(o)) return true; return false; };
/** Primeira superfície de verdade no caminho (vidro, luz pintada, obras e outros mapas não contam). */
export function frenteDe(ray: THREE.Raycaster, raiz: THREE.Object3D, ignora: Set<THREE.Object3D>) {
  for (const h of ray.intersectObject(raiz, true)) {
    const m = h.object as THREE.Mesh; if (!m.isMesh || !h.face || dentro(m, (o) => !o.visible || ignora.has(o) || !!o.userData.mapa)) continue;
    const mt = (Array.isArray(m.material) ? m.material[h.face.materialIndex] : m.material) as THREE.Material; if (mt.transparent) continue;
    const n = h.face.normal.clone().transformDirection(m.matrixWorld); if (n.dot(ray.ray.direction) > 0) n.negate();
    return { ponto: h.point, n, dist: h.distance, parede: Math.abs(n.y) < 0.3 && !(mt as THREE.MeshBasicMaterial).isMeshBasicMaterial && !(mt as THREE.ShaderMaterial).isShaderMaterial, obj: m };
  }
  return null;
}
const solido = frenteDe;
export const acharParede = (ray: THREE.Raycaster, raiz: THREE.Object3D, ignora: Set<THREE.Object3D>) => { const s = solido(ray, raiz, ignora); return s?.parede ? s : null; };

const PASSO = 0.1;
/** Anda rente à parede para um lado, seguindo a curva; para no canto, na porta ou no fim. */
function andar(sala: THREE.Object3D, p: THREE.Vector3, n0: THREE.Vector3, lado: number, ate: number, ignora: Set<THREE.Object3D>) {
  const pts: { p: THREE.Vector3; n: THREE.Vector3 }[] = [], ray = new THREE.Raycaster(), cima = new THREE.Vector3(0, 1, 0); let a = p.clone(), n = n0.clone();
  for (let s = PASSO; s <= ate + 1e-6; s += PASSO) {
    const t = cima.clone().cross(n).multiplyScalar(lado); // para o lado, rente à parede
    ray.set(a.clone().addScaledVector(n, 0.12), t); ray.far = PASSO + 0.04; const canto = solido(ray, sala, ignora); if (canto && canto.n.dot(n) < 0.8) break;
    ray.set(a.clone().addScaledVector(n, 0.25).addScaledVector(t, PASSO), n.clone().negate()); ray.far = 0.5; const h = solido(ray, sala, ignora); if (!h || !h.parede || h.n.dot(n) < 0.8 || Math.abs(h.dist - 0.25) > 0.12) break;
    a = h.ponto.clone(); n = h.n.setY(0).normalize(); pts.push({ p: a.clone(), n: n.clone() });
  }
  return pts;
}
export interface Trilha { p: THREE.Vector3; n: THREE.Vector3; pts: { p: THREE.Vector3; n: THREE.Vector3 }[]; e: number; d: number; y: number; baixo: number; alto: number }
/** O pedaço de parede livre em volta do ponto p (medidas da sala): até onde vai para cada lado, e do chão ao teto. */
export function trilhaDaParede(sala: THREE.Object3D, pl: THREE.Vector3, nl: THREE.Vector3, ignora: Set<THREE.Object3D>, ate = 7): Trilha {
  sala.updateWorldMatrix(true, true); const acesa = sala.visible; sala.visible = true; // a sala pode estar apagada (longe ou ainda em preparo): a parede é a mesma
  const p = sala.localToWorld(pl.clone()), n = nl.clone().transformDirection(sala.matrixWorld).setY(0).normalize();
  const ray = new THREE.Raycaster(p.clone().addScaledVector(n, 0.15), new THREE.Vector3(0, 1, 0), 0, 8), teto = solido(ray, sala, ignora);
  const esq = andar(sala, p, n, -1, ate, ignora), dir = andar(sala, p, n, 1, ate, ignora); sala.visible = acesa;
  return { p, n, pts: [...esq.reverse(), { p, n }, ...dir], e: esq.length * PASSO, d: dir.length * PASSO, y: pl.y, baixo: 0.2, alto: pl.y + (teto ? teto.dist : 2) - 0.12 };
}
/** Papel de w × h (m) nessa parede. (ax, ay): o ponto do papel, a partir do canto de cima à esquerda, que fica em p (o tema do mapa).
 *  Perto de canto, chão ou teto ele escorrega; se não couber, encolhe por igual. */
export function medidasDoPapel(t: Trilha, w: number, h: number, ax = w / 2, ay = h / 2) {
  const k = Math.min(1, Math.max(0.2, t.e + t.d) / w, (t.alto - t.baixo) / h), W = w * k, H = h * k, ini = Math.min(Math.max(-ax * k, -t.e), t.d - W);
  return { k, W, H, ini, topo: Math.min(t.alto, Math.max(t.baixo + H, t.y + ay * k)) - t.y };
}
/** Ponto da parede a s metros de p (para o lado) e na altura y (a partir de p). */
export function pontoDaTrilha(t: Trilha, s: number, y: number, v = new THREE.Vector3(), fora = FORA) {
  const q = Math.min(t.pts.length - 1, Math.max(0, (s + t.e) / PASSO)), a = t.pts[Math.floor(q)], b = t.pts[Math.min(t.pts.length - 1, Math.floor(q) + 1)], f = q - Math.floor(q);
  v.lerpVectors(a.p, b.p, f).addScaledVector(a.n, fora * (1 - f)).addScaledVector(b.n, fora * f); v.y += y; return v;
}
export function papelNaParede(sala: THREE.Object3D, t: Trilha, m: ReturnType<typeof medidasDoPapel>) {
  const N = Math.max(8, Math.ceil(m.W / 0.1)), pos: number[] = [], uv: number[] = [], idx: number[] = [], v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    for (const j of [0, 1]) { sala.worldToLocal(pontoDaTrilha(t, m.ini + (m.W * i) / N, m.topo - (1 - j) * m.H, v)); pos.push(v.x, v.y, v.z); uv.push(i / N, j); }
    if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere(); return g;
}

const imagens = new Map<string, Promise<HTMLImageElement>>();
export async function figurasDoMapa(ids: string[]) {
  const m = new Map<string, HTMLImageElement>(); if (!ids.length) return m; const banco = await bancoDeAdesivos();
  await Promise.all(ids.map(async (s) => { const x = banco.find((q) => q.i === s); if (!x) return; if (!imagens.has(s)) imagens.set(s, (async () => { const i = new Image(); i.src = figura(x, 160); await i.decode(); return i; })()); m.set(s, await imagens.get(s)!); })); return m;
}
/** O papel de um mapa na sala: pinta de novo na hora (serve para mostrar e para escrever na própria parede). */
export class PapelDoMapa {
  obj: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; caixas: Caixa[] = []; setas: Seta[] = [];
  private tela = document.createElement("canvas"); private onde = ""; private forma = ""; private trilha!: Trilha; private med!: ReturnType<typeof medidasDoPapel>; private f = { x0: 0, y0: 0, w: 1, h: 1 }; private escala = 1;
  constructor(private sala: THREE.Object3D, id: string, private ignora: () => Set<THREE.Object3D>) {
    this.obj = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    this.obj.userData.mapa = id; this.obj.renderOrder = 2; sala.add(this.obj);
  }
  pintar(m: MapaMental, figs: Map<string, HTMLImageElement>, foco?: Foco | null) {
    const cs = (this.caixas = arranjar(m.raiz, medirNaTela)), setas = (this.setas = m.setas ?? []), f = (this.f = folha(cs, setas)), q = Math.min(2.5, 4096 / Math.max(f.w, f.h)), W = Math.ceil(f.w * q), H = Math.ceil(f.h * q), mt = this.obj.material;
    const onde = JSON.stringify([m.p, m.n]), forma = JSON.stringify([onde, f, m.m]);
    if (onde !== this.onde) { this.onde = onde; this.trilha = trilhaDaParede(this.sala, new THREE.Vector3(...m.p), new THREE.Vector3(...m.n), this.ignora()); }
    if (forma !== this.forma) { this.forma = forma; this.escala = m.m; this.med = medidasDoPapel(this.trilha, f.w * m.m, f.h * m.m, -f.x0 * m.m, -f.y0 * m.m); this.obj.geometry.dispose(); this.obj.geometry = papelNaParede(this.sala, this.trilha, this.med); }
    if (!mt.map || this.tela.width !== W || this.tela.height !== H) { mt.map?.dispose(); this.tela.width = W; this.tela.height = H; const novo = !mt.map; mt.map = new THREE.CanvasTexture(this.tela); mt.map.colorSpace = THREE.SRGBColorSpace; mt.map.anisotropy = 8; if (novo) mt.needsUpdate = true; }
    const cx = this.tela.getContext("2d")!; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); cx.setTransform(q, 0, 0, q, -f.x0 * q, -f.y0 * q); desenhar(cx, cs, figs, foco, setas); mt.map.needsUpdate = true;
  }
  /** ponto do desenho sob o mouse (a partir do uv do raio) */
  doUv(uv: THREE.Vector2) { return { x: this.f.x0 + uv.x * this.f.w, y: this.f.y0 + (1 - uv.y) * this.f.h }; }
  /** ponto do desenho → lugar no mundo */
  noMundo(x: number, y: number) { const k = this.metros; return pontoDaTrilha(this.trilha, this.med.ini + (x - this.f.x0) * k, this.med.topo - (y - this.f.y0) * k); }
  /** metros por ponto do desenho, como ficou na parede */
  get metros() { return this.escala * this.med.k; }
  get normal() { return this.trilha.n; }
  get folha() { return this.f; }
  descartar() { this.obj.removeFromParent(); this.obj.geometry.dispose(); this.obj.material.map?.dispose(); this.obj.material.dispose(); }
}
