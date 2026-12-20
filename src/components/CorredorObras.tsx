// A galeria ao lado da apostila: um corredor reto, sem teto, visto de cima e um pouco de lado (maquete).
// Ele desce junto com a apostila: cada obra fica na altura do seu trecho. Clicar numa obra abre a tela cheia.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { carregar, ObraTelaCheia, pecasDaObra, type NumeroNaObra } from "./ObraEm3D";

export interface ObraNoCorredor { chave: string; galeria: string; obra: string; pagina: number; y: number; texto: string; cor: string; numeros: NumeroNaObra[] }

const LARG = 5.5;         // largura do corredor (m)
const PAREDE = 3.2;       // altura das paredes (corte da maquete, sem teto)
const M_POR_PX = 0.034;   // 1 px da apostila = 3,4 cm de corredor (o corredor cabe na faixa)
// Cada apostila é uma galeria: um modelo (public/galerias/salas) do início ao fim da apostila.
const NUM_SALAS = [1, 2, 4];
const ALTURA_CORTE = [0.72, 0.72, 0.45]; // altura do corte do teto (fração da altura), por galeria; a 4 corta abaixo das luminárias
// Peças do modelo que saem, por galeria. Galeria 1 (Louvre): sem os quadros das paredes (materiais aiStandardSurface4SG a 28SG;
// 1–3 são piso, paredes e teto; os bancos ficam). Galeria 2: sem a caixa azul de céu em volta (Emission_Env), que aparecia como faixa azul.
const TIRAR: ((nomeDoMaterial: string) => boolean)[] = [
  (n) => { const m = /^aiStandardSurface(\d+)SG$/.exec(n); return !!m && Number(m[1]) >= 4; },
  (n) => /emission_env/i.test(n),
  () => false,
];
// Onde a peça tirada deixa um vão na parede (os quadros da galeria 1), um painel liso no tom da parede tampa o lugar.
const TAMPAR = [true, false, false];
const COR_PAREDE = [0xa0987d, 0xffffff, 0xffffff];
// Câmera deitada: inclinação a partir da vertical (0 = olhando reto para baixo), olhando para a frente da galeria.
// Quanto para dentro da ponta da sala fica o corte do vidro (a parede da frente de cada galeria; a 2 tem o hall de entrada na frente).
// Galerias revestidas de mármore branco liso por fora (no lugar do muro) e por dentro: reto, na altura das paredes e em toda a volta (todas, 20/12).
const REVESTIR = [true, true, true];
// Mármore das paredes por galeria (escolha do usuário, 20/12): 1 Louvre = cinza Carrara; 2 branca moderna = branco; 4 tijolo e madeira = preto.
const MARMORE = ["marmore-branco-4k", "marmore-branco-4k", "marmore-preto-4k"]; // Louvre: branco, combinando com o portal da entrada (20/12)
// Galerias com o piso também no mármore das paredes (no lugar do piso marrom do modelo): Louvre (20/12).
// Piso próprio por galeria (por cima do piso do modelo): Louvre = tábuas de madeira (public/modelos/superfícies/madeiras, enviadas pelo usuário em 20/12).
// null = piso do próprio modelo. As tábuas ficam guardadas como opção para outras galerias.
const PISO: ("tabuas" | null)[] = ["tabuas", null, null];
// obras cuja frente o .glb da galeria marca errado (a placa está do lado da frente): gira para encarar a linha do meio
const GIRO_EXTRA: Record<string, number> = { "100": Math.PI + Math.PI / 2}; // 100 = Moisés (+90° anti-horário, pedido do usuário)
// obras pequenas que vão deitadas dentro de uma vitrine de vidro (modelos/vitrines)
const NA_VITRINE = ["700", "900"];
const VITRINE = "modelos/vitrines/alternative_display_case";
// painel de madeira vitoriano nas faces de DENTRO das paredes (teste no Louvre)
const PAINEL = [true, false, false];
// fundação (ruína de alicerce) embaixo da galeria
const FUNDACAO: (string | null)[] = ["galerias/salas/fundacao-louvre", null, null];
// obras de pé sobre um pedestal de mármore
const NO_PEDESTAL = ["400"];
const PEDESTAL = "modelos/pedestais/pedestal-marmore-004";
const LADO_TABUAS = 5.0; // metros de piso por repetição da textura
// Portal na entrada (frente da sala, onde a apostila começa), por galeria. Galeria 1 (Louvre): portal de Drapers' Hall (Londres),
// escaneado por artfletch (Sketchfab, CC-BY 4.0), cópia leve em public/galerias/salas/portal-louvre.glb.
const PORTAL: (string | null)[] = ["galerias/salas/portal-louvre", null, null];
const CORTE_FRENTE = [0.6, 2.4, 0.6];
const INCL = 1.12; // mais deitada (20/12, pedido do usuário)
// Uma galeria para cada disciplina, nesta ordem (quando chegarem mais modelos, cada disciplina ganha a sua; até lá, repete).
export const MATERIAS = ["Direito Constitucional", "Direito Civil", "Direito Processual Penal", "Direito Penal", "Direito Processual Civil", "Direito Administrativo",
  "Direito Tributário", "Direito Empresarial", "Direito Financeiro", "Direito Ambiental", "Direito Econômico", "Direito Internacional", "Direito Previdenciário"];
// Galeria do Louvre (1) só para Direito Constitucional (decisão do usuário, 20/12). As outras matérias usam as outras galerias;
// enquanto houver menos modelos que matérias, elas se repetem entre si (nunca no Louvre). Matéria fora da lista: galeria 2.
export const salaDaMateria = (materia: string) => {
  const i = MATERIAS.indexOf(materia);
  if (i === 0) return 0;
  return i < 0 ? 1 : 1 + ((i - 1) % (NUM_SALAS.length - 1));
};
export const SALAS = NUM_SALAS.map((n) => `galerias/salas/sala-${n}`); // só as galerias escolhidas pelo usuário

// Muros de tijolo: fazem a passagem que liga uma sala à próxima. Cada apostila tem o seu muro (nunca os dois juntos).
export const MUROS = ["galerias/salas/muro-1", "galerias/salas/muro-2"];
// Muro de cada galeria, escolhido pelo usuário (20/12): galeria 1 e 4 = muro normal (tijolo, muro-2); galeria 2 = muro branco (liso, muro-1).
const MURO_DA_SALA = [1, 0, 1];
const PASSAGEM = 1.8;    // comprimento da passagem entre salas (m)
const VAO = 2.4;         // largura da passagem
const ALT_MURO = 2.3;
function prepararMuro(g: THREE.Object3D) {
  const raizMuro = new THREE.Group(), giro = new THREE.Group(); giro.add(g); raizMuro.add(giro);
  let bb = new THREE.Box3().setFromObject(giro); let t = bb.getSize(new THREE.Vector3());
  if (t.x > t.z) { giro.rotation.y = Math.PI / 2; bb = new THREE.Box3().setFromObject(giro); t = bb.getSize(new THREE.Vector3()); }
  giro.scale.setScalar(ALT_MURO / t.y);
  bb = new THREE.Box3().setFromObject(giro); const c = bb.getCenter(new THREE.Vector3());
  giro.position.set(-c.x, -bb.min.y, -bb.max.z); t = bb.getSize(new THREE.Vector3());
  raizMuro.traverse((m) => { const ms = m as THREE.Mesh; if (ms.isMesh) ms.receiveShadow = true; });
  return { modelo: raizMuro, comprimento: t.z, espessura: t.x };
}

