import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { weld, simplify, textureCompress, prune, dedup, flatten, join, getBounds } from "@gltf-transform/functions";
import { MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
const [,, ent, sai] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(ent);
await MeshoptSimplifier.ready;
await doc.transform(dedup(), flatten(), weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.35, error: 0.0003 }),
  textureCompress({ encoder: sharp, targetFormat: "jpeg", resize: [4096, 4096], quality: 90 }), prune());
let tri = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) tri += (p.getIndices()?.getCount() ?? 0) / 3;
const b = getBounds(doc.getRoot().listScenes()[0]);
console.log("triangulos", tri, "bbox", b.min.map((v) => v.toFixed(3)), b.max.map((v) => v.toFixed(3)));
await io.write(sai, doc);
