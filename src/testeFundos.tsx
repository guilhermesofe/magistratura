// Página de teste: a galeria por dentro (fundos-teste.html?obras=1 põe as obras de Constitucional).
import * as THREE from "three";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
(window as unknown as { __THREE?: unknown }).__THREE = THREE; /* só para testes */
import { SALAS_CIVIL } from "./salasCivil";
import { SALAS_TRIBUTARIO } from "./salasTributario";
import { SALAS_ADMINISTRATIVO } from "./salasNogueira";
import type { SalaNoCelular } from "./fotosDaSala";
import type { MapasPorSala } from "./mapaMental";
import { comSetaLivre, type SetasPorSala } from "./setasLivres";
import { comEsfera, type EsferasPorSala } from "./esferasSoltas";
import GaleriaPorDentro, { SALAS_EMPRESARIAL, type EstiloSala } from "./components/GaleriaPorDentro";

const q = new URLSearchParams(location.search);
const OBRAS = ["100", "200", "300", "400", "500", "600", "700", "820", "900"];
const NO_DRIVE = new Map<string, SalaNoCelular>();
function Teste() {
  // &afixar=1: o clique numa obra prende um número ali (com o quadro), como no Leitor
  const [nums, setNums] = useState<Record<string, { n: number; p: [number, number, number]; texto?: string; tam?: number }[]>>(JSON.parse(q.get("nums") ?? "{}")); (window as unknown as { __nums?: unknown }).__nums = nums; // &nums={"galerias/…#200":[{"n":1,"p":[x,y,z]}]}
  const [titulos, setTitulos] = useState<Record<string, string>>(JSON.parse(q.get("titulos") ?? "{}")); // &titulos={"galerias/…#100":"…"}
  const [adesivos, setAdesivos] = useState<Record<string, never[]>>({}); (window as unknown as { __adesivos?: unknown }).__adesivos = adesivos;
  const [mapas, setMapas] = useState<MapasPorSala>(JSON.parse(q.get("mapas") ?? "{}")); (window as unknown as { __mapas?: unknown }).__mapas = mapas;
  const [esferas, setEsferas] = useState<EsferasPorSala>(JSON.parse(q.get("esferas") ?? "{}")); (window as unknown as { __esferas?: unknown }).__esferas = esferas;
  const [setas, setSetas] = useState<SetasPorSala>(JSON.parse(q.get("setas") ?? "{}")); (window as unknown as { __setas?: unknown }).__setas = setas;
  const [afixando, setAfixando] = useState(!!q.get("afixar")); (window as unknown as { __afixar?: (v: boolean) => void }).__afixar = setAfixando;
  (window as unknown as { __mudar?: (k: number) => void }).__mudar = (k) => (k === 1 ? setNums((m) => ({ ...m, [`${gal}#300`]: [{ n: 1, p: [-1.4, 1.4, 4.9], texto: "mudou" }] })) : setTitulos((m) => ({ ...m, [`${gal}#300`]: "Título novo" }))); // testes: 1 = só um número; 2 = um título
  const [focar, setFocar] = useState<string | null>(null);
  // &galeria=empresarial-2: as obras dessa galeria (ex.: o quadro de Empresarial)
  const gal = `galerias/${q.get("galeria") ?? "constitucional-1"}`, lista = q.get("lista") ? q.get("lista")!.split(",") /* &lista=100,200: só estas obras */ : q.get("galeria") ? ["100"] : OBRAS;
  const obras = q.get("obras") ? lista.map((obra, i) => { const chave = `${gal}#${obra}`; return { chave, galeria: gal, obra, pagina: 1, y: i * 0.1, texto: "", cor: "#c0392b", numeros: nums[chave] ?? [] }; }) : [];
  const fundo = q.get("fundo"); if (fundo) obras.push({ chave: `galerias/${fundo}`, galeria: `galerias/${fundo.split("#")[0]}`, obra: fundo.split("#")[1], pagina: 9, y: 0, texto: "", cor: "#1f5fa8", numeros: nums[`galerias/${fundo}`] ?? [] }); // &fundo=empresarial-2-fundo%23200: quadro da parede do fundo
  return <div style={{ position: "fixed", right: 0, top: 0, width: 760, height: 900 }}><GaleriaPorDentro
    mapas={mapas} onMapa={(s, id, m) => setMapas((x) => ({ ...x, [s]: [...(x[s] ?? []).filter((y) => y.id !== id), ...(m ? [m] : [])] }))}
    setas={setas} onSeta={(s, id, x) => setSetas((m) => comSetaLivre(m, s, id, x))} esferas={esferas} onEsfera={(s, id, e) => setEsferas((m) => comEsfera(m, s, id, e))} numerosDasEsferas={Object.fromEntries(Object.entries(nums).filter(([c]) => /^(esfera|mapa|estela|afresco|poster)#/.test(c)))}
    afixar={afixando} focar={focar} adesivos={adesivos} onAdesivos={(c, l) => setAdesivos((m) => ({ ...m, [c]: l as never[] }))} titulos={titulos} onTitulo={(c, t) => setTitulos((m) => ({ ...m, [c]: t }))}
    celular={{ salas: async () => NO_DRIVE, mandar: async (s) => { NO_DRIVE.set(s.sala.id, s.sala); const w = window as unknown as { __salas?: unknown[] }; (w.__salas ??= []).push(s); } }}
    onAfixar={(chave, p) => { const n = (nums[chave]?.length ?? 0) + 1; setNums({ ...nums, [chave]: [...(nums[chave] ?? []), { n, p, texto: "" }] }); setFocar(`${chave}|${n}`); }}
    onMudarNumero={(chave, n, muda) => setNums((m) => ({ ...m, [chave]: (m[chave] ?? []).map((x) => (x.n === n ? { ...x, ...muda } : x)) }))}
    onMoverNumero={(chave, n, p, i) => setNums((m) => ({ ...m, [chave]: (m[chave] ?? []).map((x) => (x.n === n ? { ...x, ...(i ? { mais: (x as { mais?: [number, number, number][] }).mais?.map((q, j) => (j === i - 1 ? p : q)) } : { p }) } : x)) }))}
    onTirarNumero={(chave, n) => setNums((m) => ({ ...m, [chave]: (m[chave] ?? []).filter((x) => x.n !== n) }))}
    salas={Array.from({ length: Number(q.get("salas") ?? 4) }, (_, i) => ({ titulo: q.get("nome") ?? `Aula ${i + 1}`, tema: q.get("tema") ?? undefined, aula: q.get("aula") ?? undefined /* &aula=Intensivo II · Aula 1 */, obras: i === Number(q.get("obrasEm") ?? 0) ? obras : [], atual: i === Number(q.get("atual") ?? 0), estilo: q.get("civil") ? SALAS_CIVIL[(Number(q.get("de") ?? 0) + i) % SALAS_CIVIL.length] /* &civil=1&de=k */ : q.get("tributario") ? SALAS_TRIBUTARIO[(Number(q.get("de") ?? 0) + i) % SALAS_TRIBUTARIO.length] /* &tributario=1&de=k */ : q.get("administrativo") ? SALAS_ADMINISTRATIVO[(Number(q.get("de") ?? 0) + i) % 8] /* &administrativo=1&de=k */ : q.get("empresarial") ? SALAS_EMPRESARIAL[(Number(q.get("de") ?? 0) + i) % SALAS_EMPRESARIAL.length] /* &empresarial=1&de=k: salas de Empresarial a partir da k */ : i ? undefined : (q.get("estilo") as EstiloSala | null) ?? undefined, arvore: !i && q.get("arvore") ? "/galerias/salas/arvore-1.glb" : undefined }))} /></div>;
}
createRoot(document.getElementById("raiz")!).render(<Teste />);
