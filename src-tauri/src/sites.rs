//! Janelas do Prumo para o Buscador Dizer o Direito, o Qconcursos e o G7 Jurídico.
//!
//! Cada site abre numa janela própria do app (no Windows, o motor é o Edge/WebView2),
//! que guarda a sessão como um navegador. A senha fica no cofre do sistema
//! (Gerenciador de Credenciais do Windows) e só é usada para preencher a tela de login;
//! nada é enviado ou clicado sozinho.

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, LogicalPosition, LogicalSize, Manager, WebviewUrl, WebviewWindowBuilder};

const SERVICO: &str = "VerLex"; // nome do cofre: não mudar (as senhas salvas ficam nele)

struct Site {
    rotulo: &'static str,
    titulo: &'static str,
    dominio: &'static str,
}

fn site(id: &str) -> Result<Site, String> {
    match id {
        "dizer" => Ok(Site { rotulo: "site-dizer", titulo: "Buscador Dizer o Direito", dominio: "dizerodireito.com.br" }),
        "qconcursos" => Ok(Site { rotulo: "site-qconcursos", titulo: "Qconcursos", dominio: "qconcursos.com" }),
        "g7" => Ok(Site { rotulo: "site-g7", titulo: "G7 Jurídico", dominio: "g7juridico.com.br" }),
        _ => Err(format!("site desconhecido: {id}")),
    }
}

#[derive(Serialize, Deserialize)]
struct Credencial {
    usuario: String,
    senha: String,
}

fn cofre(id: &str) -> Result<keyring::Entry, String> {
    keyring::Entry::new(SERVICO, id).map_err(|e| e.to_string())
}

fn ler_credencial(id: &str) -> Option<Credencial> {
    let texto = cofre(id).ok()?.get_password().ok()?;
    serde_json::from_str(&texto).ok()
}

/// Script que preenche usuário e senha quando a tela de login aparece.
/// Só age no domínio do próprio site e nunca envia o formulário.
fn script_de_login(dominio: &str, c: &Credencial) -> String {
    let dados = serde_json::json!({ "dominio": dominio, "usuario": c.usuario, "senha": c.senha });
    format!(
        r#"(() => {{
  const d = {dados};
  if (!location.hostname.endsWith(d.dominio)) return;
  const definir = (el, v) => {{
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", {{ bubbles: true }}));
    el.dispatchEvent(new Event("change", {{ bubbles: true }}));
  }};
  const visivel = (el) => el && el.offsetParent !== null && !el.disabled && !el.readOnly;
  const CAMPO_USUARIO = 'input[type="email"], input[autocomplete="username"], input[autocomplete="email"], input[name*="mail" i], input[id*="mail" i], input[name*="login" i], input[name*="user" i], input[name*="cpf" i], input[placeholder*="mail" i], input[placeholder*="cpf" i], input[placeholder*="usu" i]';
  // O navegador interno pode ter guardado a senha antiga: o Prumo escreve por cima uma vez por campo
  const feitos = new WeakSet();
  const preencher = () => {{
    // Usuário: também quando a senha só aparece no 2º passo (tela em etapas)
    for (const u of document.querySelectorAll(CAMPO_USUARIO)) {{
      if (visivel(u) && !u.value && u.type !== "password") definir(u, d.usuario);
    }}
    for (const senha of document.querySelectorAll('input[type="password"]')) {{
      if (!visivel(senha) || feitos.has(senha)) continue;
      feitos.add(senha);
      senha.setAttribute("autocomplete", "new-password");
      const form = senha.form || document;
      const usuario = [...form.querySelectorAll(CAMPO_USUARIO + ', input[type="text"]')].find(visivel);
      if (usuario && !usuario.value) definir(usuario, d.usuario);
      definir(senha, d.senha);
    }}
  }};
  setInterval(preencher, 1500);
  new MutationObserver(preencher).observe(document.documentElement, {{ childList: true, subtree: true }});
  document.addEventListener("DOMContentLoaded", preencher);
}})();"#
    )
}

