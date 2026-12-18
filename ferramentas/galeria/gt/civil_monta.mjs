// Galeria Civil (andar 1): sala vr_gallery_1 + Apolo e Dafne logo na entrada, com placa e spot.
// uso: node civil_monta.mjs ../civil/vr_gallery_1.glb ../civil/apolo-e-dafne.glb ../civil/apolo-placa.jpg ../../../public/galerias/civil-1.glb ../civil/pedestal-marmore.jpg ../civil/marmore-preto.jpg
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, KHRLightsPunctual } from "@gltf-transform/extensions";
import { mergeDocuments, unpartition } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import fs from "fs";
import sharp from "sharp";
const [sala, obra, placa, saida, marmorePed, marmorePreto] = process.argv.slice(2);
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(sala), root = doc.getRoot(), cena = root.listScenes()[0], buf = root.listBuffers()[0];

// Obra 100 (sculpture.100): Apolo e Dafne, de frente para quem entra pela porta (lado +x)
export const OBRA = { x: 1.3, z: -3.4, rot: -150 };
const map = mergeDocuments(doc, await io.read(obra));
const sub = map.get([...map.keys()].find((k) => k.propertyType === "Scene"));
const pai = doc.createNode("sculpture.100");
for (const c of sub.listChildren()) { c.setName("sculpture.100.marmore"); pai.addChild(c); }
sub.dispose();
const a = (OBRA.rot * Math.PI) / 180;
pai.setRotation([0, Math.sin(a / 2), 0, Math.cos(a / 2)]).setTranslation([OBRA.x, 0, OBRA.z]);
cena.addChild(pai);

// pedestal baixo de mármore escuro (a peça original fica sobre uma base)
const caixa = (nome, [x0, y0, z0], [x1, y1, z1], mat) => {
  const P = [], I = [], N = [];
  const f = (q, n) => { const b = P.length / 3; for (const p of q) { P.push(...p); N.push(...n); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  f([[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]], [0, 1, 0]);
  f([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0]);
  f([[x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]], [-1, 0, 0]);
  f([[x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0, y0, z1]], [0, 0, 1]);
  f([[x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [x1, y0, z0]], [0, 0, -1]);
  // UV pelo mundo (0,6 m por repetição): a textura do mármore não estica
  const UV = []; for (let i = 0; i < P.length; i += 3) { const n = [N[i], N[i + 1], N[i + 2]]; UV.push(Math.abs(n[0]) > 0.5 ? P[i + 2] / 0.6 : P[i] / 0.6, Math.abs(n[1]) > 0.5 ? P[i + 2] / 0.6 : -P[i + 1] / 0.6); }
  const pr = doc.createPrimitive().setMaterial(mat)
    .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(new Float32Array(UV)).setBuffer(buf))
    .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(P)).setBuffer(buf))
    .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(new Float32Array(N)).setBuffer(buf))
    .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(I)).setBuffer(buf));
  const n = doc.createNode(nome).setMesh(doc.createMesh(nome).addPrimitive(pr)); cena.addChild(n); return n;
};
// mármore preto com veios brancos (Nero Marquina), polido
const escuro = doc.createMaterial("marmore_preto").setBaseColorTexture(doc.createTexture("marmore_preto").setImage(fs.readFileSync(marmorePreto)).setMimeType("image/jpeg")).setRoughnessFactor(0.15).setMetallicFactor(0);
const claro = doc.createMaterial("pedestal_marmore").setBaseColorTexture(doc.createTexture("pedestal_marmore").setImage(fs.readFileSync(marmorePed)).setMimeType("image/jpeg")).setRoughnessFactor(0.35).setMetallicFactor(0);
// pedestal de museu em três partes: rodapé escuro, corpo de mármore claro e tampo escuro com aba
// tamanho pela própria base da obra (girada): o pedestal acompanha a peça, com folga pequena
let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9;
for (const c of pai.listChildren()) for (const p of c.getMesh().listPrimitives()) {
  const A = p.getAttribute("POSITION"), v = [];
  for (let i = 0; i < A.getCount(); i++) { A.getElement(i, v); if (v[1] > 0.3) continue;
    const x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z = -v[0] * Math.sin(a) + v[2] * Math.cos(a);
    bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x); bz0 = Math.min(bz0, z); bz1 = Math.max(bz1, z); }
}
const PX = OBRA.x + (bx0 + bx1) / 2, PZ = OBRA.z + (bz0 + bz1) / 2, HX = (bx1 - bx0) / 2 + 0.06, HZ = (bz1 - bz0) / 2 + 0.06;
console.log("base da obra", (bx1 - bx0).toFixed(2), "x", (bz1 - bz0).toFixed(2));
const R = (m0, y0, y1, m, nome) => caixa(nome, [PX - HX - m0, y0, PZ - HZ - m0], [PX + HX + m0, y1, PZ + HZ + m0], m);
R(0.07, 0, 0.06, escuro, "pedestal_obra_100_rodape");
R(0.03, 0.06, 0.08, escuro, "pedestal_obra_100_friso");
R(0, 0.08, 0.44, claro, "pedestal_obra_100_corpo");
R(0.03, 0.44, 0.50, escuro, "pedestal_obra_100_tampo");
pai.setTranslation([OBRA.x, 0.5, OBRA.z]);

