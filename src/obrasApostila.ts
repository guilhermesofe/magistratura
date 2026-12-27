// Prumo — obras do palácio na margem da própria apostila: cada apostila vira a sua galeria.

/** Liga um pavilhão (tema) a uma aula e ao trecho da apostila onde as obras dele ficam. */
export interface PavilhaoNaApostila { galeria: string; pavilhao: string; materia: string; curso: string; aula: number; trecho: string }
/** Um número da obra (id "100-3": obra 100, número 3; número 0 = a obra e o porquê dela). */
export interface NumeroObra { id: string; numero: number; pavilhao: string; titulo?: string; nota?: string; trecho?: string }
export interface ObraNaMargem { obra: string; galeria: string; texto: string; trecho: string }

export const MARCA_OBRA = "🖼";

/** Pavilhões da aula aberta no Leitor. */
export function pavilhoesDaAula(mapa: PavilhaoNaApostila[], aula: { materia: string; curso: string | null; aula: number | null }) {
  return mapa.filter((p) => p.materia === aula.materia && p.curso === aula.curso && p.aula === aula.aula);
}

/** Junta os números de cada obra num cartão: título, porquê e os números em ordem. Obra ainda sem texto entra também
 *  (ela já está na galeria; os números o usuário põe durante a leitura). */
export function cartoesDasObras(numeros: NumeroObra[], pav: PavilhaoNaApostila): ObraNaMargem[] {
  const porObra = new Map<string, NumeroObra[]>();
  for (const n of numeros.filter((x) => x.pavilhao === pav.pavilhao)) {
    const k = n.id.split("-")[0];
    porObra.set(k, [...(porObra.get(k) ?? []), n]);
  }
  const out: ObraNaMargem[] = [];
  for (const [obra, l] of porObra) {
    l.sort((a, b) => a.numero - b.numero);
    const capa = l.find((x) => x.numero === 0);
    const resto = l.filter((x) => x.numero > 0 && (x.nota || x.titulo));
    const titulo = (capa?.titulo || "").replace(/^A obra:\s*/i, "").trim();
    const linhas = [`${MARCA_OBRA} ${titulo || `Obra ${obra}`} · ${pav.pavilhao}`];
    if (capa?.nota) linhas.push(capa.nota.trim());
    for (const n of resto) linhas.push(`${n.numero}. ${[n.titulo, n.nota].filter(Boolean).join(" — ").trim()}`);
    out.push({ obra, galeria: pav.galeria, texto: linhas.join("\n\n"), trecho: l.find((x) => x.trecho)?.trecho ?? pav.trecho });
  }
  return out;
}

/** 1ª linha do cartão: identifica a obra na nota gravada (para mostrar o 3D). */
export const cabecalho = (texto: string) => texto.split("\n")[0];

/** Número posto na obra (ponto 3D na peça) ligado por um fio a um trecho da apostila. */
export interface FioObra { n: number; p: [number, number, number]; arquivo: string; pagina: number; x: number; y: number; texto?: string; tam?: number; contorno?: [number, number, number][]; /** outros contornos do mesmo número */ contornos?: [number, number, number][][];
  /** outros pontos da obra com este mesmo número */ mais?: P3[]; /** outros trechos da apostila (desta ou de outra aula) ligados a ele */ ligas?: Trecho[] }
type P3 = [number, number, number];
export interface Trecho { arquivo: string; pagina: number; x: number; y: number }
export const pontosDoNumero = (f: { p: P3; mais?: P3[] }): P3[] => [f.p, ...(f.mais ?? [])];
export const trechosDoNumero = (f: FioObra): Trecho[] => [{ arquivo: f.arquivo, pagina: f.pagina, x: f.x, y: f.y }, ...(f.ligas ?? [])];
/** Troca a lista de pontos (o 1º é o principal, onde fica o quadro). Lista vazia não vale: o número fica como estava. */
export const comPontos = (f: FioObra, l: P3[]): FioObra => { if (!l.length) return f; const { mais: _m, ...r } = f; return { ...r, p: l[0], ...(l.length > 1 ? { mais: l.slice(1) } : {}) }; };
export const comTrechos = (f: FioObra, l: Trecho[]): FioObra => { if (!l.length) return f; const { ligas: _l, ...r } = f; return { ...r, ...l[0], ...(l.length > 1 ? { ligas: l.slice(1) } : {}) }; };
export const trocar = <T,>(l: T[], i: number, v: T) => l.map((q, j) => (j === i ? v : q));
export const semItem = <T,>(l: T[], i: number) => l.filter((_, j) => j !== i);
export type FiosPorObra = Record<string, FioObra[]>;
export const CHAVE_FIOS = "obra.fios";
/** Títulos que o usuário escreve nas obras: { "galeria#obra": "título" }. */
export const CHAVE_TITULOS = "obra.titulos";
/** Mapas mentais nas paredes: { "sala:<aula>": MapaMental[] } (ver mapaMental.ts). */
export const CHAVE_MAPAS = "galeria.mapas";
/** Esferas das categorias, por sala (ver esferasSoltas.ts). */
export const CHAVE_ESFERAS = "galeria.esferas";
/** Setas que saem de uma obra ou de uma esfera (por sala). */
export const CHAVE_SETAS = "galeria.setas";
/** Adesivos colados nas obras: { "galeria#obra": Adesivo[] } (ver adesivos.ts). */
export const CHAVE_ADESIVOS = "obra.adesivos";
export const chaveObra = (galeria: string, obra: string) => `${galeria}#${obra}`;

