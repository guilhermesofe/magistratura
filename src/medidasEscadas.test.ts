import { describe, expect, it } from "vitest";
import { ESTILOS, SALAS_EMPRESARIAL } from "./components/GaleriaPorDentro";
import { ESCADA } from "./salasForma";
import { MEDIDAS_ESCADAS, SALAS_COM_ESCADA_EMPRESARIAL } from "./medidasEscadas";
import { SALAS_TRIBUTARIO } from "./salasTributario";
import { SALAS_CIVIL } from "./salasCivil";
import { SALAS_ADMINISTRATIVO } from "./salasNogueira";

describe("medidas das escadas por sala (regra do usuário: sala nova deve ser medida)", () => {
  it("toda sala tem as suas medidas registradas (plana, rampa ou degraus)", () => {
    const todas = new Set<string>([...ESTILOS, ...SALAS_EMPRESARIAL, ...SALAS_TRIBUTARIO, ...SALAS_CIVIL, ...SALAS_ADMINISTRATIVO]);
    const falta = [...todas].filter((e) => !MEDIDAS_ESCADAS[e]);
    expect(falta, `salas sem medida em src/medidasEscadas.ts: ${falta.join(", ")}`).toEqual([]);
  });
  it("a escada das salas Empresariais confere com ESCADA (16 degraus, fundo e altura)", () => {
    for (const e of SALAS_COM_ESCADA_EMPRESARIAL) { const m = MEDIDAS_ESCADAS[e]; expect(m.tipo, e).toBe("degraus"); if (m.tipo !== "degraus") continue; expect(m.degraus).toBe(ESCADA.DEGRAUS); expect(m.fundo).toBeCloseTo(ESCADA.RUN / ESCADA.DEGRAUS, 3); expect(m.altura).toBeCloseTo(ESCADA.D / ESCADA.DEGRAUS, 3); expect(m.largura).toBe(ESCADA.W); }
  });
});
