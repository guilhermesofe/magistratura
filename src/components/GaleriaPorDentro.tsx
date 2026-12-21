// Prumo — a galeria por dentro, ao lado da apostila: sem maquete, sem plataforma.
// Visual da imagem de referência (sala cinza clara, spots no teto, piso claro com reflexo); anda-se nela em 1ª pessoa.
// Regras (public/galerias/REGRAS.md): obras voltadas para a linha do meio; nas quinas, para o centro da sala;
// peças planas rentes à parede; peças pequenas em vitrine; nada voando.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { carregar, ObraTelaCheia, pecasDaObra, type NumeroNaObra } from "./ObraEm3D";

export interface ObraNoCorredor { chave: string; galeria: string; obra: string; pagina: number; y: number; texto: string; cor: string; numeros: NumeroNaObra[] }

const SANCA = 0.45, SANCA_ALT = 0.35; // rasgo da sanca: largura e altura (m)
const LARG_SANCA = 8, ALT = 4.2, OLHO = 1.6, VAO_SANCA = 4.5; // largura e pé-direito (m), altura dos olhos, espaço por obra em cada parede
const GIRO_FRENTE: Record<string, number> = { "100": Math.PI }; // Moisés: o .glb marca a frente ao contrário
// estilos de sala (uma galeria diferente para cada matéria): sanca (Constitucional) e claraboia (formato mais largo e curto)
export type EstiloSala = "sanca" | "claraboia" | "lisa" | "pilares" | "divisoria" | "janelas" | "vidro";
export const ESTILOS: EstiloSala[] = ["sanca", "claraboia", "lisa", "pilares", "divisoria", "janelas", "vidro"]; // vidro: uma lateral toda de vidro (do chão ao teto) com pilares de concreto; obras só na parede branca // pilares: salão largo, duas fileiras de pilares finos, fitas de luz no teto // lisa: caixa branca, teto liso com spots pequenos
const PORTA_FOLGA = 3; // trecho livre no fim da sala 1, onde fica a porta (só um vão na parede)
const NA_VITRINE = ["700", "900"];

export interface SalaDaGaleria { titulo: string; obras: ObraNoCorredor[]; atual?: boolean; estilo?: EstiloSala; arvore?: string }
/** Constitucional: cada sala tem, bem no meio, uma árvore diferente (na ordem das aulas). */
export const ARVORES_CONSTITUCIONAL = ["/galerias/salas/arvore-1.glb"];
/** Medidas de cada formato de sala: largura e espaço por obra em cada parede. */
const MEDIDAS: Record<EstiloSala, { L: number; VAO: number }> = { sanca: { L: LARG_SANCA, VAO: VAO_SANCA }, claraboia: { L: 10, VAO: 3.6 }, lisa: { L: 9, VAO: 4 }, pilares: { L: 12, VAO: 4 }, divisoria: { L: 10, VAO: 4 }, janelas: { L: 9, VAO: 4.5 }, vidro: { L: 7, VAO: 4 } };
const DIV_VAO = 4; // divisória no meio da sala: largura do vão central (só um buraco, do chão ao teto)
const PILAR = 0.22, PILAR_DA_PAREDE = 2.2; // pilares finos (m) e distância deles até a parede

