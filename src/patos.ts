/** OS PATOS (27/12, usuário: "patos adoram água", "não quero pato de pet"): moram na água das salas de Direito Civil. Nadam entre os canteiros, boiam, mergulham a cabeça para comer e vêm para perto de quem chega à beira.
 *  O lago é medido na própria sala: só conta a água vista de cima, sem pedra, planta nem ponte no caminho. */
import * as THREE from "three";
import { formaDe } from "./bichoForma";
import { cabecaDe, pele, porRabo } from "./companheiro";
/** Pontos de água livre em grade de PASSO metros, no sistema da sala. */
export const PASSO = 0.3;
export type Lago = { y: number; casas: Set<string>; pontos: [number, number][] };
const chave = (x: number, z: number) => `${Math.round(x / PASSO)},${Math.round(z / PASSO)}`;
export const temAgua = (l: Lago, x: number, z: number) => l.casas.has(chave(x, z));
/** Da água vista de cima fica o maior pedaço inteiro, longe das beiras (o pato não encosta em pedra). */
export function aguaLivre(y: number, molhado: [number, number][]): Lago | null {
  const todas = new Set(molhado.map(([i, j]) => `${i},${j}`)), folga = molhado.filter(([i, j]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => todas.has(`${i + a},${j + b}`))), livres = new Set(folga.map(([i, j]) => `${i},${j}`)); let maior: [number, number][] = [];
  for (const c of folga) { if (!livres.delete(`${c[0]},${c[1]}`)) continue; const l = [c]; for (let k = 0; k < l.length; k++) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q: [number, number] = [l[k][0] + a, l[k][1] + b]; if (livres.delete(`${q[0]},${q[1]}`)) l.push(q); } if (l.length > maior.length) maior = l; }
  return maior.length < 14 ? null : { y, casas: new Set(maior.map(([i, j]) => `${i},${j}`)), pontos: maior.map(([i, j]) => [i * PASSO, j * PASSO]) };
}
/** A água já medida de cada sala (z:x0:x1, em casas de PASSO), para os patos estarem lá desde a chegada. Mexeu nos canteiros? Apague a linha da sala: ela volta a ser medida ao vivo, e window.__patos[k].lago dá os números novos. */
export const LAGOS: Record<string, [number, string][]> = {
  nascimento: [[-0.13, "-84:-19:-12 -83:-19:-13 -82:-19:-12"], [-0.13, "-26:10:18 -25:10:18 -24:10:17 -23:10:16 -22:10:16 -21:10:16 -20:10:15 -19:10:14 -18:10:14 -17:10:15 -16:10:15 -15:10:14 -14:10:14 -13:10:15 -12:10:15 -11:10:15 -10:10:14 -9:10:14 -8:10:13 -7:10:13 -6:10:13 -5:10:14 -4:10:14"]],
  capacidade: [[-0.13, "-17:11:16 -16:11:15 -15:11:14 -14:11:15 -13:11:15 -12:11:14 -11:11:14 -10:11:13 -9:11:14 -8:10:13 -7:10:13 -6:10:13 -5:10:13 -4:10:14"], [0.47, "-48:11:11 -47:10:11 -46:10:10 -45:10:10 -44:10:11 -43:10:12 -42:10:11 -41:11:12 -40:12:13 -39:12:15 -38:12:13 -38:15:18 -37:12:12 -37:16:19"]] };
