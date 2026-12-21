import * as THREE from "three";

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
export const DOMO: Record<FormaSala | "onda", string> = {
  // (21/12) o "nublado-claro" é quase todo branco: pela claraboia não se via o céu; agora só céus com azul e nuvens, sem repetir na sala vizinha
  onda: "azul-nuvens", elipse: "nuvens-cheias", rotunda: "azul-nuvens", recortes: "azul-sol", octogono: "azul-sol-nuvens",
  espiral: "azul-nuvens-sol-alto", crescente: "azul-nuvens", bloco: "azul-sol", trevo: "nuvens-cheias", triangulo: "azul-sol-nuvens",
};

type P = [number, number]; // (x, z)
const rTrevo = (t: number) => 6.2 * (1 + 0.16 * Math.cos(3 * (t + Math.PI / 2)));
const TREVO_FRENTE = Math.max(...Array.from({ length: 720 }, (_, k) => { const t = (k / 720) * Math.PI * 2; return rTrevo(t) * Math.sin(t); })); // ponta da frente
const CENTRO_ESPIRAL: P = [1.3, -10.4]; // coluna da sala espiral (fora da passagem do meio)

/** Medidas de cada planta (largura L em x, comprimento C em z). */
export const MEDIDAS_FORMA: Record<FormaSala, { L: number; C: number }> = {
  elipse: { L: 12, C: 17 }, rotunda: { L: 14, C: 14 }, recortes: { L: 14, C: 17 }, octogono: { L: 14, C: 14 }, espiral: { L: 13, C: 17 },
  crescente: { L: 11, C: 16 }, bloco: { L: 14, C: 18 }, trevo: { L: 13.4, C: 12.6 }, triangulo: { L: 12, C: 16 },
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
    case "trevo": return polar(150, rTrevo, C, -TREVO_FRENTE);
    case "crescente": case "bloco": return densa([[-L / 2, 0], [L / 2, 0], [L / 2, -C], [-L / 2, -C]], 1.0);
    case "recortes": return simetrica([...linha([0, 0], [L / 2, 0]), ...linha([L / 2, 0], [L / 2, -5]), ...curva([L / 2, -5], [L / 2, -6.9], [L / 2 - 2.2, -6.9]),
      ...linha([L / 2 - 2.2, -6.9], [L / 2 - 2.2, -C + 4.6]), ...curva([L / 2 - 2.2, -C + 4.6], [L / 2 - 2.2, -C + 3.9], [L / 2 - 3.2, -C + 3.9]),
      ...linha([L / 2 - 3.2, -C + 3.9], [1.7, -C + 3.9]), ...linha([1.7, -C + 3.9], [1.7, -C]), [1.7, -C], [0, -C]]);
    case "triangulo": { const zs = [0, -1.4, -2.0, -6.0, -6.6, -C + 3]; // bordas das janelas estreitas
      const lado: P[] = zs.slice(0, -1).flatMap((z, k) => linha([L / 2, z], [L / 2, zs[k + 1]], 2.0));
      return simetrica([...linha([0, 0], [L / 2, 0]), ...lado, ...curva([L / 2, -C + 3], [L / 2 - 0.6, -C + 0.4], [0, -C], 12), [0, -C]]); }
  }
}

