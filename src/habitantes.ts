/** Quem mora em cada sala, com que luz e com que vaso (regras em public/galerias/REGRAS.md). */
import * as THREE from "three";
import { porBando, porBichos, type Arranjo, type Especie, type Pouso, type Recanto, type Vivos } from "./bichos";
export type Materia = "constitucional" | "administrativo" | "tributario" | "civil" | "empresarial";
/** BORBOLETAS DIFERENTES EM CADA SALA (usuário, 28/12): 15 tipos; cada sala tem a sua dupla, que não se repete em nenhuma outra, e a vizinha não tem nenhuma igual. */
export const BORBOLETAS: Especie[] = ["azul", "monarca", "limao", "preta", "aurora", "safira", "tartaruga", "creme", "pavao", "cauda", "almirante", "branca", "dourada", "olhos", "laranjinha"];
const PRIMEIRA: Record<Materia, number> = { constitucional: 0, tributario: 21, administrativo: 37, civil: 45, empresarial: 75 }, PASSOS = [4, 5, 6, 7, 3, 2, 1];
export const duplaDa = (m: Materia, i: number): [Especie, Especie] => { const k = (PRIMEIRA[m] + i) % 105, a = k % 15; return [BORBOLETAS[a], BORBOLETAS[(a + PASSOS[Math.floor(k / 15)]) % 15]]; };
/** Coruja só à noite; martim-pescador só com água; beija-flor só com jardim; nas salas sérias, uma borboleta e, sala sim, sala não, um pisco. */
export function quemMora(m: Materia, est: string, i: number, agua: boolean): Especie[] {
  const [b, c] = duplaDa(m, i);
  if (est === "noturna") return ["coruja", ...Array<Especie>(34).fill("luzente")]; // usuário, 27/12: "muitas borboletas azuis que brilham no escuro"
  if (est === "crepusculo") return ["preta"];
  if (m === "civil") return ["beija", b, c, "pisco"];
  if (m === "constitucional") return agua ? ["martim", b, c] : [b, c, "pisco"];
  return i % 2 || m === "tributario" ? [b, c, "pisco"] : [b, c];
}
/** Sala aberta para fora recebe mais gente: duas borboletas e um passarinho que entram e saem (usuário, 28/12). */
export const visitas = (m: Materia, i: number): Especie[] => { const [b, c] = duplaDa(m, i); return [b, "pisco", c]; };
export const luzDosBichos = (m: Materia, est: string) => new THREE.Color(...(est === "noturna" ? [0.5, 0.55, 0.68] : est === "crepusculo" ? [0.95, 0.72, 0.54] : est === "nichosluz" ? [0.85, 0.76, 0.66] : m === "administrativo" ? [1.02, 0.93, 0.82] : [1.12, 1.08, 1.02]) as [number, number, number]);
/** Cores das rosas (usuário, 27/12: "cores diferentes destas rosas e texturas diferentes desses vasos"). */
export const ROSAS = { vermelha: "#c41018", branca: "#f4eee0", cha: "#efc08a", rosa: "#ee8fa6", amarela: "#f0b428", vinho: "#6e0a26", coral: "#f0603c", lilas: "#a878cc", violeta: "#5a34b4", azul: "#3c62c8" };
/** As pedras: a foto do usuário e, nas que são cinza por natureza, a cor. */
export const PEDRA = { crema: ["civica/crema.jpg", [1, 1, 1]], travertino: ["civica/travertino.jpg", [0.95, 0.88, 0.78]], noce: ["civica/noce.jpg", [1.35, 1.3, 1.25]], branco: ["marmore-branco.jpg", [1, 1, 1]], terracota: ["civil/terracota.jpg", [1.15, 0.42, 0.22]], arenito: ["civil/arenito.jpg", [1.45, 1.0, 0.6]], ardosia: ["tributario/ardosia.jpg", [0.28, 0.31, 0.33]], corten: ["tributario/corten.jpg", [1, 1, 1]] } as const;
type Pedra = keyof typeof PEDRA;
type Cor = keyof typeof ROSAS;
/** Um vaso de uma cor só, outro misturado ("rosas variadas dentro de um mesmo vaso também é lindo", usuário, 27/12). */
const NA_MADEIRA: Record<string, [Pedra, Cor[]]> = { mezanino: ["crema", ["vermelha"]], colunata: ["ardosia", ["branca", "rosa", "cha"]], cupula: ["branco", ["cha"]], nichosluz: ["corten", ["coral", "amarela", "vermelha"]], jardim: ["travertino", ["rosa", "branca", "lilas", "cha"]], plenario: ["noce", ["branca"]], arquivo: ["terracota", ["amarela", "branca"]], crepusculo: ["arenito", ["lilas", "vinho", "rosa"]] };
const PEDRAS: Partial<Record<Materia, Pedra[]>> = { constitucional: ["travertino", "noce", "arenito", "terracota", "ardosia"], empresarial: ["ardosia", "crema", "corten", "noce"], tributario: ["travertino", "ardosia", "crema", "corten"] };
const CORES: Partial<Record<Materia, Cor[][]>> = { constitucional: [["rosa"], ["branca", "vermelha"], ["vermelha"], ["amarela", "coral", "cha"], ["lilas"], ["branca", "rosa", "lilas"], ["cha"], ["vinho", "rosa", "branca"]], empresarial: [["branca"], ["vinho", "vermelha", "rosa"], ["cha", "branca"], ["vermelha"], ["lilas", "branca"]], tributario: [["violeta"], ["branca", "azul"], ["coral", "amarela"], ["azul"], ["amarela", "branca", "violeta"]] };
/** O vaso da sala: urna de rosas nas clássicas e brancas; a de pedra, com flores do campo, no concreto. Civil já tem jardim dentro. Pedra e flor mudam a cada sala. */
export function vasoDaSala(m: Materia, est: string, i: number): Arranjo | null {
  if (m === "civil" || est === "noturna") return null; const [pedra, cor] = NA_MADEIRA[est] ?? [PEDRAS[m]![i % PEDRAS[m]!.length], CORES[m]![i % CORES[m]!.length]];
  return m === "tributario" ? { nome: "urna-campo", h: 1.35, pedra: PEDRA[pedra], flores: cor.map((c) => ROSAS[c]) } : { nome: "urna-rosas", h: 1.02, pedra: PEDRA[pedra], flores: cor.map((c) => ROSAS[c]) }; }
