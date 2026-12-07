//! Prumo Celular: avisos da rotina no Android (o app só agenda; quem avisa é o sistema),
//! vibração ao tocar e o arquivo que o widget da tela inicial lê.
use tauri::Manager;

/// Grava o que o widget mostra (próximo item da rotina, aula). O widget procura este arquivo na pasta do app.
#[tauri::command]
fn salvar_widget(app: tauri::AppHandle, json: String) -> Result<(), String> {
    let pasta = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&pasta).map_err(|e| e.to_string())?;
    std::fs::write(pasta.join("prumo-widget.json"), json).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_haptics::init())
        .invoke_handler(tauri::generate_handler![salvar_widget])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Prumo Celular");
}
