// Prumo — no G7 aberto dentro do app: deixa a janelinha de vídeo do site ser arrastada
// e oferece um botão para soltar o vídeo numa janela flutuante (picture-in-picture).
(function () {
  if (!/g7juridico\.com\.br$/.test(location.hostname)) return;
  const MARCA = "data-prumo-arrastavel";

  // Ancestral com posição fixa (a janelinha do G7) que contém o vídeo
  function janelinha(video) {
    let el = video.parentElement;
    while (el && el !== document.body) {
      const st = getComputedStyle(el);
      if (st.position === "fixed" && el.offsetWidth < innerWidth * 0.8) return el;
      el = el.parentElement;
    }
    return null;
  }

  function tornarArrastavel(caixa) {
    if (caixa.hasAttribute(MARCA)) return;
    caixa.setAttribute(MARCA, "1");
    const alca = document.createElement("div");
    alca.textContent = "⠿ arraste para mover";
    alca.style.cssText = "position:absolute;left:0;right:0;top:0;height:22px;z-index:2147483647;cursor:move;" +
      "background:rgba(0,0,0,.55);color:#fff;font:12px sans-serif;display:flex;align-items:center;justify-content:center;" +
      "border-radius:12px 12px 0 0;opacity:.85;user-select:none";
    caixa.appendChild(alca);
    let ox = 0, oy = 0, arrastando = false;
    alca.addEventListener("pointerdown", (e) => {
      const r = caixa.getBoundingClientRect();
      ox = e.clientX - r.left; oy = e.clientY - r.top; arrastando = true;
      alca.setPointerCapture(e.pointerId); e.preventDefault();
    });
    alca.addEventListener("pointermove", (e) => {
      if (!arrastando) return;
      const x = Math.min(Math.max(0, e.clientX - ox), innerWidth - caixa.offsetWidth);
      const y = Math.min(Math.max(0, e.clientY - oy), innerHeight - caixa.offsetHeight);
      caixa.style.setProperty("left", x + "px", "important");
      caixa.style.setProperty("top", y + "px", "important");
      caixa.style.setProperty("right", "auto", "important");
      caixa.style.setProperty("bottom", "auto", "important");
    });
    alca.addEventListener("pointerup", () => { arrastando = false; });
  }

  // Botão "Vídeo solto": o vídeo vira uma janela flutuante que você move e redimensiona livremente
  function botaoSolto() {
    if (document.getElementById("prumo-video-solto") || !document.pictureInPictureEnabled) return;
    const b = document.createElement("button");
    b.id = "prumo-video-solto";
    b.textContent = "⧉ Vídeo solto";
    b.title = "Soltar o vídeo numa janela flutuante";
    b.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:2147483647;padding:8px 12px;border:0;border-radius:8px;" +
      "background:#1b2233;color:#fff;font:600 13px sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3);display:none";
    b.onclick = async () => {
      try {
        if (document.pictureInPictureElement) return document.exitPictureInPicture();
        const vids = [...document.querySelectorAll("video")].sort((a, b) => b.offsetWidth * b.offsetHeight - a.offsetWidth * a.offsetHeight);
        if (vids[0]) await vids[0].requestPictureInPicture();
      } catch (e) { b.textContent = "Não deu para soltar o vídeo"; }
    };
    document.body.appendChild(b);
  }

  setInterval(() => {
    if (!document.body) return;
    botaoSolto();
    const vids = document.querySelectorAll("video");
    const b = document.getElementById("prumo-video-solto");
    if (b) b.style.display = vids.length ? "block" : "none";
    vids.forEach((v) => { const c = janelinha(v); if (c) tornarArrastavel(c); });
  }, 1000);

  // "Só o vídeo": o player da aula ocupa o quadro inteiro (o resto da página some). Liga/desliga pelo Prumo.
  const CLASSE = "prumo-so-player";
  function player() {
    let melhor = null, area = 0;
    for (const el of document.querySelectorAll("video, iframe")) {
      const r = el.getBoundingClientRect();
      const a = r.width * r.height;
      if (a > area && r.width > 150) { area = a; melhor = el; }
    }
    if (!melhor) return null;
    // Sobe até a caixa do player (com controles), sem pegar a página inteira
    let el = melhor;
    while (el.parentElement && el.parentElement !== document.body) {
      const p = el.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect();
      if (p.height > r.height * 1.35 || p.width > r.width * 1.35) break;
      el = el.parentElement;
    }
    return el;
  }
  function aplicar() {
    const ligado = localStorage.getItem("prumo.soPlayer") === "1";
    document.querySelectorAll("." + CLASSE).forEach((e) => { if (!ligado) { e.classList.remove(CLASSE); e.style.cssText = e.dataset.prumoEstilo || ""; } });
    document.documentElement.style.overflow = ligado ? "hidden" : "";
    if (!ligado) return;
    const alvo = player();
    if (!alvo || alvo.classList.contains(CLASSE)) return;
    alvo.dataset.prumoEstilo = alvo.style.cssText;
    alvo.classList.add(CLASSE);
    alvo.style.cssText += ";position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;z-index:2147483646!important;background:#000!important;border-radius:0!important";
  }
  window.prumoSoPlayer = (ligar) => { localStorage.setItem("prumo.soPlayer", ligar ? "1" : "0"); aplicar(); };
  setInterval(aplicar, 1500);
})();