/** Claraboia de cada sala (contorno do vidro no forro). */
function claraboia(f: FormaSala): { furo: P[]; barras: [P, P][]; poco: number } {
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
  let temJanela = false, desdeMontante = 99; // montantes a cada ~1,1 m (parede curva tem vértices a cada palmo: virava "filme")
  for (let i = 0; i < N; i++) {
    const a = p[i], b = p[(i + 1) % N], j = janela((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    if (!j) { quad(a, b, ns[i], ns[(i + 1) % N], 0, H); continue; }
    temJanela = true;
    if (j[0] > 0) quad(a, b, ns[i], ns[(i + 1) % N], 0, j[0]);
    quad(a, b, ns[i], ns[(i + 1) % N], j[1], H);
    quad(a, b, ns[i], ns[(i + 1) % N], j[0], j[1], -0.02, vid, vidN);
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const antes = janela((p[(i - 1 + N) % N][0] + a[0]) / 2, (p[(i - 1 + N) % N][1] + a[1]) / 2);
    if (!antes || desdeMontante >= 1.1) { desdeMontante = 0;
      const mont = new THREE.Mesh(new THREE.BoxGeometry(0.06, j[1] - j[0], 0.08), caixilho); mont.position.set(a[0], (j[0] + j[1]) / 2, a[1]); mont.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(mont); }
    desdeMontante += l;
    const depois = janela((b[0] + p[(i + 2) % N][0]) / 2, (b[1] + p[(i + 2) % N][1]) / 2);
    if (!depois) { const mont = new THREE.Mesh(new THREE.BoxGeometry(0.06, j[1] - j[0], 0.08), caixilho); mont.position.set(b[0], (j[0] + j[1]) / 2, b[1]); mont.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(mont); }
    for (const y of [j[0], j[1]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(l + 0.02, 0.05, 0.1), caixilho); t.position.set((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2); t.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(t); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  const pm = (ctx.parede as THREE.MeshStandardMaterial).clone(); pm.side = THREE.DoubleSide;
  const w = new THREE.Mesh(geo, pm); w.receiveShadow = true; g.add(w);
  if (vid.length) { const gv = new THREE.BufferGeometry(); gv.setAttribute("position", new THREE.Float32BufferAttribute(vid, 3));
    g.add(new THREE.Mesh(gv, new THREE.MeshBasicMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide }))); }
  if (temJanela) { // lá fora: paisagem 360 em volta da sala
    const c = p.reduce((s, q) => [s[0] + q[0] / N, s[1] + q[1] / N], [0, 0]);
    // EMPRESARIAL (21/12): sem bosque lá fora; pela janela vê-se o MESMO céu da redoma da claraboia, em volta da sala.
    // Só até 30° acima do horizonte e desenhado depois da redoma (a redoma não corta a janela); abaixo do horizonte, a faixa logo acima dele (a 1ª faixa da foto tem chão).
    const geoP = new THREE.SphereGeometry(60, 64, 32, 0, Math.PI * 2, Math.PI / 3, Math.PI * 2 / 3), pa = geoP.getAttribute("position"), uvP = geoP.getAttribute("uv");
    for (let k = 0; k < pa.count; k++) uvP.setY(k, Math.max(0.04, Math.asin(Math.max(-1, Math.min(1, pa.getY(k) / 60))) / (Math.PI / 2))); // foto do domo: em cima o horizonte, embaixo o zênite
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
  const rp: number[] = [], rn: number[] = [];
  for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % N], j = janela((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); if (j && j[0] < 0.05) continue; quad(a, b, ns[i], ns[(i + 1) % N], 0, 0.045, 0.006, rp, rn); }
  const gr = new THREE.BufferGeometry(); gr.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3)); g.add(new THREE.Mesh(gr, ctx.grafite));
}

/** Fundo do nicho (recortes): um pátio estreito atrás do vidro, com o céu de nuvens de frente (o domo, perto do horizonte). */
function ceuNoNicho(g: THREE.Group, C: number, H: number) {
  const P = 1.4, W = 7, A = 9; // profundidade do pátio, largura e altura do céu
  const geo = new THREE.PlaneGeometry(W, A), uv = geo.getAttribute("uv") as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.1 + uv.getX(i) * 0.3, uv.getY(i) * 0.26); // embaixo o horizonte (alto da imagem), em cima mais céu
  const ceu = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: texturaDoDomo("nublado-claro"), fog: false })); ceu.position.set(0, A / 2 - 0.4, -C - P); g.add(ceu);
  const branco = new THREE.MeshBasicMaterial({ color: 0xe9eaec });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(W, P), branco); chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0.002, -C - P / 2); g.add(chao);
  for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(P, H + 0.4), new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.9, emissive: 0x8a8a8a, side: THREE.DoubleSide }));
    w.rotation.y = Math.PI / 2; w.position.set(sx * 1.75, (H + 0.4) / 2, -C - P / 2); g.add(w); }
}

