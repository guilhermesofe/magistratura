/** AS ABERTURAS PARA FORA de cada sala (usuário, 28/12: "qualquer uma que é para o lado externo dá"): por elas entram e saem pássaros e borboletas.
 *  Só vão sem vidro. As de vidro (vidro, noturna, shed, janelas do cânion e do jardim) ficam fechadas: os bichos passam do lado de fora. Medidas no sistema da sala. */
import * as THREE from "three";
import type { Vao } from "./bichos";
import { claraboia, dentroDaPlanta, ehForma } from "./salasForma";
export type Abertura = { /** no teto: onde é furado, e a que altura está o céu */ t: "teto"; furo: (x: number, z: number) => boolean; caixa: [number, number, number, number]; y: number; forro: number } | { /** na parede: o meio dela, a meia-largura, de que altura a que altura, e para que lado é fora */ t: "parede"; x: number; z: number; meia: number; y0: number; y1: number; fora: [number, number]; longe: number };
const reta = (x0: number, x1: number, z0: number, z1: number, forro: number, y: number): Abertura => ({ t: "teto", furo: (x, z) => x > x0 && x < x1 && z < z0 && z > z1, caixa: [x0, x1, z0, z1], y, forro });
const ALT = 4.2, TETO = 4.55; // pé-direito das salas claras (forro baixo e teto cheio)
/** C: comprimento; L: largura. */
export function aberturasDe(est: string, L: number, C: number): Abertura[] {
  if (ehForma(est)) { const { furo, poco } = claraboia(est); if (!furo.length) return []; const xs = furo.map((p) => p[0]), zs = furo.map((p) => p[1]); return [{ t: "teto", furo: (x, z) => dentroDaPlanta(furo, x, z, 0.24), caixa: [Math.min(...xs), Math.max(...xs), Math.max(...zs), Math.min(...zs)], y: TETO + poco, forro: TETO }]; }
  switch (est) {
    case "onda": { const cx = (u: number) => 0.24 * L * Math.cos(Math.PI * 1.45 * u + 0.15), meia = (u: number) => (0.45 + 1.45 * Math.sin(Math.PI * u) ** 0.6) / 2; return [{ t: "teto", furo: (x, z) => { const u = (-0.5 - z) / (C - 1); return u > 0.08 && u < 0.92 && Math.abs(x - cx(u)) < meia(u) - 0.25; }, caixa: [-L / 2, L / 2, -0.5, -C + 0.5], y: TETO + 1.5, forro: TETO }]; }
    // Constitucional
    case "claraboia": return [reta(-1.2, 1.2, -0.6, -C + 0.6, ALT, ALT + 0.7)];
    case "zenital": return [reta(-1.5, 1.5, -C / 2 + 1.5, -C / 2 - 1.5, TETO, TETO + 0.8)];
    case "oculo": return [{ t: "teto", furo: (x, z) => Math.hypot(x, z + C / 2) < 1.35, caixa: [-1.35, 1.35, -C / 2 + 1.35, -C / 2 - 1.35], y: TETO + 0.9, forro: TETO }];
    case "janelas": { const l: Abertura[] = []; for (let z = -2; z > -C + 1; z -= 4.5) for (const s of [-1, 1]) l.push({ t: "parede", x: (s * L) / 2, z, meia: 0.35, y0: 1.75, y1: 2.45, fora: [s, 0], longe: 7 }); return l; }
    case "fenda": return [{ t: "parede", x: 0, z: -C, meia: L / 2 - 1.3, y0: 1.35, y1: 1.85, fora: [0, -1], longe: 8 }];
    case "oceano": return [{ t: "parede", x: 0, z: -C, meia: L / 2 - 0.6, y0: 1, y1: 3.6, fora: [0, -1], longe: 9 }];
    // Tributário
    case "fortaleza": return [-1, 1].map((s) => reta(Math.min(s * 4.5, s * 7.2), Math.max(s * 4.5, s * 7.2), -0.8, -C + 0.8, 10.3, 12.5));
    case "nascente": return [reta(-2, 1.6, -1, -C + 1.5, 9.5, 10.15)];
    case "patio": return [reta(4.05, 6.7, -0.8, -C + 0.8, 7, 8.35)];
    case "canais": return [[-1, -7.6], [1, -7.6], [1, -14.8], [1, -22], [-1, -22]].map(([s, z]) => reta(Math.min(s * 4.15, s * 6.6), Math.max(s * 4.15, s * 6.6), z + 0.75, z - 0.75, 6, 7.25));
    case "portico": return [-1, 1].map((s) => reta(Math.min(s * 5, s * 7.7), Math.max(s * 5, s * 7.7), -0.8, -C + 0.8, 7.8, 9.15));
    case "espera": return [reta(-2, 2, -0.8, -C + 0.8, 6.5, 7.45)];
    case "recinto": return [reta(-2.1, 2.1, -9.2, -13.4, 8.4, 9.95)];
    case "vozes": return [reta(-0.24, 0.24, -1, -C + 1, 7.25, 8.75), ...[-1, 1].map((s) => reta(s * 2.94 - 0.24, s * 2.94 + 0.24, -1, -C + 1, 7.25, 8.75))];
    case "incidencia": { const z = -11.3, rz = z + (7.5 * -0.4981) / 0.865; return [{ t: "teto", furo: (x, w) => Math.max(Math.abs(x), Math.abs(w - z)) < 2.58 && Math.max(Math.abs(x), Math.abs(w - z)) > 2.2, caixa: [-2.6, 2.6, z + 2.6, z - 2.6], y: 9.45, forro: 8.6 }, { t: "parede", x: 7.5, z: rz, meia: 0.35, y0: 1.2, y1: 4.4, fora: [1, 0], longe: 0.66 }]; }
    case "solidariedade": return [reta(-2, 2, -1.4, -C + 0.8, 8, 9.35)];
    // Civil
    case "nascimento": return [reta(-2.9, 2.9, -14.8, -20.2, 12.4, 14.6), reta(5.8, 9.6, -1.5, -C + 1.5, 12.2, 15), reta(-11.6, -9.6, -15.4, -20.5, 12.4, 14.5)];
    case "capacidade": return [6.75, 17.25, 27.5].map((c) => reta(-3.3, 3.3, -c + 2.1, -c - 2.1, 12.5, 13.95));
  }
  return [];
}
/** Os caminhos de voo por essas aberturas: de cada uma, até quatro pontos por onde dá para passar. */
export function vaosDe(l: Abertura[], livre: (x: number, z: number) => boolean, chao: (x: number, z: number) => number, /** nada no caminho (viga, luminária, vidro)? */ passa: (a: THREE.Vector3, b: THREE.Vector3) => boolean = () => true): Vao[] {
  const r: Vao[] = []; for (const a of l) {
    if (a.t === "parede") { const [fx, fz] = a.fora; let d = 0.7; while (d < 2.2 && !livre(a.x - fx * d, a.z - fz * d)) d += 0.2; if (d >= 2.2) continue;
      const ym = (a.y0 + a.y1) / 2, v: Vao = { dentro: new THREE.Vector3(a.x - fx * d, ym, a.z - fz * d), fora: new THREE.Vector3(a.x + fx * a.longe, ym + Math.min(1.2, a.longe * 0.15), a.z + fz * a.longe), meio: new THREE.Vector3(a.x, ym, a.z), folga: new THREE.Vector3(Math.abs(fz) * a.meia, (a.y1 - a.y0) / 2, Math.abs(fx) * a.meia) }; if (passa(v.dentro, v.fora)) r.push(v); continue; }
    const [x0, x1, z0, z1] = a.caixa, bons: [number, number][] = []; for (let x = x0 + 0.1; x <= x1; x += 0.24) for (let z = z0 - 0.1; z >= z1; z -= 0.4) if (a.furo(x, z) && livre(x, z)) bons.push([x, z]);
    const pega: Vao[] = []; for (let k = 0; k < 9 && pega.length < 4 && bons.length; k++) { let m = Math.floor(bons.length * (0.5 + k * 0.382) % bons.length), n = 0; if (pega.length) bons.forEach((q, i) => { const e = Math.min(...pega.map((p) => Math.hypot(p.fora.x - q[0], p.fora.z - q[1]))); if (e > n) { n = e; m = i; } }); if (pega.length && n < 1.8) break; // bem espalhados
      const [x, z] = bons[m], v: Vao = { dentro: new THREE.Vector3(x, Math.min(chao(x, z) + 2.6, a.forro - 0.8), z), fora: new THREE.Vector3(x, a.y - 0.12, z) }; if (passa(v.dentro, v.fora)) { pega.push(v); r.push(v); } else for (let i = bons.length - 1; i >= 0; i--) if (Math.hypot(bons[i][0] - x, bons[i][1] - z) < 0.7) bons.splice(i, 1); } }
  return r;
}
