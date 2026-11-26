// placas dos pavilhões: mármore preto (Marble016) com inscrição em ouro em baixo-relevo, filete e divisor dourados
const sharp = require("../gt/node_modules/sharp");
const W = 4096, H = 1024;
const P = [["PAVILHÃO I", "CONSTITUCIONALISMO ANTIGO"], ["PAVILHÃO II", "CONSTITUCIONALISMO MODERNO"], ["PAVILHÃO III", "CONSTITUCIONALISMO CONTEMPORÂNEO"]];
(async () => {
  for (let k = 0; k < 3; k++) {
    const [t1, t2] = P[k];
    const base = await sharp("marm/textures/Marble016_4K_Color.jpg").extract({ left: 0, top: 600 + k * 900, width: 4096, height: 1024 }).modulate({ brightness: 0.62 }).toBuffer();
    const txt = `<text x="${W / 2}" y="455" font-family="Cinzel" font-weight="500" font-size="230" letter-spacing="40" text-anchor="middle">${t1}</text>
      <text x="${W / 2}" y="790" font-family="Cinzel" font-weight="500" font-size="${t2.length > 28 ? 106 : 124}" letter-spacing="22" text-anchor="middle">${t2}</text>
      <rect x="1550" y="587" width="996" height="6"/><circle cx="${W / 2}" cy="590" r="14"/>
      <rect x="70" y="70" width="${W - 140}" height="7"/><rect x="70" y="${H - 77}" width="${W - 140}" height="7"/><rect x="70" y="70" width="7" height="${H - 140}"/><rect x="${W - 77}" y="70" width="7" height="${H - 140}"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0cf6e"/><stop offset="0.5" stop-color="#cf9f35"/><stop offset="1" stop-color="#94681a"/></linearGradient></defs>
      <g fill="#000" opacity="0.9" transform="translate(-3,-3)">${txt}</g><g fill="#fff" opacity="0.18" transform="translate(3,4)">${txt}</g><g fill="url(#g)">${txt}</g></svg>`;
    await sharp(base).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 94 }).toFile(`placa-portal-${k + 1}.jpg`);
    const mask = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/><g fill="#fff">${txt}</g></svg>`)).greyscale().blur(2.5).raw().toBuffer();
    const nm = Buffer.alloc(W * H * 3), K = 5;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const h = (a, b) => -mask[Math.min(H - 1, Math.max(0, b)) * W + Math.min(W - 1, Math.max(0, a))] / 255;
      const nx = -(h(x + 1, y) - h(x - 1, y)) * K, ny = (h(x, y + 1) - h(x, y - 1)) * K, l = Math.hypot(nx, ny, 1), i = (y * W + x) * 3;
      nm[i] = (nx / l * .5 + .5) * 255; nm[i + 1] = (ny / l * .5 + .5) * 255; nm[i + 2] = (1 / l * .5 + .5) * 255;
    }
    await sharp(nm, { raw: { width: W, height: H, channels: 3 } }).png().toFile(`placa-portal-${k + 1}-normal.png`);
  }
  await sharp("placa-portal-3.jpg").resize(1200).toFile("marm/pp3.jpg");
})();
