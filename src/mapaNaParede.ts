// O mapa mental na parede da galeria: acha a parede no clique e faz um "papel" que acompanha a curva dela, sem esticar e sem entrar
// em canto, chão ou teto.
import * as THREE from "three";
import { bancoDeAdesivos, figura } from "./adesivos";
import { aparar, tamanhoDoFio, type Bloco } from "./rotaDaSeta";
import { arranjar, blocoDe, curvaDaSeta, curvaEntre, desenhar, folha, medirNaTela, type Caixa, type Foco, type MapaMental, type Seta } from "./mapaMental";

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
/** Mapa solto: segue pela parede sem parar. No canto dobra para a parede do lado; em porta, vidro, pilastra ou fim, passa reto. */
function andarSolto(sala: THREE.Object3D, p: THREE.Vector3, n0: THREE.Vector3, lado: number, ate: number, ignora: Set<THREE.Object3D>) {
  const pts: { p: THREE.Vector3; n: THREE.Vector3 }[] = [], ray = new THREE.Raycaster(), cima = new THREE.Vector3(0, 1, 0); let a = p.clone(), n = n0.clone();
  const olha = (de: THREE.Vector3, d: THREE.Vector3, far: number) => { ray.set(de, d); ray.near = 0; ray.far = far; const h = solido(ray, sala, ignora); return h?.parede ? h : null; };
  for (let s = PASSO; s <= ate + 1e-6; s += PASSO) {
    const t = cima.clone().cross(n).multiplyScalar(lado), canto = olha(a.clone().addScaledVector(n, 0.12), t, PASSO + 0.04);
    const vira = canto && canto.n.dot(n) < 0.8 && olha(a.clone().addScaledVector(n, 1), t, 1.2); // parede de verdade, e não uma saliência
    if (canto && vira && vira.n.dot(canto.n) > 0.8) { n = canto.n.setY(0).normalize(); a = canto.ponto.clone().setY(p.y); }
    else { const h = olha(a.clone().addScaledVector(n, 0.25).addScaledVector(t, PASSO), n.clone().negate(), 0.5);
      if (h && h.n.dot(n) > 0.8 && Math.abs(h.dist - 0.25) < 0.12) { a = h.ponto.clone(); n = h.n.setY(0).normalize(); } else a = a.clone().addScaledVector(t, PASSO); }
    pts.push({ p: a.clone(), n: n.clone() });
  }
  return pts;
}
/** Estica a trilha de um mapa solto até caber o que falta de cada lado (aos poucos: só mede o pedaço novo). */
export function esticarTrilha(t: Trilha, sala: THREE.Object3D, ignora: Set<THREE.Object3D>, e: number, d: number) {
  const falta = (tem: number, quer: number) => (quer > tem ? Math.min(30, Math.ceil(quer) + 1) - tem : 0), fe = falta(t.e, e), fd = falta(t.d, d); if (fe <= 0 && fd <= 0) return;
  const acesa = sala.visible; sala.visible = true; const a = t.pts[0], b = t.pts[t.pts.length - 1];
  if (fe > 0) { const q = andarSolto(sala, a.p, a.n, -1, fe, ignora); t.pts.unshift(...q.reverse()); t.e += q.length * PASSO; }
  if (fd > 0) { const q = andarSolto(sala, b.p, b.n, 1, fd, ignora); t.pts.push(...q); t.d += q.length * PASSO; }
  sala.visible = acesa;
}
export interface Trilha { p: THREE.Vector3; n: THREE.Vector3; pts: { p: THREE.Vector3; n: THREE.Vector3 }[]; e: number; d: number; y: number; baixo: number; alto: number }
/** O pedaço de parede livre em volta do ponto p (medidas da sala): até onde vai para cada lado, e do chão ao teto. */
export function trilhaDaParede(sala: THREE.Object3D, pl: THREE.Vector3, nl: THREE.Vector3, ignora: Set<THREE.Object3D>, ate = 7, solto = false): Trilha {
  sala.updateWorldMatrix(true, true); const acesa = sala.visible; sala.visible = true; // a sala pode estar apagada (longe ou ainda em preparo): a parede é a mesma
  // a parede dali virou porta ou vidro (as saídas já mudaram de lado): o mapa vai para o mesmo ponto da parede da frente
  const temParede = (a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().transformDirection(sala.matrixWorld), r = new THREE.Raycaster(sala.localToWorld(a.clone()).addScaledVector(d, 0.2), d.clone().negate(), 0, 0.5); return !!solido(r, sala, ignora)?.parede; };
  if (!solto && !temParede(pl, nl)) { const a = new THREE.Vector3(-pl.x, pl.y, pl.z), b = new THREE.Vector3(-nl.x, nl.y, nl.z); if (temParede(a, b)) { pl = a; nl = b; } }
  const p = sala.localToWorld(pl.clone()), n = nl.clone().transformDirection(sala.matrixWorld).setY(0).normalize();
  const ray = new THREE.Raycaster(p.clone().addScaledVector(n, 0.15), new THREE.Vector3(0, 1, 0), 0, 8), teto = solido(ray, sala, ignora);
  const vai = solto ? andarSolto : andar, esq = vai(sala, p, n, -1, ate, ignora), dir = vai(sala, p, n, 1, ate, ignora); sala.visible = acesa;
  return { p, n, pts: [...esq.reverse(), { p, n }, ...dir], e: esq.length * PASSO, d: dir.length * PASSO, y: pl.y, baixo: 0.2, alto: pl.y + (teto ? teto.dist : 2) - 0.12 };
}
/** Trilha de um balão NO AR: uma linha reta e horizontal pelo ponto p, virada para n (sem parede, canto nem teto por perto). */
export function trilhaNoAr(sala: THREE.Object3D, pl: THREE.Vector3, nl: THREE.Vector3): Trilha {
  sala.updateWorldMatrix(true, true);
  const p = sala.localToWorld(pl.clone()), n = nl.clone().transformDirection(sala.matrixWorld).setY(0).normalize(), lado = new THREE.Vector3(0, 1, 0).cross(n), L = 12, N = Math.round(L / PASSO);
  return { p, n, pts: Array.from({ length: 2 * N + 1 }, (_, i) => ({ p: p.clone().addScaledVector(lado, (i - N) * PASSO), n: n.clone() })), e: L, d: L, y: pl.y, baixo: pl.y - 50, alto: pl.y + 3 };
}
/** Espessura da placa no ar (m). */
export const ESPESSURA = 0.035;
/** Um retângulo reto (a placa, vista de frente ou de trás): `fora` o afasta do meio, ao longo da normal; no verso o desenho vem espelhado, para o texto ler certo de lá. */
export function placaPlana(sala: THREE.Object3D, t: Trilha, m: ReturnType<typeof medidasDoPapel>, fora: number, verso: boolean) {
  const v = new THREE.Vector3(), pos: number[] = [], uv: number[] = [];
  for (const [s, y, u, w] of [[m.ini, m.topo - m.H, 0, 0], [m.ini + m.W, m.topo - m.H, 1, 0], [m.ini, m.topo, 0, 1], [m.ini + m.W, m.topo, 1, 1]] as const) { sala.worldToLocal(pontoDaTrilha(t, s, y, v, fora)); pos.push(v.x, v.y, v.z); uv.push(verso ? 1 - u : u, w); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(verso ? [0, 2, 1, 2, 3, 1] : [0, 1, 2, 2, 1, 3]); g.computeBoundingSphere(); return g;
}
/** Papel de w × h (m) nessa parede. (ax, ay): o ponto do papel, a partir do canto de cima à esquerda, que fica em p (o tema do mapa).
 *  Perto de canto, chão ou teto ele escorrega; se não couber, encolhe por igual. */
export function medidasDoPapel(t: Trilha, w: number, h: number, ax = w / 2, ay = h / 2) {
  const k = Math.min(1, Math.max(0.2, t.e + t.d) / w, (t.alto - t.baixo) / h), W = w * k, H = h * k, ini = Math.min(Math.max(-ax * k, -t.e), t.d - W);
  return { k, W, H, ini, topo: Math.min(t.alto, Math.max(t.baixo + H, t.y + ay * k)) - t.y };
}
/** Retângulo na parede, em metros a partir de p (x para o lado, y para cima). */
export interface Ret { x0: number; x1: number; y0: number; y1: number }
/** O mapa nunca fica em cima de uma obra (regra do usuário): se a posição dele bate numa, vai para o lugar livre mais perto, encolhendo só
 *  se for preciso. O lugar salvo não muda. pecas: cada ideia e cada ligação, em metros a partir do tema. Fora das obras, não mexe em nada. */
export function medidasLivres(t: Trilha, w: number, h: number, ax: number, ay: number, pecas: Ret[], obras: Ret[], outros: Ret[] = []) {
  const m = medidasDoPapel(t, w, h, ax, ay), S0 = m.ini + ax * m.k, Y0 = m.topo - ay * m.k;
  const proibidos = (k: number, l: Ret[]) => pecas.flatMap((q) => l.map((o) => ({ x0: o.x0 - q.x1 * k, x1: o.x1 - q.x0 * k, y0: o.y0 - q.y1 * k, y1: o.y1 - q.y0 * k })));
  const livre = (l: Ret[], S: number, Y: number) => !l.some((r) => S > r.x0 && S < r.x1 && Y > r.y0 && Y < r.y1);
  if (livre(proibidos(m.k, obras), S0, Y0)) return { ...m, livre: true };
  for (const barram of outros.length ? [[...obras, ...outros], obras] : [obras]) { // de preferência também não cobre outro mapa
    let custo = Infinity, melhor: ReturnType<typeof medidasDoPapel> | null = null;
    for (let f = 1; f > 0.15; f -= 0.1) {
      const perda = 5 * (1 - f); if (perda >= custo) break;
      const k = m.k * f, W = w * k, H = h * k, l = proibidos(k, barram), a = -t.e + ax * k, b = t.d - W + ax * k, c = t.baixo - t.y + H - ay * k, d = t.alto - t.y - ay * k, P = 0.05;
      for (let S = a; S <= b + 1e-6; S += P) { const ds = Math.abs(S - S0); if (perda + ds >= custo) continue;
        for (let Y = c; Y <= d + 1e-6; Y += P) { const g = perda + Math.hypot(ds, Y - Y0); if (g < custo && livre(l, S, Y)) { custo = g; melhor = { k, W, H, ini: S - ax * k, topo: Y + ay * k }; } } }
    }
    if (melhor) return { ...melhor, livre: false };
  }
  return { ...m, livre: false };
}
const FOLGA = 0.1, v8 = new THREE.Vector3();
/** O pedaço da parede que uma obra ocupa ou tampa: quadro (moldura e título juntos), escultura, vitrine… encostada ou solta no chão.
 *  alcance: até que distância da parede ela conta (metade da sala: a obra do outro lado não atrapalha esta parede). */
export function retDaObra(t: Trilha, obra: THREE.Object3D, alcance = 3): Ret | null {
  let perto = Infinity; const r: Ret = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
  obra.traverseVisible((o) => { const m = o as THREE.Mesh; if (!m.isMesh || !m.geometry.attributes.position?.count) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox!;
    for (let i = 0; i < 8; i++) { v8.set(i & 1 ? c.max.x : c.min.x, i & 2 ? c.max.y : c.min.y, i & 4 ? c.max.z : c.min.z).applyMatrix4(m.matrixWorld); const q = naTrilha(t, v8, Infinity); if (!q) continue;
      perto = Math.min(perto, q.d); r.x0 = Math.min(r.x0, q.s); r.x1 = Math.max(r.x1, q.s); r.y0 = Math.min(r.y0, q.y); r.y1 = Math.max(r.y1, q.y); } });
  const g = FOLGA + Math.min(0.3, perto * 0.15); // quanto mais longe da parede, mais ela tampa quando se olha de lado
  return perto > (obra.userData.rente ? 0.4 : alcance) /* quadro só vale na parede dele, não na do lado */ ? null : { x0: r.x0 - g, x1: r.x1 + g, y0: r.y0 - g, y1: r.y1 + g };
}
/** Ponto da parede a s metros de p (para o lado) e na altura y (a partir de p). */
export function pontoDaTrilha(t: Trilha, s: number, y: number, v = new THREE.Vector3(), fora = FORA) {
  const q = Math.min(t.pts.length - 1, Math.max(0, (s + t.e) / PASSO)), a = t.pts[Math.floor(q)], b = t.pts[Math.min(t.pts.length - 1, Math.floor(q) + 1)], f = q - Math.floor(q);
  v.lerpVectors(a.p, b.p, f).addScaledVector(a.n, fora * (1 - f)).addScaledVector(b.n, fora * f); v.y += y;
  const sobra = s > t.d ? s - t.d : Math.min(0, s + t.e); if (sobra) { const u = sobra > 0 ? b.n : t.pts[0].n; v.x += u.z * sobra; v.z -= u.x * sobra; } return v; // além do fim, segue reto
}
/** até que distância da parede o mapa solto passa por cima das coisas (m) */
const PERTO = 0.95;
/** O papel do mapa solto: em três faixas, para o pedaço que passa do chão ou do teto continuar à vista. */
export function papelSolto(sala: THREE.Object3D, t: Trilha, m: ReturnType<typeof medidasDoPapel>) {
  const chao = -t.y, teto = t.alto + 0.12 - t.y, base = m.topo - m.H, cortes = [base, ...[chao, teto].filter((y) => y > base && y < m.topo), m.topo], N = Math.max(8, Math.ceil(m.W / 0.1)), pos: number[] = [], uv: number[] = [], fora: number[] = [], idx: number[] = [], v = new THREE.Vector3();
  for (let f = 1; f < cortes.length; f++) { const meio = (cortes[f] + cortes[f - 1]) / 2, sai = meio < chao || meio > teto ? 1 : 0, o = pos.length / 3;
    for (let i = 0; i <= N; i++) { for (const y of [cortes[f - 1], cortes[f]]) { sala.worldToLocal(pontoDaTrilha(t, m.ini + (m.W * i) / N, y, v)); pos.push(v.x, v.y, v.z); uv.push(i / N, (y - base) / m.H); fora.push(sai); }
      if (i < N) { const q = o + i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("fora", new THREE.Float32BufferAttribute(fora, 1)); g.setIndex(idx); g.computeBoundingSphere(); return g;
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
  private tela = document.createElement("canvas"); private onde = ""; private forma = ""; trilha!: Trilha; private med!: ReturnType<typeof medidasDoPapel>; private f = { x0: 0, y0: 0, w: 1, h: 1 }; private escala = 1;
  private pecas: Ret[] = []; private lugar = "";
  /** ficou onde o usuário pôs (não precisou desviar de obra) */
  livre = true;
  /** solto: não desvia nem encolhe; aparece por cima do que estiver perto da parede */
  solto = false; private frente = { value: 0 };
  /** no ar: placa 3D solta (frente, verso espelhado e fatias escuras que dão a espessura) */
  ar = false; private arAntes = false; private verso?: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; private fatias: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  /** obras desta parede (metros, na trilha deste mapa) */
  obrasNaParede: Ret[] = [];
  constructor(private sala: THREE.Object3D, id: string, private ignora: () => Set<THREE.Object3D>, private obras: () => THREE.Object3D[] = () => [], private outros: () => PapelDoMapa[] = () => [], private alcance = 3) {
    this.obj = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    const u = this.frente; this.obj.material.onBeforeCompile = (s) => { s.uniforms.uFrente = u; // o papel fica no lugar, mas a profundidade conta como mais perto: passa por cima de quadro, figura e moldura
      s.vertexShader = "uniform float uFrente;\nattribute float fora;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nif (uFrente > 0.5) { float l = length(mvPosition.xyz); float puxa = fora > 0.5 ? l * 0.85 : min(PERTO, l * 0.5); vec4 q = projectionMatrix * vec4(mvPosition.xyz * (1.0 - puxa / l), 1.0); gl_Position.z = q.z / q.w * gl_Position.w; }".replace("PERTO", PERTO.toFixed(2))); };
    this.obj.material.customProgramCacheKey = () => "mapa";
    this.obj.onBeforeRender = (_r, _c, cam) => { const q = this.sala.worldToLocal(v8.setFromMatrixPosition(cam.matrixWorld)); u.value = !this.ar && this.solto && Math.abs(q.x) < this.alcance + 0.3 && q.z < 0.5 && q.y > 0 ? 1 : 0; }; // só para quem está na mesma sala: não atravessa a parede vizinha
    this.obj.userData.mapa = id; this.obj.renderOrder = 2; sala.add(this.obj);
  }
  pintar(m: MapaMental, figs: Map<string, HTMLImageElement>, foco?: Foco | null) {
    const cs = (this.caixas = arranjar(m.raiz, medirNaTela)), setas = (this.setas = m.setas ?? []), f = (this.f = folha(cs, setas)), lado = Math.max(f.w, f.h), menor = Math.min(...cs.map((c) => c.kl ?? c.no.k ?? 1)), q = Math.max(Math.min(2.5, 4096 / lado), Math.min(1.25 / menor, 2048 / lado)) /* balão bem pequeno: mais pontos, para a letra ficar nítida */, W = Math.ceil(f.w * q), H = Math.ceil(f.h * q), mt = this.obj.material;
    this.ar = !!m.a; this.solto = !!m.l || this.ar; const onde = JSON.stringify([m.p, m.n, m.l, m.a]), forma = JSON.stringify([onde, f, m.m]);
    if (onde !== this.onde) { this.onde = onde; this.trilha = m.a ? trilhaNoAr(this.sala, new THREE.Vector3(...m.p), new THREE.Vector3(...m.n)) : trilhaDaParede(this.sala, new THREE.Vector3(...m.p), new THREE.Vector3(...m.n), this.ignora(), m.l ? 1 : 7, !!m.l); }
    if (forma !== this.forma) { this.forma = forma; this.escala = m.m;
      const e = m.m, ret = (x0: number, y0: number, x1: number, y1: number): Ret => ({ x0: Math.min(x0, x1) * e, x1: Math.max(x0, x1) * e, y0: -Math.max(y0, y1) * e, y1: -Math.min(y0, y1) * e });
      this.pecas = cs.flatMap((c) => [ret(c.x - c.w / 2 - 6, c.y - c.h / 2 - 6, c.x + c.w / 2 + 6, c.y + c.h / 2 + 6), ...(c.pai ? [ret(c.pai.x, c.pai.y, c.x, c.y)] : [])]).concat(setas.flatMap((s) => { const q = curvaDaSeta(cs, s); return q ? q.pts.slice(1).map(([x, y], i) => ret(q.pts[i][0], q.pts[i][1], x, y)) : []; }));
      this.acomodar(); }
    if (!mt.map || this.tela.width !== W || this.tela.height !== H) { mt.map?.dispose(); this.tela.width = W; this.tela.height = H; const novo = !mt.map; mt.map = new THREE.CanvasTexture(this.tela); mt.map.colorSpace = THREE.SRGBColorSpace; mt.map.anisotropy = 8; if (novo) mt.needsUpdate = true; }
    const cx = this.tela.getContext("2d")!; cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, W, H); cx.setTransform(q, 0, 0, q, -f.x0 * q, -f.y0 * q); desenhar(cx, cs, figs, foco, setas); mt.map.needsUpdate = true; this.materiaisNoAr(mt);
  }
  /** Põe o papel no lugar, desviando das obras (e, se tiver de desviar, também dos mapas em "de"). */
  acomodar(de = this.outros()) {
    if (!this.trilha) return; this.sala.updateWorldMatrix(true, true);
    if (this.ar) return this.acomodarNoAr();
    if (this.solto) { const f = this.f, e = this.escala, med = { k: 1, W: f.w * e, H: f.h * e, ini: f.x0 * e, topo: -f.y0 * e }; esticarTrilha(this.trilha, this.sala, this.ignora(), -med.ini, med.ini + med.W);
      this.obrasNaParede = this.obras().flatMap((o) => retDaObra(this.trilha, o, this.alcance) ?? []); this.livre = true; const lugar = JSON.stringify([med, this.onde]); if (lugar === this.lugar) return;
      this.lugar = lugar; this.med = med; this.obj.geometry.dispose(); this.obj.geometry = papelSolto(this.sala, this.trilha, med); return; }
    const f = this.f, e = this.escala, obras = this.obras().flatMap((o) => retDaObra(this.trilha, o, this.alcance) ?? []), outros = (this.obrasNaParede = obras).length ? de.flatMap((x) => (x === this ? [] : x.retsEm(this.trilha))) : [];
    const { livre, ...med } = medidasLivres(this.trilha, f.w * e, f.h * e, -f.x0 * e, -f.y0 * e, this.pecas, obras, outros), lugar = JSON.stringify([med, this.onde]); this.livre = livre;
    if (lugar === this.lugar) return; this.lugar = lugar; this.med = med; this.obj.geometry.dispose(); this.obj.geometry = papelNaParede(this.sala, this.trilha, med);
  }
  /** A placa no ar: frente, verso (texto espelhado, que lê certo por trás) e fatias escuras entre os dois, que seguem o contorno do balão. */
  private acomodarNoAr() {
    const f = this.f, e = this.escala, med = { k: 1, W: f.w * e, H: f.h * e, ini: f.x0 * e, topo: -f.y0 * e }; this.obrasNaParede = []; this.livre = true;
    const lugar = JSON.stringify([med, this.onde]); if (lugar === this.lugar) return; this.lugar = lugar; this.med = med;
    const T = ESPESSURA, tipo = <M extends THREE.Mesh>(m: M): M => { m.userData.mapa = this.obj.userData.mapa; m.renderOrder = 2; this.obj.add(m); return m; };
    this.obj.geometry.dispose(); this.obj.geometry = placaPlana(this.sala, this.trilha, med, T / 2, false);
    if (!this.verso) { this.verso = tipo(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, alphaTest: 0.06 }))); }
    this.verso!.geometry.dispose(); this.verso!.geometry = placaPlana(this.sala, this.trilha, med, -T / 2, true);
    const N = 5; for (let k = 0; k < N; k++) {
      let m = this.fatias[k]; if (!m) { m = this.fatias[k] = tipo(new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x3b2f24, transparent: true, toneMapped: false, alphaTest: 0.5, side: THREE.DoubleSide }))); m.raycast = () => {}; /* só a frente e o verso recebem o clique */ }
      m.geometry.dispose(); m.geometry = placaPlana(this.sala, this.trilha, med, -T / 2 + ((k + 0.5) * T) / N, false);
    }
    this.materiaisNoAr(this.obj.material);
  }
  /** A tinta da frente, do verso e das fatias é a mesma textura; a frente escreve na profundidade (placa de verdade, não papel colado). */
  private materiaisNoAr(mt: THREE.MeshBasicMaterial) {
    if (this.ar !== this.arAntes) { this.arAntes = this.ar; mt.depthWrite = this.ar; mt.polygonOffset = !this.ar; mt.alphaTest = this.ar ? 0.06 : 0; mt.needsUpdate = true; }
    if (!this.ar) return; if (this.verso) this.verso.material.map = mt.map;
    for (const f of this.fatias) f.material.map = mt.map;
  }
  /** as ideias deste mapa, na parede de outro */
  retsEm(t: Trilha, quais: (c: Caixa) => boolean = () => true): Ret[] {
    if (!this.med) return []; const m = 4;
    return this.caixas.filter(quais).flatMap((c) => { const a = naTrilha(t, this.noMundo(c.x - c.w / 2 - m, c.y - c.h / 2 - m)), b = naTrilha(t, this.noMundo(c.x + c.w / 2 + m, c.y + c.h / 2 + m)); return a && b ? [{ x0: Math.min(a.s, b.s), x1: Math.max(a.s, b.s), y0: Math.min(a.y, b.y), y1: Math.max(a.y, b.y) }] : []; });
  }
  /** ponto do desenho sob o mouse (a partir do uv do raio) */
  doUv(uv: THREE.Vector2) { return { x: this.f.x0 + uv.x * this.f.w, y: this.f.y0 + (1 - uv.y) * this.f.h }; }
  /** ponto do desenho → lugar no mundo */
  noMundo(x: number, y: number) { const k = this.metros; return pontoDaTrilha(this.trilha, this.med.ini + (x - this.f.x0) * k, this.med.topo - (y - this.f.y0) * k); }
  /** metros por ponto do desenho, como ficou na parede */
  get metros() { return this.escala * this.med.k; }
  /** onde aparece agora, nas medidas da sala (para soltar o mapa sem ele pular) */
  get lugarAgora() { if (!this.med) return null; const s = this.med.ini - this.f.x0 * this.metros, y = this.med.topo + this.f.y0 * this.metros, q = Math.min(this.trilha.pts.length - 1, Math.max(0, Math.round((s + this.trilha.e) / PASSO)));
    const p = this.sala.worldToLocal(pontoDaTrilha(this.trilha, s, y, new THREE.Vector3(), 0)), n = this.trilha.pts[q].n.clone().transformDirection(this.sala.matrixWorld.clone().invert()), r = (v: THREE.Vector3) => v.toArray().map((x) => +x.toFixed(4)) as [number, number, number]; return { p: r(p), n: r(n), m: this.metros }; }
  /** o que está a esta distância da parede (m), na altura y, fica atrás do mapa */
  tampaAte(y: number) { return !this.solto ? 0.05 : y < this.trilha.p.y - this.trilha.y + 0.02 || y > this.trilha.p.y - this.trilha.y + this.trilha.alto + 0.1 ? Infinity : PERTO; }
  /** A seta também passa por cima de quadro e moldura (só a profundidade muda; o lugar é o mesmo), para quem está nesta sala. */
  porCima(m: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>) {
    const u = { value: 0 }; m.material.onBeforeCompile = (s) => { s.uniforms.uFrente = u; s.vertexShader = "uniform float uFrente;\n" + s.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>\nif (uFrente > 0.5) { float l = length(mvPosition.xyz); vec4 q = projectionMatrix * vec4(mvPosition.xyz * (1.0 - min(${PERTO.toFixed(2)}, l * 0.5) / l), 1.0); gl_Position.z = q.z / q.w * gl_Position.w; }`); };
    m.material.customProgramCacheKey = () => "seta"; m.onBeforeRender = (_r, _c, cam) => { const q = this.sala.worldToLocal(v8.setFromMatrixPosition(cam.matrixWorld)); u.value = Math.abs(q.x) < this.alcance + 0.3 && q.z < 0.5 && q.y > 0 ? 1 : 0; };
  }
  /** O mapa solto só conhece a parede perto dele: estende até o ponto p (o fim da seta), se for desta parede. */
  alcancar(p: THREE.Vector3) {
    if (!this.solto || this.ar) return; const t = this.trilha, v = p.clone().sub(t.p); if (Math.abs(v.dot(t.n)) > 0.6) return;
    const s = v.dot(this.noMundo(10, 0).sub(this.noMundo(-10, 0)).setY(0).normalize()), e = t.e, d = t.d; if (Math.abs(s) > 20 || (s > -t.e + 0.2 && s < t.d - 0.2)) return;
    esticarTrilha(t, this.sala, this.ignora(), Math.max(0, 0.4 - s), Math.max(0, s + 0.4)); if (t.e !== e || t.d !== d) this.obrasNaParede = this.obras().flatMap((o) => retDaObra(t, o, this.alcance) ?? []);
  }
  get normal() { return this.trilha.n; }
  get folha() { return this.f; }
  descartar() { for (const m of [this.verso, ...this.fatias]) if (m) { m.geometry.dispose(); m.material.dispose(); } this.obj.removeFromParent(); this.obj.geometry.dispose(); this.obj.material.map?.dispose(); this.obj.material.dispose(); }
}

/** Onde o ponto p (mundo) cai na trilha de uma parede: metros para o lado e para cima; null se ele não está nessa parede. */
export function naTrilha(t: Trilha, p: THREE.Vector3, ate = 0.15) {
  let melhor: { s: number; y: number; d: number } | null = null;
  for (let i = 0; i + 1 < t.pts.length; i++) { const a = t.pts[i].p, b = t.pts[i + 1].p, dx = b.x - a.x, dz = b.z - a.z, f = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(a.x + dx * f - p.x, a.z + dz * f - p.z);
    if (d < (melhor?.d ?? ate)) melhor = { s: (i + f) * PASSO - t.e, y: p.y - t.p.y, d }; }
  return melhor;
}
/** Um lugar qualquer da sala (no mundo): o ponto e para onde a superfície dele olha. naObra: a seta chega pelo ar, não rente à parede. */
export interface Lugar { p: THREE.Vector3; n: THREE.Vector3; naObra?: boolean; /** esfera, solta no ar: a seta vai direto, em arco, sem subir ao teto */ noAr?: boolean }
/** Seta de uma ideia a outra de OUTRO mapa da sala, ou a um lugar qualquer (obra, parede, chão…): na mesma parede, corre por ela; num quadro desta parede, corre deitada sobre ele; numa obra solta perto, faz um arco curto; longe ou em outra parede, atravessa pelo alto. */
export function setaEntreMapas(sala: THREE.Object3D, A: PapelDoMapa, B: PapelDoMapa | Lugar, s: Seta, escolhida = false, vizinhos: PapelDoMapa[] = B instanceof PapelDoMapa ? [A, B] : [A]): THREE.Group | null {
  const a = A.caixas.find((c) => c.no.id === s.de), q0 = B instanceof PapelDoMapa ? { papel: B, b: B.caixas.find((c) => c.no.id === s.para) } : null, solto = q0 ? null : (B as Lugar), b = q0?.b; if (!a || (q0 && !b)) return null;
  const u = A.metros, pa = A.noMundo(a.x, a.y), pb = solto ? solto.p : q0!.papel.noMundo(b!.x, b!.y); if ((solto?.n ?? q0!.papel.normal).dot(A.normal) > 0.5) A.alcancar(pb);
  const sa = naTrilha(A.trilha, pa), sb = solto ? (solto.naObra ? (solto.n.dot(A.normal) > 0.5 ? naTrilha(A.trilha, pb, 0.6) : null) : Math.abs(solto.n.y) > 0.3 ? null : naTrilha(A.trilha, pb, 0.06)) : naTrilha(A.trilha, pb), g = new THREE.Group(), fio: THREE.Vector3[] = [], M = 48, P = 13 * u, corte = 0.7 * P;
  const malha = (geo: THREE.BufferGeometry, cor: string, ordem: number, op = 1) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide, toneMapped: false, transparent: true, opacity: op, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.renderOrder = ordem; if (sa && sb && (A.solto || solto?.naObra)) A.porCima(m); g.add(m); };
  const cor = s.cor ?? "#2b2520", local = (v: THREE.Vector3) => sala.worldToLocal(v), geoDe = (tri: THREE.Vector3[]) => { const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(tri.flatMap((v) => local(v.clone()).toArray()), 3)); return q; };
  if (sa && sb) {
    // contorna todos os balões e as obras desta parede, sem passar do teto, do chão nem do canto
    const t = A.trilha, ca = blocoDe({ x: sa.s, y: sa.y, w: a.w * u, h: a.h * u, no: a.no }, u), cb = b ? blocoDe({ x: sb.s, y: sb.y, w: b.w * q0!.papel.metros, h: b.h * q0!.papel.metros, no: b.no }, q0!.papel.metros) : { x: sb.s, y: sb.y, w: u, h: u }, centro = (r: Ret): Bloco => ({ x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2, w: r.x1 - r.x0, h: r.y1 - r.y0 });
    const blocos = [...vizinhos.flatMap((v) => v.retsEm(t, (c) => c !== a && c !== b)), ...A.obrasNaParede.filter((r) => ![ca, cb].some((c) => c.x + c.w / 2 > r.x0 && c.x - c.w / 2 < r.x1 && c.y + c.h / 2 > r.y0 && c.y - c.h / 2 < r.y1)) /* balão por cima da obra: ela não atrapalha */].map(centro), q = curvaEntre(ca, cb, blocos, u, { x0: -t.e, x1: t.d, y0: t.baixo - t.y, y1: t.alto - t.y }), longe = solto?.naObra ? sb.d + 0.012 : FORA + 0.006, na = (x: number, y: number, f = 1) => pontoDaTrilha(A.trilha, x, y, new THREE.Vector3(), FORA + 0.006 + (longe - FORA - 0.006) * f); // f: do balão (0) à ponta (1), que fica rente à pintura
    const ang = q.ang, ponta = Math.min(P, tamanhoDoFio(q.pts) * 0.6), fino = aparar(q.pts, ponta * 0.7);
    const faixa = (larg: number) => { const tri: THREE.Vector3[] = []; let ant: THREE.Vector3[] | null = null;
      for (let i = 0; i < fino.length; i++) { const [x, y] = fino[i], o = fino[Math.max(0, i - 1)], f = fino[Math.min(fino.length - 1, i + 1)], dx = f[0] - o[0], dy = f[1] - o[1], d = Math.hypot(dx, dy) || 1, ex = (-dy / d) * larg / 2, ey = (dx / d) * larg / 2, k = i / (fino.length - 1 || 1), par = [na(x + ex, y + ey, k), na(x - ex, y - ey, k)];
        if (ant) tri.push(ant[0], ant[1], par[0], par[0], ant[1], par[1]); ant = par; } return geoDe(tri); };
    if (escolhida) malha(faixa(11 * u), "#b8975e", 3, 0.75); malha(faixa(3 * u), cor, 4);
    malha(geoDe([na(q.x1, q.y1), ...[-0.45, 0.45].map((l) => na(q.x1 - Math.cos(ang + l) * ponta, q.y1 - Math.sin(ang + l) * ponta))]), cor, 4);
    q.pts.forEach(([x, y], i) => fio.push(na(x, y, i / (q.pts.length - 1 || 1))));
  } else { // paredes diferentes: sai por cima da ideia, sobe, atravessa perto do teto (nunca na altura do rosto) e desce na outra
    const nb = solto ? solto.n : q0!.papel.normal, chao = !!solto && nb.y > 0.5, fimNa = solto && naTrilha(A.trilha, pb, Infinity), dentroDe = (r: Ret, x: number, y: number) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1;
    // outra obra no meio do caminho: vai pelo alto, nunca por cima dela
    const tampa = !!fimNa && !!sa && A.obrasNaParede.some((r) => !dentroDe(r, fimNa.s, fimNa.y) && Array.from({ length: 24 }, (_, i) => i / 24).some((f) => dentroDe(r, sa.s + (fimNa.s - sa.s) * f, sa.y + (fimNa.y - sa.y) * f)));
    const perto = chao || (!!solto?.noAr && pa.distanceTo(pb) < 7) || (!!solto && pb.clone().sub(pa).dot(A.normal) < 1.2 && !tampa && (solto.naObra ? pa.distanceTo(pb) < 4.5 : nb.dot(A.normal) < 0.8 && pa.distanceTo(pb) < 3)); // arco curto, sem cruzar o caminho de quem passa
    const p0 = A.noMundo(a.x, a.y - a.h / 2 - 3).addScaledVector(A.normal, 0.015), p1 = solto ? pb.clone().addScaledVector(nb, 0.012) : q0!.papel.noMundo(b!.x, b!.y - b!.h / 2 - 6).addScaledVector(nb, 0.015), alto = Math.min(A.trilha.alto, solto ? Infinity : q0!.papel.trilha.alto) - 0.15;
    let c1 = new THREE.Vector3(), c2 = new THREE.Vector3();
    if (chao) { p0.copy(A.noMundo(a.x, a.y + a.h / 2 + 3)).addScaledVector(A.normal, 0.015); const h = Math.max(0.2, p0.y - p1.y); c1 = p0.clone().addScaledVector(A.normal, 0.05).setY(p0.y - h * 0.75); c2 = p1.clone().setY(p1.y + h * 0.3); } // chão: desce pela parede e só então avança
    else if (perto) { const lado = A.noMundo(a.x + 10, a.y).sub(A.noMundo(a.x - 10, a.y)).normalize(), v = pb.clone().sub(pa), dx = v.dot(lado), dy = v.y, t = Math.min(1, (a.w * u) / 2 / (Math.abs(dx) || 1e-6), (a.h * u) / 2 / (Math.abs(dy) || 1e-6)); // sai da borda do balão que olha para o alvo
      p0.copy(A.noMundo(a.x + (dx * t) / u, a.y - (dy * t) / u)).addScaledVector(A.normal, 0.015); const d = p0.distanceTo(p1), k = Math.hypot(dx, dy) || 1;
      c1 = p0.clone().addScaledVector(lado, (dx / k) * d * 0.3).addScaledVector(A.normal, d * 0.2); c1.y += (dy / k) * d * 0.3; c2 = p1.clone().addScaledVector(p0.clone().sub(p1).normalize(), d * 0.32).addScaledVector(nb, d * 0.12); } // chega de lado: de frente, a ponta em pé pareceria uma bola
    // o alto da curva fica em `alto`: cada ponta puxa para cima o tanto que falta (a curva chega a 3/4 do puxão)
    const puxa = (p: THREE.Vector3, n: THREE.Vector3) => p.clone().addScaledVector(n, 0.1).setY(p.y + Math.max(0.15, (alto - (p0.y + p1.y) / 2) / 0.75));
    const curva = new THREE.CubicBezierCurve3(local(p0.clone()), local(perto ? c1 : puxa(p0, A.normal)), local(perto ? c2 : puxa(p1, nb)), local(p1.clone())), fim = 1 - Math.min(0.2, corte / Math.max(0.01, 3 * curva.v2.distanceTo(curva.v3)));
    const haste = new THREE.CatmullRomCurve3(Array.from({ length: M + 1 }, (_, i) => curva.getPoint((i / M) * fim)));
    if (escolhida) malha(new THREE.TubeGeometry(haste, M, 5 * u, 8), "#b8975e", 3, 0.6); malha(new THREE.TubeGeometry(haste, M, 1.6 * u, 8), cor, 4);
    const cone = new THREE.ConeGeometry(P * 0.42, P, 14), t = curva.getTangent(1); cone.translate(0, -P / 2, 0); cone.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), t)); cone.translate(curva.v3.x, curva.v3.y, curva.v3.z); malha(cone, cor, 4);
    for (let i = 0; i <= M; i++) fio.push(sala.localToWorld(curva.getPoint(i / M)));
  }
  g.userData = { mapa: s.id, fio }; return g;
}
/** Seta que sai de uma obra ou de uma esfera: a mesma haste e a mesma ponta das outras, pelo ar. */
export function setaPeloAr(sala: THREE.Object3D, id: string, curva: THREE.CubicBezierCurve3, cor = "#2b2520", escolhida = false, u = 0.0055): THREE.Group {
  const g = new THREE.Group(), M = 48, P = 13 * u, [v0, v1, v2, v3] = [curva.v0, curva.v1, curva.v2, curva.v3].map((v) => sala.worldToLocal(v.clone())), c = new THREE.CubicBezierCurve3(v0, v1, v2, v3), fim = 1 - Math.min(0.2, (0.7 * P) / Math.max(0.01, 3 * v2.distanceTo(v3)));
  const malha = (geo: THREE.BufferGeometry, q: string, ordem: number, op = 1) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: q, toneMapped: false, transparent: true, opacity: op, depthWrite: false })); m.renderOrder = ordem; g.add(m); };
  const haste = new THREE.CatmullRomCurve3(Array.from({ length: M + 1 }, (_, i) => c.getPoint((i / M) * fim)));
  if (escolhida) malha(new THREE.TubeGeometry(haste, M, 5 * u, 8), "#b8975e", 3, 0.6); malha(new THREE.TubeGeometry(haste, M, 1.6 * u, 8), cor, 4);
  const cone = new THREE.ConeGeometry(P * 0.42, P, 14); cone.translate(0, -P / 2, 0); cone.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.getTangent(1))); cone.translate(v3.x, v3.y, v3.z); malha(cone, cor, 4);
  g.userData = { mapa: id, fio: Array.from({ length: M + 1 }, (_, i) => curva.getPoint(i / M)) }; return g;
}
export const descartarSeta = (g: THREE.Object3D) => { g.removeFromParent(); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }); };
