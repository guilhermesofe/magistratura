import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import * as THREE from "three";
import { SALAS_ADMINISTRATIVO } from "./salasNogueira";
import { Vida, type Especie, type Pouso, type Recanto } from "./bichos";
import { pisoDeFora, sobeAte, ANDAR } from "./escadaNaRocha";
import { pousosDaVaranda, cantosLivres, quemMora, vasoDaSala, type Materia } from "./habitantes";
// sala de 8 × 20 com uma parede no meio (vão de 2 m no centro)
const livre = (x: number, z: number, m = 0.25) => Math.abs(x) < 4 - m && z < -m && z > -20 + m && !(Math.abs(z + 10) < 0.2 + m && Math.abs(x) > 1);
const pousos: Pouso[] = [[-2, -3, "flor"], [2, -6, "chao"], [0, -8, "alto"], [0, -12, "chao"], [-3, -17, "flor"], [2, -15, "agua"]].map(([x, z, t]) => ({ x: x as number, y: t === "flor" ? 1 : 0, z: z as number, t: t as Pouso["t"] }));
const base: Recanto = { pousos, livre: (x, z) => livre(x, z, 0.1), teto: 3, chao: () => 0 };
const vive = (e: Especie, r: Recanto, s: number, olho: THREE.Vector3, seg: number, cada: (v: Vida, antes: string) => void) => { const v = new Vida(e, r, s); for (let t = 0; t < seg; t += 1 / 30) { const a = v.estado; v.anda(1 / 30, olho); cada(v, a); } return v; };
describe("pássaros e borboletas", () => {
  const olho = new THREE.Vector3(0, 1.6, -5);
  it("sala fechada: já estão lá, nunca saem e nunca atravessam parede", () => { const ruins: unknown[] = []; for (const e of ["pisco", "martim", "azul", "monarca", "beija", "coruja"] as Especie[]) for (let s = 1; s < 5; s++) vive(e, base, s, olho, 240, (v) => { const ok = v.estado !== "fora" && livre(v.p.x, v.p.z, -0.12) && v.p.y > -0.2 && v.p.y < 3.2 && v.tamanho > 0.99; if (!ok) ruins.push([e, s, v.estado, ...v.p.toArray().map((q) => +q.toFixed(2)), v.tamanho]); }); expect(ruins.slice(0, 3)).toEqual([]); });
  it("passagem aberta: entram e saem por ela; fechada, ninguém passa", () => { let aberta = true, saiu = 0, entrou = 0; const r: Recanto = { ...base, livre: (x, z) => base.livre(x, z) || (x < -3.8 && Math.abs(z + 4) < 1), porta: { dentro: new THREE.Vector3(-2.8, 1.8, -4), fora: new THREE.Vector3(-6, 1.8, -4), aberta: () => aberta } };
    const conta = (v: Vida, a: string) => { if (a !== "fora" && v.estado === "fora") { saiu++; expect(v.p.x).toBeLessThan(-5.8); } if (a === "fora" && v.estado === "voa") entrou++; }; const o = new THREE.Vector3(2, 1.6, -16); for (let s = 1; s < 9; s++) vive("pisco", r, s, o, 300, conta); expect(saiu).toBeGreaterThan(3); expect(entrou).toBeGreaterThan(3);
    aberta = false; saiu = entrou = 0; for (let s = 1; s < 9; s++) vive("pisco", r, s, o, 200, conta); expect(saiu + entrou).toBe(0); });
  it("chegam perto de quem visita", () => { for (const e of ["pisco", "monarca"] as Especie[]) { let perto = 99; vive(e, { ...base, pousos: pousos.filter((q) => q.z < -11 || q.z > -4) }, 3, olho, 240, (v) => { perto = Math.min(perto, Math.hypot(v.p.x - olho.x, v.p.z - olho.z)); }); expect(perto).toBeLessThan(2.3); } });
  it("com vidro no meio, pousam o mais perto que der", () => { let perto = 99; const o = new THREE.Vector3(6, 1.6, -6); for (let s = 1; s < 4; s++) vive("pisco", base, s, o, 300, (v) => { if (v.estado === "pousado") perto = Math.min(perto, Math.hypot(v.p.x - o.x, v.p.z - o.z)); }); expect(perto).toBeLessThan(4.1); });
  it("o dodô só anda no chão", () => { let andou = 0; vive("dodo", base, 2, olho, 200, (v) => { expect(v.p.y).toBe(0); if (v.estado === "anda") andou++; }); expect(andou).toBeGreaterThan(100); });
  it("coruja só à noite, martim só com água, e toda sala tem alguém", () => { for (const m of ["constitucional", "administrativo", "tributario", "civil", "empresarial"] as const) for (let i = 0; i < 20; i++) for (const a of [true, false]) { const q = quemMora(m, "x", i, a); expect(q.length).toBeGreaterThan(0); expect(q).not.toContain("coruja"); if (!a) expect(q).not.toContain("martim"); } expect(quemMora("constitucional", "noturna", 20, true)).toContain("coruja"); });
  it("cada sala tem a sua flor e a sua pedra, e as fotos existem", () => { const c = (m: Materia, l: string[]) => l.map((e, i) => vasoDaSala(m, e, i)).filter((x) => x !== null).map((x) => { expect(existsSync(`public/galerias/salas/${x.pedra[0]}`)).toBe(true); return x.pedra + x.flores.join(); });
    for (const [m, l] of [["administrativo", SALAS_ADMINISTRATIVO], ["constitucional", Array(20).fill("x")], ["empresarial", Array(9).fill("x")], ["tributario", Array(10).fill("x")]] as [Materia, string[]][]) { const v = c(m, l); expect(v.length).toBe(l.length); expect(new Set(v).size).toBe(v.length); } });
  it("vaso fica no canto, longe das obras", () => { const c = cantosLivres(-4, 4, -20, 0, livre, [{ x: -3.5, z: -3, r: 1 }, { x: 0, z: 0, r: 2.2 }]); expect(c.length).toBe(2); for (const q of c) { expect(livre(q.x, q.z, 0.4)).toBe(true); expect(Math.hypot(q.x + 3.5, q.z + 3)).toBeGreaterThan(1); } });
  it("cânion: pousa-se no piso de verdade da varanda, nos dois andares", () => { expect(sobeAte(2)).toBe(true); for (const y of [0, ANDAR]) for (const q of pousosDaVaranda(y)) if (q.t === "chao") expect(pisoDeFora(q.x, q.z, q.y)).toBe(y); });
});
