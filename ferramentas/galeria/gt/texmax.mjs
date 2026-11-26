import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import sharp from "sharp";
await MeshoptDecoder.ready; await MeshoptEncoder.ready;
const f = process.argv[2];
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(f); let antes = 0, depois = 0;
for (const t of doc.getRoot().listTextures()) {
  const img = t.getImage(); antes += img.byteLength;
  const usos = t.listParents().map((p) => p.getName?.() || "").join(" ");
  const tela = /liberdade|arco|arch|marbury|magna|pergaminho|selo|portal|placa|showcase|vitrine|cavalete|mastro|chinard|nicho|romano|sculpture.500|cesar|guernica|sculpture.8|apollon/i.test(usos + " " + t.getName()), [w] = t.getSize() || [0];
  const max = tela ? 8192 : 2048;
  // normal/rugosidade: 2048 basta; cor: até 2048 (a Liberdade fica em 8192)
  let s = sharp(Buffer.from(img), { limitInputPixels: false }); if (w > max) s = s.resize(max, max, { fit: "inside" });
  const out = t.getMimeType() === "image/png" && !/normal|rough|nor|metal/i.test(t.getName()) ? await s.png().toBuffer() : await s.jpeg({ quality: tela ? 92 : 86 }).toBuffer();
  if (out.byteLength < img.byteLength) { t.setImage(new Uint8Array(out)).setMimeType(t.getMimeType() === "image/png" && out[0] === 0x89 ? "image/png" : "image/jpeg"); }
  depois += t.getImage().byteLength;
}
await io.write(f, doc); console.log("texturas MB", (antes / 1e6).toFixed(1), "->", (depois / 1e6).toFixed(1));
