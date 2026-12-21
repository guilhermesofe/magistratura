// Árvore do meio da sala (nuvem de pontos): reduz a ~ALVO pontos e comprime. Uso: node arvore.mjs <entrada> <saida>
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression } from "@gltf-transform/extensions";
import { dedup, prune, reorder, quantize } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const [entrada, saida] = process.argv.slice(2), ALVO = Number(process.env.ALVO ?? 800000);
const doc = await io.read(entrada);
const conta = () => { let t = 0; for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) t += (p.getIndices()?.getCount() ?? p.getAttribute("POSITION").getCount()) / 3; return t; };
console.log("antes", conta() * 3, "pontos", doc.getRoot().listMeshes()[0].listPrimitives()[0].listSemantics());
const total = conta() * 3;
// é uma NUVEM DE PONTOS (modo POINTS, cor por ponto): fica com ALVO pontos, sorteados por igual
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  const pos = p.getAttribute("POSITION"), cor = p.getAttribute("COLOR_0"), tot = pos.getCount();
  const passo = Math.max(1, total / ALVO), idx = [];
  for (let k = 0; k < tot; k += passo) idx.push(Math.floor(k));
  for (const a of [pos, cor].filter(Boolean)) {
    const tam = a.getElementSize(), src = a.getArray(), dst = new src.constructor(idx.length * tam);
    idx.forEach((k, j) => { for (let c = 0; c < tam; c++) dst[j * tam + c] = src[k * tam + c]; });
    a.setArray(dst);
  }
}
console.log("depois", conta() * 3, "pontos");
await doc.transform(dedup(), prune(), reorder({ encoder: MeshoptEncoder }), quantize());
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
await io.write(saida, doc); console.log("ok");