const CORES_FIO = ["#c0392b", "#2e86c1", "#27ae60", "#8e44ad", "#d35400", "#16a085", "#b7950b", "#c2185b", "#1f3a93", "#6d4c41", "#00838f", "#7cb342"];
/** Cada obra tem a SUA cor (os números dela variam só no tom: tomDoNumero) e obras diferentes têm cores diferentes: a cor vem do número
 *  da obra na galeria (100, 200, …: uma centena por obra), deslocada pela galeria. */
/** Números também se prendem a um item de mapa ("mapa#<mapa>/<item>") e às legendas e balões de uma esfera ("esfera#<id>~i0", "~b0"). A contagem e a cor são do mapa inteiro, ou da esfera inteira. */
export const chaveDoItem = (mapa: string, no: string) => `mapa#${mapa}/${no}`;
export const itemDaChave = (chave: string) => { const m = /^mapa#([^/]+)\/(.+)$/.exec(chave); return m && { mapa: m[1], no: m[2] }; };
export const baseDaChave = (chave: string) => (chave.startsWith("mapa#") ? chave.split("/")[0] : chave.startsWith("esfera#") ? chave.split("~")[0] : chave);
export const seguinteNumero = (fios: FiosPorObra, chave: string) => proximoNumero(Object.entries(fios).flatMap(([c, l]) => (baseDaChave(c) === baseDaChave(chave) ? l : [])));
/** Os que ainda têm onde ficar: o item apagado do mapa leva o número da vista, e "Desfazer" traz os dois de volta. */
export const fiosComLugar = (fios: FiosPorObra, existe: (mapa: string, no: string) => boolean): FiosPorObra => Object.fromEntries(Object.entries(fios).filter(([c]) => { const k = itemDaChave(c); return !k || existe(k.mapa, k.no); }));
export function corDaObra(chave: string) {
  const [gal, obra = ""] = baseDaChave(chave).split("#");
  let h = 0;
  for (const c of gal) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = Number(obra);
  if (!Number.isFinite(n)) { for (const c of obra) h = (h * 31 + c.charCodeAt(0)) >>> 0; return CORES_FIO[h % CORES_FIO.length]; }
  return CORES_FIO[(h + Math.round(n / 100)) % CORES_FIO.length];
}
const claridade = (c: number[]) => { const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** O tom de cada número: a MESMA cor da obra (matiz e saturação iguais), um pouco mais clara ou mais escura; números seguidos ficam bem distintos.
 *  O 1 é a própria cor da obra. Nunca tão claro que o número branco suma. */
export function tomDoNumero(cor: string, n: number) {
  const m = /^#([0-9a-f]{6})$/i.exec(cor), passo = ((((n - 1) % 6) + 6) % 6); if (!m || !passo) return cor;
  const rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255), mx = Math.max(...rgb), mn = Math.min(...rgb), L = (mx + mn) / 2, d = mx - mn, s = d ? d / (1 - Math.abs(2 * L - 1)) : 0;
  const h = !d ? 0 : mx === rgb[0] ? ((rgb[1] - rgb[2]) / d + 6) % 6 : mx === rgb[1] ? (rgb[2] - rgb[0]) / d + 2 : (rgb[0] - rgb[1]) / d + 4;
  const com = (l: number) => [0, 8, 4].map((k) => { const q = (k + h * 2) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(q - 3, 9 - q, 1)); });
  let alto = 0.66; while (alto > L && 1.05 / (claridade(com(alto)) + 0.05) < 2.9) alto -= 0.01; const baixo = Math.max(0.15, Math.min(L, alto) - 0.17);
  let l = baixo + (alto - baixo) * (L > (alto + baixo) / 2 ? [0, 0, 1, 0.25, 0.72, 0.12] : [0, 1, 0, 0.72, 0.25, 0.88])[passo]; if (Math.abs(l - L) < 0.02) l = L - 0.05; /* nunca igual ao nº 1 */ return `#${com(l).map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("")}`;
}
export const proximoNumero = (l: FioObra[] = []) => l.reduce((m, f) => Math.max(m, f.n), 0) + 1;

