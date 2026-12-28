import * as THREE from "three";
import { ouro as materialOuro } from "./ouro";

/** Salas de Empresarial feitas a partir dos renders do usuário (21/12): cada uma com uma PLANTA própria (polígono),
 *  forro com CLARABOIA no formato do render (poço com degradê da luz do dia e o DOMO de céu lá em cima), sanca de luz
 *  quente em volta, janelas quando o render tem, e uma ESCADA no chão no fim da sala que desce para um corredor curto
 *  até a sala seguinte (a sala seguinte começa com a escada que sobe). Eixo da sala: entra em z = 0, segue para -z. */
export type FormaSala = "elipse" | "rotunda" | "recortes" | "octogono" | "espiral" | "crescente" | "bloco" | "trevo" | "triangulo";
export const FORMAS: FormaSala[] = ["elipse", "rotunda", "recortes", "octogono", "espiral", "crescente", "bloco", "trevo", "triangulo"];
export const ehForma = (est: string): est is FormaSala => (FORMAS as string[]).includes(est);

/** Escada no chão: largura, comprimento em planta, profundidade; corredor curto por baixo entre as salas. */
export const ESCADA = { W: 2.2, RUN: 4.6, D: 2.75, LC: 3.2, DEGRAUS: 16 };

/** Domos de céu (public/galerias/salas/domos): a parte de BAIXO da imagem é o alto do céu; a de cima, o horizonte. */
/** Céu único (22/12, pedido do usuário): o mesmo céu azul-claro com nuvens suaves em todas as claraboias e janelas. */
export const CEU_UNICO = "azul-sol-nuvens";
export const DOMO: Record<FormaSala | "onda", string> = {
  onda: CEU_UNICO, elipse: CEU_UNICO, rotunda: CEU_UNICO, recortes: CEU_UNICO, octogono: CEU_UNICO,
  espiral: CEU_UNICO, crescente: CEU_UNICO, bloco: CEU_UNICO, trevo: CEU_UNICO, triangulo: CEU_UNICO,
};

type P = [number, number]; // (x, z)
// Três pétalas REDONDAS (círculos) que se cruzam (22/12): os dois encontros do fundo viram "narizes" que entram na sala e separam
// 3 alcovas (esquerda, fundo, direita). Na frente, parede reta tangente às pétalas dos lados, para a escada da entrada caber.
const TREVO = { d: 4.3, r: 3.9, p: 7 }; // distância do centro ao meio da pétala, raio da pétala, arredondamento do nariz (maior = mais vivo)
const rTrevo = (t: number) => {
  const { d, r, p } = TREVO, frente = d / 2 + r, s = Math.sin(t);
  const petalas = [0, 1, 2].map((k) => { const a = t + Math.PI / 2 + (k * 2 * Math.PI) / 3, q = r * r - (d * Math.sin(a)) ** 2; return Math.cos(a) > 0 && q > 0 ? d * Math.cos(a) + Math.sqrt(q) : 0; });
  const rr = Math.pow(petalas.reduce((x, y) => x + Math.pow(y, p), 0), 1 / p);
  return s > 0 && Math.abs((frente * Math.cos(t)) / s) <= d * Math.cos(Math.PI / 6) ? frente / s : rr;
};
const TREVO_FRENTE = Math.max(...Array.from({ length: 720 }, (_, k) => { const t = (k / 720) * Math.PI * 2; return rTrevo(t) * Math.sin(t); })); // ponta da frente
const TREVO_FUNDO = Math.max(...Array.from({ length: 720 }, (_, k) => { const t = (k / 720) * Math.PI * 2; return -rTrevo(t) * Math.sin(t); }));
const TREVO_LARG = 2 * Math.max(...Array.from({ length: 720 }, (_, k) => { const t = (k / 720) * Math.PI * 2; return rTrevo(t) * Math.cos(t); }));
const CENTRO_ESPIRAL: P = [1.3, -10.4]; // centro da espiral do forro (laje em balanço, sem coluna desde 22/12)

/** Medidas de cada planta (largura L em x, comprimento C em z). */
export const MEDIDAS_FORMA: Record<FormaSala, { L: number; C: number }> = {
  elipse: { L: 12, C: 17 }, rotunda: { L: 14, C: 14 }, recortes: { L: 14, C: 17 }, octogono: { L: 14, C: 14 }, espiral: { L: 13, C: 17 },
  crescente: { L: 11, C: 16 }, bloco: { L: 14, C: 18 }, trevo: { L: TREVO_LARG, C: TREVO_FRENTE + TREVO_FUNDO }, triangulo: { L: 12, C: 16 },
};

const polar = (n: number, r: (t: number) => number, C: number, cz = -C / 2): P[] =>
  Array.from({ length: n }, (_, k) => { const t = (k / n) * Math.PI * 2; const rr = r(t); return [rr * Math.cos(t), cz + rr * Math.sin(t)] as P; });

/** Divide lados compridos (cove, vidros e montantes ficam no ritmo certo). */
function densa(p: P[], max = 1.0): P[] {
  const out: P[] = [];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / max));
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });
  return out;
}
/** Segmento aberto (a até antes de b), em pedaços de até max. */
const linha = (a: P, b: P, max = 1.0): P[] => { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / max));
  return Array.from({ length: n }, (_, k) => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n] as P); };
const curva = (a: P, c: P, b: P, n = 10): P[] => Array.from({ length: n }, (_, k) => { const t = k / n, u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as P; });
/** Espelha a metade direita (de frente para o fundo) e fecha a planta. */
const simetrica = (dir: P[]): P[] => { const t = [...dir, ...dir.slice().reverse().map(([x, z]) => [-x, z] as P)].filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4);
  while (t.length > 2 && Math.hypot(t[0][0] - t[t.length - 1][0], t[0][1] - t[t.length - 1][1]) < 1e-4) t.pop(); return t; };

