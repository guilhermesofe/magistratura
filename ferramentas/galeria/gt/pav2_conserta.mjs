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
  if (!/^pav2_mar_|^passagem_social_lado_/.test(nome) || !no.getMesh()) continue;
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
// (5a) o teto pintado era 22 cm mais estreito que a sala (2,47 x 2,69 m): alarga em x até encostar nas paredes.
for (const nm of ["portal_teto_apollon", "portal_teto_apollon_fundo"]) {
  const n = no(nm); if (!n) continue; const k = 2.69 / 2.47, cx = -3.655;
  const t = n.getTranslation(), sc = n.getScale();
  n.setScale([sc[0] * k, sc[1], sc[2]]).setTranslation([cx + (t[0] - cx) * k, t[1], t[2]]);
}
// (5d) TETO DO LOUVRE INTEIRO: a abóbada do modelo galerie_dapollon (só a parte acima da cornija, y >= 4,62 no
// modelo) substitui o teto recortado; a cornija sobe 0,75 m (topo em 4,45 m) e o mármore sobe junto.
// SOBE: quanto a cornija (e o teto junto) sobe além do lugar de 18/12, em metros (o usuário diz onde parar)
const SOBE = Number(process.env.SOBE ?? 0);
// SOBE_COR: só a cornija sobe mais (o teto fica onde está)
const SOBE_COR = Number(process.env.SOBE_COR ?? 0);
// APERTA: paredes do alto (cornija + mármore de cima) se aproximam, em metros de cada lado (evita buracos junto ao teto)
const APERTA = Number(process.env.APERTA ?? 0);
if (process.env.APOLLON) {
  const ap = await io.read(process.env.APOLLON);
  for (const nm of ["portal_teto_apollon", "portal_teto_apollon_fundo", "teto_tampa"]) no(nm)?.dispose();
  for (const n of raiz.listNodes()) if (/^portal_cornija_(o|l|ovulos_[ol]|cimalha_[ol])(_console_\d+)?$/.test(n.getName())) { const t = n.getTranslation(), oeste = /^portal_cornija_(o|ovulos_o|cimalha_o)(_|$)/.test(n.getName()); n.setTranslation([t[0] + (oeste ? APERTA : -APERTA), t[1] + 0.75 + SOBE + SOBE_COR, t[2]]); }
  const img = fs.readFileSync(process.env.APOLLON_TEX); // textura reduzida para 4096
  const tx = doc.createTexture("louvre_teto").setMimeType("image/jpeg").setImage(img);
  const mt = doc.createMaterial("louvre_teto").setBaseColorTexture(tx).setDoubleSided(true);
  mt.setExtension("KHR_materials_unlit", doc.createExtension(KHRMaterialsUnlit).createUnlit());
  const Y0 = 4.62, base = 4.43 + SOBE, sx = 2.69 / 8.25, sz = 18.41 / 43.46, sy = 0.42, mzc = -4.545, mxc = 0.73, cx = -3.655, zc = 2.955;
  const pos = [], uv = [], idx = [];
  for (const n of ap.getRoot().listNodes()) { if (!n.getMesh()) continue; const w = n.getWorldMatrix();
    for (const pr of n.getMesh().listPrimitives()) {
      const P = pr.getAttribute("POSITION"), U = pr.getAttribute("TEXCOORD_0"), I = pr.getIndices(); const W = [];
      for (let i = 0; i < P.getCount(); i++) { const v = P.getElement(i, []); W.push([0, 1, 2].map((r) => w[r] * v[0] + w[4 + r] * v[1] + w[8 + r] * v[2] + w[12 + r])); }
      const mapa = new Map();
      for (let t = 0; t < I.getCount(); t += 3) {
        // corte reto: triângulo que cruza a linha fica, com os pontos de baixo levados até ela (sem dentes nem vão branco;
        // a cornija do teto original assenta exatamente no topo da nossa cornija)
        const tri = [0, 1, 2].map((k) => I.getScalar(t + k)); if (tri.every((i) => W[i][1] < Y0)) continue;
        for (const i of tri) { if (!mapa.has(i)) { const [mx, my0, mz] = W[i], my = Math.max(Y0, my0); mapa.set(i, pos.length / 3);
          pos.push(cx - (mz - mzc) * sx, base + (my - Y0) * sy, zc + (mx - mxc) * sz); uv.push(...U.getElement(i, [])); }
          idx.push(mapa.get(i)); }
      }
    } }
  // centraliza e ajusta a largura pela base da abóbada (faixa logo acima do corte) = vão interno da cornija (2,40 m)
  { let a = 1e9, b = -1e9; for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] < base + 0.08) { a = Math.min(a, pos[i]); b = Math.max(b, pos[i]); }
    const m = (a + b) / 2, k = Number(process.env.LARGURA ?? 2.40) / (b - a); console.log("base da abóbada:", a.toFixed(2), b.toFixed(2), "ajuste", k.toFixed(3));
    for (let i = 0; i < pos.length; i += 3) pos[i] = cx + (pos[i] - m) * k; }
  // comprimento: as pontas do teto encostam na face de dentro da cornija das pontas (sem vão branco em cima dela)
  { let a = 1e9, b = -1e9; for (let i = 2; i < pos.length; i += 3) { a = Math.min(a, pos[i]); b = Math.max(b, pos[i]); }
    const z0 = -6.25 + 0.04, z1 = 12.16 - 0.04; console.log("teto em z:", a.toFixed(2), b.toFixed(2), "->", z0, z1);
    for (let i = 2; i < pos.length; i += 3) pos[i] = z0 + (pos[i] - a) * (z1 - z0) / (b - a); }
  // some a parte do teto que fica atrás da nossa cornija (abaixo do topo dela): corte reto no topo da cimalha
  { const topo = 4.45 + SOBE + Number(process.env.CORTE_COR ?? SOBE_COR), fica = [];
    for (let t = 0; t < idx.length; t += 3) { const tri = [idx[t], idx[t + 1], idx[t + 2]]; if (tri.every((i) => pos[i * 3 + 1] < topo)) continue; fica.push(tri[0], tri[1], tri[2]); }
    for (let i = 1; i < pos.length; i += 3) if (pos[i] < topo) pos[i] = topo;
    // pontas: estica a pintura até encostar na frente da cornija das pontas (sem faixa branca)
    if (process.env.ESTICA) { let a = 1e9, b = -1e9; for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > topo + 0.05) { a = Math.min(a, pos[i + 2]); b = Math.max(b, pos[i + 2]); }
      const z0 = -6.25 + 0.15, z1 = 12.16 - 0.15; console.log("pintura em z:", a.toFixed(2), b.toFixed(2), "->", z0, z1);
      for (let i = 2; i < pos.length; i += 3) pos[i] = z0 + (pos[i] - a) * (z1 - z0) / (b - a); }
    console.log("teto atrás da cornija tirado:", (idx.length - fica.length) / 3, "triângulos"); idx.length = 0; for (const v of fica) idx.push(v); }
  const prim = doc.createPrimitive().setMaterial(mt)
    .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(pos)).setBuffer(buf))
    .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(new Float32Array(uv)).setBuffer(buf))
    .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(idx)).setBuffer(buf));
  raiz.listScenes()[0].addChild(doc.createNode("teto_louvre").setMesh(doc.createMesh("teto_louvre").addPrimitive(prim)));
  console.log("teto do Louvre: vértices", pos.length / 3, "triângulos", idx.length / 3);
  // cornija também nas duas pontas (norte e sul), igual à das laterais: o teto assenta nela em volta toda
  { const k = (2.35 - 2 * APERTA) / 18.41; // cabe entre as cornijas laterais (faces da frente em x −4,83 e −2,48): junção de topo, sem cruzar
    for (const [lado, pecas] of [["n", ["o", "ovulos_o", "cimalha_o"]], ["s", ["l", "ovulos_l", "cimalha_l"]]]) for (const pc of pecas) {
      const orig = no("portal_cornija_" + pc); if (!orig) continue;
      const T = orig.getTranslation(), sc = orig.getScale()[0];
      const mesh = doc.createMesh("portal_cornija_" + lado + "_" + pc);
      for (const pr0 of orig.getMesh().listPrimitives()) { const pr = pr0.clone(); mesh.addPrimitive(pr); const U = pr.getAttribute("TEXCOORD_0"); if (!U) continue;
        const U2 = U.clone(); for (let i = 0; i < U2.getCount(); i++) { const u = U2.getElement(i, []); U2.setElement(i, [u[0] * k, u[1]]); } pr.setAttribute("TEXCOORD_0", U2); }
      // parede da ponta: comprimento da lateral (z) vira a largura da sala (x); o recuo da parede (x) vira recuo da ponta (z)
      const zParede = lado === "n" ? -6.25 : 12.16, xParede = lado === "n" ? -5.0 : -2.31, sinal = lado === "n" ? 1 : 1;
      const tx = -2.48 - APERTA - 6.25 * k - k * T[2], tz = zParede + sinal * (T[0] - xParede);
      const m = [0, 0, sc * sinal, 0, 0, sc, 0, 0, -sc * k, 0, 0, 0, tx, T[1] - Number(process.env.DESCE_PONTA ?? 0), tz, 1];
      raiz.listScenes()[0].addChild(doc.createNode(`portal_cornija_${lado}_${pc}`).setMesh(mesh).setMatrix(m));
    } }
  // pontas da sala fechadas com mármore de 2,85 m até 6,2 m
  for (const [nome, q] of [["pav2_mar_ponta_n", [[-5.0, 2.85, -6.24], [-2.31, 2.85, -6.24], [-2.31, 6.2 + SOBE, -6.24], [-5.0, 6.2 + SOBE, -6.24]]],
    ["pav2_mar_ponta_s", [[-5.0, 2.85, 12.15], [-2.31, 2.85, 12.15], [-2.31, 6.2 + SOBE, 12.15], [-5.0, 6.2 + SOBE, 12.15]]],
    ["pav2_mar_alto_o", [[-4.99 + APERTA, APERTA ? 2.85 : 4.4, -6.25], [-4.99 + APERTA, APERTA ? 2.85 : 4.4, 12.16], [-4.99 + APERTA, 6.2 + SOBE, 12.16], [-4.99 + APERTA, 6.2 + SOBE, -6.25]]],
    // degrau de baixo do mármore aproximado (fecha o vão entre a parede e o mármore de cima)
    ...(APERTA ? [["pav2_mar_degrau_o", [[-5.0, 2.85, -6.25], [-4.99 + APERTA, 2.85, -6.25], [-4.99 + APERTA, 2.85, 12.16], [-5.0, 2.85, 12.16]]],
      ["pav2_mar_degrau_l", [[-2.32 - APERTA, 2.85, -6.25], [-2.31, 2.85, -6.25], [-2.31, 2.85, 12.16], [-2.32 - APERTA, 2.85, 12.16]]]] : []),
    ["pav2_mar_alto_l", [[-2.32 - APERTA, APERTA ? 2.85 : 4.4, -6.25], [-2.32 - APERTA, APERTA ? 2.85 : 4.4, 12.16], [-2.32 - APERTA, 6.2 + SOBE, 12.16], [-2.32 - APERTA, 6.2 + SOBE, -6.25]]]]) {
    const sinal = 1; const lateral = q[0][0] === q[1][0];
    const u2 = q.flatMap(([x, y, z]) => [(lateral ? z : x) / 2.686, (2.85 - y) / 2.84]);
    const pp = doc.createPrimitive().setMaterial(marmore)
      .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(q.flat())).setBuffer(buf))
      .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(new Float32Array(u2)).setBuffer(buf))
      .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint16Array(sinal > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3])).setBuffer(buf));
    marmore.setDoubleSided(true);
    raiz.listScenes()[0].addChild(doc.createNode(nome).setMesh(doc.createMesh(nome).addPrimitive(pp)));
  }
}
// (5) cornija no lugar original (encostada na pintura, como na Galerie d'Apollon do Louvre): o mármore sobe até ela.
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
  const pisos = /^(floor_tiles|terraco_laje|corr_piso|passagem_social_piso|porta_ext_.*_piso)$/;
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
  // aberturas do Pavilhão I (medidas com raios): norte em z=-3.6 e leste (dos lados do corredor) em x=11.8
  // com sobra: ficam logo atrás da face externa da parede, então onde há parede o vidro some e no vão ele aparece inteiro
  const vaos = { glass_vao_norte: [[-1.2, 0, -3.63], [2.0, 0, -3.63], [2.0, 3.3, -3.63], [-1.2, 3.3, -3.63]],
    glass_vao_leste_n: [[11.83, 0, -3.62], [11.83, 0, -1.6], [11.83, 5.2, -1.6], [11.83, 5.2, -3.62]],
    glass_vao_leste_s: [[11.83, 0, 1.6], [11.83, 0, 3.6], [11.83, 5.2, 3.6], [11.83, 5.2, 1.6]] };
  for (const [nome, qq] of Object.entries(vaos)) {
    const pv = doc.createPrimitive().setMaterial(vidro)
      .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(qq.flat())).setBuffer(buf))
      .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint16Array([0, 1, 2, 0, 2, 3])).setBuffer(buf));
    raiz.listScenes()[0].addChild(doc.createNode(nome).setMesh(doc.createMesh(nome).addPrimitive(pv)));
  }
  raiz.listScenes()[0].addChild(doc.createNode("glass_porta_corredor").setMesh(doc.createMesh("glass_porta_corredor").addPrimitive(pr)));
}
// (9) VISTA DO ANDAR: some o lado de fora (muros, pátio, refletores) e a galeria fica dentro de uma caixa com as
// fotos da cidade tiradas da metade do prédio do Constitucional (ferramentas/galeria/vista-constitucional/*.jpg).
// DESLIGADO a pedido (travava): só roda com VISTA=1. O lado de fora volta a ser o do modelo.
// refletores velhos do lado de fora (pontinhos soltos na maquete): sempre saem.
for (const no of [...raiz.listNodes()]) if (/^portal_refletor_\d+_malha(\.\d+)?$/.test(no.getName())) no.dispose();
// luminárias pretas dos spots (tracinhos no teto): saem; a luz fica.
for (const no of [...raiz.listNodes()]) if (/(\.luminaria$|^ceiling_lights_rail$)/.test(no.getName())) no.dispose();
if (process.env.VISTA) {
  for (const no of [...raiz.listNodes()]) if (/^(walls\.outside(\.panels)?|tampa_corte|portal_refletor_\d+_malha(\.\d+)?)$/.test(no.getName())) no.dispose();
  // piso de fora: tira os triângulos de floor_tiles/floor.001 que ficam fora das salas
  const dentro = (x, z) => (x > -5.05 && x < -1.95 && z > -6.3 && z < 12.2) || (x > -2.35 && x < 11.85 && z > -3.65 && z < 10.1);
  for (const nome of ["floor_tiles", "floor.001", "terraco_laje"]) {
    const nf = no(nome); if (!nf) continue; const w = nf.getWorldMatrix();
    for (const pr of nf.getMesh().listPrimitives()) {
      const P = pr.getAttribute("POSITION"), I = pr.getIndices(), fica = [];
      for (let t = 0; t < I.getCount(); t += 3) {
        let x = 0, z = 0; for (let k = 0; k < 3; k++) { const v = P.getElement(I.getScalar(t + k), []); x += (w[0] * v[0] + w[4] * v[1] + w[8] * v[2] + w[12]) / 3; z += (w[2] * v[0] + w[6] * v[1] + w[10] * v[2] + w[14]) / 3; }
        if (dentro(x, z)) fica.push(I.getScalar(t), I.getScalar(t + 1), I.getScalar(t + 2));
      }
      console.log(nome, "triângulos de fora tirados:", (I.getCount() - fica.length) / 3);
      pr.setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(fica)).setBuffer(buf));
    }
  }
  const C = [7, 1.6, 3], R = 80, dir = new URL("../vista-constitucional/", import.meta.url);
  const faces = { px: [[1, 0, 0], [0, 1, 0]], nx: [[-1, 0, 0], [0, 1, 0]], pz: [[0, 0, 1], [0, 1, 0]], nz: [[0, 0, -1], [0, 1, 0]],
    py: [[0, 1, 0], [0, 0, -1]], ny: [[0, -1, 0], [0, 0, 1]] };
  const cx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  for (const [n, [d, up]] of Object.entries(faces)) {
    const rt = cx(d, up); const pos = [], uv = [];
    for (const [s2, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      for (let k = 0; k < 3; k++) pos.push(C[k] + R * (d[k] + s2 * rt[k] + t * up[k]));
      uv.push((s2 + 1) / 2, (1 - t) / 2);
    }
    const tx = doc.createTexture("vista_" + n).setMimeType("image/jpeg").setImage(fs.readFileSync(new URL(n + ".jpg", dir)));
    const m = doc.createMaterial("vista_" + n).setBaseColorTexture(tx);
    m.setExtension("KHR_materials_unlit", doc.createExtension(KHRMaterialsUnlit).createUnlit());
    m.getBaseColorTextureInfo().setWrapS(33071).setWrapT(33071);
    const pr = doc.createPrimitive().setMaterial(m)
      .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(pos)).setBuffer(buf))
      .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(new Float32Array(uv)).setBuffer(buf))
      .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint16Array([0, 1, 2, 0, 2, 3])).setBuffer(buf));
    raiz.listScenes()[0].addChild(doc.createNode("vista_" + n).setMesh(doc.createMesh("vista_" + n).addPrimitive(pr)));
  }
}
// (10) obras retiradas a pedido: Guernica (sculpture.800.tela) e A Pátria-Mãe Chama (sculpture.810), com os spots.
for (const n of [...raiz.listNodes()]) if (/^(sculpture\.800\.tela|sculpture\.810|spot_obra_guernica|spot_obra_patria)$/.test(n.getName())) n.dispose();
await io.write(saida, doc);
console.log("ok", saida);
