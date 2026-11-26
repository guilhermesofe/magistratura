// Copia o motor de IA (onnxruntime) para public/ort, para a transcrição funcionar sem internet.
import { cpSync, mkdirSync, readdirSync } from "node:fs";
const origem = "node_modules/onnxruntime-web/dist";
mkdirSync("public/ort", { recursive: true });
for (const f of readdirSync(origem)) if (f.startsWith("ort-wasm-simd-threaded")) cpSync(`${origem}/${f}`, `public/ort/${f}`);
