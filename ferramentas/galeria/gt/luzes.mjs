// as luzes exportadas do Blender vêm em candela "físicas" (milhares); o visor usa a escala do Moisés (~40)
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const [,, f, k] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(f);
// Tiranicidas (spot_obra_1): metade da intensidade, estourava
for (const n of doc.getRoot().listNodes()) { const l = n.getExtension("KHR_lights_punctual"); if (l) { const aj = { spot_obra_1: 0.5 }[n.getName()] || 1; l.setIntensity(l.getIntensity() * +k * aj); l.setRange(12); } }
await io.write(f, doc); console.log("ok");
