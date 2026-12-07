//! Prumo — conversa com a ponte do Google Drive (Apps Script) para sincronizar com o celular.
//! Fica no Rust porque o Google não libera o acesso direto da página do app (CORS).

const ORIGEM: &str = "https://script.google.com/macros/s/";

/// Sem `corpo`: lê o arquivo de sincronização. Com `corpo` (JSON): grava a parte do PC e devolve o arquivo.
#[tauri::command]
pub async fn sync_drive(url: String, corpo: Option<String>) -> Result<String, String> {
    if !url.starts_with(ORIGEM) {
        return Err("o link precisa ser o da ponte do Google (script.google.com)".into());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let cliente = reqwest::blocking::Client::builder()
            .timeout(std::time::Duration::from_secs(30))
            .build()
            .map_err(|e| e.to_string())?;
        let resp = match corpo {
            // text/plain: o Apps Script recebe o corpo em postData.contents; o redirecionamento vira GET (como o Google espera)
            Some(c) => cliente.post(&url).header("Content-Type", "text/plain;charset=utf-8").body(c).send(),
            None => cliente.get(&url).send(),
        }
        .map_err(|e| format!("sem conexão com o Google: {e}"))?;
        if !resp.status().is_success() {
            return Err(format!("o Google respondeu {}", resp.status()));
        }
        resp.text().map_err(|e| e.to_string())
    })
    .await
    .map_err(|e| e.to_string())?
}
