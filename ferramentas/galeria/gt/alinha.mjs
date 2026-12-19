// Projeta o UV do mármore das paredes pela posição no mundo: juntas contínuas e placas do mesmo tamanho.
import { NodeIO } from "@gltf-transform/core"; import { ALL_EXTENSIONS } from "@gltf-transform/extensions"; import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const [ent, sai] = process.argv.slice(2); const doc = await io.read(ent);
const KU = 0.372, KV = 0.352, visto = new Set(); let n = 0;
const ehMar = (p) => /marbury_rev/.test(p.getMaterial()?.getName() ?? "");
for (const no of doc.getRoot().listNodes()) { let m = no.getMesh(); if (!m || !m.listPrimitives().some(ehMar)) continue;
  if (visto.has(m)) { m = m.clone(); no.setMesh(m); } visto.add(m);
  const W = no.getWorldMatrix();
  for (const p of m.listPrimitives()) { if (!ehMar(p)) continue;
    const P = p.getAttribute("POSITION"), N = p.getAttribute("NORMAL"), I = p.getIndices();
    const cnt = P.getCount(), uv = new Float32Array(cnt * 2), v = [], acc = new Float32Array(cnt * 3);
    if (!N) { const L = I ? I.getCount() : cnt, ix = (k) => I ? I.getScalar(k) : k, a = [], b = [], c = [];
      for (let k = 0; k < L; k += 3) { const [i0,i1,i2] = [ix(k),ix(k+1),ix(k+2)]; P.getElement(i0,a); P.getElement(i1,b); P.getElement(i2,c);
        const e1=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], e2=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];
        const f=[e1[1]*e2[2]-e1[2]*e2[1], e1[2]*e2[0]-e1[0]*e2[2], e1[0]*e2[1]-e1[1]*e2[0]];
        for (const i of [i0,i1,i2]) for (let j=0;j<3;j++) acc[i*3+j]+=f[j]; } }
    const q = [];
    for (let i = 0; i < cnt; i++) { P.getElement(i, v); if (N) N.getElement(i, q); else { q[0]=acc[i*3]; q[1]=acc[i*3+1]; q[2]=acc[i*3+2]; }
      const V = [0,1,2].map(r => W[r]*v[0]+W[4+r]*v[1]+W[8+r]*v[2]+W[12+r]);
      const [nx, ny, nz] = [0,1,2].map(r => Math.abs(W[r]*q[0]+W[4+r]*q[1]+W[8+r]*q[2]));
      if (ny >= nx && ny >= nz) { uv[i*2] = V[0]*KU; uv[i*2+1] = V[2]*KV; }
      else if (nx >= nz) { uv[i*2] = V[2]*KU; uv[i*2+1] = -V[1]*KV; }
      else { uv[i*2] = V[0]*KU; uv[i*2+1] = -V[1]*KV; } }
    p.setAttribute("TEXCOORD_0", doc.createAccessor().setType("VEC2").setArray(uv).setBuffer(P.getBuffer())); n += cnt; } }
console.log("vértices reprojetados:", n); await io.write(sai, doc);