/// Abre (ou reaproveita) a janela do site no endereço indicado.
#[tauri::command]
pub async fn abrir_site(app: AppHandle, id: String, url: String) -> Result<(), String> {
    let s = site(&id)?;
    let destino: url::Url = url.parse().map_err(|e| format!("endereço inválido: {e}"))?;
    if !destino.host_str().is_some_and(|h| h.ends_with(s.dominio)) {
        return Err(format!("o endereço precisa ser do {}", s.titulo));
    }
    if let Some(janela) = app.get_webview_window(s.rotulo) {
        janela.navigate(destino).map_err(|e| e.to_string())?;
        let _ = janela.unminimize();
        return janela.set_focus().map_err(|e| e.to_string());
    }
    let mut construtor = WebviewWindowBuilder::new(&app, s.rotulo, WebviewUrl::External(destino))
        .title(format!("{} · Prumo", s.titulo))
        .inner_size(1280.0, 860.0)
        .min_inner_size(800.0, 600.0);
    if let Some(c) = ler_credencial(&id) {
        construtor = construtor.initialization_script(&script_de_login(s.dominio, &c));
    }
    construtor.build().map(|_| ()).map_err(|e| e.to_string())
}

/// Site dentro da janela principal, num quadro ao lado da apostila (tela dividida).
/// Cria o painel na primeira vez; depois só muda o tamanho e a posição (em pixels lógicos).
#[tauri::command]
pub async fn painel_site(app: AppHandle, id: String, url: String, x: f64, y: f64, largura: f64, altura: f64) -> Result<(), String> {
    let s = site(&id)?;
    let rotulo = format!("painel-{id}");
    let posicao = LogicalPosition::new(x, y);
    let tamanho = LogicalSize::new(largura.max(50.0), altura.max(50.0));
    if let Some(painel) = app.get_webview(&rotulo) {
        let _ = painel.show();
        painel.set_position(posicao).map_err(|e| e.to_string())?;
        return painel.set_size(tamanho).map_err(|e| e.to_string());
    }
    let destino: url::Url = url.parse().map_err(|e| format!("endereço inválido: {e}"))?;
    if !destino.host_str().is_some_and(|h| h.ends_with(s.dominio)) {
        return Err(format!("o endereço precisa ser do {}", s.titulo));
    }
    let janela = app.get_window("main").ok_or("janela principal não encontrada")?;
    let credencial = ler_credencial(&id);
    // Reaberto logo depois de fechar, o painel antigo ainda está saindo ("already exists"): espera e tenta de novo
    let mut tentativa = 0;
    let painel = loop {
        let mut construtor = tauri::webview::WebviewBuilder::new(&rotulo, WebviewUrl::External(destino.clone()));
        // Tela cheia do player só dentro do quadro (sem pedir tela cheia ao Windows)
        construtor = construtor.initialization_script_for_all_frames(include_str!("tela_cheia.js"));
        if let Some(c) = &credencial {
            construtor = construtor.initialization_script(&script_de_login(s.dominio, c));
        }
        if id == "g7" {
            // Janelinha de vídeo arrastável + botão "Vídeo solto"
            construtor = construtor.initialization_script(include_str!("video_solto.js"));
        }
        match janela.add_child(construtor, posicao, tamanho) {
            Ok(p) => break p,
            Err(e) if tentativa < 20 && e.to_string().contains("already exists") => {
                tentativa += 1;
                tokio_espera().await;
                if let Some(p) = app.get_webview(&rotulo) {
                    let _ = p.show();
                    let _ = p.set_position(posicao);
                    let _ = p.set_size(tamanho);
                    return Ok(());
                }
            }
            Err(e) => return Err(e.to_string()),
        }
    };
    #[cfg(windows)]
    tela_cheia_so_no_quadro(&app, &painel);
    #[cfg(not(windows))]
    let _ = painel;
    Ok(())
}

