// A cornija (materiais Ouro_*, Pintura_marfim_*) é metálica e sai preta/branca no visualizador, que não tem reflexo de ambiente.
// O dourado era procedural no Blender e saiu como branco puro: põe ouro velho, ouro fosco e marfim, quase sem metal: node cornija_fosca.mjs entrada.glb saida.glb
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const [,, f, sai] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(f);
let n = 0;
for (const m of doc.getRoot().listMaterials()) {
  if (/^(Ouro_|Pintura_marfim)/.test(m.getName())) {
    console.log(m.getName(), "metal", m.getMetallicFactor(), "rug", m.getRoughnessFactor(), "cor", m.getBaseColorFactor().map((v) => v.toFixed(2)).join(","), "tex", !!m.getBaseColorTexture(), "mr", !!m.getMetallicRoughnessTexture());
    const cor = /^Ouro_envelhecido/.test(m.getName()) ? [0.62, 0.45, 0.20, 1] : /^Ouro_fosco/.test(m.getName()) ? [0.76, 0.58, 0.29, 1] : [0.90, 0.86, 0.76, 1];
    m.setBaseColorFactor(cor); m.setMetallicFactor(0.15); m.setRoughnessFactor(0.55); m.setMetallicRoughnessTexture(null); n++;
  }
}
await io.write(sai, doc); console.log("foscos", n);
