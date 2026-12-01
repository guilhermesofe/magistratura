// Mede o dourado da textura do teto escaneado (portal_teto_apollon): mediana dos pixels "ouro" (matiz 30–50°, saturação > 0,35).
// node ouro_do_teto.mjs modelo.glb
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import sharp from "sharp";
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });
const doc = await io.read(process.argv[2]);
const m = doc.getRoot().listMaterials().find((x) => /teto_apollon|apollon/i.test(x.getName()) && x.getBaseColorTexture());
const t = m.getBaseColorTexture();
const { data, info } = await sharp(Buffer.from(t.getImage())).resize(1024).raw().toBuffer({ resolveWithObject: true });
const ouro = [];
for (let i = 0; i < data.length; i += info.channels) {
  const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  if (mx < 0.35 || (mx - mn) / mx < 0.35) continue;
  let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h *= 60; if (h < 0) h += 360;
  if (h >= 30 && h <= 50) ouro.push([r, g, b]);
}
const med = (k, q = 0.5) => ouro.map((p) => p[k]).sort((a, b) => a - b)[Math.floor(ouro.length * q)];
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
for (const [nome, q] of [["ouro claro (realce)", 0.75], ["ouro médio", 0.5], ["ouro escuro (sombra)", 0.25]]) {
  const s = [0, 1, 2].map((k) => med(k, q));
  console.log(nome, "sRGB", s.map((v) => Math.round(v * 255)).join(","), "| linear (Blender/glTF)", s.map((v) => lin(v).toFixed(3)).join(", "));
}
console.log("material", m.getName(), "pixels ouro", ouro.length);
