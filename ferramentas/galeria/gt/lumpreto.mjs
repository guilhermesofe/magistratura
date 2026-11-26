import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const lin = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2)).concat(1);
for (const f of process.argv.slice(2)) {
  const doc = await io.read(f);
  for (const m of doc.getRoot().listMaterials()) {
    m.setExtension("KHR_materials_anisotropy", null);
    const n = m.getName();
    if (n.startsWith("lights_metal")) { m.setBaseColorFactor(lin("#141414")); m.setMetallicFactor(0.6); m.setRoughnessFactor(0.45); }
    if (n.startsWith("lights_chrome")) { m.setBaseColorFactor(lin("#d9d9d9")); m.setMetallicFactor(1); m.setRoughnessFactor(0.15); }
    if (n.startsWith("lights_emission")) { m.setBaseColorFactor(lin("#fff1d6")); m.setEmissiveFactor([1, 0.85, 0.6]); }
  }
  for (const e of doc.getRoot().listExtensionsUsed()) if (e.extensionName === "KHR_materials_anisotropy") e.dispose();
  await io.write(f, doc);
}
console.log("ok");
