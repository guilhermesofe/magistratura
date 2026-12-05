// Prumo — corretor ortográfico pt-BR offline (dicionário VERO, LGPLv3/MPL, em src-tauri/dic).
// Carrega uma vez (≈0,2 s) na primeira chamada.
use std::sync::OnceLock;

static DIC: OnceLock<Option<spellbook::Dictionary>> = OnceLock::new();

fn dicionario() -> Option<&'static spellbook::Dictionary> {
    DIC.get_or_init(|| {
        spellbook::Dictionary::new(include_str!("../dic/pt_BR.aff"), include_str!("../dic/pt_BR.dic")).ok()
    })
    .as_ref()
}

/// Palavras erradas com até 3 sugestões (sem as que apenas quebram a palavra em duas).
pub fn conferir(palavras: &[String]) -> Vec<(String, Vec<String>)> {
    let Some(d) = dicionario() else { return vec![] };
    let mut r = vec![];
    for p in palavras {
        if p.is_empty() || p.chars().any(|c| c.is_ascii_digit()) || d.check(p) { continue; }
        let mut s = vec![];
        d.suggest(p, &mut s);
        let mut boas: Vec<String> = s.iter().filter(|x| !x.contains(' ') && !x.contains('-')).cloned().collect();
        if boas.is_empty() { boas = s; }
        boas.truncate(3);
        r.push((p.clone(), boas));
    }
    r
}

#[tauri::command]
pub async fn ortografia(palavras: Vec<String>) -> Vec<(String, Vec<String>)> {
    tauri::async_runtime::spawn_blocking(move || conferir(&palavras)).await.unwrap_or_default()
}

#[cfg(test)]
mod testes {
    use super::*;
    #[test]
    fn acha_e_sugere() {
        let r = conferir(&["constituicao".into(), "nascituro".into(), "excessão".into()]);
        assert_eq!(r.len(), 2);
        assert_eq!(r[0].1[0], "constituição");
        assert_eq!(r[1].1[0], "exceção");
    }
}
