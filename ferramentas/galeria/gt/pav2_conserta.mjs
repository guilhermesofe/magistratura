// Pavilhão II: (1) os painéis da parede oeste junto à porta de vidro (o_n1_0, o_n2_0) foram assados com a textura de
// concreto; passam a usar a malha e a textura do painel vizinho de mármore (o_n2_1, mesmo tamanho).
// (2) piso único em todo o pavilhão (inclusive soleiras), cobrindo os remendos de tons diferentes.
// Uso: node pav2_conserta.mjs <entrada.glb> <saida.glb> <piso.jpg>
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, KHRMaterialsUnlit } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import fs from "fs";
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const [entrada, saida, pisoJpg] = process.argv.slice(2);
const doc = await io.read(entrada);
const raiz = doc.getRoot(), no = (n) => raiz.listNodes().find((x) => x.getName() === n);
const bom = no("pav2_mar_o_n2_1");
for (const n of ["pav2_mar_o_n2_0", "pav2_mar_o_n1_0"]) no(n).setMesh(bom.getMesh());

// (3) painéis de concreto do prédio original que ficaram na frente do mármore dentro do pavilhão: some com eles
const dentro = (x, y, z) => x > -5.06 && x < -2.25 && z > -6.3 && z < 12.2 && y < 2.95;
for (const nome of ["walls.panels.001"]) {
  const nd = no(nome), M = nd.getWorldMatrix();
  for (const p of nd.getMesh().listPrimitives()) {
    const P = p.getAttribute("POSITION"), I = p.getIndices(), v = [0, 0, 0], out = [];
    const w = (i) => { P.getElement(i, v); return [M[0]*v[0]+M[4]*v[1]+M[8]*v[2]+M[12], M[1]*v[0]+M[5]*v[1]+M[9]*v[2]+M[13], M[2]*v[0]+M[6]*v[1]+M[10]*v[2]+M[14]]; };
    let tirou = 0;
    for (let t = 0; t < I.getCount(); t += 3) {
      const a = I.getScalar(t), b = I.getScalar(t + 1), c = I.getScalar(t + 2), A = w(a), B = w(b), C = w(c);
      if (dentro((A[0]+B[0]+C[0])/3, (A[1]+B[1]+C[1])/3, (A[2]+B[2]+C[2])/3)) { tirou++; continue; }
      out.push(a, b, c);
    }
    I.setArray(P.getCount() > 65535 ? new Uint32Array(out) : new Uint16Array(out));
    console.log(nome, "triângulos tirados:", tirou);
  }
}

const tex = doc.createTexture("piso_pav2").setImage(fs.readFileSync(pisoJpg)).setMimeType("image/jpeg");
const mat = doc.createMaterial("piso_pav2").setBaseColorTexture(tex).setRoughnessFactor(0.6).setMetallicFactor(0);
mat.setExtension("KHR_materials_unlit", doc.createExtension(KHRMaterialsUnlit).createUnlit());
mat.getBaseColorTextureInfo().setWrapS(10497).setWrapT(10497);
const Y = 0.02, PLACA = 1.65; // 1 placa de 1,65 x 3,3 m por repetição, frisos finos (como floor_tiles)
const ret = [[-5.0, -2.31, -6.25, 12.16], [-2.31, -2.01, -2.0, 2.0], [-2.31, -2.03, 2.99, 3.69], [-5.45, -5.0, -1.0, 1.0], [-4.45, -2.85, -6.7, -6.25]];
const pos = [], uv = [], idx = [];
for (const [x0, x1, z0, z1] of ret) {
  const b = pos.length / 3;
  for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) { pos.push(x, Y, z); uv.push(x / PLACA, z / (2 * PLACA)); }
  idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
}
const buf = raiz.listBuffers()[0];
const prim = doc.createPrimitive().setMaterial(mat)
  .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(pos)).setBuffer(buf))
  .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(new Float32Array(uv)).setBuffer(buf))
  .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint16Array(idx)).setBuffer(buf));
