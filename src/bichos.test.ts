import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import * as THREE from "three";
import { SALAS_ADMINISTRATIVO } from "./salasNogueira";
import { foraDosPets, PETS_NA_SALA, Vida, type Especie, type Pouso, type Recanto } from "./bichos";
import { pisoDeFora, sobeAte, ANDAR } from "./escadaNaRocha";
import { pousosDaVaranda, cantosLivres, duplaDa, BORBOLETAS, quemMora, vasoDaSala, type Materia } from "./habitantes";
// sala de 8 × 20 com uma parede no meio (vão de 2 m no centro)
import { aberturasDe, vaosDe } from "./aberturas";
import { MEDIDAS_TRIBUTARIO, SALAS_TRIBUTARIO } from "./salasTributario";
import { FORMAS, MEDIDAS_FORMA } from "./salasForma";
const livre = (x: number, z: number, m = 0.25) => Math.abs(x) < 4 - m && z < -m && z > -20 + m && !(Math.abs(z + 10) < 0.2 + m && Math.abs(x) > 1);
const pousos: Pouso[] = [[-2, -3, "flor"], [2, -6, "chao"], [0, -8, "alto"], [0, -12, "chao"], [-3, -17, "flor"], [2, -15, "agua"]].map(([x, z, t]) => ({ x: x as number, y: t === "flor" ? 1 : 0, z: z as number, t: t as Pouso["t"] }));
const base: Recanto = { pousos, livre: (x, z) => livre(x, z, 0.1), teto: 3, chao: () => 0 };
const vive = (e: Especie, r: Recanto, s: number, olho: THREE.Vector3, seg: number, cada: (v: Vida, antes: string) => void) => { const v = new Vida(e, { ...r }, s); /* recanto próprio: pousos são de um bicho só */ for (let t = 0; t < seg; t += 1 / 30) { const a = v.estado; v.anda(1 / 30, olho); cada(v, a); } return v; };
describe("pássaros e borboletas", () => {
  const olho = new THREE.Vector3(0, 1.6, -5);
  it("sala fechada: já estão lá, nunca saem e nunca atravessam parede", () => { const ruins: unknown[] = []; for (const e of ["pisco", "martim", "azul", "cauda", "monarca", "beija", "coruja"] as Especie[]) for (let s = 1; s < 5; s++) vive(e, base, s, olho, 240, (v) => { const ok = v.estado !== "fora" && livre(v.p.x, v.p.z, -0.12) && v.p.y > -0.2 && v.p.y < 3.2 && v.tamanho > 0.99; if (!ok) ruins.push([e, s, v.estado, ...v.p.toArray().map((q) => +q.toFixed(2)), v.tamanho]); }); expect(ruins.slice(0, 3)).toEqual([]); });
  it("passagem aberta: entram e saem por ela; fechada, ninguém passa", () => { let aberta = true, saiu = 0, entrou = 0; const r: Recanto = { ...base, livre: (x, z) => base.livre(x, z) || (x < -3.8 && Math.abs(z + 4) < 1), porta: { dentro: new THREE.Vector3(-2.8, 1.8, -4), fora: new THREE.Vector3(-6, 1.8, -4), aberta: () => aberta } };
    const conta = (v: Vida, a: string) => { if (a !== "fora" && v.estado === "fora") { saiu++; expect(v.p.x).toBeLessThan(-5.8); } if (a === "fora" && v.estado === "voa") entrou++; }; const o = new THREE.Vector3(2, 1.6, -16); for (let s = 1; s < 9; s++) vive("pisco", r, s, o, 300, conta); expect(saiu).toBeGreaterThan(3); expect(entrou).toBeGreaterThan(3);
    aberta = false; saiu = entrou = 0; for (let s = 1; s < 9; s++) vive("pisco", r, s, o, 200, conta); expect(saiu + entrou).toBe(0); });
  it("chegam perto de quem visita", () => { for (const e of ["pisco", "monarca"] as Especie[]) { let perto = 99; vive(e, { ...base, pousos: pousos.filter((q) => q.z < -11 || q.z > -4) }, 3, olho, 240, (v) => { perto = Math.min(perto, Math.hypot(v.p.x - olho.x, v.p.z - olho.z)); }); expect(perto).toBeLessThan(2.3); } });
  it("com vidro no meio, pousam o mais perto que der", () => { let perto = 99; const o = new THREE.Vector3(6, 1.6, -6); for (let s = 1; s < 4; s++) vive("pisco", base, s, o, 300, (v) => { if (v.estado === "pousado") perto = Math.min(perto, Math.hypot(v.p.x - o.x, v.p.z - o.z)); }); expect(perto).toBeLessThan(4.1); });
  it("o dodô só anda no chão", () => { let andou = 0; vive("dodo", base, 2, olho, 200, (v) => { expect(v.p.y).toBe(0); if (v.estado === "anda") andou++; }); expect(andou).toBeGreaterThan(100); });
  it("coruja só à noite, martim só com água, e toda sala tem alguém", () => { for (const m of ["constitucional", "administrativo", "tributario", "civil", "empresarial"] as const) for (let i = 0; i < 20; i++) for (const a of [true, false]) { const q = quemMora(m, "x", i, a); expect(q.length).toBeGreaterThan(0); expect(q).not.toContain("coruja"); if (!a) expect(q).not.toContain("martim"); } expect(quemMora("constitucional", "noturna", 20, true)).toContain("coruja"); });
  it("cada sala tem a sua flor e a sua pedra, e as fotos existem", () => { const c = (m: Materia, l: string[]) => l.map((e, i) => vasoDaSala(m, e, i)).filter((x) => x !== null).map((x) => { expect(existsSync(`public/galerias/salas/${x.pedra[0]}`)).toBe(true); return x.pedra + x.flores.join(); });
    for (const [m, l] of [["administrativo", SALAS_ADMINISTRATIVO], ["constitucional", Array(20).fill("x")], ["empresarial", Array(9).fill("x")], ["tributario", Array(10).fill("x")]] as [Materia, string[]][]) { const v = c(m, l); expect(v.length).toBe(l.length); expect(new Set(v).size).toBe(v.length); } });
  it("cada sala tem a sua dupla de borboletas: nenhuma se repete, e a vizinha não tem nenhuma igual", () => { const vistas = new Set<string>(); let n = 0; for (const [m, q] of [["constitucional", 21], ["tributario", 16], ["administrativo", 8], ["civil", 30], ["empresarial", 10]] as const) for (let i = 0; i < q; i++) { const d = duplaDa(m, i); expect(d[0]).not.toBe(d[1]); vistas.add([...d].sort().join()); n++; if (i) for (const x of duplaDa(m, i - 1)) expect(d).not.toContain(x); } expect(vistas.size).toBe(n);
    for (const b of BORBOLETAS) expect(existsSync(`public/galerias/salas/bichos/asas/${b}.webp`) || existsSync(`public/galerias/salas/bichos/${b}.bicho`)).toBe(true); });
  it("vaso fica no canto, longe das obras", () => { const c = cantosLivres(-4, 4, -20, 0, livre, [{ x: -3.5, z: -3, r: 1 }, { x: 0, z: 0, r: 2.2 }]); expect(c.length).toBe(2); for (const q of c) { expect(livre(q.x, q.z, 0.4)).toBe(true); expect(Math.hypot(q.x + 3.5, q.z + 3)).toBeGreaterThan(1); } });
  it("cânion: pousa-se no piso de verdade da varanda, nos dois andares", () => { expect(sobeAte(2)).toBe(true); for (const y of [0, ANDAR]) for (const q of pousosDaVaranda(y)) if (q.t === "chao") expect(pisoDeFora(q.x, q.z, q.y)).toBe(y); });
  it("aberturas para fora: entram e saem pelo teto e pela parede, sempre por dentro do vão, e voam alto e baixo", () => {
    const teto = aberturasDe("zenital", 8, 20), parede = aberturasDe("janelas", 8, 20), vaos = [...vaosDe(teto, base.livre, () => 0), ...vaosDe(parede, base.livre, () => 0)]; expect(vaos.length).toBeGreaterThan(6);
    let sobe = 0, lado = 0, entrou = 0, alto = 0, baixo = 9; const o = new THREE.Vector3(2, 1.6, -16), ruins: unknown[] = [];
    for (const e of ["pisco", "azul", "monarca", "beija"] as Especie[]) for (let s = 1; s < 7; s++) vive(e, { ...base, vaos, alto: 3 }, s, o, 240, (v, a) => { const { x, y, z } = v.p; if (a === "fora" && v.estado === "voa") entrou++; if (v.estado === "fora") { if (a !== "fora") y > 4.8 ? sobe++ : lado++; return; }
      if (y > 4.3 && !(teto[0].t === "teto" && Math.abs(x) < 1.75 && Math.abs(z + 10) < 1.75) || Math.abs(x) > 4.05 && Math.abs(x) < 4.6 && !(parede as { z: number }[]).some((w) => Math.hypot(z - w.z, y - 2.1) < 0.8)) ruins.push([e, s, x, y, z]); if (v.estado === "voa" && y < 3.1) { alto = Math.max(alto, y); baixo = Math.min(baixo, y); } });
    expect(ruins.slice(0, 3)).toEqual([]); expect(sobe).toBeGreaterThan(3); expect(lado).toBeGreaterThan(3); expect(entrou).toBeGreaterThan(8); expect(alto).toBeGreaterThan(2.6); expect(baixo).toBeLessThan(0.6); });
  it("toda sala de Tributário tem por onde entrar; vidro nunca é passagem", () => { for (const e of SALAS_TRIBUTARIO) { const { L, C } = MEDIDAS_TRIBUTARIO[e]; expect(vaosDe(aberturasDe(e, L, C), () => true, () => 0).length).toBeGreaterThan(0); }
    for (const f of FORMAS) if (f !== "crescente") expect(vaosDe(aberturasDe(f, MEDIDAS_FORMA[f].L, MEDIDAS_FORMA[f].C), () => true, () => 0).length).toBeGreaterThan(0); for (const e of ["vidro", "noturna", "shed", "sanca", "crescente"]) expect(aberturasDe(e, 8, 20)).toEqual([]); });
});

