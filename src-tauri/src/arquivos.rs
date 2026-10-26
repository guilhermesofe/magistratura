//! Biblioteca do Verlex: apostilas, slides, contos, músicas e imagens são
//! copiados para a pasta de dados do app, para que nunca dependam do local original.

use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use tauri::{ipc::Response, AppHandle, Manager};

/// Formatos aceitos na biblioteca.
const EXTENSOES: &[&str] = &["pdf", "docx", "mp3", "m4a", "wav", "ogg", "png", "jpg", "jpeg", "webp", "gif"];

/// A pasta mantém o nome "pdfs" de quando só havia PDFs, para não mover arquivos já guardados.
fn pasta_pdfs(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|e| e.to_string())?
        .join("pdfs");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

/// Aceita só nomes simples gerados pelo próprio app, nunca caminhos.
fn nome_seguro(nome: &str) -> Result<&str, String> {
    let valido = !nome.is_empty()
        && EXTENSOES.iter().any(|e| nome.ends_with(&format!(".{e}")))
        && nome
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_' || c == '.')
        && !nome.contains("..");
    if valido {
        Ok(nome)
    } else {
        Err(format!("nome de arquivo inválido: {nome}"))
    }
}

/// Copia o arquivo de `origem` para a biblioteca e devolve o nome interno.
#[tauri::command]
pub fn importar_pdf(app: AppHandle, origem: String) -> Result<String, String> {
    let origem = Path::new(&origem);
    let extensao = origem
        .extension()
        .and_then(|e| e.to_str())
        .map(str::to_ascii_lowercase)
        .filter(|e| EXTENSOES.contains(&e.as_str()))
        .ok_or_else(|| format!("formato não suportado: {}", origem.display()))?;
    let base: String = origem
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("arquivo")
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() { c } else { '_' })
        .take(60)
        .collect();
    let carimbo = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_err(|e| e.to_string())?
        .as_nanos();
    let nome = format!("{carimbo}-{base}.{extensao}");
    fs::copy(origem, pasta_pdfs(&app)?.join(&nome))
        .map_err(|e| format!("não foi possível copiar {}: {e}", origem.display()))?;
    Ok(nome)
}

/// Lê o arquivo da biblioteca como bytes, para o visualizador embutido.
#[tauri::command]
pub fn ler_pdf(app: AppHandle, nome: String) -> Result<Response, String> {
    let caminho = pasta_pdfs(&app)?.join(nome_seguro(&nome)?);
    fs::read(caminho).map(Response::new).map_err(|e| e.to_string())
}

/// Caminho absoluto, para abrir o arquivo no programa padrão do sistema.
#[tauri::command]
pub fn caminho_pdf(app: AppHandle, nome: String) -> Result<String, String> {
    let caminho = pasta_pdfs(&app)?.join(nome_seguro(&nome)?);
    Ok(caminho.to_string_lossy().into_owned())
}

#[tauri::command]
pub fn excluir_pdf(app: AppHandle, nome: String) -> Result<(), String> {
    let caminho = pasta_pdfs(&app)?.join(nome_seguro(&nome)?);
    match fs::remove_file(caminho) {
        Err(e) if e.kind() != std::io::ErrorKind::NotFound => Err(e.to_string()),
        _ => Ok(()),
    }
}

/// Cria a pasta de backup em Documentos e copia a biblioteca para ela.
/// O banco é gravado na mesma pasta pelo front-end (VACUUM INTO).
#[tauri::command]
pub fn preparar_backup(app: AppHandle, pasta: String) -> Result<String, String> {
    let destino = app
        .path()
        .document_dir()
        .map_err(|e| e.to_string())?
        .join(&pasta);
    let destino_pdfs = destino.join("pdfs");
    fs::create_dir_all(&destino_pdfs).map_err(|e| e.to_string())?;
    for entrada in fs::read_dir(pasta_pdfs(&app)?).map_err(|e| e.to_string())? {
        let entrada = entrada.map_err(|e| e.to_string())?;
        fs::copy(entrada.path(), destino_pdfs.join(entrada.file_name())).map_err(|e| e.to_string())?;
    }
    Ok(destino.to_string_lossy().into_owned())
}