/** Planta da sala (polígono no chão, frente em z = 0, fundo em z = -C). */
export function planta(f: FormaSala): P[] {
  const { L, C } = MEDIDAS_FORMA[f];
  switch (f) {
    case "elipse": return polar(120, (t) => 1 / Math.hypot(Math.cos(t) / (L / 2), Math.sin(t) / (C / 2)), C);
    case "rotunda": return polar(120, () => C / 2, C);
    case "octogono": { const a = C / 2; return densa(polar(8, () => a / Math.cos(Math.PI / 8), C, -C / 2).map(([x, z]) => {
      const t = Math.atan2(z + C / 2, x) + Math.PI / 8; const r = a / Math.cos(Math.PI / 8); return [r * Math.cos(t), -C / 2 + r * Math.sin(t)] as P; }), 1.0); }
    case "espiral": return polar(120, (t) => { const c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t)); return 1 / Math.pow(Math.pow(c / (L / 2), 4) + Math.pow(s / (C / 2), 4), 0.25); }, C);
    case "trevo": return polar(240, rTrevo, C, -TREVO_FRENTE);
    case "crescente": case "bloco": return densa([[-L / 2, 0], [L / 2, 0], [L / 2, -C], [-L / 2, -C]], 1.0);
    case "recortes": return simetrica([...linha([0, 0], [L / 2, 0]), ...linha([L / 2, 0], [L / 2, -5]), ...curva([L / 2, -5], [L / 2, -6.9], [L / 2 - 2.2, -6.9]),
      ...linha([L / 2 - 2.2, -6.9], [L / 2 - 2.2, -C + 4.6]), ...curva([L / 2 - 2.2, -C + 4.6], [L / 2 - 2.2, -C + 3.9], [L / 2 - 3.2, -C + 3.9]),
      ...linha([L / 2 - 3.2, -C + 3.9], [1.7, -C + 3.9]), ...linha([1.7, -C + 3.9], [1.7, -C]), [1.7, -C], [0, -C]]);
    case "triangulo": { const zs = [0, -1.4, -2.0, -6.0, -6.6, -C + 3]; // bordas das janelas estreitas
      const lado: P[] = zs.slice(0, -1).flatMap((z, k) => linha([L / 2, z], [L / 2, zs[k + 1]], 2.0));
      return simetrica([...linha([0, 0], [L / 2, 0], 0.5), ...lado, ...curva([L / 2, -C + 3], [L / 2 - 0.6, -C + 0.4], [0, -C], 12), [0, -C]]); }
  }
}

/** Claraboia de cada sala (contorno do vidro no forro). */
export function claraboia(f: FormaSala): { furo: P[]; barras: [P, P][]; poco: number } {
  const { L, C } = MEDIDAS_FORMA[f];
  const corta = (furo: P[], z: number): [P, P] | null => { const xs: number[] = []; furo.forEach((a, i) => { const b = furo[(i + 1) % furo.length];
    if ((a[1] - z) * (b[1] - z) < 0) xs.push(a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }); xs.sort((p, q) => p - q);
    return xs.length >= 2 ? [[xs[0], z], [xs[xs.length - 1], z]] : null; };
  const corteX = (furo: P[], x: number): [P, P] | null => { const zs: number[] = []; furo.forEach((a, i) => { const b = furo[(i + 1) % furo.length];
    if ((a[0] - x) * (b[0] - x) < 0) zs.push(a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1])); }); zs.sort((p, q) => p - q);
    return zs.length >= 2 ? [[x, zs[0]], [x, zs[zs.length - 1]]] : null; };
  const paralelas = (furo: P[], z0: number, z1: number, passo: number) => { const b: [P, P][] = []; for (let z = z0; z > z1; z -= passo) { const c = corta(furo, z); if (c) b.push(c); } return b; };
  const arredonda = (v: P[], r: number, n = 8): P[] => v.flatMap((p, i) => { const a = v[(i + v.length - 1) % v.length], b = v[(i + 1) % v.length];
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), k = Math.min(r, da / 2.2, db / 2.2);
    const pa: P = [p[0] + ((a[0] - p[0]) * k) / da, p[1] + ((a[1] - p[1]) * k) / da], pb: P = [p[0] + ((b[0] - p[0]) * k) / db, p[1] + ((b[1] - p[1]) * k) / db];
    return curva(pa, p, pb, n); });
  switch (f) {
    case "elipse": { // gota: larga perto de quem entra, fina para o fundo; três travessas na parte fina
      const zc = -C * 0.42, pts: P[] = [];
      for (let k = 0; k <= 60; k++) { const t = Math.PI + (k / 60) * Math.PI; pts.push([1.55 * Math.cos(t), zc - 1.55 * Math.sin(t)]); } // meia-lua da frente
      for (let k = 0; k <= 30; k++) { const t = (k / 30) * Math.PI; pts.push([0.7 * Math.cos(t), zc - 3.4 - 0.7 * Math.sin(t)]); }
      const furo = pts.slice(0, 61).concat(pts.slice(61)); return { furo, barras: paralelas(furo, zc - 1.6, zc - 3.9, 0.75), poco: 1.4 }; }
    case "rotunda": return { furo: polar(72, () => 2.4, C), barras: [], poco: 1.0 };
    case "recortes": { const zc = -C * 0.42, furo = arredonda([[-2.6, zc + 2.1], [2.6, zc + 2.1], [2.6, zc - 2.1], [-2.6, zc - 2.1]], 0.12); return { furo, barras: [], poco: 2.0 }; }
    case "octogono": { const a = 2.6, R = a / Math.cos(Math.PI / 8); const v = Array.from({ length: 8 }, (_, k) => { const t = (k / 8) * Math.PI * 2 + Math.PI / 8; return [R * Math.cos(t), -C / 2 + R * Math.sin(t)] as P; });
      const barras: [P, P][] = v.map((p) => [[0, -C / 2] as P, p]);
      const anel = v.map((p) => [p[0] * 0.58, -C / 2 + (p[1] + C / 2) * 0.58] as P); anel.forEach((p, k) => barras.push([p, anel[(k + 1) % 8]]));
      return { furo: densa(v, 0.4), barras, poco: 1.2 }; }
    case "espiral": { // rasgo em espiral que se enrola até a coluna (atrás, à direita, como no render)
      const [ex, ez] = CENTRO_ESPIRAL, out: P[] = [], inn: P[] = [], N = 140, T = Math.PI * 1.95;
      const rr = (t: number) => 1.0 + 0.4 * t, ww = (t: number) => 0.5 + 0.17 * t;
      for (let k = 0; k <= N; k++) { const t = (k / N) * T, r = rr(t), w = ww(t), a = t + Math.PI / 2;
        inn.push([ex + r * Math.cos(a), ez - r * Math.sin(a)]); out.push([ex + (r + w) * Math.cos(a), ez - (r + w) * Math.sin(a)]); }
      const furo = [...inn, ...out.reverse()];
      const barras: [P, P][] = []; for (let k = 14; k < N; k += 9) { const t = (k / N) * T, r = rr(t), w = ww(t), a = t + Math.PI / 2;
        barras.push([[ex + r * Math.cos(a), ez - r * Math.sin(a)], [ex + (r + w) * Math.cos(a), ez - (r + w) * Math.sin(a)]]); }
      return { furo, barras, poco: 1.3 }; }
    case "bloco": { // faixa em "L" em volta do bloco: pela esquerda dele e por trás
      const furo: P[] = [[-3.6, -4.6], [-2.0, -4.6], [-2.0, -12.0], [L / 2 - 1.6, -12.0], [L / 2 - 1.6, -13.6], [-3.6, -13.6]];
      const barras = [...paralelas(furo, -5.4, -12.0, 0.95), ...Array.from({ length: 6 }, (_, k) => corteX(furo, -1.2 + k * 1.0)).filter((b): b is [P, P] => !!b)];
      return { furo: densa(furo, 0.5), barras, poco: 1.1 }; }
    case "trevo": { const cz = -TREVO_FRENTE, furo = polar(120, (t) => 2.3 * (1 + 0.32 * Math.cos(3 * (t + Math.PI / 2))), C, cz);
      const barras: [P, P][] = [0, 1, 2].map((k) => { const t = -Math.PI / 2 + (k * 2 * Math.PI) / 3; return [[0, cz], [2.6 * Math.cos(t), cz + 2.6 * Math.sin(t)]] as [P, P]; });
      return { furo, barras, poco: 1.3 }; }
    case "triangulo": { const z0 = -C * 0.33, furo = arredonda([[-2.9, z0], [2.9, z0], [0, z0 - 3.8]], 0.9, 10);
      return { furo, barras: [[[-1.2, z0], [0, z0 - 1.1]], [[1.2, z0], [0, z0 - 1.1]]], poco: 1.2 }; }
    case "crescente": return { furo: [], barras: [], poco: 0 };
  }
}