// placa de legenda: num suporte preto ao lado da peça (lado da porta, à direita de quem chega)
const px = OBRA.x + 0.75, pz = OBRA.z + 1.25;
caixa("placa_obra_100_suporte", [px - 0.008, 0, pz - 0.008], [px + 0.008, 1.0, pz + 0.008], escuro);
caixa("placa_obra_100_base", [px - 0.09, 0, pz - 0.09], [px + 0.09, 0.012, pz + 0.09], escuro);
const tex = doc.createTexture("placa").setImage(fs.readFileSync(placa)).setMimeType("image/jpeg");
const mp = doc.createMaterial("placa_obra_100").setBaseColorTexture(tex).setRoughnessFactor(0.8).setMetallicFactor(0);
// a placa tem a proporção do texto (sem sobra): largura fixa de 30 cm, altura pela imagem
const mt = await sharp(placa).metadata(); const w = 0.3, h = (w * mt.height) / mt.width, y0 = 1.0, y1 = y0 + h * 0.866, dz = h * 0.5; // inclinada 30° para trás, de frente para +x
const P = [px, y0, pz + w / 2, px - dz, y1, pz + w / 2, px - dz, y1, pz - w / 2, px, y0, pz - w / 2];
const pr = doc.createPrimitive().setMaterial(mp)
  .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(P)).setBuffer(buf))
  .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(new Float32Array([0.87, 0.5, 0, 0.87, 0.5, 0, 0.87, 0.5, 0, 0.87, 0.5, 0])).setBuffer(buf))
  .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(new Float32Array([0, 1, 0, 0, 1, 0, 1, 1])).setBuffer(buf))
  .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array([0, 2, 1, 0, 3, 2])).setBuffer(buf));
cena.addChild(doc.createNode("placa_obra_100").setMesh(doc.createMesh("placa_obra_100").addPrimitive(pr)));

// spot quente no teto, à frente da obra, apontado para ela
const ext = doc.createExtension(KHRLightsPunctual);
const luz = ext.createLight("spot_obra_100").setType("spot").setColor([1, 0.84, 0.64]).setIntensity(25).setRange(12).setInnerConeAngle(0.25).setOuterConeAngle(0.45);
const de = [OBRA.x + 2.0, 3.3, OBRA.z], para = [OBRA.x, 1.7, OBRA.z];
const d = de.map((v, i) => para[i] - v), L = Math.hypot(...d), u = d.map((v) => v / L);
// a luz aponta para -Z local: gira -Z até u
const ax = [u[1], -u[0], 0]; // (-Z) x u
const c = -u[2], sn = Math.hypot(...ax), ang = Math.atan2(sn, c), k = ax.map((v) => v / (sn || 1));
cena.addChild(doc.createNode("spot_obra_100").setTranslation(de).setRotation([k[0] * Math.sin(ang / 2), k[1] * Math.sin(ang / 2), k[2] * Math.sin(ang / 2), Math.cos(ang / 2)]).setExtension("KHR_lights_punctual", luz));

await doc.transform(unpartition());
await io.write(saida, doc);
console.log("ok", fs.statSync(saida).size);
