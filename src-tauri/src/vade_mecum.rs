//! Vade Mecum do VerLex: baixa o texto oficial das leis no Planalto, guarda uma
//! cópia local (para uso off-line) e abre a leitura numa janela própria.

use std::fs;
use std::path::PathBuf;
use std::time::Duration;

use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};

/// Só baixa de fontes oficiais de legislação.
/// Sites oficiais aceitos: Planalto (leis federais), ALMG (Constituição mineira) e LegislaBahia/ALBA (Constituição baiana).
const ORIGENS: &[&str] = &["https://www.planalto.gov.br/", "https://planalto.gov.br/", "https://legislacao.presidencia.gov.br/", "https://www.almg.gov.br/", "https://www.legislabahia.ba.gov.br/", "https://www.al.ba.gov.br/"];

fn pasta_leis(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_config_dir().map_err(|e| e.to_string())?.join("leis");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

fn arquivo_da_lei(app: &AppHandle, id: &str) -> Result<PathBuf, String> {
    if id.is_empty() || !id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_') {
        return Err(format!("identificador de lei inválido: {id}"));
    }
    Ok(pasta_leis(app)?.join(format!("{id}.html")))
}

/// O Planalto publica em Windows-1252 na maior parte das páginas; algumas vêm em UTF-8.
pub fn decodificar(bytes: &[u8]) -> String {
    // texto com acentos em Windows-1252 quase nunca é UTF-8 válido; a ALMG manda UTF-8 sem declarar no começo da página
    if let Ok(t) = std::str::from_utf8(bytes) {
        return t.to_string();
    }
    let (texto, _, _) = encoding_rs::WINDOWS_1252.decode(bytes);
    texto.into_owned()
}

/// Cópia local da lei, se já foi baixada: (html, data da cópia em segundos desde 1970).
#[tauri::command]
pub fn lei_em_cache(app: AppHandle, id: String) -> Result<Option<(String, u64)>, String> {
    let caminho = arquivo_da_lei(&app, &id)?;
    if !caminho.exists() {
        return Ok(None);
    }
    let html = fs::read_to_string(&caminho).map_err(|e| e.to_string())?;
    let quando = fs::metadata(&caminho)
        .and_then(|m| m.modified())
        .ok()
        .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
        .map(|d| d.as_secs())
        .unwrap_or(0);
    Ok(Some((html, quando)))
}

fn baixar_bytes(url: &str) -> Result<Vec<u8>, String> {
    let cliente = reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(90))
        .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) VerLex/0.1")
        .build()
        .map_err(|e| e.to_string())?;
    let resposta = cliente.get(url).send().map_err(|e| format!("não foi possível acessar o site oficial: {e}"))?;
    if !resposta.status().is_success() {
        return Err(format!("o site respondeu {} para {url}", resposta.status()));
    }
    resposta.bytes().map(|b| b.to_vec()).map_err(|e| e.to_string())
}

/// Lei publicada só em PDF (ex.: Constituição da Bahia na ALBA): devolve os bytes; o texto é
/// extraído na janela e guardado com `guardar_lei`.
#[tauri::command]
pub async fn baixar_pdf_lei(url: String) -> Result<tauri::ipc::Response, String> {
    if !ORIGENS.iter().any(|o| url.starts_with(o)) {
        return Err("o Vade Mecum só baixa leis dos sites oficiais".into());
    }
    let bytes = tauri::async_runtime::spawn_blocking(move || baixar_bytes(&url)).await.map_err(|e| e.to_string())??;
    Ok(tauri::ipc::Response::new(bytes))
}

/// Guarda a cópia local de uma lei montada na janela (texto extraído de PDF).
#[tauri::command]
pub fn guardar_lei(app: AppHandle, id: String, html: String) -> Result<(), String> {
    fs::write(arquivo_da_lei(&app, &id)?, html).map_err(|e| e.to_string())
}

/// Baixa a lei do Planalto, guarda a cópia local e devolve o HTML já decodificado.
#[tauri::command]
pub async fn baixar_lei(app: AppHandle, id: String, url: String) -> Result<String, String> {
    if !ORIGENS.iter().any(|o| url.starts_with(o)) {
        return Err("o Vade Mecum só baixa leis dos sites oficiais (Planalto, ALMG, LegislaBahia e ALBA)".into());
    }
    let caminho = arquivo_da_lei(&app, &id)?;
    let html = tauri::async_runtime::spawn_blocking(move || -> Result<String, String> {
        let cliente = reqwest::blocking::Client::builder()
            .timeout(Duration::from_secs(60))
            .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) VerLex/0.1")
            .build()
            .map_err(|e| e.to_string())?;
        let resposta = cliente.get(&url).send().map_err(|e| format!("não foi possível acessar o Planalto: {e}"))?;
        if !resposta.status().is_success() {
            return Err(format!("o Planalto respondeu {} para {url}", resposta.status()));
        }
        let bytes = resposta.bytes().map_err(|e| e.to_string())?;
        Ok(decodificar(&bytes))
    })
    .await
    .map_err(|e| e.to_string())??;
    fs::write(&caminho, &html).map_err(|e| e.to_string())?;
    Ok(html)
}

/// Abre (ou traz à frente) a janela do Vade Mecum.
#[tauri::command]
pub async fn abrir_vade_mecum(app: AppHandle) -> Result<(), String> {
    if let Some(janela) = app.get_webview_window("vademecum") {
        let _ = janela.unminimize();
        return janela.set_focus().map_err(|e| e.to_string());
    }
    WebviewWindowBuilder::new(&app, "vademecum", WebviewUrl::App("index.html#vademecum".into()))
        .title("Vade Mecum · VerLex")
        .inner_size(1180.0, 900.0)
        .min_inner_size(760.0, 560.0)
        .build()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

/// Abre (ou traz à frente) o mapa da jurisprudência numa janela própria.
#[tauri::command]
pub async fn abrir_mapa_juris(app: AppHandle) -> Result<(), String> {
    if let Some(janela) = app.get_webview_window("mapajuris") {
        let _ = janela.unminimize();
        return janela.set_focus().map_err(|e| e.to_string());
    }
    WebviewWindowBuilder::new(&app, "mapajuris", WebviewUrl::App("index.html#mapajuris".into()))
        .title("Mapa da jurisprudência · VerLex")
        .inner_size(1280.0, 860.0)
        .min_inner_size(760.0, 560.0)
        .build()
        .map(|_| ())
        .map_err(|e| e.to_string())
}

#[cfg(test)]
mod testes {
    use super::decodificar;

    #[test]
    fn decodifica_windows_1252() {
        // "Art. 5º" com º (0xBA) e "Constituição" com ç (0xE7) e ã (0xE3) em Windows-1252
        let bytes = b"<html>Art. 5\xBA Constitui\xE7\xE3o</html>";
        assert_eq!(decodificar(bytes), "<html>Art. 5º Constituição</html>");
    }

    #[test]
    fn respeita_utf8_declarado() {
        let html = "<meta charset=\"utf-8\"><p>Art. 1º São Paulo</p>";
        assert_eq!(decodificar(html.as_bytes()), html);
    }
}