/** Ponto dentro da planta, a pelo menos m das paredes. */
export function dentroDaPlanta(p: P[], x: number, z: number, m: number) {
  let dentro = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, zi] = p[i], [xj, zj] = p[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) dentro = !dentro;
  }
  if (!dentro) return false;
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)); if (Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz) < m) return false; }
  return true;
}

/** Contorno do piso: a planta com o recorte das escadas (fundo: desce; frente: sobe da sala anterior). */
export function pisoComEscadas(p: P[], C: number, frente: boolean, fundo: boolean): P[] {
  const { W, RUN } = ESCADA, h = W / 2;
  const topo = (q: P) => (fundo && q[1] < -C / 2 ? -C + RUN : frente && q[1] > -C / 2 ? -RUN : null);
  const fora = (q: P) => { const t = topo(q); return t !== null && Math.abs(q[0]) < h && (q[1] < -C / 2 ? q[1] < t : q[1] > t); };
  const out: P[] = [];
  p.forEach((a, i) => { const b = p[(i + 1) % p.length], fa = fora(a), fb = fora(b);
    if (!fa) out.push(a);
    if (fa !== fb) { const xs = fa ? (Math.abs(b[0]) >= h ? Math.sign(b[0]) * h : null) : (Math.abs(a[0]) >= h ? Math.sign(a[0]) * h : null);
      const x = xs ?? Math.sign(fa ? b[0] : a[0]) * h, t = (x - a[0]) / (b[0] - a[0] || 1e-9), c: P = [x, a[1] + t * (b[1] - a[1])], zt = topo(fa ? a : b)!;
      if (fb) out.push(c, [x, zt]); else out.push([x, zt], c); } });
  return out;
}

/** Normal de cada vértice apontando para DENTRO do polígono. */
function normaisDentro(p: P[]): P[] {
  let area = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; });
  const s = area > 0 ? 1 : -1; // anti-horário em (x, z): a esquerda da aresta é o lado de dentro
  return p.map((_, i) => { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length];
    const n1: P = [-(b[1] - a[1]), b[0] - a[0]], n2: P = [-(c[1] - b[1]), c[0] - b[0]];
    const l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1; const n: P = [n1[0] / l1 + n2[0] / l2, n1[1] / l1 + n2[1] / l2]; const l = Math.hypot(...n) || 1;
    return [(s * n[0]) / l, (s * n[1]) / l]; });
}

/** Altura do piso nas escadas (0 fora delas). Coordenadas da sala. */
export function alturaDaEscada(x: number, z: number, C: number, frente: boolean, fundo: boolean) {
  const { W, RUN, D, LC } = ESCADA;
  if (Math.abs(x) > W / 2) return 0;
  if (fundo && z < -C + RUN && z > -C - LC - 0.7) return z >= -C ? -D * ((-C + RUN - z) / RUN) : -D;
  if (frente && z < 0.7 && z > -RUN) return z >= 0 ? -D : -D * (1 + z / RUN);
  return 0;
}

export interface CtxForma {
  H: number; parede: THREE.Material; quente: () => THREE.Material; fitaQuente: THREE.Material; grafite: THREE.Material;
  luzDia: () => THREE.MeshBasicMaterial; paisagem: THREE.Texture; bl: [number, number, number, number][];
}

let rodapeTex: THREE.MeshBasicMaterial | null = null;
/** Brilho quente do filete do rodapé no piso (u = 0 junto da parede). */
function luzRodape() {
  if (rodapeTex) return rodapeTex;
  const cv = document.createElement("canvas"); cv.width = 64; cv.height = 4; const c = cv.getContext("2d")!;
  const gr = c.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, "rgba(255,226,190,0.55)"); gr.addColorStop(1, "rgba(255,226,190,0)");
  c.fillStyle = gr; c.fillRect(0, 0, 64, 4);
  rodapeTex = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); return rodapeTex;
}
let sombraTex: THREE.Texture | null = null;
/** Degradê preto → transparente (v = 0 junto da parede): sombra de contato no pé das paredes. */
function sombraDeContato() {
  if (sombraTex) return sombraTex;
  const cv = document.createElement("canvas"); cv.width = 4; cv.height = 64; const c = cv.getContext("2d")!;
  const gr = c.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, "rgba(0,0,0,0.42)"); gr.addColorStop(0.35, "rgba(0,0,0,0.14)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = gr; c.fillRect(0, 0, 4, 64); sombraTex = new THREE.CanvasTexture(cv); return sombraTex;
}

const domos = new Map<string, THREE.Texture>();
/** Textura do domo (a parte de baixo da imagem é o zênite). */
export function texturaDoDomo(nome: string) {
  if (!domos.has(nome)) domos.set(nome, new THREE.TextureLoader().load(`/galerias/salas/domos/${nome}.jpg`, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }));
  const t = domos.get(nome)!; t.flipY = false; return t;
}
/** Domo de céu sobre a claraboia: meia esfera acima do alto do poço, horizonte na borda de baixo. */
export function domoDeCeu(nome: string, x: number, y: number, z: number) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(30, 64, 20, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ map: texturaDoDomo(nome), side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10; // desenhada primeiro e sem profundidade: forro, paredes e o céu das janelas ficam por cima dela
  // centro DESLOCADO para o lado: olhando reto para cima vê-se o céu a ~60° de altura, não o zênite (a foto estica no polo).
  // As fotos dos domos também têm o zênite suavizado (scripts/domo-polo.py; originais em domos/originais/).
  m.position.set(x - DOMO_DESVIO, y, z); return m;
}
/** Quanto a redoma vai para o lado (m), para o alto da claraboia não cair no polo da foto. */
export const DOMO_DESVIO = 15;

