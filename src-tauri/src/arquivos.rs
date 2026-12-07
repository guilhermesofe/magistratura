//! Biblioteca do Prumo: apostilas, slides, contos, músicas e imagens são
//! copiados para a pasta de dados do app, para que nunca dependam do local original.

use std::fs;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

use tauri::{ipc::Response, AppHandle, Manager};

/// Formatos aceitos na biblioteca.
const EXTENSOES: &[&str] = &["glb", "pdf", "docx", "mp3", "m4a", "wav", "ogg", "webm", "png", "jpg", "jpeg", "webp", "gif"];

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
pub async fn importar_pdf(app: AppHandle, origem: String) -> Result<String, String> {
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

/// Ano de criação gravado dentro de um PDF (dicionário Info ou metadados XMP).
/// Serve para escolher a versão mais nova quando há duas apostilas da mesma aula.
#[tauri::command]
pub fn ano_do_pdf(caminho: String) -> Option<u32> {
    if !caminho.to_ascii_lowercase().ends_with(".pdf") {
        return None;
    }
    let bytes = fs::read(&caminho).ok()?;
    let ano_apos = |marca: &[u8]| -> Option<u32> {
        let i = bytes.windows(marca.len()).position(|w| w == marca)? + marca.len();
        let resto = &bytes[i..bytes.len().min(i + 40)];
        let inicio = resto.iter().position(|b| b.is_ascii_digit())?;
        let digitos = resto.get(inicio..inicio + 4)?;
        std::str::from_utf8(digitos).ok()?.parse().ok()
    };
    ano_apos(b"/CreationDate").or_else(|| ano_apos(b"<xmp:CreateDate>"))
}

/// Lê o arquivo da biblioteca como bytes, para o visualizador embutido.
#[tauri::command]
pub async fn ler_pdf(app: AppHandle, nome: String) -> Result<Response, String> {
    let caminho = pasta_pdfs(&app)?.join(nome_seguro(&nome)?);
    fs::read(caminho).map(Response::new).map_err(|e| e.to_string())
}

/// Caminho absoluto, para abrir o arquivo no programa padrão do sistema.
#[tauri::command]
pub fn caminho_pdf(app: AppHandle, nome: String) -> Result<String, String> {
    let caminho = pasta_pdfs(&app)?.join(nome_seguro(&nome)?);
    Ok(caminho.to_string_lossy().into_owned())
}

/// Renomeia um arquivo da biblioteca (os dois nomes passam pela mesma checagem de segurança).
#[tauri::command]
pub async fn renomear_pdf(app: AppHandle, antigo: String, novo: String) -> Result<(), String> {
    let dir = pasta_pdfs(&app)?;
    let (de, para) = (dir.join(nome_seguro(&antigo)?), dir.join(nome_seguro(&novo)?));
    if para.exists() {
        return Err(format!("já existe um arquivo chamado {novo}"));
    }
    fs::rename(de, para).map_err(|e| e.to_string())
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
pub async fn preparar_backup(app: AppHandle, pasta: String) -> Result<String, String> {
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

#[cfg(test)]
mod testes {
    use super::ano_do_pdf;

    fn pdf_temporario(nome: &str, conteudo: &[u8]) -> String {
        let caminho = std::env::temp_dir().join(nome);
        std::fs::write(&caminho, conteudo).unwrap();
        caminho.to_string_lossy().into_owned()
    }

    #[test]
    fn le_ano_do_dicionario_info() {
        let c = pdf_temporario("prumo-info.pdf", b"%PDF-1.7 ... /CreationDate (D:20250412162654+00'00') ...");
        assert_eq!(ano_do_pdf(c), Some(2025));
    }

    #[test]
    fn le_ano_do_xmp() {
        let c = pdf_temporario("prumo-xmp.pdf", b"%PDF-1.7 <xmp:CreateDate>2024-05-01T10:00:00</xmp:CreateDate>");
        assert_eq!(ano_do_pdf(c), Some(2024));
    }

    #[test]
    fn ignora_arquivos_que_nao_sao_pdf() {
        let c = pdf_temporario("prumo.mp3", b"/CreationDate (D:2025");
        assert_eq!(ano_do_pdf(c), None);
    }
}

/// Lê um pacote de conteúdo (.json) escolhido pelo usuário no diálogo de arquivos.
#[tauri::command]
pub async fn ler_pacote(caminho: String) -> Result<String, String> {
    let c = Path::new(&caminho);
    if c.extension().and_then(|e| e.to_str()).map(|e| e.eq_ignore_ascii_case("json")) != Some(true) {
        return Err("Escolha um arquivo .json".into());
    }
    let tam = fs::metadata(c).map_err(|e| e.to_string())?.len();
    if tam > 50 * 1024 * 1024 {
        return Err("Pacote grande demais".into());
    }
    fs::read_to_string(c).map_err(|e| e.to_string())
}

/// Um arquivo do pacote de biblioteca, já copiado para a pasta do app.
#[derive(serde::Serialize, serde::Deserialize, Clone)]
pub struct EntradaPacote {
    pub materia: String,
    pub curso: String,
    pub aula: i64,
    pub tipo: String,
    pub nome_original: String,
    #[serde(default)]
    pub caminho: String,
    #[serde(default)]
    pub arquivo: String,
}

/// Abre um pacote .zip da biblioteca (com manifest.json), copia os arquivos
/// para a pasta do app e devolve o que entrou, para o front ligar cada um à aula.
#[tauri::command]
pub async fn importar_pacote_biblioteca(app: AppHandle, caminho: String) -> Result<Vec<EntradaPacote>, String> {
    let f = fs::File::open(&caminho).map_err(|e| e.to_string())?;
    let mut zip = zip::ZipArchive::new(f).map_err(|e| format!("pacote inválido: {e}"))?;
    let manifesto: Vec<EntradaPacote> = {
        let mut m = zip.by_name("manifest.json").map_err(|_| "pacote sem manifest.json".to_string())?;
        let mut s = String::new();
        std::io::Read::read_to_string(&mut m, &mut s).map_err(|e| e.to_string())?;
        serde_json::from_str(&s).map_err(|e| e.to_string())?
    };
    let pasta = pasta_pdfs(&app)?;
    let mut saida = Vec::new();
    for (i, mut e) in manifesto.into_iter().enumerate() {
        let ext = Path::new(&e.nome_original)
            .extension()
            .and_then(|x| x.to_str())
            .map(str::to_ascii_lowercase)
            .filter(|x| EXTENSOES.contains(&x.as_str()))
            .ok_or_else(|| format!("formato não suportado: {}", e.nome_original))?;
        let carimbo = SystemTime::now().duration_since(UNIX_EPOCH).map_err(|e| e.to_string())?.as_nanos();
        let nome = format!("{carimbo}{i:04}-pacote.{ext}");
        let mut origem = zip.by_name(&e.caminho).map_err(|_| format!("arquivo ausente no pacote: {}", e.caminho))?;
        let mut destino = fs::File::create(pasta.join(&nome)).map_err(|e| e.to_string())?;
        std::io::copy(&mut origem, &mut destino).map_err(|e| e.to_string())?;
        e.arquivo = nome;
        saida.push(e);
    }
    Ok(saida)
}

/// Apaga da biblioteca um arquivo copiado pelo pacote que acabou não sendo ligado a nenhuma aula.
#[tauri::command]
pub fn descartar_copia(app: AppHandle, nome: String) -> Result<(), String> {
    let caminho = pasta_pdfs(&app)?.join(nome_seguro(&nome)?);
    let _ = fs::remove_file(caminho);
    Ok(())
}

/// Pacotes do Prumo que estão na pasta Downloads (biblioteca, questões, curiosidades).
#[tauri::command]
pub async fn pacotes_no_downloads(app: AppHandle) -> Vec<String> {
    let Ok(dir) = app.path().download_dir() else { return vec![] };
    let Ok(lista) = fs::read_dir(dir) else { return vec![] };
    let mut v: Vec<String> = lista
        .filter_map(|e| e.ok())
        .map(|e| e.path())
        .filter(|p| {
            let n = p.file_name().and_then(|n| n.to_str()).unwrap_or("").to_ascii_lowercase();
            (n.starts_with("prumo-") || n.starts_with("verlex-")) && (n.ends_with(".zip") || n.ends_with(".json"))
        })
        .map(|p| p.to_string_lossy().into_owned())
        .collect();
    v.sort();
    v
}

/// Grava a resposta oral (áudio do microfone, recebido como bytes crus) na biblioteca.
#[tauri::command]
pub fn salvar_audio(app: AppHandle, request: tauri::ipc::Request<'_>) -> Result<String, String> {
    let tauri::ipc::InvokeBody::Raw(bytes) = request.body() else {
        return Err("áudio não recebido".into());
    };
    let carimbo = SystemTime::now().duration_since(UNIX_EPOCH).map_err(|e| e.to_string())?.as_nanos();
    let nome = format!("{carimbo}-oral.webm");
    fs::write(pasta_pdfs(&app)?.join(&nome), bytes).map_err(|e| e.to_string())?;
    Ok(nome)
}

/// PDFs da pasta de apostilas (com subpastas por matéria). Sem pasta informada, usa
/// <pasta do usuário>/magistratura/prumo/apostilas, onde fica o clone do repositório.
/// Devolve pares [subpasta da matéria, caminho completo].
#[tauri::command]
pub fn listar_apostilas(pasta: Option<String>) -> Vec<(String, String)> {
    let raiz = match pasta {
        Some(p) if !p.trim().is_empty() => PathBuf::from(p),
        _ => {
            let casa = std::env::var("USERPROFILE").or_else(|_| std::env::var("HOME")).unwrap_or_default();
            PathBuf::from(casa).join("magistratura").join("prumo").join("apostilas")
        }
    };
    let mut saida = Vec::new();
    let Ok(materias) = fs::read_dir(&raiz) else { return saida };
    for m in materias.flatten() {
        let caminho = m.path();
        if !caminho.is_dir() { continue; }
        let nome = m.file_name().to_string_lossy().to_string();
        let Ok(arquivos) = fs::read_dir(&caminho) else { continue };
        for a in arquivos.flatten() {
            let p = a.path();
            let eh_pdf = p.extension().map(|e| e.to_string_lossy().eq_ignore_ascii_case("pdf")).unwrap_or(false);
            if p.is_file() && eh_pdf { saida.push((nome.clone(), p.to_string_lossy().to_string())); }
        }
    }
    saida
}
