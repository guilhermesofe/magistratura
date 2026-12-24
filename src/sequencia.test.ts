import { expect, it } from "vitest";
import { desmarcar, marcarFeito, passoAtual, passosDeHoje, pular, VAZIO } from "./sequencia";
it("aula, depois revisão, depois nada; desmarcar traz de volta", () => {
  const l = passosDeHoje(true); let f = VAZIO;
  expect(passoAtual(l, f)!.id).toBe("aula"); f = marcarFeito(f, "aula"); expect(passoAtual(l, f)!.id).toBe("ciclo");
  f = marcarFeito(f, "ciclo"); expect(passoAtual(l, f)).toBeNull(); expect(passoAtual(l, desmarcar(f, "aula"))!.id).toBe("aula");
});
it("pulado volta no fim, e pular de novo passa para o outro pulado", () => {
  const l = passosDeHoje(true); let f = pular(VAZIO, "aula"); expect(passoAtual(l, f)!.id).toBe("ciclo");
  f = pular(f, "ciclo"); expect(passoAtual(l, f)!.id).toBe("aula"); f = pular(f, "aula"); expect(passoAtual(l, f)!.id).toBe("ciclo");
});
it("sem aula nova no dia, só a revisão; marcações antigas de outros passos não atrapalham", () => {
  expect(passosDeHoje(false).map((p) => p.id)).toEqual(["ciclo"]);
  expect(passoAtual(passosDeHoje(true), { feitos: ["remedio", "jogo"], pulados: ["prova"] })!.id).toBe("aula");
});
