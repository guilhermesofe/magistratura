// Galeria no celular: o PC fotografa a sala em 360° (6 lados de um cubo) da entrada e da frente de cada obra e guarda no Drive.
// É automático: a sala mudou (obra, título, mapa, adesivo ou número), o PC fotografa por trás, com você parado, e manda.
// O celular só mostra as fotos (não monta nada em 3D). Números e saltos vão como DIREÇÕES a partir do ponto da foto.
import * as THREE from "three";

export type Dir = [number, number, number];
export interface NumeroDaFoto { n: number; cor: string; texto: string; d: Dir[]; contornos?: Dir[][] }
export interface PontoDaSala { nome: string; /** de que tipo é o ponto: o celular agrupa a escolha por aqui */ tipo?: "entrada" | "obra" | "mapa" | "livre"; foto: string; yaw: number; pitch: number; /** largura da obra vista dali (radianos): o celular abre com ela inteira na tela */ larg?: number; saltos: { i: number; d: Dir }[]; nums: NumeroDaFoto[] }
export interface SalaNoCelular { id: string; titulo: string; materia: string; em: string; /** como estava a sala nas fotos e nos números: diferente do PC = manda de novo */ marca?: string; marcaNums?: string; pontos: PontoDaSala[] }
export interface SalaFotografada { sala: SalaNoCelular; /** nome → os 6 lados, em JSON */ fotos: { nome: string; dados: string }[] }

/** Mudou o visual de alguma sala (luz, piso, forma) ou o modelo de uma obra? Suba este número: as salas são fotografadas de novo ao serem visitadas. */
export const VERSAO_DAS_FOTOS = 7;
/** Resumo curto de um conteúdo, para saber se mudou. */
export const marcaDe = (x: unknown) => { let a = 5381, b = 52711; for (const c of JSON.stringify(x) ?? "") { const k = c.charCodeAt(0); a = (a * 33) ^ k; b = (b * 31 + k) | 0; } return `${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`; };
/** O que mandar: tudo, só os números (as fotos continuam valendo) ou nada. */
export const oQueMandar = (agora: { marca: string; marcaNums: string }, la: { marca?: string; marcaNums?: string } | undefined) => (la?.marca !== agora.marca ? "tudo" : la.marcaNums !== agora.marcaNums ? "numeros" : null);

/** Para onde a câmera olha em cada lado do cubo: frente, esquerda, trás, direita, cima, baixo (yaw, pitch). O celular usa a MESMA ordem. */
export const LADOS: [number, number][] = [[0, 0], [Math.PI / 2, 0], [Math.PI, 0], [-Math.PI / 2, 0], [0, Math.PI / 2], [0, -Math.PI / 2]];
const LADO_PX = 2048, TETO_PX = 1024; // teto e chão se olham pouco: metade do tamanho

/** Nome de arquivo simples (a ponte do Drive só aceita letras, números, - e _). */
export const nomeDaSala = (chave: string) => chave.normalize("NFD").replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "sala";

/** Direção (unitária, 4 casas) do olho até um ponto do mundo. */
export const direcao = (olho: THREE.Vector3, p: THREE.Vector3): Dir => p.clone().sub(olho).normalize().toArray().map((v) => +v.toFixed(4)) as Dir;
/** Para onde virar a cabeça para olhar uma direção. */
export const olharPara = (d: Dir) => ({ yaw: +Math.atan2(-d[0], -d[2]).toFixed(4), pitch: +Math.asin(Math.max(-1, Math.min(1, d[1]))).toFixed(4) });
/** Distâncias a tentar, da melhor (a obra inteira na vista) para as vizinhas. */
export const distancias = (tamanho: number) => { const ideal = Math.max(1.6, Math.min(4.5, tamanho / 2 / Math.tan(0.55) + 0.4)); return Array.from({ length: 26 }, (_, i) => 1 + i * 0.2).sort((a, b) => Math.abs(a - ideal) - Math.abs(b - ideal)); };

/** Câmera fotográfica da galeria: desenha num quadro à parte, com a mesma luz e cor da tela, sem mexer no que se vê. */
export function maquina(r: THREE.WebGLRenderer, cena: THREE.Scene) {
  const alvos = new Map<number, THREE.WebGLRenderTarget>(), cam = new THREE.PerspectiveCamera(90, 1, 0.05, 200);
  const alvo = (px: number) => { let a = alvos.get(px); if (!a) { alvos.set(px, (a = new THREE.WebGLRenderTarget(px, px, { samples: 4, colorSpace: THREE.SRGBColorSpace })));
    a.texture.internalFormat = "RGBA8"; Object.assign(a, { isXRRenderTarget: true }); /* assim o three usa os mesmos materiais e tons da tela */ } return a; };
  return {
    /** Os 6 lados vistos de um ponto. vez: espera a hora boa; desenhar: arruma a cena, chama a foto e devolve tudo como estava. */
    async cubo(olho: THREE.Vector3, vez: () => Promise<void>, desenhar: (foto: () => void) => void): Promise<string> {
      const lados: string[] = [];
      for (const [yaw, pitch] of LADOS) { await vez();
        const px = pitch ? TETO_PX : LADO_PX, rt = alvo(px), antes = r.getRenderTarget();
        desenhar(() => { cam.position.copy(olho); cam.rotation.set(pitch, yaw, 0, "YXZ"); cam.updateMatrixWorld(); r.setRenderTarget(rt); r.render(cena, cam); r.setRenderTarget(antes); });
        const dados = new Uint8Array(px * px * 4); await r.readRenderTargetPixelsAsync(rt, 0, 0, px, px, dados);
        const img = new ImageData(px, px); for (let y = 0; y < px; y++) img.data.set(dados.subarray(y * px * 4, (y + 1) * px * 4), (px - 1 - y) * px * 4); // a placa de vídeo entrega de cabeça para baixo
        const cv = new OffscreenCanvas(px, px); cv.getContext("2d")!.putImageData(img, 0, 0); const b = await cv.convertToBlob({ type: "image/webp", quality: 0.8 });
        lados.push(await new Promise<string>((ok, no) => { const l = new FileReader(); l.onload = () => ok(l.result as string); l.onerror = () => no(l.error); l.readAsDataURL(b); }));
      }
      return JSON.stringify(lados);
    },
    guardar: () => { alvos.forEach((a) => a.dispose()); alvos.clear(); },
  };
}