// Deixa a sala com o lado comprido ao longo do corredor, na largura do corredor, piso em y=0 e começando em z=0 (indo para −z).
function prepararSala(g: THREE.Object3D, alturaCorte = 0.72, tirar: (nomeDoMaterial: string) => boolean = () => false, tampar = false, corParede = 0xa0987d) {
  // tira as peças marcadas antes de medir (a caixa de céu da galeria 2 aumentava a medida da sala)
  const fora: THREE.Object3D[] = [];
  g.traverse((m) => { const ms = m as THREE.Mesh; if (ms.isMesh && ([] as THREE.Material[]).concat(ms.material).some((mt) => tirar(mt.name))) fora.push(ms); });
  g.updateMatrixWorld(true);
  const tampas = tampar ? fora.map((m) => new THREE.Box3().setFromObject(m)) : [];
  for (const m of fora) m.removeFromParent();
  if (tampas.length) { // painel liso no lugar de cada quadro tirado (sem buraco nem moldura vazia na parede)
    const matTampa = new THREE.MeshStandardMaterial({ color: corParede, roughness: 0.9, name: "tampa_da_parede" });
    for (const bb of tampas) {
      const t = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
      const fina = t.x <= t.y && t.x <= t.z ? "x" : t.z <= t.y ? "z" : "y"; // a medida fina é a espessura (para dentro da parede)
      const folga = Math.max(t.x, t.y, t.z) * 0.03;
      const tam = new THREE.Vector3(t.x + folga * 2, t.y + folga * 2, t.z + folga * 2); tam[fina] = t[fina] + folga;
      const painel = new THREE.Mesh(new THREE.BoxGeometry(tam.x, tam.y, tam.z), matTampa); painel.position.copy(c); g.add(painel);
    }
  }
  const raizSala = new THREE.Group(), giro = new THREE.Group(); giro.add(g); raizSala.add(giro);
  let bb = new THREE.Box3().setFromObject(giro); let t = bb.getSize(new THREE.Vector3());
  if (t.x > t.z) { giro.rotation.y = Math.PI / 2; bb = new THREE.Box3().setFromObject(giro); t = bb.getSize(new THREE.Vector3()); }
  const k = Math.min(1, 8 / t.x); giro.scale.setScalar(k); // tamanho real (cada galeria com a sua largura), só reduz se não couber na faixa
  bb = new THREE.Box3().setFromObject(giro); const c = bb.getCenter(new THREE.Vector3());
  giro.position.set(-c.x, -bb.min.y, -bb.max.z);
  t = bb.getSize(new THREE.Vector3());
  const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), Math.min(t.y * alturaCorte, PAREDE)); // sem teto (abaixo das luminárias)
  raizSala.traverse((m) => { const ms = m as THREE.Mesh; if (!ms.isMesh) return; ms.receiveShadow = true;
    for (const mt of ([] as THREE.Material[]).concat(ms.material)) { mt.clippingPlanes = [corte]; mt.side = THREE.DoubleSide;
      // meia luz: a sala escurece (inclusive a luz que vem gravada na textura)
      const mm = mt as THREE.MeshStandardMaterial; if (mm.emissive) mm.emissiveIntensity = (mm.emissiveIntensity ?? 1) * 0.33; if (mm.color) mm.color.multiplyScalar(0.7); } });
  return { modelo: raizSala, comprimento: t.z, largura: t.x, altura: Math.min(t.y * alturaCorte, PAREDE) };
}

// Fundo atrás da maquete (imagem em public/galerias/fundos), igual em todas as galerias.
export const FUNDO = 3;

