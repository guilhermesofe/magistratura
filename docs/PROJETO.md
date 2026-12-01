# VerLex — descrição completa do projeto

Documento para quem continuar o trabalho (outra conversa / outro assistente). Leia este arquivo, depois
`public/galerias/REGRAS.md` e `ferramentas/galeria/PASSAGEM.md` antes de mexer em qualquer coisa.

## 1. O que é

**VerLex** ("Vertex + Lex") é um aplicativo de estudo para concursos da **Magistratura**, feito pelo próprio usuário
(advogado, estudando para juiz). Roda **100% off-line** no computador (Windows), como aplicativo instalado.

- **Repositório:** `guilhermesofe/magistratura` (GitHub). Branch de trabalho: `ccr-b5a87aa4-n1fyc3`; `main` recebe por PR.
- **Stack:** Tauri 2 · React 18 · TypeScript · Vite · Tailwind 4 · SQLite (`tauri-plugin-sql`) · three.js (3D).
- **Comandos:** `npm install`, `npm run tauri dev`, `npm run tauri build`, `npm test` (vitest).
- Dados do usuário: `verlex.db` + `pdfs/` na pasta de dados do app (`%APPDATA%\br.verlex.app\`), com botão de backup.

## 2. Partes do aplicativo

### 2.1 Estudo e revisão
- **Repetição espaçada:** SM-2 (`src/sm2.ts`) e FSRS (`src/fsrs.ts`). Regra da Prova Oral: nenhuma revisão em ≤ 30 dias.
- **Memória dependente de contexto:** cada matéria tem um gatilho sonoro (playlist do YouTube) e um olfativo (fragrância);
  o modal olfativo trava a sessão até a confirmação.
- **Meta do Dia, Agenda, Cronograma do ano, Trilha do dia, Edital.**
- **Cadastro:** aulas em PDF (fila inédita), flashcards, cadernos do Qconcursos, perguntas de prova oral.
- **Biblioteca de PDFs** (apostila `Aula_N.pdf`, slide `Slide_N.pdf`), leitor interno, anotações, tela dividida.
- **Métodos:** Feynman, folha em branco, mapa mental, mnemônicos (e criador), quadro comparativo, conexões,
  repetição em áudio, treino de números, lacunas.
- **Vade Mecum e leis** (`public/leis`, `src/lei*.ts`), **jurisprudência** com grafo 3D (`GrafoJuris`, `3d-force-graph`),
  **questões** (pacotes em `pacotes/`: `verlex-questoes-juiz.json`, `verlex-juris.json`, `verlex-sentencas.json`),
  **bateria ENAM**, **prática e guia de sentença** com correção.
- **Videoaulas G7** (cursos do g7jurídico), **Sites e contas**, **Tempo de tela**, **Curiosidades**, **Desafio do dia**.

### 2.2 Jogos e ambientes 3D (`src/components/jogos/`)
- **Lofts** por matéria (`Loft.tsx`, modelos em `public/lofts`), **Cidade**, **Arena**, **Palco**.
- Jogos que ficaram: **Caça à pegadinha**, **Lacunas**, **Número da tese**, **Dosimetria**, **Rodadas**.
  Forca, Memória de cartas e Duelo foram **retirados** (PR #1).
- **Prova do pavilhão** (`ProvaPavilhao.tsx` + `Prancheta.tsx`): na saída de cada pavilhão da galeria, uma prova numa
  prancheta 3D — "lembrar no lugar" (obras/notas do pavilhão) e questões reais FGV/Cebraspe (peso 2). 80% para aprovar;
  o pavilhão seguinte só abre depois. Obras e questões: `public/galerias/constitucional-1.obras.json` e `.questoes.json`.

## 3. A Galeria Constitucional (museu 3D — "palácio da memória")

Museu 3D navegável em que cada obra de arte ancora um conteúdo de Direito Constitucional. O conteúdo vem da apostila do
usuário (**Novelino, Aula 1, g7jurídico**). Cada obra tem **placa de museu** ao lado e **números (anotações)** nos
pontos importantes; o número 1 é sempre "Por que esta obra". Itens decorativos não famosos (coluna, bandeira) não têm placa.

- **Visualizador:** `ferramentas/galeria/galerias.html` (three.js). Publicado em
  https://claude.ai/artifact/7LRpFik6xU1AZDtjdBPHb2 — o `.glb` vai em partes base64 de 12 MB. No app, a galeria é
  integrada pelos componentes de jogos.
- **Modelo:** `public/galerias/constitucional-1.glb` (Git LFS). Prédio: galeria brutalista em concreto + anexo
  "Concrete D" ligado por corredor.

### Pavilhões (1º andar)
- **Pavilhão I — Constitucionalismo Antigo:** Tiranicidas (Atenas), Moisés (Michelangelo), Magna Charta (1215) em
  vitrine pequena, com selo, cavalete e pedestal de madeira. A sala romana de César foi **retirada** a pedido do usuário.
- **Pavilhão II — Constitucionalismo Moderno:** parede de mármore de **Marbury v. Madison** (citação de Marshall gravada
  em inglês e português, "TRADUÇÃO"); **Constituição dos EUA (1787)**, página 1 real (National Archives); **A Liberdade
  guiando o povo** (Delacroix); **Chinard**, *La Liberté et l'Égalité* (MBA Lyon, B 1359); bandeira dos EUA com mastro
  de madeira nobre. Sala ampliada com o teto da **Galerie d'Apollon** (Louvre) — ver seção 4.
- **Pavilhão III — Constitucionalismo Contemporâneo:** Memorial Soviético, A Mãe-Pátria chama (Volgogrado), Guernica
  (relevo escaneado; direitos autorais de Picasso até 2043 — o usuário decide). No lugar do Guernica há uma vitrine com
  a Mãe-Pátria pequena em concreto fosco.
- Planejado: transição Estado de Direito → Estado Social → Estado Democrático de Direito com efeitos visuais; "fios"
  ligando obras relacionadas (ex.: Marbury ↔ art. 102); conteúdo de jurisdição constitucional (José Afonso da Silva).

### Modelos reutilizáveis guardados
Mármores (branco, preto, cinza) e madeiras em `public/modelos/superfícies/`; mastro de madeira; cavaletes e vitrines;
refletor PAR de chão em `public/modelos/iluminacao/`; teto da capela de Fort St. Philip em `public/modelos/tetos/`;
objetos ainda sem lugar: vitrines/expositores, escadas, mosaicos soviéticos, selo de Casimiro, Tabula Hebana, estela romana.

## 4. Pavilhão II — estado do teto e da cornija

- Sala alargada para dentro do salão. A versão publicada (26/11) tem 2,69 × 18,4 m; no PC do usuário houve remontagem
  (27/11) com a sala em 2,85 m e escala 0,3616.
- Teto: **Galerie d'Apollon inteira, sem emendas**, malha e textura 8K originais, pontas curvas inteiras, pinturas
  reencaixadas em alta resolução (Delacroix, Primavera, Outono, Cibele).
- Cornija: **modelo 3D feito pelo próprio usuário** (`cornija_conjunto_v3.blend`, em `acervo/`), nas quatro paredes,
  sem espremer, com quinas exatas; versão leve com mapas de normais.
- Luz: refletores PAR no chão, de baixo para cima.
- Pendências: assar a luz e gerar o `.glb` da remontagem de 27/11 (no PC do usuário); Inverno, Verão e Netuno com
  encaixe fraco; medalhões dos meses; bases dos grupos do zodíaco (não existem no escaneamento; modelar em relevo 3D
  a partir das fotos, começando por Libra); comparação lado a lado com as fotos de referência.

- **Iluminação padrão:** refletor LED com suporte em U, nosso modelo (ver `public/galerias/REGRAS.md`).

## 5. Como montar a galeria

Ver `ferramentas/galeria/PASSAGEM.md` (pipeline completo: Blender → bake Cycles por partes → glTF-transform →
partes base64). **Importante:** os `.blend` de fonte e de trabalho ficam em `acervo/galerias/constitucional/`
**no PC do usuário** (fora do GitHub). Uma sessão na nuvem não consegue remontar sem eles; nesse caso o usuário gera o
`.glb` no PC e sobe, e a nuvem publica e ajusta o que depende só do `.glb` e do visualizador.

## 6. Regras do usuário (resumo — o texto completo está em `public/galerias/REGRAS.md`)

- **Fontes confiáveis.** Nada de afirmação jurídica ou histórica sem base (apostila ou fonte verificada). Cuidado com
  generalizações (ex.: o nazismo e "leis" — o usuário corrigiu isso). Não escrever "para a apostila" nos textos.
- **Qualidade gráfica máxima.** Nunca reduzir modelos ou texturas originais sem avisar. **Sempre 3D**: escultura, relevo e
  ornamento são modelados em 3D; foto só como textura sobre forma 3D. Fotos com marca d'água só como referência.
- **Placas** ao lado de cada obra, nunca flutuando; suporte de chão só para obras no meio da sala; senão, na parede.
- **Arquivos:** nada pode existir só no chat ou em pasta temporária. Fontes em `acervo/.../fontes/`, trabalho em
  `acervo/.../trabalho/`, scripts só com caminhos relativos.
- **Forma de trabalhar:** português, explicações curtas; uma montagem por vez; mostrar imagens antes de publicar;
  não jogar trabalho fora (melhorar em cima, guardar versões boas); pedidos de estrutura podem ser agrupados salvo
  quando o usuário diz "pare e refaça"; salvar no GitHub só versões conferidas.
