// reduz as malhas mais pesadas para a página abrir no navegador
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { weld, simplifyPrimitive, compactPrimitive, prune } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
await MeshoptDecoder.ready; await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
const f = process.argv[2];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(f);
const alvo = { "sculpture.820": 400000, "sculpture.810": 600000, "sculpture.800.tela": 300000, "sculpture.300": 300000, "portal_bandeira_eua": 120000 };
for (const n of doc.getRoot().listNodes()) {
  const t = alvo[n.getName()]; if (!t || !n.getMesh()) continue;
  for (const p of n.getMesh().listPrimitives()) {
    const ix = p.getIndices(); const tri = ix.getCount() / 3; if (tri <= t) continue;
    simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: t / tri, error: n.getName() === "sculpture.820" ? 0.02 : 0.004 }); compactPrimitive(p);
    console.log(n.getName(), tri, "->", p.getIndices().getCount() / 3);
  }
}
await doc.transform(prune()); await io.write(f, doc);