describe("não voam no meio do metal (pousam, mas não voam no meio; usuário, 29/12)", () => {
  it("solidoDe marca o metal e a folga em volta, e deixa o resto livre", async () => {
    const { solidoDe } = await import("./solidos"), geo = new THREE.BoxGeometry(0.05, 1, 6), s = solidoDe([geo], 0.1, 1);
    expect(s(0, 0, 0)).toBe(true); expect(s(0.1, 0, 0)).toBe(true); expect(s(0.5, 0, 0)).toBe(false); expect(s(0, 0.9, 0)).toBe(false);
  });
  it("com uma grade de metal no caminho, borboletas e pássaros dão a volta (nunca no meio), e ainda pousam", async () => {
    const { solidoDe } = await import("./solidos"), grade = solidoDe([new THREE.BoxGeometry(0.06, 1.2, 8).translate(6, 0.6, 0)], 0.1, 1);
    for (const e of ["almirante", "pisco"] as Especie[]) {
      const r: Recanto = { pousos: [{ x: 1, y: 0.2, z: 0, rumo: 0 } as never, { x: 11, y: 0.2, z: 0, rumo: 0 } as never], livre: (x, z) => x > -1 && x < 13 && z > -9 && z < 9, teto: 4, solido: grade };
      let dentro = 0, pousou = 0, antes = "";
      vive(e, r, 5, new THREE.Vector3(6, 1.6, 4), 240, (v, a) => { if (v.estado === "voa" && grade(v.p.x, v.p.y, v.p.z)) dentro++; if (v.estado === "pousado" && a === "voa") pousou++; antes = a; });
      expect(antes).toBeTruthy(); expect(dentro, e).toBeLessThan(3); expect(pousou, e).toBeGreaterThan(0);
    }
  });
});

