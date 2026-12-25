// Galeria no celular: o PC fotografa a sala em 360° (6 lados de um cubo) da entrada e da frente de cada obra e guarda no Drive.
// O celular só mostra as fotos (não monta nada em 3D). Números e saltos vão como DIREÇÕES a partir do ponto da foto.
import * as THREE from "three";

export type Dir = [number, number, number];
export interface NumeroDaFoto { n: number; cor: string; texto: string; d: Dir[]; contornos?: Dir[][] }
export interface PontoDaSala { nome: string; foto: string; yaw: number; pitch: number; /** largura da obra vista dali (radianos): o celular abre com ela inteira na tela */ larg?: number; saltos: { i: number; d: Dir }[]; nums: NumeroDaFoto[] }
export interface SalaNoCelular { id: string; titulo: string; materia: string; em: string; pontos: PontoDaSala[] }
export interface SalaFotografada { sala: SalaNoCelular; /** nome → os 6 lados, em JSON */ fotos: { nome: string; dados: string }[] }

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

/** Fotografa os 6 lados com o próprio desenho da galeria (mesma luz e cor da tela). Um lado por quadro, para não travar. */
export async function fotografarCubo(r: THREE.WebGLRenderer, cena: THREE.Scene, olho: THREE.Vector3, quadro: () => Promise<void>): Promise<string> {
  const cam = new THREE.PerspectiveCamera(90, 1, 0.05, 200), cv = document.createElement("canvas"), cx = cv.getContext("2d")!, lados: string[] = [];
  cam.position.copy(olho);
  for (const [yaw, pitch] of LADOS) {
    const px = pitch ? TETO_PX : LADO_PX;
    r.setPixelRatio(1); r.setSize(px, px, false);
    cam.rotation.set(pitch, yaw, 0, "YXZ"); cam.updateMatrixWorld(); r.render(cena, cam);
    cv.width = cv.height = px; cx.drawImage(r.domElement, 0, 0); // copia já: o desenho some depois do quadro
    lados.push(cv.toDataURL("image/webp", 0.8));
    await quadro();
  }
  return JSON.stringify(lados);
}