/** A galeria da matéria por dentro: cada sala é uma apostila do curso, na ordem; uma porta (só um vão) no fim de cada sala leva à seguinte. */
export default function GaleriaPorDentro({ salas: salasIn, onNovoNumero }: {
  salas: SalaDaGaleria[]; onNovoNumero: (chave: string, p: [number, number, number]) => void;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  // uma sala por formato, sem repetir: aulas além dos formatos existentes esperam novos modelos de sala
  const lista = useRef(salasIn); lista.current = salasIn.slice(0, ESTILOS.length);
  const [aberta, setAberta] = useState<ObraNoCorredor | null>(null);
  const [, setCarregando] = useState<Record<number, { t: number; f: number }>>({}); // sala → obras: total e já chegadas
  const chaves = salasIn.map((sa) => (sa.atual ? "*" : "") + sa.obras.map((o) => `${o.galeria}#${o.obra}`).join("|")).join("||");

  useEffect(() => {
    const el = caixa.current!;
    const r = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.shadowMap.enabled = true;
    el.prepend(r.domElement);
    Object.assign(r.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%", outline: "none" });
    r.domElement.tabIndex = 0;

    const cena = new THREE.Scene();
    cena.background = new THREE.Color(0xc9cbcd);
    cena.add(new THREE.HemisphereLight(0xf2f5fa, 0xa0a2a6, 1.0));

    // sala: paredes cinza claras, teto, piso claro e brilhante (reflexo suave)
    const parede = new THREE.MeshStandardMaterial({ color: 0xb4b6b8, roughness: 0.9 });
    const tetoM = new THREE.MeshStandardMaterial({ color: 0xb9bbbd, roughness: 0.95, emissive: 0x6c6e70 }); // teto cinza médio, como na referência
    RectAreaLightUniformsLib.init();
    const PORTA_L = 2.4; // vão de passagem entre as salas: só um buraco, DO CHÃO AO TETO (sem verga, batente ou folha)
    /** Monta uma sala no grupo g (eixo ao longo de -z, entrada em z = 0): piso com reflexo, sanca de ponta a ponta,
     *  teto rebaixado ou CLARABOIA, paredes. portaEsqZ: vão na parede esquerda (z do centro); portaFrente: vão no meio da parede da entrada. */
    // lateral de vidro do chão ao teto, com pilares de concreto, e a paisagem lá fora (panorâmica 4:1 do bosque no outono, 16384 × 4096)
    const paisagem = new THREE.TextureLoader().load("/galerias/salas/paisagem-360-outono.jpg", (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
    const paisagemJanelas = new THREE.TextureLoader().load("/galerias/salas/paisagem-360-fadas.jpg", (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
    const vidraca = (g: THREE.Group, L: number, C: number, H: number) => {
      const concreto = new THREE.MeshStandardMaterial({ color: 0xcfcac2, roughness: 0.95 });
      const caixilho = new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: 0.5, metalness: 0.5 });
      const vidro = new THREE.MeshBasicMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.08, depthWrite: false });
      const x = L / 2 + 0.05;
      for (let z = 0; z >= -C; z -= 4) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, H, 0.5), concreto); p.position.set(x - 0.15, H / 2, Math.max(-C + 0.25, Math.min(-0.25, z))); g.add(p); }
      for (let z = -1; z > -C; z -= 1) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, H, 0.05), caixilho); m.position.set(x, H / 2, z); g.add(m); }
      const v = new THREE.Mesh(new THREE.PlaneGeometry(C, H), vidro); v.rotation.y = -Math.PI / 2; v.position.set(x, H / 2, -C / 2); g.add(v);
      // paisagem 360 de outono em volta da sala: de qualquer ângulo, sem sobra, com chão de verdade lá fora
      const fundo = new THREE.Mesh(new THREE.SphereGeometry(Math.max(60, C), 64, 32), new THREE.MeshBasicMaterial({ map: paisagem, side: THREE.BackSide, fog: false }));
      fundo.scale.x = -1; fundo.position.set(0, 1.6, -C / 2); g.add(fundo);
    };
    const construirSala = (g: THREE.Group, est: EstiloSala, L: number, C: number, portaEsqZ: number | null, portaDirZ: number | null, portaFrente: boolean) => {
      const bx = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; g.add(b); return b; };
      const espelho = new Reflector(new THREE.PlaneGeometry(L, C), { textureWidth: 192, textureHeight: 384, color: 0x8a8b8c } /* baixa resolução = reflexo esfumado */);
      espelho.rotation.x = -Math.PI / 2; espelho.position.set(0, 0, -C / 2); g.add(espelho);
      const veu = new THREE.Mesh(new THREE.PlaneGeometry(L, C), new THREE.MeshStandardMaterial({ color: 0xd4d5d6, roughness: 0.35, transparent: true, opacity: 0.9 }));
      veu.rotation.x = -Math.PI / 2; veu.position.set(0, 0.003, -C / 2); veu.receiveShadow = true; g.add(veu);
      if (est === "vidro") {
        // teto de concreto com trilhos escuros de spots, ao comprido
        const trilho = new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.5 });
        for (const tx of [-L / 6, L / 6]) bx(0.05, 0.05, C - 0.6, tx, ALT + SANCA_ALT - 0.15, -C / 2, trilho);
      } else if (est === "divisoria") {
        // parede no meio da sala, de lado a lado, com um vão grande no centro; teto liso com fitas de luz
        const w = (L - DIV_VAO) / 2, Hh = ALT + SANCA_ALT;
        for (const sx of [-1, 1]) { const d = bx(w, Hh, 0.3, sx * (DIV_VAO / 2 + w / 2), Hh / 2, -C / 2, parede); d.castShadow = true; }
        const fitaM = new THREE.MeshBasicMaterial({ color: 0xfbfdff });
        for (const fx of [-L / 3, L / 3]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, C - 1.5), fitaM); f.position.set(fx, Hh - 0.02, -C / 2); g.add(f); }
      } else if (est === "pilares") {
        // teto liso branco com fitas de luz compridas; duas fileiras de pilares finos, entre as obras
        const fitaM = new THREE.MeshBasicMaterial({ color: 0xfbfdff });
        for (const fx of [-L / 2 + 1.2, -L / 6, L / 6, L / 2 - 1.2]) {
          const f = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, C - 1.5), fitaM); f.position.set(fx, ALT + SANCA_ALT - 0.02, -C / 2); g.add(f);
        }
        const pm = new THREE.MeshStandardMaterial({ color: 0xeceef0, roughness: 0.8 });
        for (const px of [-L / 2 + PILAR_DA_PAREDE, L / 2 - PILAR_DA_PAREDE]) for (let pz = -2; pz > -C + 1; pz -= 4) {
          const pi = bx(PILAR, ALT + SANCA_ALT, PILAR, px, (ALT + SANCA_ALT) / 2, pz, pm); pi.castShadow = true;
        }
      } else if (est === "lisa") {
        // teto liso, com fileiras de spots pequenos embutidos
        const dl = new THREE.MeshBasicMaterial({ color: 0xffffff });
        for (const sx of [-L / 4, L / 4]) for (let zz = -1.5; zz > -C + 0.5; zz -= 2.5) {
          const d = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), dl); d.rotation.x = Math.PI / 2; d.position.set(sx, ALT + SANCA_ALT - 0.01, zz); g.add(d);
        }
      } else if (est === "sanca") bx(L - 2 * SANCA, 0.3, C, 0, ALT + 0.15, -C / 2, tetoM); // teto rebaixado (as laterais dele fecham a sanca)
      else if (est === "claraboia") {
        // CLARABOIA no meio do teto, de ponta a ponta: poço de luz do dia + trilhos de spots nas bordas
        const CL = 2.6, PO = 0.7, lat = (L - 2 * SANCA - CL) / 2;
        for (const sx of [-1, 1]) {
          bx(lat, 0.3, C, sx * (CL / 2 + lat / 2), ALT + 0.15, -C / 2, tetoM);
          bx(0.06, PO, C, sx * (CL / 2 + 0.03), ALT + PO / 2, -C / 2, new THREE.MeshStandardMaterial({ color: 0xeef0f2, roughness: 0.9 })); // paredes do poço
          bx(0.05, 0.05, C - 0.4, sx * (CL / 2 + 0.12), ALT - 0.03, -C / 2, new THREE.MeshStandardMaterial({ color: 0x2a2b2d, roughness: 0.5 })); // trilho
        }
        const ceu = new THREE.Mesh(new THREE.PlaneGeometry(CL, C), new THREE.MeshBasicMaterial({ color: 0xeef6ff }));
        ceu.rotation.x = Math.PI / 2; ceu.position.set(0, ALT + PO, -C / 2); g.add(ceu);
      }
      bx(L, 0.1, C, 0, ALT + SANCA_ALT + 0.05, -C / 2, est === "vidro" ? new THREE.MeshStandardMaterial({ color: 0xa8a39b, roughness: 0.95, emissive: 0x504c46 }) : est === "lisa" || est === "pilares" || est === "divisoria" || est === "janelas" ? new THREE.MeshStandardMaterial({ color: 0xe4e6e8, emissive: 0x9a9c9e, roughness: 0.9 }) : tetoM); // fundo da sanca (na lisa: teto branco)
      const H = ALT + SANCA_ALT;
      // parede direita inteira; esquerda com vão (se houver)
      for (const [lado, pz] of [[-1, portaEsqZ], [1, portaDirZ]] as [number, number | null][]) {
        const xp = lado * (L / 2 + 0.05);
        // janelas: as paredes laterais têm claraboias redondas (buracos para fora, a paisagem 360 aparece por eles)
        const furos = est !== "janelas" ? [] : (() => { const f: number[] = []; for (let zz = -2; zz > -C + 1; zz -= 4.5)
          if (!(lado < 0 && pz !== null && Math.abs(zz - pz) < PORTA_L / 2 + 0.6)) f.push(zz); return f; })();
        const bxp = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
          const za = z + d / 2, zb = z - d / 2, dentro = furos.filter((f) => f < za - 0.5 && f > zb + 0.5);
          if (!dentro.length) return bx(w, h, d, x, y, z, m);
          const sh = new THREE.Shape(); sh.moveTo(zb, 0); sh.lineTo(za, 0); sh.lineTo(za, h); sh.lineTo(zb, h); sh.closePath();
          for (const f of dentro) { const c = new THREE.Path(); c.absarc(f, 2.6, 0.4, 0, Math.PI * 2, true); sh.holes.push(c); }
          const geo = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false, curveSegments: 40 });
          const me = new THREE.Mesh(geo, m); me.rotation.y = -Math.PI / 2; me.position.set(x + w / 2, 0, 0); me.receiveShadow = true; g.add(me);
          for (const f of dentro) { // aro escuro em volta de cada claraboia
            const aro = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 10, 48), new THREE.MeshStandardMaterial({ color: 0x55585c, roughness: 0.5, metalness: 0.4 }));
            aro.rotation.y = Math.PI / 2; aro.position.set(x - Math.sign(x) * 0.06, 2.6, f); g.add(aro); }
        };
        if (est === "vidro" && lado > 0) { vidraca(g, L, C, H); continue; } // vidro na lateral direita (à esquerda ficam a porta e as obras)
        if (pz === null) { bxp(0.1, H, C, xp, H / 2, -C / 2, parede); continue; }
        const z1 = pz + PORTA_L / 2, z2 = pz - PORTA_L / 2;
        bxp(0.1, H, -z1, xp, H / 2, z1 / 2, parede); // da entrada até a porta (só um vão, do chão ao teto)
        bxp(0.1, H, z2 + C, xp, H / 2, (z2 - C) / 2, parede); // da porta até o fundo
      }
      if (est !== "janelas") bx(L, H, 0.1, 0, H / 2, -C - 0.05, parede); // parede do fundo
      else {
        // fundo: mureta baixa + faixa de vidro de lado a lado, com montantes; lá fora, céu claro
        bx(L, 0.9, 0.15, 0, 0.45, -C - 0.05, parede);
        bx(L, 0.25, 0.15, 0, H - 0.125, -C - 0.05, parede);
        const caixilho = new THREE.MeshStandardMaterial({ color: 0x9a9da0, roughness: 0.5, metalness: 0.4 });
        for (let k = 0; k <= 6; k++) bx(0.06, H - 1.15, 0.12, -L / 2 + (k * L) / 6, 0.9 + (H - 1.15) / 2, -C - 0.05, caixilho);
        bx(L, 0.05, 0.12, 0, 2.2, -C - 0.05, caixilho);
        // paisagem 360 (bosque das fadas) em volta da sala: de qualquer ângulo, sem sobra, com chão de verdade lá fora
        const esf = new THREE.Mesh(new THREE.SphereGeometry(60, 64, 32), new THREE.MeshBasicMaterial({ map: paisagemJanelas, side: THREE.BackSide, fog: false }));
        esf.scale.x = -1; esf.position.set(0, 1.6, -C / 2); g.add(esf);
      }
      if (!portaFrente) bx(L, H, 0.1, 0, H / 2, 0.05, parede);
      else {
        const w = (L - PORTA_L) / 2;
        for (const sx of [-1, 1]) bx(w, H, 0.1, sx * (PORTA_L / 2 + w / 2), H / 2, 0.05, parede);
      }
      // LUZ PADRÃO (igual em todas as salas e corredores): luz de área que lava cada parede de cima para baixo
      for (const lado of [-1, 1]) {
        if (est === "sanca" || est === "claraboia") { // fita de luz escondida no rasgo da sanca
          const fita = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, C), new THREE.MeshBasicMaterial({ color: 0xf7f9ff }));
          fita.position.set(lado * (L / 2 - SANCA * 0.7), H - 0.02, -C / 2); g.add(fita);
        }
        const ra = new THREE.RectAreaLight(0xf4f7ff, 6, C, SANCA * 0.8);
        ra.position.set(lado * (L / 2 - SANCA / 2), H - 0.05, -C / 2); ra.lookAt(lado * (L / 2 - SANCA / 2), 0, -C / 2);
        ra.rotateZ(Math.PI / 2); g.add(ra);
      }
      return espelho;
    };
    // salas em sequência: a 1ª na origem; no fundo de cada uma, SEMPRE uma saída à esquerda (só um vão), que dá no
    // VÃO DO CENTRO da parede de entrada da sala seguinte (ela vira à esquerda). Se a sala seguinte fosse bater numa
    // sala já feita, um corredor liso (com uma curva) afasta as duas.
    type Sala = { tronco?: THREE.Vector2; espelho: Reflector; g: THREE.Group; est: EstiloSala; L: number; VAO: number; C: number; pe: number | null; pd: number | null; frente: boolean; ordem: ObraNoCorredor[]; atual: boolean };
    const salas: Sala[] = [];
    const corredores: { g: THREE.Group; len: number }[] = [];
    const caixaDe = (g: THREE.Group, L: number, C: number) => {
      g.updateWorldMatrix(true, false); const bb = new THREE.Box3();
      for (const [x, z] of [[-L / 2 - 0.1, 0.1], [L / 2 + 0.1, 0.1], [-L / 2 - 0.1, -C - 0.1], [L / 2 + 0.1, -C - 0.1]]) bb.expandByPoint(g.localToWorld(new THREE.Vector3(x, 0, z)));
      return bb.expandByVector(new THREE.Vector3(-0.15, 0, -0.15)); // só no chão (x, z)
    };
    const ocupadas: THREE.Box3[] = [];
    const construirCorredor = (g: THREE.Group, len: number) => {
      // corredor: entra em z = 0, segue até -len; a saída fica na lateral direita, no fim
      const W = PORTA_L, H = ALT + SANCA_ALT;
      const bx = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
        const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; g.add(b); };
      // mesmíssima arquitetura das salas: piso com reflexo esfumado + véu, mesmas paredes e teto; sem holofotes
      const espelho = new Reflector(new THREE.PlaneGeometry(W + 0.2, len), { textureWidth: 192, textureHeight: 384, color: 0x8a8b8c } /* piso padrão */);
      espelho.rotation.x = -Math.PI / 2; espelho.position.set(0, 0, -len / 2); g.add(espelho);
      const veu = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.2, len), new THREE.MeshStandardMaterial({ color: 0xd4d5d6, roughness: 0.35, transparent: true, opacity: 0.9 }));
      veu.rotation.x = -Math.PI / 2; veu.position.set(0, 0.003, -len / 2); g.add(veu);
      bx(W + 0.2, 0.1, len, 0, H + 0.05, -len / 2, tetoM); // fundo da sanca
      bx(W + 0.2 - 2 * SANCA, 0.3, len, 0, ALT + 0.15, -len / 2, tetoM); // teto rebaixado: as laterais formam a sanca
      for (const lado of [-1, 1]) { // fita de luz escondida na sanca, de ponta a ponta, lavando a parede
        const fita = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, len), new THREE.MeshBasicMaterial({ color: 0xf7f9ff }));
        fita.position.set(lado * (W / 2 - SANCA * 0.7), H - 0.02, -len / 2); g.add(fita);
        const ra = new THREE.RectAreaLight(0xf4f7ff, 6, len, SANCA * 0.8);
        ra.position.set(lado * (W / 2 - SANCA / 2), H - 0.05, -len / 2); ra.lookAt(lado * (W / 2 - SANCA / 2), 0, -len / 2); ra.rotateZ(Math.PI / 2); g.add(ra);
      }
      bx(0.1, H, len, -W / 2 - 0.05, H / 2, -len / 2, parede);
      bx(0.1, H, len - W, W / 2 + 0.05, H / 2, -(len - W) / 2, parede);
      bx(W + 0.2, H, 0.1, 0, H / 2, -len - 0.05, parede);
    };
    /** Árvore bem no meio da sala: tão alta que quase encosta no teto (nuvem de pontos, cor por ponto). */
    const plantarArvore = (sa: Sala, url: string) => {
      const teto = (sa.est === "sanca" ? ALT : ALT + SANCA_ALT) - 0.12; // sob o teto rebaixado, quando houver
      new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url).then((gl) => {
        if (!vivo) return;
        const arv = gl.scene, bb = new THREE.Box3().setFromObject(arv), tam = bb.getSize(new THREE.Vector3());
        const k = teto / tam.y;
        // tronco: o meio dos pontos mais baixos
        const base = new THREE.Vector3(); let n = 0; const v = new THREE.Vector3();
        arv.updateMatrixWorld(true);
        arv.traverse((o) => { const pts = o as THREE.Points; if (!pts.isPoints) return;
          const a = pts.geometry.getAttribute("position");
          for (let j = 0; j < a.count; j += 7) { v.fromBufferAttribute(a, j).applyMatrix4(pts.matrixWorld); if (v.y < bb.min.y + tam.y * 0.04) { base.add(v); n++; } }
          const m = pts.material as THREE.PointsMaterial; m.size = 0.018; m.sizeAttenuation = true; });
        if (n) base.divideScalar(n); else bb.getCenter(base);
        const g = new THREE.Group(); g.add(arv); arv.position.set(-base.x, -bb.min.y, -base.z); g.scale.setScalar(k);
        g.position.set(0, 0, -sa.C / 2); sa.g.add(g);
        sa.tronco = new THREE.Vector2(0, -sa.C / 2);
      }).catch(() => {});
    };
    const abrirSala = (i: number) => {
      const sa = lista.current[i];
      const est = sa.estilo ?? ESTILOS[i % ESTILOS.length], { L, VAO } = MEDIDAS[est];
      const ordem = [...sa.obras].sort((a, b) => a.pagina - b.pagina || a.y - b.y);
      const C = (est === "vidro" ? Math.max(9, ordem.length) /* a de vidro é sempre longa */ : Math.max(2, Math.ceil(ordem.length / 2))) * VAO + 4 + PORTA_FOLGA;
      const ultima = i === lista.current.length - 1, ant = salas[i - 1];
      const g = new THREE.Group();
      if (!ant) cena.add(g);
      else {
        {
          // corredor: sai à esquerda, anda até afastar e vira à direita; a sala segue na direção da anterior
          // (vai alongando o corredor até nem ele nem a sala baterem em nada)
          let len = L / 2 + PORTA_L / 2 + 0.15; // o mais curto possível
          const cg = new THREE.Group(); cg.position.set(-ant.L / 2 - 0.1, 0, ant.pe!); cg.rotation.y = Math.PI / 2; ant.g.add(cg);
          for (let t = 0; t < 40; t++, len += 1.5) {
            g.position.set(PORTA_L / 2 + 0.1, 0, -len + PORTA_L / 2); g.rotation.y = -Math.PI / 2; cg.add(g);
            const bs = [caixaDe(g, L, C), caixaDe(cg, PORTA_L, len)];
            cg.remove(g);
            if (!ocupadas.some((o) => bs.some((b) => o.intersectsBox(b)))) break;
          }
          construirCorredor(cg, len); corredores.push({ g: cg, len }); ocupadas.push(caixaDe(cg, PORTA_L, len));
          cg.add(g);
        }
      }
      const pe = ultima ? null : -C + PORTA_L / 2 + 0.8;
      const espelho = construirSala(g, est, L, C, pe, null, !!ant);
      // a saída desta sala já nasce em PENUMBRA (o corredor sem luz): vê-se o escuro antes de chegar nela;
      // quando a sala seguinte (e o corredor) ficam prontos, a penumbra se desfaz devagar
      if (pe !== null) {
        // corredor MAL ILUMINADO: piso, paredes e teto aparecem apagados e vão escurecendo para dentro
        const H = ALT + SANCA_ALT, F = 4; // fundo da penumbra (m)
        const escuro = new THREE.Group(); escuro.position.set(-L / 2 - 0.1, 0, pe); escuro.rotation.y = Math.PI / 2; g.add(escuro);
        const pl = (w: number, h: number, x: number, y: number, z: number, rx: number, ry: number, base: number) => {
          const geo = new THREE.PlaneGeometry(w, h, 12, 12), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 1, side: THREE.DoubleSide }));
          m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.updateMatrix();
          // cor por vértice: vai apagando com a profundidade (boca do vão = cor da sala sem luz; fundo = quase preto)
          const pos = geo.getAttribute("position"), cores = new Float32Array(pos.count * 3), v = new THREE.Vector3(), c0 = new THREE.Color(base);
          for (let j = 0; j < pos.count; j++) { v.fromBufferAttribute(pos, j).applyMatrix4(m.matrix); const t = Math.min(1, -v.z / F), k = Math.pow(1 - t, 1.5) * 0.5 + 0.03;
            cores[j * 3] = c0.r * k; cores[j * 3 + 1] = c0.g * k; cores[j * 3 + 2] = c0.b * k; }
          geo.setAttribute("color", new THREE.BufferAttribute(cores, 3)); escuro.add(m); };
        pl(PORTA_L, F, 0, 0.004, -F / 2, -Math.PI / 2, 0, 0x8c8e91);                 // piso (o mesmo cinza claro, sem luz)
        pl(F, H, -PORTA_L / 2, H / 2, -F / 2, 0, Math.PI / 2, 0x9a9c9f);             // parede
        pl(F, H, PORTA_L / 2, H / 2, -F / 2, 0, -Math.PI / 2, 0x9a9c9f);             // parede
        pl(PORTA_L, F, 0, H, -F / 2, Math.PI / 2, 0, 0x76787b);                      // teto
        const fim = new THREE.Mesh(new THREE.PlaneGeometry(PORTA_L, H), new THREE.MeshBasicMaterial({ color: 0x050506, transparent: true, opacity: 1 }));
        fim.position.set(0, H / 2, -F); escuro.add(fim);                             // lá no fundo, escuro
        escuros.set(i + 1, escuro);
      }
      ocupadas.push(caixaDe(g, L, C));
      const nova: Sala = { espelho, g, est, L, VAO, C, pe, pd: null, frente: !!ant, ordem, atual: !!sa.atual };
      salas.push(nova); g.updateWorldMatrix(true, true);
      if (sa.arvore) plantarArvore(nova, sa.arvore);
      carregarObras(nova, i);
    };
    /** Onde se pode andar: dentro de uma das salas ou no vão de uma porta (contas no sistema de cada sala). */
    const tmp = new THREE.Vector3();
    const pode = (x: number, z: number) => salas.some(({ g, L, C, pe, pd, est, frente, tronco }) => {
      if (!g.visible) return false; // sala ainda carregando: não entra
      const m = 0.4;
      tmp.set(x, 0, z); g.worldToLocal(tmp);
      if (tronco && Math.hypot(tmp.x - tronco.x, tmp.z - tronco.y) < 0.6) return false; // não atravessa o tronco
      if (est === "pilares" && Math.abs(Math.abs(tmp.x) - (L / 2 - PILAR_DA_PAREDE)) < 0.35 && tmp.z < -1.6 && ((-tmp.z - 2 + 0.35) % 4) < 0.7) return false; // não atravessa pilar
      if (est === "divisoria" && Math.abs(tmp.z + C / 2) < 0.5 && Math.abs(tmp.x) > DIV_VAO / 2 - 0.35) return false; // só passa pelo vão
      if (Math.abs(tmp.x) < L / 2 - m && tmp.z < -m && tmp.z > -C + m) return true;
      const noVao = (pz: number | null, lado: number) => pz !== null && Math.abs(tmp.z - pz) < PORTA_L / 2 - m && tmp.x * lado >= L / 2 - 0.5 && tmp.x * lado <= L / 2 + 0.3;
      return noVao(pe, -1) || noVao(pd, 1) || (frente && Math.abs(tmp.x) < PORTA_L / 2 - m && tmp.z > -0.6 && tmp.z < 0.4);
    }) || corredores.some(({ g, len }) => {
      if (!g.visible) return false;
      tmp.set(x, 0, z); g.worldToLocal(tmp);
      if (Math.abs(tmp.x) < PORTA_L / 2 - 0.35 && tmp.z < 0.4 && tmp.z > -len + 0.35) return true;
      return tmp.x >= 0 && tmp.x <= PORTA_L / 2 + 0.6 && tmp.z < -len + PORTA_L - 0.4 && tmp.z > -len + 0.4;
    });

    // spot embutido no teto (aro de metal + luz) para cada obra
    const aro = new THREE.MeshStandardMaterial({ color: 0x8c8f92, metalness: 0.8, roughness: 0.3 });
    const luz = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const spot = (sala: THREE.Group, x: number, z: number, alvo: THREE.Vector3, sombra: boolean) => {
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 24), aro); a.position.set(x, ALT + SANCA_ALT - 0.005, z); sala.add(a);
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), luz); l.rotation.x = Math.PI / 2; l.position.set(x, ALT + SANCA_ALT - 0.02, z); sala.add(l);
      const s = new THREE.SpotLight(0xf6f8ff, 100, 10, Math.PI / 4.2, 1.0, 1.6); /* branco neutro; penumbra total: arco suave na parede, sem borda */ s.position.set(x, ALT + SANCA_ALT - 0.05, z); s.target.position.copy(alvo);
      s.castShadow = sombra; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; sala.add(s, s.target);
    };

    // obras: alternando as paredes, na ordem da apostila
    const alvos: THREE.Object3D[] = [];
    let pronto = false;
    const escuros = new Map<number, THREE.Group>(); // sala → a penumbra no vão que leva a ela
    const sumindo: THREE.Group[] = []; // depois da abertura, cada sala nova é preparada em segundo plano
    let vivo = true;
    function carregarObras({ g: sala, L: LARG, VAO, C: COMP, ordem, atual, est }: Sala, i: number) {
    // a sala (e o corredor até ela) só aparece inteira quando todas as obras chegaram; até lá, barra de carregamento
    const corr = corredores.find((c) => c.g === sala.parent)?.g; // o corredor que leva a ela (se houver)
    const ver = (v: boolean) => { sala.visible = v; if (corr) corr.visible = v; };
    // sem travar: prepara os materiais e as luzes da sala nova em segundo plano (compileAsync) e só então mostra
    const mostrar = () => {
      if (!pronto) { ver(true); const e = escuros.get(i); e?.parent?.remove(e); return; } // salas da abertura: aparecem junto com o resto, sem penumbra
      if (paisagem.image) r.initTexture(paisagem); // a foto grande da janela sobe para a placa antes de aparecer
      ver(true); const preparo = r.compileAsync(cena, cam); ver(false);
      const abre = () => { if (!vivo) return; ver(true); const e = escuros.get(i); if (e) sumindo.push(e); };
      preparo.then(abre).catch(abre);
    };
    if (pronto) ver(false); else if (i > 0 && ordem.length) ver(false);
    let feitas = 0;
    if (!ordem.length) mostrar(); // sala vazia
    if (ordem.length) setCarregando((c) => ({ ...c, [i]: { t: ordem.length, f: 0 } }));
    ordem.forEach((o, idx) => {
      const so1 = est === "vidro"; // sala de vidro: todas as obras na parede branca da esquerda (a direita é vidro)
      const lado = so1 ? -1 : idx % 2 ? 1 : -1, z = -2 - VAO / 2 - (so1 ? idx : Math.floor(idx / 2)) * VAO;
      carregar(o.galeria).then((g) => {
        if (!vivo) return;
        const { grupo, vazio, giro } = pecasDaObra(g, o.obra);
        if (vazio) return;
        const bb = new THREE.Box3().setFromObject(grupo), c = bb.getCenter(new THREE.Vector3());
        grupo.position.set(-c.x, -bb.min.y, -c.z);
        const pivo = new THREE.Group(); pivo.add(grupo);
        pivo.rotation.y = lado * -Math.PI / 2 - giro + (GIRO_FRENTE[o.obra] ?? 0); // de frente para a linha do meio
        let tam = new THREE.Box3().setFromObject(pivo).getSize(new THREE.Vector3());
        const fina = Math.min(tam.x, tam.z) < 0.2 * Math.max(tam.x, tam.y, tam.z);
        if (fina && tam.z < tam.x) { pivo.rotation.y += -lado * Math.PI / 2; tam = new THREE.Box3().setFromObject(pivo).getSize(new THREE.Vector3()); }
        const plana = fina || /tela|moldura/i.test(grupo.children.map((ch) => ch.name).join(" "));
        const suporte = new THREE.Group(); suporte.add(pivo);
        const pequena = NA_VITRINE.includes(o.obra);
        if (pequena) {
          // peça pequena: deitada numa vitrine (base clara + vidro), nunca voando na parede
          const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.95, Math.max(0.9, tam.z + 0.2)), new THREE.MeshStandardMaterial({ color: 0xe8e8e8, roughness: 0.6 }));
          base.position.y = 0.475; base.castShadow = base.receiveShadow = true; suporte.add(base);
          const vidro = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, Math.max(0.9, tam.z + 0.2)), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.05, transparent: true, opacity: 0.25 }));
          vidro.position.y = 0.95 + 0.175; suporte.add(vidro);
          pivo.rotation.z = lado * Math.PI / 2; const bp = new THREE.Box3().setFromObject(pivo);
          pivo.position.set(-(bp.min.x + bp.max.x) / 2, 0.97 - bp.min.y, 0);
          tam = new THREE.Vector3(0.7, 1.3, 1);
        }
        const x = lado * (LARG / 2 - tam.x / 2 - (plana && !pequena ? 0.03 : 0.6));
        suporte.position.set(x, plana && !pequena ? Math.max(0.3, OLHO - tam.y / 2) : 0, z);
        // nas quinas (primeira e última obra de cada parede): voltada para o centro da sala
        const quina = idx < 2 || idx >= ordem.length - 2;
        if (!plana && quina && ordem.length > 2) suporte.rotation.y = Math.atan2(0 - x, -COMP / 2 - z) - Math.atan2(-lado, 0);
        // luz própria da obra: a textura brilha um pouco, para a sombra da moldura (ou da própria peça) não escurecer a obra
        // só nas obras que escurecem (quadro com moldura que faz sombra); esculturas não ganham brilho (pedido do usuário)
        const brilho = plana ? 0.45 : 0;
        if (brilho) pivo.traverse((m) => { const ms = m as THREE.Mesh; if (!ms.isMesh) return;
          const novos = ([] as THREE.Material[]).concat(ms.material).map((mt) => { const c = mt.clone() as THREE.MeshStandardMaterial;
            if (c.emissive) { c.emissive = new THREE.Color(0xffffff); c.emissiveMap = c.map ?? null; c.emissiveIntensity = c.map ? brilho : brilho * 0.4; } return c; });
          ms.material = Array.isArray(ms.material) ? novos : novos[0]; });
        suporte.traverse((m) => { const ms = m as THREE.Mesh; if (ms.isMesh) { ms.castShadow = true; ms.receiveShadow = true; ms.userData.chave = `${o.galeria}#${o.obra}`; } });
        sala.add(suporte); alvos.push(suporte);
        spot(sala, lado * (LARG / 2 - SANCA * 0.45), z, new THREE.Vector3(lado * LARG / 2, 1.4, z) /* mira a parede: o arco de luz nasce no alto e desce, como na imagem */, atual /* sombra só na sala da apostila aberta (mais leve) */);
      }).catch(() => {}).finally(() => {
        if (!vivo) return;
        feitas++; if (feitas === ordem.length) mostrar();
        setCarregando((c) => { const r = { ...c }; if (feitas < ordem.length) r[i] = { t: ordem.length, f: feitas }; else delete r[i]; return r; });
      });
    });
    }
    // abre as salas até a da apostila aberta; as seguintes só abrem quando você chega na saída da última aberta
    const ate = Math.max(0, lista.current.findIndex((x) => x.atual));
    for (let i = 0; i <= ate; i++) abrirSala(i);

    // câmera em 1ª pessoa na entrada, olhando para o fundo da sala
    const cam = new THREE.PerspectiveCamera(62, 1, 0.05, 200);
    const pos = new THREE.Vector3(0, OLHO, -1);
    let yaw = 0, pitch = 0;
    { // começa na entrada da sala da apostila aberta, olhando para o fundo dela
      const sa = salas.find((x) => x.atual) ?? salas[0];
      if (sa) { pos.copy(sa.g.localToWorld(new THREE.Vector3(0, OLHO, -1)));
        const q = sa.g.getWorldQuaternion(new THREE.Quaternion()); yaw = new THREE.Euler().setFromQuaternion(q, "YXZ").y; }
    }
    (window as unknown as { __irPara?: (x: number, z: number, y: number, h?: number, p?: number) => void }).__irPara = (x, z, y, h = OLHO, p = 0) => { pos.set(x, h, z); yaw = y; pitch = p; }; /* só para testes */
    (window as unknown as { __mapa?: () => unknown }).__mapa = () => ({ salas: salas.map((s) => { const b = caixaDe(s.g, s.L, s.C); return { est: s.est, x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }; }), corr: corredores.map((c) => { const b = caixaDe(c.g, PORTA_L, c.len); return { x0: b.min.x, x1: b.max.x, z0: b.min.z, z1: b.max.z }; }) }); /* só para testes */
    const teclas = new Set<string>();
    const baixa = (e: KeyboardEvent) => { if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase())) { teclas.add(e.key.toLowerCase()); e.preventDefault(); e.stopPropagation(); } };
    const solta = (e: KeyboardEvent) => teclas.delete(e.key.toLowerCase());
    r.domElement.addEventListener("keydown", baixa); r.domElement.addEventListener("keyup", solta);
    r.domElement.addEventListener("blur", () => teclas.clear());
    // cursor sobre a galeria: as setas andam/viram na galeria; fora dela, voltam a ser da apostila
    r.domElement.addEventListener("pointerenter", () => r.domElement.focus({ preventScroll: true }));
    r.domElement.addEventListener("pointerleave", () => { if (!arrastando()) r.domElement.blur(); });

    // arrastar: olha em volta; clique curto numa obra: abre
    let arr: { x: number; y: number } | null = null, ini: { x: number; y: number } | null = null;
    const arrastando = () => arr !== null;
    const ray = new THREE.Raycaster();
    const pdown = (e: PointerEvent) => { r.domElement.focus(); arr = ini = { x: e.clientX, y: e.clientY }; r.domElement.setPointerCapture(e.pointerId); };
    const pmove = (e: PointerEvent) => { if (!arr) return; yaw -= (e.clientX - arr.x) * 0.005; pitch = Math.max(-1.2, Math.min(1.2, pitch - (e.clientY - arr.y) * 0.005)); arr = { x: e.clientX, y: e.clientY }; };
    const pup = (e: PointerEvent) => {
      arr = null; if (!ini || Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 5) return;
      const b = r.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      const ch = ray.intersectObjects(alvos, true)[0]?.object.userData.chave as string | undefined;
      const o = ch && lista.current.flatMap((sa) => sa.obras).find((x) => `${x.galeria}#${x.obra}` === ch);
      if (o) setAberta(o);
    };
    r.domElement.addEventListener("pointerdown", pdown); r.domElement.addEventListener("pointermove", pmove); r.domElement.addEventListener("pointerup", pup);

    const ajustar = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); };
    const ro = new ResizeObserver(ajustar); ro.observe(el); ajustar();
    let quadro = 0, antes = performance.now();
    const passo = () => {
      quadro = requestAnimationFrame(passo);
      const agora = performance.now(), dt = Math.min(0.05, (agora - antes) / 1000); antes = agora;
      const f = (teclas.has("w") || teclas.has("arrowup") ? 1 : 0) - (teclas.has("s") || teclas.has("arrowdown") ? 1 : 0);
      const l = (teclas.has("d") ? 1 : 0) - (teclas.has("a") ? 1 : 0);
      yaw += ((teclas.has("arrowleft") ? 1 : 0) - (teclas.has("arrowright") ? 1 : 0)) * 1.6 * dt;
      const v = 2.2 * dt;
      const nx = pos.x + (-Math.sin(yaw) * f + Math.cos(yaw) * l) * v, nz = pos.z + (-Math.cos(yaw) * f - Math.sin(yaw) * l) * v;
      if (pode(nx, pos.z)) pos.x = nx; if (pode(pos.x, nz)) pos.z = nz; // não atravessa parede; passa pela porta
      // entrou no vão da saída (o começo do corredor): só então a sala seguinte começa a carregar
      const ult = salas[salas.length - 1];
      if (ult && ult.pe !== null && salas.length < lista.current.length) {
        tmp.set(pos.x, 0, pos.z); ult.g.worldToLocal(tmp);
        if (Math.abs(tmp.z - ult.pe) < PORTA_L / 2 && tmp.x < -ult.L / 2 + 0.3) abrirSala(salas.length);
      }
      for (let k = sumindo.length - 1; k >= 0; k--) { // o escuro do vão se desfaz em ~0,8 s
        const e = sumindo[k]; let op = 0;
        e.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; if (m) { m.opacity = Math.max(0, m.opacity - dt / 0.8); op = m.opacity; } });
        if (op <= 0) { e.parent?.remove(e); sumindo.splice(k, 1); }
      }
      // piso que reflete: só na sala onde você está e nas vizinhas (as outras não redesenham a cena à toa)
      const aqui = salas.findIndex(({ g, L, C }) => { tmp.set(pos.x, 0, pos.z); g.worldToLocal(tmp); return Math.abs(tmp.x) < L / 2 + 0.5 && tmp.z < 0.5 && tmp.z > -C - 0.5; });
      if (aqui >= 0) salas.forEach((sa, j) => { sa.espelho.visible = Math.abs(j - aqui) <= 1; });
      cam.position.copy(pos); cam.rotation.set(pitch, yaw, 0, "YXZ");
      r.render(cena, cam);
    };
    pronto = true;
    passo();
    return () => { vivo = false; cancelAnimationFrame(quadro); ro.disconnect(); r.dispose(); r.domElement.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaves]);

  return (
    <div className="h-full w-full" data-galeria>
      <div ref={caixa} className="relative h-full w-full overflow-hidden rounded-lg">
        <div className="pointer-events-none absolute bottom-2 left-2 z-10 rounded bg-black/45 px-2 py-1 text-[11.5px] text-white/90">
          Clique e arraste para olhar · W A S D ou setas para andar · clique numa obra para abrir
        </div>
      </div>
      {aberta && <div className="pointer-events-auto"><ObraTelaCheia galeria={aberta.galeria} obra={aberta.obra} texto={aberta.texto} cor={aberta.cor} numeros={aberta.numeros}
        onNovoNumero={(p) => { const o = aberta; setAberta(null); onNovoNumero(o.chave, p); }} onFechar={() => setAberta(null)} /></div>}
    </div>
  );
}
