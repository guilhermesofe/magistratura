// DIREITO CIVIL: as ilhas de jardim DENTRO das salas (versão 2, 26/12): o piso recortado em curva, a borda de cobre, a água rasa, as pontes de laje, a nascente e a cascata.
// Medidas no chão em (x, s): s = metros a partir da entrada (z = -s).
import * as THREE from "three";
import type { Pedreiro, V3 } from "./pedreiro";
import type { Pecas } from "./salaModelo";

export type P2 = [number, number];
/** Contorno fechado com cantos arredondados: cada ponta é x, s e o raio da curva (raio grande = caminho que serpenteia). */
export function contorno(pts: [number, number, number][], gomos = 9): P2[] {
  const n = pts.length, r: P2[] = [];
  pts.forEach(([x, s, raio], i) => { const [ax, as] = pts[(i + n - 1) % n], [bx, bs] = pts[(i + 1) % n], a = Math.hypot(ax - x, as - s), b = Math.hypot(bx - x, bs - s), q = Math.min(raio, a * 0.49, b * 0.49); if (q < 0.02) { r.push([x, s]); return; }
    const A = [x + ((ax - x) * q) / a, s + ((as - s) * q) / a], B = [x + ((bx - x) * q) / b, s + ((bs - s) * q) / b]; for (let k = 0; k <= gomos; k++) { const t = k / gomos, u = 1 - t; r.push([u * u * A[0] + 2 * u * t * x + t * t * B[0], u * u * A[1] + 2 * u * t * s + t * t * B[1]]); } });
  return r;
}
export function dentroDe(c: P2[], x: number, s: number) { let d = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) { const [a, b] = c[i], [e, f] = c[j]; if (b > s !== f > s && x < ((e - a) * (s - b)) / (f - b) + a) d = !d; } return d; }
/** O ponto da borda mais perto, e a que distância. */
export function naBorda(c: P2[], x: number, s: number) {
  let r = { x, s, d: Infinity }; for (let i = 0; i < c.length; i++) { const [a, b] = c[i], [e, f] = c[(i + 1) % c.length], l = (e - a) ** 2 + (f - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (e - a) + (s - b) * (f - b)) / l)) : 0, X = a + t * (e - a), S = b + t * (f - b), d = Math.hypot(x - X, s - S); if (d < r.d) r = { x: X, s: S, d }; } return r;
}
/** Quem anda não entra na água: dentro do contorno ou colado nele. */
export const naAgua = (c: P2[], x: number, s: number, folga = 0.2) => dentroDe(c, x, s) || naBorda(c, x, s).d < folga;

