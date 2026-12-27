import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cartoesDasObras, pavilhoesDaAula, MARCA_OBRA } from "./obrasApostila";

const pav = { galeria: "galerias/civil-1", pavilhao: "Pavilhão I · RC", materia: "Direito Civil", curso: "Intensivo II", aula: 1, trecho: "responsabilidade civil" };

describe("obras na apostila", () => {
  it("acha os pavilhões da aula", () => {
    expect(pavilhoesDaAula([pav], { materia: "Direito Civil", curso: "Intensivo II", aula: 1 })).toHaveLength(1);
    expect(pavilhoesDaAula([pav], { materia: "Direito Civil", curso: "Intensivo II", aula: 2 })).toHaveLength(0);
  });
  it("monta um cartão por obra, com os números em ordem", () => {
    const c = cartoesDasObras([
      { id: "100-2", numero: 2, pavilhao: pav.pavilhao, nota: "Nexo" },
      { id: "100-0", numero: 0, pavilhao: pav.pavilhao, titulo: "A obra: Apolo e Dafne", nota: "Por que esta obra" },
      { id: "100-1", numero: 1, pavilhao: pav.pavilhao, nota: "Conduta" },
      { id: "200-0", numero: 0, pavilhao: pav.pavilhao, titulo: "", nota: "" },
    ], pav);
    expect(c).toHaveLength(2); // a obra sem texto entra também
    expect(c[1].texto).toBe(`${MARCA_OBRA} Obra 200 · ${pav.pavilhao}`);
    expect(c[0].texto.startsWith(`${MARCA_OBRA} Apolo e Dafne`)).toBe(true);
    expect(c[0].texto.indexOf("1. Conduta")).toBeLessThan(c[0].texto.indexOf("2. Nexo"));
    expect(c[0].trecho).toBe("responsabilidade civil");
  });
});