/** Poço da claraboia (borda curva + parede do poço, com o degradê da luz do dia) e montantes lá em cima. */
export function pocoDaClaraboia(g: THREE.Group, furo: P[], H: number, POCO: number, RF: number, barras: [P, P][], domo: string) {
  const fora = normaisDentro(furo).map(([x, z]) => [-x, -z] as P); // para fora do vidro (para dentro do forro)
  const perfil: [number, number][] = [];
  for (let a = 0; a <= 8; a++) { const t = (a / 8) * Math.PI / 2; perfil.push([RF - RF * Math.sin(t), RF - RF * Math.cos(t)]); }
  for (let a = 1; a <= 6; a++) perfil.push([0, RF + ((POCO - RF) * a) / 6]);
  const suave = (t: number) => t * t * (3 - 2 * t);
  const tom = (y: number) => { const f = suave(Math.min(1, Math.pow(y / POCO, 0.7))), c = 0.6 + 0.4 * f; return [c * (1.02 - 0.03 * f), c * (1.0 - 0.01 * f), c * (0.96 + 0.05 * f)].map((v) => Math.min(1, v)); };
  const pos: number[] = [], cor: number[] = [], idx: number[] = [], M = perfil.length, n = furo.length;
  for (let k = 0; k <= n; k++) { const p = furo[k % n], nn = fora[k % n];
    for (const [d, y] of perfil) { pos.push(p[0] + nn[0] * d, H + y, p[1] + nn[1] * d); cor.push(...tom(y)); }
    if (k) for (let j = 0; j < M - 1; j++) { const a0 = (k - 1) * M + j, b0 = k * M + j; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3)); geo.setIndex(idx);
  g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  // montantes de alumínio: aro em volta do vidro e travessas
  const alu = new THREE.MeshBasicMaterial({ color: 0x9aa3ab }), y = H + POCO - 0.04;
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(furo.map((p, k) => new THREE.Vector3(p[0] - fora[k][0] * 0.03, y, p[1] - fora[k][1] * 0.03)), true), furo.length * 2, 0.03, 6, true), alu));
  for (const [a, b] of barras) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = new THREE.Mesh(new THREE.BoxGeometry(l, 0.05, 0.045), alu);
    m.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(m); }
  const cx = furo.reduce((s, p) => s + p[0], 0) / n, cz = furo.reduce((s, p) => s + p[1], 0) / n;
  g.add(domoDeCeu(domo, cx, H + POCO, cz));
  return { cx, cz };
}

/** Forro (laje) com a forma da planta e o furo da claraboia (furo alargado pela borda curva RF). */
function forro(g: THREE.Group, planta: P[], furo: P[], RF: number, H: number, m: THREE.Material) {
  const sh = new THREE.Shape(); const pl = planta.map(([x, z], i) => { const n = normaisDentro(planta)[i]; return [x - n[0] * 0.3, z - n[1] * 0.3] as P; });
  sh.moveTo(pl[0][0], pl[0][1]); for (const [x, z] of pl.slice(1)) sh.lineTo(x, z); sh.closePath();
  if (furo.length) { const fora = normaisDentro(furo).map(([x, z]) => [-x, -z] as P); const h = new THREE.Path();
    furo.forEach((p, k) => { const q: P = [p[0] + fora[k][0] * RF, p[1] + fora[k][1] * RF]; if (k) h.lineTo(q[0], q[1]); else h.moveTo(q[0], q[1]); }); h.closePath(); sh.holes.push(h); }
  const me = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), m); me.rotation.x = Math.PI / 2; me.position.y = H + 0.1; g.add(me);
}