/** Pátio de concreto com árvores atrás dos vidros grandes (octógono e rotunda, como nos renders). */
function patio(g: THREE.Group, cx: number, cz: number, R: number, cor: number, Rsala: number) {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 256; const c = cv.getContext("2d")!;
  c.fillStyle = cor === 0xc8c8c6 ? "#c9c9c7" : "#e9e6df"; c.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 3000; k++) { c.fillStyle = `rgba(0,0,0,${Math.random() * 0.04})`; c.fillRect(Math.random() * 512, Math.random() * 256, 2 + Math.random() * 6, 2 + Math.random() * 6); }
  if (cor === 0xc8c8c6) { c.fillStyle = "rgba(60,60,60,0.35)"; for (let x = 32; x < 512; x += 64) for (let y = 32; y < 256; y += 64) { c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
    c.fillStyle = "rgba(0,0,0,0.08)"; for (let x = 0; x < 512; x += 128) c.fillRect(x, 0, 1, 256); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(8, 1);
  const muro = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 8, 64, 1, true), new THREE.MeshStandardMaterial({ map: t, side: THREE.BackSide, roughness: 0.95, emissive: 0x555555, emissiveMap: t }));
  muro.position.set(cx, 4, cz); g.add(muro);
  // chão do pátio só FORA da sala (um anel): não tampa a escada nem o piso
  const chao = new THREE.Mesh(new THREE.RingGeometry(Rsala + 0.05, R, 64), new THREE.MeshStandardMaterial({ color: 0xbdbcb6, roughness: 1 })); chao.rotation.x = -Math.PI / 2; chao.position.set(cx, 0.001, cz); g.add(chao);
  // canteiros e árvores leves (tronco fino + copa de folhas soltas)
  const folha = new THREE.MeshStandardMaterial({ color: 0x7c9a52, roughness: 0.9 }), tronco = new THREE.MeshStandardMaterial({ color: 0x6b5b4b, roughness: 0.9 });
  const verde = new THREE.MeshStandardMaterial({ color: 0x5e7a3c, roughness: 1 });
  for (const a of [0.15, Math.PI - 0.15, Math.PI + 0.35, -0.35]) {
    const x = cx + Math.cos(a) * (R - 1.3), z = cz + Math.sin(a) * (R - 1.3);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 4.5, 8), tronco); tr.position.set(x, 2.25, z); g.add(tr);
    const copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 0), folha, 260), mm = new THREE.Matrix4();
    for (let k = 0; k < 260; k++) { const h = 2.2 + Math.random() * 3.6, r = (1 - (h - 2.2) / 4.2) * 1.3 * Math.random();
      const q = Math.random() * Math.PI * 2; mm.makeTranslation(x + r * Math.cos(q), h, z + r * Math.sin(q)); copa.setMatrixAt(k, mm); }
    g.add(copa);
    const moita = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.25, 24), verde); moita.position.set(x, 0.12, z); g.add(moita);
  }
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
  let janela: (x: number, z: number) => [number, number] | null = () => null;
  if (f === "elipse") janela = (x, z) => Math.abs(x) > 3.2 && z < -2.6 && z > -C + 2.8 ? [1.45, 1.95] : null;
  else if (f === "rotunda") janela = (x, z) => Math.abs(z + C / 2) < 1.4 && Math.abs(x) > 5 ? [0, 3.7] : null;
  else if (f === "octogono") janela = (x, z) => Math.abs(z + C / 2) < 2.7 && Math.abs(x) > 6.5 ? [0, H - 0.55] : null;
  else if (f === "recortes") janela = (x, z) => (Math.abs(x) > L / 2 - 0.1 && z < -0.6 && z > -4.6) ? [0, H - 0.45] : (Math.abs(x) < 1.7 && z < -C + 0.05) ? [0, H] : null; // fundo do nicho: vidro do chão ao teto para o céu (o usuário gostou, 21/12)
  else if (f === "triangulo") janela = (x, z) => Math.abs(x) > L / 2 - 0.1 && ((z < -1.4 && z > -2.0) || (z < -6.0 && z > -6.6)) ? [0, H - 0.15] : null;
  paredes(g, pl, ctx, janela, DOMO[f]);
  if (f === "recortes") ceuNoNicho(g, C, H);
  if (f === "rotunda" || f === "octogono") patio(g, 0, -C / 2, C / 2 + 2.6, f === "octogono" ? 0xc8c8c6 : 0xe9e6df, f === "octogono" ? (C / 2) / Math.cos(Math.PI / 8) : C / 2);
  if (f === "rotunda") { // linhas douradas no piso: anel e raios, como no render
    const ouro = new THREE.MeshBasicMaterial({ color: 0xb8975e });
    const anel = new THREE.Mesh(new THREE.RingGeometry(4.2, 4.235, 128), ouro); anel.rotation.x = -Math.PI / 2; anel.position.set(0, 0.006, -C / 2); g.add(anel);
  }
  if (f === "espiral") { // coluna no meio, de onde a espiral do forro se enrola
    const [ex, ez] = CENTRO_ESPIRAL, col = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, H, 48), ctx.parede); col.position.set(ex, H / 2, ez); g.add(col); ctx.bl.push([ex, ez, 0.8, 0.8]);
  }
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
  const pm = (ctx.parede as THREE.MeshStandardMaterial).clone(); pm.side = THREE.DoubleSide; pm.emissive = new THREE.Color(0xa29e98); g.add(new THREE.Mesh(geo, pm)); // abóbada clara (a luz do dia rebate nela)
  const sh = new THREE.Shape(); sh.moveTo(full[0][0], full[0][1]); for (const [x, y] of full.slice(1)) sh.lineTo(x, y); sh.closePath();
  for (const z of [0.0, -C]) { const e = new THREE.Mesh(new THREE.ShapeGeometry(sh), pm); e.position.z = z; g.add(e); }
  // crescente no fundo: faixa curva de luz do dia, fina nas pontas, com os montantes por cima
  const pts: P[] = [], inn: P[] = [];
  for (let k = 0; k <= 60; k++) { const t = Math.PI * (0.1 + 0.8 * (k / 60)), w = 1.05 * Math.pow(Math.sin(Math.PI * (k / 60)), 0.8) + 0.04;
    const x = 3.4 * Math.cos(t) + 0.2, y = 2.6 + 1.6 * Math.sin(t) + 0.6 * (k / 60); pts.push([x, y]); inn.push([x + 0.15, y - w]); }
  const cs = new THREE.Shape(); cs.moveTo(pts[0][0], pts[0][1]); for (const [x, y] of [...pts.slice(1), ...inn.reverse()]) cs.lineTo(x, y); cs.closePath();
  const cr = new THREE.Mesh(new THREE.ShapeGeometry(cs), new THREE.MeshBasicMaterial({ color: 0xf6f9ff })); cr.position.z = -C + 0.02; g.add(cr);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), ctx.luzDia()); (halo.material as THREE.MeshBasicMaterial).opacity = 0.45; halo.position.set(0, 3.2, -C + 0.04); g.add(halo);
  const alu = new THREE.MeshBasicMaterial({ color: 0xb6bcc2 });
  for (let k = 8; k < 60; k += 10) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.03), alu); m.position.set(pts[k][0], pts[k][1] - 0.06, -C + 0.05); g.add(m); }
  // fita de luz no pé das paredes (e o brilho dela no piso e na parede)
  const fita = new THREE.MeshBasicMaterial({ color: 0xffe9c8 }), q = ctx.quente();
  for (const s of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, C - 0.2), fita); f.position.set(s * (a - 0.03), 0.03, -C / 2); g.add(f);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(C - 0.2, 1.2), q); b.position.set(s * (a - 0.02), 0.62, -C / 2); b.rotation.set(Math.PI, s * Math.PI / 2, 0); g.add(b);
  }
  const fb = new THREE.Mesh(new THREE.BoxGeometry(L - 0.2, 0.03, 0.04), fita); fb.position.set(0, 0.03, -C + 0.03); g.add(fb);
}