export const lagosDe = (est: string): Lago[] => (LAGOS[est] ?? []).map(([y, t]) => { const l = t.split(" ").flatMap((q) => { const [z, a, b] = q.split(":").map(Number); return Array.from({ length: b - a + 1 }, (_, k): [number, number] => [a + k, z]); }); return { y, casas: new Set(l.map(([i, j]) => `${i},${j}`)), pontos: l.map(([i, j]): [number, number] => [i * PASSO, j * PASSO]) }; });
/** Um pato na água, sem desenho (testado em patos.test.ts). */
export class Nado {
  x: number; z: number; rumo: number; v = 0; remada = 0; /** 0 a 1: cabeça dentro d'água */ mergulho = 0; estado: "nada" | "boia" | "come" = "boia"; private alvo: [number, number] | null = null; private falta: number; private preso = 0;
  constructor(private l: Lago, private ac: () => number, private bando: Nado[]) { let q = l.pontos[Math.floor(ac() * l.pontos.length)]; for (let k = 0; k < 30 && bando.some((o) => Math.hypot(o.x - q[0], o.z - q[1]) < 0.7); k++) q = l.pontos[Math.floor(ac() * l.pontos.length)]; [this.x, this.z] = q; this.rumo = ac() * 6.283; this.falta = 1 + ac() * 4; bando.push(this); }
  private reto(x: number, z: number) { const n = Math.ceil(Math.hypot(x - this.x, z - this.z) / 0.12); for (let k = 1; k <= n; k++) if (!temAgua(this.l, this.x + ((x - this.x) * k) / n, this.z + ((z - this.z) * k) / n)) return false; return true; }
  private escolhe(olho: { x: number; z: number }) { let nota = -1e9; this.alvo = null; const visita = Math.hypot(olho.x - this.x, olho.z - this.z) < 7 && this.ac() < 0.6;
    for (let k = 0; k < 16; k++) { const q = this.l.pontos[Math.floor(this.ac() * this.l.pontos.length)], d = Math.hypot(q[0] - this.x, q[1] - this.z); if (d < 0.5 || d > 4 || this.bando.some((o) => o !== this && Math.hypot(o.x - q[0], o.z - q[1]) < 0.75) || !this.reto(q[0], q[1])) continue; const n = this.ac() - (visita ? Math.hypot(olho.x - q[0], olho.z - q[1]) * 1.2 : 0) - Math.min(...this.bando.map((o) => (o === this ? 9 : Math.hypot(o.x - q[0], o.z - q[1])))) * 0.12; if (n > nota) { nota = n; this.alvo = q; } } }
  anda(dt: number, olho: { x: number; z: number }) { this.falta -= dt; let quer = 0, vira = 0;
    if (this.estado === "nada") { if (!this.alvo || Math.hypot(this.alvo[0] - this.x, this.alvo[1] - this.z) < 0.2 || this.preso > 1.5) { this.alvo = null; this.preso = 0; const s = this.ac(); this.estado = s < 0.3 ? "come" : s < 0.75 ? "boia" : "nada"; this.falta = this.estado === "come" ? 2.5 + this.ac() * 2 : 2 + this.ac() * 5; if (this.estado === "nada") this.escolhe(olho); }
      else { const f = Math.atan2(-(this.alvo[1] - this.z), this.alvo[0] - this.x) - this.rumo, g = Math.atan2(Math.sin(f), Math.cos(f)); vira = Math.sign(g) * Math.min(Math.abs(g), dt * 1.5); quer = 0.3 * Math.max(0, Math.cos(g)) ** 2; if (this.bando.some((o) => o !== this && Math.hypot(o.x - this.x, o.z - this.z) < 0.6 && (o.x - this.x) * Math.cos(this.rumo) - (o.z - this.z) * Math.sin(this.rumo) > 0)) { quer = 0; this.preso += dt; } } }
    else { if (this.estado === "boia") vira = dt * 0.12 * Math.sin(this.falta * 0.8); if (this.falta <= 0 && this.mergulho < 0.02) { this.estado = "nada"; this.escolhe(olho); } }
    this.mergulho = Math.max(0, Math.min(1, this.mergulho + dt * (this.estado === "come" && this.falta > 0.6 ? 1.8 : -1.8))); this.rumo += vira; this.v += Math.max(-0.5 * dt, Math.min(0.3 * dt, quer - this.v));
    const x = this.x + Math.cos(this.rumo) * this.v * dt, z = this.z - Math.sin(this.rumo) * this.v * dt; if (temAgua(this.l, x, z)) { this.x = x; this.z = z; } else { this.v = 0; this.preso += dt; } this.remada += (this.v * 1.6 + Math.abs(vira / (dt || 1)) * 0.12) * dt; }
}
/** O risco que o pato deixa na água: dois fios que se abrem atrás dele e anéis quando mergulha a cabeça. */
const esteira = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { v: { value: 0 }, t: { value: 0 }, m: { value: 0 }, luz: { value: new THREE.Color(1, 1, 1) } }, vertexShader: "varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform float v, t, m; uniform vec3 luz; varying vec2 p;
void main(){ float tras = 0.22 - p.x, abre = 0.10 + max(tras, 0.0) * 0.33, d = abs(abs(p.y) - abre), fio = smoothstep(0.05 + 0.03 * tras, 0.0, d) * smoothstep(-0.05, 0.12, tras) * smoothstep(1.5, 0.2, tras) * (0.6 + 0.4 * sin(tras * 26.0 + t * 7.0)) * v;
  float r = length((p - vec2(0.42, 0.0) * step(0.02, m)) * vec2(1.0, 1.0)), a = max(m, 0.22 * (1.0 - v)), anel = pow(0.5 + 0.5 * sin(r * 34.0 - t * 5.0), 4.0) * smoothstep(0.62, 0.2, r) * smoothstep(0.08, 0.2, r) * a;
  gl_FragColor = vec4(luz * vec3(0.95, 0.98, 1.0), 0.42 * fio + 0.26 * anel);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
const TAM = 0.5, /** quanto do pato fica dentro d'água, em comprimentos dele */ CALADO = 0.2;
export type Patos = { anda: (dt: number, olho: THREE.Vector3) => void; nados: Nado[] };
/** olho: em qualquer sistema do mundo; os patos vivem no da sala. */
export async function porPatos(g: THREE.Object3D, l: Lago, luz: THREE.Color, semente: number): Promise<Patos> {
  let s = semente * 7919 + 13; const ac = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, f = await formaDe("pato"), n = Math.max(1, Math.min(3, Math.round(l.pontos.length / 26))), bando: Nado[] = [], chao = new THREE.PlaneGeometry(2.6, 1.9).rotateX(-Math.PI / 2), E = new THREE.Vector3();
  const todos = Array.from({ length: n }, (_, k) => { const jeito = { nuca: [0.22, 0.5, 0.2, 0.98, 0.07] as [number, number, number, number, number], rabo: -0.4 }, m = (cabecaDe(f, jeito.nuca), porRabo(f, f.geo, jeito.rabo, true), pele(f, jeito)), c = new THREE.Mesh(f.geo, m), e = new THREE.Mesh(chao, esteira()), o = new THREE.Group(), tam = TAM * (1 - 0.09 * k); c.scale.setScalar(tam); c.position.y = -CALADO * tam; c.frustumCulled = false; e.scale.setScalar(tam); e.position.y = 0.006; e.renderOrder = 3; for (const x of [c, e]) x.raycast = () => {}; m.uniforms.luz.value.copy(luz); (e.material.uniforms.luz.value as THREE.Color).copy(luz); m.uniforms.pes.value.set(0.12, -0.12, -9, 1e-3); o.add(c, e); o.name = "pato"; g.add(o); return { c, e, o, m, nado: new Nado(l, ac, bando), fase: ac() * 9, olha: new THREE.Vector2() }; });
  let tempo = 0; return { nados: bando, anda: (dt, olho) => { tempo += dt; g.worldToLocal(E.copy(olho));
    for (const q of todos) { const p = q.nado, u = q.m.uniforms, t = tempo + q.fase; p.anda(dt, E); q.o.position.set(p.x, l.y + 0.006 * Math.sin(t * 1.9), p.z); q.o.rotation.y = p.rumo; q.c.rotation.x = 0.03 * Math.sin(t * 1.3) + 0.04 * Math.sin(p.remada * 12) * Math.min(1, p.v * 4);
      const a = f.trechos.anda!, k = (p.remada * a[1]) % a[1], i = Math.floor(k), dx = E.x - p.x, dz = E.z - p.z, c = Math.cos(p.rumo), s_ = Math.sin(p.rumo), lado = Math.atan2(-(s_ * dx + c * dz), c * dx - s_ * dz), vê = Math.hypot(dx, dz) < 6 && Math.abs(lado) < 2 && Math.sin(t * 0.4) > -0.5; u.a.value.set(a[0] + i, a[0] + ((i + 1) % a[1]), k - i);
      q.olha.x += ((p.mergulho > 0.05 ? 0 : vê ? Math.max(-1, Math.min(1, lado)) : 0.4 * Math.sin(t * 0.7)) - q.olha.x) * Math.min(1, dt * 3); u.olha.value.set(q.olha.x, -1.25 * p.mergulho + 0.08 * p.mergulho * Math.sin(t * 15), 0); u.corpo.value.x = -0.32 * p.mergulho + 0.02 * Math.sin(t * 1.6); u.rabo.value = (p.estado === "come" ? 0.5 : 0.12) * Math.sin(t * (p.estado === "come" ? 16 : 5)) * (Math.sin(t * 0.6) > 0.3 ? 1 : 0.2);
      const w = q.e.material.uniforms; w.v.value = Math.min(1, p.v / 0.28); w.t.value = t; w.m.value = p.mergulho; } } };
}