/** Paredes da planta (lisas, sombreado contínuo), com janelas onde a sala tem; sanca quente no alto e rodapé escuro. */
function paredes(g: THREE.Group, p: P[], ctx: CtxForma, janela: (x: number, z: number) => [number, number] | null, ceu: string, opts: { sanca?: boolean } = {}) {
  const { H } = ctx, ns = normaisDentro(p), N = p.length;
  const pos: number[] = [], nor: number[] = [], quad = (a: P, b: P, na: P, nb: P, y0: number, y1: number, off = 0, arr = pos, nar = nor) => {
    const A = [a[0] + na[0] * off, a[1] + na[1] * off], B = [b[0] + nb[0] * off, b[1] + nb[1] * off];
    arr.push(A[0], y0, A[1], B[0], y0, B[1], B[0], y1, B[1], A[0], y0, A[1], B[0], y1, B[1], A[0], y1, A[1]);
    for (const nn of [na, nb, nb, na, nb, na]) nar.push(nn[0], 0, nn[1]); };
  const vid: number[] = [], vidN: number[] = [];
  const caixilho = new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: 0.5, metalness: 0.5 });
  // (22/12) SHADOW GAP: a parede começa 4 cm acima do piso; embaixo, um recuo escuro (a parede não "flutua").
  // JANELAS com a espessura da parede: o vidro fica 18 cm para fora, com peitoril, verga e laterais (ombreiras) brancos.
  const GAP = 0.04, REV = 0.18;
  const horiz = (a: P, b: P, na: P, nb: P, y: number, ny: number) => { // faixa horizontal da face da parede (off 0) até o vidro (off -REV)
    const A0 = [a[0], a[1]], B0 = [b[0], b[1]], A1 = [a[0] - na[0] * REV, a[1] - na[1] * REV], B1 = [b[0] - nb[0] * REV, b[1] - nb[1] * REV];
    pos.push(A0[0], y, A0[1], B0[0], y, B0[1], B1[0], y, B1[1], A0[0], y, A0[1], B1[0], y, B1[1], A1[0], y, A1[1]); for (let k = 0; k < 6; k++) nor.push(0, ny, 0); };
  const ombreira = (q: P, nq: P, y0: number, y1: number, t: P) => { // lateral da janela: da face da parede até o vidro, normal ao longo da parede
    const Q1 = [q[0] - nq[0] * REV, q[1] - nq[1] * REV];
    pos.push(q[0], y0, q[1], Q1[0], y0, Q1[1], Q1[0], y1, Q1[1], q[0], y0, q[1], Q1[0], y1, Q1[1], q[0], y1, q[1]); for (let k = 0; k < 6; k++) nor.push(t[0], 0, t[1]); };
  let temJanela = false, desdeMontante = 99; // montantes a cada ~1,1 m (parede curva tem vértices a cada palmo: virava "filme")
  for (let i = 0; i < N; i++) {
    const a = p[i], b = p[(i + 1) % N], na = ns[i], nb = ns[(i + 1) % N], j = janela((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    if (!j) { quad(a, b, na, nb, GAP, H); continue; }
    temJanela = true;
    if (j[0] > GAP) quad(a, b, na, nb, GAP, j[0]);
    quad(a, b, na, nb, j[1], H);
    quad(a, b, na, nb, j[0], j[1], -REV, vid, vidN);
    if (j[0] > 0.01) horiz(a, b, na, nb, j[0], 1); // peitoril
    horiz(a, b, na, nb, j[1], -1); // verga
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dir: P = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const antes = janela((p[(i - 1 + N) % N][0] + a[0]) / 2, (p[(i - 1 + N) % N][1] + a[1]) / 2);
    const depois = janela((b[0] + p[(i + 2) % N][0]) / 2, (b[1] + p[(i + 2) % N][1]) / 2);
    if (!antes) ombreira(a, na, j[0], j[1], dir);
    if (!depois) ombreira(b, nb, j[0], j[1], [-dir[0], -dir[1]]);
    const noVidro = (q: P, nq: P) => [q[0] - nq[0] * REV, q[1] - nq[1] * REV];
    if (!antes || desdeMontante >= 1.1) { desdeMontante = 0; const v = noVidro(a, na);
      const mont = new THREE.Mesh(new THREE.BoxGeometry(0.06, j[1] - j[0], 0.08), caixilho); mont.position.set(v[0], (j[0] + j[1]) / 2, v[1]); mont.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(mont); }
    desdeMontante += l;
    if (!depois) { const v = noVidro(b, nb); const mont = new THREE.Mesh(new THREE.BoxGeometry(0.06, j[1] - j[0], 0.08), caixilho); mont.position.set(v[0], (j[0] + j[1]) / 2, v[1]); mont.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(mont); }
    const mA = noVidro(a, na), mB = noVidro(b, nb);
    for (const y of [j[0], j[1]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(l + 0.02, 0.05, 0.1), caixilho); t.position.set((mA[0] + mB[0]) / 2, y, (mA[1] + mB[1]) / 2); t.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(t); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  const pm = (ctx.parede as THREE.MeshStandardMaterial).clone(); pm.side = THREE.DoubleSide;
  const w = new THREE.Mesh(geo, pm); w.receiveShadow = true; g.add(w);
  if (vid.length) { const gv = new THREE.BufferGeometry(); gv.setAttribute("position", new THREE.Float32BufferAttribute(vid, 3));
    g.add(new THREE.Mesh(gv, new THREE.MeshBasicMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }))); }
  if (temJanela) { // lá fora: paisagem 360 em volta da sala
    const c = p.reduce((s, q) => [s[0] + q[0] / N, s[1] + q[1] / N], [0, 0]);
    // EMPRESARIAL (21/12): sem bosque lá fora; pela janela vê-se o MESMO céu da redoma da claraboia, em volta da sala.
    // Só até 30° acima do horizonte e desenhado depois da redoma (a redoma não corta a janela); abaixo do horizonte, o céu espelhado (repetir uma faixa fazia listras); nunca a 1ª faixa da foto (tem chão).
    const geoP = new THREE.SphereGeometry(60, 64, 32, 0, Math.PI * 2, Math.PI / 3, Math.PI * 2 / 3), pa = geoP.getAttribute("position"), uvP = geoP.getAttribute("uv");
    for (let k = 0; k < pa.count; k++) uvP.setY(k, Math.min(1, 0.04 + Math.abs(Math.asin(Math.max(-1, Math.min(1, pa.getY(k) / 60)))) / (Math.PI / 2))); // foto do domo: em cima o horizonte, embaixo o zênite
    const esf = new THREE.Mesh(geoP, new THREE.MeshBasicMaterial({ map: texturaDoDomo(ceu), side: THREE.BackSide, fog: false }));
    esf.scale.x = -1; esf.position.set(c[0], 1.6, c[1]); g.add(esf);
  }
  // sanca quente: brilho que desce do alto da parede + fita de luz; rodapé recuado escuro
  if (opts.sanca !== false) {
    const qp: number[] = [], qn: number[] = [], uv: number[] = [], fp: number[] = [], fn: number[] = [];
    for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % N]; quad(a, b, ns[i], ns[(i + 1) % N], H - 1.7, H, 0.015, qp, qn); uv.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1);
      quad(a, b, ns[i], ns[(i + 1) % N], H - 0.05, H - 0.02, 0.03, fp, fn); }
    const gq = new THREE.BufferGeometry(); gq.setAttribute("position", new THREE.Float32BufferAttribute(qp, 3)); gq.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.add(new THREE.Mesh(gq, ctx.quente()));
    const gf = new THREE.BufferGeometry(); gf.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3)); g.add(new THREE.Mesh(gf, ctx.fitaQuente));
  }
  // recuo escuro do shadow gap (4 cm, 1,5 cm para dentro da parede) e sombra de contato suave no piso, junto da parede
  const rp: number[] = [], rn: number[] = [], sp: number[] = [], su: number[] = [];
  for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % N], na = ns[i], nb = ns[(i + 1) % N], j = janela((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (j && j[0] < 0.05) continue;
    quad(a, b, na, nb, 0, GAP, -0.015, rp, rn);
    const A = [a[0], a[1]], B = [b[0], b[1]], A2 = [a[0] + na[0] * 0.28, a[1] + na[1] * 0.28], B2 = [b[0] + nb[0] * 0.28, b[1] + nb[1] * 0.28];
    sp.push(A[0], 0.006, A[1], B[0], 0.006, B[1], B2[0], 0.006, B2[1], A[0], 0.006, A[1], B2[0], 0.006, B2[1], A2[0], 0.006, A2[1]); su.push(0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0); }
  const gr = new THREE.BufferGeometry(); gr.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3)); gr.setAttribute("normal", new THREE.Float32BufferAttribute(rn, 3));
  g.add(new THREE.Mesh(gr, new THREE.MeshBasicMaterial({ color: 0x0b0b0c, side: THREE.DoubleSide })));
  const gs = new THREE.BufferGeometry(); gs.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3)); gs.setAttribute("uv", new THREE.Float32BufferAttribute(su, 2));
  const so = new THREE.Mesh(gs, new THREE.MeshBasicMaterial({ map: sombraDeContato(), transparent: true, depthWrite: false, side: THREE.DoubleSide })); so.renderOrder = 2; g.add(so);
}

/** Fundo do nicho (recortes): um pátio estreito atrás do vidro, com o céu de nuvens de frente (o domo, perto do horizonte). */
function ceuNoNicho(g: THREE.Group, C: number, H: number) {
  const P = 1.4, W = 7, A = 9; // profundidade do pátio, largura e altura do céu
  const geo = new THREE.PlaneGeometry(W, A), uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.1 + uv.getX(i) * 0.3, 0.04 + uv.getY(i) * 0.26); // embaixo o horizonte (alto da imagem), em cima mais céu
  const ceu = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texturaDoDomo(CEU_UNICO), fog: false })); ceu.position.set(0, A / 2 - 0.4, -C - P); g.add(ceu);
  const branco = new THREE.MeshBasicMaterial({ color: 0xe9eaec });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(W, P), branco); chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0.002, -C - P / 2); g.add(chao);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(P, H + 0.4), new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.9, emissive: 0x8a8a8a, side: THREE.DoubleSide }));
    w.rotation.y = Math.PI / 2; w.position.set(sx * 1.75, (H + 0.4) / 2, -C - P / 2); g.add(w); }
}


