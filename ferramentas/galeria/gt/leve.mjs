// Deixa a galeria leve (não travar): malhas com mais de LIMITE triângulos são simplificadas até ~LIMITE,
// e texturas maiores que 4096 px descem para 4096. Uso: node leve.mjs <entrada.glb> <saida.glb>
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { simplifyPrimitive, textureCompress, weld } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const [entrada, saida] = process.argv.slice(2), LIMITE = Number(process.env.LIMITE ?? 70000);
const doc = await io.read(entrada);
await doc.transform(weld());
let antes = 0, depois = 0;
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const n = (p.getIndices()?.getCount() ?? 0) / 3; antes += n;
  if (n > LIMITE) { simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: LIMITE / n, error: 0.03, lockBorder: false }); }
  const d2 = (p.getIndices()?.getCount() ?? 0) / 3; depois += d2; if (n > LIMITE) console.log(m.getName(), n, "->", d2, p.getAttribute("POSITION").getComponentType(), p.getMode());
}
console.log("triângulos:", antes, "->", depois);
await doc.transform(textureCompress({ encoder: sharp, resize: [4096, 4096], pattern: /.*/, targetFormat: undefined }));
await io.write(saida, doc);
console.log("ok", saida);
