//! Prumo — conversa com a ponte do Google Drive (Apps Script) para sincronizar com o celular.
//! Fica no Rust porque o Google não libera o acesso direto da página do app (CORS).

const ORIGEM: &str = "https://script.google.com/macros/s/";

/// Sem `corpo`: lê o arquivo de sincronização. Com `corpo` (JSON): grava a parte do PC e devolve o arquivo.
#[tauri::command]
pub async fn sync_drive(url: String, corpo: Option<String>) -> Result<String, String> {
    let segundos = if corpo.as_ref().is_some_and(|c| c.len() > 200_000) { 180 } else { 30 }; // fotos da galeria: envio maior
    enviar(url, corpo, segundos).await
}

async fn enviar(url: String, corpo: Option<String>, segundos: u64) -> Result<String, String> {
    if !url.starts_with(ORIGEM) {
        return Err("o link precisa ser o da ponte do Google (script.google.com)".into());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let cliente = reqwest::blocking::Client::builder()
            .timeout(std::time::Duration::from_secs(segundos))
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

fn caminho_temp(app: &tauri::AppHandle) -> Result<std::path::PathBuf, String> {
    use tauri::Manager;
    let dir = app.path().app_cache_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("prumo-backup.db"))
}

/// Caminho livre para o VACUUM INTO (apaga a cópia anterior) e limpa os backups velhos de Documentos.
#[tauri::command]
pub fn preparar_backup_drive(app: tauri::AppHandle) -> Result<String, String> {
    use tauri::Manager;
    let c = caminho_temp(&app)?;
    let _ = std::fs::remove_file(&c);
    if let Ok(docs) = app.path().document_dir() {
        if let Ok(lista) = std::fs::read_dir(docs) {
            for e in lista.flatten() {
                if e.file_name().to_string_lossy().starts_with("Prumo-backup-") && e.path().is_dir() {
                    let _ = std::fs::remove_dir_all(e.path());
                }
            }
        }
    }
    Ok(c.to_string_lossy().into_owned())
}

pub(crate) fn base64(dados: &[u8]) -> String {
    const T: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut s = String::with_capacity(dados.len().div_ceil(3) * 4);
    for b in dados.chunks(3) {
        let n = (b[0] as u32) << 16 | (*b.get(1).unwrap_or(&0) as u32) << 8 | *b.get(2).unwrap_or(&0) as u32;
        for i in 0..4 {
            if i <= b.len() { s.push(T[(n >> (18 - 6 * i) & 63) as usize] as char) } else { s.push('=') }
        }
    }
    s
}

/// Envia a cópia do banco para a pasta Prumo/backup do Drive (a ponte guarda só as 4 mais novas).
#[tauri::command]
pub async fn enviar_backup_drive(app: tauri::AppHandle, url: String, nome: String) -> Result<String, String> {
    let c = caminho_temp(&app)?;
    let banco = std::fs::read(&c).map_err(|e| e.to_string())?;
    let _ = std::fs::remove_file(&c);
    // Compacta (o banco cai para uma fração do tamanho) para caber no envio ao Google
    let mut zip = zip::ZipWriter::new(std::io::Cursor::new(Vec::new()));
    zip.start_file(nome.trim_end_matches(".zip"), zip::write::SimpleFileOptions::default()).map_err(|e| e.to_string())?;
    std::io::Write::write_all(&mut zip, &banco).map_err(|e| e.to_string())?;
    let dados = zip.finish().map_err(|e| e.to_string())?.into_inner();
    let nome = format!("{}.zip", nome.trim_end_matches(".zip"));
    let k = url.split("k=").nth(1).unwrap_or("").split('&').next().unwrap_or("").to_string();
    let k = k.replace("%20", " ");
    let corpo = format!(r#"{{"k":{},"parte":"backup","nome":{},"dados":"{}"}}"#,
        serde_json::to_string(&k).map_err(|e| e.to_string())?,
        serde_json::to_string(&nome).map_err(|e| e.to_string())?, base64(&dados));
    enviar(url, Some(corpo), 300).await
}

fn copiar(de: &std::path::Path, para: &std::path::Path) -> std::io::Result<()> {
    std::fs::create_dir_all(para)?;
    for e in std::fs::read_dir(de)? {
        let e = e?;
        let alvo = para.join(e.file_name());
        if e.path().is_dir() { copiar(&e.path(), &alvo)?; }
        else if !alvo.exists() || std::fs::metadata(&alvo)?.len() != e.metadata()?.len() { std::fs::copy(e.path(), &alvo)?; }
    }
    Ok(())
}

/// Move uma pasta (ex.: apostilas do OneDrive para o PC): copia tudo, confere e só então apaga a origem.
#[tauri::command]
pub async fn mover_pasta(origem: String, destino: String) -> Result<bool, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let (de, para) = (std::path::PathBuf::from(&origem), std::path::PathBuf::from(&destino));
        if !de.is_dir() { return Ok(false); }
        copiar(&de, &para).map_err(|e| e.to_string())?;
        std::fs::remove_dir_all(&de).map_err(|e| e.to_string())?;
        Ok(true)
    }).await.map_err(|e| e.to_string())?
}

#[cfg(test)]
mod testes {
    #[test]
    fn move_pasta() {
        let base = std::env::temp_dir().join("prumo-mover");
        let _ = std::fs::remove_dir_all(&base);
        std::fs::create_dir_all(base.join("de/Civil")).unwrap();
        std::fs::write(base.join("de/Civil/a.pdf"), b"x").unwrap();
        let ok = tauri::async_runtime::block_on(super::mover_pasta(base.join("de").display().to_string(), base.join("para").display().to_string())).unwrap();
        assert!(ok && base.join("para/Civil/a.pdf").exists() && !base.join("de").exists());
    }

    #[test]
    fn base64_confere() {
        assert_eq!(super::base64(b"Man"), "TWFu");
        assert_eq!(super::base64(b"Ma"), "TWE=");
        assert_eq!(super::base64(b"M"), "TQ==");
    }
}
