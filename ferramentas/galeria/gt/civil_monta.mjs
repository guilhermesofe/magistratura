// Galeria Civil (andar 1): sala vr_gallery_1 + Apolo e Dafne logo na entrada, com placa e spot.
// uso: node civil_monta.mjs ../civil/vr_gallery_1.glb ../civil/apolo-e-dafne.glb ../civil/apolo-placa.jpg ../../../public/galerias/civil-1.glb
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, KHRLightsPunctual } from "@gltf-transform/extensions";
import { mergeDocuments, unpartition } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import fs from "fs";
import { pedestal, placa } from "./museu.mjs";
const [sala, obra, placaImg, saida] = process.argv.slice(2);
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(sala), root = doc.getRoot(), cena = root.listScenes()[0], buf = root.listBuffers()[0];

// Obra 100 (sculpture.100): Apolo e Dafne, de frente para quem entra pela porta (lado +x)
export const OBRA = { x: 1.5, z: -3.4, rot: -150 };
const map = mergeDocuments(doc, await io.read(obra));
// mármore da obra em tom quente, levemente amarelado (pedido do usuário)
for (const m of root.listMaterials()) if (m.getName() === "marmore_apolo") m.setBaseColorFactor([0.92, 0.78, 0.56, 1]);
const sub = map.get([...map.keys()].find((k) => k.propertyType === "Scene"));
const pai = doc.createNode("sculpture.100");
for (const c of sub.listChildren()) { c.setName("sculpture.100.marmore"); pai.addChild(c); }
sub.dispose();
const a = (OBRA.rot * Math.PI) / 180;
pai.setRotation([0, Math.sin(a / 2), 0, Math.cos(a / 2)]).setTranslation([OBRA.x, 0, OBRA.z]);
cena.addChild(pai);

// pedestal e placa: peças padrão do museu (museu.mjs), iguais para todas as esculturas
pedestal(doc, cena, buf, { pai, x: OBRA.x, z: OBRA.z, rotGraus: OBRA.rot, num: 100, altura: 0.4 });
await placa(doc, cena, buf, { imagem: placaImg, x: OBRA.x + 0.75, z: OBRA.z + 1.25, rumoGraus: 0, num: 100 });

// spot quente no teto, à frente da obra, apontado para ela
const ext = doc.createExtension(KHRLightsPunctual);
const luz = ext.createLight("spot_obra_100").setType("spot").setColor([1, 0.84, 0.64]).setIntensity(25).setRange(12).setInnerConeAngle(0.25).setOuterConeAngle(0.45);
const de = [OBRA.x + 2.0, 3.3, OBRA.z], para = [OBRA.x, 1.7, OBRA.z];
const d = de.map((v, i) => para[i] - v), L = Math.hypot(...d), u = d.map((v) => v / L);
// a luz aponta para -Z local: gira -Z até u
const ax = [u[1], -u[0], 0]; // (-Z) x u
const c = -u[2], sn = Math.hypot(...ax), ang = Math.atan2(sn, c), k = ax.map((v) => v / (sn || 1));
cena.addChild(doc.createNode("spot_obra_100").setTranslation(de).setRotation([k[0] * Math.sin(ang / 2), k[1] * Math.sin(ang / 2), k[2] * Math.sin(ang / 2), Math.cos(ang / 2)]).setExtension("KHR_lights_punctual", luz));

await doc.transform(unpartition());
await io.write(saida, doc);
console.log("ok", fs.statSync(saida).size);
