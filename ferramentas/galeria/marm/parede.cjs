// parede de mármore do Marbury (Pavilhão II): placas de Marble021 com juntas finas + inscrição gravada em ouro
const sharp = require("../gt/node_modules/sharp");
const W = 4096, H = Math.round(4096 * 2.835 / 2.687), PXM = W / 2.687;
(async () => {
  const src = "marm/textures/Marble021_4K_Color.jpg";
  const TIL = process.argv[2] === "rev";
  // placas todas do mesmo tamanho (5 colunas x 7 fileiras, ~0,54 x 0,40 m); a gravação fica na placa do centro (coluna 3, fileira 4)
  const NC = 4, NR = 6, CW = W / NC, RH = H / NR, pecas = []; let k = 0;
  for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
    const rot = [0, 90, 180, 270][k % 4], esc = 4096 / (1.6 * PXM), ew = Math.round(CW * esc), eh = Math.round(RH * esc); k++;
    pecas.push({ input: await sharp(src).rotate(rot).extract({ left: (k * 911) % (4096 - ew), top: (k * 577) % (4096 - eh), width: ew, height: eh }).resize(Math.round(CW), Math.round(RH)).toBuffer(), left: Math.round(c * CW), top: Math.round(r * RH) });
  }
  const fil = [0, 0, 0];
  // juntas (2 px, cinza quente) e inscrição
    const L = (t, x, y, s, ls, it) => `<text x="${x}" y="${y}" ${it ? 'font-family="Cormorant Garamond SemiBold" font-weight="600" font-style="italic"' : 'font-family="Cinzel" font-weight="500"'} font-size="${s}" letter-spacing="${ls}" text-anchor="middle">${t}</text>`;
  const larg = async (t, s, ls) => (await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Math.ceil(s * 2)}"><rect width="100%" height="100%" fill="#000"/><g fill="#fff">${L(t, W / 2, s * 1.4, s, ls)}</g></svg>`)).trim().toBuffer({ resolveWithObject: true })).info.width;
  // layout da placa original (Suprema Corte): 4 linhas grandes ocupando ~90% da largura, depois o caso e o ano menores
  const larg2 = async (t, s, ls, it) => (await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Math.ceil(s * 2)}"><rect width="100%" height="100%" fill="#000"/><g fill="#fff">${L(t, W / 2, s * 1.4, s, ls, it)}</g></svg>`)).trim().toBuffer({ resolveWithObject: true })).info.width;
  const placa = async (c, r, linhas, it, rodape) => {
    const cx = (c + 0.5) * CW, top = r * RH; let fs = 100;
    const maior = Math.max(...await Promise.all(linhas.map((t) => larg2(t, fs, fs * 0.06, it))));
    fs = fs * 0.90 * CW / maior; const capH = fs * 0.7;
    const yc = [0.135, 0.272, 0.409, 0.546].map((f) => top + f * RH + capH / 2);
    if (it) fs = Math.min(fs, (0.9 * CW / maior) * 100);
    const fr = it ? 0.074 * RH / 0.7 : fs;   // o rodapé da tradução usa o mesmo tamanho do rodapé em inglês
    return linhas.map((t, i) => L(t, cx, yc[i], fs, fs * 0.06, it)).join("") +
      L("MARBURY v. MADISON", cx, top + 0.755 * RH + capH * 0.62 / 2, fsIng * 0.62, fsIng * 0.62 * 0.14) + L(rodape || "1803", cx, top + 0.885 * RH + capH * 0.85 / 2, rodape ? fsIng * 0.5 : fsIng * 0.85, rodape ? fsIng * 0.5 * 0.3 : fsIng * 0.08);
  };
  const LIN = 2;   // fileira das placas gravadas (de cima para baixo): centro a ~1,65 m do piso
  let fsIng = 1e9;
  const ing = await placa(1, LIN, ["IT IS EMPHATICALLY THE", "PROVINCE AND DUTY OF", "THE JUDICIAL DEPARTMENT", "TO SAY WHAT THE LAW IS."]);
  // tamanho do inglês define os rodapés das duas placas
  { let f = 100; const m = Math.max(...await Promise.all(["IT IS EMPHATICALLY THE", "PROVINCE AND DUTY OF", "THE JUDICIAL DEPARTMENT", "TO SAY WHAT THE LAW IS."].map((t) => larg2(t, f, f * 0.06)))); fsIng = f * 0.90 * CW / m; }
  const txt = (await placa(1, LIN, ["IT IS EMPHATICALLY THE", "PROVINCE AND DUTY OF", "THE JUDICIAL DEPARTMENT", "TO SAY WHAT THE LAW IS."])) +
    (await placa(2, LIN, ["É enfaticamente", "a competência e o dever", "do Poder Judiciário", "dizer o que é o direito."], true, "TRADUÇÃO"));
  const zc = (LIN + 0.5) * RH;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7c25a"/><stop offset="0.55" stop-color="#c9982c"/><stop offset="1" stop-color="#9c7016"/></linearGradient></defs>
  ${Array.from({ length: NC - 1 }, (_, i) => `<rect x="${(i + 1) * CW - 1.5}" y="0" width="3" height="${H}" fill="#b5ada2"/>`).join("")}
  ${Array.from({ length: NR - 1 }, (_, i) => `<rect x="0" y="${(i + 1) * RH - 1.5}" width="${W}" height="3" fill="#b5ada2"/>`).join("")}
  <g fill="#ffffff" opacity="0.55" transform="translate(2,3)">${txt}</g>
  <g fill="#4a3208" opacity="0.85" transform="translate(-2,-2)">${txt}</g>
  <g fill="url(#g)">${txt}</g></svg>`;
  await sharp({ create: { width: W, height: H, channels: 3, background: "#eee" } }).composite([...pecas, { input: Buffer.from(svg), left: 0, top: 0 }]).jpeg({ quality: 93 }).toFile("marbury-parede.jpg");
  // relevo: letras entalhadas (V) e juntas rebaixadas -> mapa de normais
  const juntas = [...Array.from({ length: NC - 1 }, (_, i) => `<rect x="${(i + 1) * CW - 2}" y="0" width="4" height="${H}"/>`), ...Array.from({ length: NR - 1 }, (_, i) => `<rect x="0" y="${(i + 1) * RH - 2}" width="${W}" height="4"/>`)].join("");
  const mask = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#000"/><g fill="#fff">${txt}${juntas}</g></svg>`)).greyscale().blur(2.2).raw().toBuffer();
  const nm = Buffer.alloc(W * H * 3), K = 6;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = (xx, yy) => -mask[Math.min(H - 1, Math.max(0, yy)) * W + Math.min(W - 1, Math.max(0, xx))] / 255;
    let nx = -(h(x + 1, y) - h(x - 1, y)) * K, ny = (h(x, y + 1) - h(x, y - 1)) * K, nz = 1; const l = Math.hypot(nx, ny, nz);
    const i = (y * W + x) * 3; nm[i] = (nx / l * 0.5 + 0.5) * 255; nm[i + 1] = (ny / l * 0.5 + 0.5) * 255; nm[i + 2] = (nz / l * 0.5 + 0.5) * 255;
  }
  await sharp(nm, { raw: { width: W, height: H, channels: 3 } }).png().toFile("marbury-parede-normal.png");
  await sharp("marbury-parede.jpg").extract({ left: Math.round(0.6 * CW), top: Math.round(1.6 * RH), width: Math.round(2.8 * CW), height: Math.round(1.8 * RH) }).resize(1150).toFile("marm/zoom.jpg");
  await sharp("marbury-parede.jpg").resize(700).toFile("marm/toda.jpg");
  console.log(W, H);
})();
