import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { CIVIS, SALAS_CIVIL, salaCivil, TITULO_CIVIL, type SalaCivil } from "./salasCivil";
import { construirPassagem, PASSAGEM, pisoPassagem } from "./salaCivilComum";
import { construirTributario, ehTributario, materiaisTributario, SALAS_TRIBUTARIO } from "./salasTributario";
import { ESTILOS, temGaleria } from "./components/GaleriaPorDentro";
import { SALAS_ADMINISTRATIVO } from "./salasNogueira";
import { FORMAS } from "./salasForma";

/** Tudo onde se chega andando da entrada, em qualquer andar. */
const passeio = (e: SalaCivil) => { const n = CIVIS[e], p = 0.1, visto = new Set<string>(), pontos: [number, number, number][] = [], fila: [number, number, number][] = [[0, -0.6, 0]];
  while (fila.length) { const [x, z, y] = fila.pop()!, k = `${Math.round(x / p)},${Math.round(z / p)},${Math.round(y)}`; if (visto.has(k)) continue; visto.add(k); pontos.push([x, z, y]); for (const [a, b] of [[p, 0], [-p, 0], [0, p], [0, -p]]) { const h = n.piso(x + a, z + b, undefined, y); if (h !== null && Math.abs(h - y) < 0.45) fila.push([x + a, z + b, h]); } }
  return (x: number, z: number, y: number, r = 0.25) => pontos.some(([a, b, c]) => Math.hypot(a - x, b - z) <= r && Math.abs(c - y) < 0.12); };
const comTela = <T,>(f: () => T): T => { const ctx = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true }), G = globalThis as Record<string, unknown>; G.document = { createElement: () => ({ getContext: () => ctx }), createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) }; try { return f(); } finally { delete G.document; } };

describe("Direito Civil · salas", () => {
  it("aulas 1 e 2 do Intensivo I têm sala; as outras ainda não", () => {
    expect([1, 2, 3].map((a) => salaCivil("Intensivo I", a))).toEqual(["nascimento", "capacidade", undefined]); expect(salaCivil("Intensivo II", 1)).toBeUndefined();
    expect(temGaleria("Direito Civil", "Intensivo I", 1)).toBe(true); expect(temGaleria("Direito Civil", "Intensivo I", 9)).toBe(false); expect(temGaleria("Direito Processual Civil", "Intensivo I", 1)).toBe(false);
    expect(new Set(Object.values(TITULO_CIVIL)).size).toBe(SALAS_CIVIL.length); expect(SALAS_CIVIL.every(ehTributario)).toBe(true);
    const outras = [...ESTILOS, ...FORMAS, ...SALAS_ADMINISTRATIVO, ...SALAS_TRIBUTARIO] as string[]; expect(SALAS_CIVIL.filter((e) => outras.includes(e))).toEqual([]);
  });
  it.each(SALAS_CIVIL)("%s: chega-se à porta e à frente de cada obra; ninguém atravessa parede nem vidro", (e) => {
    const n = CIVIS[e], em = passeio(e), s = n.saida; expect(em(s.x! + Math.sin(-s.rumo!) * 0.2, s.z - Math.cos(s.rumo!) * 0.2, s.y)).toBe(true); expect(em(0, 0.4, 0)).toBe(false); expect(em(0, -n.C - 0.3, 0, 0.5)).toBe(false);
    for (const l of n.lugares) { const d = l.chao !== undefined && l.chao !== l.y ? 2 : 1.3; expect(em(l.x + l.nx * d, l.z + l.nz * d, l.chao ?? l.y, 0.35), JSON.stringify(l)).toBe(true); } expect(n.lugares.length).toBeGreaterThanOrEqual(10);
  });
  it("Sala 1: sobe-se a escada até a varanda; dela não se cai; na água só pela ponte", () => { const em = passeio("nascimento"); expect(em(-7, -28, 5.4)).toBe(true); expect(em(-12.4, -21.4, 2.7)).toBe(true); expect(em(-4.8, -10, 5.4)).toBe(false); expect(em(5.5, -5, 0)).toBe(false); expect(em(5, -9.1, 0)).toBe(true); expect(em(-3.5, -18, 0)).toBe(false); expect(em(9, -30, 0)).toBe(true); });
  it("Sala 2: os três patamares, pelos degraus e pela rampa", () => { const em = passeio("capacidade"); expect(em(0, -5, 0)).toBe(true); expect(em(7.9, -19.5, 0.6)).toBe(true); expect(em(5, -14, 0.6)).toBe(false); expect(em(5, -6.4, 0)).toBe(true); expect(em(0, -30, 1.2)).toBe(true); expect(em(-7.6, -16.55, 0.6)).toBe(true); expect(CIVIS.capacidade.piso(6, -10.5)).toBeNull(); expect(CIVIS.capacidade.piso(-6.2, -15)).toBeNull(); });
  it("a passagem liga as duas portas", () => { for (let z = 0.3; z > -PASSAGEM - 0.3; z -= 0.1) expect(pisoPassagem(0, z)).toBe(0); expect(pisoPassagem(1, -1)).toBeNull(); });
  it.each(SALAS_CIVIL)("%s: é leve e usa só materiais que existem", async (e) => {
    const falso = () => new Proxy({ paraSala: { value: new THREE.Matrix4() } }, { get: (o, k) => (k === "paraSala" ? o.paraSala : new THREE.MeshBasicMaterial({ name: String(k) })) }) as never, reais = comTela(() => materiaisTributario(e)) as Record<string, unknown>;
    const g = new THREE.Group(); await construirTributario(g, falso(), { primeira: false, ultima: false }, e); construirPassagem(g, falso()); let tri = 0, pecas = 0;
    g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; pecas++; tri += (m.geometry.index?.count ?? m.geometry.getAttribute("position").count) / 3; const nome = (m.material as THREE.Material).name; expect(reais[nome], nome).toBeInstanceOf(THREE.Material); expect(Number.isFinite(new THREE.Box3().setFromObject(m).max.y), m.name).toBe(true); });
    console.log(e, pecas, tri); expect(pecas).toBeLessThan(85); expect(tri).toBeLessThan(170_000);
    let mudas = 0; g.traverse((o) => { mudas += (o.userData.mudas as number | undefined) ?? 0; }); console.log(e, "flores e folhagens", mudas); expect(mudas).toBeGreaterThan(5_000); expect(mudas).toBeLessThan(64_000);
    let rochas = 0; g.traverse((o) => { rochas += (o.userData.rochas as number | undefined) ?? 0; }); console.log(e, "rochas", rochas); expect(rochas).toBeGreaterThan(5_000); expect(rochas).toBeLessThan(110_000);
  });
});
