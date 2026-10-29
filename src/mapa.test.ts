import { describe, expect, it } from "vitest";
import { adicionarFilho, alternarLigacao, novoMapa, remover } from "./mapa";

describe("mapa mental", () => {
  it("galhos do centro ganham cores diferentes e netos herdam a do pai", () => {
    let m = novoMapa("Fiança");
    const a = adicionarFilho(m, 1); m = a.mapa;
    const b = adicionarFilho(m, 1); m = b.mapa;
    const neto = adicionarFilho(m, a.id); m = neto.mapa;
    const cor = (id: number) => m.nos.find((n) => n.id === id)!.cor;
    expect(cor(a.id)).not.toBe(cor(b.id));
    expect(cor(neto.id)).toBe(cor(a.id));
  });
  it("remover leva junto os filhos e as ligações; o centro fica", () => {
    let m = novoMapa("x");
    const a = adicionarFilho(m, 1); m = a.mapa;
    const n = adicionarFilho(m, a.id); m = n.mapa;
    const b = adicionarFilho(m, 1); m = b.mapa;
    m = alternarLigacao(m, n.id, b.id);
    m = remover(m, a.id);
    expect(m.nos.map((x) => x.id)).toEqual([1, b.id]);
    expect(m.ligacoes).toEqual([]);
    expect(remover(m, 1).nos.length).toBe(2);
  });
});