/** Até dois cantos livres para vaso: rente à parede, longe das obras, das portas e um do outro. ocupado: onde ninguém pode pôr nada na frente. */
export function cantosLivres(x0: number, x1: number, z0: number, z1: number, livre: (x: number, z: number, m: number) => boolean, ocupado: { x: number; z: number; r: number }[], /** a sala sem contar o que está no chão dela */ dentro = livre, plano: (x: number, z: number) => boolean = () => true, quantos = 2) {
  const l: { x: number; z: number; n: number }[] = []; for (let x = x0; x <= x1; x += 0.2) for (let z = z0; z <= z1; z += 0.2) { if (!livre(x, z, 0.42)) continue; const g = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => !dentro(x + Math.cos((k * Math.PI) / 4) * 0.85, z + Math.sin((k * Math.PI) / 4) * 0.85, 0.05)).length; if (g < 3 || !plano(x, z)) continue; // rente à parede
    const d = Math.min(9, ...ocupado.map((o) => Math.hypot(o.x - x, o.z - z) - o.r)); if (d < 0) continue; l.push({ x, z, n: Math.min(g, 5) * 0.5 + Math.min(d, 1.5) - 0.05 * Math.abs(z - (z0 * 0.7 + z1 * 0.3)) }); }
  l.sort((a, b) => b.n - a.n); const r: { x: number; z: number }[] = []; for (const c of l) { if (r.length >= quantos) break; if (r.every((q) => Math.hypot(q.x - c.x, q.z - c.z) > 3)) r.push(c); } return r;
}
/** Pousos no chão, espalhados. */
export function pousosNoChao(x0: number, x1: number, z0: number, z1: number, livre: (x: number, z: number, m: number) => boolean, altura: (x: number, z: number) => number | null, semente: number): Pouso[] {
  let s = semente * 997 + 11; const ac = () => (s = (s * 16807) % 2147483647) / 2147483647, r: Pouso[] = []; for (let k = 0; k < 160 && r.length < 9; k++) { const x = x0 + ac() * (x1 - x0), z = z0 + ac() * (z1 - z0); if (!livre(x, z, 0.5) || r.some((q) => Math.hypot(q.x - x, q.z - z) < 1.4)) continue; const y = altura(x, z); if (y !== null) r.push({ x, y, z, t: "chao" }); } return r;
}
/** O jardim lá fora (Administrativo, Sala 5): o mais povoado de todos. x0: a face de fora da parede; zc: o eixo. */
export async function povoarJardim(g: THREE.Object3D, x0: number, zc: number, C: number): Promise<Vivos> {
  const Y = -0.05, p = (u: number, y: number, z: number, t: Pouso["t"]): Pouso => ({ x: x0 + u, y: Y + y, z, t }), luz = new THREE.Color(1.3, 1.26, 1.16), livre = (x: number, z: number) => x > x0 + 0.45 && x < x0 + 18 && z < -1.3 && z > -C - 10;
  const flores = [5.2, 9.4, -6.4, -10.4].map((d) => p(3.55, 1.0, zc - d, "flor")), canteiros = [5.4, 12.2].flatMap((a) => [-8.5, -5.6, -2.9, 2.9, 5.6].flatMap((d) => [p(a + 0.7, 0.68, zc + d, "flor"), p(a + 1.85, 1.0, zc + d - 0.4, "flor")])), urnas = [-3.4, 3.4, -9.9].map((d) => p(10.6, 1.52, zc + d, "flor"));
  const agua = [0, 1.1, 2.3, 3.4, 4.6, 5.6].map((a) => p(10.6 + Math.cos(a) * 1.38, 0.44, zc + Math.sin(a) * 1.38, "agua")), alto = [...[-8, -5, -2.6, 2.6, 4.4, 6.5].map((d) => p(4.2, 0.925, zc + d, "alto")), p(4.05, 1.12, zc + 2, "alto"), p(4.05, 1.12, zc - 2, "alto"), ...[-7, -4, 4, 7].map((d) => p(5.6, 0.5, zc + d, "alto"))], peitoril = [-9.6, -7.2, -4.4, -1.4, 1.2, 4, 7, 9.4].map((d) => p(0.6, 0, zc + d, "chao")), chao = [[1.2, -9], [2.2, -5.5], [1.4, -2], [2.6, 0.5], [1.3, 3.4], [2.4, 6.5], [1.6, 8.6]].map(([u, d]) => p(u, 0.0, zc + d, "chao"));
  const tudo: Recanto = { pousos: [...flores, ...canteiros, ...urnas, ...agua, ...alto, ...chao, ...peitoril, ...[[8, 0.7], [12.9, -0.8], [6.2, -0.6]].map(([u, d]) => p(u, 0.01, zc + d, "chao"))], livre, teto: 4.5, chao: (x) => (x < x0 + 3.1 ? Y : null) };
  const [a, c, d] = await Promise.all([porBichos(g, tudo, ["pisco", "pisco", "pisco", "martim", "beija", "pavao", "limao", "cauda", "safira", "laranja", "laranja"], luz, 5), porBando(g, new THREE.Vector3(x0, 0, zc), 46, 19, new THREE.Color(0.34, 0.36, 0.4), 4, 9), porBando(g, new THREE.Vector3(x0 + 13, 0, zc), 9, 4.6, luz, 9, 3, { tam: 0.24, ave: "pisco" })]);
  return { vidas: a.vidas, anda: (dt, olho) => { a.anda(dt, olho); c(dt); d(dt); } };
}
/** O CÂNION do Tributário visto das janelas: um bando que plana em círculo, sempre no rumo da janela (z do vidro). */
export const VIDRO_DO_CANION: Record<string, number> = { fortaleza: 0.42, nascente: 0.42, espera: 0.28, vozes: 0.28 };
export const bandoDaJanela = (g: THREE.Object3D, C: number, recuo: number, semente: number) => porBando(g, new THREE.Vector3(0, 0, -C - 62), 20, 10.5, new THREE.Color(0.2, 0.17, 0.16), semente, 6, { tam: 1.5, vidro: -C - recuo });
const Z_GRADE = -5.955, H_GRADE = 1.06; // o corrimão da varanda (escada.glb)
/** Pousos da varanda do cânion, num andar (y0): no corrimão e no piso. */
export const pousosDaVaranda = (y0: number): Pouso[] => [...[4.6, 6.1, 7.9, 9.4, 11.2, 13.1].map((x) => ({ x, y: y0 + H_GRADE, z: Z_GRADE, t: "alto" as const })), ...[5.2, 7.3, 9.1, 11.8, 13.6].map((x, k) => ({ x, y: y0, z: -3.0 - (k % 3) * 0.8, t: "chao" as const }))];
/** A escada na rocha: pássaros na varanda, que vêm do vazio do cânion e voltam para ele, e dois bandos planando, um no céu e outro lá embaixo, sobre o rio. */
export async function povoarCanion(g: THREE.Object3D, andar: number, sobe: boolean, semente: number): Promise<Vivos["anda"]> {
  const varanda = (y0: number): Recanto => ({ solido: (x, y, z) => !!(g.userData.metal as ((x: number, y: number, z: number) => boolean) | undefined)?.(x, y, z), pousos: pousosDaVaranda(y0), livre: (x, z) => (x > 3.95 && x < 14.7 && z < -2.1 && z > -9) || (z < -6.3 && z > -40 && x > -6 && x < 26), teto: y0 + 2.6, chao: (x, z) => (x > 4.2 && x < 14.5 && z < -2.4 && z > -5.6 ? y0 : null), porta: { dentro: new THREE.Vector3(8.6, y0 + 2, -7.4), fora: new THREE.Vector3(17, y0 + 5, -36), aberta: () => true } });
  const luz = new THREE.Color(1.12, 1.02, 0.9), l = await Promise.all([porBichos(g, varanda(0), ["pisco", "martim", "almirante", "dourada"], luz, semente), ...(sobe ? [porBichos(g, varanda(andar), ["pisco", "martim"], luz, semente + 5)] : [])]), escuro = new THREE.Color(0.2, 0.17, 0.16);
  const b = await Promise.all([porBando(g, new THREE.Vector3(6, 0, -62), 24, 31, escuro, semente, 7, { tam: 1.4 }), porBando(g, new THREE.Vector3(8, 0, -48), 20, -9, new THREE.Color(1.55, 1.7, 7), semente + 2, 5, { tam: 1.2 }), porBando(g, new THREE.Vector3(9, 0, -21), 8, -1.5, luz, semente + 4, 3, { tam: 0.42, ave: "martim" })]);
  return (dt, olho) => { for (const x of l) x.anda(dt, olho); for (const x of b) x(dt); };
}
