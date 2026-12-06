//! Prumo Celular: avisos da rotina no Android (o app só agenda; quem avisa é o sistema).
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Prumo Celular");
}