describe("ninguém fica dentro do gato (usuário, 30/12)", () => {
  it("borboletas e pássaros contornam o gato no caminho e ainda pousam; quem está pousado levanta voo se ele chega em cima", () => {
    try {
      for (const e of ["almirante", "pisco"] as Especie[]) {
        PETS_NA_SALA.corpos = [[5.7, 0.8, 0, 6.3, 1.1, 0, 0.3]];
        const r: Recanto = { pousos: [{ x: 1, y: 0.2, z: 0, rumo: 0 } as never, { x: 11, y: 0.2, z: 0, rumo: 0 } as never], livre: (x, z) => x > -1 && x < 13 && z > -9 && z < 9, teto: 4 };
        let dentro = 0, pousou = 0, antes = "";
        const v = vive(e, r, 5, new THREE.Vector3(6, 1.6, 4), 240, (v, a) => { if (foraDosPets(v.p, undefined, false)) dentro++; if (v.estado === "pousado" && a === "voa") pousou++; antes = a; });
        expect(antes).toBeTruthy(); expect(dentro, e).toBe(0); expect(pousou, e).toBeGreaterThan(0); void v;
        const w = new Vida(e, r, 9), olho = new THREE.Vector3(6, 1.6, 4); for (let i = 0; i < 6000 && w.estado !== "pousado"; i++) w.anda(1 / 30, olho); expect(w.estado).toBe("pousado");
        PETS_NA_SALA.corpos = [[w.p.x - 0.2, w.p.y, w.p.z, w.p.x + 0.2, w.p.y, w.p.z, 0.25]]; let t = 0; while (foraDosPets(w.p, undefined, false) && t < 3) { w.anda(1 / 30, olho); t += 1 / 30; } expect(t, e).toBeLessThan(2);
      }
    } finally { PETS_NA_SALA.corpos = []; }
  });
});

describe("um pouso, um bicho (nunca uma borboleta sobre a outra)", () => {
  it("em um recanto com poucos pousos, dois bichos nunca ficam pousados a menos de 35 cm", () => {
    const r: Recanto = { pousos: Array.from({ length: 6 }, (_, k) => ({ x: k * 0.8, y: 0.3, z: 0, t: "flor" }) as Pouso), livre: () => true, teto: 3 };
    const vs = Array.from({ length: 5 }, (_, k) => new Vida("almirante", r, k + 3)); let juntas = 0; const olho = new THREE.Vector3(2, 1.6, 6);
    for (let t = 0; t < 600; t += 1 / 30) { for (const v of vs) v.anda(1 / 30, olho); for (let a = 0; a < vs.length; a++) for (let b = a + 1; b < vs.length; b++) if (vs[a].estado === "pousado" && vs[b].estado === "pousado" && Math.hypot(vs[a].p.x - vs[b].p.x, vs[a].p.z - vs[b].p.z) < 0.3) juntas++; }
    expect(juntas).toBe(0);
  });
});
