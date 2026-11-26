// revestimento das paredes laterais do Pavilhão II: as mesmas placas de mármore branco (0,672 x 0,4725 m), repetível na horizontal
const sharp = require("../gt/node_modules/sharp");
const W = 4096, H = Math.round(4096 * 2.835 / 2.687), PXM = W / 2.687, CW = W / 4, RH = H / 6;
(async () => {
  const src = "marm/textures/Marble021_4K_Color.jpg", pecas = []; let k = 7;
  const esc = 4096 / (1.6 * PXM);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) {
    const rot = [0, 90, 180, 270][k % 4], ew = Math.round(CW * esc), eh = Math.round(RH * esc); k++;
    pecas.push({ input: await sharp(src).rotate(rot).extract({ left: (k * 733) % (4096 - ew), top: (k * 419) % (4096 - eh), width: ew, height: eh }).resize(Math.round(CW), Math.round(RH)).toBuffer(), left: Math.round(c * CW), top: Math.round(r * RH) });
  }
  // juntas na borda esquerda e no topo de cada placa (a repetição fecha a grade)
  const j = [];
  for (let c = 0; c < 4; c++) j.push(`<rect x="${c * CW}" y="0" width="3" height="${H}" fill="#b5ada2"/>`);
  for (let r = 1; r < 6; r++) j.push(`<rect x="0" y="${r * RH - 1.5}" width="${W}" height="3" fill="#b5ada2"/>`);
  await sharp({ create: { width: W, height: H, channels: 3, background: "#eee" } }).composite([...pecas, { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${j.join("")}</svg>`), left: 0, top: 0 }]).jpeg({ quality: 92 }).toFile("marbury-rev.jpg");
  console.log("ok");
})();
