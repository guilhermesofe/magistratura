import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, KHRMaterialsUnlit } from "@gltf-transform/extensions";
import fs from "fs";
const [,, ent, json, sai] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(ent), root = doc.getRoot();
for (const n of root.listNodes()) if (n.getName() === "tampa_corte") n.dispose();
const t = JSON.parse(fs.readFileSync(json));
const pos = [], idx = []; let v = 0;
t.linhas.forEach((seg, j) => {
  const z0 = t.z0 + j * t.P, z1 = z0 + t.P;
  for (const [a, b] of seg) {
    const x0 = t.x0 + a * t.P, x1 = t.x0 + b * t.P;
    pos.push(x0, t.Y, z0, x1, t.Y, z0, x1, t.Y, z1, x0, t.Y, z1);
    idx.push(v, v + 2, v + 1, v, v + 3, v + 2); v += 4;
  }
});
const buf = root.listBuffers()[0];
const aPos = doc.createAccessor().setType("VEC3").setArray(new Float32Array(pos)).setBuffer(buf);
const aIdx = doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(idx)).setBuffer(buf);
const unlit = doc.createExtension(KHRMaterialsUnlit);
const mat = doc.createMaterial("tampa_corte").setBaseColorFactor([0.25, 0.24, 0.23, 1]).setDoubleSided(true);
mat.setExtension("KHR_materials_unlit", unlit.createUnlit());
const prim = doc.createPrimitive().setAttribute("POSITION", aPos).setIndices(aIdx).setMaterial(mat);
const node = doc.createNode("tampa_corte").setMesh(doc.createMesh("tampa_corte").addPrimitive(prim));
root.listScenes()[0].addChild(node);
await io.write(sai, doc); console.log("tampa", idx.length / 6, "faixas");