/** Piso retangular com buracos de qualquer forma: fatias em s, com as mesmas placas de ponta a ponta. */
export function pisoRecortado(p: Pedreiro, mat: string, x0: number, x1: number, s0: number, s1: number, furos: P2[][], y = 0) {
  const cortes = [...new Set([s0, s1, ...furos.flat().map((q) => q[1]).filter((s) => s > s0 && s < s1)].map((s) => +s.toFixed(4)))].sort((a, b) => a - b), de: V3 = [0, y, 0];
  for (let i = 0; i + 1 < cortes.length; i++) { const a = cortes[i], b = cortes[i + 1], m = (a + b) / 2, l: [number, number][] = [];
    for (const c of furos) for (let k = 0; k < c.length; k++) { const [x, s] = c[k], [e, f] = c[(k + 1) % c.length]; if (s > m !== f > m) { const em = (q: number) => Math.min(x1, Math.max(x0, x + ((e - x) * (q - s)) / (f - s))); l.push([em(a), em(b)]); } }
    l.sort((q, w) => q[0] + q[1] - w[0] - w[1]); const v: [number, number][] = [[x0, x0], ...l, [x1, x1]];
    for (let k = 0; k + 1 < v.length; k += 2) { const [q, w] = [v[k], v[k + 1]], t: V3[] = [[q[0], y, -a], [w[0], y, -a], [w[1], y, -b], [q[1], y, -b]]; if (w[0] - q[0] < 1e-3 && w[1] - q[1] < 1e-3) continue; if (w[0] - q[0] < 1e-3) t.shift(); else if (w[1] - q[1] < 1e-3) t.pop(); p.poly(mat, t, [0, 1, 0], de); } }
}
/** A borda do jardim: filete de cobre em volta e a paredinha de pedra que desce até a água. alto(s): altura do piso ali. */
export function bordaDaIlha(p: Pedreiro, c: P2[], alto: (s: number) => number, fundo: number, larga = 0.085) {
  const n = c.length, giro = Math.sign(c.reduce((a, [x, s], i) => a + x * c[(i + 1) % n][1] - c[(i + 1) % n][0] * s, 0)), N = (i: number): P2 => { const a = c[(i + n) % n], b = c[(i + 1 + n) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(giro * (b[1] - a[1])) / l, (-giro * (b[0] - a[0])) / l]; };
  const fora = (i: number, q: number): P2 => { const a = N(i - 1), b = N(i), v = [a[0] + b[0], a[1] + b[1]], l = Math.max(0.6, (v[0] * v[0] + v[1] * v[1]) / 2); return [c[i % n][0] + (v[0] / l) * q, c[i % n][1] + (v[1] / l) * q]; };
  for (let i = 0; i < n; i++) { const a = c[i], b = c[(i + 1) % n]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) continue; const A = fora(i, larga), B = fora((i + 1) % n, larga), y = alto((a[1] + b[1]) / 2), t = y + 0.012, k = N(i), d: V3 = [-k[0], 0, k[1]], q = (e: P2, h: number): V3 => [e[0], h, -e[1]];
    p.poly("cobreLiso", [q(a, t), q(b, t), q(B, t), q(A, t)], [0, 1, 0]); p.poly("cobreLiso", [q(a, t), q(b, t), q(b, y - 0.05), q(a, y - 0.05)], d); p.poly("cobreLiso", [q(A, t), q(B, t), q(B, y - 0.01), q(A, y - 0.01)], [-d[0], 0, -d[2]]); p.poly("bloco", [q(a, y - 0.05), q(b, y - 0.05), q(b, fundo), q(a, fundo)], d); }
}
/** Ponte de lajes soltas sobre a água, de xa a xb: três pedras grandes com frestas e um filete de cobre em cada beira. */
export function ponteDeLajes(p: Pedreiro, xa: number, xb: number, s0: number, s1: number, y = 0, n = 3) {
  const w = (xb - xa) / n; for (let k = 0; k < n; k++) { const a = xa + k * w + (k ? 0.035 : 0), b = xa + (k + 1) * w - (k < n - 1 ? 0.035 : 0); p.caixa("piso", a, b, y - 0.16, y + 0.016, -s1 + 0.05, -s0 - 0.05, k + 3); for (const s of [s0, s1 - 0.05]) p.caixa("cobreLiso", a, b, y - 0.12, y + 0.02, -s - 0.05, -s); }
}
/** Véu de água que cai: sai deitado da beira e cai em curva. rumo: para onde cai (rad, 0 = para a entrada). */
export function veuDagua(g: THREE.Object3D, mats: Pecas, [x, y, z]: V3, largo: number, cai: number, rumo: number, salto = 0.16) {
  const N = 14, M = 6, geo = new THREE.PlaneGeometry(1, 1, M, N), P = geo.getAttribute("position"), U = geo.getAttribute("uv");
  for (let i = 0; i < P.count; i++) { const u = U.getX(i) - 0.5, t = 1 - U.getY(i), q = t < 0.15 ? 0 : (t - 0.15) / 0.85, onda = 0.018 * Math.sin(u * 17 + t * 3); P.setXYZ(i, u * largo * (1 - 0.14 * q), -cai * q * q + 0.004, -0.1 + salto * Math.min(1, t * 1.6) + 0.05 * q + onda * q); }
  geo.computeVertexNormals(); const m = new THREE.Mesh(geo, mats.queda as THREE.Material); m.position.set(x, y, z); m.rotation.y = rumo; m.name = "queda"; m.renderOrder = 2; g.add(m);
}
/** A água caindo: fios finos que descem sem parar, quase transparentes, com brilho branco leve. Sem gotas soltas. */
export function aguaCaindo(tempo: { value: number }) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { tempo }, vertexShader: "varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float tempo; varying vec2 q; float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float m(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main() { float d = sqrt(clamp(1.0 - q.y, 0.0, 1.0)), t = mod(tempo, 512.0), a = m(vec2(q.x * 26.0, d * 3.0 - t * 2.2)), b = m(vec2(q.x * 61.0 + 7.0, d * 5.0 - t * 3.1)), f = a * 0.6 + b * 0.4, beira = smoothstep(0.0, 0.10, q.x) * smoothstep(1.0, 0.90, q.x);
  float branco = smoothstep(0.42, 0.85, f) * (0.45 + 0.55 * d) + 0.35 * smoothstep(0.86, 1.0, d); gl_FragColor = vec4(mix(vec3(0.62, 0.68, 0.62), vec3(0.97, 0.98, 0.96), branco), (0.20 + 0.62 * branco) * beira);
  #include <colorspace_fragment>
}` });
}