const n = doc.createNode("piso_pav2").setMesh(doc.createMesh("piso_pav2").addPrimitive(prim));
raiz.listScenes()[0].addChild(n);
// (4) mármore das paredes = o mesmo da parede da Constituição americana (portal_marmore_marbury_rev),
// com UV plano em metros: 2,686 m na horizontal e 2,84 m na vertical (como no portal).
const marmore = raiz.listMaterials().find((m) => m.getName() === "portal_marmore_marbury_rev");
for (const no of raiz.listNodes()) {
  const nome = no.getName();
  if (!/^pav2_mar_(?!faixa)|^passagem_social_lado_/.test(nome) || !no.getMesh()) continue;
  const malha = no.getMesh().clone(); no.setMesh(malha);
  const w = no.getWorldMatrix();
  for (const pr of malha.listPrimitives()) {
    const P = pr.getAttribute("POSITION"); const uv2 = new Float32Array(P.getCount() * 2);
    const pts = []; for (let i = 0; i < P.getCount(); i++) { const v = P.getElement(i, []); pts.push([0, 1, 2].map((r) => w[r] * v[0] + w[4 + r] * v[1] + w[8 + r] * v[2] + w[12 + r])); }
    const dx = Math.max(...pts.map((q) => q[0])) - Math.min(...pts.map((q) => q[0]));
    const dz = Math.max(...pts.map((q) => q[2])) - Math.min(...pts.map((q) => q[2]));
    pts.forEach((q, i) => { uv2[2 * i] = (dz >= dx ? q[2] : q[0]) / 2.686; uv2[2 * i + 1] = (2.85 - q[1]) / 2.84; });
    const acc = doc.createAccessor().setType("VEC2").setArray(uv2).setBuffer(raiz.listBuffers()[0]);
    pr.setAttribute("TEXCOORD_0", acc).setMaterial(marmore);
  }
}
// (5) a cornija das laterais desce 0,27 m: passa a apoiar no topo do mármore (2,85 m), sem a faixa cinza embaixo.
for (const no of raiz.listNodes()) if (/^portal_cornija_(o|l|ovulos_o|ovulos_l|cimalha_o|cimalha_l)(_console_\d+)?$/.test(no.getName())) {
  const t = no.getTranslation(); no.setTranslation([t[0], t[1] - 0.27, t[2]]);
}
// (6) soleiras de mármore escuro nas passagens entre salas: escondem a emenda dos pisos.
{
  const preto = raiz.listMaterials().find((m) => m.getName() === "marmore_preto_placa");
  const sol = [[-2.33, -1.99, -2.0, 2.0], [-2.33, -2.01, 2.99, 3.69], [-5.47, -4.98, -1.0, 1.0], [-4.45, -2.85, -6.72, -6.23]];
  const p2 = [], u2 = [], i2 = [];
  for (const [x0, x1, z0, z1] of sol) {
    const b = p2.length / 3;
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) { p2.push(x, 0.026, z); u2.push(x / 2, z / 2); }
    i2.push(b, b + 2, b + 1, b, b + 3, b + 2);
  }
  const pr = doc.createPrimitive().setMaterial(preto)
    .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(p2)).setBuffer(buf))
    .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(new Float32Array(u2)).setBuffer(buf))
    .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint16Array(i2)).setBuffer(buf));
  raiz.listScenes()[0].addChild(doc.createNode("soleiras_pav2").setMesh(doc.createMesh("soleiras_pav2").addPrimitive(pr)));
}
// (7) PADRÃO DA GALERIA CONSTITUCIONAL: todas as paredes internas com o mármore da parede americana e
// todo piso interno com o cinza (piso_pav2). UV pelo mundo, em metros, escolhendo o plano pela normal de cada vértice.
{
  const paredes = /^(walls\.001|walls\.panels\.001|walls\.002|corr_par_[ns]|parede_salao_.*|parede_norte_.*|porta_ext_.*_(lado_[ab]|verga)|porta_batente_[ab]|porta_verga|portal_1_verga)$/;
  const pisos = /^(floor_tiles|corr_piso|passagem_social_piso|porta_ext_.*_piso)$/;
  for (const no of raiz.listNodes()) {
    const nome = no.getName(); const ehP = paredes.test(nome), ehC = pisos.test(nome);
    if ((!ehP && !ehC) || !no.getMesh()) continue;
    const malha = no.getMesh().clone(); no.setMesh(malha); const w = no.getWorldMatrix();
    for (const pr of malha.listPrimitives()) {
      const P = pr.getAttribute("POSITION"), I = pr.getIndices(); const uv2 = new Float32Array(P.getCount() * 2);
      const Q = []; for (let i = 0; i < P.getCount(); i++) { const v = P.getElement(i, []); Q.push([0, 1, 2].map((r) => w[r] * v[0] + w[4 + r] * v[1] + w[8 + r] * v[2] + w[12 + r])); }
      const NV = Q.map(() => [0, 0, 0]); // normal por vértice = soma das normais dos triângulos (as malhas assadas não têm NORMAL)
      for (let t = 0; t < I.getCount(); t += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => I.getScalar(t + k)); const u = Q[b].map((x, k) => x - Q[a][k]), v = Q[c].map((x, k) => x - Q[a][k]);
        const f = [Math.abs(u[1] * v[2] - u[2] * v[1]), Math.abs(u[2] * v[0] - u[0] * v[2]), Math.abs(u[0] * v[1] - u[1] * v[0])];
        for (const x of [a, b, c]) for (let k = 0; k < 3; k++) NV[x][k] += f[k];
      }
      for (let i = 0; i < P.getCount(); i++) {
        const q = Q[i], n = NV[i];
        if (ehC) { uv2[2 * i] = q[0] / PLACA; uv2[2 * i + 1] = q[2] / (2 * PLACA); continue; }
        if (n[1] > n[0] && n[1] > n[2]) { uv2[2 * i] = q[0] / 2.686; uv2[2 * i + 1] = q[2] / 2.84; }
        else { uv2[2 * i] = (n[0] > n[2] ? q[2] : q[0]) / 2.686; uv2[2 * i + 1] = (2.85 - q[1]) / 2.84; }
      }
      pr.setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(uv2).setBuffer(buf)).setMaterial(ehP ? marmore : mat);
    }
  }
}
// (8) PORTAS PARA FORA: vidro do modelo public/modelos/portas/porta-vidro.glb (cor verde-azulada, transparente).
{
  const vidro = doc.createMaterial("porta_vidro").setBaseColorFactor([0.1932, 0.2856, 0.2986, 0.35])
    .setAlphaMode("BLEND").setDoubleSided(true).setMetallicFactor(0).setRoughnessFactor(0.05);
  for (const no of raiz.listNodes()) if (/^glass_porta_(oeste|norte)$/.test(no.getName()))
    { for (const pr of no.getMesh().listPrimitives()) pr.setMaterial(vidro);
      // vidro na face EXTERNA da parede (oeste: x -5.22 -> -5.44; norte: z -6.48 -> -6.69)
      const t = no.getTranslation(); no.setTranslation(no.getName().endsWith("oeste") ? [t[0] - 0.22, t[1], t[2]] : [t[0], t[1], t[2] - 0.21]); }
  // fim do corredor (x = 20.9), que dava direto para fora
  const q = [[20.9, 0, -1.7], [20.9, 0, 1.7], [20.9, 3.2, 1.7], [20.9, 3.2, -1.7]];
  const pr = doc.createPrimitive().setMaterial(vidro)
    .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(q.flat())).setBuffer(buf))
    .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint16Array([0, 1, 2, 0, 2, 3])).setBuffer(buf));
  raiz.listScenes()[0].addChild(doc.createNode("glass_porta_corredor").setMesh(doc.createMesh("glass_porta_corredor").addPrimitive(pr)));
}
await io.write(saida, doc);
console.log("ok", saida);
