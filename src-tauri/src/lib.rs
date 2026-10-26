mod arquivos;
mod sites;
mod vade_mecum;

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
        Migration {
            version: 5,
            description: "biblioteca de pdfs, cursos e intensivo ii",
            sql: include_str!("../migrations/005_biblioteca_e_cursos.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 6,
            description: "fragrancias do kit",
            sql: include_str!("../migrations/006_fragrancias.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 7,
            description: "disciplinas da magistratura e fragrancias",
            sql: include_str!("../migrations/007_materias_e_fragrancias.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 8,
            description: "direito civil intensivo i",
            sql: include_str!("../migrations/008_civil_intensivo_i.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 9,
            description: "direito civil intensivo i 21 a 25 e intensivo ii",
            sql: include_str!("../migrations/009_civil_i_21_25_e_civil_ii.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 10,
            description: "direito civil intensivo ii aula 6",
            sql: include_str!("../migrations/010_civil_ii_aula_6.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 11,
            description: "direito constitucional intensivo i",
            sql: include_str!("../migrations/011_constitucional_intensivo_i.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 12,
            description: "direito constitucional intensivo i 11 a 14",
            sql: include_str!("../migrations/012_constitucional_i_11_14.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 13,
            description: "direito constitucional intensivo ii",
            sql: include_str!("../migrations/013_constitucional_intensivo_ii.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 14,
            description: "direito constitucional intensivo ii aula 6",
            sql: include_str!("../migrations/014_constitucional_ii_aula_6.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 15,
            description: "biblioteca multimidia",
            sql: include_str!("../migrations/015_biblioteca_multimidia.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 16,
            description: "direito empresarial intensivo i",
            sql: include_str!("../migrations/016_empresarial_intensivo_i.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 17,
            description: "direito empresarial intensivo i 6 a 8",
            sql: include_str!("../migrations/017_empresarial_i_6_8.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 18,
            description: "direito penal intensivo i",
            sql: include_str!("../migrations/018_penal_intensivo_i.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 19,
            description: "direito penal intensivo ii",
            sql: include_str!("../migrations/019_penal_intensivo_ii.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 20,
            description: "direito processual civil intensivo i",
            sql: include_str!("../migrations/020_processo_civil_intensivo_i.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 21,
            description: "direito processual civil intensivo i 4 a 18",
            sql: include_str!("../migrations/021_processo_civil_i_4_18.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 22,
            description: "direito processual civil intensivo ii",
            sql: include_str!("../migrations/022_processo_civil_intensivo_ii.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 23,
            description: "direito processual penal intensivo i",
            sql: include_str!("../migrations/023_processo_penal_intensivo_i.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 24,
            description: "direito processual penal intensivo i 4 a 20",
            sql: include_str!("../migrations/024_processo_penal_i_4_20.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 25,
            description: "titulo da aula 20 de processo penal",
            sql: include_str!("../migrations/025_processo_penal_titulo_aula_20.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 26,
            description: "direito processual penal intensivo ii",
            sql: include_str!("../migrations/026_processo_penal_intensivo_ii.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 27,
            description: "direito processual penal intensivo ii 6 a 9",
            sql: include_str!("../migrations/027_processo_penal_ii_6_9.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 28,
            description: "direito tributario intensivo i e reforma",
            sql: include_str!("../migrations/028_tributario_intensivo_i.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 29,
            description: "direito tributario intensivo ii",
            sql: include_str!("../migrations/029_tributario_intensivo_ii.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 30,
            description: "defesa do patrimonio publico",
            sql: include_str!("../migrations/030_defesa_patrimonio_publico.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 31,
            description: "links dos sites por materia",
            sql: include_str!("../migrations/031_links_dos_sites.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 32,
            description: "paralelos e glossario",
            sql: include_str!("../migrations/032_paralelos_e_glossario.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 33,
            description: "link da aula no g7",
            sql: include_str!("../migrations/033_link_g7.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 34,
            description: "curiosidades juridicas",
            sql: include_str!("../migrations/034_curiosidades.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 35,
            description: "questoes comentadas e incidencia",
            sql: include_str!("../migrations/035_questoes.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 36,
            description: "direitos humanos aulas 3 a 5",
            sql: include_str!("../migrations/036_direitos_humanos.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 37,
            description: "trecho da apostila nas questoes",
            sql: include_str!("../migrations/037_trecho_apostila.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 38,
            description: "teoria geral do direito aula 1",
            sql: include_str!("../migrations/038_teoria_geral_do_direito.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 39,
            description: "sociologia juridica aula 1",
            sql: include_str!("../migrations/039_sociologia_juridica.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 40,
            description: "sociologia juridica aula 2",
            sql: include_str!("../migrations/040_sociologia_juridica_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 41,
            description: "direito internacional aula 1",
            sql: include_str!("../migrations/041_direito_internacional.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 42,
            description: "direito internacional aula 2",
            sql: include_str!("../migrations/042_direito_internacional_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 43,
            description: "direito internacional aula 3",
            sql: include_str!("../migrations/043_direito_internacional_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 44,
            description: "direito internacional aula 4",
            sql: include_str!("../migrations/044_direito_internacional_aula4.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 45,
            description: "direito internacional aula 5",
            sql: include_str!("../migrations/045_direito_internacional_aula5.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 46,
            description: "filosofia juridica aula 1",
            sql: include_str!("../migrations/046_filosofia_juridica.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 47,
            description: "filosofia juridica aula 2",
            sql: include_str!("../migrations/047_filosofia_juridica_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 48,
            description: "filosofia juridica aula 3",
            sql: include_str!("../migrations/048_filosofia_juridica_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 49,
            description: "filosofia juridica aula 4",
            sql: include_str!("../migrations/049_filosofia_juridica_aula4.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 50,
            description: "edital tjmg em blocos",
            sql: include_str!("../migrations/050_edital_tjmg.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 51,
            description: "progresso do intensivo i",
            sql: include_str!("../migrations/051_progresso_intensivo_i.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 52,
            description: "criminologia aulas 1 e 2",
            sql: include_str!("../migrations/052_criminologia.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 53,
            description: "direito economico aula 1",
            sql: include_str!("../migrations/053_direito_economico.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 54,
            description: "direito economico aula 2",
            sql: include_str!("../migrations/054_direito_economico_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 55,
            description: "direito economico aula 3",
            sql: include_str!("../migrations/055_direito_economico_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 56,
            description: "direito economico aula 4",
            sql: include_str!("../migrations/056_direito_economico_aula4.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 57,
            description: "edital tjba ponto a ponto",
            sql: include_str!("../migrations/057_edital_tjba.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 58,
            description: "direito economico aula 5 e processo coletivo aula 1",
            sql: include_str!("../migrations/058_economico5_coletivo1.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 59,
            description: "processo coletivo aula 2",
            sql: include_str!("../migrations/059_processo_coletivo_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 60,
            description: "processo coletivo aula 3",
            sql: include_str!("../migrations/060_processo_coletivo_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 61,
            description: "processo coletivo aula 4",
            sql: include_str!("../migrations/061_processo_coletivo_aula4.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 62,
            description: "processo coletivo aula 5",
            sql: include_str!("../migrations/062_processo_coletivo_aula5.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 63,
            description: "processo coletivo aula 6",
            sql: include_str!("../migrations/063_processo_coletivo_aula6.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 64,
            description: "processo coletivo aula 7",
            sql: include_str!("../migrations/064_processo_coletivo_aula7.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 65,
            description: "eca aulas 1 e 2",
            sql: include_str!("../migrations/065_eca_aulas_1_2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 66,
            description: "eca aula 3",
            sql: include_str!("../migrations/066_eca_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 67,
            description: "ambiental aula 1",
            sql: include_str!("../migrations/067_ambiental_aula1.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 68,
            description: "ambiental aula 2",
            sql: include_str!("../migrations/068_ambiental_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 69,
            description: "ambiental aula 3",
            sql: include_str!("../migrations/069_ambiental_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 70,
            description: "direito previdenciario aula 1",
            sql: include_str!("../migrations/070_previdenciario.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 71,
            description: "direito previdenciario aula 2",
            sql: include_str!("../migrations/071_previdenciario_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 72,
            description: "direito previdenciario aula 3",
            sql: include_str!("../migrations/072_previdenciario_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 73,
            description: "direito urbanistico aula 1",
            sql: include_str!("../migrations/073_urbanistico_aula1.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 74,
            description: "direito urbanistico aula 2",
            sql: include_str!("../migrations/074_urbanistico_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 75,
            description: "direito financeiro aula 3",
            sql: include_str!("../migrations/075_financeiro_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 76,
            description: "direito financeiro aulas 1 e 2",
            sql: include_str!("../migrations/076_financeiro_aulas_1_2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 77,
            description: "direito financeiro aula 4",
            sql: include_str!("../migrations/077_financeiro_aula4.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 78,
            description: "direito financeiro aula 5",
            sql: include_str!("../migrations/078_financeiro_aula5.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 79,
            description: "direito financeiro aula 6",
            sql: include_str!("../migrations/079_financeiro_aula6.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 80,
            description: "direito penal militar aula 1",
            sql: include_str!("../migrations/080_penal_militar_aula1.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 81,
            description: "direito penal militar aula 2",
            sql: include_str!("../migrations/081_penal_militar_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 82,
            description: "direito penal militar aula 3",
            sql: include_str!("../migrations/082_penal_militar_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 83,
            description: "direito penal militar aula 4",
            sql: include_str!("../migrations/083_penal_militar_aula4.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 84,
            description: "direito penal militar aula 5",
            sql: include_str!("../migrations/084_penal_militar_aula5.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 85,
            description: "processo penal militar aula 1",
            sql: include_str!("../migrations/085_processo_penal_militar_aula1.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 86,
            description: "processo penal militar aula 2",
            sql: include_str!("../migrations/086_processo_penal_militar_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 87,
            description: "fazenda publica em juizo aula 1",
            sql: include_str!("../migrations/087_fazenda_publica_aula1.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 88,
            description: "direito do consumidor aula 1",
            sql: include_str!("../migrations/088_consumidor_aula1.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 89,
            description: "direito do consumidor aula 2",
            sql: include_str!("../migrations/089_consumidor_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 90,
            description: "direito do consumidor aula 3",
            sql: include_str!("../migrations/090_consumidor_aula3.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 91,
            description: "direito internacional privado aula 1",
            sql: include_str!("../migrations/091_dipri_aula1.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 92,
            description: "direito internacional privado aula 2",
            sql: include_str!("../migrations/092_dipri_aula2.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 93,
            description: "vinculos das disciplinas complementares",
            sql: include_str!("../migrations/093_vinculos_complementares.sql"),
            kind: MigrationKind::Up,
        },
        Migration {
            version: 94,
            description: "direitos humanos aulas 1 e 2",
            sql: include_str!("../migrations/094_direitos_humanos_aulas_1_2.sql"),
            kind: MigrationKind::Up,
        },
    ]
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:verlex.db", migrations())
                .build(),
        )
        .invoke_handler(tauri::generate_handler![
            arquivos::importar_pdf,
            arquivos::ler_pdf,
            arquivos::ano_do_pdf,
            arquivos::caminho_pdf,
            arquivos::excluir_pdf,
            arquivos::preparar_backup,
            arquivos::ler_pacote,
            sites::abrir_site,
            sites::endereco_do_site,
            sites::salvar_credencial,
            sites::apagar_credencial,
            sites::usuario_salvo,
            vade_mecum::lei_em_cache,
            vade_mecum::baixar_lei,
            vade_mecum::abrir_vade_mecum,
        ])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o VerLex");
}