const GAP_PAREDE = 0.04;
/** Bancos baixos e minimalistas nas salas maiores (escala humana): travertino claro, recuo escuro na base. Bloqueiam a passagem. */
const BANCOS: Partial<Record<FormaSala, [number, number, "x" | "z"][]>> = {
  elipse: [[2.4, -10.0, "z"]], recortes: [[-1.6, -11.0, "x"]], espiral: [[-2.6, -8.5, "z"]], bloco: [[-4.6, -8.5, "z"]], triangulo: [[-1.8, -8.6, "z"]],
};
function bancos(g: THREE.Group, f: FormaSala, ctx: CtxForma) {
  const pedra = new THREE.MeshStandardMaterial({ color: 0xd8d0c2, roughness: 0.7 }), base = new THREE.MeshBasicMaterial({ color: 0x141414 });
  for (const [x, z, eixo] of BANCOS[f] ?? []) { const cx = eixo === "x" ? 1.8 : 0.46, cz = eixo === "x" ? 0.46 : 1.8;
    const t = new THREE.Mesh(new THREE.BoxGeometry(cx, 0.36, cz), pedra); t.position.set(x, 0.42 - 0.18, z); t.castShadow = t.receiveShadow = true; g.add(t);
    const b = new THREE.Mesh(new THREE.BoxGeometry(cx - 0.08, 0.06, cz - 0.08), base); b.position.set(x, 0.03, z); g.add(b);
    ctx.bl.push([x, z, cx / 2, cz / 2]); }
}

/** Janelas de cada sala: altura [de, até] do vidro naquele ponto da parede, ou null onde a parede é cheia. */
function janelaDe(f: FormaSala, H: number) {
  const { L, C } = MEDIDAS_FORMA[f];
  let janela: (x: number, z: number) => [number, number] | null = () => null;
  if (f === "elipse") janela = (x, z) => Math.abs(x) > 3.2 && z < -2.6 && z > -C + 2.8 ? [1.45, 1.95] : null;
  // (22/12) rotunda: duas janelas esguias do piso ao teto, SÓ do lado direito (eixo visual claro; a sala deixa de ser igual para todo lado)
  else if (f === "rotunda") janela = (x, z) => x > 5 && (Math.abs(z + C / 2 - 1.1) < 0.4 || Math.abs(z + C / 2 + 1.1) < 0.4) ? [0, H] : null;
  else if (f === "octogono") janela = (x, z) => Math.abs(z + C / 2) < 2.7 && Math.abs(x) > 6.5 ? [0, H] : null; // duas faces opostas, piso ao teto
  // recortes: as pontas das alas (esquerda e direita) com o mesmo vidro do piso ao teto do fundo do nicho
  else if (f === "recortes") janela = (x, z) => (Math.abs(x) > L / 2 - 0.1 && z < -1.0 && z > -4.3) ? [0, H] : (Math.abs(x) < 1.7 && z < -C + 0.05) ? [0, H] : null; // fundo do nicho: vidro do chão ao teto para o céu (o usuário gostou, 21/12)
  else if (f === "triangulo") janela = (x, z) => (Math.abs(x) > L / 2 - 0.1 && ((z < -1.4 && z > -2.0) || (z < -6.0 && z > -6.6))) ? [0, H - 0.15]
    : (z > -0.05 && Math.abs(x) > 4.5 && Math.abs(x) < 5.0) ? [0, H] : null; // (22/12) janelas esguias perto dos dois vértices da frente
  return janela;
}

/* ---------- POSIÇÕES INVISÍVEIS das obras (22/12) ----------
 * Só dizem ONDE a obra entra quando for vinculada à aula; nada aparece na sala vazia (regra: sem pedestal vazio).
 * A i-ésima obra da aula vai sempre para a i-ésima posição: juntar obras novas não muda as antigas de lugar. */
const LUGARES: Record<FormaSala, P[]> = {
  elipse: [[-4.2, -5.8], [3.9, -7.4], [-3.9, -10.6], [3.2, -12.6]],
  rotunda: [[-5.1, -5.2], [3.8, -3.3], [-3.7, -10.9], [4.6, -9.9]],
  recortes: [[-5.2, -3.4], [5.4, -4.2], [-3.4, -9.2], [3.3, -11.4]],
  octogono: [[-4.6, -3.6], [4.9, -5.6], [-4.9, -9.2], [3.8, -10.8]],
  espiral: [[-4.9, -4.4], [-5.0, -8.0], [-4.5, -11.8], [4.4, -6.2]], // ao longo da parede esquerda
  crescente: [[-3.5, -5.6], [3.4, -7.8], [-3.4, -10.2], [3.5, -3.2]],
  bloco: [[-5.5, -4.6], [4.6, -3.2], [-5.4, -11.8], [3.6, -14.6]],
  trevo: [[-5.3, -4.3], [2.5, -11.0], [5.1, -3.4]], // uma por alcova: esquerda, fundo (ao lado da escada) e direita
  triangulo: [[-4.3, -4.2], [4.2, -7.6], [-4.0, -11.0], [3.1, -11.8]],
};
/** Bancos e o bloco central: [x, z, meia largura, meio comprimento]. */
export function obstaculos(f: FormaSala): [number, number, number, number][] {
  const b = (BANCOS[f] ?? []).map(([x, z, e]) => [x, z, e === "x" ? 0.9 : 0.23, e === "x" ? 0.23 : 0.9] as [number, number, number, number]);
  if (f === "bloco") b.push([1.7, -8.5, 2.7, 2.9]);
  return b;
}
/** Cabe uma peça de raio r em (x, z)? Longe das paredes, das duas escadas, dos bancos e do bloco. */
export function cabeNoLugar(f: FormaSala, x: number, z: number, r: number, pl = planta(f)) {
  const { C } = MEDIDAS_FORMA[f], { W, RUN } = ESCADA;
  const perto = (cx: number, cz: number, hx: number, hz: number) => Math.hypot(Math.max(0, Math.abs(x - cx) - hx), Math.max(0, Math.abs(z - cz) - hz)) < r;
  return dentroDaPlanta(pl, x, z, r) && !perto(0, -RUN / 2, W / 2, RUN / 2) && !perto(0, -C + RUN / 2, W / 2, RUN / 2) && !obstaculos(f).some((o) => perto(...o));
}
/** Posição da obra i. Depois das escolhidas à mão, continua sozinho: o ponto junto à parede mais longe das que já existem. */
export function lugarDaObra(f: FormaSala, i: number): P {
  const lista = LUGARES[f].slice(), { L, C } = MEDIDAS_FORMA[f], pl = planta(f);
  while (lista.length <= i) {
    let melhor: P = lista[lista.length - 1], nota = -1;
    for (let x = -L / 2 + 1; x < L / 2; x += 0.4) for (let z = -1; z > -C; z -= 0.4) {
      if (!cabeNoLugar(f, x, z, 1.0, pl) || dentroDaPlanta(pl, x, z, 1.9)) continue; // perto da parede, sem encostar
      const d = Math.min(...lista.map((q) => Math.hypot(q[0] - x, q[1] - z))); if (d > nota) { nota = d; melhor = [x, z]; }
    }
    lista.push(melhor);
  }
  return lista[i];
}
/** Escultura na posição i: ponto (afastado o bastante para o raio r da peça) e direção para onde ela olha (quem vem da entrada). */
export function esculturaNoLugar(f: FormaSala, i: number, r: number): { x: number; z: number; dx: number; dz: number } {
  const [x0, z0] = lugarDaObra(f, i), { C } = MEDIDAS_FORMA[f], pl = planta(f);
  let x = x0, z = z0;
  if (!cabeNoLugar(f, x, z, r + 0.1, pl)) { // peça grande: o ponto livre mais próximo
    let perto = Infinity;
    for (let a = -3; a <= 3; a += 0.2) for (let b = -3; b <= 3; b += 0.2) { const d = Math.hypot(a, b); if (d < perto && cabeNoLugar(f, x0 + a, z0 + b, r + 0.1, pl)) { perto = d; x = x0 + a; z = z0 + b; } }
  }
  const fx = -x, fz = Math.max(-C / 2, z + 2.5) - z, l = Math.hypot(fx, fz) || 1; // olha para o eixo da sala, um pouco para a entrada
  return { x, z, dx: fx / l, dz: fz / l };
}
/** Quadro na posição i: a parede cheia (sem janela nem quina) mais perto do lugar i, sem repetir a das obras anteriores.
 *  Devolve o ponto já afastado da curva da parede, para as pontas do quadro (largura larg) não entrarem nela. */
