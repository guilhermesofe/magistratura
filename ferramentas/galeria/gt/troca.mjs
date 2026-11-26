// tira o Moisés assado, põe o de alta qualidade (iluminado em tempo real) + spot próprio; alinha as pontas dos muros
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, KHRLightsPunctual } from "@gltf-transform/extensions";
import { mergeDocuments, unpartition, prune } from "@gltf-transform/functions";
const [,, galeria, obra, sai] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(galeria), root = doc.getRoot(), cena = root.listScenes()[0];
for (const n of root.listNodes()) if (n.getName().startsWith("sculpture.100")) n.dispose();
// pontas dos muros externos: até o fim do prédio (x = 11,8 e z = 10,05)
for (const n of root.listNodes()) {
  if (!/^walls\.outside/.test(n.getName()) || !n.getMesh()) continue;
  for (const p of n.getMesh().listPrimitives()) {
    const a = p.getAttribute("POSITION"), v = [0, 0, 0];
    for (let i = 0; i < a.getCount(); i++) { a.getElement(i, v); if (v[0] > 11.8) v[0] = 11.8; if (v[2] > 9.7) v[2] = 10.05; a.setElement(i, v); }
  }
}
const extra = await io.read(obra), antes = new Set(root.listNodes());
const map = mergeDocuments(doc, extra), nc = map.get(extra.getRoot().listScenes()[0]);
const pai = doc.createNode("sculpture.100");
for (const c of nc.listChildren()) pai.addChild(c);
nc.dispose();
const s = 2.35 / 3.69, ang = Math.PI / 2;
pai.setScale([s, s, s]).setRotation([0, Math.sin(ang / 2), 0, Math.cos(ang / 2)]).setTranslation([-1.85, 0, 8.4]);
cena.addChild(pai);
for (const n of root.listNodes()) if (!antes.has(n)) { n.setName("sculpture.100"); n.getMesh()?.setName("sculpture.100");
  for (const p of n.getMesh()?.listPrimitives() ?? []) { const m = p.getMaterial(); if (m) { m.setExtension("KHR_materials_unlit", null); m.setRoughnessFactor(0.6).setMetallicFactor(0); m.setName("obra_iluminada"); } } }
// os spots agora vêm do Blender (exportados como luzes em tempo real)
await doc.transform(prune(), unpartition());
await io.write(sai, doc); console.log("ok");
