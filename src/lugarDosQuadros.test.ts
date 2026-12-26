import { expect, it } from "vitest";
import { empilhar, ladosDosQuadros } from "./lugarDosQuadros";
const arruma = (n: { x: number; y: number; larg: number; alt: number }[], w: number, h: number) => { const l = ladosDosQuadros(n, w), t = empilhar(n.map((q, i) => ({ y: q.y, alt: q.alt, ...l[i] })), h); return n.map((q, i) => ({ ...l[i], topo: t[i], alt: q.alt })); };
const semSobrepor = (r: ReturnType<typeof arruma>) => r.forEach((a, i) => r.slice(i + 1).forEach((b) => expect(a.esq + a.larg <= b.esq || b.esq + b.larg <= a.esq || a.topo + a.alt <= b.topo || b.topo + b.alt <= a.topo).toBe(true)));
it("dois números: um quadro para cada lado", () => {
  const r = arruma([{ x: 550, y: 200, larg: 400, alt: 100 }, { x: 500, y: 210, larg: 400, alt: 100 }], 1000, 600); expect(r.map((q) => q.lado)).toEqual(["d", "e"]); semSobrepor(r);
});
it("a foto do usuário (obra perto da borda esquerda, três números): nada em cima de nada e tudo dentro da tela", () => {
  const r = arruma([{ x: 242, y: 196, larg: 400, alt: 170 }, { x: 365, y: 368, larg: 400, alt: 115 }, { x: 278, y: 317, larg: 330, alt: 52 }], 798, 700);
  expect(r.map((q) => q.lado)).toEqual(["e", "d", "d"]); semSobrepor(r); for (const q of r) { expect(q.esq).toBeGreaterThanOrEqual(6); expect(q.esq + q.larg).toBeLessThanOrEqual(792); }
});
it("número colado na borda: o quadro vai para o lado que tem espaço; embaixo da tela, sobe", () => {
  const r = arruma([{ x: 60, y: 590, larg: 400, alt: 100 }, { x: 90, y: 595, larg: 400, alt: 100 }], 900, 600); expect(r.map((q) => q.lado)).toEqual(["d", "d"]); semSobrepor(r); for (const q of r) expect(q.topo + q.alt).toBeLessThanOrEqual(600);
});
it("não fica trocando de lado quando dois números quase empatam", () => {
  expect(ladosDosQuadros([{ x: 505, y: 0, larg: 300, antes: "e" }, { x: 500, y: 0, larg: 300, antes: "d" }], 1000).map((q) => q.lado)).toEqual(["e", "d"]);
});
it("obra aberta com quatro números (foto do usuário): dois quadros de cada lado, sem sobrepor", () => {
  const r = arruma([{ x: 649, y: 226, larg: 400, alt: 165 }, { x: 980, y: 520, larg: 400, alt: 95 }, { x: 844, y: 449, larg: 290, alt: 60 }, { x: 952, y: 577, larg: 320, alt: 66 }], 1860, 932);
  expect(r.map((q) => q.lado)).toEqual(["e", "d", "e", "d"]); semSobrepor(r);
});
/** Repete a conta como a tela faz, quadro a quadro, sem nada se mexer: o lado não pode mudar depois da 1ª vez. */
const parado = (n: { x: number; larg: number }[], w: number) => { let antes: ("e" | "d" | undefined)[] = n.map(() => undefined); const vistos: string[] = [];
  for (let k = 0; k < 8; k++) { const l = ladosDosQuadros(n.map((q, i) => ({ ...q, y: 0, antes: antes[i] })), w); vistos.push(JSON.stringify(l)); antes = l.map((x) => x.lado); } return new Set(vistos.slice(1)).size; };
it("número perto do meio não fica piscando de um lado para o outro (foto do usuário: A Condição Humana, nº 3)", () => {
  expect(parado([{ x: 608, larg: 360 }, { x: 324, larg: 360 }, { x: 384, larg: 360 }], 727)).toBe(1); expect(parado([{ x: 384, larg: 380 }], 727)).toBe(1);
  let s = 7; const a = (m: number) => { s = (s * 16807) % 2147483647; return s % m; };
  for (let k = 0; k < 20000; k++) { const w = 400 + a(900), n = Array.from({ length: 1 + a(7) }, () => ({ x: a(w), larg: 120 + a(280) })); expect(parado(n, w), JSON.stringify({ w, n })).toBe(1); }
});
it("quadro aberto não troca de lado enquanto couber, mesmo andando", () => {
  const q = (x: number) => ladosDosQuadros([{ x, y: 0, larg: 360, antes: "e", preso: true }, { x: 900, y: 0, larg: 300 }, { x: 40, y: 0, larg: 300 }], 1000)[0].lado; expect(q(420)).toBe("e"); expect(q(300)).toBe("e"); expect(q(60)).toBe("d");
});