export default function CorredorObras({ raiz, rolagem, obras, sala = 0, fundo = FUNDO, onNovoNumero }: {
  raiz: React.RefObject<HTMLDivElement | null>; rolagem: React.RefObject<HTMLDivElement | null>;
  obras: ObraNoCorredor[]; sala?: number; fundo?: number; onNovoNumero: (chave: string, p: [number, number, number]) => void;
}) {
  const muro = MURO_DA_SALA[sala % MURO_DA_SALA.length];
  const caixa = useRef<HTMLDivElement>(null);
  const rotulos = useRef<Record<string, HTMLDivElement | null>>({});
  const lista = useRef(obras); lista.current = obras;
  const [aberta, setAberta] = useState<ObraNoCorredor | null>(null);
  const chaves = obras.map((o) => `${o.galeria}#${o.obra}`).join("|");

  useEffect(() => {
    const el = caixa.current!;
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true;
    r.localClippingEnabled = true;
    el.prepend(r.domElement);
    Object.assign(r.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });

    const cena = new THREE.Scene();
    cena.add(new THREE.HemisphereLight(0xffffff, 0x3a332a, 0.6));
    const sol = new THREE.DirectionalLight(0xfff4e0, 0.45); sol.position.set(6, 14, 4); sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 60 });
    cena.add(sol, sol.target);
    const cam = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
    const mundo = new THREE.Group(); cena.add(mundo);
    const parede = new THREE.MeshStandardMaterial({ color: 0xefece5, roughness: 0.9 });
    const chao = new THREE.MeshStandardMaterial({ color: 0xb98a5a, roughness: 0.75 });
    const rodape = new THREE.MeshStandardMaterial({ color: 0x2f3a34, roughness: 0.5 });
    let comprimento = 0;
    const salas: { modelo: THREE.Group; comprimento: number; largura: number; altura: number }[] = [];
    let larg = LARG; // largura útil da galeria desta apostila
    let salasProntas = false;
    let mu: ReturnType<typeof prepararMuro> | null = null;
    let portal: THREE.Object3D | null = null;
    const qualPortal = PORTAL[sala % PORTAL.length];
    let fundacao: THREE.Object3D | null = null;
    const qualFund = FUNDACAO[sala % FUNDACAO.length];
    if (qualFund) carregar(qualFund).then((g) => { if (!vivo) return; fundacao = g.scene; comprimento = 0; }).catch(() => {});
    if (qualPortal) carregar(qualPortal).then((g) => { if (!vivo) return; portal = g.scene; comprimento = 0; }).catch(() => {});
    carregar(MUROS[muro % MUROS.length]).then((g) => { if (!vivo) return; mu = prepararMuro(g.scene.clone(true)); comprimento = 0; }).catch(() => {});
    Promise.all([SALAS[sala % SALAS.length]].map((s) => carregar(s).then((g) => prepararSala(g.scene.clone(true), ALTURA_CORTE[sala % ALTURA_CORTE.length], TIRAR[sala % TIRAR.length], TAMPAR[sala % TAMPAR.length], COR_PAREDE[sala % COR_PAREDE.length])).catch(() => null))).then((rs) => {
      if (!vivo) return; for (const x of rs) if (x) salas.push(x);
      if (salas.length) { salasProntas = true; comprimento = 0; larg = Math.max(2.5, salas[0].largura * 0.85); }
    });
    // Revestimento: placas lisas de mármore branco (o do projeto, tileable), coladas por fora das quatro paredes, na altura delas;
    // nas pontas, a abertura da porta; as passagens também.
    const marmore = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}${encodeURI(`modelos/superfícies/marmores/${MARMORE[sala % MARMORE.length]}.jpg`)}`);
    // mármore branco: brilho próprio (a textura no emissive) para ficar BRANCO, não cinza, com a luz fraca da maquete
    const branco = MARMORE[sala % MARMORE.length].includes("branco");
    const matMarmore = (t: THREE.Texture) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.3, metalness: 0.05, ...(branco ? { emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55 } : {}) });
    marmore.colorSpace = THREE.SRGBColorSpace; marmore.wrapS = marmore.wrapT = THREE.RepeatWrapping; marmore.anisotropy = 8;
    const LADO_TEXTURA = 1.6; // metros de parede por repetição da textura
    const revestir = (s0: { comprimento: number; largura: number; altura: number }) => {
      const E = 0.12, h = s0.altura, meia = s0.largura / 2, C = s0.comprimento;
      const placa = (comp: number, x: number, z: number, aoLongo: boolean) => {
        const t = marmore.clone(); t.repeat.set(comp / LADO_TEXTURA, h / LADO_TEXTURA); t.needsUpdate = true;
        const mat = matMarmore(t); // mármore polido
        const g = aoLongo ? new THREE.BoxGeometry(E, h, comp) : new THREE.BoxGeometry(comp, h, E);
        const m = new THREE.Mesh(g, mat); m.position.set(x, h / 2, z); m.receiveShadow = true; mundo.add(m);
      };
      // as quatro paredes são blocos maciços (revestirDentro); aqui só as passagens das pontas
      void meia; void C;
      // passagens das pontas: também lisas, no mesmo revestimento
      void placa; // as passagens também são blocos maciços (revestirDentro)
    };
    // Por dentro: placas lisas de mármore branco na frente de cada parede, na parte mais saliente dela (cobre os nichos dos quadros tirados).
    // A posição de cada parede é medida com raios do meio da sala até ela, a 1,2 m do piso (acima dos bancos).
    const revestirDentro = (modeloSala: THREE.Object3D, s0: { comprimento: number; largura: number; altura: number }) => {
      modeloSala.updateMatrixWorld(true);
      const ray = new THREE.Raycaster(), Y = 1.2, C = s0.comprimento, h = s0.altura, E = 0.04;
      const mede = (o: THREE.Vector3, d: THREE.Vector3) => { ray.set(o, d); ray.far = 60; const hit = ray.intersectObject(modeloSala, true).find((x) => x.distance > 0.3 && alta(x.object)); return hit?.distance; };
      const alturas = new Map<THREE.Object3D, number>(); // só peças altas (paredes, pilastras), não os bancos
      const alta = (o: THREE.Object3D) => { if (!alturas.has(o)) alturas.set(o, new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y); return alturas.get(o)! > 1.8; };
      // a parte mais saliente da parede (15% das medidas), sem as divisórias soltas perto das pontas (medidas curtas demais)
      const menor = (l: (number | undefined)[], minimo: number) => { const v = l.filter((x): x is number => x != null && x > minimo).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length * 0.15)] : null; };
      const amostras = (n: number) => Array.from({ length: n }, (_, i) => 0.06 + (0.88 * i) / (n - 1));
      const xs = { dir: menor(amostras(40).map((f) => mede(new THREE.Vector3(0, Y, -C * f), new THREE.Vector3(1, 0, 0))), s0.largura * 0.3),
        esq: menor(amostras(40).map((f) => mede(new THREE.Vector3(0, Y, -C * f), new THREE.Vector3(-1, 0, 0))), s0.largura * 0.3) };
      if (xs.dir == null || xs.esq == null) return;
      const xd = xs.dir - E / 2 - 0.01, xe = -(xs.esq - E / 2 - 0.01);
      const zs = { fundo: menor(amostras(12).map((f) => mede(new THREE.Vector3(xe + (xd - xe) * f, Y, -C / 2), new THREE.Vector3(0, 0, -1))), C * 0.3),
        frente: menor(amostras(12).map((f) => mede(new THREE.Vector3(xe + (xd - xe) * f, Y, -C / 2), new THREE.Vector3(0, 0, 1))), C * 0.3) };
      const zf = zs.fundo != null ? -C / 2 - zs.fundo + E / 2 + 0.01 : -C + 0.3, zn = zs.frente != null ? -C / 2 + zs.frente - E / 2 - 0.01 : -0.3;
      const placa = (larg: number, x: number, z: number, aoLongo: boolean) => {
        if (larg <= 0.01) return;
        const t = marmore.clone(); t.repeat.set(larg / LADO_TEXTURA, h / LADO_TEXTURA); t.needsUpdate = true;
        const g = aoLongo ? new THREE.BoxGeometry(E, h, larg) : new THREE.BoxGeometry(larg, h, E);
        const pm = new THREE.Mesh(g, matMarmore(t)); pm.position.set(x, h / 2, z); pm.receiveShadow = true; mundo.add(pm);
      };
      const F = 0.12, meia = s0.largura / 2;
      // as paredes agora são os blocos de mármore: do modelo fica só o que está DENTRO da sala (piso, bancos...);
      // as paredes antigas e as portas das pontas somem (a porta é só abertura). O piso fica.
      const ix0 = xe - E / 2 + 0.005, ix1 = xd + E / 2 - 0.005, iz0 = zf - E / 2 + 0.005, iz1 = zn + E / 2 - 0.005;
      const ox = Math.max(meia + F, xd + E / 2 + 0.2), T0 = ox - (xd + E / 2), oz0 = zf - E / 2 - T0, oz1 = zn + E / 2 + T0;
      // galeria com piso próprio (tábuas): o piso do modelo (parquet) SAI; só o novo fica
      let topo = 0;
      if (PISO[sala % PISO.length]) {
        modeloSala.updateMatrixWorld(true);
        const rc = new THREE.Raycaster();
        for (const fx of [0.25, 0.75]) for (const fz of [0.3, 0.7]) {
          rc.set(new THREE.Vector3(xe + (xd - xe) * fx, 1.5, zf + (zn - zf) * fz), new THREE.Vector3(0, -1, 0));
          for (const h of rc.intersectObject(modeloSala, true)) if (h.point.y < 0.5) { topo = Math.max(topo, h.point.y); break; }
        }
      }
      const semPiso = PISO[sala % PISO.length] ? `if (vMundo.y < ${(topo + 0.01).toFixed(3)}) discard; ` : "";
      // com painel: nada do modelo acima dos bancos aparece (pilares e portas laterais dele furavam o painel)
      const semAlto = PAINEL[sala % PAINEL.length] ? "if (vMundo.y > 0.9) discard; " : "";
      const furo = (mat: THREE.Material) => {
        const cod = semPiso + semAlto + `if (abs(vMundo.x) > ${ox.toFixed(3)} || vMundo.z < ${oz0.toFixed(3)} || vMundo.z > ${oz1.toFixed(3)}) discard; if (vMundo.y > 0.05 && (vMundo.x < ${ix0.toFixed(3)} || vMundo.x > ${ix1.toFixed(3)} || vMundo.z < ${iz0.toFixed(3)} || vMundo.z > ${iz1.toFixed(3)})) discard;`;
        mat.onBeforeCompile = (sh) => {
          sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundo;")
            .replace("#include <project_vertex>", "#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;");
          sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundo;")
            .replace("void main() {", "void main() {\n" + cod);
        };
        mat.customProgramCacheKey = () => cod; mat.needsUpdate = true;
      };
      modeloSala.traverse((o) => { const ms = o as THREE.Mesh; if (ms.isMesh) ([] as THREE.Material[]).concat(ms.material).forEach(furo); });
      // paredes MACIÇAS: cada parede é um bloco só de mármore branco, da face de dentro até a de fora (12 cm além da sala), topo fechado
      void placa;
      const painel = PAINEL[sala % PAINEL.length];
      const tp = painel ? (["cor", "orm", "normal"] as const).map((n) => { const t = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}${encodeURI(`modelos/superfícies/madeiras/painel-${n}.jpg`)}`);
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (n === "cor") t.colorSpace = THREE.SRGBColorSpace; return t; }) : [];
      const matPainel = (larg: number) => {
        const rep = (t: THREE.Texture) => { const c = t.clone(); c.repeat.set(Math.max(1, Math.round(larg / h)), 1); c.needsUpdate = true; return c; };
        return new THREE.MeshStandardMaterial({ map: rep(tp[0]), roughnessMap: rep(tp[1]), metalnessMap: rep(tp[1]), normalMap: rep(tp[2]), roughness: 0.69, metalness: 0 });
      };
      const bloco = (x0: number, x1: number, z0: number, z1: number) => {
        const lx = Math.abs(x1 - x0), lz = Math.abs(z1 - z0); if (lx < 0.01 || lz < 0.01) return;
        const t = marmore.clone(); t.repeat.set(Math.max(lx, lz) / LADO_TEXTURA, h / LADO_TEXTURA); t.needsUpdate = true;
        let mat: THREE.Material | THREE.Material[] = matMarmore(t);
        if (painel) { // faces voltadas para dentro da sala: painel de madeira (um painel = altura da parede)
          const xa = Math.min(x0, x1), xb = Math.max(x0, x1), za = Math.min(z0, z1), zb = Math.max(z0, z1), q = (a: number, b: number) => Math.abs(a - b) < 0.03;
          const dentroZ = zb > zfi + 0.01 && za < zni - 0.01, dentroX = xb > xie + 0.01 && xa < xi - 0.01;
          const m = matMarmore(t), pz = matPainel(lz), px = matPainel(lx);
          mat = [q(xb, xie) && dentroZ ? pz : m, q(xa, xi) && dentroZ ? pz : m, m, m, q(zb, zfi) && dentroX ? px : m, q(za, zni) && dentroX ? px : m]; // +x, -x, +y, -y, +z, -z
        }
        const b = new THREE.Mesh(new THREE.BoxGeometry(lx, h, lz), mat);
        b.position.set((x0 + x1) / 2, h / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; mundo.add(b);
      };
      const xi = xd + E / 2, xo = Math.max(meia + F, xi + 0.2), xie = xe - E / 2, zfi = zf - E / 2, zni = zn + E / 2;
      const T = xo - xi; // espessura de TODAS as paredes = a dos lados (as pontas não engrossam por cima do hall do modelo)
      const zfo = zfi - T, zno = zni + T;
      interior = { xe: xie, xd: xi, zf: zfi, zn: zni }; caixaFora = { meia: xo, z0: zno + PASSAGEM, z1: zfo - PASSAGEM };
      // a galeria fica EM CIMA do alicerce de pedra da fundação (foto 3D de um terreno inteiro, em volta)
      // (centro x -0,84 z -7,13, 10,1 × 9,3 m, girado 18,4°), alinha, estica até o tamanho da galeria e põe o topo das paredes no nível do piso
      if (fundacao) {
        const f = fundacao.clone(true); f.position.set(0.5, 0, 7.0); // centro do fundo do alicerce (mapa de alturas)
        const gira = new THREE.Group(); gira.add(f); gira.rotation.y = 18.4 * Math.PI / 180;
        const zA = zno + 0.3, zB = zfo - 0.3, W = xo + 0.3; // o alicerce passa 30 cm da galeria de cada lado
        const kx = (2 * W) / 10.1, kz = (zA - zB) / 9.3; // o alicerce do tamanho da galeria
        const estica = new THREE.Group(); estica.add(gira); estica.scale.setScalar(Math.min(kx, kz) * 0.9); // escala igual: o terreno não deforma; a galeria cobre o alicerce inteiro, com sobra em volta (desenho do usuário)
        estica.position.set((xi + xie) / 2, 0, (zA + zB) / 2); // centro da galeria (nem sempre em x = 0)
        estica.updateMatrixWorld(true);
        // topo do alicerce: o ponto mais alto dentro do retângulo, junto da borda (as paredes de pedra)
        // nível do SOLO: mediana das alturas numa faixa de 0,5 a 2,5 m em volta do alicerce (a galeria fica na altura do solo)
        const ys: number[] = [], v = new THREE.Vector3(), kk = estica.scale.x, hx = 10.1 * kk / 2, hz = 9.3 * kk / 2, ex = estica.position.x, ez = estica.position.z;
        f.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const pos = m.geometry.getAttribute("position");
          for (let n = 0; n < pos.count; n += 7) { v.fromBufferAttribute(pos, n).applyMatrix4(m.matrixWorld); const dx = Math.abs(v.x - ex), dz = Math.abs(v.z - ez);
            if (dx < hx + 2.5 && dz < hz + 2.5 && !(dx < hx + 0.5 && dz < hz + 0.5)) ys.push(v.y); } });
        ys.sort((a, b) => a - b); let topo = ys.length ? ys[Math.floor(ys.length / 2)] : 0;
        if (!isFinite(topo)) topo = 0;
        estica.position.y = -topo - 0.01;
        // o alicerce é PREENCHIDO de concreto até o topo das paredes de pedra (pedido do usuário): laje lisa onde a galeria apoia
        { const k = estica.scale.x, lx = 10.1 * k * 0.97, lz = 9.3 * k * 0.97, alt = 2.5 * k;
          const laje = new THREE.Mesh(new THREE.BoxGeometry(lx, alt, lz), new THREE.MeshStandardMaterial({ color: 0x9c9a94, roughness: 0.92 }));
          laje.position.set(estica.position.x, -alt / 2 - 0.005, estica.position.z); laje.receiveShadow = true; laje.userData.semCorte = true; mundo.add(laje); }
        // dentro da planta da galeria (com a passagem da porta), nada do terreno passa acima do piso: mato e árvores não entram
        const gx = (xi + xie) / 2, cod = `if (vMundoF.y > -0.02 && abs(vMundoF.x - ${gx.toFixed(3)}) < ${(xo + 0.05).toFixed(3)} && vMundoF.z < ${(zno + PASSAGEM + 0.05).toFixed(3)} && vMundoF.z > ${(zfo - PASSAGEM - 0.05).toFixed(3)}) discard;`;
        f.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.receiveShadow = true; m.userData.semCorte = true;
          const novos = ([] as THREE.Material[]).concat(m.material).map((mt) => { const c = mt.clone(); c.onBeforeCompile = (sh) => {
            sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundoF;").replace("#include <project_vertex>", "#include <project_vertex>\nvMundoF = (modelMatrix * vec4(transformed, 1.0)).xyz;");
            sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundoF;").replace("void main() {", "void main() {\n" + cod); };
            c.customProgramCacheKey = () => "fund" + cod; return c; });
          m.material = Array.isArray(m.material) ? novos : novos[0]; });
        mundo.add(estica);
      }
      bloco(xi, xo, zno, zfo); bloco(-xo, xie, zno, zfo); // lados, de ponta a ponta
      for (const [z0, z1] of [[zfi, zfo], [zni, zno]]) { bloco(xie, -VAO / 2, z0, z1); bloco(VAO / 2, xi, z0, z1); } // pontas, com a porta aberta
      // portal da entrada: encostado por fora da parede da frente, no meio, na altura das paredes; ele é a entrada (no lugar da passagem da frente)
      if (portal) {
        const pg = new THREE.Group(), pm = (portal as THREE.Object3D).clone(true); pg.add(pm);
        let bb = new THREE.Box3().setFromObject(pm); const t = bb.getSize(new THREE.Vector3());
        pm.scale.setScalar(h / t.y); bb = new THREE.Box3().setFromObject(pm); const c = bb.getCenter(new THREE.Vector3()); // na altura das paredes (escolha do usuário, 20/12)
        pm.position.set(-c.x, -bb.min.y, -bb.min.z); pg.position.z = zno;
        // as laterais e o fundo escuros do escaneamento ficam dentro de um bloco do mesmo mármore das paredes; a fachada fica à mostra
        { const bb2 = new THREE.Box3().setFromObject(pm), t2 = bb2.getSize(new THREE.Vector3()), prof = t2.z * 0.3, lx = t2.x + 0.04;
          const tx = marmore.clone(); tx.repeat.set(lx / LADO_TEXTURA, h / LADO_TEXTURA); tx.needsUpdate = true;
          const caixa = new THREE.Mesh(new THREE.BoxGeometry(lx, h, prof), matMarmore(tx));
          caixa.position.set(0, h / 2, prof / 2); caixa.castShadow = caixa.receiveShadow = true; pg.add(caixa); }
        // a moldura escura do escaneamento (pilares marrons dos lados e base preta) fica no tom do mármore branco; a porta e a grade (no meio) não mudam
        const bbP = new THREE.Box3().setFromObject(pm), meiaP = (bbP.max.x - bbP.min.x) / 2;
        const cod = `{ float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          if (lum < 0.3 && (abs(vMundo.x) > ${(meiaP * 0.8).toFixed(3)} || vMundo.y < ${(h * 0.07).toFixed(3)})) diffuseColor.rgb = vec3(0.80, 0.79, 0.77); }`;
        pg.traverse((o) => { const ms = o as THREE.Mesh; if (!ms.isMesh) return; ms.castShadow = ms.receiveShadow = true;
          ms.material = ([] as THREE.Material[]).concat(ms.material).map((m0) => { const m = m0.clone();
            m.onBeforeCompile = (sh) => {
              sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundo;")
                .replace("#include <project_vertex>", "#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;");
              sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vMundo;")
                .replace("#include <map_fragment>", "#include <map_fragment>\n" + cod);
            };
            m.customProgramCacheKey = () => "portal" + cod; return m; }) as unknown as THREE.Material;
          if ((ms.material as unknown as THREE.Material[]).length === 1) ms.material = (ms.material as unknown as THREE.Material[])[0]; });
        mundo.add(pg);
      }
      // passagens: blocos maciços encostados na parede da ponta, dos dois lados da porta (sem fresta nas quinas)
      const pisoM = PISO[sala % PISO.length];
      const carregaT = (arq: string, cor = false) => { const t = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}${encodeURI(`modelos/superfícies/madeiras/${arq}`)}`);
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 16; if (cor) t.colorSpace = THREE.SRGBColorSpace; return t; };
      const tab = pisoM ? { cor: carregaT("tabuas-cor.jpg", true), orm: carregaT("tabuas-orm.jpg"), normal: carregaT("tabuas-normal.png") } : null;
      const matPiso = (lx: number, lz: number) => {
        if (!tab) return chao;
        const rep = (t: THREE.Texture) => { const c = t.clone(); c.repeat.set(Math.max(1, Math.round(lx / LADO_TABUAS)), Math.max(1, Math.round(lz / LADO_TABUAS))); c.needsUpdate = true; return c; };
        return new THREE.MeshStandardMaterial({ map: rep(tab.cor), roughnessMap: rep(tab.orm), aoMap: rep(tab.orm), normalMap: rep(tab.normal), roughness: 1, metalness: 0 });
      };
      if (pisoM) { // piso de tábuas da sala, por cima do piso do modelo (acha a altura do piso dele e fica 1 cm acima)
        const lx = xi - xie, lz = zni - zfi;
        const pi = new THREE.Mesh(new THREE.BoxGeometry(lx, 0.02, lz), matPiso(lx, lz)); pi.position.set((xi + xie) / 2, topo + 0.02, (zni + zfi) / 2); pisoY = topo + 0.03; pi.receiveShadow = true; mundo.add(pi);
      }
      for (const [z0, z1] of (portal ? [[zni, zno], [zfi, zfo - PASSAGEM]] : [[zni, zno + PASSAGEM], [zfi, zfo - PASSAGEM]])) { // piso da porta e da passagem
        const pz = new THREE.Mesh(new THREE.BoxGeometry(VAO, 0.1, Math.abs(z1 - z0)), matPiso(VAO, Math.abs(z1 - z0))); pz.position.set(0, -0.05, (z0 + z1) / 2); pz.receiveShadow = true; mundo.add(pz); }
      for (const [z0, z1] of (portal ? [[zfo, zfo - PASSAGEM]] : [[zno, zno + PASSAGEM], [zfo, zfo - PASSAGEM]])) { bloco(-VAO / 2 - 0.3, -VAO / 2, z0, z1); bloco(VAO / 2, VAO / 2 + 0.3, z0, z1); }
    };
    const montarCorredor = (L: number) => {
      mundo.clear(); fantasma.clear(); pisoY = 0; interior = null; caixaFora = null; comprimento = L;
      if (salasProntas) { // uma sala só, com as passagens de muro nas duas pontas
        // uma galeria por apostila: o mesmo modelo segue do início ao fim; o muro da apostila fica nas duas pontas (ligação com a anterior e a próxima)
        const s0 = salas[0];
        const muroAtual = mu as ReturnType<typeof prepararMuro> | null;
        const passagem = (z: number) => {
          if (!muroAtual) return;
          if (!REVESTIR[sala % REVESTIR.length]) for (const lado of [-1, 1]) { const w = muroAtual.modelo.clone(true); w.scale.z = PASSAGEM / muroAtual.comprimento; w.position.set(lado * (VAO / 2 + muroAtual.espessura / 2), 0, -z); mundo.add(w); }
          if (!REVESTIR[sala % REVESTIR.length]) { const piso = new THREE.Mesh(new THREE.BoxGeometry(VAO, 0.1, PASSAGEM), chao); piso.position.set(0, -0.05, -z - PASSAGEM / 2); mundo.add(piso); }
        };
        passagem(PASSAGEM * -1);
        // uma sala só por apostila, no tamanho dela (sem cópias e sem esticar): a apostila inteira cabe nela
        const m = s0.modelo.clone(true); m.position.z = 0; mundo.add(m);
        const z = s0.comprimento;
        passagem(z);
        if (REVESTIR[sala % REVESTIR.length]) { revestir(s0); revestirDentro(m, s0); }
        else if (muroAtual) for (const lado of [-1, 1]) for (let zz = 0; zz < z; zz += muroAtual.comprimento) { // muro colado por fora das paredes externas
          const w = muroAtual.modelo.clone(true); w.position.set(lado * (s0.largura / 2 + muroAtual.espessura / 2), 0, -zz); mundo.add(w); }
        marcarParedes();
        return;
      }
      const piso = new THREE.Mesh(new THREE.BoxGeometry(LARG, 0.12, L), chao); piso.position.set(0, -0.06, -L / 2); piso.receiveShadow = true; mundo.add(piso);
      for (const x of [-LARG / 2 - 0.12, LARG / 2 + 0.12]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.24, PAREDE, L), parede); p.position.set(x, PAREDE / 2, -L / 2); p.castShadow = p.receiveShadow = true; mundo.add(p);
        const rd = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.18, L), rodape); rd.position.set(x + (x < 0 ? 0.145 : -0.145), 0.09, -L / 2); mundo.add(rd);
      }
    };
    // Parede na frente da câmera: um plano vertical, virado para a câmera, separa a frente da sala. O que fica entre a câmera e a sala
    // (parede da ponta, muro, passagem) é desenhado como vidro; o resto, normal. Assim as obras ficam sempre à vista.
    const frente = new THREE.Plane(), vidro = new THREE.Plane();
    const fantasma = new THREE.Group(); cena.add(fantasma);
    let pisoY = 0; // altura do piso de tábuas (as obras ficam apoiadas nele)
    let interior: { xe: number; xd: number; zf: number; zn: number } | null = null;
    let caixaFora: { meia: number; z0: number; z1: number } | null = null; // a sala revestida inteira, com as passagens (enquadramento) // faces de dentro das paredes (medidas)
    const marcarParedes = () => {
      fantasma.clear(); mundo.updateMatrixWorld(true);
      const copias: THREE.Mesh[] = [];
      mundo.traverse((o) => {
        const ms = o as THREE.Mesh; if (!ms.isMesh || ms.userData.semCorte) return; // terreno da fundação: nunca vira vidro
        const mats = ([] as THREE.Material[]).concat(ms.material);
        for (const m of mats) if (!(m.clippingPlanes ?? []).includes(frente)) { m.clippingPlanes = [...(m.clippingPlanes ?? []), frente]; m.needsUpdate = true; }
        const vid = mats.map((m) => { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.clippingPlanes = (m.clippingPlanes ?? []).filter((x) => x !== frente).concat(vidro);
          Object.assign(c, { transparent: true, opacity: 0.14, depthWrite: false }); return c; });
        const c = new THREE.Mesh(ms.geometry, vid.length === 1 ? vid[0] : vid); c.matrixAutoUpdate = false; c.matrix.copy(ms.matrixWorld); c.renderOrder = 2;
        copias.push(c);
      });
      for (const c of copias) fantasma.add(c);
    };
    const transparencia = (L: number, meia: number) => {
      // o vidro começa na face de DENTRO da parede que está na frente da câmera (medida); sem medida, perto da ponta
      const cx = interior ? (interior.xe + interior.xd) / 2 : 0, cz = interior ? (interior.zf + interior.zn) / 2 : -L / 2;
      const d = new THREE.Vector3(cam.position.x - cx, 0, cam.position.z - cz); if (d.lengthSq() < 1e-6) return; d.normalize();
      const ax = interior ? (interior.xd - interior.xe) / 2 : meia, az = interior ? (interior.zn - interior.zf) / 2 : L / 2 - CORTE_FRENTE[sala % CORTE_FRENTE.length];
      const corte = Math.abs(d.x) * ax + Math.abs(d.z) * az - 0.03 + d.x * cx + d.z * cz;
      frente.set(d.clone().negate(), corte); vidro.set(d, -corte);
    };
    const pecas = new Map<string, { grupo: THREE.Group; altura: number; lado: number; tx: number; plana: boolean; spot: THREE.SpotLight }>();
    const alvos: THREE.Object3D[] = [];
    let vivo = true, quadro = 0;

    // obras: alternando as paredes (esquerda, direita…), na ordem da apostila, de frente para o corredor, com um spot só para ela
    const ordem = [...lista.current].sort((a, b) => a.pagina - b.pagina || a.y - b.y);
    ordem.forEach((o, idx) => {
      const lado = idx % 2 ? 1 : -1;
      const naVitrine = NA_VITRINE.includes(o.obra);
      const noPed = NO_PEDESTAL.includes(o.obra);
      Promise.all([carregar(o.galeria), naVitrine ? carregar(VITRINE).catch(() => null) : null, noPed ? carregar(PEDESTAL).catch(() => null) : null]).then(([g, vit, ped]) => {
        if (!vivo) return;
        const { grupo, vazio, giro } = pecasDaObra(g, o.obra);
        if (vazio) return;
        const bb = new THREE.Box3().setFromObject(grupo), c = bb.getCenter(new THREE.Vector3());
        grupo.position.set(-c.x, -bb.min.y, -c.z);
        const pivo = new THREE.Group(); pivo.add(grupo);
        pivo.rotation.y = lado * -Math.PI / 2 - giro; // + acerto da obra cuja frente o .glb marca ao contrário
        pivo.rotation.y += GIRO_EXTRA[o.obra] ?? 0; // frente para o centro do corredor
        let tam = new THREE.Box3().setFromObject(pivo).getSize(new THREE.Vector3());
        // peça plana (quadro, relevo) com a espessura no eixo errado: gira 90° para ficar DEITADA na parede, nunca de quina
        if (Math.min(tam.x, tam.z) < 0.2 * Math.max(tam.y, tam.x, tam.z) && tam.z < tam.x) {
          pivo.rotation.y += -lado * Math.PI / 2; tam = new THREE.Box3().setFromObject(pivo).getSize(new THREE.Vector3());
        }
        const suporte = new THREE.Group(); suporte.add(pivo);
        // peça pequena: deitada dentro de uma vitrine de vidro, no chão, encostada na parede
        if (vit) {
          const caixa = vit.scene.clone(true);
          let bv = new THREE.Box3().setFromObject(caixa), sv = bv.getSize(new THREE.Vector3());
          if (sv.x > sv.z) { caixa.rotation.y = Math.PI / 2; bv = new THREE.Box3().setFromObject(caixa); sv = bv.getSize(new THREE.Vector3()); } // comprida ao longo da parede
          const k = Math.max(1.2, Math.max(tam.y, tam.z) * 1.8) / sv.z; caixa.scale.multiplyScalar(k);
          bv = new THREE.Box3().setFromObject(caixa); const cv = bv.getCenter(new THREE.Vector3());
          caixa.position.sub(new THREE.Vector3(cv.x, bv.min.y, cv.z)); suporte.add(caixa);
          const hv = bv.max.y - bv.min.y;
          // a peça (plana, de pé) vira e deita de face para cima, logo abaixo do vidro
          pivo.rotation.z = lado * Math.PI / 2; pivo.position.y = hv - 0.12;
          const bp = new THREE.Box3().setFromObject(pivo); pivo.position.y += (hv - 0.12) - bp.max.y; pivo.position.x -= (bp.min.x + bp.max.x) / 2;
          tam = new THREE.Box3().setFromObject(suporte).getSize(new THREE.Vector3());
        }
        // relevo sobre pedestal de mármore: o pedestal no chão, a obra de pé em cima, de frente para a linha do meio
        if (ped) {
          const pd = ped.scene.clone(true); let bp = new THREE.Box3().setFromObject(pd), sp = bp.getSize(new THREE.Vector3());
          const altP = 1.0, kp = altP / sp.y; pd.scale.multiplyScalar(kp);
          const lar = Math.max(tam.x, tam.z) * 0.35, kk = lar / Math.max(sp.x * kp, sp.z * kp); if (kk > 1) { pd.scale.x *= kk; pd.scale.z *= kk; }
          bp = new THREE.Box3().setFromObject(pd); const cp = bp.getCenter(new THREE.Vector3());
          pd.position.sub(new THREE.Vector3(cp.x, bp.min.y, cp.z)); suporte.add(pd);
          pivo.position.y = bp.max.y - bp.min.y;
          // relevo grande demais: reduz para caber de pé (até 1,8 m acima do pedestal)
          if (tam.y > 1.8) { const r = 1.8 / tam.y; pivo.scale.multiplyScalar(r); }
          tam = new THREE.Box3().setFromObject(suporte).getSize(new THREE.Vector3());
        }
        // pintura (fina em relação ao tamanho, ou nós .tela/.moldura): pendurada na parede, centro na altura dos olhos (1,60 m)
        const plana = !vit && !ped && (tam.x < 0.2 * Math.max(tam.y, tam.z) || /tela|moldura/i.test(grupo.children.map((c) => c.name).join(' ')));
        suporte.position.x = lado * (LARG / 2 - tam.x / 2 - (plana ? 0.02 : 0.35));
        if (plana) suporte.position.y = Math.max(0.3, 1.6 - tam.y / 2);
        suporte.traverse((m) => { const ms = m as THREE.Mesh; if (ms.isMesh) { ms.castShadow = true; ms.receiveShadow = true; ms.userData.chave = `${o.galeria}#${o.obra}`; } });
        const spot = new THREE.SpotLight(0xffd6a3, 90, tam.y * 6, Math.PI / 7, 0.45, 1.5) // holofote virado para a obra;
        spot.position.set(-lado * (tam.x + 1.5), tam.y + 2.2, 0); spot.target.position.set(0, tam.y * 0.5, 0);
        suporte.add(spot, spot.target);
        cena.add(suporte);
        pecas.set(`${o.galeria}#${o.obra}`, { grupo: suporte, altura: tam.y, lado, tx: tam.x, plana, spot });
        alvos.push(suporte);
      }).catch(() => {});
    });

    // clique numa obra: abre
    const ray = new THREE.Raycaster();
    let ini: { x: number; y: number } | null = null;
    // arrastar gira a maquete em volta da sala (a roda continua rolando a apostila)
    const vista = { az: 0, incl: INCL };
    let arraste: { x: number; y: number } | null = null;
    const baixo = (e: PointerEvent) => { ini = { x: e.clientX, y: e.clientY }; arraste = { x: e.clientX, y: e.clientY }; r.domElement.setPointerCapture(e.pointerId); };
    const mover = (e: PointerEvent) => {
      if (!arraste) return;
      vista.az -= (e.clientX - arraste.x) * 0.008;
      vista.incl = Math.min(1.35, Math.max(0.05, vista.incl - (e.clientY - arraste.y) * 0.006)); // nunca abaixo do piso nem de cabeça para baixo
      arraste = { x: e.clientX, y: e.clientY };
    };
    let soltouEm = 0;
    const soltar = () => { if (arraste) soltouEm = performance.now(); arraste = null; };
    const duplo = () => { vista.az = 0; vista.incl = INCL; };
    const cima = (e: PointerEvent) => {
      soltar();
      if (!ini || Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 5) return;
      const b = r.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      const hit = ray.intersectObjects(alvos, true)[0];
      const ch = hit?.object.userData.chave as string | undefined;
      const o = ch && lista.current.find((x) => `${x.galeria}#${x.obra}` === ch);
      if (o) setAberta(o);
    };
    r.domElement.addEventListener("pointerdown", baixo); r.domElement.addEventListener("pointerup", cima);
    r.domElement.addEventListener("pointermove", mover); r.domElement.addEventListener("dblclick", duplo); r.domElement.addEventListener("pointercancel", soltar);

    const v = new THREE.Vector3();
    const passo = () => {
      quadro = requestAnimationFrame(passo);
      // depois de girar, a maquete volta sozinha (devagar) para a vista padrão: deitada e de frente
      if (!arraste && performance.now() - soltouEm > 1500) {
        vista.az = Math.atan2(Math.sin(vista.az), Math.cos(vista.az)) * 0.92; vista.incl += (INCL - vista.incl) * 0.08;
      }
      const conteudo = raiz.current, rol = rolagem.current; if (!conteudo || !rol) return;
      // o painel tem a altura da área de leitura (abaixo das barras do Leitor), para a maquete não ser cortada embaixo
      if (rol.clientHeight && el.style.height !== `${rol.clientHeight}px`) el.style.height = `${rol.clientHeight}px`;
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
      if (r.domElement.width !== Math.round(w * r.getPixelRatio()) || r.domElement.height !== Math.round(h * r.getPixelRatio())) r.setSize(w, h, false);
      const total = conteudo.scrollHeight;
      // com a sala pronta, a apostila inteira (do topo ao fim) cabe no comprimento dela; antes disso, corredor simples
      const L = salasProntas ? salas[0].comprimento : total * M_POR_PX + 4;
      if (Math.abs(L - comprimento) > 0.01) montarCorredor(L);
      const k = salasProntas ? salas[0].comprimento / Math.max(1, total) : M_POR_PX; // metros de sala por px de apostila
      const margem = salasProntas ? Math.min(1, salas[0].comprimento * 0.06) : 0;
      const naSala = (yDoc: number) => -Math.min(Math.max(yDoc * k, margem), Math.max(margem, L - margem));
      // posição de cada obra: a altura do seu trecho na apostila, em metros de corredor
      const topoDoc = conteudo.getBoundingClientRect().top;
      const visIni = el.getBoundingClientRect().top - topoDoc, visFim = visIni + h; // parte da apostila que está na tela
      for (const o of lista.current) {
        const pc = pecas.get(`${o.galeria}#${o.obra}`), pg = conteudo.querySelector<HTMLElement>(`[data-pagina="${o.pagina}"]`);
        if (!pc || !pg) continue;
        const yDoc = pg.getBoundingClientRect().top - topoDoc + o.y * pg.clientHeight;
        // galeria revestida: a obra fica dentro do mármore (nunca no bloco nem fora da sala)
        pc.grupo.position.z = interior ? Math.min(interior.zn - 0.8, Math.max(interior.zf + 0.8, naSala(yDoc))) : naSala(yDoc);
        // com a sala inteira à vista, a obra do trecho que está na tela fica com o holofote forte; as outras em meia luz
        pc.spot.intensity = !salasProntas || (yDoc >= visIni && yDoc <= visFim) ? 90 : 25;
        const meiaUtil = interior ? (interior.xd - interior.xe) / 2 : larg / 2, cxs = interior ? (interior.xd + interior.xe) / 2 : 0;
        if (!pc.plana) pc.grupo.position.y = pisoY;
        pc.grupo.position.x = cxs + pc.lado * (meiaUtil - pc.tx / 2 - (pc.plana ? 0.02 : 0.35));
        // esculturas: olham reto para a linha imaginária no meio da galeria (perpendicular à parede); quadros rentes à parede
        // ...mas a obra numa QUINA (perto da parede da ponta) olha para o epicentro da sala
        if (!pc.plana) {
          const z0 = interior ? interior.zf : -L, z1 = interior ? interior.zn : 0;
          const naQuina = Math.min(pc.grupo.position.z - z0, z1 - pc.grupo.position.z) < 2.0;
          const ccx = interior ? (interior.xe + interior.xd) / 2 : 0, ccz = (z0 + z1) / 2;
          pc.grupo.rotation.y = naQuina ? Math.atan2(ccx - pc.grupo.position.x, ccz - pc.grupo.position.z) - Math.atan2(-pc.lado, 0) : 0;
        }
      }
      // câmera deitada (INCL a partir da vertical), olhando para a frente: vê as paredes dos dois lados.
      cam.aspect = w / h;
      let alvo: THREE.Vector3;
      if (salasProntas) {
        // uma sala só: a maquete inteira à vista, parada (a distância é a menor em que a sala toda cabe no quadro)
        alvo = new THREE.Vector3(0, 0, caixaFora ? (caixaFora.z0 + caixaFora.z1) / 2 : -L / 2);
        cam.fov = 35; cam.updateProjectionMatrix();
        const meia = caixaFora?.meia ?? salas[0].largura / 2, alto = PAREDE, z0 = caixaFora?.z0 ?? PASSAGEM, z1 = caixaFora?.z1 ?? -L - PASSAGEM;
        const cantos = [-meia, meia].flatMap((x) => [0, alto].flatMap((y) => [z0, z1].map((z) => new THREE.Vector3(x, y, z))));
        cam.clearViewOffset();
        const cabe = (d: number) => {
          const s = Math.sin(vista.incl);
          cam.position.set(d * s * Math.sin(vista.az), d * Math.cos(vista.incl), alvo.z + d * s * Math.cos(vista.az)); cam.up.set(0, 1, 0); cam.lookAt(alvo); cam.updateMatrixWorld();
          let y0 = 1, y1 = -1, ok = true;
          for (const c of cantos) { v.copy(c).project(cam); if (Math.abs(v.x) > 0.97 || v.z >= 1) ok = false; y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
          return ok && y1 - y0 <= 1.94; // cabe na altura depois de centralizada
        };
        let a = 1, b = 400; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (cabe(m)) b = m; else a = m; }
        cabe(b);
        // centraliza a sala no painel (a ponta de perto fica maior que a de longe): desloca o quadro, sem mexer na câmera
        let y0 = 1, y1 = -1; for (const c of cantos) { v.copy(c).project(cam); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
        cam.setViewOffset(w, h, 0, (-(y0 + y1) / 2) * h / 2, w, h);
        transparencia(L, salas[0].largura / 2);
      } else {
        // antes da sala carregar: corredor simples que segue o meio da tela (1 px = 1 px de apostila no meio)
        cam.clearViewOffset();
        const zMeio = naSala(el.getBoundingClientRect().top + h / 2 - topoDoc);
        const DIST = 14;
        cam.fov = (2 * Math.atan((h * M_POR_PX * Math.cos(INCL) / 2) / DIST) * 180) / Math.PI; cam.updateProjectionMatrix();
        alvo = new THREE.Vector3(0, 0, zMeio);
        cam.position.set(0, DIST * Math.cos(INCL), zMeio + DIST * Math.sin(INCL)); cam.up.set(0, 1, 0); cam.lookAt(alvo);
      }
      sol.position.set(alvo.x + 6, 14, alvo.z + 4); sol.target.position.copy(alvo);
      r.render(cena, cam);
      // números presos nas obras
      for (const o of lista.current) {
        const pc = pecas.get(`${o.galeria}#${o.obra}`);
        for (const nn of o.numeros) {
          const d = rotulos.current[`${o.chave}|${nn.n}`]; if (!d) continue;
          if (!pc) { d.style.display = "none"; continue; }
          const g = pc.grupo.children[0] as THREE.Group; // pivô → grupo da obra (pontos gravados no grupo)
          v.set(...nn.p); (g.children[0] as THREE.Object3D).localToWorld(v); v.project(cam);
          const fora = Math.abs(v.x) > 1.05 || Math.abs(v.y) > 1.05;
          d.style.display = fora ? "none" : "grid";
          d.style.transform = `translate(${(v.x * 0.5 + 0.5) * w - 9}px, ${(-v.y * 0.5 + 0.5) * h - 9}px)`;
        }
      }
    };
    passo();
    return () => { vivo = false; cancelAnimationFrame(quadro); r.domElement.removeEventListener("pointerdown", baixo); r.domElement.removeEventListener("pointerup", cima);
      r.domElement.removeEventListener("pointermove", mover); r.domElement.removeEventListener("dblclick", duplo); r.domElement.removeEventListener("pointercancel", soltar); r.dispose(); r.domElement.remove(); };
  }, [chaves, raiz, rolagem, muro, sala]);

  return (
    <div className="pointer-events-none absolute right-0 top-0 hidden h-full w-[460px] lg:block xl:w-[700px]">
      <div ref={caixa} className="pointer-events-auto sticky top-0 h-[calc(100vh-120px)] w-full cursor-grab overflow-hidden rounded-lg bg-cover bg-center active:cursor-grabbing" title="Clique numa obra para abri-la"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}galerias/fundos/fundo-${fundo}.jpg)` }}>
        {obras.flatMap((o) => o.numeros.map((nn) => (
          <div key={`${o.chave}|${nn.n}`} ref={(d) => { rotulos.current[`${o.chave}|${nn.n}`] = d; }} data-fio-num={`${o.chave}|${nn.n}`}
            className="pointer-events-none absolute left-0 top-0 z-10 h-[18px] w-[18px] place-items-center rounded-full border border-white/80 text-[10.5px] font-bold text-white shadow"
            style={{ background: o.cor, display: "none" }}>{nn.n}</div>
        )))}
      </div>
      {aberta && <div className="pointer-events-auto"><ObraTelaCheia galeria={aberta.galeria} obra={aberta.obra} texto={aberta.texto} cor={aberta.cor} numeros={aberta.numeros}
        onNovoNumero={(p) => { const o = aberta; setAberta(null); onNovoNumero(o.chave, p); }} onFechar={() => setAberta(null)} /></div>}
    </div>
  );
}