/// Tela cheia do vídeo (ex.: botão do player do G7) fica só no quadro ou na caixinha flutuante.
/// O Tauri põe a janela inteira do Prumo em tela cheia quando um site pede; aqui ela volta ao normal
/// logo em seguida, e o vídeo continua ocupando só o espaço do quadro.
#[cfg(windows)]
fn tela_cheia_so_no_quadro(app: &AppHandle, painel: &tauri::Webview) {
    use webview2_com::ContainsFullScreenElementChangedEventHandler;
    let janela = app.get_window("main");
    let _ = painel.with_webview(move |w| unsafe {
        let Ok(core) = w.controller().CoreWebView2() else { return };
        let mut token = 0;
        let _ = core.add_ContainsFullScreenElementChanged(
            &ContainsFullScreenElementChangedEventHandler::create(Box::new(move |_, _| {
                // O Tauri aplica a tela cheia da janela depois deste aviso: desfaz um instante depois (duas vezes, por garantia)
                if let Some(j) = janela.clone() {
                    std::thread::spawn(move || {
                        for espera in [150, 500] {
                            std::thread::sleep(std::time::Duration::from_millis(espera));
                            if j.is_fullscreen().unwrap_or(false) {
                                let _ = j.set_fullscreen(false);
                            }
                        }
                    });
                }
                Ok(())
            })),
            &mut token,
        );
    });
}

/// G7 numa janela própria, sempre por cima de tudo: o vídeo flutua fora do Prumo (sobre qualquer programa).
#[tauri::command]
pub async fn video_fora(app: AppHandle, url: String) -> Result<(), String> {
    let s = site("g7")?;
    let destino: url::Url = url.parse().map_err(|e| format!("endereço inválido: {e}"))?;
    if !destino.host_str().is_some_and(|h| h.ends_with(s.dominio)) {
        return Err(format!("o endereço precisa ser do {}", s.titulo));
    }
    if let Some(janela) = app.get_webview_window("g7-solto") {
        let _ = janela.unminimize();
        return janela.set_focus().map_err(|e| e.to_string());
    }
    let mut construtor = WebviewWindowBuilder::new(&app, "g7-solto", WebviewUrl::External(destino))
        .title("G7 · Prumo")
        .inner_size(560.0, 380.0)
        .min_inner_size(280.0, 180.0)
        .always_on_top(true)
        .initialization_script_for_all_frames(include_str!("tela_cheia.js"))
        .initialization_script(include_str!("video_solto.js"));
    if let Some(c) = ler_credencial("g7") {
        construtor = construtor.initialization_script(&script_de_login(s.dominio, &c));
    }
    construtor.build().map(|_| ()).map_err(|e| e.to_string())
}

/// Fecha o quadro do site (ao tirá-lo da tela dividida ou fechar a apostila).
#[tauri::command]
pub fn fechar_painel_site(app: AppHandle, id: String) -> Result<(), String> {
    site(&id)?;
    match app.get_webview(&format!("painel-{id}")) {
        Some(painel) => {
            // No Windows o close() do quadro às vezes não some da tela: antes, tira o site da frente
            let _ = painel.set_position(LogicalPosition::new(-10000.0, -10000.0));
            let _ = painel.set_size(LogicalSize::new(1.0, 1.0));
            let _ = painel.hide();
            painel.close().map_err(|e| e.to_string())
        }
        None => Ok(()),
    }
}

/// Endereço aberto no quadro do site dentro do app (para reabrir onde parou).
#[tauri::command]
pub fn endereco_do_painel(app: AppHandle, id: String) -> Result<Option<String>, String> {
    site(&id)?;
    match app.get_webview(&format!("painel-{id}")) {
        Some(painel) => painel.url().map(|u| Some(u.to_string())).map_err(|e| e.to_string()),
        None => Ok(None),
    }
}

/// Endereço que está aberto na janela do site, para guardar um filtro montado à mão.
#[tauri::command]
pub fn endereco_do_site(app: AppHandle, id: String) -> Result<Option<String>, String> {
    let s = site(&id)?;
    match app.get_webview_window(s.rotulo) {
        Some(janela) => janela.url().map(|u| Some(u.to_string())).map_err(|e| e.to_string()),
        None => Ok(None),
    }
}

