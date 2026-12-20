// Fundação: malhas do alicerce (perto de x -0,84 z -7,13) ficam inteiras; o terreno em volta é simplificado. Textura 4096.
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { simplifyPrimitive, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const [entrada, saida] = process.argv.slice(2), LIMITE = Number(process.env.LIMITE ?? 8000), RAIO = 12;
const doc = await io.read(entrada);
await doc.transform(weld());
// posições já em coordenadas da cena? os nós Sketchfab têm matriz: usa a matriz mundial de cada nó
let antes = 0, depois = 0, inteiras = 0;
for (const no of doc.getRoot().listNodes()) {
  const m = no.getMesh(); if (!m) continue; const W = no.getWorldMatrix();
  for (const p of m.listPrimitives()) {
    const pos = p.getAttribute("POSITION"), mn = pos.getMin([]), mx = pos.getMax([]);
    const c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2];
    const x = W[0] * c[0] + W[4] * c[1] + W[8] * c[2] + W[12], z = W[2] * c[0] + W[6] * c[1] + W[10] * c[2] + W[14];
    const meia = Math.hypot((mx[0] - mn[0]) * Math.hypot(W[0], W[1], W[2]), (mx[2] - mn[2]) * Math.hypot(W[8], W[9], W[10]), (mx[1] - mn[1]) * Math.hypot(W[4], W[5], W[6])) / 2;
    const n = (p.getIndices()?.getCount() ?? 0) / 3; antes += n;
    const perto = Math.hypot(x + 0.84, z + 7.13) < RAIO + meia;
    if (perto) inteiras++;
    else if (n > LIMITE) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: LIMITE / n, error: 0.02, lockBorder: true });
    depois += (p.getIndices()?.getCount() ?? 0) / 3;
  }
}
console.log("malhas inteiras (alicerce):", inteiras, "triângulos:", antes, "->", depois);
await io.write(saida, doc);
