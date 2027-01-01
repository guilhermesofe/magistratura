// DIREITO TRIBUTÁRIO: Sala 9 · A Fenda da Incidência (docs/imagens-tributario/sala-9.jpg): a lei em cima, o fato embaixo; onde se encontram, passa a luz.
// Um bloco de concreto desce do teto sobre um bloco de ardósia. Entre os dois sobra uma fenda, e o sol de um rasgo no travertino atravessa por ela.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Pedreiro, type V3 } from "./pedreiro";
import { chaoPlano, LUZ_COMUM, n3 as f, noVao, paredeDaEntrada, perto, SOMBRA_DE_CAIXA, teto, trecho, VAO, vaoDaPorta, type Expositor, type SalaNova } from "./salaModelo";

const X = 7.5, C = 25, TETO = 8.6, CEU = 9.5;
const BL = { m: 2.05, z: -11.3, y0: 1.5, y1: 2.24 }, FURO = 2.75; // os dois blocos: meia-largura, meio, topo da ardósia e pé do concreto; abertura do teto em volta
const FAIXAS = [-9.7, -16.4, -22.9], FW = 0.95, FS = 0.09; // ardósia em pé na parede de concreto
const PORTA = { z: -20.9, y: 0 };
/** A Estela de Hammurabi (modelo de pmanuelian, CC-BY-NC-SA 4.0): de pé no fundo, à direita, de frente para a sala. (x, z): onde o usuário marcou, no chão, na frente da parede esquerda, ao lado da primeira faixa preta, virada para o centro da sala. `luz`: altura do foco. */
/** O vaso que ficava ao lado da estela foi para a quina marcada pelo usuário (29/12): canto da parede esquerda com a da entrada. */
/** A estela é uma obra: o número (fio da apostila) se prende nela como no quadro. */
export const CHAVE_DA_ESTELA = "estela#hammurabi";
export const ESTELA = { x: -6.75, z: -7.2, alto: 2.25, w: 0.9, d: 1.1, luz: 7.6, base: 0.335 };
/** O afresco de Rafael (Justiniano entrega as Pandectas a Triboniano), pintado direto na parede da esquerda, onde o usuário marcou (31/12): ao lado da estela. z: meio; y0: pé; l x h: tamanho (m); luz: altura do foco. É obra: aceita número e abre em tela cheia. */
export const CHAVE_DO_AFRESCO = "afresco#justiniano";
export const AFRESCO = { z: -3.1, y0: 0.5, l: 2.56, h: 3.4, luz: 7.6 };
/** Reboco pintado: só 6 mm à frente do concreto (cobre os furos e as juntas), com a beirada irregular de massa. O grupo olha como o .glb da tela cheia (frente +z), para o número cair no mesmo lugar nos dois. */
function pintarAfresco(g: THREE.Object3D, mats: object) {
  const { z, y0, l, h } = AFRESCO, p = new Pedreiro(), borda: [number, number][] = [], torto = (k: number) => 0.006 * (1 + Math.sin(k * 0.31)) + 0.003 * (1 + Math.sin(k * 1.13 + 2)) + 0.003 * (((Math.sin(k * 12.9898) * 43758.5453) % 1 + 1) % 1) /* massa passada à mão: ondula de leve */; let k = 0;
  for (const [ax, ay, bx, by, dx, dy] of [[0, 0, l, 0, 0, 1], [l, 0, l, h, -1, 0], [l, h, 0, h, 0, -1], [0, h, 0, 0, 1, 0]]) { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.09); for (let i = 0; i < n; i++, k++) { const q = torto(k); borda.push([ax + ((bx - ax) * i) / n + dx * q, ay + ((by - ay) * i) / n + dy * q]); } } // só para dentro: a imagem não repete na beira
  const v = ([x, y]: [number, number]): V3 => [x - l / 2, y, 0], canto: V3 = [-l / 2, 0, 0];
  borda.forEach((a, i) => p.poly("afresco", [v([l / 2, h / 2]), v(a), v(borda[(i + 1) % borda.length])], [0, 0, 1], canto));
  const a = new THREE.Group(); a.name = "afresco"; a.position.set(-X + 0.006, y0, z); a.rotation.y = Math.PI / 2; p.montar(a, mats as Record<string, unknown>); g.add(a);
}
/** Os dois relevos de Neumagen, lado a lado na parede de travertino da direita, atrás do bloco de latão, entre a fenda e o fundo (usuário, 31/12, retângulo vermelho na foto; NÃO é a parede de concreto): o pagamento simboliza a obrigação principal; a escola, a acessória (art. 113 do CTN). São obras: aceitam número e abrem em tela cheia. dz: distância do meio do par (negativo = à esquerda de quem olha); larg x alt: tamanho na parede (m). */
export const RELEVOS = [
  { chave: "relevo#pagamento", obra: "pagamento", dz: -1.3, larg: 1.39 /* tamanho real (NM 739) */, alt: 0.62, escala: 0.727, titulo: "Obrigação principal - pagar dinheiro (tributo ou multa)" },
  { chave: "relevo#escola", obra: "escola", dz: 1.05, larg: 2.34, alt: 0.82, escala: 0.9 /* o .glb tem 2,6 m */, titulo: "Obrigação acessória - FAZER OU NÃO FAZER\nescriturar, declarar, tolerar fiscalização" },
] as const;
export const RELEVO = { x: X - 0.004, y: 2.25, z: -19.6, luz: 7.6 };
/** A volta do ciclo (usuário, 31/12: "uma setinha, meio que o ciclo voltando se descumprido... bem bonita"): um arco dourado que sai da acessória e desce na principal. Art. 113, § 3º: descumprida, a acessória vira principal quanto à multa. */
export function arcoDaVolta(): THREE.Mesh {
  const L = 1600, A = 520, c = document.createElement("canvas"); c.width = L; c.height = A; const x = c.getContext("2d")!;
  const ini: [number, number] = [L - 150, A - 30], fim: [number, number] = [150, A - 30], c1: [number, number] = [L - 250, -90], c2: [number, number] = [250, -90];
  const em = (t: number) => [0, 1].map((k) => (1 - t) ** 3 * ini[k] + 3 * (1 - t) ** 2 * t * c1[k] + 3 * (1 - t) * t * t * c2[k] + t ** 3 * fim[k]) as [number, number];
  const ouro_ = x.createLinearGradient(0, 0, L, A); [[0, "#b98a2c"], [0.3, "#ffe9a3"], [0.55, "#d6a63c"], [0.8, "#fff0b8"], [1, "#b98a2c"]].forEach(([p, cor]) => ouro_.addColorStop(p as number, cor as string));
  x.shadowColor = "rgba(30,18,4,0.65)"; x.shadowBlur = 14; x.shadowOffsetY = 7; x.fillStyle = ouro_;
  // a fita começa fina na acessória e engrossa até a ponta, na principal
  const lados: [number, number][][] = [[], []];
  for (let i = 0; i <= 90; i++) { const t = (i / 90) * 0.955, p = em(t), q = em(t + 0.004), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, g = 3 + 13 * t; lados[0].push([p[0] + nx * g, p[1] + ny * g]); lados[1].push([p[0] - nx * g, p[1] - ny * g]); }
  x.beginPath(); [...lados[0], ...lados[1].reverse()].forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill();
  const b0 = em(0.93), ponta = em(1), d = Math.hypot(ponta[0] - b0[0], ponta[1] - b0[1]), ux = (ponta[0] - b0[0]) / d, uy = (ponta[1] - b0[1]) / d;
  x.beginPath(); x.moveTo(ponta[0] + ux * 22, ponta[1] + uy * 22); x.lineTo(ponta[0] - ux * 62 - uy * 42, ponta[1] - uy * 62 + ux * 42); x.quadraticCurveTo(ponta[0] - ux * 34, ponta[1] - uy * 34, ponta[0] - ux * 62 + uy * 42, ponta[1] - uy * 62 - ux * 42); x.closePath(); x.fill();
  x.beginPath(); x.arc(ini[0], ini[1], 9, 0, 2 * Math.PI); x.fill();
  x.textAlign = "center"; x.fillStyle = "#ffedb5"; x.font = 'italic 600 104px "Newsreader Variable", Georgia, serif'; x.fillText("se descumprida", L / 2, 262);
  x.fillStyle = "#f3e7c8"; x.font = '500 52px "Newsreader Variable", Georgia, serif'; x.fillText("a multa vira obrigação principal · art. 113, § 3º", L / 2, 345);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, (2.9 * A) / L), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false })); m.name = "arco-da-volta"; m.position.set(RELEVO.x - 0.03, RELEVO.y + 0.42 + (2.9 * A) / L / 2, RELEVO.z - 0.125 /* do meio de um ao meio do outro */); m.rotation.y = -Math.PI / 2; /* a parede olha para -x */ return m;
}
/** A cor da luz geral no canto das obras (afresco, pôster e estela); os focos das obras não mudam (usuário, 31/12). Âmbar, escolhida por ele entre as opções; 1, 1, 1 = a luz de antes. */
export const LUZ_DO_ALTO = { value: new THREE.Vector3(1.6, 1.08, 0.36) };
/** O outro lado (a parede da direita, a do mapa): laranja, na mesma extensão do canto das obras (usuário, 31/12). */
export const LUZ_DA_DIREITA = { value: new THREE.Vector3(1.7, 0.62, 0.2) };
/** O pôster que o usuário pôs no retângulo vermelho (31/12: "coloca la"), preso nos quatro cantos por pedaços de silver tape (a banana do modelo não entra). É obra, como o afresco. */
export const CHAVE_DO_POSTER = "poster#extincao";
export const POSTER = { z: -5.62, y0: 1.28, l: 1.3, h: 1.96 };
/** As mesmas medidas do .glb da tela cheia (public/galerias/salas/poster-extincao.glb): o número e o adesivo caem no mesmo lugar nos dois. */
function pregarPoster(g: THREE.Object3D, mats: object) {
  const { z, y0, l, h } = POSTER, p = new Pedreiro(), a = new THREE.Group(); a.name = "poster";
  p.poly("poster", [[-l / 2, 0, 0], [l / 2, 0, 0], [l / 2, h, 0], [-l / 2, h, 0]], [0, 0, 1], [-l / 2, 0, 0]); p.montar(a, mats as Record<string, unknown>);
  const fita = (mats as { silverTape: THREE.Material }).silverTape /* "fita" já é a luz no rodapé */, tira = new THREE.PlaneGeometry(0.3482, 0.117) /* a tira e a folga da sombrinha dela */;
  for (const [x, y, graus] of [[-l / 2, h, 45], [l / 2, h, 135], [-l / 2, 0, 135], [l / 2, 0, 45]]) { const m = new THREE.Mesh(tira, fita); m.position.set(x, y, 0.004); m.rotation.z = THREE.MathUtils.degToRad(graus); m.renderOrder = 2; a.add(m); }
  a.position.set(-X + 0.008, y0, z); a.rotation.y = Math.PI / 2; g.add(a);
}
/** A base de mármore preto polido (usuário, 30/12: "de marmore preto lindo"): rodapé, corpo e tampo com aba, na medida do pé da peça + folga. Em metros, apoiada em y = 0, com ESTELA.base de altura. */
export function baseDaEstela(largo: number, fundo: number, marmore: THREE.Texture) {
  const g = new THREE.Group(), mt = new THREE.MeshStandardMaterial({ map: marmore, roughness: 0.14, metalness: 0.08, envMapIntensity: 1.1 }); marmore.wrapS = marmore.wrapT = THREE.RepeatWrapping; marmore.colorSpace = THREE.SRGBColorSpace; marmore.anisotropy = 8;
  let y = 0;
  for (const [alto, aba] of [[0.07, 0.085], [0.22, 0.06], [0.045, 0.085]] as const) {
    const geo = new RoundedBoxGeometry(largo + 2 * aba, alto, fundo + 2 * aba, 2, 0.008), P = geo.getAttribute("position"), N = geo.getAttribute("normal"), uv = geo.getAttribute("uv");
    for (let i = 0; i < P.count; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), nz = Math.abs(N.getZ(i)); uv.setXY(i, ((nx > ny && nx > nz ? P.getZ(i) : P.getX(i)) + 0.37 * y) / 0.9, ((ny >= nx && ny >= nz ? P.getZ(i) : P.getY(i) + y) + y) / 0.9); } // o veio na mesma escala em todas as faces, sem esticar
    const m = new THREE.Mesh(geo, mt); m.position.y = y + alto / 2; m.castShadow = m.receiveShadow = true; g.add(m); y += alto;
  }
  return g;
}
const RASGO = { m: 0.6, y0: 0, y1: 4.7, fundo: 0.75 } /* sem mureta: a vista vai até o chão (usuário, 31/12: "tira essa mureta") */, SOL: V3 = [0.8650, 0.0600, -0.4981], RZ = BL.z + (X * SOL[2]) / SOL[0]; // rasgo da direita: a reta do sol passa pelo meio da fenda
const PEDESTAIS: Expositor[] = [{ x: -2.3, z: -4.75, w: 2, d: 1.3, h: 0.42 }, { x: 2.75, z: -5.9, w: 2.05, d: 1.3, h: 0.42 }, { x: 4.2, z: -19.6, w: 1.5, d: 1.2, h: 0.42 }];

