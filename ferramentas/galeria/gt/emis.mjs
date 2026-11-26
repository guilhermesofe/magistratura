import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
for (const f of process.argv.slice(2)) {
  const doc = await io.read(f);
  for (const m of doc.getRoot().listMaterials()) { const e = m.getExtension("KHR_materials_emissive_strength"); if (e && e.getEmissiveStrength() > 10) e.setEmissiveStrength(6); }
  await io.write(f, doc);
}
console.log("ok");
