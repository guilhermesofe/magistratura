import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
const [,, ent, sai] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(ent), root = doc.getRoot();
const hex = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2)).concat(1);
// cor de cada material (o Blender exportou os procedurais sem textura: tudo branco)
const COR = {
  "concrete_procedural": ["#b4b0a9", 0.9, 0], "concrete_procedural.dark": ["#5f5c58", 0.9, 0], "concrete_procedural.walls": ["#d2cec7", 0.92, 0],
  "concrete_procedural.ceiling": ["#e2dfda", 0.95, 0], "concrete_procedural.walls.outside": ["#a19d96", 0.9, 0], "concrete_procedural.bench": ["#8d8983", 0.85, 0],
  "concrete_floor.001": ["#7d7973", 0.55, 0], "marble_statue": ["#f1ede6", 0.3, 0], "marble_stand": ["#e6e1d8", 0.35, 0],
  "metal_statue": ["#a8834c", 0.35, 1], "chrome_stand": ["#c9c9c9", 0.2, 1], "lights_metal": ["#2b2b2b", 0.4, 1], "lights_chrome": ["#d8d8d8", 0.15, 1],
  "frame_windows": ["#3a3a3a", 0.4, 1], "plastic_white": ["#eeeeee", 0.3, 0], "black": ["#111111", 0.6, 0], "rocks": ["#6e6a64", 0.9, 0],
};
for (const m of root.listMaterials()) {
  const c = COR[m.getName()];
  if (c) { m.setBaseColorFactor(hex(c[0])); m.setRoughnessFactor(c[1]); m.setMetallicFactor(c[2]); }
  if (m.getName() === "") { m.setName("chao_externo"); m.setBaseColorFactor(hex("#3c4a3f")); m.setRoughnessFactor(1); }
  if (m.getName() === "glass.external") { m.setBaseColorFactor([0.85, 0.9, 0.95, 0.18]); m.setAlphaMode("BLEND"); m.setRoughnessFactor(0.05); }
  if (m.getName() === "lights_emission") { m.setEmissiveFactor([1, 0.78, 0.5]); const e = m.getExtension("KHR_materials_emissive_strength"); if (e) e.setEmissiveStrength(4); }
}
// esculturas que ficaram a 30 m da galeria e plantas 2 m abaixo do piso: fora
const fora = /^(sculpture\.000|sculpture\.007|stand\.001|stand\.002|BladePlant|Cube(\.00\d)?$)/;
for (const n of root.listNodes()) {
  const w = n.getWorldTranslation(); if (n.getMesh() && (Math.abs(w[0]) > 20 || Math.abs(w[2]) > 20)) { n.dispose(); continue; }
  if (!fora.test(n.getName())) continue;
  const t = n.getWorldTranslation();
  if (Math.abs(t[0]) > 20 || Math.abs(t[2]) > 20 || t[1] < -1) n.dispose();
}
for (const nm of (process.env.TIRA || "").split(",").filter(Boolean)) for (const n of root.listNodes()) if (n.getName() === nm) n.dispose();
for (const n of root.listNodes()) if (n.getName() === "floor_tiles") { const t = n.getTranslation(); n.setTranslation([t[0], t[1] + 0.003, t[2]]); }
await io.write(sai, doc);
console.log("ok", root.listNodes().length, "nós");
