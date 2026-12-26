import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { construirTributario, FORTALEZA, LUGARES_TRIBUTARIO, materiaisTributario, MEDIDAS_TRIBUTARIO, NOVAS, pisoTributario, rampaDaEscada, saidaTributario, SALAS_TRIBUTARIO, salaTributario, type SalaTributario, TITULO_TRIBUTARIO } from "./salasTributario";
import { construirNascente, lugaresNascente, NASCENTE, pisoNascente, PORTA_NASCENTE } from "./salaNascente";
import { FORMAS } from "./salasForma";
import { SALAS_ADMINISTRATIVO } from "./salasNogueira";
import { ANDAR, PORTA_DE_CIMA, sobeAte } from "./escadaNaRocha";
import { ESTILOS, temGaleria } from "./components/GaleriaPorDentro";

const passeia = (de: [number, number, number], ate: (x: number, z: number, y: number) => boolean, passo = 0.08) => { // anda em passos pequenos, como no teclado
  const visto = new Set<string>(), fila = [de];
  while (fila.length) { const [x, z, y] = fila.pop()!, k = `${Math.round((x - de[0]) / passo)},${Math.round((z - de[1]) / passo)},${Math.round(y * 2)}`; if (visto.has(k)) continue; visto.add(k); if (ate(x, z, y)) return true;
    for (const [a, b] of [[passo, 0], [-passo, 0], [0, passo], [0, -passo]]) { const h = pisoTributario(x + a, z + b, y); if (h !== null && Math.abs(h - y) < 0.45) fila.push([x + a, z + b, h]); } }
  return false;
};
const ENTRADA: [number, number, number] = [0.6, -0.6, 0];
describe("Tributário · Sala 1, A Fortaleza das Limitações", () => {
  it("abre nas aulas de poder de tributar e limitações do Intensivo I", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].filter((a) => salaTributario("Intensivo I", a))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(salaTributario("Intensivo II", 1)).toBe("incidencia"); expect(salaTributario("Intensivo II", 2)).toBe("solidariedade"); expect(salaTributario("Intensivo II", 3)).toBeUndefined(); expect(salaTributario("Intensivo I", 9)).toBeUndefined(); expect(temGaleria("Direito Tributário", "Intensivo I", 5)).toBe(true); expect(temGaleria("Direito Tributário", "Direito Financeiro", 5)).toBe(false);
  });
  it("da entrada se chega ao fundo, à escada, à passarela inteira e ao patamar", () => {
    expect(passeia(ENTRADA, (_x, z) => z < -FORTALEZA.C + 0.6)).toBe(true); expect(passeia(ENTRADA, (x, z, y) => y > 4.7 && x < -5.5 && z > -1)).toBe(true);
    expect(passeia(ENTRADA, (x, _z, y) => y > 4.7 && x > -1.8)).toBe(true); expect(passeia(ENTRADA, (x, z) => x < -6.9 && Math.abs(z - saidaTributario().z) < 0.3)).toBe(true);
    expect(passeia([-6, -2, 4.8], (x, _z, y) => x > 2 && y < 0.1)).toBe(true); // e se desce de volta
  });
  it("os guarda-corpos são barreiras: ninguém cai da passarela nem sai pela lateral da escada", () => {
    expect(pisoTributario(-4, -5, 4.8)).toBeNull(); expect(pisoTributario(-3, -20.5, 4.8)).toBeNull(); const lado = pisoTributario(-3.25 + 1.2, -14, rampaDaEscada(-14)); expect(lado === null || rampaDaEscada(-14) - lado > 0.45).toBe(true);
    expect(passeia(ENTRADA, (x, z, y) => y > 1 && (x > -1.4 || (z > -8 && x > -4.7)))).toBe(false);
  });
  it("a escada é uma rampa lisa, sem quina", () => { let a = rampaDaEscada(0); for (let z = 0; z > -19; z -= 0.02) { const h = rampaDaEscada(z); expect(h - a).toBeGreaterThanOrEqual(0); expect(h - a).toBeLessThan(0.02); a = h; } expect(a).toBe(4.8); });
  it("um lugar por contraforte, alcançável para olhar", () => {
    expect(new Set(LUGARES_TRIBUTARIO.map((l) => [l.x, l.y, l.z].join())).size).toBe(LUGARES_TRIBUTARIO.length); expect(LUGARES_TRIBUTARIO.length).toBeGreaterThanOrEqual(13);
    for (const l of LUGARES_TRIBUTARIO) expect(pisoTributario(l.x + l.nx * 1, l.z, l.y), JSON.stringify(l)).toBe(l.y);
  });
  it("é leve: poucas peças e poucos triângulos", async () => {
    const mats = new Proxy({ paraSala: { value: new THREE.Matrix4() } }, { get: (o, k) => (k === "paraSala" ? o.paraSala : new THREE.MeshBasicMaterial({ name: String(k) })) }) as never, g = new THREE.Group();
    await construirTributario(g, mats, { primeira: true, ultima: true }); let tri = 0, pecas = 0; g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { pecas++; tri += (m.geometry.index?.count ?? m.geometry.getAttribute("position").count) / 3; } });
    expect(pecas).toBeLessThan(20); expect(tri).toBeLessThan(40_000); expect(g.getObjectByName("mezanino-provisorio")).toBeTruthy();
  });
});

