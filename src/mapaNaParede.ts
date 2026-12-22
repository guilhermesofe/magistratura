// O mapa mental na parede da galeria: acha a parede no clique e faz um "papel" que acompanha a curva dela, sem esticar e sem entrar
// em canto, chão ou teto.
import * as THREE from "three";
import { bancoDeAdesivos, figura } from "./adesivos";
import { adesivosDoMapa, arranjar, desenhar, fontesDoMapa, limites, medirNaTela, type MapaMental } from "./mapaMental";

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
/** Papel de w × h (m) colado na parede em volta do ponto p (medidas da sala). Se não couber, encolhe por igual. */
export function papelNaParede(sala: THREE.Object3D, pl: THREE.Vector3, nl: THREE.Vector3, w: number, h: number, ignora: Set<THREE.Object3D>) {
  sala.updateWorldMatrix(true, true);
  const p = sala.localToWorld(pl.clone()), n = nl.clone().transformDirection(sala.matrixWorld).setY(0).normalize();
  const ray = new THREE.Raycaster(p.clone().addScaledVector(n, 0.15), new THREE.Vector3(0, 1, 0), 0, 8), teto = solido(ray, sala, ignora), baixo = 0.2, alto = pl.y + (teto ? teto.dist : 2) - 0.12; // do chão ao teto, com folga
  const esq = andar(sala, p, n, -1, w, ignora), dir = andar(sala, p, n, 1, w, ignora), trilha = [...esq.reverse(), { p, n }, ...dir], e = esq.length * PASSO, d = dir.length * PASSO;
  const k = Math.min(1, (e + d) / w, (alto - baixo) / h), W = Math.max(0.2, w * k), Hh = h * k, ini = Math.min(Math.max(-W / 2, -e), d - W);
  const y = Math.min(alto - Hh / 2, Math.max(baixo + Hh / 2, pl.y)) - pl.y, N = Math.max(8, Math.ceil(W / 0.1)), pos: number[] = [], uv: number[] = [], idx: number[] = [], v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const s = Math.min(trilha.length - 1, Math.max(0, (ini + (W * i) / N + e) / PASSO)), a = Math.floor(s), b = Math.min(trilha.length - 1, a + 1), f = s - a;
    for (const j of [0, 1]) { v.lerpVectors(trilha[a].p, trilha[b].p, f).addScaledVector(trilha[a].n, FORA * (1 - f)).addScaledVector(trilha[b].n, FORA * f); v.y += y + (j - 0.5) * Hh; sala.worldToLocal(v); pos.push(v.x, v.y, v.z); uv.push(i / N, j); }
    if (i < N) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
  return { geo: g, k };
}

const imagens = new Map<string, Promise<HTMLImageElement>>();
export async function figurasDoMapa(ids: string[]) {
  const m = new Map<string, HTMLImageElement>(); if (!ids.length) return m; const banco = await bancoDeAdesivos();
  await Promise.all(ids.map(async (s) => { const x = banco.find((q) => q.i === s); if (!x) return; if (!imagens.has(s)) imagens.set(s, (async () => { const i = new Image(); i.src = figura(x, 160); await i.decode(); return i; })()); m.set(s, await imagens.get(s)!); })); return m;
}
/** O mapa pronto para entrar na sala. */
export async function mapaNaSala(sala: THREE.Object3D, m: MapaMental, ignora: Set<THREE.Object3D>) {
  await fontesDoMapa(); const figs = await figurasDoMapa(adesivosDoMapa(m.raiz)).catch(() => new Map<string, HTMLImageElement>());
  const cs = arranjar(m.raiz, medirNaTela), l = limites(cs), q = Math.min(2.5, 4096 / Math.max(l.w, l.h)), c = document.createElement("canvas"); c.width = Math.ceil(l.w * q); c.height = Math.ceil(l.h * q);
  const cx = c.getContext("2d")!; cx.scale(q, q); cx.translate(-l.x0, -l.y0); desenhar(cx, cs, figs);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const { geo } = papelNaParede(sala, new THREE.Vector3(...m.p), new THREE.Vector3(...m.n), l.w * m.m, l.h * m.m, ignora);
  const o = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  o.userData.mapa = m.id; o.renderOrder = 2; return o;
}
export const descartarMapa = (o: THREE.Mesh) => { o.removeFromParent(); o.geometry.dispose(); const mt = o.material as THREE.MeshBasicMaterial; mt.map?.dispose(); mt.dispose(); };
