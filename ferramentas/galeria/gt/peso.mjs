import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]); const r = doc.getRoot();
let img = 0, geo = 0; const top = [];
for (const t of r.listTextures()) { const b = t.getImage().byteLength; img += b; const s = t.getSize(); top.push([b, s && s.join("x"), t.listParents().map(p=>p.getName?.()).filter(Boolean)[0]]); }
for (const a of r.listAccessors()) geo += a.getArray().byteLength;
top.sort((a, b) => b[0] - a[0]);
console.log("texturas MB", (img / 1e6).toFixed(1), "geometria MB", (geo / 1e6).toFixed(1));
console.log(top.slice(0, 8).map(x => (x[0]/1e6).toFixed(2) + "MB " + x[1] + " " + x[2]).join("\n"));
