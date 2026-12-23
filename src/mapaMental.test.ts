import { aparar, corta, rotaDaSeta, tamanhoDoFio, type Ponto } from "./rotaDaSeta";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { ladosCertos, chaveEsticada, naAlca as naBolinha, novaChave, pontasDaChave, tracoDaChave, comLugar, semMexer, alcaDe, colchetes, naAlca, tamanhoPuxado, TAMANHOS, comTamanho, comSeta, curvaDaSeta, setaEm, acharNo, arranjar, arrumado, comFilho, folha, ideiaEm, letraEm, marcasDoTexto, mudarNo, novoNo, paiDe, semNo, vazio, type Caixa, type No } from "./mapaMental";
import { acharParede, medidasDoPapel, medidasLivres, naTrilha, retDaObra, type Ret, type Trilha, papelNaParede, pontoDaTrilha, trilhaDaParede } from "./mapaNaParede";
const medir = (t: string) => t.length * 8;
const no = (id: string, t = id): No => ({ ...novoNo(t), id });
const encosta = (a: Caixa, b: Caixa) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 1 && Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 1;
const grande = () => { let r = no("r", "Sociedade"); for (let i = 0; i < 7; i++) { r = comFilho(r, "r", no(`a${i}`, "Elemento do contrato de sociedade empresária número " + i)); for (let j = 0; j < 4; j++) { r = comFilho(r, `a${i}`, no(`a${i}b${j}`, "ideia de dentro")); r = comFilho(r, `a${i}b${j}`, no(`a${i}b${j}c`, "mais fundo, com um texto bem comprido para quebrar em várias linhas")); } } return r; };
it("mapa grande: nenhuma ideia encosta na outra, e os ramos se dividem entre os dois lados", () => {
  const cs = arranjar(grande(), medir); expect(cs.length).toBe(1 + 7 * 9); cs.forEach((a, i) => cs.slice(i + 1).forEach((b) => expect(encosta(a, b), `${a.no.id} × ${b.no.id}`).toBe(false)));
  const l = cs.filter((c) => c.nivel === 1).map((c) => c.x < 0); expect(Math.abs(l.filter(Boolean).length - 3.5)).toBe(0.5); expect(new Set(cs.filter((c) => c.nivel === 1).map((c) => c.cor)).size).toBe(7);
});
it("ramo ao lado entra logo depois do irmão, do mesmo lado; apagar leva o que está dentro", () => {
  let r = comFilho(comFilho(no("r"), "r", no("a")), "r", no("b")); r = comFilho(r, "r", no("c"), "a"); expect(r.f.map((f) => f.id)).toEqual(["a", "c", "b"]); expect(acharNo(r, "c")!.l).toBe(acharNo(r, "a")!.l);
  r = comFilho(r, "a", no("x")); expect(paiDe(r, "x")!.id).toBe("a"); expect(acharNo(semNo(r, "a"), "x")).toBeNull(); expect(vazio(novoNo())).toBe(true);
});
it("arrastar uma ideia leva o ramo inteiro; arrumar desfaz", () => {
  const r = comFilho(comFilho(comFilho(no("r"), "r", no("a")), "a", no("x")), "x", no("y")), m = mudarNo(r, "a", (n) => ({ ...n, dx: 50, dy: -30 })), p = (q: No, id: string) => { const c = arranjar(q, medir).find((k) => k.no.id === id)!; return [c.x, c.y]; };
  for (const id of ["a", "x", "y"]) { expect(p(m, id)[0] - p(r, id)[0]).toBeCloseTo(50); expect(p(m, id)[1] - p(r, id)[1]).toBeCloseTo(-30); } expect(p(m, "r")).toEqual(p(r, "r")); expect(p(arrumado(m), "y")).toEqual(p(r, "y"));
});
const mat = () => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), larguraReal = (g: THREE.BufferGeometry) => { const a = g.getAttribute("position"); let s = 0; for (let i = 2; i < a.count; i += 2) s += Math.hypot(a.getX(i) - a.getX(i - 2), a.getZ(i) - a.getZ(i - 2)); return s; };
const chaoTeto = (s: THREE.Group) => { const t = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat()); t.rotation.x = Math.PI / 2; t.position.y = 4; s.add(t); };
it("parede curva: o papel acompanha a curva, sem esticar", () => {
  const s = new THREE.Group(), c = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 4, 96, 1, true), mat()); c.position.y = 2; s.add(c); chaoTeto(s); s.updateMatrixWorld(true);
  const h = acharParede(new THREE.Raycaster(new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, 0, -1)), s, new Set())!; expect(h).toBeTruthy();
  const t = trilhaDaParede(s, h.ponto, h.n, new Set()), md = medidasDoPapel(t, 3, 1.5), k = md.k, geo = papelNaParede(s, t, md); expect(k).toBe(1); expect(larguraReal(geo)).toBeCloseTo(3, 1);
  const a = geo.getAttribute("position"); for (let i = 0; i < a.count; i++) { const r = Math.hypot(a.getX(i), a.getZ(i)); expect(r).toBeLessThan(4); expect(r).toBeGreaterThan(3.93); }
});
it("perto do canto e grande demais: escorrega para caber e encolhe por igual; chão não é parede", () => {
  const s = new THREE.Group(), f = new THREE.Mesh(new THREE.BoxGeometry(6, 4, 0.1), mat()), l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4, 8), mat()), l2 = l.clone(), p = new THREE.Mesh(new THREE.BoxGeometry(6, 0.1, 8), mat()); f.position.set(0, 2, -4.05); l.position.set(-3.05, 2, 0); l2.position.set(3.05, 2, 0); p.position.y = -0.05; s.add(f, l, l2, p); chaoTeto(s); s.updateMatrixWorld(true);
  const x = (w: number, h: number) => { const t = trilhaDaParede(s, new THREE.Vector3(-2.5, 1.6, -4), new THREE.Vector3(0, 0, 1), new Set()), md = medidasDoPapel(t, w, h), geo = papelNaParede(s, t, md); geo.computeBoundingBox(); return { k: md.k, b: geo.boundingBox! }; };
  const a = x(3, 1); expect(a.k).toBe(1); expect(a.b.min.x).toBeGreaterThan(-3); expect(a.b.max.x - a.b.min.x).toBeCloseTo(3, 1);
  const g = x(12, 6); expect(g.k).toBeLessThan(0.5); expect(g.b.min.x).toBeGreaterThan(-3.01); expect(g.b.max.x).toBeLessThan(3.01); expect(g.b.max.y).toBeLessThan(4); expect(g.b.min.y).toBeGreaterThan(0);
  expect(acharParede(new THREE.Raycaster(new THREE.Vector3(0, 1.6, 0), new THREE.Vector3(0, -1, 0)), s, new Set())).toBeNull();
});
it("escrever na parede: clicar entre as letras e o cursor voltam ao mesmo lugar, também na 2ª linha", () => {
  const c = arranjar(no("r", "Sociedade despersonificada em comum e em conta de participação"), medir)[0]; expect(c.linhas.length).toBeGreaterThan(1);
  for (const i of [0, 5, 12, 40, c.no.t.length]) { const [q] = marcasDoTexto(c, i, i, medir); expect(letraEm(c, q.x, q.y + q.h / 2, medir)).toBe(i); }
  expect(marcasDoTexto(c, 0, c.no.t.length, medir).length).toBe(c.linhas.length); expect(ideiaEm([c], c.x, c.y)).toBe(c); expect(ideiaEm([c], c.x + 900, c.y)).toBeNull();
});
it("o tema fica parado na parede quando o mapa cresce", () => {
  const s = new THREE.Group(), f = new THREE.Mesh(new THREE.BoxGeometry(16, 4, 0.1), mat()); f.position.set(0, 2, -4.05); s.add(f); chaoTeto(s); const t = trilhaDaParede(s, new THREE.Vector3(0, 1.8, -4), new THREE.Vector3(0, 0, 1), new Set());
  let r = no("r", "Tema"); for (let i = 0; i < 4; i++) { r = comFilho(r, "r", no(`a${i}`, "ideia")); const l = folha(arranjar(r, medir)), e = 0.0055, m = medidasDoPapel(t, l.w * e, l.h * e, -l.x0 * e, -l.y0 * e), p = pontoDaTrilha(t, m.ini - l.x0 * e * m.k, m.topo + l.y0 * e * m.k); expect(m.k).toBe(1); expect(p.x).toBeCloseTo(0, 3); expect(p.y).toBeCloseTo(1.8, 3); }
});
it("setas: ligam, repetir tira, acompanham a ideia e cabem na folha", () => {
  const r = comFilho(comFilho(no("r", "Tema"), "r", no("a", "um")), "r", no("b", "dois")); let l = comSeta([], "a", "b"); expect(l.length).toBe(1); expect(comSeta(l, "a", "b")).toEqual([]); expect(comSeta(l, "a", "a")).toBe(l); l = comSeta(l, "b", "r");
  const cs = arranjar(r, medir), q = curvaDaSeta(cs, l[0])!; expect(setaEm(cs, l, q.mx, q.my)).toBe(l[0]); expect(setaEm(cs, l, q.mx + 400, q.my)).toBeNull();
  const f = folha(cs, l); for (const s of l) { const k = curvaDaSeta(cs, s)!; expect(k.mx > f.x0 && k.mx < f.x0 + f.w && k.my > f.y0 && k.my < f.y0 + f.h).toBe(true); }
  const cs2 = arranjar(mudarNo(r, "b", (n) => ({ ...n, dy: 200 })), medir); expect(curvaDaSeta(cs2, l[0])!.y1).toBeGreaterThan(q.y1 + 50); expect(curvaDaSeta(cs, { id: "x", de: "a", para: "sumiu" })).toBeNull();
});
it("a parede é achada mesmo com a sala apagada (mapa salvo de uma sala em preparo)", () => {
  const s = new THREE.Group(), f = new THREE.Mesh(new THREE.BoxGeometry(16, 4, 0.1), mat()); f.position.set(0, 2, -4.05); s.add(f); chaoTeto(s); s.visible = false; const t = trilhaDaParede(s, new THREE.Vector3(0, 1.8, -4), new THREE.Vector3(0, 0, 1), new Set());
  expect(t.e).toBeGreaterThan(3); expect(t.d).toBeGreaterThan(3); expect(s.visible).toBe(false);
});
it("seta para outro mapa: guarda o mapa de chegada e acha o ponto na parede (e só nela)", () => {
  const l = comSeta([], "a", "x", "m2"); expect(l[0]).toMatchObject({ de: "a", para: "x", mapa: "m2" }); expect(comSeta(l, "a", "x", "m2")).toEqual([]);
  const s = new THREE.Group(), f = new THREE.Mesh(new THREE.BoxGeometry(16, 4, 0.1), mat()); f.position.set(0, 2, -4.05); s.add(f); chaoTeto(s); const t = trilhaDaParede(s, new THREE.Vector3(0, 1.8, -4), new THREE.Vector3(0, 0, 1), new Set());
  for (const [x, y] of [[2.03, 0.4], [-3.5, -0.6]]) { const p = pontoDaTrilha(t, x, y), q = naTrilha(t, p)!; expect(q.s).toBeCloseTo(x, 2); expect(q.y).toBeCloseTo(y, 2); }
  expect(naTrilha(t, new THREE.Vector3(3, 1.8, 0))).toBeNull();
});
it("diminuir uma ideia: balão e letra encolhem juntos, com as mesmas linhas; as outras não mudam", () => {
  const medir = (t: string, f: string) => t.length * 0.5 * parseFloat(f.split(" ")[1]); // a letra menor ocupa menos
  const r = comFilho(no("r", "Tema"), "r", no("a", "autonomia patrimonial da sociedade perante os sócios e terceiros")), m = comTamanho(comTamanho(r, "a", -1), "a", -1), c = (q: No) => arranjar(q, medir).find((k) => k.no.id === "a")!;
  expect(m.f[0].k).toBe(0.7); expect(c(m).linhas).toEqual(c(r).linhas); expect(c(m).w / c(r).w).toBeCloseTo(0.7, 1); expect(c(m).h / c(r).h).toBeCloseTo(0.7, 1); expect(c(m).tam / c(r).tam).toBeCloseTo(0.7, 5); expect(arranjar(m, medir)[0].w).toBe(arranjar(r, medir)[0].w);
  expect(comTamanho(comTamanho(m, "a", 1), "a", 1).f[0]).not.toHaveProperty("k"); let z = r; for (let i = 0; i < 20; i++) z = comTamanho(z, "a", -1); expect(z.f[0].k).toBe(TAMANHOS[0]);
  const q = marcasDoTexto(c(m), 12, 12, medir)[0]; expect(letraEm(c(m), q.x, q.y + q.h / 2, medir)).toBe(12);
});

