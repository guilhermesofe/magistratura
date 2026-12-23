/** Pergunta e aviso do próprio Prumo. O confirm() e o alert() do navegador NÃO servem: no aplicativo, o plugin de janelas troca o confirm() por um
 *  que responde depois (o código lia como "sim" na hora) e sem permissão para aparecer. Por isso as coisas sumiam sem pergunta (23/12). */
let responder: ((sim: boolean) => void) | null = null;

// registrado antes de todos: com a pergunta aberta, o teclado é só dela (Esc não fecha a apostila nem o mapa que está atrás)
if (typeof window !== "undefined") window.addEventListener("keydown", (e) => {
  if (!responder) return; e.stopImmediatePropagation();
  if (e.key === "Escape") { e.preventDefault(); responder(false); } else if (!["Enter", " ", "Tab"].includes(e.key)) e.preventDefault();
}, true);

function abrir(texto: string, sim: string, nao?: string): Promise<boolean> {
  responder?.(false);
  return new Promise((ok) => {
    const d = document.createElement("dialog"), p = document.createElement("p"), pe = document.createElement("div");
    d.dataset.pergunta = ""; d.className = "m-auto max-w-[380px] rounded-lg border border-black/15 bg-[#fffbf3] p-5 text-[#2b2520] shadow-2xl backdrop:bg-black/35";
    p.className = "text-[15px] leading-snug"; p.textContent = texto; pe.className = "mt-4 flex justify-end gap-2";
    const fim = (r: boolean) => { if (responder !== fim) return; responder = null; d.close(); d.remove(); ok(r); };
    const botao = (nome: string, r: boolean, cls: string) => { const b = document.createElement("button"); b.type = "button"; b.textContent = nome; b.className = `rounded-md px-3 py-1.5 text-[14px] ${cls}`; b.onclick = () => fim(r); pe.append(b); return b; };
    const primeiro = nao ? botao(nao, false, "border border-black/20 hover:bg-black/5") : null, segundo = botao(sim, true, nao ? "bg-[#a33] text-white hover:bg-[#8a2a2a]" : "bg-[#2b2520] text-white");
    for (const t of ["pointerdown", "pointerup", "mousedown", "click", "wheel"]) d.addEventListener(t, (e) => e.stopPropagation());
    d.addEventListener("cancel", (e) => { e.preventDefault(); fim(false); }); d.addEventListener("pointerdown", (e) => { if (e.target === d) { const q = d.getBoundingClientRect(); if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) fim(false); } }); // clicar fora: não
    responder = fim; d.append(p, pe); document.body.append(d); d.showModal(); (primeiro ?? segundo).focus(); // Enter sem querer: não apaga
  });
}
/** Pergunta antes de apagar. Só dá true se a pessoa clicar no botão vermelho. */
export const perguntar = (texto: string, sim = "Apagar") => abrir(texto, sim, "Cancelar");
export const avisar = (texto: string) => void abrir(texto, "Entendi");