/** Quanto do sol do rasgo chega em p: tem de entrar pelo rasgo e não bater em nenhum dos dois blocos. */
const RAIO = `${SOMBRA_DE_CAIXA}
const vec3 S = vec3(${SOL.map((v) => v.toFixed(4)).join(", ")});
float doRasgo(vec3 p) { vec3 q = p + S * ((${f(X)} - p.x) / S.x); float s = 0.03 + 0.02 * (${f(X)} - p.x);
  return borda(${f(RASGO.m)} - abs(q.z - ${f(RZ)}), s) * borda(q.y - ${f(RASGO.y0)}, s) * borda(${f(RASGO.y1)} - q.y, s * 1.6)
    * (1.0 - tapa(p, S, vec3(0.0, ${f(BL.y0 / 2)}, ${f(BL.z)}), vec3(${f(BL.m)}, ${f(BL.y0 / 2)}, ${f(BL.m)}))) * (1.0 - tapa(p, S, vec3(0.0, ${f((BL.y1 + CEU) / 2)}, ${f(BL.z)}), vec3(${f(BL.m)}, ${f((CEU - BL.y1) / 2)}, ${f(BL.m)}))); }`;
const LUZ = `${LUZ_COMUM}${RAIO}
vec3 luzDaSala(vec3 p, vec3 n, vec3 g) {
  float ax = abs(p.x), piso = smoothstep(0.6, 0.9, g.y), forro = smoothstep(0.6, 0.9, -g.y); vec2 c = vec2(p.x, p.z - ${f(BL.z)}); float m = max(abs(c.x), abs(c.y)); vec2 ds = max(abs(c) - ${f(BL.m)}, 0.0); float longe = length(ds);
  float noBloco = step(m, ${f(BL.m + 0.03)}) * step(0.02, p.y), naFenda = noBloco * step(${f(BL.y0 - 0.02)}, p.y) * step(p.y, ${f(BL.y1 + 0.52)}) * max(step(0.5, abs(g.y)), step(m, ${f(BL.m - 0.2)}));
  float ceu = mancha(p, n, vec4(${f(-FURO)}, ${f(FURO)}, ${f(BL.z - FURO)}, ${f(BL.z + FURO)}), ${f(TETO + 0.3)}) * (1.0 - noBloco); // o céu em volta do bloco
  vec3 total = vec3(1.0, 0.98, 0.94) * ceu * 0.95 + vec3(1.0, 0.98, 0.98) * 0.44;
  total += vec3(1.0, 0.96, 0.92) * piso * (0.18 + 0.18 * exp(-longe / 4.0)); // o piso é o mais claro; o teto, o mais escuro
  total *= 1.0 - 0.52 * forro * (1.0 - naFenda) * (1.0 - noBloco);
  if (p.z < ${f(-C + 0.03)}) total *= vec3(0.36, 0.32, 0.28); // o fundo fica na sombra do bloco
  if (g.x > 0.5) total *= 1.05; if (g.x < -0.5 && noBloco < 0.5) total *= 0.98;
  if (noBloco > 0.5 && p.y > ${f(BL.y1)} && abs(g.y) < 0.4) total += vec3(1.0, 0.98, 0.93) * (0.10 + 0.42 * smoothstep(2.5, ${f(TETO + 0.2)}, p.y)); // o bloco de cima recebe o céu que corre nele
  total += vec3(1.0, 0.98, 0.94) * 1.3 * smoothstep(${f(TETO - 0.03)}, ${f(TETO + 0.4)}, p.y) * step(m, ${f(FURO + 0.05)});
  total += vec3(1.0, 0.74, 0.40) * 1.0 * doRasgo(p) * step(0.0, dot(g, S)) * clamp(dot(n, S) * 1.5 + 0.12, 0.0, 1.3) * step(-2.3, p.x) * (1.0 - naFenda);
  vec3 r = vec3(${f(X - 0.05)}, clamp(p.y, 1.4, 3.2), clamp(p.z, ${f(RZ - RASGO.m)}, ${f(RZ + RASGO.m)})) - p; float d = length(r);
  if (g.x < -0.5 && p.x > ${f(X - 0.05)} && p.x < ${f(X + 0.02)}) total += vec3(1.0, 0.76, 0.44) * (p.z < ${f(RZ)} ? 1.05 : 0.7) * exp(-d / (p.z < ${f(RZ)} ? 2.6 : 0.9)); // a luz raspa no travertino, mais para dentro
  else total += vec3(1.0, 0.76, 0.46) * 0.55 * clamp(dot(n, r / max(d, 0.01)) + 0.2, 0.0, 1.0) * exp(-d / 3.2) * step(ax, ${f(X + 0.02)});
  if (p.z < ${f(-C + 0.03)}) { vec2 b = vec2(p.x - 7.2, p.y - 2.2 - (p.x - 7.2) * 0.07); total += vec3(1.0, 0.72, 0.38) * 0.62 * exp(b.x / 4.2) * exp(-b.y * b.y / 0.75); } // o rastro no fundo
  if (p.x > ${f(X + 0.01)}) { float brilha = smoothstep(${f(RASGO.y1 + 0.9)}, ${f(RASGO.y1 - 1.6)}, p.y) * smoothstep(0.2, 1.5, p.y + (p.z - ${f(RZ)}) * 0.6); total = total * 0.55 + vec3(1.0, 0.80, 0.50) * (0.12 + 1.9 * brilha); } // dentro do rasgo
  if (naFenda > 0.5) total = vec3(1.0, 0.72, 0.38) * (g.y > 0.0 ? 0.75 : 1.0) * (0.45 + 0.75 * smoothstep(0.9, 1.8, m)); // a fenda: âmbar escondido
  float naFita = smoothstep(${f(X - 3.4)}, ${f(X - 0.9)}, ax) * step(p.z, -0.05) * (1.0 - step(p.x, 0.0) * borda(${f(VAO.L / 2 + 0.03)} - abs(p.z - ${f(PORTA.z)}), 0.05)); ${FAIXAS.map((z) => `naFita *= 1.0 - step(p.x, 0.0) * borda(${f(FW / 2)} - abs(p.z - ${f(z)}), 0.05);`).join(" ")} naFita *= 1.0 - step(0.0, p.x) * borda(${f(RASGO.m)} - abs(p.z - ${f(RZ)}), 0.05);
  total += fitaAmbar(max(${f(X - 0.04)} - ax, 0.0), max(p.y, 0.0), n, -n.x * sign(p.x)) * naFita * 1.4 * (1.0 - 0.5 * piso) + fitaAmbar(max(p.z + ${f(C - 0.04)}, 0.0), max(p.y, 0.0), n, n.z) * 0.35 * borda(-p.z - 20.0, 1.5);
  total *= 1.0 - 0.3 * (1.0 - piso) * (1.0 - naFita) * (1.0 - noBloco) * exp(-max(p.y, 0.0) / 0.4);
  if (piso > 0.5 && p.y < 0.1) { // as duas manchas de sol ao lado do bloco e as sombras no chão
    vec2 a = vec2(p.x + 3.25 - (p.z + 11.2) * 0.22, p.z + 11.2), b = vec2(p.x - 2.75 - (p.z + 10.6) * 0.22, p.z + 10.6);
    total += vec3(1.0, 0.84, 0.58) * (1.15 * borda(0.46 - abs(a.x), 0.07) * borda(1.1 - abs(a.y), 0.12) + 0.35 * borda(0.35 - abs(b.x), 0.15) * borda(1.0 - abs(b.y), 0.25));
    total *= 1.0 - 0.55 * exp(-longe / 0.35); ${PEDESTAIS.map((e) => `total *= 1.0 - 0.6 * exp(-length(max(abs(p.xz - vec2(${f(e.x)}, ${f(e.z)})) - vec2(${f(e.w / 2)}, ${f(e.d / 2)}), 0.0)) / 0.2);`).join(" ")} }
  if (p.y < 0.5 && ax < 5.6 && noBloco < 0.5 && p.z < -0.5 && p.z > ${f(-C + 0.5)} && p.y > 0.03) total *= abs(g.y) < 0.4 ? 0.6 : 0.72; // os pedestais
  return total * 3.14159;
}`;
/** O feixe de luz no ar: folhas finas na direção do sol, acesas só onde ele passa de verdade. */
function raio(paraSala: { value: THREE.Matrix4 }) {
  return new THREE.ShaderMaterial({ uniforms: { paraSala }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `uniform mat4 paraSala; varying vec3 p; void main() { vec4 w = modelMatrix * vec4(position, 1.0); p = (paraSala * w).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 p; ${LUZ_COMUM}${RAIO}
void main() { float anda = (${f(X)} - p.x) / S.x, alto = p.y - 2.45 + anda * 0.075; // o feixe nasce no rasgo, abre um pouco e se perde no ar
  float a = borda(${f(RASGO.m)} - abs(p.z - S.z / S.x * p.x - ${f(RZ - (X * SOL[2]) / SOL[0])}), 0.25), h = 0.62 + anda * 0.05, fio = 0.72 + 0.28 * sin(alto * 8.0 + 1.0) * sin(alto * 3.1 + anda * 0.1);
  a *= exp(-alto * alto / (h * h)) * fio * exp(-anda / 7.0) * smoothstep(${f(-X)}, -1.0, p.x) * smoothstep(0.0, 1.1, anda);
  a *= 1.0 - tapa(p, S, vec3(0.0, ${f(BL.y0 / 2)}, ${f(BL.z)}), vec3(${f(BL.m)}, ${f(BL.y0 / 2)}, ${f(BL.m)})); gl_FragColor = vec4(vec3(1.0, 0.75, 0.45) * a * 0.19, 1.0);
}` });
}
export const FENDA: SalaNova = {
  L: 2 * X, C, saida: PORTA, luz: LUZ, gira: 1.26, veioCorrido: true, travertino: [2.4, 2.1, 0], raio, janela: { olha: -0.8, meio: 1.6, abre: [0.16, 0.12], z: RZ }, // o rasgo é aberto: por ele se vê o cânion, com o sol que atravessa a fenda (usuário)
  piso(x, z, m = 0.42) {
    if (noVao(x, z, X, PORTA.z, m)) return 0;
    if (z > -m || z < -C + m || Math.abs(x) > X - m || PEDESTAIS.some((e) => perto(x, z, e)) || perto(x, z, { x: 0, z: BL.z, w: 2 * BL.m, d: 2 * BL.m }) || perto(x, z, { x: ESTELA.x, z: ESTELA.z, w: ESTELA.w, d: ESTELA.d })) return null; return 0;
  },
  lugares: [
    { x: X, z: -8, nx: -1 }, { x: -X, z: -6.4, nx: 1 }, { x: X, z: -12.7, nx: -1 }, { x: -X, z: -13.1, nx: 1 }, { x: 0, z: -C, nx: 0 }, { x: X, z: -3, nx: -1 }, { x: -X, z: -2.4, nx: 1 }, /* x: X, z: -20.6 é dos relevos */
    { x: 4.9, z: -C, nx: 0 }, { x: -4.7, z: -C, nx: 0 }, { x: -4.4, z: 0, nx: 0 }, { x: 4.4, z: 0, nx: 0 },
  ].map((l) => ({ ...l, y: 0, nz: l.nx ? 0 : l.z ? 1 : -1, deita: 0, luz: [l.nx ? l.x - Math.sign(l.x) * 3 : l.x, TETO, l.nx ? l.z : l.z ? l.z + 2.8 : -2.8] as V3, forca: 85, alcance: 13 })),
  construir(g, mats, op, expositores) {
    pintarAfresco(g, mats);
    pregarPoster(g, mats);
    const p = new Pedreiro(), { m, z: zb, y0, y1 } = BL; chaoPlano(p, "calcario", -X - 0.1, X + RASGO.fundo, 0, -C);
    // os dois blocos, cada um em duas pedras com a junta no meio
    for (const s of [0, 1]) { const a = s ? 0 : -m, b = s ? m : 0; p.caixa("xisto", a, b, 0, y0, zb - m, zb + m, s * 3 + 2); for (const t of [-1, 1]) p.poly("coluna", [[a, y1, zb + t * m], [b, y1, zb + t * m], [b, CEU, zb + t * m], [a, CEU, zb + t * m]], [0, 0, t], [a, y1, zb], s * 2); const w = s ? m : -m; for (const t of [-1, 1]) p.poly("coluna", [[w, y1, zb], [w, y1, zb + t * m], [w, CEU, zb + t * m], [w, CEU, zb]], [s ? 1 : -1, 0, 0], [w, y1, t * (s ? 1 : -1) > 0 ? zb + t * m : zb], s * 2 + t + 1); }
    const o = 0.32, e = 0.5; p.caixa("latao", -m + 2 * o, m - 2 * o, y0, y0 + 0.012, zb - m + 2 * o, zb + m - 2 * o); // tampo de latão, na fenda
    for (const s of [-1, 1]) { const u = m - o, t = y1 + e; p.poly("coluna", [[s * u, y1, zb - u], [s * u, y1, zb + u], [s * u, t, zb + u], [s * u, t, zb - u]], [-s, 0, 0]); p.poly("coluna", [[-u, y1, zb + s * u], [u, y1, zb + s * u], [u, t, zb + s * u], [-u, t, zb + s * u]], [0, 0, -s]);
      teto(p, "quadro", s < 0 ? -m : u, s < 0 ? -u : m, zb + m, zb - m, y1); teto(p, "quadro", -u, u, s < 0 ? zb - u : zb + m, s < 0 ? zb - m : zb + u, y1); } teto(p, "coluna", -m + o, m - o, zb + m - o, zb - m + o, y1 + e); // o oco iluminado embaixo dele
    // esquerda: concreto de fôrma e três faixas de ardósia
    let a = 0; const fita = (s: number, z0: number, z1: number) => p.caixa("fita", s > 0 ? X - 0.05 : -X + 0.01, s > 0 ? X - 0.01 : -X + 0.05, 0.004, 0.035, z1, z0);
    for (const [i, z] of [...FAIXAS, null].entries()) { const b = z === null ? -C : z + FW / 2; trecho(p, "tabuas", -1, X, a, b, 0, TETO, 0.12, PORTA, i); if (PORTA.z < a && PORTA.z > b) { fita(-1, a, PORTA.z + 1); fita(-1, PORTA.z - 1, b); } else fita(-1, a, b);
      if (z === null) break; p.caixa("pilar", -X - 0.1, -X + FS, 0, TETO, z - FW / 2, z + FW / 2, i * 2 + 1); a = z - FW / 2; }
    p.caixa("corten", -X + 0.1, -X + 0.15, PORTA.y + VAO.H + 0.04, PORTA.y + VAO.H + 0.2, PORTA.z - 1.2, PORTA.z + 3.1); // o trilho da porta de correr
    // direita: travertino, com o rasgo do sol
    const r0 = RZ + RASGO.m, r1 = RZ - RASGO.m, F = X + RASGO.fundo; trecho(p, "travertino", 1, X, 0, r0, 0, TETO, RASGO.fundo, undefined, 1); trecho(p, "travertino", 1, X, r1, -C, 0, TETO, RASGO.fundo, undefined, 4); fita(1, 0, r0); fita(1, r1, -C);
    p.poly("travertino", [[F, 0, r0], [F, 0, r1], [F, TETO, r1], [F, TETO, r0]], [-1, 0, 0]); p.poly("vista", [[F - 0.01, RASGO.y0, r0], [F - 0.01, RASGO.y0, r1], [F - 0.01, RASGO.y1, r1], [F - 0.01, RASGO.y1, r0]], [-1, 0, 0]);
    p.caixa("tabuas", -X - 0.1, X + 0.1, 0, TETO, -C - 0.3, -C, 3); p.caixa("fita", -X, X, 0.004, 0.035, -C + 0.01, -C + 0.05);
    for (const z of [zb + m + 0.1, -4.2]) p.caixa("latao", -X, X, 0, 0.005, z - 0.026, z + 0.026); // o filete cruza a sala e liga os dois lados
    for (const s of [-1, 1]) p.caixa("latao", s > 0 ? m : -X, s > 0 ? X : -m, 0, 0.005, zb - 0.018, zb + 0.018); // e passa por baixo do bloco
    const c = zb + FURO, d = zb - FURO, W = X + 0.8; teto(p, "viga", -W, W, 0, c, TETO); teto(p, "viga", -W, W, d, -C, TETO); teto(p, "viga", -W, -FURO, c, d, TETO); teto(p, "viga", FURO, W, c, d, TETO);
    for (const s of [-1, 1]) { p.poly("quadro", [[s * FURO, TETO, c], [s * FURO, TETO, d], [s * FURO, CEU, d], [s * FURO, CEU, c]], [-s, 0, 0]); const z = zb + s * FURO; p.poly("quadro", [[-FURO, TETO, z], [FURO, TETO, z], [FURO, CEU, z], [-FURO, CEU, z]], [0, 0, -s]); } teto(p, "ceu", -FURO, FURO, c, d, CEU);
    paredeDaEntrada(p, "tabuas", -X - 0.1, W, TETO, !op.primeira); vaoDaPorta(p, X, 0, PORTA.z, op.ultima); expositores(p, PEDESTAIS); p.montar(g, mats);
    const q = new Pedreiro(), T = (2 * X) / SOL[0]; for (const k of [-0.45, -0.15, 0.15, 0.45]) { const em = (t: number, y: number): V3 => [X - SOL[0] * t, y - SOL[1] * t, RZ + k - SOL[2] * t]; q.poly("raio", [em(0, RASGO.y0), em(T, RASGO.y0), em(T, RASGO.y1), em(0, RASGO.y1)], [0, 0, 1]); }
    q.montar(g, mats); const f0 = g.getObjectByName("raio")!; f0.receiveShadow = false; f0.renderOrder = 3; f0.raycast = () => {}; // o feixe não atrapalha o clique
  },
};
