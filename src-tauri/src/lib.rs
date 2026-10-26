use tauri_plugin_sql::{Migration, MigrationKind};

/// Migrações do banco local. Nunca edite uma migração já publicada:
/// crie uma nova versão para preservar o histórico SM-2 existente.
fn migrations() -> Vec<Migration> {
    vec![
        Migration {
            version: 1,
            description: "schema inicial",
            sql: include_str!("../migrations/001_schema.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 2,
            description: "materias iniciais",
            sql: include_str!("../migrations/002_seed_materias.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "direito administrativo intensivo i",
            sql: include_str!("../migrations/003_adm_intensivo_i.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 4,
            description: "direito administrativo intensivo i completo",
            sql: include_str!("../migrations/004_adm_intensivo_i_completo.sql"),
            kind: MigrationKind::Up,
        },
    ]
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:verlex.db", migrations())
                .build(),
        )
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o Verlex");
}
