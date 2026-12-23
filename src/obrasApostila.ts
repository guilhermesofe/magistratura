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
export interface FioObra { n: number; p: [number, number, number]; arquivo: string; pagina: number; x: number; y: number; texto?: string; tam?: number; contorno?: [number, number, number][];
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
/** Adesivos colados nas obras: { "galeria#obra": Adesivo[] } (ver adesivos.ts). */
export const CHAVE_ADESIVOS = "obra.adesivos";
export const chaveObra = (galeria: string, obra: string) => `${galeria}#${obra}`;

const CORES_FIO = ["#c0392b", "#2e86c1", "#27ae60", "#8e44ad", "#d35400", "#16a085", "#b7950b", "#c2185b", "#1f3a93", "#6d4c41", "#00838f", "#7cb342"];
/** Cada obra tem a SUA cor (todos os números dela iguais) e obras diferentes têm cores diferentes: a cor vem do número
 *  da obra na galeria (100, 200, …: uma centena por obra), deslocada pela galeria. */
export function corDaObra(chave: string) {
  const [gal, obra = ""] = chave.split("#");
  let h = 0;
  for (const c of gal) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = Number(obra);
  if (!Number.isFinite(n)) { for (const c of obra) h = (h * 31 + c.charCodeAt(0)) >>> 0; return CORES_FIO[h % CORES_FIO.length]; }
  return CORES_FIO[(h + Math.round(n / 100)) % CORES_FIO.length];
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