describe("Tributário · Sala 2, A Nascente dos Tributos", () => {
  const anda = (ate: (x: number, z: number) => boolean) => { const p = 0.08, visto = new Set<string>(), fila: [number, number][] = [[0, -0.64]];
    while (fila.length) { const [x, z] = fila.pop()!, k = `${Math.round(x / p)},${Math.round(z / p)}`; if (visto.has(k)) continue; visto.add(k); if (ate(x, z)) return true; for (const [a, b] of [[p, 0], [-p, 0], [0, p], [0, -p]]) if (pisoNascente(x + a, z + b) !== null) fila.push([x + a, z + b]); }
    return false; };
  it("da entrada se chega à janela, à porta e à parede da direita; ninguém pisa na água nem atravessa as paredes", () => {
    expect(anda((x, z) => z < -NASCENTE.C + 1.7 && Math.abs(x) < 0.3)).toBe(true); expect(anda((x, z) => x < -6 && Math.abs(z - PORTA_NASCENTE) < 0.3)).toBe(true); expect(anda((x) => x > 5.4)).toBe(true);
    expect(anda((x, z) => x < 0.7 && z < -2.4 && z > -23.2)).toBe(false); expect(anda((x, z) => x > 6 || z > 0 || z < -NASCENTE.C || x < -NASCENTE.L / 2 - 0.2)).toBe(false);
  });
  it("os lugares são todos diferentes e dá para chegar na frente de cada obra do piso", () => {
    expect(new Set(lugaresNascente.map((l) => [l.x, l.z].join())).size).toBe(lugaresNascente.length);
    for (const l of lugaresNascente.filter((q) => q.y === 0)) expect(pisoNascente(l.x + l.nx * 1.1, l.z + l.nz * 1.1), JSON.stringify(l)).toBe(0);
  });
  it("é leve e a água cobre o tanque", async () => {
    const mats = new Proxy({}, { get: (_o, k) => new THREE.MeshBasicMaterial({ name: String(k) }) }) as never, g = new THREE.Group(); await construirNascente(g, mats, { primeira: false, ultima: true }, () => {});
    let tri = 0, pecas = 0; g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { pecas++; tri += (m.geometry.index?.count ?? m.geometry.getAttribute("position").count) / 3; } });
    expect(pecas).toBeLessThan(24); expect(tri).toBeLessThan(20_000); const b = new THREE.Box3().setFromObject(g.getObjectByName("agua")!); expect(b.max.y).toBeLessThan(0); expect(b.max.x).toBeCloseTo(0.8);
  });
});

