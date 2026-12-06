// Prumo — tela cheia "de mentira" nos sites abertos dentro do app (roda em todos os frames, inclusive o do player).
// O botão de tela cheia do player só faz o vídeo ocupar o quadro/caixinha/janela em que o site está,
// sem pedir tela cheia ao Windows (isso fazia a janela inteira do Prumo piscar em tela cheia).
(function () {
  if (window.__prumoTelaCheia) return;
  window.__prumoTelaCheia = true;
  const CLASSE = "prumo-tela-cheia";
  let atual = null;
  function estilo() {
    if (document.getElementById("prumo-tela-cheia-css")) return;
    const st = document.createElement("style");
    st.id = "prumo-tela-cheia-css";
    st.textContent = "." + CLASSE + "{position:fixed!important;inset:0!important;left:0!important;top:0!important;width:100vw!important;height:100vh!important;" +
      "max-width:none!important;max-height:none!important;margin:0!important;transform:none!important;z-index:2147483647!important;background:#000!important;border:0!important;border-radius:0!important}";
    (document.head || document.documentElement).appendChild(st);
  }
  function avisar(el) {
    for (const t of [el, document]) {
      t.dispatchEvent(new Event("fullscreenchange", { bubbles: true }));
      t.dispatchEvent(new Event("webkitfullscreenchange", { bubbles: true }));
    }
  }
  function aoPai(ligar) { if (window.parent !== window) window.parent.postMessage({ prumoTelaCheia: ligar }, "*"); }
  function marcar(el, ligar) {
    estilo();
    el.classList.toggle(CLASSE, ligar);
    document.documentElement.style.overflow = ligar ? "hidden" : "";
  }
  function entrar(el) {
    if (atual && atual !== el) sair();
    atual = el;
    marcar(el, true);
    aoPai(true);
    avisar(el);
    return Promise.resolve();
  }
  function sair() {
    if (!atual) return Promise.resolve();
    const el = atual;
    atual = null;
    marcar(el, false);
    aoPai(false);
    avisar(el);
    return Promise.resolve();
  }
  Element.prototype.requestFullscreen = function () { return entrar(this); };
  Element.prototype.webkitRequestFullscreen = Element.prototype.requestFullscreen;
  Element.prototype.webkitRequestFullScreen = Element.prototype.requestFullscreen;
  if (window.HTMLVideoElement) HTMLVideoElement.prototype.webkitEnterFullscreen = function () { return entrar(this); };
  Document.prototype.exitFullscreen = sair;
  Document.prototype.webkitExitFullscreen = sair;
  Document.prototype.webkitCancelFullScreen = sair;
  const prop = (nome, get) => { try { Object.defineProperty(Document.prototype, nome, { get, configurable: true }); } catch (e) { /* ignora */ } };
  prop("fullscreenElement", () => atual);
  prop("webkitFullscreenElement", () => atual);
  prop("webkitCurrentFullScreenElement", () => atual);
  prop("fullscreenEnabled", () => true);
  prop("webkitFullscreenEnabled", () => true);
  prop("webkitIsFullScreen", () => !!atual);
  // O player dentro de um iframe pediu tela cheia: aqui fora, o iframe ocupa o espaço todo (e repassa para cima)
  window.addEventListener("message", (e) => {
    if (!e.data || typeof e.data.prumoTelaCheia !== "boolean") return;
    const quadro = [...document.querySelectorAll("iframe")].find((f) => f.contentWindow === e.source);
    if (!quadro) return;
    marcar(quadro, e.data.prumoTelaCheia);
    aoPai(e.data.prumoTelaCheia);
  });
  window.addEventListener("keydown", (e) => { if (e.key === "Escape" && atual) sair(); }, true);
})();
