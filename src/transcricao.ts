// Transcrição da resposta oral dentro do VerLex, sem enviar o áudio para fora:
// Whisper (modelo "small", multilíngue) rodando no próprio computador, pela placa de vídeo
// quando disponível (WebGPU) ou pelo processador. O modelo é baixado uma vez e fica guardado.
import type { AutomaticSpeechRecognitionPipeline } from "@huggingface/transformers";

let modelo: Promise<AutomaticSpeechRecognitionPipeline> | null = null;

export type Progresso = (msg: string) => void;

async function carregar(progresso: Progresso) {
  const { pipeline, env } = await import("@huggingface/transformers");
  env.allowLocalModels = false;
  env.useBrowserCache = true;
  // Motor local (copiado para public/ort): funciona sem internet depois do primeiro download do modelo
  if (env.backends.onnx.wasm) env.backends.onnx.wasm.wasmPaths = "/ort/";
  const temGpu = "gpu" in navigator && !!(await (navigator as unknown as { gpu: { requestAdapter: () => Promise<unknown> } }).gpu.requestAdapter().catch(() => null));
  const arquivos: Record<string, number> = {};
  const opcoes = {
    progress_callback: (p: { status: string; file?: string; progress?: number }) => {
      if (p.status === "progress" && p.file) {
        arquivos[p.file] = p.progress ?? 0;
        const media = Object.values(arquivos).reduce((a, b) => a + b, 0) / Object.keys(arquivos).length;
        progresso(`Baixando o modelo de transcrição (só na primeira vez): ${Math.round(media)}%`);
      }
    },
  };
  progresso("Preparando a transcrição…");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const criar = pipeline as unknown as (tarefa: string, modelo: string, op: Record<string, unknown>) => Promise<AutomaticSpeechRecognitionPipeline>;
  return temGpu
    ? criar("automatic-speech-recognition", "Xenova/whisper-small", { ...opcoes, device: "webgpu", dtype: { encoder_model: "fp32", decoder_model_merged: "q4" } })
    : criar("automatic-speech-recognition", "Xenova/whisper-small", { ...opcoes, dtype: "q8" });
}

/** Converte o áudio gravado (webm) em amostras de 16 kHz, mono, como o Whisper espera. */
async function paraAmostras(audio: Blob): Promise<Float32Array> {
  const ctx = new AudioContext();
  const buf = await ctx.decodeAudioData(await audio.arrayBuffer());
  await ctx.close();
  const off = new OfflineAudioContext(1, Math.ceil(buf.duration * 16000), 16000);
  const src = off.createBufferSource();
  src.buffer = buf;
  src.connect(off.destination);
  src.start();
  return (await off.startRendering()).getChannelData(0);
}

export async function transcrever(audio: Blob, progresso: Progresso): Promise<string> {
  modelo ??= carregar(progresso);
  let asr: AutomaticSpeechRecognitionPipeline;
  try { asr = await modelo; } catch (e) { modelo = null; throw e; }
  progresso("Transcrevendo sua resposta…");
  const amostras = await paraAmostras(audio);
  const r = await asr(amostras, { language: "portuguese", task: "transcribe", chunk_length_s: 30, stride_length_s: 5 });
  return (Array.isArray(r) ? r.map((x) => x.text).join(" ") : r.text).trim();
}