/// A senha entra no site pelo script criado junto com a janela: ao trocar a senha,
/// fecha a janela e o quadro abertos, para a próxima abertura já usar a senha nova.
fn fechar_tudo_do_site(app: &AppHandle, id: &str) {
    if let Ok(s) = site(id) {
        if let Some(j) = app.get_webview_window(s.rotulo) { let _ = j.destroy(); }
    }
    let _ = fechar_painel_site(app.clone(), id.to_string());
}

#[tauri::command]
pub fn salvar_credencial(app: AppHandle, id: String, usuario: String, senha: String) -> Result<(), String> {
    site(&id)?;
    let texto = serde_json::to_string(&Credencial { usuario, senha }).map_err(|e| e.to_string())?;
    cofre(&id)?.set_password(&texto).map_err(|e| e.to_string())?;
    fechar_tudo_do_site(&app, &id);
    Ok(())
}

#[tauri::command]
pub fn apagar_credencial(app: AppHandle, id: String) -> Result<(), String> {
    site(&id)?;
    fechar_tudo_do_site(&app, &id);
    match cofre(&id)?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(e) => Err(e.to_string()),
    }
}

/// Usuário salvo (nunca a senha), para mostrar na tela de contas.
#[tauri::command]
pub fn usuario_salvo(id: String) -> Result<Option<String>, String> {
    site(&id)?;
    Ok(ler_credencial(&id).map(|c| c.usuario))
}

#[cfg(test)]
mod testes {
    use super::*;

    #[test]
    fn script_escapa_aspas_e_restringe_dominio() {
        let c = Credencial { usuario: "g@x.com".into(), senha: "a\"b'c</script>".into() };
        let s = script_de_login("qconcursos.com", &c);
        assert!(s.contains(r#""senha":"a\"b'c</script>""#));
        assert!(s.contains("location.hostname.endsWith(d.dominio)"));
        assert!(!s.contains(".submit("));
    }

    #[test]
    fn rejeita_site_desconhecido() {
        assert!(site("google").is_err());
    }
}

/// Abre o YouTube Music como aplicativo (janela própria, sem barra do navegador), usando o
/// Chrome ou o Edge do computador: assim vale o login do Google que já está salvo no navegador,
/// e o Google não bloqueia a entrada como faz com janelas embutidas.
#[tauri::command]
pub async fn abrir_como_app(app: AppHandle, url: String) -> Result<(), String> {
    let destino: url::Url = url.parse().map_err(|e| format!("endereço inválido: {e}"))?;
    if !destino.host_str().is_some_and(|h| h == "music.youtube.com" || h.ends_with("youtube.com")) {
        return Err("só o YouTube Music abre como aplicativo".into());
    }
    let mut candidatos: Vec<std::path::PathBuf> = Vec::new();
    for var in ["ProgramFiles", "ProgramFiles(x86)", "LOCALAPPDATA"] {
        if let Ok(base) = std::env::var(var) {
            candidatos.push(std::path::Path::new(&base).join(r"Google\Chrome\Application\chrome.exe"));
        }
    }
    for var in ["ProgramFiles(x86)", "ProgramFiles"] {
        if let Ok(base) = std::env::var(var) {
            candidatos.push(std::path::Path::new(&base).join(r"Microsoft\Edge\Application\msedge.exe"));
        }
    }
    if let Some(exe) = candidatos.into_iter().find(|p| p.exists()) {
        return std::process::Command::new(exe)
            .arg(format!("--app={destino}"))
            .spawn()
            .map(|_| ())
            .map_err(|e| e.to_string());
    }
    // Sem Chrome nem Edge: abre no navegador padrão
    use tauri_plugin_opener::OpenerExt;
    app.opener().open_url(destino.as_str(), None::<&str>).map_err(|e| e.to_string())
}

async fn tokio_espera() {
    tauri::async_runtime::spawn_blocking(|| std::thread::sleep(std::time::Duration::from_millis(100))).await.ok();
}
