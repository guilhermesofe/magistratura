// Prumo — visual claro, escuro ou "dia e noite" (claro das 6h às 18h, escuro à noite).
export type Tema = "auto" | "claro" | "escuro";
const CHAVE = "prumo.tema";
export const temaEscolhido = (): Tema => (localStorage.getItem(CHAVE) as Tema) || "auto";
export const escuroAgora = (t: Tema, hora: number) => t === "escuro" || (t === "auto" && (hora < 6 || hora >= 18));
export function aplicarTema() {
  document.documentElement.dataset.tema = escuroAgora(temaEscolhido(), new Date().getHours()) ? "escuro" : "claro";
}
export function escolherTema(t: Tema) { localStorage.setItem(CHAVE, t); aplicarTema(); }
/** Liga o tema e confere a hora a cada minuto (o "dia e noite" troca sozinho). Trocou numa janela, troca nas outras na hora. */
export function iniciarTema() { aplicarTema(); setInterval(aplicarTema, 60_000); window.addEventListener("storage", (e) => { if (e.key === CHAVE) aplicarTema(); }); }
