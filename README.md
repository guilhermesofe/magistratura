# Orquestração Magistral

Gestão de estudos para a Magistratura com repetição espaçada (SM-2) e memória dependente do contexto (gatilhos sonoros e olfativos).
Roda **100% off-line** no seu computador. O histórico fica num arquivo SQLite local, fora do cache do navegador.

**Stack:** Tauri 2 · React 18 · TypeScript · Vite · Tailwind CSS 4 · Lucide · SQLite (`tauri-plugin-sql`)

## Instalação (uma vez)

1. **Node.js 20+** em https://nodejs.org
2. **Rust** em https://rustup.rs
3. Dependências do sistema para o Tauri:
   - **Windows:** Microsoft C++ Build Tools ("Desenvolvimento para desktop com C++") e WebView2 (já vem no Windows 10/11).
   - **macOS:** `xcode-select --install`
   - **Linux (Debian/Ubuntu):** `sudo apt install libwebkit2gtk-4.1-dev build-essential libssl-dev librsvg2-dev`

```bash
git clone https://github.com/guilhermesofe/magistratura.git
cd magistratura
npm install
```

## Uso

```bash
npm run tauri dev     # abre o aplicativo em modo desenvolvimento
npm run tauri build   # gera o instalador (.msi/.exe, .dmg ou .deb/.AppImage)
npm test              # testes do motor SM-2
```

Após o `tauri build`, o instalador fica em `src-tauri/target/release/bundle/`. Depois de instalado, você não precisa mais do terminal.

## Primeiros passos no app

1. **Matérias & Gatilhos:** para cada matéria, cole o link da playlist ou do vídeo do YouTube e o nome da fragrância. As 4 matérias iniciais já vêm com fragrâncias de exemplo.
2. **Cadastrar:** adicione aulas em PDF (entram na Fila Inédita), flashcards, cadernos do Qconcursos ou perguntas de Prova Oral (entram na Fila de Revisões).
3. **Meta do Dia:** clique em *Estudar*. O modal da fragrância trava a sessão até você confirmar. No estudo teórico, a trilha abre sozinha no seu navegador, na sua conta YouTube Premium (sem anúncios e em segundo plano).
4. Avalie com **Errei / Difícil / Bom / Fácil**, ou use as teclas **1–4**. A tecla **Espaço** revela a resposta.

## Regras do motor

- SM-2 clássico. Os botões mapeiam para a qualidade 1, 2, 4 e 5. Concluir uma aula inédita registra a **Data Zero** e agenda a 1ª revisão para o dia seguinte.
- **Prova Oral:** nenhuma revisão é agendada para 30 dias ou menos (piso de 31 dias), nem após erro.
- Itens atrasados continuam na fila até serem revisados.

## Onde ficam os dados e como fazer backup

O banco `orquestracao.db` fica na pasta de configuração do app:

| Sistema | Caminho |
|---|---|
| Windows | `%APPDATA%\br.adv.guilhermesoares.orquestracao\` |
| macOS | `~/Library/Application Support/br.adv.guilhermesoares.orquestracao/` |
| Linux | `~/.config/br.adv.guilhermesoares.orquestracao/` |

O botão **Backup** no cabeçalho grava uma cópia consistente (`VACUUM INTO`) na sua pasta **Documentos**. Recomendado: copiar esse arquivo semanalmente para um pendrive ou para a nuvem. Para restaurar, feche o app e substitua o `orquestracao.db` pela cópia.

## Estrutura

```
src/                     # interface React
  sm2.ts                 # motor SM-2 + regra da Prova Oral (com testes)
  db.ts                  # camada de dados SQLite
  components/            # Meta do Dia, modal olfativo, sessão, cadastros
src-tauri/
  migrations/            # schema SQL versionado (nunca edite uma migração já aplicada)
  src/lib.rs             # registra plugins e migrações
```
