/** Deixa redondo um .bicho de malha leve (usuário, 30/12: "tem partes que deveria estar mais arredondada e está muito reta"):
    parte as arestas compridas ao meio e estufa o ponto novo seguindo a curva das luzes dos dois vizinhos, quadro a quadro.
    Roda uma vez ao carregar; o arquivo não cresce. */
export function arredonda(D: Int16Array, U: Uint16Array, I: Uint16Array, n: number, q: number, corte = 0.015, forca = 0.75) {
  const r0 = 0, chave = new Map<string, number>(), dono = Array.from({ length: n }, (_, k) => { const c = `${D[(r0 * n + k) * 4]},${D[(r0 * n + k) * 4 + 1]},${D[(r0 * n + k) * 4 + 2]}`; let v = chave.get(c); if (v === undefined) chave.set(c, (v = k)); return v; });
  const P = (k: number) => [D[(r0 * n + k) * 4] / 8192, D[(r0 * n + k) * 4 + 1] / 8192, D[(r0 * n + k) * 4 + 2] / 8192];
  const fino = (a: number, b: number, c: number) => { const A = P(a), B = P(b), C = P(c), u = B.map((v, e) => v - A[e]), v = C.map((x, e) => x - A[e]), area = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2, L = Math.max(Math.hypot(...u), Math.hypot(...v), Math.hypot(...C.map((x, e) => x - B[e]))); return area / (L * L + 1e-12) < 0.03; }; // bigodes: tiras finíssimas, ficam como estão
  const par = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`), parte = new Set<string>(), proibida = new Set<string>();
  for (let i = 0; i < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]], magro = fino(t[0], t[1], t[2]); for (let j = 0; j < 3; j++) { const a = t[j], b = t[(j + 1) % 3], A = P(a), B = P(b), c = par(dono[a], dono[b]); if (magro) proibida.add(c); else if (Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) > corte) parte.add(c); } }
  const meio = new Map<string, number>(), pais: [number, number][] = [], I2: number[] = [];
  const m = (a: number, b: number) => { if (!parte.has(par(dono[a], dono[b])) || proibida.has(par(dono[a], dono[b]))) return -1; const c = par(a, b); let v = meio.get(c); if (v === undefined) { v = n + pais.length; meio.set(c, v); pais.push(a < b ? [a, b] : [b, a]); } return v; };
  for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i], I[i + 1], I[i + 2]], ab = m(a, b), bc = m(b, c), ca = m(c, a), k = +(ab >= 0) + +(bc >= 0) + +(ca >= 0);
    if (k === 0) I2.push(a, b, c);
    else if (k === 3) I2.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca);
    else { // gira até a primeira aresta partida ser a a-b (e, com duas, a segunda ser a b-c)
      const [x, y, z, xy, yz] = k === 1 ? (ab >= 0 ? [a, b, c, ab, -1] : bc >= 0 ? [b, c, a, bc, -1] : [c, a, b, ca, -1]) : ab >= 0 && bc >= 0 ? [a, b, c, ab, bc] : bc >= 0 && ca >= 0 ? [b, c, a, bc, ca] : [c, a, b, ca, ab];
      if (k === 1) I2.push(x, xy, z, xy, y, z); else I2.push(xy, y, yz, x, xy, yz, x, yz, z); } }
  const N = n + pais.length, D2 = new Int16Array(N * q * 4), U2 = new Uint16Array(N * 2); U2.set(U.subarray(0, n * 2));
  pais.forEach(([a, b], j) => { U2[(n + j) * 2] = (U[a * 2] + U[b * 2]) >> 1; U2[(n + j) * 2 + 1] = (U[a * 2 + 1] + U[b * 2 + 1]) >> 1; });
  const na = [0, 0, 0], nb = [0, 0, 0];
  const luz = (o: number, s: number[]) => { const w = D[o + 3] + 32768; let x = ((w >> 8) / 255) * 2 - 1, y = ((w & 255) / 255) * 2 - 1; const z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const x0 = x; x = (1 - Math.abs(y)) * (x0 < 0 ? -1 : 1); y = (1 - Math.abs(x0)) * (y < 0 ? -1 : 1); } const l = Math.hypot(x, y, z) || 1; s[0] = x / l; s[1] = y / l; s[2] = z / l; };
  const guarda = (x: number, y: number, z: number) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let u = x / s, v = y / s; if (z < 0) { const u0 = u; u = (1 - Math.abs(v)) * (u0 < 0 ? -1 : 1); v = (1 - Math.abs(u0)) * (v < 0 ? -1 : 1); } return Math.round((u * 0.5 + 0.5) * 255) * 256 + Math.round((v * 0.5 + 0.5) * 255) - 32768; };
  for (let f = 0; f < q; f++) { D2.set(D.subarray(f * n * 4, (f + 1) * n * 4), f * N * 4);
    for (let j = 0; j < pais.length; j++) { const [a, b] = pais[j], oa = (f * n + a) * 4, ob = (f * n + b) * 4, o = (f * N + n + j) * 4; luz(oa, na); luz(ob, nb);
      let da = 0, db = 0; for (let e = 0; e < 3; e++) { const metade = (D[ob + e] - D[oa + e]) / 2; da += metade * na[e]; db -= metade * nb[e]; } // quanto o meio da reta sai do plano da pele em cada ponta
      const dx = -(da * na[0] + db * nb[0]) / 2, dy = -(da * na[1] + db * nb[1]) / 2, dz = -(da * na[2] + db * nb[2]) / 2, comp = Math.hypot(D[ob] - D[oa], D[ob + 1] - D[oa + 1], D[ob + 2] - D[oa + 2]), t = forca * Math.min(1, (0.2 * comp) / (Math.hypot(dx, dy, dz) * forca + 1e-9));
      D2[o] = Math.round((D[oa] + D[ob]) / 2 + dx * t); D2[o + 2] = Math.round((D[oa + 2] + D[ob + 2]) / 2 + dz * t);
      D2[o + 1] = Math.max(Math.round((D[oa + 1] + D[ob + 1]) / 2 + dy * t), Math.min(D[oa + 1], D[ob + 1], 100)); // a sola não desce
      D2[o + 3] = guarda(na[0] + nb[0], na[1] + nb[1], na[2] + nb[2]); } }
  return { D: D2, U: U2, I: Uint16Array.from(I2), n: N };
}
