// A prancheta das provas: todo teste (jogos + questões reais) é feito sobre esta prancheta,
// segurada na posição normal de leitura — de frente, a folha ocupando a vista, o prendedor em cima.
// O conteúdo (React) é desenhado por cima da folha do modelo, no retângulo que ela ocupa na tela.
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const MODELO = "/modelos/jogos/clipboard-novo.glb";
// a folha, em frações da prancha (x da esquerda; y de baixo para cima): fica abaixo do prendedor
const FOLHA = { x0: 0.12, x1: 0.88, y0: 0.05, y1: 0.84 };

export default function Prancheta({ children, onFechar }: { children: ReactNode; onFechar?: () => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [folha, setFolha] = useState<number[][] | null>(null); // 4 cantos na tela: sup-esq, sup-dir, inf-esq, inf-dir

  useEffect(() => {
    const el = caixa.current!;
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2));
    r.outputColorSpace = THREE.SRGBColorSpace;
    el.prepend(r.domElement);
    Object.assign(r.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });

    const cena = new THREE.Scene();
    cena.add(new THREE.HemisphereLight(0xffffff, 0x8a7a66, 1.6));
    const sol = new THREE.DirectionalLight(0xffffff, 1.4); sol.position.set(0.4, 1, 1.5); cena.add(sol);
    const cam = new THREE.PerspectiveCamera(30, 1, 0.01, 50);
    const grupo = new THREE.Group(); cena.add(grupo);
    let folhaBox: THREE.Box3 | null = null, zFolha = 0, vivo = true, quadro = 0;

    new GLTFLoader().loadAsync(MODELO).then((g) => {
      if (!vivo) return;
      const m = g.scene; m.updateMatrixWorld(true);
      // todos os vértices em coordenadas do mundo
      const pts: THREE.Vector3[] = [];
      m.traverse((o) => {
        const ms = o as THREE.Mesh; if (!ms.isMesh) return;
        const pos = ms.geometry.attributes.position, passo = Math.max(1, Math.floor(pos.count / 20000));
        for (let k = 0; k < pos.count; k += passo) pts.push(new THREE.Vector3().fromBufferAttribute(pos, k).applyMatrix4(ms.matrixWorld));
      });
      const bb = new THREE.Box3().setFromPoints(pts), tam = bb.getSize(new THREE.Vector3()), cp = bb.getCenter(new THREE.Vector3());
      const eixos = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
      const t = [tam.x, tam.y, tam.z], iN = t.indexOf(Math.min(...t));
      // o prendedor é o que sobressai da prancha: os vértices mais altos ao longo da normal
      const alto = pts.filter((v) => v.getComponent(iN) > bb.min.getComponent(iN) + 0.55 * t[iN]);
      const pm = alto.reduce((a, v) => a.add(v), new THREE.Vector3()).divideScalar(Math.max(1, alto.length));
      const frente = eixos[iN].clone(); // o prendedor fica do lado de quem lê
      if (alto.length < pts.length * 0.5 && (pm.getComponent(iN) - cp.getComponent(iN)) < 0) frente.negate();
      const d = pm.clone().sub(cp);
      const planos = [0, 1, 2].filter((i) => i !== iN);
      const ia = planos.sort((x, y) => t[y] - t[x])[0]; // "para cima" = eixo longo da prancha, no sentido do prendedor
      const cima = eixos[ia].clone().multiplyScalar(Math.sign(d.getComponent(ia)) || 1);
      const lado = new THREE.Vector3().crossVectors(cima, frente);
      const base = new THREE.Matrix4().makeBasis(lado, cima, frente).invert();
      m.applyMatrix4(base); m.position.sub(cp.clone().applyMatrix4(base));
      grupo.add(m);
      const bt = new THREE.Box3().setFromObject(grupo).getSize(new THREE.Vector3());
      grupo.scale.setScalar(1 / bt.y); // prancheta com 1 unidade de altura
      grupo.position.y = -0.02;
      grupo.updateMatrixWorld(true);
      const sem = grupo.matrixWorld.clone().invert();
      folhaBox = new THREE.Box3().setFromObject(grupo).applyMatrix4(sem);
      { const zs: number[] = []; const fb = folhaBox; m.traverse((o) => { const ms = o as THREE.Mesh; if (!ms.isMesh) return; ms.updateMatrixWorld(true);
          const pos = ms.geometry.attributes.position, mm = sem.clone().multiply(ms.matrixWorld);
          for (let k = 0; k < pos.count; k += Math.max(1, Math.floor(pos.count / 5000))) { const v = new THREE.Vector3().fromBufferAttribute(pos, k).applyMatrix4(mm);
            if (Math.abs(v.x - (fb.min.x + fb.max.x) / 2) < (fb.max.x - fb.min.x) * 0.3 && Math.abs(v.y - (fb.min.y + fb.max.y) / 2) < (fb.max.y - fb.min.y) * 0.3) zs.push(v.z); } });
        zFolha = zs.length ? Math.max(...zs) : fb.max.z; }
      ajustar();
    });

    const ajustar = () => {
      const w = el.clientWidth, h = el.clientHeight;
      r.setSize(w, h, false); cam.aspect = w / h;
      // a prancheta inteira cabe na vista, como se estivesse nas mãos
      const dist = 0.56 / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) / Math.min(1, cam.aspect / 0.78);
      cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(ajustar); ro.observe(el); ajustar();

    const t0 = performance.now();
    const laço = () => {
      if (!vivo) return;
      quadro = requestAnimationFrame(laço);
      const t = (performance.now() - t0) / 1000;
      // leve respiração das mãos, sem atrapalhar a leitura
      // um pouco de lado, como quem segura para ler: topo inclinado para trás, leve giro
      grupo.rotation.set(-0.32, 0.2 + Math.sin(t * 0.5) * 0.004, 0.06);
      r.render(cena, cam);
      if (folhaBox) {
        const b = folhaBox, p: THREE.Vector3[] = [];
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) p.push(new THREE.Vector3(x, y, b.max.z).project(cam));
        void p;
        grupo.updateMatrixWorld(true);
        const W = b.max.x - b.min.x, H = b.max.y - b.min.y;
        const canto = (fx: number, fy: number) => {
          const v = new THREE.Vector3(b.min.x + fx * W, b.min.y + fy * H, zFolha).applyMatrix4(grupo.matrixWorld).project(cam);
          return [(v.x + 1) / 2 * el.clientWidth, (1 - v.y) / 2 * el.clientHeight];
        };
        const nova = [canto(FOLHA.x0, FOLHA.y1), canto(FOLHA.x1, FOLHA.y1), canto(FOLHA.x0, FOLHA.y0), canto(FOLHA.x1, FOLHA.y0)];
        setFolha((f) => f && f.flat().every((v, k) => Math.abs(v - nova.flat()[k]) < 0.5) ? f : nova);
      }
    };
    laço();
    return () => { vivo = false; cancelAnimationFrame(quadro); ro.disconnect(); r.dispose(); r.domElement.remove(); };
  }, []);

  return (
    <div ref={caixa} className="relative h-full min-h-[600px] w-full overflow-hidden" style={{ background: "radial-gradient(#3a3430, #141210)" }}>
      {folha && (() => {
        const BW = 520, BH = BW * Math.hypot(folha[2][0] - folha[0][0], folha[2][1] - folha[0][1]) / Math.hypot(folha[1][0] - folha[0][0], folha[1][1] - folha[0][1]);
        return (
          <div className="absolute left-0 top-0 overflow-y-auto text-[#1c1a17]"
            style={{ width: BW, height: BH, padding: 26, fontSize: 14, transformOrigin: "0 0", transform: homografia(BW, BH, folha) }}>
            {children}
          </div>
        );
      })()}
      {onFechar && <button onClick={onFechar} className="absolute right-3 top-3 rounded-lg bg-black/50 px-3 py-1 text-sm text-white hover:bg-black/70">Fechar</button>}
    </div>
  );
}

/** matrix3d CSS que leva o retângulo (0,0)-(w,h) aos 4 cantos na tela (sup-esq, sup-dir, inf-esq, inf-dir). */
function homografia(w: number, h: number, c: number[][]): string {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = c;
  // quadrado unitário → quadrilátero (Heckbert)
  const dx1 = x1 - x3, dx2 = x2 - x3, dx3 = x0 - x1 + x3 - x2, dy1 = y1 - y3, dy2 = y2 - y3, dy3 = y0 - y1 + y3 - y2;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den, hh = (dx1 * dy3 - dx3 * dy1) / den;
  const a = x1 - x0 + g * x1, b = x2 - x0 + hh * x2, d = y1 - y0 + g * y1, e = y2 - y0 + hh * y2;
  // escala do retângulo para o quadrado unitário
  const A = a / w, B = b / h, D = d / w, E = e / h, G = g / w, H = hh / h;
  return `matrix3d(${A},${D},0,${G}, ${B},${E},0,${H}, 0,0,1,0, ${x0},${y0},0,1)`;
}
