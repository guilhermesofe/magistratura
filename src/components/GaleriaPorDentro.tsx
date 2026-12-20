// Prumo — a galeria por dentro, ao lado da apostila: sem maquete, sem plataforma.
// Visual da imagem de referência (sala cinza clara, spots no teto, piso claro com reflexo); anda-se nela em 1ª pessoa.
// Regras (public/galerias/REGRAS.md): obras voltadas para a linha do meio; nas quinas, para o centro da sala;
// peças planas rentes à parede; peças pequenas em vitrine; nada voando.
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { carregar, ObraTelaCheia, pecasDaObra, type NumeroNaObra } from "./ObraEm3D";

export interface ObraNoCorredor { chave: string; galeria: string; obra: string; pagina: number; y: number; texto: string; cor: string; numeros: NumeroNaObra[] }

const SANCA = 0.45, SANCA_ALT = 0.35; // rasgo da sanca: largura e altura (m)
const LARG = 8, ALT = 4.2, OLHO = 1.6, VAO = 4.5; // largura e pé-direito (m), altura dos olhos, espaço por obra em cada parede
const GIRO_FRENTE: Record<string, number> = { "100": Math.PI }; // Moisés: o .glb marca a frente ao contrário
const NA_VITRINE = ["700", "900"];

export default function GaleriaPorDentro({ obras, onNovoNumero }: {
  obras: ObraNoCorredor[]; onNovoNumero: (chave: string, p: [number, number, number]) => void;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const lista = useRef(obras); lista.current = obras;
  const [aberta, setAberta] = useState<ObraNoCorredor | null>(null);
  const chaves = obras.map((o) => `${o.galeria}#${o.obra}`).join("|");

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

    const ordem = [...lista.current].sort((a, b) => a.pagina - b.pagina || a.y - b.y);
    const porLado = Math.max(2, Math.ceil(ordem.length / 2));
    const COMP = porLado * VAO + 4; // comprimento da sala: cabe tudo, com folga nas pontas
    const cena = new THREE.Scene();
    cena.background = new THREE.Color(0xc9cbcd);
    cena.add(new THREE.HemisphereLight(0xf2f5fa, 0xa0a2a6, 1.0));

    // sala: paredes cinza claras, teto, piso claro e brilhante (reflexo suave)
    const parede = new THREE.MeshStandardMaterial({ color: 0xb4b6b8, roughness: 0.9 });
    const sala = new THREE.Group(); cena.add(sala);
    const caixaSala = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.receiveShadow = true; sala.add(b); return b; };
    // piso com reflexo de verdade (espelho embaixo) e uma camada clara semitransparente por cima: reflexo suave, como na referência
    const espelho = new Reflector(new THREE.PlaneGeometry(LARG, COMP), { textureWidth: 192, textureHeight: 384, color: 0x8a8b8c } /* baixa resolução = reflexo esfumado, como na imagem */);
    espelho.rotation.x = -Math.PI / 2; espelho.position.set(0, 0, -COMP / 2); sala.add(espelho);
    const veu = new THREE.Mesh(new THREE.PlaneGeometry(LARG, COMP), new THREE.MeshStandardMaterial({ color: 0xd4d5d6, roughness: 0.35, transparent: true, opacity: 0.9 }));
    veu.rotation.x = -Math.PI / 2; veu.position.set(0, 0.003, -COMP / 2); veu.receiveShadow = true; sala.add(veu);
    // teto rebaixado no meio e SANCA de luz de ponta a ponta junto de cada parede: um rasgo entre o teto e a parede de onde desce a luz
    const tetoM = new THREE.MeshStandardMaterial({ color: 0xb9bbbd, roughness: 0.95, emissive: 0x6c6e70 }); // teto cinza médio, como na referência
    caixaSala(LARG - 2 * SANCA, 0.3, COMP, 0, ALT + 0.15, -COMP / 2, tetoM); // teto rebaixado (as laterais dele fecham a sanca)
    caixaSala(LARG, 0.1, COMP, 0, ALT + SANCA_ALT + 0.05, -COMP / 2, tetoM); // fundo da sanca
    for (const x of [-LARG / 2 - 0.05, LARG / 2 + 0.05]) caixaSala(0.1, ALT + SANCA_ALT, COMP, x, (ALT + SANCA_ALT) / 2, -COMP / 2, parede);
    for (const z of [0.05, -COMP - 0.05]) caixaSala(LARG, ALT + SANCA_ALT, 0.1, 0, (ALT + SANCA_ALT) / 2, z, parede);
    RectAreaLightUniformsLib.init();
    for (const lado of [-1, 1]) {
      // fita de luz escondida no rasgo + luz de área que lava a parede de cima para baixo
      const fita = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, COMP), new THREE.MeshBasicMaterial({ color: 0xf7f9ff }));
      fita.position.set(lado * (LARG / 2 - SANCA * 0.7), ALT + SANCA_ALT - 0.02, -COMP / 2); sala.add(fita);
      const ra = new THREE.RectAreaLight(0xf4f7ff, 6, COMP, SANCA * 0.8);
      ra.position.set(lado * (LARG / 2 - SANCA / 2), ALT + SANCA_ALT - 0.05, -COMP / 2); ra.lookAt(lado * (LARG / 2 - SANCA / 2), 0, -COMP / 2);
      ra.rotateZ(Math.PI / 2); cena.add(ra);
    }

    // spot embutido no teto (aro de metal + luz) para cada obra
    const aro = new THREE.MeshStandardMaterial({ color: 0x8c8f92, metalness: 0.8, roughness: 0.3 });
    const luz = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const spot = (x: number, z: number, alvo: THREE.Vector3) => {
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 24), aro); a.position.set(x, ALT + SANCA_ALT - 0.005, z); sala.add(a);
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), luz); l.rotation.x = Math.PI / 2; l.position.set(x, ALT + SANCA_ALT - 0.02, z); sala.add(l);
      const s = new THREE.SpotLight(0xf6f8ff, 100, 10, Math.PI / 4.2, 1.0, 1.6); /* branco neutro; penumbra total: arco suave na parede, sem borda */ s.position.set(x, ALT + SANCA_ALT - 0.05, z); s.target.position.copy(alvo);
      s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; cena.add(s, s.target);
    };

    // obras: alternando as paredes, na ordem da apostila
    const alvos: THREE.Object3D[] = [];
    let vivo = true;
    ordem.forEach((o, idx) => {
      const lado = idx % 2 ? 1 : -1, z = -2 - VAO / 2 - Math.floor(idx / 2) * VAO;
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
        suporte.traverse((m) => { const ms = m as THREE.Mesh; if (ms.isMesh) { ms.castShadow = true; ms.receiveShadow = true; ms.userData.chave = `${o.galeria}#${o.obra}`; } });
        sala.add(suporte); alvos.push(suporte);
        spot(lado * (LARG / 2 - SANCA * 0.45), z, new THREE.Vector3(lado * LARG / 2, 1.4, z) /* mira a parede: o arco de luz nasce no alto e desce, como na imagem */);
      }).catch(() => {});
    });

    // câmera em 1ª pessoa na entrada, olhando para o fundo da sala
    const cam = new THREE.PerspectiveCamera(62, 1, 0.05, 200);
    const pos = new THREE.Vector3(0, OLHO, -1);
    let yaw = 0, pitch = 0;
    const teclas = new Set<string>();
    const baixa = (e: KeyboardEvent) => { if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(e.key.toLowerCase())) { teclas.add(e.key.toLowerCase()); e.preventDefault(); } };
    const solta = (e: KeyboardEvent) => teclas.delete(e.key.toLowerCase());
    r.domElement.addEventListener("keydown", baixa); r.domElement.addEventListener("keyup", solta);
    r.domElement.addEventListener("blur", () => teclas.clear());

    // arrastar: olha em volta; clique curto numa obra: abre
    let arr: { x: number; y: number } | null = null, ini: { x: number; y: number } | null = null;
    const ray = new THREE.Raycaster();
    const pdown = (e: PointerEvent) => { r.domElement.focus(); arr = ini = { x: e.clientX, y: e.clientY }; r.domElement.setPointerCapture(e.pointerId); };
    const pmove = (e: PointerEvent) => { if (!arr) return; yaw -= (e.clientX - arr.x) * 0.005; pitch = Math.max(-1.2, Math.min(1.2, pitch - (e.clientY - arr.y) * 0.005)); arr = { x: e.clientX, y: e.clientY }; };
    const pup = (e: PointerEvent) => {
      arr = null; if (!ini || Math.hypot(e.clientX - ini.x, e.clientY - ini.y) > 5) return;
      const b = r.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1), cam);
      const ch = ray.intersectObjects(alvos, true)[0]?.object.userData.chave as string | undefined;
      const o = ch && lista.current.find((x) => `${x.galeria}#${x.obra}` === ch);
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
      pos.x += (-Math.sin(yaw) * f + Math.cos(yaw) * l) * v; pos.z += (-Math.cos(yaw) * f - Math.sin(yaw) * l) * v;
      pos.x = Math.max(-LARG / 2 + 0.4, Math.min(LARG / 2 - 0.4, pos.x)); pos.z = Math.max(-COMP + 0.4, Math.min(-0.4, pos.z)); // não atravessa a parede
      cam.position.copy(pos); cam.rotation.set(pitch, yaw, 0, "YXZ");
      r.render(cena, cam);
    };
    passo();
    return () => { vivo = false; cancelAnimationFrame(quadro); ro.disconnect(); r.dispose(); r.domElement.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chaves]);

  return (
    <div className="h-full w-full">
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
