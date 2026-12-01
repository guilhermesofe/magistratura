import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, KHRMaterialsUnlit } from "@gltf-transform/extensions";
const [,, ent, sai] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(ent); const ext = doc.createExtension(KHRMaterialsUnlit);
let n = 0;
for (const m of doc.getRoot().listMaterials()) if (m.getName().startsWith("assado_")) { m.setExtension("KHR_materials_unlit", ext.createUnlit()); n++; }
// vidro das janelas: transparente de verdade
for (const m of doc.getRoot().listMaterials()) if (m.getName().startsWith("glass")) {
  m.setAlphaMode("BLEND").setBaseColorFactor([0.86, 0.92, 0.96, 0.08]).setRoughnessFactor(0.05).setMetallicFactor(0).setDoubleSided(true);
  m.setBaseColorTexture(null); m.setExtension("KHR_materials_unlit", ext.createUnlit());
  for (const e of m.listExtensions()) if (e.extensionName !== "KHR_materials_unlit") m.setExtension(e.extensionName, null);
}
// cornija do Pavilhão II: textura é foto (já tem a luz), fica sem iluminação como o teto escaneado
for (const m of doc.getRoot().listMaterials()) if (/^portal_cornija/.test(m.getName())) { m.setExtension("KHR_materials_unlit", ext.createUnlit()); m.setMetallicFactor(0); n++; }
// peças que tampam os furos do teto (textura é foto, como o escaneamento)
for (const m of doc.getRoot().listMaterials()) if (/^portal_(furo|foto)/.test(m.getName())) { m.setExtension("KHR_materials_unlit", ext.createUnlit()); m.setMetallicFactor(0); n++; }
// esculturas a 30 m fora do prédio (já estão fora no .blend)
await io.write(sai, doc); console.log("unlit", n);
