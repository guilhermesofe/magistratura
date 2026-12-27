// SENTIDO ESTRITO (27/12, ideia do usuário): bolas grandes de ouro enchem o funil e ficam presas; UMA só, menor e de prata, escorre entre elas e cai, do mesmo tamanho.
// O movimento é simulado de verdade (as grandes se afastam para a pequena passar) uma vez só, e depois só tocado: leve.
/** Medidas do funil: raio e altura da boca, raio e altura do bico, ponta do cano. */
export const F = { BOCA: 0.42, ALTO: 0.55, BICO: 0.06, FIM: 0.07, PONTA: -0.1 };
export const GRANDE = 0.082, PEQUENA = 0.047, QUANTAS = 18;
/** Segundos da volta: a prata nasce, começa a escorrer, chega à ponta do cano; tudo some; recomeça. */
export const T = { nasce: 7.4, desce: 8.6, sai: 18.6, some: 24, fim: 25.4 };
const Q = 30, abre = Math.atan2(F.BOCA - F.BICO, F.ALTO - F.FIM), cos = Math.cos(abre), sen = Math.sin(abre);
/** Folga de uma bola de raio r até a parede do cone (negativa: atravessou). */
export const folgaDoCone = (R: number, y: number, r: number) => (F.BICO + (y - F.FIM) * Math.tan(abre) - R) * cos - r;
export interface Filme { /** posições: quadro × (QUANTAS + 1) × 3; a última é a de prata */ p: Float32Array; quadros: number }
let pronto: Filme | null = null;
export function filmeDoFunil(): Filme {
  if (pronto) return pronto;
  const n = QUANTAS + 1, quadros = Math.ceil(T.sai * Q) + 1, p = new Float32Array(quadros * n * 3), x = new Float64Array(n * 3), v = new Float64Array(n * 3), a = new Float64Array(n * 3), P = QUANTAS, sorte = (i: number) => { const s = Math.sin(i * 127.1 + 69.87) * 43758.5453; return s - Math.floor(s); };
  const raio = (i: number) => (i === P ? PEQUENA : GRANDE), entra = (i: number) => (i === P ? T.nasce : 0.15 + i * 0.27), PASSOS = 3, dt = 1 / Q / PASSOS;
  for (let i = 0; i < n; i++) { const g = i * 2.39996, R = i === P ? 0 : 0.05 + 0.1 * sorte(i); x[i * 3] = i === P ? 0 : Math.cos(g) * R; x[i * 3 + 1] = 0.74; x[i * 3 + 2] = i === P ? 0.2 : Math.sin(g) * R; }
  let topo = 0;
  for (let k = 0; k < quadros; k++) {
    for (let s = 0; s < PASSOS; s++) { const t = k / Q + s * dt, corre = t >= T.desce; a.set(x);
      if (corre && !topo) topo = x[P * 3 + 1];
      const u = Math.min(1, (t - T.desce) / (T.sai - T.desce)), passo = u + 0.012 * Math.sin(u * Math.PI * 14), alvo = topo + (F.PONTA - topo) * passo; // escorrega e hesita, bola por bola
      for (let i = 0; i < n; i++) { if (t < entra(i)) continue; const j = i * 3; v[j + 1] -= 4.5 * dt; if (i === P && corre) v[j + 2] += 1.6 * dt; // rente ao vidro da frente, onde se vê
        for (let c = 0; c < 3; c++) { v[j + c] *= 0.985; x[j + c] += v[j + c] * dt; } }
      for (let it = 0; it < 16; it++) {
        if (corre) x[P * 3 + 1] = alvo;
        for (let i = 0; i < n; i++) { if (t < entra(i)) continue; for (let j = i + 1; j < n; j++) { if (t < entra(j)) continue; const A = i * 3, B = j * 3, dx = x[B] - x[A], dy = x[B + 1] - x[A + 1], dz = x[B + 2] - x[A + 2], q = Math.hypot(dx, dy, dz) || 1e-6, falta = raio(i) + raio(j) - q; if (falta <= 0) continue;
          const wj = j === P ? (corre ? 0.35 : 1) : 0.5, wi = 1 - wj, e = falta / q; x[A] -= dx * e * wi; x[A + 1] -= dy * e * wi; x[A + 2] -= dz * e * wi; x[B] += dx * e * wj; x[B + 1] += dy * e * wj; x[B + 2] += dz * e * wj; } }
        for (let i = 0; i < n; i++) { if (t < entra(i)) continue; const j = i * 3, r = raio(i), R = Math.hypot(x[j], x[j + 2]) || 1e-6;
          if (x[j + 1] < F.FIM + r * sen && i === P) { const m = F.BICO - r - 0.003; if (R > m) { x[j] *= m / R; x[j + 2] *= m / R; } } // dentro do cano
          else { const f = folgaDoCone(R, x[j + 1], r); if (f < 0) { const nr = R + f * cos; x[j] *= nr / R; x[j + 2] *= nr / R; x[j + 1] -= f * sen; } } }
      }
      if (corre) x[P * 3 + 1] = alvo;
      for (let c = 0; c < n * 3; c++) v[c] = Math.max(-2, Math.min(2, (x[c] - a[c]) / dt)) * (c >= P * 3 && corre ? 0.6 : 0.97);
    }
    p.set(x, k * n * 3);
  }
  return (pronto = { p, quadros });
}