import { caminhoDoFio, chaveDoItem, corDaObra, fiosComLugar, itemDaChave, proximoNumero, seguinteNumero } from "./obrasApostila";
describe("fios das obras", () => {
  it("cor fixa por obra", () => { expect(corDaObra("g#100")).toBe(corDaObra("g#100")); expect(corDaObra("g#100")).toMatch(/^#/); });
  it("próximo número", () => { expect(proximoNumero()).toBe(1); expect(proximoNumero([{ n: 2, p: [0, 0, 0], arquivo: "", pagina: 1, x: 0, y: 0 }])).toBe(3); });
  it("caminho curvo", () => { expect(caminhoDoFio({ x: 0, y: 0 }, { x: 100, y: 50 })).toMatch(/^M 0 0 C/); });
});

import { limparTextoNumero } from "./obrasApostila";
describe("texto do quadro do número", () => {
  it("guarda o marca-texto e tira o resto", () => {
    expect(limparTextoNumero('Poder <span style="background-color: rgb(253, 230, 138);">limitado</span> <script>x</script>'))
      .toBe('Poder <mark data-c="amarelo" style="background:#fde68a">limitado</mark> x');
  });
  it("linhas viram quebra", () => { expect(limparTextoNumero("um<div>dois</div><div><br></div>")).toBe("um<br>dois"); });
  it("borracha (transparente) tira a marca", () => { expect(limparTextoNumero('<span style="background-color: transparent;">a</span>')).toBe("a"); });
  it("marca já gravada continua", () => { expect(limparTextoNumero('<mark data-c="rosa" style="background:#fbcfe8">x</mark>')).toBe('<mark data-c="rosa" style="background:#fbcfe8">x</mark>'); });
  it("sem atributos perigosos", () => { expect(limparTextoNumero('<b onclick="x()">oi</b><img src=x onerror=y>')).toBe("oi"); });
});

describe("corDaObra", () => {
  it("obras diferentes da mesma galeria têm cores diferentes; a mesma obra, sempre a mesma", () => {
    const g = "galerias/constitucional-1";
    const cores = ["100", "200", "300", "400", "600", "700", "820", "900"].map((o) => corDaObra(`${g}#${o}`));
    expect(new Set(cores).size).toBe(cores.length);
    expect(corDaObra(`${g}#200`)).toBe(corDaObra(`${g}#200`));
  });
});

describe("regra do usuário (22/12): número reinicia em cada obra, cor diferente da obra anterior", () => {
  it("obra nova começa no 1, mesmo que a anterior já tenha números", () => {
    const f = (n: number) => ({ n, p: [0, 0, 0] as [number, number, number], arquivo: "", pagina: 1, x: 0, y: 0 });
    const fios: Record<string, ReturnType<typeof f>[]> = { "a#100": [f(1), f(2), f(3)] };
    expect(proximoNumero(fios["a#100"])).toBe(4); expect(proximoNumero(fios["b#200"])).toBe(1);
  });
  it("nas obras de verdade, nenhuma repete a cor da anterior", () => {
    const ler = (p: string) => JSON.parse(readFileSync(p, "utf8")); let anterior = "", quantas = 0;
    for (const e of ler("public/galerias/obras-apostila.json") as { galeria: string; pavilhao: string }[]) {
      const obras = new Set((ler(`public/${e.galeria}.obras.json`) as { id: string; pavilhao: string }[]).filter((o) => o.pavilhao === e.pavilhao).map((o) => o.id.split("-")[0]));
      for (const o of obras) { const cor = corDaObra(`${e.galeria}#${o}`); expect(cor, `${e.galeria}#${o}`).not.toBe(anterior); anterior = cor; quantas++; }
    }
    expect(quantas).toBeGreaterThan(10);
  });
});

import { comPontos, comTrechos, pontosDoNumero, semItem, trechosDoNumero, trocar, type FioObra } from "./obrasApostila";
describe("um número, vários pontos da obra e vários trechos da apostila", () => {
  const f: FioObra = { n: 1, p: [0, 0, 0], arquivo: "a", pagina: 1, x: 0.1, y: 0.2, texto: "oi", contorno: [[1, 1, 1]] };
  it("junta, muda e tira um só; texto e número ficam", () => {
    const g = comTrechos(comPontos(f, [...pontosDoNumero(f), [1, 2, 3]]), [...trechosDoNumero(f), { arquivo: "b", pagina: 4, x: 0.5, y: 0.6 }]);
    expect(pontosDoNumero(g)).toEqual([[0, 0, 0], [1, 2, 3]]); expect(trechosDoNumero(g).map((t) => t.arquivo)).toEqual(["a", "b"]); expect([g.n, g.texto, g.contorno]).toEqual([1, "oi", [[1, 1, 1]]]);
    expect(pontosDoNumero(comPontos(g, trocar(pontosDoNumero(g), 1, [9, 9, 9])))[1]).toEqual([9, 9, 9]);
    const h = comTrechos(comPontos(g, semItem(pontosDoNumero(g), 0)), semItem(trechosDoNumero(g), 0)); // tirou o principal: o outro assume
    expect(h).toEqual({ ...f, p: [1, 2, 3], arquivo: "b", pagina: 4, x: 0.5, y: 0.6 });
  });
  it("número antigo continua igual e nunca fica sem ponto ou sem trecho", () => { expect(comPontos(f, pontosDoNumero(f))).toEqual(f); expect(comTrechos(f, trechosDoNumero(f))).toEqual(f); expect(comPontos(f, [])).toBe(f); expect(comTrechos(f, [])).toBe(f); });
});

import { tomDoNumero } from "./obrasApostila";
describe("tom de cada número (regra do usuário, 23/12)", () => {
  const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), matiz = (c: string) => { const [r, g, b] = rgb(c), m = Math.max(r, g, b), d = m - Math.min(r, g, b); return 60 * (m === r ? ((g - b) / d + 6) % 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4); };
  const lum = (c: string) => { const [r, g, b] = rgb(c).map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  it("mesma cor da obra, tons diferentes entre vizinhos, e o número branco continua legível", () => {
    for (let o = 1; o <= 12; o++) { const cor = corDaObra(`g#${o}00`), tons = Array.from({ length: 14 }, (_, i) => tomDoNumero(cor, i + 1)); expect(tons[0]).toBe(cor); expect(new Set(tons.slice(0, 6)).size).toBe(6);
      tons.forEach((t, i) => { const dm = Math.abs(matiz(t) - matiz(cor)); expect(Math.min(dm, 360 - dm), `${cor} ${t}`).toBeLessThan(4); expect(1.05 / (lum(t) + 0.05), `${cor} ${t}`).toBeGreaterThan(Math.min(2.8, 1.05 / (lum(cor) + 0.05) - 0.01));
        if (i) expect(Math.hypot(...rgb(t).map((v, k) => v - rgb(tons[i - 1])[k])), `${cor} ${i} ${t}`).toBeGreaterThan(14); }); }
  });
});
it("texto colado do navegador: as marcas invisíveis não viram !---->, e o que já ficou salvo é limpo", () => {
  expect(limparTextoNumero("Bens<!----> Móveis<!--StartFragment-->: ok<!---->")).toBe("Bens Móveis: ok"); expect(limparTextoNumero("excluído" + "!----&gt;".repeat(40) + ".")).toBe("excluído."); expect(limparTextoNumero("<style>p{color:red}</style>a &gt; b! -- c")).toBe("a &gt; b! -- c");
});

describe("números em balões e itens de mapa (usuário, 27/12)", () => {
  const f = (n: number) => ({ n, p: [0, 0, 0] as [number, number, number], arquivo: "a", pagina: 1, x: 0, y: 0 });
  it("a contagem e a cor são do mapa inteiro (ou da esfera inteira), não de cada balão", () => {
    const fios = { "mapa#m1/a": [f(1)], "mapa#m1/b": [f(2)], "mapa#m2/a": [f(7)], "esfera#g#100/2": [f(1)], "esfera#g#100/2~i0": [f(2)] };
    expect(seguinteNumero(fios, chaveDoItem("m1", "c"))).toBe(3); expect(seguinteNumero(fios, "mapa#m3/a")).toBe(1); expect(seguinteNumero(fios, "esfera#g#100/2~b1")).toBe(3); expect(seguinteNumero(fios, "g#100")).toBe(1);
    expect(corDaObra("mapa#m1/a")).toBe(corDaObra("mapa#m1/b")); expect(corDaObra("esfera#g#100/2~i0")).toBe(corDaObra("esfera#g#100/2")); expect(itemDaChave("mapa#m1/a")).toEqual({ mapa: "m1", no: "a" }); expect(itemDaChave("g#100")).toBeNull();
  });
  it("item apagado: o número some da vista, sem ser apagado", () => {
    const fios = { "mapa#m1/a": [f(1)], "mapa#m1/b": [f(2)], "g#100": [f(1)] }; expect(Object.keys(fiosComLugar(fios, (_m, no) => no === "a"))).toEqual(["mapa#m1/a", "g#100"]);
  });
});
