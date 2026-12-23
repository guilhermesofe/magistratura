import { aparar, corta, rotaDaSeta, tamanhoDoFio, type Ponto } from "./rotaDaSeta";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { pontosDoContorno } from "./placaDoBalao";
import { contornoDoBalao, comAlvo, setasDe, ehPlaca, corDoTexto, comCores, CORES_RAMO, grifar, comTexto, palavraEm, ladoDe, podeSair, ladosCertos, chaveEsticada, naAlca as naBolinha, novaChave, pontasDaChave, tracoDaChave, comLugar, semMexer, alcaDe, colchetes, naAlca, noTexto, puxado, TAMANHOS, comTamanho, comSeta, curvaDaSeta, setaEm, acharNo, arranjar, arrumado, comFilho, folha, ideiaEm, letraEm, marcasDoTexto, mudarNo, novoNo, paiDe, semNo, vazio, type Caixa, type No } from "./mapaMental";
import { acharParede, medidasDoPapel, medidasLivres, esticarTrilha, naTrilha, retDaObra, type Ret, type Trilha, papelNaParede, pontoDaTrilha, trilhaDaParede } from "./mapaNaParede";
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
describe("bolinha do balão", () => {
  const regua = (t: string, f: string) => (t.length * parseFloat(f.split(" ")[1])) / 2, texto = "autonomia patrimonial da sociedade perante os sócios"; // a letra menor ocupa menos
  const caixa = (r: No, id: string) => arranjar(r, regua).find((q) => q.no.id === id)!, puxa = (r: No, id: string, fx: number, fy: number) => { const c = caixa(r, id), s = c.lado === "e" ? -1 : 1, z = c.lado === "c" ? -1 : 1, a = alcaDe(c), dx = s * c.w * fx, dy = z * c.h * fy, d = caixa(puxado(r, c, dx, dy, regua), id), b = alcaDe(d); return { c, d, ex: b.x - a.x - dx, ey: b.y - a.y - dy }; };
  let r = no("r", texto); r = comFilho(r, "r", no("a", texto)); r = comFilho(r, "r", no("e", texto), undefined, "e"); r = comFilho(r, "r", no("b", texto), undefined, "b"); r = comFilho(r, "r", no("c", texto), undefined, "c"); const ids = ["r", "a", "e", "b", "c"];
  it("para o lado: só a largura; a letra fica igual, o texto se arruma e o canto acompanha o mouse", () => {
    for (const id of ids) { const { c, d, ex } = puxa(r, id, 0.5, 0.02); expect(naAlca(c, alcaDe(c).x, alcaDe(c).y)).toBe(true); expect(d.w).toBeGreaterThan(c.w * 1.4); expect(d.tam).toBe(c.tam); expect(Math.abs(d.h - c.h), id).toBeLessThan(1); expect(Math.abs(ex), id).toBeLessThan(3); expect(d.linhas.join(" ")).toBe(texto);
      const p = puxa(r, id, -0.15, 0).d; expect(p.w).toBeLessThan(c.w); expect(p.tam).toBe(c.tam); expect(p.linhas.length).toBeGreaterThanOrEqual(c.linhas.length); expect(p.h).toBeGreaterThanOrEqual(c.h - 1); expect(p.linhas.length * p.tam * 1.25).toBeLessThanOrEqual(p.h); }
  });
  it("para cima ou para baixo: só a altura", () => {
    for (const id of ids) { const { c, d, ey } = puxa(r, id, 0.01, 0.6); expect(d.h).toBeGreaterThan(c.h * 1.5); expect(d.w).toBeCloseTo(c.w, 0); expect(d.tam).toBe(c.tam); expect(Math.abs(ey), id).toBeLessThan(3); }
    const { c, d } = puxa(r, "r", 0, -0.2); expect(d.h).toBeLessThan(c.h * 0.65); expect(d.tam).toBeLessThan(c.tam); expect(d.linhas.length * d.tam * 1.25).toBeLessThanOrEqual(d.h); // letra só diminui para caber
  });
  it("na diagonal: tudo junto, com a letra; e há limite", () => {
    for (const id of ids) { const c = caixa(r, id), cx = c.pai && !"bc".includes(c.lado) ? 1 : 0.5, cy = "bc".includes(c.lado) ? 1 : 0.5, { d } = puxa(r, id, cx, cy); expect(d.tam / c.tam, id).toBeCloseTo(2, 1); expect(d.w / c.w).toBeCloseTo(2, 1); expect(d.h / c.h).toBeCloseTo(2, 1); expect(puxa(r, id, -99, -99).d.no.k).toBe(TAMANHOS[0]); }
  });
  it("nuvem, losango, redondo e placa: o canto acompanha; sem pulos no meio do caminho; puxar de novo continua de onde estava", () => {
    for (const b of ["nuvem", "losango", "redondo", "fala", undefined] as const) { const q: No = { ...no("r", texto), b, u: 1 }; for (const [x, y] of [[0.6, 0], [0, 0.6], [0.4, 0.4], [0.5, 0.2]]) { const { c, d, ex, ey } = puxa(q, "r", x, y); expect(Math.abs(ex), `${b} ${x} ${y}`).toBeLessThan(c.w * 0.12); if (y) expect(Math.abs(ey), `${b} ${x} ${y}`).toBeLessThan(c.h * 0.2); expect(Math.min(d.w, d.h)).toBeGreaterThan(0); }
      const c = caixa(q, "r"); let ant = c; for (let g = 0; g <= 90; g += 1) { const n = (g * Math.PI) / 180, d = caixa(puxado(q, c, Math.cos(n) * 120, Math.sin(n) * 120, regua), "r"); if (g) { expect(Math.abs(d.w - ant.w), `${b} ${g}`).toBeLessThan(60); expect(Math.abs(d.h - ant.h), `${b} ${g}`).toBeLessThan(60); } ant = d; } }
    const um = puxado(r, caixa(r, "a"), 150, 0, regua), dois = puxado(um, caixa(um, "a"), 0, 0, regua); expect(dois).toEqual(um);
  });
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

describe("ramos para baixo e para cima", () => {
  const onde = (r: No) => new Map(arranjar(r, medir).map((c) => [c.no.id, c])), limpo = (r: No) => { const cs = arranjar(r, medir); cs.forEach((a, i) => cs.slice(i + 1).forEach((b) => expect(encosta(a, b), `${a.no.id} × ${b.no.id}`).toBe(false))); };
  const cheio = () => { let r = no("r", "Tema"); for (const l of ["d", "e", "b", "c"] as const) for (let i = 0; i < 4; i++) { r = comFilho(r, "r", no(`${l}${i}`, "ideia número " + i), undefined, l); for (const [j, q] of (["d", "e", "b", "c"] as const).entries()) if (podeSair(r, `${l}${i}`, q)) for (let n = 0; n <= j % 2; n++) r = comFilho(r, `${l}${i}`, no(`${l}${i}${q}${n}`, "de dentro"), undefined, q); } return r; };
  it("os quatro lados cheios, em todos os níveis: cada ramo sai para onde foi pedido e nada se encosta", () => {
    const r = cheio(), o = onde(r); limpo(r); for (const c of o.values()) if (c.pai) { const p = c.pai; expect({ d: c.x - p.x, e: p.x - c.x, b: c.y - p.y, c: p.y - c.y }[c.lado], c.no.id).toBeGreaterThan(0); }
    expect(onde(arrumado(r)).get("b2")!.y).toBe(o.get("b2")!.y); expect(podeSair(r, "b0", "c")).toBe(false); expect(ladoDe(r, "r")).toBeNull(); expect(ladoDe(r, "c1")).toBe("c");
  });
  it("Tab e Enter seguem o lado; pôr ramo embaixo não mexe nos que já estavam dos lados", () => {
    let r = comFilho(comFilho(no("r"), "r", no("a")), "r", no("b")); const a = onde(r); r = comFilho(r, "r", no("x"), undefined, "b"); for (const id of ["a", "b"]) expect([onde(r).get(id)!.x, onde(r).get(id)!.y]).toEqual([a.get(id)!.x, a.get(id)!.y]);
    r = comFilho(r, "x", no("y")); r = comFilho(r, "r", no("z"), "x"); r = comFilho(comFilho(r, "a", no("p"), undefined, "c"), "a", no("q")); for (const [id, l] of [["y", "b"], ["z", "b"], ["p", "c"], ["q", "c"]]) expect(ladoDe(r, id), id).toBe(l); limpo(r);
  });
  it("arrastar para baixo do tema vira ramo de baixo, sem ninguém sair do lugar; e volta", () => {
    const r = comFilho(comFilho(no("r", "Tema"), "r", no("a", "um"), undefined, "d"), "a", no("x", "dentro")), p = onde(r).get("a")!, b = mudarNo(r, "a", (n) => ({ ...n, dx: -p.x, dy: 200 })), q = ladosCertos(b, medir, true, "a"); expect(ladoDe(q, "a")).toBe("b"); expect(ladoDe(q, "x")).toBe("d");
    for (const id of ["r", "a", "x"]) { expect(onde(q).get(id)!.x).toBeCloseTo(onde(b).get(id)!.x, 0); expect(onde(q).get(id)!.y).toBeCloseTo(onde(b).get(id)!.y, 0); } expect(ladosCertos(b, medir)).toBe(b); // mapa salvo não muda sozinho
    const e = ladosCertos(mudarNo(q, "a", (n) => ({ ...n, dx: (n.dx ?? 0) - 300, dy: (n.dy ?? 0) - 200 })), medir, true, "a"); expect(ladoDe(e, "a")).toBe("e"); expect(onde(e).get("x")!.x).toBeLessThan(onde(e).get("a")!.x);
    const c = ladosCertos(mudarNo(q, "a", (n) => ({ ...n, dy: (n.dy ?? 0) - 400 })), medir, true, "a"); expect(ladoDe(c, "a")).toBe("c");
  });
  it("colchete deitado abraça a fila; ideia nova em mapa mexido acha lugar ao lado", () => {
    let r: No = { ...no("r", "Tema"), c: 1 }; for (const i of ["a", "b", "c"]) r = comFilho(r, "r", no(i, "ideia " + i), undefined, "b"); const o = onde(r), [k] = colchetes([...o.values()]); expect(k.v).toBe(true); expect(k.y0).toBeCloseTo(o.get("a")!.x - o.get("a")!.w / 2); expect(k.x).toBeGreaterThan(o.get("r")!.h / 2); expect(k.x).toBeLessThan(o.get("a")!.y - o.get("a")!.h / 2);
    const m = mudarNo(r, "b", (n) => ({ ...n, dx: 5 })); limpo(comLugar(m, comFilho(m, "r", no("n", "nova"), undefined, "b"), "n", medir));
  });
  it("puxar a bolinha para fora aumenta, para dentro diminui, em cima e embaixo", () => {
    for (const [l, s] of [["b", 1], ["c", -1]] as const) { const c = onde(comFilho(no("r"), "r", no("a", "ideia"), undefined, l)).get("a")!; expect(Math.sign(alcaDe(c).y - c.y)).toBe(s); const h = (d: number) => arranjar(puxado(comFilho(no("r"), "r", no("a", "ideia"), undefined, l), c, d, d * s, medir), medir).find((x) => x.no.id === "a")!.h; expect(h(10)).toBeGreaterThan(c.h); expect(h(-10)).toBeLessThan(c.h); }
  });
});

it("marca-texto no balão: grifa, troca de cor, apaga só um pedaço e acompanha as palavras quando o texto muda", () => {
  const t = "Prazo de cinco anos", n = grifar(no("a", t), 9, 14, 0), dito = (q: No) => (q.g ?? []).map(([a, b, c]) => `${q.t.slice(a, b)}:${c}`); expect(dito(n)).toEqual(["cinco:0"]); expect(dito(grifar(n, 9, 19, 1))).toEqual(["cinco anos:1"]); expect(dito(grifar(n, 11, 12, null))).toEqual(["ci:0", "co:0"]); expect(grifar(n, 0, 99, null).g).toBeUndefined();
  expect(dito(comTexto(n, "O prazo é de cinco anos"))).toEqual(["cinco:0"]); expect(dito(comTexto(n, t + " e seis meses"))).toEqual(["cinco:0"]); expect(dito(comTexto(n, "Prazo de cinnco anos"))).toEqual(["cinnco:0"]); expect(comTexto(n, "Prazo de anos").g).toBeUndefined(); expect(comTexto(n, "").g).toBeUndefined();
  expect(palavraEm(t, 10)).toEqual([9, 14]); expect(dito(grifar(grifar(no("b", t), 0, 5, 2), 5, 8, 2))).toEqual(["Prazo de:2"]);
});

it("depois do balão branco, cada ideia tem cor própria, sem repetir nenhuma; apagar ou criar outra não troca as cores", () => {
  const cor = (r: No) => new Map(arranjar(r, medir).map((c) => [c.no.id, c.cor])), sub = arranjar(grande(), medir), velho = (n: No, v = 0): No => { const { cor: _c, ...q } = n; return { ...(v > 1 ? q : n), f: n.f.map((f) => velho(f, v + 1)) }; };
  const proprias = sub.filter((c) => c.nivel === 1 || c.nivel > 2).map((c) => c.cor); expect(new Set(proprias).size).toBe(proprias.length); for (const c of sub) if (c.nivel === 2) expect(c.cor).toBe(c.pai!.cor); // o branco segue a cor do ramo
  const v = velho(grande()), a = cor(v), f = comCores(v); expect(cor(f)).toEqual(a); expect(comCores(f)).toBe(f); const s = cor(semNo(f, "a0")); for (const [id, c] of s) expect(c, id).toBe(a.get(id));
  const n = comFilho(f, "a1b1c", no("z")), z = cor(n); expect([...a.values()]).not.toContain(z.get("z")); for (const [id, c] of a) expect(z.get(id)).toBe(c);
  expect(cor(mudarNo(f, "a1b1c", (q) => ({ ...q, cor: CORES_RAMO[0] }))).get("a1b1c")).toBe(CORES_RAMO[0]);
});

it("placa é só o balão individual: tem cor própria e entalhe; no mapa a cor guardada não vale", () => {
  const so: No = { ...no("r", "Prescrição"), u: 1, p: "ouro" }, [c] = arranjar(so, medir), [m] = arranjar({ ...so, u: 0 }, medir); expect(ehPlaca(so)).toBe(true); expect(ehPlaca({ ...so, u: undefined })).toBe(true); expect(ehPlaca({ ...so, u: 0 })).toBe(false); expect(ehPlaca(novaChave())).toBe(false);
  expect(corDoTexto(c)).toBe("#33200a"); expect(corDoTexto(m)).toBe("#ffffff"); expect(c.w).toBe(m.w + 14); expect(c.h).toBe(m.h + 14); // o entalhe cresce para fora: não aperta o texto
  const r = grande(), g = arranjar(mudarNo(r, "a1", (n) => ({ ...n, p: "ouro" })), medir); expect(ehPlaca(r)).toBe(false); expect(corDoTexto(g.find((q) => q.no.id === "a1")!)).toBe("#ffffff"); expect(g.map((q) => q.cor)).toEqual(arranjar(r, medir).map((q) => q.cor));
});
it("seta para um lugar (obra ou parede): fica guardada enquanto a ideia de onde sai existir", () => {
  const r = grande(), l = comAlvo(comAlvo(comSeta([], "a1", "a2"), "a1", { p: [1, 2, 3], n: [0, 0, 1] }), "a3", { o: "7/2", p: [0, 1, 0], n: [1, 0, 0] }); expect(l.length).toBe(3); expect(curvaDaSeta(arranjar(r, medir), l[1])).toBeNull();
  expect(setasDe(r, l)).toEqual(l); expect(setasDe(semNo(r, "a1"), l)).toEqual([l[2]]); expect(setasDe(semNo(r, "a2"), l)).toEqual([l[1], l[2]]);
});
it("entalhe: os pontos do contorno ficam em passos iguais e dão a volta toda", () => {
  const caixa: Caixa = { ...arranjar(no("r"), medir)[0], w: 300, h: 120 };
  for (const b of [undefined, "redondo", "losango", "nuvem"] as const) { const p = pontosDoContorno((q) => contornoDoBalao(q, { ...caixa, no: { ...caixa.no, b } }), 3), d = p.map((a, i) => Math.hypot(a[0] - p[(i + 1) % p.length][0], a[1] - p[(i + 1) % p.length][1])); expect(p.length).toBeGreaterThan(150); expect(Math.max(...d), String(b)).toBeLessThan(3.2); expect(Math.min(...d), String(b)).toBeGreaterThan(1.5); expect(Math.max(...p.map((a) => a[0])) - caixa.x).toBeCloseTo(150, -1); }
});

it("mapa solto: a trilha dobra no canto e passa reto pela porta", () => {
  const s = new THREE.Group(), cx = (w: number, h: number, d: number, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial()); m.position.set(x, y, z); s.add(m); };
  cx(3, 4, 0.1, -2.5, 2, -4.05); cx(3, 4, 0.1, 2.5, 2, -4.05); /* porta de 2 m no meio */ cx(0.1, 4, 8, 4.05, 2, 0); cx(8, 0.1, 8, 0, -0.05, 0); cx(8, 0.1, 8, 0, 4.05, 0); s.updateMatrixWorld(true);
  const t = trilhaDaParede(s, new THREE.Vector3(-2, 1.6, -4), new THREE.Vector3(0, 0, 1), new Set(), 1, true); esticarTrilha(t, s, new Set(), 1, 8);
  const porta = pontoDaTrilha(t, 2, 0), virou = pontoDaTrilha(t, 7.5, 0); expect(porta.x).toBeCloseTo(0, 1); expect(porta.z).toBeCloseTo(-3.98, 1); expect(virou.x).toBeCloseTo(3.98, 1); expect(virou.z).toBeGreaterThan(-3); expect(t.d).toBeGreaterThanOrEqual(8);
  const alem = pontoDaTrilha(t, t.d + 1, 0), fim = pontoDaTrilha(t, t.d, 0); expect(alem.distanceTo(fim)).toBeCloseTo(1, 1);
});

it("nas letras o mouse seleciona; na borda, em cima, embaixo e dos lados, sobra lugar para mover", () => {
  for (const b of [undefined, "redondo", "nuvem", "fala", "losango", "livre"] as const) for (const u of [0, 1] as const) { const [c] = arranjar({ ...no("r", "autonomia patrimonial da sociedade perante os sócios"), b, u }, medir);
    for (const q of marcasDoTexto(c, 0, c.no.t.length, medir)) { expect(noTexto(c, q.x + 1, q.y + q.h / 2, medir)).toBe(true); expect(noTexto(c, q.x + q.w - 1, q.y + q.h / 2, medir)).toBe(true); }
    for (const [x, y] of [[c.w / 2, 0], [-c.w / 2, 0], [0, c.h / 2], [0, -c.h / 2]]) expect(noTexto(c, c.x + x, c.y + y, medir), `${b} ${u}`).toBe(false); }
  expect(noTexto(arranjar(no("r", ""), medir)[0], 0, 0, medir)).toBe(false);
});
