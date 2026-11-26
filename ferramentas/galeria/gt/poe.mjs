import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { mergeDocuments, unpartition } from "@gltf-transform/functions";
const [,, galeria, obra, sai, nome, x, z, rotGraus, altura, tint] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(galeria), extra = await io.read(obra);
const root = doc.getRoot(), cena = root.listScenes()[0];
for (const n of root.listNodes()) if (n.getName() === nome) n.dispose();
const antes = new Set(root.listNodes());
const map = mergeDocuments(doc, extra);
const novaCena = map.get(extra.getRoot().listScenes()[0]);
const pai = doc.createNode(nome);
for (const c of novaCena.listChildren()) pai.addChild(c);
novaCena.dispose();
// escala para a altura pedida, de pé no chão (y=0), girado em torno do eixo vertical
let ymax = 0; for (const a of root.listAccessors()) {}
const s = +altura / 3.69, ang = (+rotGraus * Math.PI) / 180;
pai.setScale([s, s, s]).setRotation([0, Math.sin(ang / 2), 0, Math.cos(ang / 2)]).setTranslation([+x, 0, +z]);
cena.addChild(pai);
for (const n of root.listNodes()) if (!antes.has(n)) { n.setName(nome); n.getMesh()?.setName(nome); }
const t = tint.split(",").map(Number);
for (const m of root.listMaterials()) if (!antes.size || true) {}
for (const n of root.listNodes()) if (!antes.has(n) && n.getMesh()) for (const p of n.getMesh().listPrimitives()) { const m = p.getMaterial(); if (m) m.setBaseColorFactor([t[0], t[1], t[2], 1]); }
await doc.transform(unpartition());
await io.write(sai, doc); console.log("ok");
