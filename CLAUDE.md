# CLAUDE.md — Prumo (repositório magistratura)

Fale com o usuário sempre em português, frases curtas e simples (TDAH). Teste antes de commitar,
atualize docs/PASSAGEM.md, commit e push direto na `main` (o ao-vivo do PC puxa dela; sem force push).
Não mude o identificador `br.verlex.app` nem o banco `verlex.db`.

## REGRA AUTOMÁTICA: página de doutrina enviada por foto

Sempre que o usuário mandar foto de uma página de doutrina (livro), sem precisar pedir:

1. **Identificar** livro, autor, página e matéria (se faltar, perguntar só o que faltar).
2. **Achar a aula da apostila** que trata do mesmo assunto (`itens`: matéria, curso, aula; textos em
   `prumo/apostilas-texto/` ajudam a localizar) — pode ser mais de uma aula se a página tratar de temas diferentes.
3. **Nova migration** (próximo número livre, registrada em `src-tauri/src/lib.rs`) com `INSERT INTO anotacoes`
   (tipo `nota`, `item_id` da aula) para cada tema da página:
   - 1ª linha: `📖 Autor, Obra, p. N — tema`;
   - corpo: transcrição fiel e organizada do conteúdo, destacando em MAIÚSCULAS o que o usuário grifou;
     julgados com número, relator, data e informativo;
   - **última linha obrigatória: `🔎 trecho`** — frase EXATA do corpo da apostila (não do sumário) ao lado da
     qual a nota deve ficar. O Leitor procura esse trecho no PDF e cola a nota na margem, ao lado do texto
     (última ocorrência; reposiciona se mudar).
4. **Testar**: aplicar todas as migrations em sqlite em memória e conferir que cada nota caiu na aula certa;
   `npx tsc --noEmit -p .` e `npx vitest run`.
5. **Commit + push** e anotar em docs/PASSAGEM.md (qual migration = qual página).
6. **Responder** em português curto: em que aula/trecho cada parte entrou e o que foi destacado.
   Depois (junto das próximas páginas) criar perguntas de revisão e de prova escrita sobre o conteúdo.

As notas aparecem abertas na margem DIREITA da página, na altura do trecho (Leitor → cartões em `Pagina`),
com botão "Editar". O ícone da nota fica na margem esquerda, ao lado da linha.

## Galerias (palácio da memória)
Antes de mexer em qualquer galeria, obra, pedestal, placa ou nos números/conceitos, ler e seguir `public/galerias/REGRAS.md`
(regras decididas pelo usuário; acrescentar lá cada regra nova que ele definir).
