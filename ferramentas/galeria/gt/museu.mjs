// Peças padrão do museu (todas as galerias): pedestal de escultura e placa de legenda.
// Regras em public/galerias/REGRAS.md. Texturas em ferramentas/galeria/museu/.
import fs from "fs";
import sharp from "sharp";
const DIR = new URL("../museu/", import.meta.url).pathname;

/** Caixa com normais e UV pelo mundo (0,6 m por repetição: o mármore não estica). */
export function caixa(doc, cena, buf, nome, [x0, y0, z0], [x1, y1, z1], mat) {
  const P = [], I = [], N = [];
  const f = (q, n) => { const b = P.length / 3; for (const p of q) { P.push(...p); N.push(...n); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  f([[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [0, 1, 0]);
  f([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0]);
  f([[x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]], [-1, 0, 0]);
  f([[x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1]], [0, 0, 1]);
  f([[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], [0, 0, -1]);
  const UV = []; for (let i = 0; i < P.length; i += 3) { const n = [N[i], N[i + 1], N[i + 2]]; UV.push(Math.abs(n[0]) > 0.5 ? P[i + 2] / 0.6 : P[i] / 0.6, Math.abs(n[1]) > 0.5 ? P[i + 2] / 0.6 : -P[i + 1] / 0.6); }
  const ac = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
  const pr = doc.createPrimitive().setMaterial(mat).setAttribute("POSITION", ac("VEC3", new Float32Array(P))).setAttribute("NORMAL", ac("VEC3", new Float32Array(N)))
    .setAttribute("TEXCOORD_0", ac("VEC2", new Float32Array(UV))).setIndices(ac("SCALAR", new Uint32Array(I)));
  const n = doc.createNode(nome).setMesh(doc.createMesh(nome).addPrimitive(pr)); cena.addChild(n); return n;
}

/** Materiais do museu: mármore preto com veios (Nero Marquina, polido) e mármore claro. Criados uma vez por documento. */
export function materiais(doc) {
  const ja = doc.getRoot().listMaterials().find((m) => m.getName() === "marmore_preto");
  if (ja) return { preto: ja, claro: doc.getRoot().listMaterials().find((m) => m.getName() === "pedestal_marmore") };
  const tex = (n, f) => doc.createTexture(n).setImage(fs.readFileSync(DIR + f)).setMimeType("image/jpeg");
  return {
    preto: doc.createMaterial("marmore_preto").setBaseColorTexture(tex("marmore_preto", "marmore-preto.jpg")).setRoughnessFactor(0.15).setMetallicFactor(0),
    claro: doc.createMaterial("pedestal_marmore").setBaseColorTexture(tex("pedestal_marmore", "pedestal-marmore.jpg")).setRoughnessFactor(0.35).setMetallicFactor(0),
  };
}

/**
 * Pedestal de escultura, PROPORCIONAL à obra: medido pela base da peça (já girada) + 6 cm.
 * Rodapé e tampo em mármore preto com aba, corpo em mármore claro, 50 cm. Põe a obra em cima.
 * pai: nó da escultura (filhos com malha, base em y=0); x, z: centro; rotGraus: giro em torno de Y.
 */
export function pedestal(doc, cena, buf, { pai, x, z, rotGraus, num, altura = 0.5 }) {
  const { preto, claro } = materiais(doc), a = (rotGraus * Math.PI) / 180;
  let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9;
  for (const c of pai.listChildren()) for (const p of c.getMesh()?.listPrimitives() ?? []) {
    const A = p.getAttribute("POSITION"), v = [];
    for (let i = 0; i < A.getCount(); i++) { A.getElement(i, v); if (v[1] > 0.3) continue;
      const vx = v[0] * Math.cos(a) + v[2] * Math.sin(a), vz = -v[0] * Math.sin(a) + v[2] * Math.cos(a);
      bx0 = Math.min(bx0, vx); bx1 = Math.max(bx1, vx); bz0 = Math.min(bz0, vz); bz1 = Math.max(bz1, vz); }
  }
  const PX = x + (bx0 + bx1) / 2, PZ = z + (bz0 + bz1) / 2, HX = (bx1 - bx0) / 2 + 0.06, HZ = (bz1 - bz0) / 2 + 0.06, k = altura / 0.5;
  const R = (m0, y0, y1, m, parte) => caixa(doc, cena, buf, `pedestal_obra_${num}_${parte}`, [PX - HX - m0, y0 * k, PZ - HZ - m0], [PX + HX + m0, y1 * k, PZ + HZ + m0], m);
  R(0.07, 0, 0.06, preto, "rodape"); R(0.03, 0.06, 0.08, preto, "friso"); R(0, 0.08, 0.44, claro, "corpo"); R(0.03, 0.44, 0.5, preto, "tampo");
  pai.setRotation([0, Math.sin(a / 2), 0, Math.cos(a / 2)]).setTranslation([x, altura, z]);
  return { base: [bx1 - bx0, bz1 - bz0] };
}

/**
 * Placa de legenda num suporte fino de mármore preto (1,6 cm), 1 m de altura, inclinada 30°.
 * Do tamanho do texto: 30 cm de largura, altura pela imagem (gerada por placa.py). rumoGraus: para onde a placa olha (0 = +x).
 */
export async function placa(doc, cena, buf, { imagem, x, z, rumoGraus = 0, num }) {
  const { preto } = materiais(doc), r = (rumoGraus * Math.PI) / 180;
  caixa(doc, cena, buf, `placa_obra_${num}_suporte`, [x - 0.008, 0, z - 0.008], [x + 0.008, 1.0, z + 0.008], preto);
  caixa(doc, cena, buf, `placa_obra_${num}_base`, [x - 0.09, 0, z - 0.09], [x + 0.09, 0.012, z + 0.09], preto);
  const mt = await sharp(imagem).metadata(), w = 0.3, h = (w * mt.height) / mt.width, y0 = 1.0, y1 = y0 + h * 0.866, dz = h * 0.5;
  // no sistema da placa: frente para +x; depois gira pelo rumo
  const loc = [[0, y0, w / 2], [-dz, y1, w / 2], [-dz, y1, -w / 2], [0, y0, -w / 2]];
  const P = loc.flatMap(([lx, ly, lz]) => [x + lx * Math.cos(r) + lz * Math.sin(r), ly, z - lx * Math.sin(r) + lz * Math.cos(r)]);
  const nx = 0.87 * Math.cos(r), nz = -0.87 * Math.sin(r);
  const ac = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf);
  const mat = doc.createMaterial(`placa_obra_${num}`).setBaseColorTexture(doc.createTexture(`placa_${num}`).setImage(fs.readFileSync(imagem)).setMimeType("image/jpeg")).setRoughnessFactor(0.8).setMetallicFactor(0);
  const pr = doc.createPrimitive().setMaterial(mat).setAttribute("POSITION", ac("VEC3", new Float32Array(P)))
    .setAttribute("NORMAL", ac("VEC3", new Float32Array([nx, 0.5, nz, nx, 0.5, nz, nx, 0.5, nz, nx, 0.5, nz])))
    .setAttribute("TEXCOORD_0", ac("VEC2", new Float32Array([0, 1, 0, 0, 1, 0, 1, 1]))).setIndices(ac("SCALAR", new Uint32Array([0, 2, 1, 0, 3, 2])));
  cena.addChild(doc.createNode(`placa_obra_${num}`).setMesh(doc.createMesh(`placa_obra_${num}`).addPrimitive(pr)));
}
