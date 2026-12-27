/** SONS DA GALERIA (27/12, usuário): água, pássaros, patos, passos, ronronar e assobio. Tudo feito aqui, sem arquivo: leve e sem licença. Baixinho, para estudar; mais alto quando se chega perto. */
import type { Especie } from "./bichos";
const GUARDA = "galeria.som";
export const somLigado = () => { try { return localStorage.getItem(GUARDA) !== "0"; } catch { return true; } };
/** Quanto se ouve algo a d metros: inteiro até perto, some em alcance. */
export const alcance = (d: number, perto: number, longe: number) => { const k = Math.max(0, Math.min(1, (longe - d) / (longe - perto))); return k * k; };
/** De que lado vem: -1 esquerda, 1 direita. yaw 0 olha para -z. */
export const ladoDoSom = (dx: number, dz: number, yaw: number) => { const d = Math.hypot(dx, dz); return d < 0.3 ? 0 : Math.max(-0.8, Math.min(0.8, ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d) * 0.8)); };
type Nota = [inicio: number, dur: number, de: number, ate: number, forca: number];
/** O canto de cada um: notas curtas que deslizam. */
export const CANTO: Partial<Record<Especie, Nota[][]>> = {
  pisco: [[[0, 0.07, 3900, 4700, 1], [0.1, 0.06, 4600, 3600, 0.8], [0.2, 0.12, 3300, 4300, 0.9], [0.36, 0.05, 5000, 4400, 0.6]], [[0, 0.1, 4200, 3300, 0.9], [0.15, 0.05, 4800, 4900, 0.6], [0.24, 0.16, 3500, 3000, 0.8]]],
  martim: [[[0, 0.06, 3000, 3500, 0.8], [0.09, 0.06, 3100, 3500, 0.7], [0.18, 0.06, 3000, 3400, 0.6], [0.27, 0.06, 2900, 3300, 0.5]]],
  laranja: [[[0, 0.14, 2600, 3300, 0.9], [0.2, 0.18, 3300, 2500, 0.8]], [[0, 0.09, 2900, 3400, 0.8], [0.14, 0.09, 3400, 2800, 0.7], [0.3, 0.2, 2700, 3100, 0.6]]],
  beija: [[[0, 0.025, 7000, 6200, 0.5], [0.07, 0.025, 7200, 6400, 0.4], [0.16, 0.025, 6900, 6100, 0.5]]],
  coruja: [[[0, 0.32, 410, 385, 1], [0.6, 0.14, 395, 400, 0.6], [0.82, 0.5, 405, 360, 1]]] };