describe("Tributário · salas do molde (3 em diante)", () => {
  const nomes = Object.keys(NOVAS) as (keyof typeof NOVAS)[], mats = () => new Proxy({ paraSala: { value: new THREE.Matrix4() } }, { get: (o, k) => (k === "paraSala" ? o.paraSala : new THREE.MeshBasicMaterial({ name: String(k) })) }) as never;
  const alcance = (e: SalaTributario) => { const n = NOVAS[e as keyof typeof NOVAS], p = 0.1, visto = new Map<string, number>(), fila: [number, number, number][] = [[0, -0.6, 0]]; // tudo onde se chega andando
    while (fila.length) { const [x, z, y] = fila.pop()!, k = `${Math.round(x / p)},${Math.round(z / p)}`; if (visto.has(k)) continue; visto.set(k, y); for (const [a, b] of [[p, 0], [-p, 0], [0, p], [0, -p]]) { const h = n.piso(x + a, z + b); if (h !== null) { expect(Math.abs(h - y), `${e} degrau em ${x},${z}`).toBeLessThan(0.3); fila.push([x + a, z + b, h]); } } }
    return (x: number, z: number, r = 0.2) => { for (const [k, y] of visto) { const [a, b] = k.split(",").map((v) => Number(v) * p); if (Math.hypot(a - x, b - z) <= r) return y; } return null; }; };
  it("nenhum apelido repete o de uma sala de outra matéria (as medidas se misturariam)", () => { const outras = [...ESTILOS, ...FORMAS, ...SALAS_ADMINISTRATIVO] as string[]; expect(SALAS_TRIBUTARIO.filter((e) => outras.includes(e))).toEqual([]); });
  it("uma aula por sala, na ordem do Intensivo I", () => { expect([1, 2, 3, 4, 5, 6, 7, 8].map((a) => salaTributario("Intensivo I", a))).toEqual(SALAS_TRIBUTARIO.slice(0, 8)); expect(new Set(Object.values(TITULO_TRIBUTARIO)).size).toBe(SALAS_TRIBUTARIO.length); });
  it.each(nomes)("%s: chega-se à porta de saída e à frente de cada obra; ninguém atravessa as paredes", (e) => {
    const n = NOVAS[e], em = alcance(e); expect(em(-n.L / 2 - 0.05, n.saida.z)).toBe(n.saida.y); expect(em(n.L / 2 + 0.3, -5, 0.3)).toBeNull(); expect(em(0, 0.4)).toBeNull(); expect(em(0, -n.C - 0.3)).toBeNull();
    for (const l of n.lugares) expect(em(l.x + l.nx * 1.15, l.z + l.nz * 1.15, 0.25), `${e} ${JSON.stringify(l)}`).toBeCloseTo(l.y, 1);
    expect(new Set(n.lugares.map((l) => [l.x, l.z].join())).size).toBe(n.lugares.length); expect(n.lugares.length).toBeGreaterThanOrEqual(8);
  });
  it.each(nomes)("%s: é leve e usa só materiais que existem", async (e) => {
    const g = new THREE.Group(); await construirTributario(g, mats(), { primeira: false, ultima: false }, e); const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }); (globalThis as Record<string, unknown>).document = { createElement: () => ({ getContext: () => ctx }), createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) }; const reais = materiaisTributario(e) as Record<string, unknown>; delete (globalThis as Record<string, unknown>).document; let tri = 0, pecas = 0;
    g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; pecas++; tri += (m.geometry.index?.count ?? m.geometry.getAttribute("position").count) / 3; expect(reais[(m.material as THREE.Material).name], (m.material as THREE.Material).name).toBeInstanceOf(THREE.Material); });
    expect(pecas).toBeLessThan(28); expect(tri).toBeLessThan(12_000); expect(g.getObjectByName("porta-saida")!.position.y).toBe(NOVAS[e].saida.y);
  });
  it("duas por andar: as vizinhas não se tocam e, nas empilhadas, um piso fica bem longe do outro", () => {
    const caixas: { b: THREE.Box3; e: string }[] = []; let m = new THREE.Matrix4();
    SALAS_TRIBUTARIO.forEach((e, i) => { const { L, C } = MEDIDAS_TRIBUTARIO[e], alto = e === "portico" || e === "nascente" ? 10 : e === "fortaleza" ? 12 : e === "incidencia" || e === "solidariedade" ? 9.5 : 8.8;
      if (i) { const a = SALAS_TRIBUTARIO[i - 1], s = saidaTributario(a); m = m.clone().multiply(new THREE.Matrix4().makeTranslation(-MEDIDAS_TRIBUTARIO[a].L / 2 - 0.1, s.y, s.z)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)).multiply(new THREE.Matrix4().makeTranslation(PORTA_DE_CIMA, sobeAte(i) ? ANDAR : 0, 0)).multiply(new THREE.Matrix4().makeRotationY(Math.PI)); }
      const b = new THREE.Box3(new THREE.Vector3(-L / 2, 0, -C), new THREE.Vector3(L / 2, alto, 0)).applyMatrix4(m).expandByScalar(-0.01); caixas.forEach((o, k) => { if (k === i - 1) expect(b.intersectsBox(o.b), `${e} x ${o.e}`).toBe(false); // vizinhas aparecem juntas pela porta aberta
        const emPlanta = b.min.x < o.b.max.x && b.max.x > o.b.min.x && b.min.z < o.b.max.z && b.max.z > o.b.min.z; if (emPlanta) expect(Math.abs(b.min.y - o.b.min.y), `${e} em cima de ${o.e}`).toBeGreaterThan(4.5); }); // as outras nunca se veem juntas: basta que os pisos não se confundam
      caixas.push({ b, e }); });
  });
});