/** Fio curvo e suave entre dois pontos da tela (sai na horizontal dos dois lados). */
export function caminhoDoFio(a: { x: number; y: number }, b: { x: number; y: number }) {
  const dx = Math.max(40, Math.abs(b.x - a.x) * 0.5);
  const s = b.x < a.x ? -1 : 1;
  return `M ${a.x} ${a.y} C ${a.x + s * dx} ${a.y}, ${b.x - s * dx} ${b.y}, ${b.x} ${b.y}`;
}

/** Cores do marca-texto do quadro de cada número. */
export const CORES_MARCA: Record<string, string> = { amarelo: "#fde68a", verde: "#bbf7d0", rosa: "#fbcfe8", azul: "#bfdbfe" };
export function corDaMarca(css: string): string | null {
  const t = css.trim().toLowerCase();
  if (!t || t === "transparent" || t === "initial" || t === "inherit" || t === "none") return null;
  let rgb: number[] | null = null;
  const m = t.match(/rgba?\(([^)]+)\)/);
  if (m) { const v = m[1].split(/[\s,/]+/).filter(Boolean).map(Number); if (v.length >= 4 && v[3] === 0) return null; rgb = v.slice(0, 3); }
  else if (/^#[0-9a-f]{6}$/.test(t)) rgb = [1, 3, 5].map((i) => parseInt(t.slice(i, i + 2), 16));
  else if (/^#[0-9a-f]{3}$/.test(t)) rgb = [1, 2, 3].map((i) => parseInt(t[i] + t[i], 16));
  else if (t in CORES_MARCA) return t;
  else if (t === "yellow") return "amarelo";
  if (!rgb || rgb.some((x) => Number.isNaN(x))) return null;
  let melhor = "amarelo", d0 = Infinity;
  for (const [nome, hex] of Object.entries(CORES_MARCA)) {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const d = c.reduce((s, x, i) => s + (x - rgb![i]) ** 2, 0);
    if (d < d0) { d0 = d; melhor = nome; }
  }
  return melhor;
}
/** Deixa no texto do quadro só letras, quebras de linha e marca-texto (o que o editor do quadro produz). */
export function limparTextoNumero(html: string): string {
  const out: string[] = [], pilha: boolean[] = [];
  const VAZIAS = new Set(["br", "img", "hr", "input", "meta", "link", "wbr"]);
  // texto colado do navegador ou do Word traz comentários invisíveis (<!---->) e estilos: fora. O resto deles que já ficou salvo no texto ("!---->") também sai
  html = html.replace(/<!--[\s\S]*?-->|<style[\s\S]*?<\/style>/gi, "").replace(/!--[A-Za-z]*--(?:&gt;|>)/g, "");
  const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>|([^<]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) { out.push(m[4].replace(/>/g, "&gt;")); continue; }
    const fecha = m[1] === "/", nome = m[2].toLowerCase(), attrs = m[3] || "";
    if (nome === "br") { out.push("<br>"); continue; }
    if (VAZIAS.has(nome) || /\/\s*$/.test(attrs)) continue;
    if (fecha) { if (pilha.pop()) out.push("</mark>"); continue; }
    if ((nome === "div" || nome === "p") && out.length && out[out.length - 1] !== "<br>") out.push("<br>");
    const dc = attrs.match(/data-c\s*=\s*["']?([a-z]+)/i)?.[1];
    const bg = attrs.match(/background(?:-color)?\s*:\s*([^;"']+)/i)?.[1];
    const cor = dc && dc in CORES_MARCA ? dc : bg ? corDaMarca(bg) : nome === "mark" ? "amarelo" : null;
    if (cor) out.push(`<mark data-c="${cor}" style="background:${CORES_MARCA[cor]}">`);
    pilha.push(!!cor);
  }
  while (pilha.length) if (pilha.pop()) out.push("</mark>");
  return out.join("").replace(/(<br>)+$/, "").replace(/<mark[^>]*><\/mark>/g, "");
}
