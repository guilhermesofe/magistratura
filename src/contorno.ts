// Contorno que o usuário desenha em volta da parte da obra que um número explica. É só desenho por cima da imagem (SVG): não mexe
// na peça 3D. Os raios na peça (parte cara) são só 4, ao SOLTAR o mouse; durante o traço não se calcula nada.
import * as THREE from "three";
export type P2 = [number, number]; export type P3 = [number, number, number];

/** Até max pontos, igualmente espaçados ao longo do traço (fechado). */
export function resumirTraco(pts: P2[], max = 48): P2[] {
  if (pts.length <= max) return pts;
  const ac = [0]; for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; ac.push(ac[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const out: P2[] = []; let j = 0;
  for (let k = 0; k < max; k++) { const d = (ac[pts.length] * k) / max; while (ac[j + 1] < d) j++;
    const a = pts[j], b = pts[(j + 1) % pts.length], t = (d - ac[j]) / (ac[j + 1] - ac[j] || 1); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return out;
}
/** Traço grande o bastante para ser um contorno (e não um clique). */
export const tracoValido = (pts: P2[]) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return pts.length > 4 && Math.max(...xs) - Math.min(...xs) > 10 && Math.max(...ys) - Math.min(...ys) > 10; };

export type Forma = "livre" | "redondo" | "quadrado" | "retangulo";
/** Forma pronta puxada de um canto (a) até o outro (b). Cada quina vai DUAS vezes: na curva suave de caminhoFechado, ponto repetido vira canto vivo
 *  (assim se guarda igual ao contorno livre, e o celular desenha sem mudar nada). */
export function formaPuxada(f: Exclude<Forma, "livre">, a: P2, b: P2): P2[] {
  let dx = b[0] - a[0], dy = b[1] - a[1];
  if (f !== "retangulo") { const l = Math.max(Math.abs(dx), Math.abs(dy)); dx = dx < 0 ? -l : l; dy = dy < 0 ? -l : l; }
  if (f === "redondo") return Array.from({ length: 32 }, (_, i): P2 => { const t = (i * Math.PI) / 16; return [a[0] + (dx / 2) * (1 + Math.cos(t)), a[1] + (dy / 2) * (1 + Math.sin(t))]; });
  return ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).flatMap(([x, y]): P2[] => { const q: P2 = [a[0] + dx * x, a[1] + dy * y]; return [q, [...q]]; });
}
/** Curva fechada e suave pelos pontos. */
export function caminhoFechado(p: P2[]): string {
  const m = (a: P2, b: P2) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  return `M ${m(p[p.length - 1], p[0])} ` + p.map((a, i) => `Q ${a[0].toFixed(1)} ${a[1].toFixed(1)} ${m(a, p[(i + 1) % p.length])}`).join(" ") + " Z";
}
/** Traço da tela → pontos presos à obra: num plano que encosta na peça (o do quadro, ou de frente para quem olha). */
export function prenderNaObra(pts: P2[], w: number, h: number, cam: THREE.PerspectiveCamera, obra: THREE.Object3D): P3[] | null {
  const ray = new THREE.Raycaster(), ndc = (p: P2) => new THREE.Vector2((p[0] / w) * 2 - 1, -(p[1] / h) * 2 + 1);
  const bate = (p: P2) => { ray.setFromCamera(ndc(p), cam); return ray.intersectObject(obra, true)[0]?.point.clone() ?? null; };
  const meio: P2 = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  const hits = [meio, ...[0, 1, 2].map((k) => { const q = pts[Math.floor((k * pts.length) / 3)]; return [meio[0] + (q[0] - meio[0]) * 0.8, meio[1] + (q[1] - meio[1]) * 0.8] as P2; })].map(bate).filter((x): x is THREE.Vector3 => !!x);
  if (!hits.length) return null;
  const frente = cam.getWorldDirection(new THREE.Vector3()).negate(); let plano = new THREE.Plane().setFromNormalAndCoplanarPoint(frente, hits[0]);
  if (hits.length >= 3) { const l = hits.slice(-3), p = new THREE.Plane().setFromCoplanarPoints(l[0], l[1], l[2]); if (p.normal.lengthSq() > 0.5 && Math.abs(p.normal.dot(frente)) > 0.7) plano = p; }
  const inv = obra.matrixWorld.clone().invert(), out: P3[] = [];
  for (const p of pts) { ray.setFromCamera(ndc(p), cam); const q = ray.ray.intersectPlane(plano, new THREE.Vector3()); if (!q) return null; q.applyMatrix4(inv); out.push([+q.x.toFixed(4), +q.y.toFixed(4), +q.z.toFixed(4)]); }
  return out;
}
/** Todos os contornos de um número: o primeiro (como sempre foi salvo) e os outros. */
export const contornosDe = (x?: { contorno?: P3[]; contornos?: P3[][] }): P3[][] => (x ? [x.contorno, ...(x.contornos ?? [])].filter((c): c is P3[] => !!c?.length) : []);
/** Lista de contornos → como se guarda. */
export const guardarContornos = (l: P3[][]): { contorno?: P3[]; contornos?: P3[][] } => ({ contorno: l[0], contornos: l.length > 1 ? l.slice(1) : undefined });
/** Sentido do desenho (sinal da área): todos no mesmo sentido, para dois contornos que se cruzam somarem. */
const area = (p: P2[]) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
const v = new THREE.Vector3();
/** Destaque: escurece o resto e deixa clara a parte contornada, com uma linha na cor da obra. Vários contornos: todos claros juntos. Sem contorno: some. */
export function pintarDestaque(svg: SVGSVGElement | null, contornos: P3[][], obra: THREE.Object3D | null, cam: THREE.Camera, w: number, h: number, cor: string) {
  if (!svg) return;
  let d = "";
  if (obra) for (const contorno of contornos) { const p: P2[] = []; for (const c of contorno) { v.set(...c); obra.localToWorld(v); v.project(cam); if (v.z >= 1) { p.length = 0; break; } p.push([(v.x * 0.5 + 0.5) * w, (-v.y * 0.5 + 0.5) * h]); } if (p.length) d += caminhoFechado(area(p) < 0 ? p.reverse() : p); }
  svg.style.opacity = d ? "1" : "0"; if (!d) return;
  const furo = svg.querySelector("mask path")!, linha = svg.querySelector("[data-linha]")!;
  if (linha.getAttribute("d") !== d) { furo.setAttribute("d", d); linha.setAttribute("d", d); } linha.setAttribute("stroke", cor);
}
