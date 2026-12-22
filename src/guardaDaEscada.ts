// Guarda-corpo e corrimão da escada das galerias (22/12, pedido do usuário): vidro curvo na chegada, friso de latão em todas as bordas
// e corrimão redondo preso ao lado. Contas: x = distância do eixo da escada; d = metros descidos a partir da borda de cima.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ESCADA } from "./salasForma";

export const GUARDA = { ALTURA: 0.97, RAIO: 0.6, CANTO: 0.24, FORA: 0.03 };
/** O caminho do vidro visto de cima: abre para fora em curva na chegada (sem passar da borda da escada) e segue reto até a parede. */
export function caminhoDoVidro(): [number, number][] {
  const { RAIO: R, FORA } = GUARDA, x = ESCADA.W / 2 + FORA, p: [number, number][] = [];
  for (let k = 0; k <= 20; k++) { const a = (k / 20) * Math.PI / 2; p.push([x + R - R * Math.sin(a), R - R * Math.cos(a)]); }
  for (let k = 1; k <= 12; k++) p.push([x, R + (k / 12) * (ESCADA.RUN - R)]);
  return p;
}
const CURVA = caminhoDoVidro().slice(0, 21);
/** Quem anda bate na parte curva do vidro? (a parte reta já tem a sua conta) */
export const naCurvaDoVidro = (x: number, d: number, folga = 0.28) => CURVA.some(([a, b]) => Math.hypot(Math.abs(x) - a, d - b) < folga);

const tubo = (pts: THREE.Vector3[], raio: number, passos = pts.length * 2) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "centripetal"), passos, raio, 10);
const bola = (p: THREE.Vector3, r: number) => new THREE.SphereGeometry(r, 12, 8).translate(p.x, p.y, p.z);
let brilho: THREE.CanvasTexture | null = null;
/** Reflexos claros e inclinados, bem leves: é o que deixa o vidro à vista sem pesar. */
function reflexos() {
  if (brilho) return brilho;
  const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d")!; x.fillStyle = "rgb(78,78,78)"; x.fillRect(0, 0, 256, 128);
  for (const [a, l, f] of [[30, 34, 0.42], [78, 10, 0.3], [170, 52, 0.26]]) for (const dx of [-256, 0, 256]) {
    const g = x.createLinearGradient(a + dx, 0, a + dx + l, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, `rgba(255,255,255,${f})`); g.addColorStop(1, "rgba(255,255,255,0)");
    x.save(); x.transform(1, 0, -0.5, 1, 32, 0); x.fillStyle = g; x.fillRect(a + dx, 0, l, 128); x.restore(); }
  brilho = new THREE.CanvasTexture(c); brilho.wrapS = THREE.RepeatWrapping; return brilho;
}
export const vidroCurvo = () => new THREE.MeshBasicMaterial({ color: 0xd3e6e6, alphaMap: reflexos(), transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide });

/** Um lance: os dois lados. zT = borda de cima; s = para onde desce (-1 fundo, +1 frente). */
export function guardaDaEscada(zT: number, s: number, latao: THREE.Material, vidro: THREE.Material): THREE.Group {
  const { W, RUN, D } = ESCADA, { ALTURA: H, CANTO: c } = GUARDA, g = new THREE.Group(), metal: THREE.BufferGeometry[] = [], base = caminhoDoVidro();
  const u: number[] = [0]; base.forEach((p, i) => { if (i) u.push(u[i - 1] + Math.hypot(p[0] - base[i - 1][0], p[1] - base[i - 1][1])); });
  const total = u[u.length - 1], em = (v: number): [number, number] => { let i = 1; while (i < u.length - 1 && u[i] < v) i++; const f = (v - u[i - 1]) / (u[i] - u[i - 1]); return [base[i - 1][0] + (base[i][0] - base[i - 1][0]) * f, base[i - 1][1] + (base[i][1] - base[i - 1][1]) * f]; };
  const topo = (v: number) => (v >= c ? H : H - c + Math.sqrt(Math.max(0, c * c - (c - v) * (c - v)))); // canto de cima arredondado
  for (const sx of [-1, 1]) {
    const P = (v: number, y: number) => { const [x, d] = em(v); return new THREE.Vector3(sx * x, y, zT + s * d); };
    // vidro: uma folha só, que acompanha a curva
    const us = [...Array.from({ length: 11 }, (_, k) => c * (1 - Math.cos((k / 10) * Math.PI / 2))), ...Array.from({ length: 34 }, (_, k) => c + ((k + 1) / 34) * (total - c))];
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    us.forEach((v, i) => { for (const y of [0.02, topo(v)]) { pos.push(...P(v, y).toArray()); uv.push(v / 1.9, y / H); } if (i) { const a = i * 2; idx.push(a - 2, a, a - 1, a, a + 1, a - 1); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const folha = new THREE.Mesh(geo, vidro); folha.renderOrder = 1; g.add(folha);
    // frisos: em cima (sobe do chão, dobra no canto e corre até a parede), embaixo, na parede e nas emendas do vidro
    metal.push(tubo([P(0, 0), P(0, (H - c) / 2), ...us.map((v) => P(v, topo(v)))], 0.022, 110), tubo(us.map((v) => P(v, 0.018)), 0.018, 80), tubo([P(total, 0), P(total, H)], 0.012, 1));
    for (let k = 1; k <= 3; k++) { const v = 0.94 + ((total - 0.94) * k) / 4; metal.push(tubo([P(v, 0), P(v, H)], 0.007, 1)); }
    metal.push(tubo([P(0.94, 0), P(0.94, H)], 0.007, 1));
    // corrimão da descida: sai do vidro em curva, acompanha os degraus e volta para a parede no fim
    const xf = W / 2 + 0.02, xc = W / 2 - 0.07, alt = (d: number) => 0.9 - (Math.min(d, RUN) / RUN) * D, Q = (x: number, d: number, y = alt(d)) => new THREE.Vector3(sx * x, y, zT + s * d), d0 = GUARDA.RAIO + 0.06, d1 = RUN + 0.3;
    metal.push(tubo([Q(xf, d0), Q(xf - 0.045, d0 + 0.008), Q(xc, d0 + 0.07), ...Array.from({ length: 10 }, (_, k) => Q(xc, d0 + 0.2 + (k / 9) * (RUN - d0 - 0.35))), Q(xc, RUN + 0.02), Q(xc, d1 - 0.07), Q(xf - 0.045, d1 - 0.008), Q(xf, d1)], 0.021, 90));
    for (let k = 0; k < 5; k++) { const d = d0 + 0.45 + (k * (RUN - d0 - 0.75)) / 4, y = alt(d); metal.push(tubo([Q(xc, d, y - 0.015), Q(xc, d, y - 0.06), Q(xc + 0.03, d, y - 0.085), Q(xf, d, y - 0.085)], 0.008, 8), bola(Q(W / 2 - 0.004, d, y - 0.085), 0.02)); }
  }
  const m = new THREE.Mesh(mergeGeometries(metal.map((q) => { const n = q.index ? q.toNonIndexed() : q; if (n !== q) q.dispose(); return n; })), latao); m.castShadow = true; g.add(m);
  return g;
}
