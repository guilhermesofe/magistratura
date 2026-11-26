// A prancheta das provas: todo teste (jogos + questões reais) é feito sobre esta prancheta,
// segurada na posição normal de leitura — de frente, a folha ocupando a vista, o prendedor em cima.
// O conteúdo (React) é desenhado por cima da folha do modelo, no retângulo que ela ocupa na tela.
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const MODELO = "/modelos/jogos/clipboard.glb";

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
    let pagina: THREE.Object3D | null = null, vivo = true, quadro = 0;

    new GLTFLoader().loadAsync(MODELO).then((g) => {
      if (!vivo) return;
      const m = g.scene; m.updateMatrixWorld(true);
      let metal: THREE.Object3D | null = null, prancha: THREE.Object3D | null = null;
      m.traverse((o) => {
        if (!(o as THREE.Mesh).isMesh) return;
        const n = o.name.toLowerCase();
        if (n.includes("page")) pagina = o; else if (n.includes("metal")) metal = o; else prancha = o;
      });
      if (!pagina) return;
      const cen = (o: THREE.Object3D) => new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());
      const bp = new THREE.Box3().setFromObject(pagina), tam = bp.getSize(new THREE.Vector3()), cp = bp.getCenter(new THREE.Vector3());
      // normal da folha = eixo mais fino; "para cima" = lado do prendedor
      const eixos = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
      const iN = [tam.x, tam.y, tam.z].indexOf(Math.min(tam.x, tam.y, tam.z));
      const frente = eixos[iN].clone();
      if (prancha && cp.clone().sub(cen(prancha)).dot(frente) < 0) frente.negate();
      const d = metal ? cen(metal).sub(cp) : new THREE.Vector3(0, 1, 0);
      d.addScaledVector(frente, -d.dot(frente));
      const ia = [0, 1, 2].filter((i) => i !== iN).sort((a, b) => Math.abs(d.getComponent(b)) - Math.abs(d.getComponent(a)))[0];
      const cima = eixos[ia].clone().multiplyScalar(Math.sign(d.getComponent(ia)) || 1);
      const lado = new THREE.Vector3().crossVectors(cima, frente);
      // gira o modelo para: lado → X, cima → Y, frente → Z (de cara para a câmera)
      const base = new THREE.Matrix4().makeBasis(lado, cima, frente).invert();
      m.applyMatrix4(base); m.position.sub(cp.clone().applyMatrix4(base));
      grupo.add(m);
      const bt = new THREE.Box3().setFromObject(grupo).getSize(new THREE.Vector3());
      grupo.scale.setScalar(1 / bt.y); // prancheta com 1 unidade de altura
      grupo.position.y = -0.02;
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
      if (pagina) {
        const b = new THREE.Box3().setFromObject(pagina), p: THREE.Vector3[] = [];
        for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) p.push(new THREE.Vector3(x, y, b.max.z).project(cam));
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
          style={{ left: folha.x, top: folha.y + folha.h * 0.1, width: folha.w, height: folha.h * 0.9, padding: `${folha.w * 0.05}px`, fontSize: Math.max(11, folha.w / 38) }}>
          {children}
        </div>
      )}
      {onFechar && <button onClick={onFechar} className="absolute right-3 top-3 rounded-lg bg-black/50 px-3 py-1 text-sm text-white hover:bg-black/70">Fechar</button>}
    </div>
  );
}