export function quadroNaParede(f: FormaSala, i: number, larg: number, topoDoQuadro: number): { x: number; z: number; nx: number; nz: number } {
  const pl = planta(f), ns = normaisDentro(pl), { L, C } = MEDIDAS_FORMA[f], H = 4.55, jan = janelaDe(f, H);
  const pts: { p: P; n: P }[] = [];
  pl.forEach((a, k) => { const b = pl[(k + 1) % pl.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(d / 0.15)); if (d < 1e-6) return;
    let n: P = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; if (n[0] * ns[k][0] + n[1] * ns[k][1] < 0) n = [-n[0], -n[1]];
    for (let q = 0; q < m; q++) { const t = (q + 0.5) / m; pts.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n }); } });
  const vizinhos = (c: { p: P; n: P }, meia: number) => pts.filter((q) => { const dx = q.p[0] - c.p[0], dz = q.p[1] - c.p[1]; return Math.abs(dx * -c.n[1] + dz * c.n[0]) < meia && Math.hypot(dx, dz) < meia * 1.5; });
  const vidro = (q: P) => !!jan(q[0], q[1]) || (f === "crescente" && q[1] < -C + 0.1); // no crescente, o fundo tem o rasgo de luz
  const livre = (c: { p: P; n: P }, meia: number) => { const v = vizinhos(c, meia); const lados = v.map((q) => (q.p[0] - c.p[0]) * -c.n[1] + (q.p[1] - c.p[1]) * c.n[0]);
    return Math.max(...lados) > meia - 0.25 && Math.min(...lados) < -meia + 0.25 && v.every((q) => !vidro(q.p) && q.n[0] * c.n[0] + q.n[1] * c.n[1] > 0.8); };
  const bons = pts.filter((c) => livre(c, 1.3)), usados: { p: P; n: P }[] = [];
  for (let k = 0; k <= i; k++) { const [x, z] = lugarDaObra(f, k); // sempre na mesma ordem: a obra não troca de parede
    const nota = (c: { p: P }) => Math.hypot(c.p[0] - x, c.p[1] - z), cand = bons.filter((c) => usados.every((u) => Math.hypot(u.p[0] - c.p[0], u.p[1] - c.p[1]) > 2.9));
    usados.push((cand.length ? cand : bons).reduce((a, b) => (nota(b) < nota(a) ? b : a))); }
  const c = usados[i], fora = Math.max(0, ...vizinhos(c, larg / 2).map((q) => (q.p[0] - c.p[0]) * c.n[0] + (q.p[1] - c.p[1]) * c.n[1]));
  const abob = f === "crescente" && Math.abs(c.n[0]) > 0.5 ? L / 2 - meiaLarguraDaAbobada(topoDoQuadro) : 0; // na abóbada, quem encosta é o alto do quadro
  const d = fora + abob; return { x: c.p[0] + c.n[0] * d, z: c.p[1] + c.n[1] * d, nx: c.n[0], nz: c.n[1] };
}
const meiaLarguraDaAbobada = (y: number) => (MEDIDAS_FORMA.crescente.L / 2) * Math.sqrt(Math.max(0, 1 - (Math.max(0, y - 0.9) / 4.7) ** 2));
/** Luz da obra: ponto no teto cheio (nunca no vão da claraboia), a até 1,4 m da obra, na direção (dx, dz). */
export function luzNoTeto(f: FormaSala, x: number, z: number, dx: number, dz: number, H: number): { x: number; y: number; z: number } {
  const furo = f === "crescente" ? [] : claraboia(f).furo, pl = planta(f);
  for (const d of [1.4, 1.1, 0.8, 0.5, 0.2, 0]) { const px = x + dx * d, pz = z + dz * d;
    if (!dentroDaPlanta(pl, px, pz, 0.2)) continue;
    if (furo.length && (dentroDaPlanta(furo, px, pz, 0) || furo.some((q) => Math.hypot(q[0] - px, q[1] - pz) < 0.5))) continue;
    return { x: px, y: f === "crescente" ? 0.9 + 4.7 * Math.sqrt(1 - (px / (MEDIDAS_FORMA.crescente.L / 2)) ** 2) - 0.03 : H, z: pz }; }
  return { x, y: H, z };
}

/** Monta a sala inteira (menos o piso e as escadas, que a galeria faz). */
export function construirForma(g: THREE.Group, f: FormaSala, ctx: CtxForma) {
  const { L, C } = MEDIDAS_FORMA[f], H = ctx.H, pl = planta(f);
  const RF = 0.3;
  if (f === "crescente") { abobada(g, L, C, ctx); return; }
  const cl = claraboia(f);
  forro(g, pl, cl.furo, RF, H, new THREE.MeshStandardMaterial({ color: 0xf2efea, roughness: 0.95, emissive: 0xb4b0aa }));
  const { cx, cz } = pocoDaClaraboia(g, cl.furo, H, cl.poco, RF, cl.barras, DOMO[f]);
  // luz do dia caindo pela claraboia: mancha suave no piso
  const dia = ctx.luzDia(); dia.opacity = 0.18;
  const bb = new THREE.Box3().setFromPoints(cl.furo.map(([x, z]) => new THREE.Vector3(x, 0, z))), tam = bb.getSize(new THREE.Vector3());
  const d = new THREE.Mesh(new THREE.PlaneGeometry(tam.x * 1.5, tam.z * 1.5), dia); d.rotation.x = -Math.PI / 2; d.position.set(cx, 0.012, cz); d.renderOrder = 1; g.add(d);
  const janela = janelaDe(f, H);
  paredes(g, pl, ctx, janela, DOMO[f]);
  if (f === "recortes") ceuNoNicho(g, C, H);
  if (f === "rotunda") { // linhas douradas no piso: anel e raios, como no render
    const ouro = materialOuro();
    const anel = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.235, 128), ouro); anel.rotation.x = -Math.PI / 2; anel.position.set(0, 0.006, -C / 2); g.add(anel);
  }
  // (22/12) espiral SEM a coluna: a laje do forro fica em balanço livre (estilo Niemeyer), o meio da sala livre
  if (f === "octogono") { // frisos verticais de sombra nas 8 quinas (marcam o encontro das faces)
    const R8 = (C / 2) / Math.cos(Math.PI / 8), friso = new THREE.MeshBasicMaterial({ color: 0x8e8b86 });
    for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4 + Math.PI / 8, x = R8 * Math.cos(t), z = -C / 2 + R8 * Math.sin(t);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, H - 0.06, 0.03), friso); m.position.set(x * 0.998, GAP_PAREDE + (H - 0.06) / 2, -C / 2 + (z + C / 2) * 0.998); m.rotation.y = -t; g.add(m); }
  }
  bancos(g, f, ctx);
  if (f === "bloco") { // bloco branco no meio, quase até o teto, com luz quente no alto
    const x0 = -1.0, x1 = L / 2 - 2.6, z0 = -5.6, z1 = -11.4, bh = H - 0.3;
    const bk = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, bh, z0 - z1), ctx.parede); bk.position.set((x0 + x1) / 2, bh / 2, (z0 + z1) / 2); bk.castShadow = bk.receiveShadow = true; g.add(bk);
    const q = ctx.quente(); for (const [w, x, z, r] of [[x1 - x0, (x0 + x1) / 2, z0 + 0.01, 0], [x1 - x0, (x0 + x1) / 2, z1 - 0.01, Math.PI], [z0 - z1, x0 - 0.01, (z0 + z1) / 2, -Math.PI / 2], [z0 - z1, x1 + 0.01, (z0 + z1) / 2, Math.PI / 2]] as const) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.4), q); m.position.set(x, bh - 0.7, z); m.rotation.y = r; g.add(m); }
    ctx.bl.push([(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z0 - z1) / 2]);
  }
  if (f === "trevo") { // fresta preta em volta do forro, como no render
    const ns = normaisDentro(pl), pts = pl.map((p, i) => new THREE.Vector3(p[0] + ns[i][0] * 0.05, H - 0.01, p[1] + ns[i][1] * 0.05));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), pts.length * 2, 0.025, 4, true), new THREE.MeshBasicMaterial({ color: 0x151515 })));
  }
}

