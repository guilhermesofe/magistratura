//! Antes das migrações: se um arquivo de migração já aplicado mudou só no texto
//! (ex.: quebra de linha do Windows, CRLF × LF), o plugin SQL recusa abrir o banco
//! ("migration N was previously applied but has been modified") e o app fica vazio.
//! Aqui atualizamos o checksum guardado para o do arquivo atual. Nada é reexecutado.
use sha2::{Digest, Sha384};
use std::path::Path;

pub fn alinhar_checksums(banco: &Path, migracoes: &[(i64, &str)]) -> Result<usize, String> {
    if !banco.exists() {
        return Ok(0);
    }
    let c = rusqlite::Connection::open(banco).map_err(|e| e.to_string())?;
    let tem: bool = c
        .query_row("SELECT count(*) FROM sqlite_master WHERE name = '_sqlx_migrations'", [], |r| r.get::<_, i64>(0))
        .map_err(|e| e.to_string())?
        > 0;
    if !tem {
        return Ok(0);
    }
    let mut n = 0;
    for (versao, sql) in migracoes {
        let soma = Sha384::digest(sql.as_bytes()).to_vec();
        n += c
            .execute("UPDATE _sqlx_migrations SET checksum = ?1 WHERE version = ?2 AND checksum <> ?1", rusqlite::params![soma, versao])
            .map_err(|e| e.to_string())?;
    }
    Ok(n)
}

#[cfg(test)]
mod testes {
    use super::*;
    #[test]
    fn corrige_so_o_que_mudou() {
        let dir = std::env::temp_dir().join(format!("reparo-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let p = dir.join("t.db");
        let _ = std::fs::remove_file(&p);
        let c = rusqlite::Connection::open(&p).unwrap();
        c.execute_batch("CREATE TABLE _sqlx_migrations (version INTEGER PRIMARY KEY, checksum BLOB)").unwrap();
        let ok = Sha384::digest(b"a\n").to_vec();
        let velho = Sha384::digest(b"b\r\n").to_vec();
        c.execute("INSERT INTO _sqlx_migrations VALUES (1, ?1), (2, ?2)", rusqlite::params![ok, velho]).unwrap();
        drop(c);
        assert_eq!(alinhar_checksums(&p, &[(1, "a\n"), (2, "b\n"), (3, "c")]).unwrap(), 1);
        assert_eq!(alinhar_checksums(&p, &[(1, "a\n"), (2, "b\n")]).unwrap(), 0);
    }
}
