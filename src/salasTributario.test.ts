import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { construirTributario, corredorTributario, FORTALEZA, LUGARES_TRIBUTARIO, pisoTributario, rampaDaEscada, saidaTributario, salaTributario } from "./salasTributario";
import { construirNascente, lugaresNascente, NASCENTE, pisoNascente, PORTA_NASCENTE } from "./salaNascente";
import { temGaleria } from "./components/GaleriaPorDentro";

const passeia = (de: [number, number, number], ate: (x: number, z: number, y: number) => boolean, passo = 0.08) => { // anda em passos pequenos, como no teclado
  const visto = new Set<string>(), fila = [de];
  while (fila.length) { const [x, z, y] = fila.pop()!, k = `${Math.round((x - de[0]) / passo)},${Math.round((z - de[1]) / passo)},${Math.round(y * 2)}`; if (visto.has(k)) continue; visto.add(k); if (ate(x, z, y)) return true;
    for (const [a, b] of [[passo, 0], [-passo, 0], [0, passo], [0, -passo]]) { const h = pisoTributario(x + a, z + b, y); if (h !== null && Math.abs(h - y) < 0.45) fila.push([x + a, z + b, h]); } }
  return false;
};
const ENTRADA: [number, number, number] = [0.6, -0.6, 0];
describe("Tributário · Sala 1, A Fortaleza das Limitações", () => {
  it("abre nas aulas de poder de tributar e limitações do Intensivo I", () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8].filter((a) => salaTributario("Intensivo I", a))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]); expect([1, 2, 3, 4, 5, 6, 7, 8].filter((a) => salaTributario("Intensivo I", a) === "nascente")).toEqual([2, 3]);
    expect(salaTributario("Intensivo II", 1)).toBeUndefined(); expect(temGaleria("Direito Tributário", "Intensivo I", 5)).toBe(true); expect(temGaleria("Direito Tributário", "Direito Financeiro", 5)).toBe(false);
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
    const c = new THREE.Group(); corredorTributario(c, 6, 2.4, mats); expect(c.children.length).toBeGreaterThan(2);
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
