// PEIXES de Direito Constitucional: tira de cada modelo do usuário a malha leve, a foto e a ANIMAÇÃO (uma foto em que cada linha é um quadro e cada coluna um vértice).
//   node scripts/peixes.mjs koi.glb koi 60 9999 ; node scripts/peixes.mjs carpa.glb carpa 40 1400     (arquivo, nome, quadros, triângulos)
// Sai em public/galerias/salas/civica/peixes: NOME.glb (1 m de comprimento, cabeça em +x, costas em +y) e NOME-nado.png (desvio de cada vértice, ±0,25 m).
import { readFileSync, writeFileSync, mkdirSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptSimplifier } from "three/examples/jsm/libs/meshopt_simplifier.module.js";
globalThis.self = globalThis;
const [, , arq, nome, Q, TRI] = process.argv, quadros = +Q, D = "public/galerias/salas/civica/peixes/", R = 0.25; mkdirSync(D, { recursive: true });
const b = readFileSync(arq), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n);
const foto = j.images[j.textures[j.materials[0].pbrMetallicRoughness.baseColorTexture.index].source], bv = j.bufferViews[foto.bufferView]; writeFileSync(D + "foto.tmp", bin.subarray(bv.byteOffset ?? 0, (bv.byteOffset ?? 0) + bv.byteLength));
delete j.images; delete j.textures; delete j.samplers; j.materials = [{}]; // só a forma e o movimento
let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc((4 - (t.length % 4)) % 4, 32)]); const cab = Buffer.alloc(20); cab.writeUInt32LE(0x46546c67, 0); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + t.length + bin.length, 8); cab.writeUInt32LE(t.length, 12); cab.writeUInt32LE(0x4e4f534a, 16);
const c2 = Buffer.alloc(8); c2.writeUInt32LE(bin.length, 0); c2.writeUInt32LE(0x4e4942, 4); const limpo = Buffer.concat([cab, t, c2, bin]);
const gl = await new GLTFLoader().parseAsync(limpo.buffer.slice(limpo.byteOffset, limpo.byteOffset + limpo.length), "");
let m; gl.scene.traverse((o) => { if (o.isMesh) m = o; }); const geo = m.geometry, V = geo.attributes.position.count, clip = gl.animations[0], mix = new THREE.AnimationMixer(gl.scene); mix.clipAction(clip).play();
const F = [], v = new THREE.Vector3(); for (let f = 0; f < quadros; f++) { mix.setTime((clip.duration * f) / quadros); gl.scene.updateMatrixWorld(true); m.skeleton?.update(); const p = new Float32Array(V * 3); for (let k = 0; k < V; k++) { m.getVertexPosition(k, v); v.applyMatrix4(m.matrixWorld); v.toArray(p, k * 3); } F.push(p); }
// põe de pé: comprimento em x, costas em y. O lado da cabeça é o mais pesado (mais vértices longe da cauda, que balança mais)
const media = new Float32Array(V * 3); for (const p of F) for (let k = 0; k < p.length; k++) media[k] += p[k] / quadros;
const cx = new THREE.Box3().setFromArray(media), tam = cx.getSize(new THREE.Vector3()), meio = cx.getCenter(new THREE.Vector3()); console.log(nome, "tamanho", tam.toArray().map((x) => +x.toFixed(3)), "duração", clip.duration);
const noZ = tam.z > tam.x, comp = Math.max(tam.x, tam.z), gira = (p) => { for (let k = 0; k < V; k++) { const x = (p[k * 3] - meio.x) / comp, y = (p[k * 3 + 1] - meio.y) / comp, z = (p[k * 3 + 2] - meio.z) / comp; p.set(noZ ? [z, y, -x] : [x, y, z], k * 3); } }; gira(media); F.forEach(gira);
const balanco = (s) => { let a = 0, q = 0; for (let k = 0; k < V; k++) if (media[k * 3] * s > 0.3) for (const p of F) { a += Math.abs(p[k * 3 + 2] - media[k * 3 + 2]); q++; } return a / q; }; const vira = balanco(1) > balanco(-1); console.log("balanço", balanco(1), balanco(-1), vira ? "vira" : ""); // a ponta que balança mais é a cauda: vai para -x
if (vira) for (const p of [media, ...F]) for (let k = 0; k < V; k++) { p[k * 3] *= -1; p[k * 3 + 2] *= -1; }
let ix = Uint32Array.from(geo.index.array); const uv = geo.attributes.uv; if (ix.length / 3 > +TRI) { await MeshoptSimplifier.ready; [ix] = MeshoptSimplifier.simplifyWithAttributes(ix, media, 3, Float32Array.from(uv.array), 2, [0.6, 0.6], null, +TRI * 3, 0.2, []); }
const novo = new Map(); for (const i of ix) if (!novo.has(i)) novo.set(i, novo.size); const N = novo.size, pos = new Float32Array(N * 3), u = new Float32Array(N * 2), px = Buffer.alloc(N * quadros * 3); let maior = 0;
for (const [a, k] of novo) { for (let e = 0; e < 3; e++) { pos[k * 3 + e] = media[a * 3 + e]; F.forEach((p, f) => { const d = p[a * 3 + e] - media[a * 3 + e]; maior = Math.max(maior, Math.abs(d)); px[(f * N + k) * 3 + e] = Math.round(Math.min(1, Math.max(0, d / R / 2 + 0.5)) * 255); }); } u[k * 2] = uv.getX(a); u[k * 2 + 1] = uv.getY(a); }
const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex([...ix].map((i) => novo.get(i))); g.computeVertexNormals();
// glTF mínimo, com a foto dentro
writeFileSync(D + "nado.tmp", px); execFileSync("python3", ["-c", `
from PIL import Image
D='${D}'; Image.frombytes('RGB',(${N},${quadros}),open(D+'nado.tmp','rb').read()).save(D+'${nome}-nado.png',optimize=True); Image.open(D+'foto.tmp').convert('RGB').resize((512,512),Image.LANCZOS).save(D+'foto.jpg',quality=88)`]);
const jpg = readFileSync(D + "foto.jpg"), I = Uint16Array.from(g.index.array), partes = [pos, g.attributes.normal.array, u, I, jpg].map((a) => { const q = Buffer.from(a.buffer, a.byteOffset, a.byteLength); return Buffer.concat([q, Buffer.alloc((4 - (q.length % 4)) % 4)]); }); let o = 0; const bvs = partes.map((p) => { const r = { buffer: 0, byteOffset: o, byteLength: p.length }; o += p.length; return r; }); g.computeBoundingBox();
const s = { asset: { version: "2.0", extras: gl.asset?.extras }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name: nome }], meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, TEXCOORD_0: 2 }, indices: 3, material: 0 }] }], materials: [{ pbrMetallicRoughness: { baseColorTexture: { index: 0 } } }], textures: [{ source: 0 }], images: [{ bufferView: 4, mimeType: "image/jpeg" }], buffers: [{ byteLength: o }], bufferViews: bvs,
  accessors: [{ bufferView: 0, componentType: 5126, count: N, type: "VEC3", min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray() }, { bufferView: 1, componentType: 5126, count: N, type: "VEC3" }, { bufferView: 2, componentType: 5126, count: N, type: "VEC2" }, { bufferView: 3, componentType: 5123, count: I.length, type: "SCALAR" }] };
let js = Buffer.from(JSON.stringify(s)); js = Buffer.concat([js, Buffer.alloc((4 - (js.length % 4)) % 4, 32)]); const h = Buffer.alloc(20), h2 = Buffer.alloc(8); h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + js.length + o, 8); h.writeUInt32LE(js.length, 12); h.writeUInt32LE(0x4e4f534a, 16); h2.writeUInt32LE(o, 0); h2.writeUInt32LE(0x4e4942, 4);
writeFileSync(D + nome + ".glb", Buffer.concat([h, js, h2, ...partes])); for (const x of ["foto.tmp", "foto.jpg", "nado.tmp"]) unlinkSync(D + x); console.log("vértices", N, "triângulos", I.length / 3, "maior desvio", maior.toFixed(3), "caixa", g.boundingBox.min.toArray().map((x) => x.toFixed(2)), g.boundingBox.max.toArray().map((x) => x.toFixed(2)));