const reta = (): Trilha => ({ p: new THREE.Vector3(0, 1.6, 0), n: new THREE.Vector3(0, 0, 1), e: 5, d: 5, y: 1.6, baixo: 0.2, alto: 3.4, pts: Array.from({ length: 101 }, (_, i) => ({ p: new THREE.Vector3(-5 + i * 0.1, 1.6, 0), n: new THREE.Vector3(0, 0, 1) })) });
const bate = (a: Ret, b: Ret) => a.x0 < b.x1 - 1e-6 && a.x1 > b.x0 + 1e-6 && a.y0 < b.y1 - 1e-6 && a.y1 > b.y0 + 1e-6;
it("mapa não invade obra: desvia para o lugar livre mais perto, encolhe só se precisar e, longe das obras, não se mexe", () => {
  const t = reta(), pecas: Ret[] = [{ x0: -1, x1: 1, y0: -0.5, y1: 0.5 }], como = (obras: Ret[], outros: Ret[] = []) => { const m = medidasLivres(t, 2, 1, 1, 0.5, pecas, obras, outros); return { m, r: { x0: m.ini, x1: m.ini + m.W, y0: m.topo - m.H, y1: m.topo } }; };
  const longe: Ret = { x0: 2, x1: 3, y0: -1, y1: 1 }; expect(como([longe]).m).toMatchObject({ livre: true, ...medidasDoPapel(t, 2, 1, 1, 0.5) });
  const quadro: Ret = { x0: -2, x1: -0.5, y0: -1.2, y1: 1.6 }, a = como([quadro]); expect(a.m.livre).toBe(false); expect(a.m.k).toBe(1); expect(bate(a.r, quadro)).toBe(false); expect(a.r.x0).toBeLessThan(-0.4);
  const vizinho: Ret = { x0: 1.2, x1: 2, y0: -1.4, y1: 1.8 }, b = como([quadro], [vizinho]); expect(bate(b.r, quadro) || bate(b.r, vizinho)).toBe(false);
  const cheia: Ret[] = [{ x0: -5, x1: -0.6, y0: -2, y1: 2 }, { x0: 0.6, x1: 5, y0: -2, y1: 2 }], c = como(cheia); expect(c.m.k).toBeLessThan(0.7); expect(cheia.some((o) => bate(c.r, o))).toBe(false);
});
it("escultura solta no chão também conta; a obra do outro lado da sala, não", () => {
  const em = (z: number) => { const o = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2, 0.6)); o.position.set(1, 1, z); o.updateMatrixWorld(); return retDaObra(reta(), o, 3); };
  const r = em(1.8)!; expect(r.x0).toBeLessThan(0.7); expect(r.x1).toBeGreaterThan(1.3); expect(r.y0).toBeLessThan(-1.6); expect(em(5.5)).toBeNull();
});
it("bolinha do balão: puxar para dentro diminui balão e letra juntos, o canto acompanha o mouse, e há limite", () => {
  const regua = (t: string, f: string) => (t.length * parseFloat(f.split(" ")[1])) / 2; // a letra menor ocupa menos
  let r = no("r", "Tema"); r = comFilho(r, "r", no("a", "autonomia patrimonial da sociedade perante os sócios")); r = comFilho(r, "r", no("b", "outro lado"));
  for (const id of ["r", "a", "b"]) { const c = arranjar(r, regua).find((q) => q.no.id === id)!, a = alcaDe(c); expect(naAlca(c, a.x, a.y)).toBe(true); expect(naAlca(c, c.x, c.y)).toBe(false);
    const s = c.lado === "e" ? -1 : 1, dx = -s * c.w * 0.4 * (c.pai ? 1 : 0.5), dy = -c.h * 0.2, k = tamanhoPuxado(c, dx, dy); expect(k).toBeCloseTo(0.6, 1);
    const d = arranjar(mudarNo(r, id, (n) => ({ ...n, k })), regua).find((q) => q.no.id === id)!; expect(d.tam / c.tam).toBeCloseTo(k, 2); expect(Math.abs(alcaDe(d).x - a.x - dx)).toBeLessThan(1.5); expect(tamanhoPuxado(c, -s * 9999, 0)).toBe(TAMANHOS[0]); }
});
it("bolinha da nuvem fica na borda dela e o canto acompanha o mouse", () => {
  const regua = (t: string, f: string) => (t.length * parseFloat(f.split(" ")[1])) / 2, r = { ...no("r", "Se levada a registro"), b: "nuvem" as const }, c = arranjar(r, regua)[0], a = alcaDe(c); expect(a.x - c.x).toBeLessThan(c.w * 0.4);
  const k = tamanhoPuxado(c, -c.w * 0.1, -c.h * 0.1), d = arranjar({ ...r, k }, regua)[0]; expect(k).toBeLessThan(0.8); expect(Math.abs(alcaDe(d).x - (a.x - c.w * 0.1))).toBeLessThan(3);
});
it("seta: nasce colada no balão, chega reta, contorna os outros balões e ida e volta não se sobrepõem", () => {
  const C = (x: number, y: number, w = 160, h = 60) => ({ x, y, w, h }), livre = (l: Ponto[], b: { x: number; y: number; w: number; h: number }) => l.every((p, i) => !i || !corta({ x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y - b.h / 2, y1: b.y + b.h / 2 }, l[i - 1], p));
  const a = C(900, 0, 300, 140), b = C(0, 520, 150, 50), meio = [C(640, 300, 280, 140), C(200, 450), C(260, 520, 200, 60), C(200, 610), C(480, 520, 210, 90)], l = rotaDaSeta(a, b, meio);
  for (const c of [a, b, ...meio]) expect(livre(l, c)).toBe(true); expect(Math.hypot(l[l.length - 1][0] - b.x, l[l.length - 1][1] - b.y)).toBeLessThan(90);
  const ida = rotaDaSeta(C(0, 0), C(400, 0), []), volta = rotaDaSeta(C(400, 0), C(0, 0), []); expect(ida[0][0]).toBe(80); expect(Math.abs(ida[16][1] - volta[16][1])).toBeGreaterThan(8); expect(tamanhoDoFio(ida)).toBeLessThan(250);
  const teto = { x0: -500, x1: 900, y0: -40, y1: 400 }, m = rotaDaSeta(C(0, 0), C(400, 0), [C(200, 0, 60, 70)], 1, teto); expect(livre(m, C(200, 0, 60, 70))).toBe(true); expect(m.every((p) => p[1] > -40 && p[1] < 400)).toBe(true);
  const cheio = Array.from({ length: 60 }, (_, i) => C(100 + (i % 10) * 230, 200 + Math.floor(i / 10) * 100, 200, 60)), t = performance.now(), z = rotaDaSeta(C(-200, 100), C(2500, 900), cheio); expect(performance.now() - t).toBeLessThan(150); for (const c of cheio) expect(livre(z, c)).toBe(true);
  expect(tamanhoDoFio(aparar(ida, 13))).toBeCloseTo(tamanhoDoFio(ida) - 13, 3);
});
it("colchete: um de cada lado, abraça todas as ideias de dentro e fica entre elas e o balão; sem marcar, não há nenhum", () => {
  let r = no("r", "Tema"); for (let i = 0; i < 5; i++) r = comFilho(r, "r", no(`a${i}`, `ideia ${i}`)); r = comFilho(r, "a0", no("x", "de dentro")); expect(colchetes(arranjar(r, medir))).toEqual([]);
  r = mudarNo(mudarNo(r, "r", (n) => ({ ...n, c: 1 })), "a0", (n) => ({ ...n, c: 1 })); const cs = arranjar(r, medir), q = colchetes(cs); expect(q.length).toBe(3);
  for (const k of q) { const f = cs.filter((c) => c.pai === k.p && (c.lado === "d" ? 1 : -1) === k.s); expect(k.y0).toBe(Math.min(...f.map((c) => c.y - c.h / 2))); expect(k.y1).toBe(Math.max(...f.map((c) => c.y + c.h / 2)));
    for (const c of f) expect(k.s * k.aba).toBeLessThan(k.s * c.x - c.w / 2); expect(k.s * k.x).toBeGreaterThan(k.s * k.p.x + k.p.w / 2); expect(k.s * k.aba).toBeGreaterThan(k.s * k.x); }
});
it("apagar uma ideia não mexe nas outras; criar depois não cai em cima de ninguém", () => {
  const r = grande(), onde = (q: No) => new Map(arranjar(q, medir).map((c) => [c.no.id, c])), a = onde(r);
  let q = r; for (const id of ["a2", "a4b1", "a0"]) q = semMexer(q, semNo(q, id), medir);
  const d = onde(q); expect(d.size).toBe(1 + 5 * 9 - (a.has("a4b1") ? a.size - onde(semNo(r, "a4b1")).size : 0)); for (const [id, c] of d) { expect(Math.abs(c.x - a.get(id)!.x), id).toBeLessThan(0.5); expect(Math.abs(c.y - a.get(id)!.y), id).toBeLessThan(0.5); }
  for (const pai of ["r", "a3", "a4"]) { const m = comLugar(q, comFilho(q, pai, no(`n${pai}`, "nova")), `n${pai}`, medir), e = arranjar(m, medir), n = e.find((c) => c.no.id === `n${pai}`)!; expect(e.some((c) => c !== n && encosta(c, n))).toBe(false); for (const c of e) if (c !== n) expect(Math.abs(c.y - a.get(c.no.id)!.y)).toBeLessThan(0.5); }
  const limpo = comFilho(r, "r", no("z")); expect(comLugar(r, limpo, "z", medir)).toBe(limpo);
});
it("chave solta: não é mapa vazio, abre para os quatro lados e estica pelas duas pontas", () => {
  const r = novaChave(); expect(vazio(r)).toBe(false);
  for (const v of ["d", "e", "b", "c"] as const) { const c = arranjar({ ...r, v }, medir)[0], pe = v === "d" || v === "e", s = v === "d" || v === "b" ? 1 : -1, i = pe ? 0 : 1, t = tracoDaChave(c); expect(pe ? c.h : c.w).toBe(200);
    expect(Math.sign(t[0][i])).toBe(s); expect(Math.sign(t[5][i])).toBe(-s); for (const p of pontasDaChave(c)) { expect(naBolinha(c, p.x, p.y)).toBe(true); expect(chaveEsticada(c, p.x, p.y, Math.sign(p.x) * 50, Math.sign(p.y) * 50)).toBe(300); } expect(naBolinha(c, 0, 0)).toBe(false); }
});
describe("portas que mudaram de lado: o mapa que ficou onde agora é porta passa para a parede da frente", () => {
  const sala = (direita: boolean) => { const g = new THREE.Group(), mt = new THREE.MeshStandardMaterial(); for (const s of direita ? [-1, 1] : [-1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4, 10), mt); p.position.set(s * 4.05, 2, -5); g.add(p); } g.updateWorldMatrix(true, true); return g; };
  const onde = (g: THREE.Group) => trilhaDaParede(g, new THREE.Vector3(4, 1.6, -5), new THREE.Vector3(-1, 0, 0), new Set()).p.x;
  it("com parede, fica onde está; sem parede, vai para a oposta", () => { expect(onde(sala(true))).toBeCloseTo(4); expect(onde(sala(false))).toBeCloseTo(-4); });
});
it("ramos dos dois lados: escolhe-se o lado; arrastado para lá, passa a ser de lá, e o próximo nasce do outro", () => {
  const r0 = no("r", "Tema"), onde = (q: No) => new Map(arranjar(q, medir).map((c) => [c.no.id, c])); expect(onde(comFilho(r0, "r", no("a", "um"), undefined, "e")).get("a")!.x).toBeLessThan(0);
  let r = comFilho(comFilho(r0, "r", no("a", "um"), undefined, "d"), "r", no("b", "dois"), undefined, "d"); r = mudarNo(comFilho(r, "a", no("x", "dentro")), "r", (n) => ({ ...n, c: 1 })); expect(ladosCertos(r, medir)).toBe(r);
  const fora = mudarNo(mudarNo(r, "a", (n) => ({ ...n, dx: -600 })), "b", (n) => ({ ...n, dx: -600 })), a = onde(fora);
  for (const espelhar of [false, true]) { const q = ladosCertos(fora, medir, espelhar), d = onde(q); expect(q.f.map((f) => f.l)).toEqual(["e", "e"]);
    for (const id of ["r", "a", "b", ...(espelhar ? [] : ["x"])]) { expect(Math.abs(d.get(id)!.x - a.get(id)!.x), id).toBeLessThan(0.5); expect(Math.abs(d.get(id)!.y - a.get(id)!.y), id).toBeLessThan(0.5); }
    if (espelhar) expect(d.get("x")!.x).toBeLessThan(d.get("a")!.x); expect(colchetes([...d.values()]).filter((k) => k.p.no.id === "r").map((k) => k.s)).toEqual([-1]);
    expect(onde(comLugar(q, comFilho(q, "r", no("c", "novo")), "c", medir)).get("c")!.x).toBeGreaterThan(0); expect(ladosCertos(q, medir, espelhar)).toBe(q); }
});
