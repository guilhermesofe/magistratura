/** A VIRADA PELAS PATAS (usuário, 28/12): quem conduz a virada são as patas. A pata no chão fica plantada no lugar enquanto o corpo gira em cima dela;
 *  no ar, ela dá o passinho para o lado e pisa adiantada (o "crossover step"). Tudo em comprimentos do corpo, no sistema do bicho (x: frente, z: lado). */
export type Pisada = { /** centro da sola agora (x, z), pelo modelo */ x: number; z: number; /** meio do apoio: onde a sola fica, em média, com a pata no chão */ meio: number; chao: boolean };
const MAX = 0.15;
export class Passadas {
  /** quanto cada pata sai do lugar que o modelo daria (frente E, frente D, trás E, trás D) */ x = [0, 0, 0, 0]; z = [0, 0, 0, 0]; private ancora: ([number, number] | null)[] = [null, null, null, null]; private forca = 0;
  /** corpo: onde está e para onde olha; giro: rad/s; ritmo: voltas das patas por segundo; apoio: parte da volta com a pata no chão; leva: quanto do passo do modelo vira caminho (0 parado, 1 andando) */
  anda(dt: number, corpo: { x: number; z: number; rumo: number; tam: number }, patas: Pisada[], giro: number, ritmo: number, apoio: number, leva: number, vale: boolean) {
    const c = Math.cos(corpo.rumo), s = Math.sin(corpo.rumo), alvo = vale && Math.abs(giro) > 0.12 ? 1 : 0; this.forca += Math.max(-dt * 4, Math.min(dt * 6, alvo - this.forca)); if (this.forca <= 0) { this.x.fill(0); this.z.fill(0); this.ancora.fill(null); return this; }
    const t = Math.max(-0.5, Math.min(0.5, (giro * apoio) / Math.max(0.6, ritmo) / 2)), ct = Math.cos(t), st = Math.sin(t);
    patas.forEach((p, k) => { let a = this.ancora[k], x = this.x[k], z = this.z[k];
      if (p.chao) { if (!a) a = this.ancora[k] = [corpo.x + corpo.tam * (c * (p.x + x) + s * (p.z + z)), corpo.z + corpo.tam * (-s * (p.x + x) + c * (p.z + z))]; const X = (a[0] - corpo.x) / corpo.tam, Z = (a[1] - corpo.z) / corpo.tam; x = c * X - s * Z - p.x; z = s * X + c * Z - p.z; const m = Math.hypot(x, z); if (m > MAX) { x *= MAX / m; z *= MAX / m; this.ancora[k] = null; } /* não alcança mais: escorrega um tico, como de verdade */ }
      else { this.ancora[k] = null; const px = p.x + (p.meio - p.x) * (1 - leva), q = Math.min(1, dt * 14); x += (ct * px + st * p.z - p.x - x) * q; z += (-st * px + ct * p.z - p.z - z) * q; }
      this.x[k] = x; this.z[k] = z; }); return this; }
  /** o que vai para o desenho */ get peso() { return this.forca * this.forca * (3 - 2 * this.forca); }
}
