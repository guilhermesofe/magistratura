// OBJ -> GLB de uma escultura: Z para cima vira Y para cima, altura real, base no chão, centrada.
// uso: node civil_obj.mjs <obra.obj> <saida.glb> <altura_m> <cor.jpg> <normal.jpg> <rough.jpg>
import { Document, NodeIO } from "@gltf-transform/core";
import fs from "fs";
const [obj, saida, alt, cor, nor, rou] = process.argv.slice(2);
const V = [], T = [], N = [], idx = [], mapa = new Map(), P = [], UV = [], NN = [];
for (const l of fs.readFileSync(obj, "utf8").split("\n")) {
  const a = l.trim().split(/\s+/);
  if (a[0] === "v") V.push([+a[1], +a[3], -a[2]]);
  else if (a[0] === "vt") T.push([+a[1], 1 - a[2]]);
  else if (a[0] === "vn") N.push([+a[1], +a[3], -a[2]]);
  else if (a[0] === "f") {
    const k = a.slice(1).map((s) => { if (!mapa.has(s)) { const [v, t, n] = s.split("/").map((x) => +x - 1); mapa.set(s, P.length / 3); P.push(...V[v]); UV.push(...(T[t] ?? [0, 0])); NN.push(...(N[n] ?? [0, 1, 0])); } return mapa.get(s); });
    for (let i = 1; i + 1 < k.length; i++) idx.push(k[0], k[i], k[i + 1]);
  }
}
const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], P[i + k]); mx[k] = Math.max(mx[k], P[i + k]); }
const s = +alt / (mx[1] - mn[1]), cx = (mn[0] + mx[0]) / 2, cz = (mn[2] + mx[2]) / 2;
for (let i = 0; i < P.length; i += 3) { P[i] = (P[i] - cx) * s; P[i + 1] = (P[i + 1] - mn[1]) * s; P[i + 2] = (P[i + 2] - cz) * s; }
const doc = new Document(); const buf = doc.createBuffer();
const tex = (f) => doc.createTexture().setImage(fs.readFileSync(f)).setMimeType("image/jpeg");
const mat = doc.createMaterial("marmore_apolo").setBaseColorTexture(tex(cor)).setNormalTexture(tex(nor)).setMetallicRoughnessTexture(tex(rou)).setMetallicFactor(0).setRoughnessFactor(1);
const prim = doc.createPrimitive().setMaterial(mat)
  .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(P)).setBuffer(buf))
  .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(new Float32Array(NN)).setBuffer(buf))
  .setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(new Float32Array(UV)).setBuffer(buf))
  .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint32Array(idx)).setBuffer(buf));
const no = doc.createNode("escultura").setMesh(doc.createMesh("escultura").addPrimitive(prim));
doc.createScene().addChild(no);
await new NodeIO().write(saida, doc);
console.log("vertices", P.length / 3, "triangulos", idx.length / 3, "largura", ((mx[0] - mn[0]) * s).toFixed(2), "prof", ((mx[2] - mn[2]) * s).toFixed(2));
