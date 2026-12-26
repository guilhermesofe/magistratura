import { describe, expect, it } from "vitest";
import { nomeConstitucional } from "./nomesDasSalas";
import { ESTILOS } from "./components/GaleriaPorDentro";
import { NOME_DA_SALA, SALAS_ADMINISTRATIVO } from "./salasNogueira";
import { TITULO_TRIBUTARIO } from "./salasTributario";
import { TITULO_CIVIL } from "./salasCivil";

describe("nomes das salas", () => {
  it("cada aula de Constitucional tem o seu nome", () => {
    const n = [...Array.from({ length: 14 }, (_, i) => nomeConstitucional("Intensivo I", i + 1)), ...Array.from({ length: 15 }, (_, i) => nomeConstitucional("Intensivo II", i + 1))];
    expect(n.every(Boolean)).toBe(true); expect(nomeConstitucional("Intensivo I", 15)).toBeUndefined(); expect(nomeConstitucional(null, null)).toBeUndefined();
    const todos = [...n, ...SALAS_ADMINISTRATIVO.map((s) => NOME_DA_SALA[s as keyof typeof NOME_DA_SALA]), ...Object.values(TITULO_TRIBUTARIO), ...Object.values(TITULO_CIVIL)]; expect(todos.every(Boolean)).toBe(true); expect(new Set(todos).size).toBe(todos.length); // nenhum repetido entre as matérias
  });
  it("o nome fala do que existe na sala", () => {
    const VE: Record<string, RegExp> = { sanca: /Árvore/, claraboia: /Luz|Fresta/, lisa: /Fonte/, pilares: /Pilares/, divisoria: /Leões/, janelas: /Janela/, vidro: /Cristal|Horizonte/, zenital: /Claraboia/, ripado: /Vigas/, oculo: /Óculo|Círculo/, caixotoes: /Teto/, plintos: /Pedestais/, nichos: /Nichos/, translucidas: /Véus|Lâminas/, arcadas: /Arcos/ };
    for (const [curso, n] of [["Intensivo I", 14], ["Intensivo II", 15]] as const) for (let k = 0; k < n; k++) expect(nomeConstitucional(curso, k + 1), `${curso} ${k + 1}`).toMatch(VE[ESTILOS[k]]);
    const ADM: Record<string, RegExp> = { mezanino: /Mirante/, colunata: /Arcadas/, cupula: /Cúpula/, nichosluz: /Nichos/, jardim: /Jardim/, plenario: /Patamares/, arquivo: /Cofre/, crepusculo: /Crepúsculo/ };
    for (const s of SALAS_ADMINISTRATIVO) expect(NOME_DA_SALA[s as keyof typeof NOME_DA_SALA]).toMatch(ADM[s]);
  });
});