export type Cena = { x: number; z: number; yaw: number; /** água mais perto: distância e lugar */ agua: { d: number; x: number; z: number; forte: number } | null; aves: { x: number; z: number; e: Especie }[]; patos: { x: number; z: number }[]; /** metros andados por quem visita */ andou: number; bicho: { x: number; z: number; andou: number; passada: number; /** gato contente ao seu lado */ ronrona: boolean } | null };
export class Sons {
  private c: AudioContext | null = null; private saida!: GainNode; private agua!: { g: GainNode; p: StereoPannerNode }; private ronco!: GainNode; private chiado!: AudioBuffer; private passo = 0; private pata = 0; private prox = 3; private quac = 6; private confere = 0; ligado = somLigado();
  /** O navegador só deixa tocar depois do primeiro clique ou tecla. */
  acorda() { if (!this.ligado) return; if (!this.c) this.monta(); if (this.c!.state === "suspended") void this.c!.resume(); }
  liga(v: boolean) { this.ligado = v; try { localStorage.setItem(GUARDA, v ? "1" : "0"); } catch { /* sem guarda */ } if (v) this.acorda(); if (this.c) { this.saida.gain.setTargetAtTime(v ? 0.55 : 0, this.c.currentTime, 0.08); if (!v) setTimeout(() => { if (!this.ligado) void this.c?.suspend(); }, 400); } }
  pausa() { if (this.c?.state === "running") void this.c.suspend(); }
  fecha() { void this.c?.close(); this.c = null; this.ligado = false; }
  private monta() { const c = (this.c = new AudioContext()), n = c.sampleRate; this.saida = c.createGain(); this.saida.gain.value = 0.55; this.saida.connect(c.destination);
    this.chiado = c.createBuffer(1, n, n); const w = this.chiado.getChannelData(0); for (let i = 0; i < n; i++) w[i] = Math.random() * 2 - 1;
    // a água: 7 s de borbulho (bolhas que sobem de tom) sobre um fundo macio, emendados sem estalo
    const N = n * 7, b = c.createBuffer(1, N, n), a = b.getChannelData(0); let l1 = 0, l2 = 0; for (let i = 0; i < N; i++) { l1 += (Math.random() * 2 - 1 - l1) * 0.12; l2 += (l1 - l2) * 0.02; a[i] = (l1 - l2) * 0.16 * (0.8 + 0.2 * Math.sin((i / N) * 6.283 * 5)); }
    for (let k = 0; k < 520; k++) { const i0 = Math.floor(Math.random() * N), f = 380 + Math.random() ** 2 * 1700, d = 0.012 + Math.random() * 0.05, g = 0.02 + 0.07 * Math.random() ** 2; let fase = 0; for (let i = 0; i < d * 6 * n; i++) { const t = i / n; fase += ((f * (1 + t * 5)) / n) * 6.283; a[(i0 + i) % N] += Math.sin(fase) * g * Math.exp(-t / d) * Math.min(1, t * 900); } }
    const f = Math.floor(n * 0.15); for (let i = 0; i < f; i++) { const k = i / f; a[i] = a[i] * k + a[N - f + i] * (1 - k); } const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = 7 - 0.15; const g = c.createGain(), p = c.createStereoPanner(); g.gain.value = 0; s.connect(g).connect(p).connect(this.saida); s.start(); this.agua = { g, p };
    // o ronronar: sopro grave que treme 25 vezes por segundo
    const r = c.createBufferSource(), lp = c.createBiquadFilter(), am = c.createGain(), o = c.createOscillator(), og = c.createGain(); r.buffer = this.chiado; r.loop = true; lp.type = "lowpass"; lp.frequency.value = 190; am.gain.value = 0.5; o.type = "sawtooth"; o.frequency.value = 25; og.gain.value = 0.5; o.connect(og).connect(am.gain); this.ronco = c.createGain(); this.ronco.gain.value = 0; r.connect(lp).connect(am).connect(this.ronco).connect(this.saida); r.start(); o.start(); }
  private lado(v: number, forca: number) { const c = this.c!, g = c.createGain(), p = c.createStereoPanner(); g.gain.value = forca; p.pan.value = v; g.connect(p).connect(this.saida); return g; }
  private canta(notas: Nota[], pan: number, forca: number) { const c = this.c!, d = this.lado(pan, forca), t0 = c.currentTime + 0.02, tom = 0.95 + Math.random() * 0.1; for (const [i, dur, de, ate, f] of notas) { const o = c.createOscillator(), g = c.createGain(), t = t0 + i; o.frequency.setValueAtTime(de * tom, t); o.frequency.exponentialRampToValueAtTime(ate * tom, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(f, t + Math.min(0.02, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(d); o.start(t); o.stop(t + dur + 0.02); } }
  private quaca(pan: number, forca: number) { const c = this.c!, d = this.lado(pan, forca), n = 1 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) { const t = c.currentTime + 0.02 + k * 0.27, o = c.createOscillator(), g = c.createGain(), dur = 0.17 - 0.02 * k; o.type = "sawtooth"; o.frequency.setValueAtTime(235 - 12 * k, t); o.frequency.exponentialRampToValueAtTime(165, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1 - 0.22 * k, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + dur); for (const [f, q, v] of [[1150, 5, 1], [2300, 7, 0.45]]) { const b = c.createBiquadFilter(), e = c.createGain(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; e.gain.value = v; o.connect(b).connect(e).connect(g); } g.connect(d); o.start(t); o.stop(t + dur + 0.02); } }
  private toque(pan: number, forca: number, freq: number, dur: number) { const c = this.c!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = this.lado(pan, 0), t = c.currentTime + 0.005; s.buffer = this.chiado; f.type = "lowpass"; f.frequency.value = freq * (0.9 + Math.random() * 0.2); g.gain.setValueAtTime(forca, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); s.connect(f).connect(g); s.start(t, Math.random() * 0.8, dur + 0.02); }
  /** Fiu-fiu: chama o bicho. */
  assobia() { this.acorda(); if (this.c && this.ligado) this.canta([[0, 0.24, 1350, 2150, 0.9], [0.32, 0.16, 2150, 2250, 0.8], [0.48, 0.3, 2200, 1350, 0.9]], 0, 0.11); }
  anda(dt: number, s: Cena) { const c = this.c; if (!c || !this.ligado || c.state !== "running") return; const de = (q: { x: number; z: number }) => ({ d: Math.hypot(q.x - s.x, q.z - s.z), p: ladoDoSom(q.x - s.x, q.z - s.z, s.yaw) });
    this.confere -= dt; if (this.confere <= 0) { this.confere = 0.15; const a = s.agua; this.agua.g.gain.setTargetAtTime(a ? 0.75 * a.forte * alcance(a.d, 0.8, 11) : 0, c.currentTime, 0.35); if (a) this.agua.p.pan.setTargetAtTime(de(a).p * 0.7, c.currentTime, 0.3); this.ronco.gain.setTargetAtTime(s.bicho?.ronrona ? 0.3 : 0, c.currentTime, 0.5); }
    this.prox -= dt; if (this.prox <= 0) { this.prox = 3.5 + Math.random() * 8; const v = s.aves.filter((a) => CANTO[a.e]); if (v.length) { const a = v[Math.floor(Math.random() * v.length)], q = de(a), l = CANTO[a.e]!; this.canta(l[Math.floor(Math.random() * l.length)], q.p, (a.e === "coruja" ? 0.11 : 0.045) * alcance(q.d, 1, 22)); } }
    this.quac -= dt; if (this.quac <= 0) { this.quac = 7 + Math.random() * 16; if (s.patos.length) { const q = de(s.patos[Math.floor(Math.random() * s.patos.length)]); this.quaca(q.p, 0.13 * alcance(q.d, 1, 14)); } }
    if (s.andou - this.passo > 0.72 || s.andou < this.passo) { if (s.andou > this.passo) this.toque(0, 0.075, 420, 0.09); this.passo = s.andou; }
    const b = s.bicho; if (b) { if (b.andou - this.pata > b.passada || b.andou < this.pata) { const q = de(b); if (b.andou > this.pata) this.toque(q.p, 0.035 * alcance(q.d, 0.8, 7), 1900, 0.03); this.pata = b.andou; } } }
}
