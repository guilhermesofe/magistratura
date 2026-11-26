// A prancheta das provas: todo teste (jogos + questões reais) é feito sobre esta prancheta,
// segurada na posição normal de leitura — de frente, a folha ocupando a vista, o prendedor em cima.
// O conteúdo (React) é desenhado por cima da folha do modelo, no retângulo que ela ocupa na tela.
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const MODELO = "/modelos/jogos/clipboard_7mb.glb";
// a folha, em frações da prancha (x da esquerda; y de baixo para cima): fica abaixo do prendedor
const FOLHA = { x0: 0.07, x1: 0.93, y0: 0.04, y1: 0.77 };

export default function Prancheta({ children, onFechar }: { children: ReactNode; onFechar?: () => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [folha, setFolha] = useState<{ x: number; y: number; w: number; h: number } | null>(null);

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
    let folhaBox: THREE.Box3 | null = null, vivo = true, quadro = 0;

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
      folhaBox = new THREE.Box3().setFromObject(grupo);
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
      grupo.rotation.z = Math.sin(t * 0.5) * 0.002;
      r.render(cena, cam);
      if (folhaBox) {
        const b = folhaBox, p: THREE.Vector3[] = [];
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) p.push(new THREE.Vector3(x, y, b.max.z).project(cam));
        void p;
        const W = b.max.x - b.min.x, H = b.max.y - b.min.y, q: THREE.Vector3[] = [];
        for (const fx of [FOLHA.x0, FOLHA.x1]) for (const fy of [FOLHA.y0, FOLHA.y1]) q.push(new THREE.Vector3(b.min.x + fx * W, b.min.y + fy * H, b.max.z).project(cam));
        p.splice(0, p.length, ...q);
        const xs = p.map((v) => (v.x + 1) / 2 * el.clientWidth), ys = p.map((v) => (1 - v.y) / 2 * el.clientHeight);
        const nova = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
        setFolha((f) => f && Math.abs(f.x - nova.x) + Math.abs(f.y - nova.y) + Math.abs(f.w - nova.w) + Math.abs(f.h - nova.h) < 1 ? f : nova);
      }
    };
    laço();
    return () => { vivo = false; cancelAnimationFrame(quadro); ro.disconnect(); r.dispose(); r.domElement.remove(); };
  }, []);

  return (
    <div ref={caixa} className="relative h-full min-h-[600px] w-full overflow-hidden" style={{ background: "radial-gradient(#3a3430, #141210)" }}>
      {folha && (
        <div className="absolute overflow-y-auto text-[#1c1a17]"
          style={{ left: folha.x, top: folha.y, width: folha.w, height: folha.h, background: "#f8f6f0", boxShadow: "0 1px 3px #0003", padding: `${folha.w * 0.05}px`, fontSize: Math.max(11, folha.w / 38) }}>
          {children}
        </div>
      )}
      {onFechar && <button onClick={onFechar} className="absolute right-3 top-3 rounded-lg bg-black/50 px-3 py-1 text-sm text-white hover:bg-black/70">Fechar</button>}
    </div>
  );
}