/** Sala da abóbada (render do crescente): paredes que sobem em curva até o alto, rasgo em crescente no fundo,
 *  sem sanca em cima: a fita de luz fica no pé das paredes. */
function abobada(g: THREE.Group, L: number, C: number, ctx: CtxForma) {
  const a = L / 2, base = 0.9, topo = 5.6, perf: [number, number][] = [];
  for (let k = 0; k <= 24; k++) { const t = (k / 24) * Math.PI / 2; perf.push([a * Math.cos(t), base + (topo - base) * Math.sin(t)]); }
  const meio = [[a, 0] as [number, number], ...perf]; const full = [...meio, ...meio.slice(0, -1).reverse().map(([x, y]) => [-x, y] as [number, number])];
  const pos: number[] = [], idx: number[] = [];
  full.forEach(([x, y]) => pos.push(x, y, 0, x, y, -C));
  for (let k = 0; k < full.length - 1; k++) { const i = k * 2; idx.push(i, i + 1, i + 2, i + 2, i + 1, i + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  // (22/12) menos brilho próprio (estourava em branco) e um degradê de curvatura por vértice: mais escuro no pé e na nascente
  // da curva, claro no alto: a concavidade da abóbada aparece
  const pm = (ctx.parede as THREE.MeshStandardMaterial).clone(); pm.side = THREE.DoubleSide; pm.emissive = new THREE.Color(0x6e6a65);
  const cor: number[] = []; full.forEach(([, y]) => { const t = Math.min(1, Math.max(0, (y - 0.2) / (topo - 0.2))), c = 0.74 + 0.26 * t * t * (3 - 2 * t); cor.push(c, c, c * 0.99, c, c, c * 0.99); });
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cor, 3));
  const pv = pm.clone(); pv.vertexColors = true; g.add(new THREE.Mesh(geo, pv));
  const sh = new THREE.Shape(); sh.moveTo(full[0][0], full[0][1]); for (const [x, y] of full.slice(1)) sh.lineTo(x, y); sh.closePath();
  for (const z of [0.0, -C]) { const e = new THREE.Mesh(new THREE.ShapeGeometry(sh), pm); e.position.z = z; g.add(e); }
  // crescente no fundo: faixa curva de luz do dia, fina nas pontas, com os montantes por cima
  const pts: P[] = [], inn: P[] = [];
  for (let k = 0; k <= 60; k++) { const t = Math.PI * (0.1 + 0.8 * (k / 60)), w = 1.05 * Math.pow(Math.sin(Math.PI * (k / 60)), 0.8) + 0.04;
    const x = 3.4 * Math.cos(t) + 0.2, y = 2.6 + 1.6 * Math.sin(t) + 0.6 * (k / 60); pts.push([x, y]); inn.push([x + 0.15, y - w]); }
  const cs = new THREE.Shape(); cs.moveTo(pts[0][0], pts[0][1]); for (const [x, y] of [...pts.slice(1), ...inn.reverse()]) cs.lineTo(x, y); cs.closePath();
  const cr = new THREE.Mesh(new THREE.ShapeGeometry(cs), new THREE.MeshBasicMaterial({ color: 0xf6f9ff })); cr.position.z = -C + 0.02; g.add(cr);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), ctx.luzDia()); (halo.material as THREE.MeshBasicMaterial).opacity = 0.24; // halo do rasgo mais fraco (sem estouro) halo.position.set(0, 3.2, -C + 0.04); g.add(halo);
  const alu = new THREE.MeshBasicMaterial({ color: 0xb6bcc2 });
  for (let k = 8; k < 60; k += 10) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.03), alu); m.position.set(pts[k][0], pts[k][1] - 0.06, -C + 0.05); g.add(m); }
  // fita de luz no pé das paredes (e o brilho dela no piso e na parede)
  const fita = new THREE.MeshBasicMaterial({ color: 0xffe9c8 }), q = ctx.quente();
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, C - 0.2), fita); f.position.set(s * (a - 0.03), 0.04, -C / 2); g.add(f); // filete contínuo no rodapé
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, C - 0.2), luzRodape()); fp.rotation.x = -Math.PI / 2; fp.position.set(s * (a - 0.27), 0.005, -C / 2); fp.renderOrder = 2; if (s > 0) fp.rotation.z = Math.PI; g.add(fp); // o brilho dele no piso
    const b = new THREE.Mesh(new THREE.PlaneGeometry(C - 0.2, 1.2), q); b.position.set(s * (a - 0.02), 0.62, -C / 2); b.rotation.set(Math.PI, s * Math.PI / 2, 0); g.add(b);
  }
  const fb = new THREE.Mesh(new THREE.BoxGeometry(L - 0.2, 0.04, 0.05), fita); fb.position.set(0, 0.04, -C + 0.03); g.add(fb);
  for (const s of [-1, 1]) { const ff = new THREE.Mesh(new THREE.BoxGeometry(a - 1.5, 0.04, 0.05), fita); ff.position.set(s * (a + 1.5) / 2, 0.04, -0.03); g.add(ff); } // e na frente, dos dois lados da escada
}
