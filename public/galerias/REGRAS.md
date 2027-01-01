# Regras das galerias (valem para todas)

Definidas durante a montagem da galeria de Direito Constitucional (1º andar).

## Ambiente
- Sem personagem: a visita é em primeira pessoa, na altura dos olhos (1,65 m).
- Sem quintal: nada de canteiro, gramado ou mato em volta. Os muros externos ficam na borda do terraço, colados no prédio.
- A luz é a do Cycles, assada nas texturas (sol, sombras, luz rebatida e os spots).

## Obras
- Toda obra ganha um spot focado: montado no teto, à frente da obra, apontado para ela, com a luminária padrão
  (`public/modelos/luminarias`). Cor padrão: luz quente (RGB 1,0 · 0,84 · 0,64). Só muda quando for pedido.
- Toda obra tem uma câmera de frente: o mouse gira em volta dela, a distância depende do tamanho da obra, e a câmera
  não passa para o lado de trás da parede.
- Obras grandes entram reduzidas (cerca de 250 mil triângulos, texturas de 2048 px), no tamanho real.
- Na maquete, as obras ficam inteiras (o corte é só da arquitetura).

## Câmeras e movimento
- Todas as câmeras de dentro deslizam rente à parede quando ela bloqueia o caminho e voltam à distância normal quando
  ela sai do caminho. O limite que impede ir para trás da parede continua valendo.
- Andar: W A S D (Shift corre); olhar: arrastar o mouse, setas, PgUp/PgDn; espaço pula; clique no chão vai até lá;
  clique numa obra abre a câmera dela.
- Degrau: sobe até 50 cm andando (mais com o pulo).

## Maquete
- Corte a 2,15 m acima do piso (abaixo das vigas dos vãos), com tampa cinza no topo das paredes.

## Estrutura e conteúdo
- Cada galeria é uma matéria (ex.: Galeria Constitucional) e tem vários Pavilhões; cada pavilhão é um tema da apostila
  (Pavilhão I da Galeria Constitucional: Constitucionalismo Antigo, Aula 1 de Novelino).
- O pavilhão atual aparece sempre no topo da janela.
- O motivo de cada obra estar ali é parte do conteúdo: o número 1 de toda obra começa com "Por que esta obra" e explica
  a ligação entre a obra e o tema do pavilhão (ex.: o Moisés é o legislador que traz uma Lei acima de todos, inclusive do
  governante — o poder limitado por lei superior). Só entra obra cujo motivo se explique assim.
- Cada obra representa um tema do pavilhão. Na obra ficam números (anotações) presos em pontos da peça; o conteúdo de cada
  número vem da apostila. Cada número vai no ponto da peça que melhor lembra visualmente aquele aspecto da matéria
  (ex.: Estado hebreu nas Tábuas da Lei que o Moisés carrega) e a câmera daquele número enquadra esse detalhe. Clicar num número (ou usar a barra ◀ ▶ embaixo) leva a câmera até ele e abre o balão.
- Logo ao lado de cada obra (encostada na lateral da peça), uma placa no padrão de legenda de museu: autor (local e anos de nascimento e morte), título no
  idioma original em itálico, tradução, data, material e dimensões, onde está o original, "Reprodução digital".

## Teste ao sair do pavilhão
- Ao sair do pavilhão vem o teste com os jogos do próprio app, só com desafios do conteúdo daquele pavilhão, priorizando
  questões reais de concursos da magistratura.
- Nota mínima de 80% para liberar o pavilhão seguinte.
- A placa não tem câmera própria: para ler, o visitante chega perto andando ou dá zoom.

## Placa (padrão fixo, igual à do Moisés)
- Toda obra nova ganha a placa automaticamente, criada junto com a obra.
- Posição: na parede atrás da obra, do lado esquerdo de quem olha a obra de frente, a 12 cm da lateral da peça,
  com o centro a 1,45 m do chão.
- Tamanho 27 × 18 cm, fundo creme (#f4f1ea), borda cinza-clara, texto em serifa (Georgia), na ordem:
  1. Autor (negrito)
  2. (Local de nascimento, ano – Local de morte, ano)
  3. Título no idioma original (itálico, negrito)
  4. Tradução para o português
  5. Data da obra
  6. Material, dimensões
  7. Original: onde está
  8. Reprodução digital
- Nenhuma linha pode ser cortada: cada linha é medida e a letra diminui até caber, com 48 px de margem dos dois lados.

## Qualidade das obras
- A obra é sempre em excelente qualidade: nunca passa pelo bake (que reduziria a resolução).
- Pinturas: a imagem original em até 8192 px no lado maior, iluminada em tempo real pelos spots dela.
- Esculturas: a textura original em até 4096 px (8192 quando o original tiver), malha reduzida só até onde não se nota.
- A arquitetura e a moldura podem ser assadas; a obra não.

## Spots
- Os spots seguem as obras: luminária sem obra para iluminar sai da galeria.
- Quando houver mais de um spot alinhado (mesma linha no teto), eles vão montados num trilho de alumínio, como o do salão.

## Espaço das obras
- Os pavilhões usam as duas paredes (e o centro, quando couber): não só um lado. Ao montar um pavilhão, distribuir as
  obras pelos dois lados, alternando, para o visitante olhar para os dois lados ao percorrer.

## Onde ficam os arquivos (para nada se perder)
- **Fontes** (o `.blend` original de cada galeria, modelos baixados, fotos brutas): em `acervo/galerias/<galeria>/fontes/`,
  no PC do usuário. A pasta `acervo/` fica fora do GitHub (tamanho), então **nada pode existir só no chat ou numa pasta
  temporária**: todo arquivo enviado no chat vai primeiro para `acervo/` (ou para o projeto, se for pequeno).
- **Arquivos de trabalho** (`galeria-v3.blend`, `galeria-v4.blend`, lightmaps de `bake/`): em
  `acervo/galerias/<galeria>/trabalho/`. Nunca no scratchpad/`/tmp` da sessão.
- **Scripts** (`ferramentas/galeria/`): só caminhos relativos à pasta `magistratura` (nada de `/tmp/...`, `/root/...`,
  `C:\Users\...`).
- **No GitHub** vai só o que o app usa e o que permite remontar: o `.glb` final (`public/galerias/`), os modelos e
  fotos das obras (`public/modelos/obras/<pavilhão>/`), texturas e scripts.
- Ao terminar uma sessão de trabalho: conferir que as fontes e o `.blend` de trabalho mais recente estão em `acervo/`
  e anotar em `ferramentas/galeria/PASSAGEM.md` o que está onde.
- **Sempre 3D:** escultura, relevo e ornamento (cornija, mísulas, acanto, estuque) são sempre em 3D. Foto só entra como textura sobre uma forma 3D; o que faltar no escaneamento é modelado em relevo a partir das fotos.


## Iluminação padrão (01/12)
- Refletor padrão do projeto: **refletor LED com suporte em U** (`public/modelos/iluminacao/refletor-led/`, ver LEIAME),
  em branco ou preto, 5 cm ou 30 cm.
- Base do U inteira apoiada na superfície; braços nas laterais (parafuso no meio da lateral); a tela gira **em báscula**.
- **Deitado** (braços nas laterais curtas) = luz mais larga; **em pé** (braços nas laterais compridas) = luz mais estreita.
- Pode ficar em qualquer lugar: chão, parede, teto ou superfície inclinada. A posição e o ângulo dependem do que se quer
  iluminar e do lugar. Colocar com `ferramentas/galeria/refletores/refletor_lib.py` (`colocar(ponto, normal, alvo, ...)`).
- Luz fraca, que não atrapalhe; no Pavilhão II, nos mesmos lugares dos refletores da Galerie d'Apollon (beirada da cornija).

## Teto do Pavilhão II pode ser pintura (01/12, decisão do usuário)
- No teto da Galerie d'Apollon (Pavilhão II), o que faltar no escaneamento **pode ser preenchido com pintura/foto** (textura
  plana), sem modelar em 3D — inclusive esculturas e ornamentos. Fotos em boa qualidade (a de maior resolução disponível),
  na escala certa, sem emendas nem duplicações com o que já está no escaneamento. Fora do teto vale a regra geral (3D).

## PADRÃO FIXO DE ARQUITETURA (decidido em 18/12/2026 — não mexer mais)
- Cada galeria tem UM padrão de parede e usa o PISO DO PRÓPRIO MODELO, igual em todas as salas dela (Constitucional: o cinza das salas, `ferramentas/galeria/piso-pav2.jpg`, placas 1,65 x 3,3 m, friso fino).
- Constitucional: todas as paredes internas com o mármore claro da parede da Constituição dos EUA (`portal_marmore_marbury_rev`).
- Soleira de mármore preto nas passagens entre salas.
- Arquitetura está CONGELADA: o tempo vai para as OBRAS. Ideias visuais vão para uma lista "depois".
- Portas para fora: vidro de `public/modelos/portas/porta-vidro.glb` (sempre na face EXTERNA da parede; cor 0.193,0.286,0.299, alfa 0.35, BLEND; textura guardada em porta-vidro-textura.png).
- Lado de fora: sem muros nem pátio; vista da cidade tirada da metade do prédio da matéria (caixa de fotos de 80 m em volta).

## Poste com a legenda (23/12, decidido pelo usuário: "sempre colocar os postes ao lado das obras")
- TODA obra, de qualquer galeria, tem ao lado o POSTE DOURADO com plaquinha (modelo do usuário, `salas/poste-placa.glb`, ouro único). Ele substitui a placa de parede e o suporte de mármore.
- Fica no chão, à ESQUERDA de quem olha a obra, a 12 cm dela, sem cobrir nada (se não couber, à direita). Quem anda não o atravessa.
- A legenda segue a ordem da "Placa (padrão fixo)" acima, em fundo creme, sem cortar linha.
- OBRA NOVA: escrever a legenda dela em `public/galerias/legendas.json` (chave `galeria#obra`), com dados conferidos em fonte confiável; o poste aparece sozinho. Sem a legenda, o teste `src/posteDaObra.test.ts` falha.
- O título que o usuário escreve (cartela na parede) é outra coisa e continua só dele.

## Parede de cada galeria
- Constitucional: mármore claro da parede da Constituição dos EUA.
- Civil: parede branca lisa do modelo vr_gallery_1, trilhos de luz. Piso de madeira (o do próprio modelo). Arquivo: `civil-1.glb`.

## Pedestal e mármore das esculturas (decisão do usuário)
- O pedestal é PROPORCIONAL à obra: medido pela base da própria peça (já girada) + 6 cm de folga; nunca muito maior que ela.
- Estilo de museu: rodapé e tampo em MÁRMORE PRETO com veios (Nero Marquina, `ferramentas/galeria/civil/marmore-preto.jpg`), com pequena aba; corpo em mármore claro; cerca de 50 cm. Suporte da placa bem fino (1,6 cm), também em mármore preto.
- Mármore das esculturas: natural, com pátina (branco envelhecido, levemente amarelado, encardido nas dobras), nem branco puro nem bege.
- A obra fica virada para a porta, de lado o bastante para que, ao entrar, se vejam todos os personagens.
- Placa de legenda: do tamanho do texto (sem sobra), 30 cm de largura, letra grande e legível.
- Números dos conceitos: SEMPRE presos numa parte da obra, sobre a superfície da peça, e acompanham essa parte. Nunca no espaço vazio.
- Pedestal, placa e suporte da placa estão GUARDADOS para as próximas esculturas: `ferramentas/galeria/gt/museu.mjs` (funções `pedestal` e `placa`), texturas em `ferramentas/galeria/museu/`, texto da placa gerado por `ferramentas/galeria/gt/placa.py`.

## Obra clicada: números e conceitos (decisões do usuário — valem para todas as galerias)
- Clicar na obra abre os conceitos UM APÓS O OUTRO, cada um com tempo de leitura (8 s + ~65 ms por letra); dá para pausar
  (botão ou espaço), voltar e avançar antes do tempo (botões ou ← →); Esc fecha.
- A cada conceito a câmera aproxima ou afasta até o ponto da obra ligado a ele; na obra, arrastar gira em volta e a rodinha aproxima.
- Fora do texto do conceito, "Como a obra se liga a este conceito" abre com um clique. "A obra" (mito/história e o porquê) fica
  fora da sequência, no topo, também abrindo com um clique.
- Os números ficam SEMPRE presos numa parte da obra e só se movem SOBRE ela (arrastando); fora da obra não vão.
- Cada número tem o seu lápis (edita só aquele conceito: texto, ligação, lugar, zoom); "Acrescentar ou retirar" edita a lista.
  O que o usuário escreve fica salvo no app e substitui o arquivo da galeria.
- Clicar fora da obra fecha os números, sem andar. Ao fechar: caminhando, fica de frente para a obra; se veio da maquete, volta à maquete.
- Na maquete, clicar numa obra leva para a frente dela (modo caminhar) e abre os conceitos.
- Caixa dos conceitos: transparente, retangular e horizontal, embaixo no centro, letra pequena.
- Botão "Apostila" em toda galeria: abre a apostila da aula num quadro flutuante (a galeria continua inteira; o quadro troca de lado).
- O conteúdo de cada galeria é a AULA certa (curso + nº da aula) — confirmar com o usuário antes de escrever os conceitos.

## Teto, paredes e passeio
- A obra (com pedestal) nunca passa do teto nem das paredes: conferir a folga com raios até o teto (mínimo 0,3 m). Civil: obra em x=1,5 (crista da abóbada), pedestal 0,4 m, folga 0,58 m.
- Ao clicar na obra: passeio de ~16 s, só a câmera rodando em volta, aproximando e afastando proporcional ao tamanho da obra, sem atravessar paredes. Clique encerra o passeio. Depois vêm os conceitos.
- A caixa dos conceitos fica embaixo e baixa; a câmera deixa o número na parte de cima da tela, nunca escondido pela caixa.
- Editar conceitos: um número por vez, com ◀ ▶; a câmera vai até o número; o painel fica ao lado da obra, nunca na frente (a imagem desliza para a esquerda), para facilitar arrastar os números.
- Ler conceitos: caixa ao lado da obra (direita), nunca na frente. Na obra, ↑ ↓ sobem e descem a câmera.
- Nenhuma obra deixa ver por dentro: o zoom e a câmera param a 30 cm da superfície, e a obra é maciça (faces dos dois lados).
- Com a obra aberta, somem os botões que não servem ali (Voltar à cidade, Maquete/Caminhar, Prova); fica só a Apostila.
- Cena da obra: ao abrir, a câmera dá zoom em cada número junto com o seu conceito, um após o outro, e a sala em volta escurece (só a obra fica clara). Ao fechar, a sala clareia.
- Apolo e Dafne: mármore em tom quente, levemente amarelado (fator [0,92, 0,78, 0,56]).
- Cena estilo vídeo de museu: em cada número a câmera desliza devagar em arco e se aproxima; vinheta escura em volta. Arrastar/rodinha assume o controle.
- Números com tamanho fixo na tela (não crescem no zoom) e sempre recolados na superfície da obra, mesmo se a obra mudar de lugar.
- Uma tela só: o editor de conceitos tem o mesmo visual da caixa de leitura (transparente, mesmo lugar e tamanho).
- Uma tela só para ler e editar: lápis edita o número ali mesmo; "+ Acrescentar" cria um depois do atual; lixeira retira. A altura da caixa acompanha o tamanho do texto (não é fixa).
- Efeito cinema em cada número (também ao clicar num número): câmera em arco lento com aproximação, faixas pretas em cima e embaixo, vinheta escura.
- Galeria leve: malhas acima de 45 mil triângulos são simplificadas e texturas no máximo 4096 (ferramentas/galeria/gt/leve.mjs), para não travar. Nada de cenário de cidade em volta (travava).
- Os números, títulos e legendas dos conceitos são colocados pelo próprio usuário (não preencher por ele). Obra sem números abre com "+ Acrescentar" para criar o nº 1.
- Botão "📍 Lugar do número" retirado: o número novo nasce no meio da obra e você arrasta até o lugar.

## Galeria ao lado da apostila (decidido pelo usuário em 19/12/2026 — SEMPRE)
- Cada apostila é UMA galeria, com o seu modelo (`public/galerias/salas`). Mais de uma só quando o usuário pedir.
- (substituído em 20/12) O modelo era duplicado até o fim da apostila.
- UMA SALA SÓ POR APOSTILA (20/12, usuário): sem cópias e sem esticar. A apostila inteira cabe no comprimento da sala; cada obra fica na posição proporcional ao seu trecho, e a câmera anda pela sala conforme a leitura.
- Cada galeria mantém a sua forma (pode ser mais estreita ou maior que as outras).
- Cada apostila tem o seu muro (`muro-1` ou `muro-2`), NUNCA os dois.
- Muro FIXO por galeria (20/12, escolha do usuário): galeria 1 (Louvre) e galeria 4 (tijolo e madeira) = muro normal (tijolo, `muro-2`); galeria 2 (branca moderna) = muro branco (liso, `muro-1`). Sem seletor de muro.
- O muro fica SEMPRE colado por fora das paredes externas e forma a passagem de ligação nas pontas (modelo de ligação entre galerias).
- Ao lado da apostila fica só a galeria. Comentários ficam fechados: só o ícone sobre o trecho; abrem no clique.
- Só as galerias 1 (Louvre), 2 (branca moderna) e 4 (tijolo e madeira). As outras saíram.
- (substituído) As cópias se juntam pelas portas, espelhadas.
- Uma galeria por DISCIPLINA (não por apostila): ordem em `MATERIAS` (CorredorObras.tsx). Enquanto houver menos modelos que disciplinas, repete. O usuário vai mandar mais modelos até cada disciplina ter a sua.
- (substituído em 20/12) Câmera no meio da galeria, por cima, olhando para baixo.
- Câmera DEITADA (20/12): no meio da galeria, inclinada (`INCL` em CorredorObras.tsx, a partir da vertical), olhando para a frente; vê as paredes dos dois lados.
- (substituído em 20/12: não há mais cópias) As cópias da galeria eram espelhadas para as portas se encontrarem.
- Galeria em meia luz; cada obra com holofote virado para ela.
- Galeria 1 (Louvre) SEM os quadros que vêm no modelo (20/12, pedido do usuário); bancos, paredes e as obras das apostilas ficam. Peças tiradas por galeria: `TIRAR` em CorredorObras.tsx.
- Galeria 2 sem a caixa azul de céu do modelo (faixa azul em volta da sala).
- Maquete INTEIRA ao lado da apostila (20/12): como é uma sala só por apostila, a câmera fica parada e enquadra a sala toda (deitada, INCL). A obra cujo trecho está na tela fica com o holofote forte; as outras em meia luz. Números e fios continuam ligando obra e trecho.
- Maquete maior e mais alta (20/12): painel largo ao lado (380 px; 540 px em tela grande), com espaço entre a apostila e a maquete; a sala fica centralizada na altura da área de leitura, sem cortar o muro embaixo.
- Arrastar sobre a maquete gira a vista em volta da sala (sem passar abaixo do piso nem virar de cabeça para baixo). A roda do mouse continua rolando a apostila. Clique sem arrastar abre a obra.
- Sem buracos onde estavam os quadros tirados (20/12): cada lugar ganha um painel liso no tom da parede (`TAMPAR`/`COR_PAREDE` em CorredorObras.tsx). Vale para qualquer galeria de onde se tirem peças da parede.
- Meia luz um pouco mais clara (20/12): luz ambiente 0,6, luz geral 0,45, cor dos materiais da sala ×0,7 e luz gravada ×0,33. O holofote da obra do trecho visível (90) continua bem mais forte que o das outras (25).
- Fundo atrás da maquete (20/12, escolha do usuário): penumbra de museu (`public/galerias/fundos/fundo-3.jpg`, `FUNDO = 3` em CorredorObras.tsx), igual em todas as galerias.
- Zoom do PDF aumenta só a apostila; a galeria ao lado fica sempre do mesmo tamanho e à vista (20/12, pedido do usuário).
- Câmera da maquete mais deitada (INCL 1,12) e a parede na frente da câmera (ponta da sala, muro, passagem) sempre em vidro, para mostrar melhor as obras (20/12, pedido do usuário). Corte por galeria em `CORTE_FRENTE`; acompanha o giro da maquete.
- Galeria 1 (Louvre): o muro de fora é um REVESTIMENTO liso de MÁRMORE PRETO (`public/modelos/superfícies/marmores/marmore-preto-4k.jpg`, polido, 1,6 m por repetição), colado nas quatro paredes externas, na altura delas e em toda a extensão, com abertura da porta nas pontas; passagens também lisas (20/12, pedido do usuário; `REVESTIR` em CorredorObras.tsx).
- Galeria 1 (Louvre): paredes de DENTRO também revestidas de mármore preto liso, cobrindo os nichos dos quadros tirados; nenhuma parede com nicho (20/12, pedido do usuário; `revestirDentro`).
- Galerias 2 e 4 também revestidas de mármore preto liso por dentro e por fora (20/12). Nas pontas, a porta é SÓ ABERTURA: o que o modelo tem ali (portas, batentes, parede) some, fica o piso.
- Maquete (20/12): depois de girar com o mouse, volta sozinha para a vista padrão (deitada e de frente) em ~1,5 s; duplo clique volta na hora.
- Paredes das galerias MACIÇAS: cada parede é um bloco só de mármore preto, da face de dentro até a de fora, com o topo fechado (sem vão nem fenda). O vidro da frente começa na face de dentro da parede da frente (20/12, pedido do usuário).
- Todas as paredes com a MESMA espessura (a dos lados); quinas fechadas; passagens em blocos maciços encostados na parede da ponta; do modelo só fica o que está dentro da sala (20/12, pedido do usuário).
- Galeria 1 (Louvre): na ENTRADA (frente, onde a apostila começa), o portal de Drapers' Hall (Londres; escaneado por artfletch, Sketchfab, CC-BY 4.0 — dar o crédito), na ALTURA DAS PAREDES, encostado por fora da parede da frente; ele é a entrada, no lugar da passagem da frente (20/12, escolha do usuário). Cópia leve (585 mil triângulos, lanterna conferida igual ao original): public/galerias/salas/portal-louvre.glb.
- 20/12 (decisão do usuário, SUBSTITUI o mármore preto acima): todas as paredes das galerias (dentro, fora, passagens) em MÁRMORE BRANCO texturizado (`public/modelos/superfícies/marmores/marmore-branco-4k.jpg`). O resto das regras (liso, maciço, mesma espessura, porta só abertura) continua.
- Mármore das paredes POR GALERIA (20/12, decisão do usuário; substitui as anteriores): galeria 1 (Louvre) = cinza Carrara (`marmore-cinza-2k.jpg`); galeria 2 (branca moderna) = branco (`marmore-branco-4k.jpg`); galeria 4 (tijolo e madeira) = preto (`marmore-preto-4k.jpg`). `MARMORE` em CorredorObras.tsx.
- Painel da maquete mais largo (20/12, pedido do usuário): 480 px (720 px em tela grande), avançando em direção à apostila.
- Uma galeria DIFERENTE para cada matéria (20/12, usuário). Direito Constitucional = galeria 1 (Louvre), e o Louvre é SÓ dela. Enquanto faltarem modelos, as outras matérias se repetem entre as galerias 2 e 4 (nunca no Louvre); quando chegarem modelos novos, cada matéria ganha a sua (`salaDaMateria`/`MATERIAS` em CorredorObras.tsx).
- (20/12) Mármore branco tem de parecer BRANCO, não cinza. Piso de tábuas: pouca repetição (peça de ~5 m) e número inteiro de peças, para as tábuas encontrarem as paredes. O piso original do modelo sai; só o piso escolhido fica. Esculturas voltadas para a linha imaginária do meio da galeria (ver regra abaixo); quadros rentes à parede.
- (20/12) Nenhuma peça pode ficar voando: quadros e relevos sempre deitados na parede (nunca de quina), frente para o centro.
- (20/12) Linha imaginária no meio da galeria, de ponta a ponta: TODAS as obras ficam voltadas para ela (de frente, perpendicular à parede). Não para um ponto central.
- (20/12) Obra numa QUINA da sala (perto da parede da ponta) fica voltada para o EPICENTRO da sala; as demais, para a linha imaginária do meio. Moisés (obra 100): o .glb marca a frente ao contrário; acerto em GIRO_EXTRA.
- (20/12) Peça pequena (placa, documento) nunca voando na parede: vai deitada numa vitrine de vidro no chão (NA_VITRINE: obras 700 e 900; modelo modelos/vitrines/alternative_display_case).
- (20/12) O Louvre fica EM CIMA da fundação (alicerce de pedra), em qualidade máxima (conjunto todo). Marbury em pedestal.
- (20/12) Louvre: galeria cobre o alicerce inteiro (desenho do usuário), alicerce preenchido de concreto, piso SEMPRE na altura do solo (mediana do terreno em volta). Mato e árvores não entram na planta da galeria.
- (20/12) A galeria ao lado da apostila agora é POR DENTRO (GaleriaPorDentro.tsx): sem maquete nem plataforma, anda-se nela (arrastar = olhar, WASD = andar, setas = olhar, clique = abrir). Visual das imagens de referência (sala cinza clara, spots no teto, piso claro com reflexo). Galeria ocupa ~metade da tela (apostila menor). A maquete CorredorObras fica guardada como opção.
- (20/12) Maquete antiga RETIRADA (CorredorObras.tsx apagado). Galeria por dentro com sanca de luz de ponta a ponta junto das paredes, spots dentro da sanca, piso com reflexo.
- (20/12) Luz da galeria como na imagem de referência: branca neutra, arcos suaves na parede (penumbra total, sem cone duro), reflexo do piso esfumado, teto cinza médio, sanca de ponta a ponta.
- (20/12) Obra que ESCURECE (ex.: quadro com moldura fazendo sombra): aumentar a luz própria da obra (brilho na textura) para não escurecer. SÓ nesses casos; esculturas e obras que não escurecem ficam como estão.
- (23/12) PINTURA ESCURA NA PAREDE, usuário: "deixar mais claro". Quadro novo mostra a cor da própria imagem e clareia as sombras conforme a pintura (`telaClara` em `src/molduras.ts`); a que já é clara não muda. Automático para todo quadro com moldura escolhida pelo app.
- Salas da galeria: cada sala é uma apostila diferente. Sala 1 (sanca) → entrada à esquerda no fim → sala 2 (claraboia, mais larga e curta) → entrada à esquerda no fim → sala 3 (lisa: caixa branca, teto liso com spots pequenos). Próxima sala: parede solta no meio com obra grande + banco de pedra, fitas de luz no teto.
- Porta entre salas é sempre só um buraco na parede, do chão ao teto (sem batente, verga ou folha).
- Por enquanto as obras ficam só na primeira sala.
- Cada sala = uma aula/apostila do curso, na ordem (Constitucional Intensivo I: sala 1 = aula 1, sala 2 = aula 2...). A galeria abre na sala da apostila aberta.
- Entrada da sala seguinte: SEMPRE à ESQUERDA (voltou em 23/12), no fundo da sala. A sala seguinte fica ao lado, na mesma direção (entra-se pela lateral dela), para as salas nunca baterem umas nas outras.
- Formatos de sala, em ordem: sanca, claraboia, lisa; depois (a fazer, das imagens do usuário): parede solta no meio com obra grande e banco de pedra; divisórias com pilares; claraboia grande com colunas e portas nas laterais; sala branca com trilhos de spots e piso espelhado; salão com duas fileiras de pilares finos e fitas de luz no teto (o usuário preferiu esta versão às colunas grossas).
- Sala "pilares" FEITA (4º formato): salão largo, duas fileiras de pilares finos entre as obras, fitas de luz no teto branco.
- Nas imagens de referência, a parte da sala que não aparece é só parede lisa, toda fechada (nada de aberturas a mais).
- Ideia guardada: sala com parede divisória no meio e um vão grande no centro mostrando a sala seguinte.
- Sala "divisoria" FEITA (5º formato): parede no meio da sala, de lado a lado, com vão grande no centro (só um buraco, do chão ao teto); teto liso com fitas de luz.
- Ideia guardada: sala com pé-direito alto, janela alta e trilhos de spots, paredes baixas mais à frente formando um "U".
- Ideia guardada: sala comprida com janelas grandes no fundo (fita de vidro), arandelas redondas na parede e piso de concreto polido.
- Sala "janelas" FEITA (6º formato): fundo com mureta e faixa de vidro de lado a lado, arandelas redondas acesas nas paredes, teto branco liso, piso de concreto polido mais escuro.
- Saída à ESQUERDA (voltou em 23/12), no fundo, dá no VÃO DO CENTRO da parede de entrada da sala seguinte. A 1ª ligação vira direto; depois, um corredor curto em "S" (para as salas nunca darem a volta e se baterem).
- Corredor: o mais curto possível, na mesmíssima arquitetura das salas (paredes, teto, sanca com fita de luz, piso com reflexo), sem holofotes.
- Luzes e piso padronizados: toda sala e corredor tem a mesma luz de parede (luz de área de cima para baixo) e o mesmo piso com reflexo. Holofotes só nas obras.
- Cada sala só carrega quando você chega na saída da anterior; aparece "Carregando sala N…" até as obras chegarem.
- Luminária nunca no vão de uma porta.
- Sala "vidro" FEITA (7º formato): lateral direita toda de vidro do chão ao teto, pilares de concreto, teto de concreto com trilhos, terraço lá fora e a foto da floresta na névoa (public/galerias/salas/paisagem-floresta.jpg, 2000 px; trocar por versão maior quando o usuário mandar). Obras só na parede branca da esquerda.
- Paisagem da sala de vidro: panorâmica do outono 16384 × 4096 (public/galerias/salas/paisagem-outono.jpg, ampliada pelo usuário no Upscayl). Ela enche a janela toda, sem faixa cinza.
- Sala seguinte: começa a carregar a 5 m da porta de saída (23/12). Enquanto carrega (sala + corredor), o vão mostra uma PENUMBRA desde longe: um corredor mal iluminado (piso, paredes e teto apagados, escurecendo para dentro), nunca preto chapado, com BARRA DE CARREGAMENTO embaixo (23/12, pedido do usuário; a mesma barra ao abrir a galeria); dá para ir entrando na penumbra, nunca há parede invisível, e a passagem abre mesmo se algo falhar; quando está tudo pronto, o escuro se desfaz devagar (~0,8 s) e a sala aparece inteira, preparada em segundo plano (sem travar).
- Constitucional: cada sala tem, bem no meio, uma ÁRVORE diferente, alta até quase encostar no teto (sob o teto rebaixado, quando houver). Sala 1 = beautiful_autumn (nuvem de pontos, reduzida a 800 mil pontos: public/galerias/salas/arvore-1.glb). Lista em ARVORES_CONSTITUCIONAL. Não se atravessa o tronco.
- A sala de vidro é sempre longa (corredor comprido de pilares e vidro), tenha ou não obras.
- Toda ligação entre salas tem corredor, inclusive da sala 1 para a 2 (sem virada direta).
- Formatos de sala NUNCA se repetem: só há tantas salas quantos formatos (hoje 7); aulas além disso esperam novos modelos do usuário.
- Sala de VIDRO: paisagem 360 de outono (paisagem-360-outono.jpg) em volta da sala. Sala de JANELAS: paisagem 360 do bosque das fadas (paisagem-360-fadas.jpg); floresta vermelha (paisagem-janelas.jpg) guardada. paisagem-outono.jpg fica guardada.
- Sala de janelas: os redondos brancos das paredes viraram claraboias redondas (buracos reais, com aro), que mostram a mesma paisagem 360 de ângulos diferentes ao andar.
- Cada sala tem um traço próprio NA ALTURA DO OLHAR (não só no teto). Seguir fielmente os renders enviados pelo usuário para cada sala.
- Sala SHED: o vidro mostra o céu "anime" (paisagem-360-anime.jpg), as nuvens da parte de cima. Vidro de claraboia sempre com a face virada para dentro da sala.
- Céu pelos vidros: nunca usar o alto da imagem 360 (estica). Mostrar o céu mais de lado (nuvens perto do horizonte), em azul-claro. Na shed, cada faixa de sol sai do seu vidro.
- (21/12) Números acrescentados durante a leitura: trecho da apostila → ponto da obra, preso na hora. Todo número sai SEMPRE com o seu quadro (escondido até passar o mouse, letra bonita, com marca-texto nas palavras). O texto é do usuário.
- (21/12) Cada disciplina terá a SUA galeria personalizada (o usuário manda). A galeria de salas atual é só de Direito Constitucional; as outras ficam sem galeria por enquanto. Empresarial: a próxima, com a galeria que o usuário vai enviar.
- (23/12, SUBSTITUI "de frente para o centro da sala") TODA obra fica de frente para QUEM PASSA: a pessoa anda pelo meio, para, vira-se para a parede e vê a obra de frente, nas duas paredes e também nas quinas (nada de obra torta para o meio da sala). Quadro nunca de costas nem espelhado; documento reclinado na mesa, legível, encostado no tampo. Se o .glb não marca a frente, medir e pôr em FRENTE (`GaleriaPorDentro`).
- (21/12) Marbury fica sobre uma faixa de mármore branco bonito, com textura (veios), do chão ao teto.
- (21/12) Árvore das salas de Constitucional: plantada num canteiro (base-arvore-1). As duas bases ficam guardadas para usar quando precisar.
- (21/12) EMPRESARIAL tem galeria própria (Intensivo II). Sala da aula 1 = "onda" (render do usuário: curvas brancas, claraboia em S, luz quente, granilite escuro). Obra 1 = Os Síndicos (Rembrandt), em moldura, na parede. Quadro novo: scripts/quadro-glb.py.
- (21/12) Ao abrir uma obra (tela cheia) aparecem os NÚMEROS e as CAIXAS dela. Números se arrastam para mudar de lugar, na obra e na apostila. Números da mesma obra têm a mesma cor; obras diferentes, cores diferentes.
- (21/12) QUADROS: moldura escolhida sozinha pela cor e estilo da pintura (src/molduras.ts; modelos em public/galerias/molduras/, sem pintura nem vidro). Nunca esticar feio: só os lados retos esticam, cantos intactos; moldura em pé/deitada gira 90°. Toda moldura tem FUNDO da mesma cor dela.
- (21/12) Na tela cheia o quadro fica num CAVALETE (madeira para molduras clássicas, branco para as modernas; modelos em public/galerias/cavaletes/). A trava de cima do cavalete ENCOSTA no topo do quadro; a régua de baixo apoia a base.
- (21/12) Caixa do número mais larga (horizontal), letra do tamanho padrão. Tudo salva sozinho (texto, fonte, posição, moldura); não existe botão salvar.
- (21/12) Domos de céu (public/galerias/salas/domos/) vão nas claraboias. Cada sala usa o domo que combina com a luz dela.
- (21/12) Salas ligadas por um CORREDOR CURTO; a entrada dele é uma ESCADA no chão, no fim de cada sala.
- (21/12) Salas de EMPRESARIAL seguem a ordem do curso: Intensivo I (aulas 1 a 8) e depois Intensivo II. A sala "onda" (com Os Síndicos, na parede) é a do Intensivo II, aula 1. Essas salas são exclusivas de Empresarial.
- (21/12) Ao abrir cada apostila, a galeria vai DIRETO para a sala daquela aula.
- (21/12) Sala dos recortes (Empresarial, Int. I aula 3): janela do chão ao teto no fundo do nicho, com céu de nuvens claro atrás.
- (21/12) REGRA: a apostila ao lado ACOMPANHA a sala. Abriu uma apostila → vai direto à sala dela. Andou para outra sala (já no piso dela, fora da escada) → a apostila ao lado troca para a aula daquela sala (sem empilhar; "Voltar" leva à primeira). Vale para todas as galerias.
- (21/12) Domo da claraboia tem que SE VER: nada de céu quase branco. (22/12: substituído pelo CÉU ÚNICO abaixo.)
- (21/12) Janela em parede curva: montantes a cada ~1,1 m (não um por vértice), e um em cada ponta.
- (21/12) REGRA: redoma da claraboia NUNCA esticada. Se o alto da claraboia cair no polo da foto do céu, desloca a redoma um pouco para o lado (DOMO_DESVIO = 15 m). A redoma é desenhada primeiro e sem profundidade: não pode aparecer em janela nem cortar a paisagem.
- (21/12) REGRA: EMPRESARIAL sem bosque. Pela janela vê-se o mesmo céu da redoma da sala. CONSTITUCIONAL continua com os bosques.
- (21/12) Fotos de céu dos domos: o zênite (fim de baixo da foto) é SUAVIZADO por scripts/domo-polo.py (originais em public/galerias/salas/domos/originais/). Domo novo: passar pelo script antes de usar. Na janela, nunca usar a 1ª faixa da foto (tem chão).
- (21/12) Rotunda e octógono SEM pátio: sem árvores, sem muro e sem piso lá fora. Pela janela, só o céu da redoma (abaixo do horizonte, o céu espelhado).
- (22/12) CÉU ÚNICO em Empresarial: o mesmo céu azul-claro com nuvens suaves (domo "azul-sol-nuvens", CEU_UNICO em salasForma.ts) em todas as claraboias, janelas e no fundo do nicho.
- (22/12) Pé das paredes: SHADOW GAP de 4 cm (recuo escuro) + sombra de contato suave no piso. A parede nunca "flutua".
- (22/12) Janelas com a ESPESSURA da parede: vidro 18 cm para fora, com peitoril, verga e ombreiras.
- (22/12) Orientação 360°: filete de latão no piso logo depois da entrada (de parede a parede) e um curto no eixo apontando o fundo.
- (22/12) Empresarial: SEM pedestais vazios (pedestal só na medida de uma obra; lá só existe Os Síndicos, na parede da onda). Salas maiores têm um banco baixo de pedra clara (elipse, recortes, espiral, bloco, triângulo), que bloqueia a passagem.
- (22/12) Ajustes por sala: rotunda com 2 janelas esguias piso-teto SÓ do lado direito; recortes com vidro piso-teto nas pontas das duas alas; octógono com frisos de sombra nas 8 quinas e janelas piso-teto em 2 faces opostas; espiral SEM coluna (laje em balanço); crescente com menos brilho, degradê de curvatura na abóbada e filete de luz contínuo no rodapé; bloco começa recuado e girado ~40° à esquerda; trevo com pétalas fundas (3 alcovas); onda com luz de rebote sob a aba esquerda do forro; triângulo com janelas esguias perto dos dois vértices da frente.
- (22/12) Trevo: 3 alcovas BEM marcadas (três círculos que se cruzam; dois "narizes" arredondados entram na sala e separam esquerda, fundo e direita). Parede da entrada reta, para a escada caber. Luz de área no meio das pétalas, nunca encostada na parede curva (corta a parede com uma linha reta).
- (22/12) Empresarial: POSIÇÕES INVISÍVEIS por sala (LUGARES em src/salasForma.ts). A obra i da aula vai para a posição i, dentro da sala, longe de escadas e bancos; Trevo: uma por alcova. Nada aparece na sala vazia. Quadro vai para a parede cheia mais próxima (nunca sobre janela). Escultura não se atravessa.
- (22/12) TÍTULO da obra: quem escreve é o usuário (campo na obra aberta, salva sozinho); vira cartela marfim na parede logo ACIMA do quadro (sem espaço em cima: ao lado esquerdo; na abóbada do Crescente: embaixo), inteira à vista, nunca atrás da moldura; ou inclinada no chão à frente da escultura. Nunca preencher por ele.
- (23/12) NÚMERO NUNCA SOME COM UM CLIQUE. Clique simples não tira nada (só arrastar muda de lugar). Tirar: botão direito, borracha (na apostila) ou lixeira do quadro, SEMPRE com a pergunta do próprio Prumo (`perguntar`). Nunca usar confirm()/alert(): no aplicativo eles não aparecem e contam como "sim".
- (23/12) COR DOS NÚMEROS: a obra continua com uma cor só; dentro dela, cada número tem um TOM um pouco diferente (mais claro ou mais escuro). Fio, quadro e contorno acompanham o tom do número (`tomDoNumero`).
- (23/12) MOUSE NUM NÚMERO (na galeria, na obra em cena ou na apostila): o número e os contornos dele ficam evidentes; os outros números ficam apagados.
- (23/12) VÁRIOS CONTORNOS por número: o botão vira "+ contorno"; com o mouse no número, todos ficam claros juntos. O × tira o último.
- (22/12) CONTORNO por número: o usuário desenha uma linha em volta da parte da obra; com o mouse no número, o resto escurece. Manter simples e leve: só desenho por cima da imagem.
- (22/12) Quadro do número: do tamanho do texto, na cor do número e do fio (tom claro). A barra (marca-texto, borracha, letra, contornar) continua aberta quando o mouse sai e mostra a cor em uso. Marca-texto só nas palavras selecionadas.
- (22/12) Setas ← → SEMPRE viram a cabeça na galeria (nunca trocam a página da apostila), esteja o mouse onde estiver. Os outros comandos vão para o lado onde o MOUSE está: na galeria, andar; na apostila, rolar com ↑ ↓ e a roda. Na galeria, W A S D SÓ andam e as setas SÓ viram a cabeça, inclusive ↑ ↓ (olhar para cima e para baixo).
- (22/12) Cada galeria é de UMA matéria e cada sala é UMA apostila: obra de uma matéria nunca entra na galeria de outra (nem como exemplo).
- (23/12) Quadro do número ESCONDIDO: só aparece, cheio e sem transparência, o do número onde está o mouse (na obra ou na apostila), ou o que está sendo escrito. Um por vez. Vale na galeria e na obra aberta em tela cheia. (Substitui o "15% transparente".)
- ADESIVOS NA OBRA (21/12): quem cola é o usuário (não colar por ele). Na obra aberta, botão "Adesivos": busca em português, assuntos (Dinheiro, Direito, Empresa, Palavras…); clicar ou arrastar até a obra. Dá para mover, aumentar, diminuir, girar e tirar; salva sozinho e aparece também na galeria. O banco fica no próprio app (`public/adesivos/`, licença livre), sem internet. O adesivo nunca entra na moldura nem na peça. Manter simples e leve.
- O quadro de número em uso fica sempre na frente dos outros quadros (a barra de ferramentas nunca fica coberta por outro número).
- QUADROS DOS NÚMEROS: UM PARA CADA LADO (22/12): os quadros se dividem entre esquerda e direita, sem um tapar o outro; os do mesmo lado ficam um embaixo do outro; faltando espaço, o quadro estreita.
- (23/12) Mouse num número (na obra ou na apostila): o fio DELE fica cheio e mais grosso; os outros fios e números ficam transparentes. Tirou o mouse, tudo volta.
- Quadro escondido (fora de uso) nunca atrapalha: o clique passa para a obra e para o adesivo. Ele acorda com o mouse no número. Nenhum aviso pode cobrir a barra de ferramentas.
- Com o painel "Adesivos" aberto, só os adesivos reagem ao mouse: as caixas dos números somem e os números ficam apagados, sem clique. Ao fechar o painel, tudo volta (22/12).
- Adesivos podem ficar um sobre o outro: o último colado ou movido fica por cima; botões para trazer à frente ou mandar para trás. O painel tem a aba "Matérias", com figuras e palavras importantes de cada matéria (22/12).
- MAPA MENTAL NA PAREDE (22/12): quem escreve é o usuário (nunca preencher por ele). Botão "Mapa mental", clique na parede, editor simples (Tab: ramo dentro; Enter: ao lado), arrumação automática, cores por ramo e adesivos. Salva sozinho; clicar no mapa na parede abre de novo para editar. O mapa acompanha a curva da parede sem esticar e não invade canto, chão nem teto (mudou em 23/12: ver BALÃO E CAIXA SEM LIMITE).
- MAPA MENTAL (22/12): a edição é NA PRÓPRIA PAREDE, com a apostila visível ao lado; nunca abrir outra tela. O tema fica parado e os ramos crescem em volta.
- MAPA MENTAL (22/12): salva sozinho e fica na parede; NUNCA apagar nem alterar mapa que o usuário já fez (campo novo é sempre opcional). Arrastar na parede: pelo tema vai o mapa todo; por um ramo, ele e tudo o que está dentro. Balões por ideia (caixa, redondo, nuvem, fala, losango, só o texto) e setas de uma ideia a outra.
- SEM TRAVAR (22/12): mudar de sala nunca refaz a galeria; só a sala atual e as vizinhas ficam acesas; tudo é preparado antes de aparecer (nada de preparar na hora de virar).
- MAPA MENTAL (22/12): ao abrir ou editar, a câmera NÃO chega perto nem sai do lugar. Só vira a cabeça, o mínimo, se a ideia que está sendo escrita sair da vista. Aproximar é só pela roda do mouse ou andando.
- MAPA MENTAL (22/12): a seta pode ligar ideias de mapas DIFERENTES da mesma sala. Na mesma parede ela corre pela parede; em paredes diferentes sai por cima da ideia e atravessa perto do teto (nunca na altura do rosto). Acompanha os dois mapas.
- MAPA MENTAL (22/12): cada ideia tem o seu tamanho (botões A menor e A maior): balão, letra e adesivo mudam JUNTOS, na mesma proporção, só naquela ideia. O − e + de baixo mudam o mapa todo.
- CADA MATÉRIA, SUA GALERIA (22/12): cada galeria deve ter a sua própria ASSINATURA (arquitetura, material) e as suas próprias CORES; duas matérias nunca parecidas. Hoje: Constitucional = pedra clara, latão fosco e luz quente (ver PALETA CÍVICA); Empresarial = branco quente, curvas, escada no chão, domos de céu; Administrativo = nogueira escura entalhada.
- CHEGAR PERTO (23/12): em toda parede livre dá para chegar bem perto (cerca de 40 cm), também nos cantos. Nunca barreira invisível.
- MAPA MENTAL (23/12): qualquer ideia pode criar ramos para a esquerda, a direita, CIMA e BAIXO. Dentro dos balões dá para usar o marca-texto (as 4 cores da apostila), e o grifo acompanha as palavras.
- MAPA MENTAL, CORES (23/12): depois do subitem em balão branco, os ramos seguintes têm OUTRAS cores, sem repetir nenhuma que já esteja no mapa. A cor escolhida à mão vale sempre.
- CONSTITUCIONAL, FIGURAS DOS ELEMENTOS (23/12): uma figura por sala, cada uma diferente, no eixo da parede do fundo (`FIGURAS` em `src/pedraCivica.ts`). A peça vai INTEIRA, com a tábua e os painéis de conchas e flores do original: nada é cortado. Só a peça, direto na parede: SEM pedestal, moldura, fundo ou cimalha. Sala com janela, leões ou mar no fundo (6, 17, 18, 20) fica sem.
- BALÃO INDIVIDUAL (23/12): balão solto na parede é uma PLACA: sempre com textura (nunca cor chapada), relevo e brilho, e com cor à escolha (ouro, prata, bronze, couro, veludo, madeira, esmaltes de várias cores). Ouro usa a textura da barra de ouro das galerias; prata, a cor do anel e os risquinhos da barra de prata.
- BALÃO INDIVIDUAL, ENTALHE (23/12): toda placa tem na borda um entalhe BEM FINO e discreto (a faixa da tigela de prata), SEMPRE na cor do próprio balão. Não é moldura e não é de outro metal.
- MAPA MENTAL, CORES (23/12): balão de mapa NÃO tem textura, NÃO tem entalhe e NÃO deixa mudar a cor. As cores são automáticas, começando pelo preto no tema.
- SETAS (23/12): a seta de qualquer balão (placa, mapa ou chave) pode terminar em qualquer coisa: outro balão, um ponto da obra, a parede, o chão. Nunca passa por cima de outra obra: vai pelo alto.
- PONTA DA SETA (23/12), usuário: "a seta virou uma bola, rever". Seta para um quadro da mesma parede é plana, deitada sobre a pintura, com a ponta de frente para quem olha, e passa por cima da moldura (nada dela some). Vale para seta curta e para balão longe do quadro.
- COR DAS SETAS (23/12): toda seta pode trocar de cor. Na galeria, ao terminar de puxar, ela fica escolhida e as cores aparecem na barra; seta já feita: clicar nela. Na apostila: clicar na seta e na cor. A seta nova sai na última cor usada.
- SELECIONAR x MOVER (23/12): no balão ABERTO, puxar o mouse em cima das LETRAS só seleciona (nunca move) e as cores do marca-texto já aparecem; puxar pela BORDA move. No balão fechado, puxar de qualquer lugar move. O cursor mostra qual dos dois vai acontecer.
- MAPA MENTAL (23/12): o tema cria ramos dos DOIS lados, à escolha. Ramo arrastado para o outro lado passa a ser daquele lado, com o colchete virado certo.
- NÚMEROS, LIGAÇÕES (23/12): um mesmo número pode estar em VÁRIOS pontos da obra, e um mesmo ponto pode se ligar a VÁRIOS trechos da apostila (o texto do quadro é um só). Fio só quando o número está à vista.
- FIGURINHAS (23/12): o usuário importa as suas próprias imagens do computador (aba "Minhas"); valem nas obras e nos mapas mentais, com a mesma borda branca de adesivo nas obras. TAMANHO PADRÃO: toda figurinha importada entra do mesmo tamanho, seja qual for o da imagem, sem esticar nem cortar.
- ADESIVOS (23/12): só figuras bonitas e úteis ao estudo. Nada de fantasia, signos, botões soltos, festa ou repetidas. Tirar é esconder: o que já foi colado continua.
- ADMINISTRATIVO, AO ENTRAR (22/12): todas as salas começam com o mesmo recuo (rente à porta), vendo piso, painéis e teto de caixotões; na sala em "L" (arquivo) começa na ala livre, nunca de cara para o núcleo. Nichos com luz quente bem visível. Rotunda com pedestal redondo e baixo de madeira no centro (referência para girar 360°; exceção pedida pelo usuário à regra "sem pedestal vazio").
- PASSAGEM ENTRE SALAS (22/12, corrigida em 23/12): a entrada da sala seguinte fica SEMPRE à ESQUERDA, no fundo da sala, em todas as galerias. Na sala de vidro e no jardim (Administrativo), as janelas ficam à direita. Empresarial continua com a escada no fundo.
- NÚMEROS (22/12): a contagem REINICIA no 1 em cada obra, e a cor é sempre diferente da obra anterior (há teste automático). As associações número ↔ apostila são feitas pelo usuário, não por mim.
- ADMINISTRATIVO (22/12): o usuário disse que as salas "já estão maravilhosas". Não mudar o visual; só detalhes discretos (ex.: flor entalhada na almofada do meio das portas fechadas), SEMPRE na mesma cor da porta: só o relevo aparece).
- EMPRESARIAL, INTENSIVO II, AULA 1 (23/12): "Os Embaixadores" (Holbein) fica na parede da DIREITA, com moldura dourada, no tamanho real da pintura (2,1 m). O usuário marcou o lugar: mais para o FUNDO da sala, a 12,2 m da entrada (`NA_PAREDE` em GaleriaPorDentro).
- EMPRESARIAL, INTENSIVO II, AULA 1 (23/12): "O Contrato de Casamento" (Hogarth) fica na parede da DIREITA, entre a entrada e Os Embaixadores, no lugar que o usuário marcou (5,6 m da entrada, `NA_PAREDE`). O usuário pediu "subir ele e aumentar o tamanho bastante": pintura com 3,3 m de largura (o original tem 91 cm), quase toda a altura da parede, com o meio a 2,2 m do chão.
- EMPRESARIAL, INTENSIVO II, AULA 1 (22/12): "Amor Sacro e Amor Profano" (Ticiano) fica CENTRALIZADO na parede do FUNDO, com moldura dourada sob medida, a 73% do tamanho da parede cheia (23/12: antes ia de ponta a ponta; o usuário pediu menor, na mesma proporção). Os números ficam nos mesmos pontos da pintura. Nunca cortar nem esticar a pintura. Não gasta lugar das obras das paredes dos lados. A foto original não muda.
- BALÃO E CAIXA SEM LIMITE (23/12, vale mais que a regra de baixo): o usuário aumenta balão, caixa e mapa o quanto quiser, e eles passam por cima de QUALQUER espaço: obra, moldura, canto (dobra para a parede do lado), porta, vidro, chão e teto. Mapa novo, ou mapa em que ele mexeu no lugar ou no tamanho, é SOLTO (`l: 1`): fica exatamente onde e do tamanho que ele deixou, sem desviar nem encolher.
- MAPA MENTAL (22/12), só para os mapas antigos em que o usuário ainda não mexeu: o mapa NUNCA invade obra: nem quadro (moldura e título), nem escultura, vitrine ou cavalete, encostados ou não na parede. Ele vai sozinho para o lugar livre mais perto da mesma parede (encolhe só se não couber), ao pôr, arrastar, escrever ou quando chega uma obra nova. Isso só muda onde ele aparece: o que o usuário salvou fica igual.
- MAPA MENTAL (22/12): depois de arrastar um mapa aparece "Desfazer: voltar o mapa ao lugar". Com o mapa aberto, Ctrl+Z também desfaz a mudança de lugar.
- MAPA MENTAL (22/12): a ideia escolhida mostra uma bolinha no canto do balão; puxar para dentro diminui, para fora aumenta (balão, letra e adesivo juntos, de 0,2 a 2 vezes). Os botões "Menor" e "Maior" fazem o mesmo.
- (23/12) BOLINHA DO BALÃO, usuário: "não só na vertical mas também na horizontal", "é na própria bolinha" (sem botões novos na barra). Puxar para o LADO muda só a largura; para CIMA ou para BAIXO, só a altura; na DIAGONAL, tudo junto com a letra. A letra nunca estica: o texto se arruma nas linhas; só diminui se não couber. Vale para todo balão e para as ideias dos mapas (`puxado` em `src/mapaMental.ts`).
- MAPA MENTAL (22/12): a seta sai colada do meio de um lado do balão, chega reta no meio de um lado do outro e DESVIA de todos os balões e obras da parede (na mesma parede). Nunca passa por cima de texto; ida e volta não ficam uma em cima da outra.
- MAPA MENTAL (22/12): COLCHETE É O PADRÃO: toda ideia nova abraça o que está dentro com um colchete, e as ideias continuam em balões. O botão "Linhas" troca o colchete da ideia escolhida por linhas curvas; "Colchete" volta. Ideias que já existiam não mudam. Acompanha tudo sozinho.
- MAPA MENTAL (22/12): apagar uma caixa NÃO muda o resto do mapa: as outras ficam onde estavam. Uma ideia criada depois entra no vazio mais perto. Só a varinha "Arrumar" reorganiza tudo.
- MAPA MENTAL (22/12): botão "Chave": põe uma chave { } SOLTA onde o usuário clicar na parede. Abre para os 4 lados, estica pelas bolinhas das pontas, muda de cor e de tamanho, arrasta e apaga. Salva sozinha e também não invade obra.
- TELA (22/12): apostila | galeria | quadro (Vade Mecum, G7…) em três partes, de saída iguais. O usuário muda os tamanhos arrastando as barras na própria tela; cada barra só mexe nas duas partes vizinhas; o tamanho fica guardado. Andar para outra sala não fecha os quadros.
- EMPRESARIAL, sala 1 (22/12): SEM a mureta baixa do fundo. Não pôr de volta, mesmo aparecendo no render de referência.
- ESCADA (22/12): guarda-corpo de vidro CURVO na chegada (abre para fora, canto de cima arredondado), com friso de latão em todas as bordas e nas emendas; corrimão redondo de latão claro, pontas curvas e presilhas. Nunca voltar às barras retas e escuras. Vale para todas as salas com escada.
- VADE MECUM AO LADO (22/12): ao trocar de sala, continua na mesma lei, no mesmo ponto da leitura e com a mesma busca.
- ADMINISTRATIVO (22/12): 8 salas clássicas de nogueira com piso de carvalho em espinha de peixe, na ordem da tabela do usuário (referência: `salas/ref/administrativo.jpg`): 02 mezanino e escada curva (teoria geral no térreo, lei e jurisprudência no balcão; também poderes); 03 arcadas (organização administrativa); 04 rotunda com óculo (regime jurídico e princípios); 05 nichos iluminados (atos); 06 jardim clássico (bens, intervenção, ambiental); 07 dois patamares (processo, controle, improbidade); 08 em "L" com núcleo (licitações e contratos); 09 crepúsculo (responsabilidade civil). Aqui a sala é por TEMA (reúne as aulas dele), nunca se repete, e as 8 existem sempre.
- ADMINISTRATIVO: obra no meio do painel, entre duas pilastras, acima do lambri; maior que o painel, diminui por igual. Escultura à frente do painel, sem atravessar. Manter a luz pintada na madeira (nada de luz calculada na hora, fora o foco de cada obra).
- PALETA CÍVICA DE CONSTITUCIONAL (22/12, usuário): paredes de travertino claro (#E4DFD5) fosco em blocos; piso de mármore claro acetinado; metais (frisos, caixilhos, aros, biombos, arestas) em latão fosco (#B08D57), nunca preto; luz quente (3200–3400K); monólitos, cubo, bancos e arcos em arenito; espelho d'água com fundo de pedra clara e água azul-clara; canteiro da árvore com borda de travertino; última sala (noturna) escura em marrom quente com latão. Luz da claraboia no piso sempre suave. Preto com cinza é exclusivo de Empresarial; madeira, de Administrativo. A forma das salas não muda.
- Sala do cubo central (22/12): a entrada olha pelo corredor lateral, com o cubo de lado (não de frente).
- PEDRAS REAIS E LEÕES EM CONSTITUCIONAL (22/12, usuário): as pedras vêm das fotos que o usuário envia (`public/modelos/superfícies/marmores`). O cubo, os blocos e os arcos nunca com veio listrado que lembre madeira. Leão de mármore (medalhão) para dar ar clássico: salas 5 (blocos), 15 (arcos), 16 (cubo) e 17 (fonte). Mapa mental desvia do leão.
- ÁGUA EM CONSTITUCIONAL (22/12, usuário: "quero que coloque bastante água, com fontes"): toda sala tem água em movimento (espelho d'água, jatos, fonte de taças, fosso, bicas de leão, tanque diante da janela). Usa a ANIMAÇÃO do modelo enviado pelo usuário, com a cor trocada. Nunca tapa entrada, porta de saída, obra nem parede (teste `src/agua.test.ts`). Só Constitucional.
- PEIXES EM CONSTITUCIONAL (26/12, usuário: "vários peixinhos, deixe-os nadando naturalmente em todas as salas"): nove espécies enviadas por ele (koi, carpa, tilápia, demasoni, tropical, palhaço, cirurgião-azul, cirurgião-amarelo, ídolo-mourisco), misturadas e mudando de sala para sala ("para variar"); na sala do mar, só peixe do mar. Em toda sala, só na água de baixo (`src/peixes.ts`). Nunca batem um no outro, nem na borda ou na pedra. De vez em quando, ao acaso, um dá uma arrancada curta e volta ao nado calmo; raro mesmo. O teste `src/peixes.test.ts` confere tudo isso.
- FUNDO DAS ÁGUAS EM CONSTITUCIONAL (26/12, aprovado pelo usuário): toda água com peixes tem fundo de pedras roladas (modelo dele), visto através da água azul. A sala do mar continua sem pedras. Reflexo branco sempre leve, para não esconder as pedras nem os peixes.
- MAR DA SALA 20 DE CONSTITUCIONAL (22/12, usuário): o mar da janela se mexe e reflete o céu e o sol da paisagem; o céu continua o mesmo.
- COR DA ÁGUA (22/12, usuário: "queria que todas tivessem a cor desta do mar"): toda a água de Constitucional tem o azul profundo do mar da sala 20, com reflexos claros. Nunca azul-piscina. As cores ficam num lugar só: `MAR_FUNDO` e `MAR_CRISTA` em `src/agua.ts`.
- PLACAS GRANDES (22/12, usuário: "gosto de peças bem maiores"): em Constitucional, paredes em placas de 3 × 1,5 m, piso em 2 × 2 m, blocos em 2,4 × 1,2 m (`PLACA` em `src/pedraCivica.ts`). Nunca "azulejinho".
- RELEVO E BRILHO (22/12, usuário: "adoro relevo e brilho"): ao usar um material, aproveitar TODAS as texturas dele (cor, relevo, brilho), não só a foto. Parede de travertino com furinhos e chanfro; piso e blocos polidos.
- PEDRA RECUSADA (22/12): o travertino bege manchado do `travertine_bathroom_showroom` (antigo "arenito" do cubo, blocos e arcos). No lugar: Crema Marfil, que também é o piso.
- BLENDERKIT (22/12, usuário: "guarde esse site para ser um repositório pra você baixar também"): fonte de materiais e modelos. `python3 scripts/blenderkit.py buscar "..." model|material` e `baixar CÓDIGO PASTA`. Só os grátis; anotar autor e licença em `public/modelos/CREDITOS.txt`.
- OURO ÚNICO (22/12, usuário: "tudo, de todas as galerias, que for dourado, é esse, com essa textura"): TODO dourado, em qualquer galeria (frisos, caixilhos, aros, corrimãos, linhas do piso, bordas de cartela, molduras douradas), usa `ouro()` de `src/ouro.ts`: cor, risquinhos e reflexo da barra de ouro enviada. Vale também para o que for criado depois. Nunca usar cor dourada solta nem o "latão fosco" de antes. Peça antiga entalhada: `ouro({}, { mapa, media })` conserva o relevo.
- MOLDURA GUARDADA (22/12): "Ouro antigo com folhas" (`molduras/ouro-antigo.glb`). Fica no repositório para usar em outras obras quando combinar (decidido pelo usuário). Está pronta em `MOLDURAS`, fora da escolha automática, para não trocar a moldura dos quadros já postos.
- COLUNAS (22/12, aprovado pelo usuário): coluna torsa de mármore (`salas/civica/coluna.glb`) aos pares, dos dois lados da parede do fundo, SÓ nas salas 3 e 10 de Constitucional (as das fontes de taça). Nunca tapar obra, fonte nem porta (`src/agua.test.ts`).
- LEVEZA DAS PEDRAS (22/12): material que cobre a sala inteira (parede, piso) deve ser medido antes de publicar. Nele, nada de `textureGrad` nem anisotropia alta: a primeira versão das placas com relevo deixou a sala 3 a 4 vezes mais lenta.
- FONTE DA SALA 3 (22/12, aprovado pelo usuário): fonte esculpida de três taças enviada por ele (`salas/civica/fonte-tres-tacas.glb`), só na sala 3 de Constitucional, com o mármore claro dela e a nossa água (azul do mar). O véu de água ali é fino, para deixar ver os gomos da pedra. A sala 10 continua com a de duas taças.
- PINGOS NATURAIS (22/12, usuário: "não gosto de pingos não naturais"): gota sempre pequena (3 a 8 mm), transparente, riscada pela velocidade e espalhada ao acaso, sem repetir o voo. Água acelera ao cair e se rompe em fios. Nunca bolinha azul, cacho de bolinhas nem queda em velocidade constante. Tudo em `materiaisDaAgua` (`src/agua.ts`).
- ÁGUA DO LEÃO (22/12, usuário: "esse detalhe é importante"): a água nasce DENTRO da garganta (abertura escura no fundo da boca), passa por cima da língua e só então cai. Nunca sai da língua, do lábio nem da frente da boca. Medidas em `GARGANTA` (`src/pedraCivica.ts`).

## TRIBUTÁRIO (24/12, definido pelo usuário): Cofre Cívico / Brutalismo Mineral
- Sala 1 = A FORTALEZA DAS LIMITAÇÕES (`src/salasTributario.ts`). ZERO parede branca e ZERO piso espelhado nesta ala.
- Paredes em talude: contrafortes de ardósia verde-petróleo fosca com faixa de travertino; entre eles, painéis verticais de corten com luz âmbar rasante no pé e sombra no rodapé.
- Piso de calcário fosco com filetes de latão. Teto de caixotões de concreto escuro com fendas de luz fria. Janelas estreitas e altas para um desfiladeiro de basalto com névoa dourada.
- Expositores baixos e largos de CONCRETO COM FRISOS verticais quebrados (tirados do vaso enviado pelo usuário), cantos lisos e tampo de latão — aprovado pelo usuário em 24/12, no lugar do basalto (rocha solta escaneada como pedestal: REPROVADA pelo usuário em 24/12); bancos de bronze envelhecido. Latão desta sala: #C5A059, metalness 0,95, roughness 0,30 (pedido expresso), feito com `ouro()`.
- Dois níveis: térreo e passarela. Anda-se por altura de piso (`pisoTributario`): a escada é uma rampa lisa e os guarda-corpos são barreiras. Mudou a passarela, mudar `MEZ`/`ESC`.
- Mezanino em `.glb`: caminho, posição, rotação, escala e bronze em `MEZANINO_GLB`. Sem arquivo, fica a passarela feita em código.
- Uma obra por contraforte, abaixo do trilho de bronze, deitada junto com a parede; escultura nunca fecha a passarela.
- IDEIA GUARDADA para uma próxima sala de Tributário (aprovada pelo usuário em 24/12): telhado de arcos de madeira repetidos, com claraboias entre eles, como um galpão naval antigo. Fazer do zero, leve (inspiração: Slip 3 do estaleiro de Chatham).
- SALA 2 = A NASCENTE DOS TRIBUTOS (CONSTRUÍDA em 24/12, igual à imagem do Gemini enviada pelo usuário; `src/salaNascente.ts`; Intensivo I, aulas 2 e 3: competência e tributos). O que não pode mudar: parede de tábuas de concreto inclinada SOBRE a água, com dois contrafortes de ardósia; faixas de sol em diagonal nela; tanque escuro e calmo com SEIXOS DE RIO no fundo; filete de latão na beira; bloco de concreto suspenso com caixotões e fita âmbar escondida; vãos de concreto com faixa de travertino, separados por corten; janela alta no fundo com o vale do rio; uma árvore e dois vasos redondos com hera; céu aberto com nuvem dourada.
- Uma obra por vão de concreto; obra sobre a água só quando os lugares do piso acabam, e a legenda dela fica na beira do passeio.
- SALA 2 DE TRIBUTÁRIO (24/12, decidido pelo usuário): usar a IDEIA E A ESTRUTURA de `brutalist_interior_vr_room.glb` (na raiz do repositório; NÃO apagar). O que manter: sala comprida (~31 m) e alta; espelho d'água escuro de um lado, ~1 m abaixo do passeio de concreto que corre do outro; parede da água INCLINADA para fora; do lado do passeio, nicho baixo (~9 m no original) com o volume de concreto em balanço por cima; fenda aberta para o céu entre os dois; árvore num patamar ao fundo, debaixo da fenda; faixa diagonal de luz do dia na parede inclinada.
  - Fazer em código, leve: a árvore do arquivo tem milhares de folhas e a luz dele vem pintada na textura (verde e vermelha), então NÃO usar as texturas dele. Usar o nosso concreto, luz calculada no shader e âmbar no lugar do vermelho.
  - Licença do arquivo: Sketchfab padrão (não redistribuir); ele não entra no aplicativo. O usuário vai tornar o repositório privado.
- MATERIAIS (24/12, regra do usuário): usar primeiro os que ELE enviou (`public/modelos/superfícies` e os `.glb` do repositório), com a cor e o relevo da própria foto; nunca "lavar" a cor e repintar. Conferir de perto antes de publicar.
- VISTAS (24/12, usuário): as janelas das próximas salas de Tributário seguem o mesmo sentido ROCHOSO, cada sala com a sua paisagem (candidatas em docs/PASSAGEM.md).
- PEDESTAIS GUARDADOS (24/12, usuário: "os que não utilizar, guarde para outro"), em `ferramentas/galeria/pedestais/` (fora do aplicativo): `marmore-vermelho.glb` (quadrado, mármore vermelho; tirar o chão de terra, que é a malha separada `Object_1`; materiais em specular-glossiness, converter antes de usar) e `mastro-leoes.glb` (mármore com leões, 394 mil triângulos, escaneado sem um pedaço embaixo e aberto em cima: só encostado na parede e depois de emagrecer). São clássicos: não servem para as salas brutalistas de Tributário.
  - Terceiro, "Antique Classical Pedestal Stands Type C" (mesinha redonda grega, pedra ou madeira), da Mad_Lobster_Workshop: direitos reservados, NÃO está no repositório porque ele é público. Pedir ao usuário de novo quando o repositório for privado.
- IDEIAS GUARDADAS (24/12, enviadas pelo usuário; nada usado ainda):
  - `ferramentas/galeria/pedestais/vaso-concreto-hexagonal.glb`: vaso hexagonal de concreto com frisos verticais quebrados e hera (escaneado, 230 mil triângulos: emagrecer). Serve de canteiro (Sala 2 de Tributário) e o friso serve de referência para pedestal.
  - `ferramentas/galeria/ideias/sala-luz-rasante.glb`: sala baixa e larga, fileira de pilares curtos junto ao chão e o sol entrando rasante em faixas sobre o piso de madeira; teto em grelha. A luz vem pintada na textura: refazer em código.
  - "VR Room [Light Baked]" (o segundo, do mesmo autor abhayexe): pátio de paredes altas cor de ferrugem, fendas verticais finas com topo redondo, faixas de sol no chão, sol gravado na parede e banco curvo. Licença Sketchfab padrão: o arquivo NÃO está no repositório (é público); fica só a ideia.

## Galeria no celular (25/12)
- No celular a galeria é SÓ visualização e fica no Drive do usuário (sem baixar): criar e mudar continua no PC.
- A ida para o celular é AUTOMÁTICA, sem botão: obra, sala ou matéria nova vai sozinha. Quem mudar o visual de uma sala ou o modelo de uma obra sobe `VERSAO_DAS_FOTOS` (`src/fotosDaSala.ts`).

## Tributário: os andares na rocha (25/12, decidido pelo usuário; Sala 1 → Sala 2 pronta)
- Cada sala de Tributário ATRAVESSA A ROCHA: entra-se por um lado, sai-se do outro. (26/12, usuário) SÃO DUAS SALAS POR ANDAR: 1 e 2, 3 e 4, 5 e 6... Da 1ª para a 2ª do andar vai-se pela varanda, sem subir; da 2ª para a seguinte sobe-se a escada encostada no paredão (`sobeAte`).
- (26/12, usuário) PORTA QUE SE VÊ É PORTA QUE ABRE: nada de porta de enfeite no paredão. E nenhuma fresta no vão das portas: piso, lados e teto vão da sala até o túnel. Conferir olhando para cima, para baixo e de volta para a sala.
- (26/12, usuário) O NOME DA SALA fica sempre no alto da galeria enquanto se anda e troca sozinho ao entrar noutra sala (vale para todas as matérias). O tema da aula aparece embaixo por alguns segundos.
- A escada é a que o usuário mandou (Scaffold Stairs, `scaffold_stairs_steel_construction.glb`): um lance só, que se repete. O cenário é um só: o cânion do rio (`horseshoe_bend_near_grand_canyon.glb`).
- A parte de fora SÓ APARECE quando se sai para a escada: portas de correr de corten abrem sozinhas quando se chega perto. Lá fora, as salas não são desenhadas.
- Sala nova de Tributário: basta entrar em SALAS_TRIBUTARIO, na ordem; a escada até ela nasce sozinha (`src/escadaNaRocha.ts`). Conferir: a porta de saída fica na parede da esquerda e sobram 12,6 m entre as duas portas (há teste).
- A escada de madeira (`claudia_-_house_a_-_steel_balustrade_-_v2.glb`, na raiz) está GUARDADA para a galeria de outra matéria. Não apagar.
- De perto, nada de foto esticada: água é água (com movimento), planta é planta em 3D e a pedra tem textura nítida. Cores do cânion: rio azul bem escuro, verde só no raso, terra vermelha.
- `date_palm_and_vegetation.glb` (tamareiras e plantas tropicais, na raiz) está GUARDADO para outra galeria: o estilo é de oásis, não do cânion.
- Plantas do cânion NATURAIS: em grupos soltos, com falhas, alturas e tons variados, verde pouco vivo; nunca uma faixa igual. São as do pacote de Mojave (na raiz; sobram iúca de Josué, cholla, pinheiro e bursage para outras salas). O capim estilizado da raiz está guardado para outra galeria.
- (25/12) Tributário: 1 AULA POR SALA, 16 salas (Intensivo I = 1 a 8; Intensivo II = 9 a 16). Temas em `docs/gemini-tributario.md`. A paisagem das janelas das salas novas é sempre o cânion do rio.
- (25/12) As Salas 3 a 8 seguem as imagens do Gemini aprovadas pelo usuário (`docs/imagens-tributario/`). Antes de mexer numa delas, comparar com a imagem. Salas novas: molde em `src/salaModelo.ts`.
- (26/12) Salas 9 e 10 seguem as imagens do Gemini do usuário. O que não pode mudar: Sala 9 = bloco de concreto sobre bloco de ardósia, com a fenda por onde o sol do rasgo atravessa; Sala 10 = dois platôs, nave rebaixada, ponte de corten sobre três pilares juntos, uma viga só e o nicho escuro no fundo. A ponte fica RENTE ao piso dos platôs, sem degrau (usuário, 26/12).
- Vista das janelas de Tributário: `salas/tributario/horizonte.jpg`, o mesmo cânion da escada. Travertino com veios deitados, relevo suave.
- (26/12) Sala feita por imagem: usar as pedras tiradas da PRÓPRIA imagem (`scripts/pedras-gemini.py`) e comparar lado a lado, detalhe por detalhe, antes de publicar.
- (26/12) Toda sala tem nome próprio, no estilo "O Pórtico dos Princípios". Matéria nova: dar nome a cada sala (`src/nomesDasSalas.ts`), sem repetir.
- (26/12, usuário) CADA SALA TEM ALGO QUE CONDIZ COM O SEU NOME: o nome junta o que se vê na sala com a matéria da aula. Mudou a sala, conferir o nome; deu nome novo, a sala precisa mostrar. Teste em `src/nomesDasSalas.test.ts`.
- (26/12) DIREITO CIVIL: assinatura própria = arenito claro, terracota, cedro no teto, cobre rosado nos filetes e portas, água e jardim atrás do vidro. Uma aula por sala, na ordem de `docs/nomes-civil.md`. As salas seguem o script e a imagem que o usuário manda (`docs/imagens-civil/`): comparar com a imagem antes de mexer. As obras ficam no meio do pano de pedra da parede.
- (26/12, usuário: "textura ruim") Ardósia de Tributário (Salas 1 e 2, como na 9 e na 10): `lascada.jpg`, pedra real com lascas e relevo. Não voltar à foto lisa com risquinhos brancos. Parede escura precisa de luz para a pedra aparecer: conferir com a câmera a 2 ou 3 m da parede, que é como a pessoa vê.
- (26/12, usuário: "apontei problemas") DE PERTO, PEDRA REAL: textura tirada de imagem do Gemini (`g-*.jpg`) é pequena e borra; ela só dá a cor e os veios, e o grão de perto vem de uma foto real (`grao` em `mineral`). Ardósia, sempre `lascada.jpg`. Conferir com a câmera a 1 e a 3 m.
- (26/12) Janela até o piso tem varanda de pedra com mureta (`janela(..., varanda)`): o olhar não desce mais do que a foto alcança. Nunca esticar a foto. Lá fora, UM cânion de cada vez (dois juntos se atravessam e viram rocha em cacos).
- (26/12, usuário) DIREITO CIVIL: A NATUREZA FICA DENTRO DA SALA. Anda-se por trilhas de arenito e pontes de pedra com beira de cobre rosado, entre ilhas de musgo, seixos, água e árvores, com as paredes altas das obras em volta. Molde em `src/ilhasCivil.ts` (contorno em curva, piso recortado, borda, ponte, água caindo). Árvore de dentro = `bordo` (folhas em camadas, tronco fino); pedra de rio escura, nunca branca. Na água não se pisa, só na ponte. O reflexo só leva o que está ACIMA da água.
- (26/12, usuário) ADMINISTRATIVO: AS SALAS NÃO PODEM FICAR IGUAIS. A assinatura é a madeira entalhada, mas cada sala tem a sua cara (tabela `TINTA` em `src/salasNogueira.ts`): 1 nogueira; 2 carvalho cor de mel; 3 cerejeira com cúpula azul-noite; 4 ébano com nichos acesos; 5 verde-sálvia com o jardim; 6 mogno; 7 tabaco com o cofre cor de bronze; 8 madeira queimada com pôr do sol no mar. Roteiro para o redesenho no Gemini: `docs/gemini-administrativo.md`.
- (26/12, usuário) DEFESA DO PATRIMÔNIO PÚBLICO é curso à parte: só a sala dos Patamares do Controle, fora do caminho dos Intensivos I e II.
- (26/12) Janela nunca mostra o fundo vazio: a paisagem dá a volta inteira, com chão ou água embaixo. Coluna de canto não entra na frente de porta.

## Letreiro no alto e quadro sem moldura (26/12, decidido pelo usuário)
- LETREIRO (todas as galerias): fixo no alto enquanto se anda, com o NOME da sala e, embaixo, o CURSO e o NÚMERO DA AULA ("Intensivo II · Aula 1"). Sala com várias aulas mostra todas ("Intensivo I · Aulas 3 e 4  |  Intensivo II · Aula 2"). Texto feito por `src/rotuloDaAula.ts`; o visual (vidro escuro, dois fios de ouro) está em `index.css`, `.nome-da-sala`.
- QUADRO SEM MOLDURA (só quando o usuário pedir): "tela galeria": tecido esticado no chassi, laterais limpas, a pintura dobrando na lateral, solto da parede com sombra. `scripts/quadro-glb.py … --sem-moldura`; a peça `beirada` no .glb diz ao app para não pôr moldura.
- TRIBUTÁRIO, INTENSIVO II, AULA 1 (Sala 9): "A Condição Humana" (Magritte) SAIU, com os números dela (27/12, usuário). As cinco esferas da sala e os mapas continuam. Obra nova ali usa outro nome (nunca `tributario-2#100`).
- NÚMERO DA SALA: a contagem não volta ao 1 ao trocar de Intensivo. O II continua de onde o I parou (Constitucional: I = 1 a 14, II = 15 em diante), em todas as galerias (`salasAntes`).

## Esferas dos conceitos (26/12, decidido pelo usuário; imagem em docs/imagens-tributario/esferas.jpg)
- Certos conceitos não ganham obra própria: ficam DENTRO de uma esfera de vidro, FLUTUANDO perto da obra a que se ligam.
- O vidro é SEMPRE totalmente TRANSPARENTE (nunca colorido, fumê ou leitoso; nem a do meio, dourada na imagem).
- Toda esfera tem um ANEL de ouro inclinado em volta (`ouro()`) e a etiqueta em cima (conceito · artigo). Vários itens: etiquetas pequenas embaixo.
- PRAZO é SEMPRE AMPULHETA: o modelo do usuário, em ouro, com a areia caindo, LENTA (uma volta a cada 50 s) e translúcida.
- As esferas viram CATEGORIAS JURÍDICAS (26/12): cada categoria tem sempre o mesmo símbolo. O usuário vai ditar a lista; anotar aqui cada uma.
- SENTIDO OBJETIVO é SEMPRE MOTOR (26/12): o de quatro pistões, funcionando, translúcido (`"simbolo": "motor"`). O que desmonta foi comparado e ficou miúdo na esfera.
- SENTIDO SUBJETIVO é SEMPRE O HOMEM E A ALMA (26/12, `"simbolo": "alma"`): homem em meditação, bem feito, liso, como estátua clássica (sem roupa, rosto sereno de olhos fechados, sem ser pessoa nenhuma), e a alma dele subindo em fumaça DOURADA (27/12, usuário; antes era azul); o homem é de PRATA. Ela nasce do corpo, paira e se desfaz, a cada 28 s. A fumaça é a do "HEARTS ASHTRAY", escolhida pelo usuário: fios de foto real, girando devagar e subindo. A fumaça CONTORNA O CORPO TODO do homem, não só a cabeça. Como tudo na esfera se vira para quem olha, não precisa de fumaça 3D completa. Pede esfera um pouco maior (r perto de 0,5). A primeira cabeça, de ovo, saiu ("tornar esse homem menos esquisito").
- INTERPRETAÇÃO é SEMPRE A LUPA ACIMA DO LIVRO (26/12, `"simbolo": "interpretacao"`): modelos do usuário. O livro abre, folheia, a lupa lê as duas páginas linha por linha e o livro fecha (46 s). A lente aumenta de verdade o texto (LINDB, arts. 3º a 6º: conferir a letra da lei se mudar). Substituiu a lupa sozinha.
- SENTIDO MATERIAL é SEMPRE O NÚCLEO DENTRO DAS CAMADAS (27/12, trocado a pedido do usuário, `"simbolo": "materia"`): camadas de ouro abertas para quem olha, girando cada uma no seu tempo, e no fundo o núcleo, o CONTEÚDO. O núcleo é de PRATA e BRILHA, para se destacar do ouro, mas sem estourar (pedidos do usuário). As bolinhas de antes estão guardadas em `ferramentas/galeria/materia/`.
- SENTIDO FORMAL é SEMPRE O VASO SE RECONSTRUINDO (26/12, `"simbolo": "vaso"`): ÂNFORA de ouro ("fino de rico": pé, bojo com gomos, grega, contas, pescoço fino, duas alças), em cacos que se encaixam um a um; as emendas brilham ao fechar; o vaso inteiro gira e se desfaz (30 s). Matéria (bolinhas) x forma (vaso).
- SENTIDO AMPLO (LATO SENSU) é SEMPRE A ESFERA ARMILAR (26/12, `"simbolo": "armilar"`): aros de ouro um dentro do outro (o de fora com algarismos romanos), planetas, gaiola e núcleo de luz, TUDO GIRANDO AO MESMO TEMPO. Desenho nosso, inspirado no modelo do usuário ("NOCTUA Astrarium"), que veio sem autor nem licença e por isso não está no repositório.
- SENTIDO ESTRITO (STRICTO SENSU) é SEMPRE O FUNIL (26/12, `"simbolo": "funil"`): bolas GRANDES de ouro enchem o funil até a borda (nunca transborda) e ficam presas; UMA SÓ, menor e de PRATA, escorre entre elas até cair, sempre do MESMO TAMANHO (27/12; antes era uma enorme de ouro). A prata é a única exceção ao dourado aqui.
- PLANOS DO NEGÓCIO JURÍDICO (26/12, `"existencia"`, `"validade"`, `"eficacia"`): três esferas, cada uma com a mesma escada de SÓ TRÊS DEGRAUS (I, II, III). Em cada uma acende um degrau (existência o 1º, validade o 2º, eficácia o 3º) e a bola SOBE até ele, quicando em cada degrau por onde passa, e fica QUICANDO NO DEGRAU DELA.
- JURISPRUDÊNCIA é SEMPRE A DAMA DA JUSTIÇA (27/12, `"simbolo": "dama"`): a escultura enviada pelo usuário, toda de PRATA (não mármore), com a balança e a espada no nosso OURO. De pé, reta, com o rosto e a balança à vista; os pratos balançam de leve.
- EFEITOS NO TEMPO são SEMPRE A PLACA DE TRÊS SETAS com a LINHA DO TEMPO embaixo (27/12, passado · decisão · futuro). EX TUNC (`"extunc"`): só a seta para trás é de ouro, e a luz volta da decisão ao passado. EX NUNC (`"exnunc"`): só a seta para a frente, e a luz segue da decisão em diante. MODULAÇÃO (`"modulacao"`): são TODOS, as três setas de ouro, com destaque para o PRO FUTURO: a linha vai mais longe e a luz salta até uma data lá na frente, e só dali acende. A diferença tem que se entender só de olhar. A PLACA DO EFEITO BRILHA sempre (27/12): na esfera ex tunc, a "ex tunc"; na ex nunc, a "ex nunc"; as outras ficam de vidro, apagadas. Na modulação, brilha a da vez.
- DISCRICIONÁRIO é SEMPRE O HOMEM DIANTE DE DOIS PORTAIS (27/12, `"discricionario"`): caminhos em cruz, dois portais de ouro SEM PORTA (pedido do usuário: "deixa só o portal"), os dois abertos e com luz; o homem de prata escolhe ora um, ora outro. Em volta, um MURO BAIXO DE PEDRA, inteiro, com a placa "LIMITES DA LEI" (gatilho do usuário: há margem de escolha, mas nunca se pulam os limites da lei). A pessoa é um pouco MENOR que o portal. Nada passa por cima do muro.
- VINCULADO é o PAR do discricionário (27/12, `"vinculado"`): aparecem os MESMOS DOIS PORTAIS, mas o muro vira um corredor que SÓ DEIXA IR PARA UM. O outro se vê, sem luz, do lado de fora do muro: o homem olha para ele, e segue pelo único caminho que a lei permite.
- ABSTRATO é SEMPRE O "PARADOX" (27/12, `"abstrato"`): quadrados de fio de ouro, um dentro do outro, que começam chapados (um desenho simples) e se torcem até virar uma figura que não existe no mundo; depois voltam.
- CONCRETO é SEMPRE FEITO DE CONCRETO (27/12, `"concreto"`): os blocos do usuário, cinza, com poros, pesados (nunca dourados). Primeiro aparece só o contorno em fio de ouro, a ideia; então o bloco cai, assenta e encaixa no outro. O CONTORNO DOURADO FICA nos blocos, como friso de ouro (pedido do usuário). Sem núcleo. É o par do ABSTRATO.
- GERAL é SEMPRE O FAROL (27/12, cena do usuário, `"geral"`): destinatários indeterminados. Um facho aberto gira e acende figuras anônimas, sem rosto, espalhadas em círculo; quem entra depois no raio também é alcançado. Nenhum nome próprio na cena.
- INDIVIDUAL é SEMPRE A CARTA LACRADA (27/12, cena do usuário, `"individual"`): destinatário determinado. Mostra o endereço certo, rompe o lacre, abre, e sobe o conteúdo com o sujeito identificado (uma nomeação para "Fulano de Tal"; dados sempre fictícios).
- COGENTE (ordem pública) é SEMPRE O LIVRO ACORRENTADO (27/12, cena do usuário, `"cogente"`): livro da lei com corrente e cadeado pesado; as duas partes puxam, uma, a outra e juntas, e nada abre. O LIVRO É TRANSPARENTE, DE CRISTAL, COM OS DETALHES EM PRATA (27/12, usuário); corrente e cadeado continuam de ouro. MOVIMENTO DE GENTE: pés plantados, punhos fechados em volta da corrente, o corpo senta para trás com o peso; nada de pessoa que desliza ou treme inteira.
- DISPOSITIVA (supletiva) é SEMPRE O APERTO DE MÃOS SOBRE O PERGAMINHO (27/12, cena do usuário, `"dispositiva"`): uma mão de prata e outra de ouro; no silêncio vale o texto-base impresso (CC, art. 490); a pena risca e escreve o acordo; depois volta o texto-base.
- MENU DA BOLINHA POR GRUPOS (27/12; nomes, ordem e opções do usuário): Quanto ao critério de definição (material, formal); Quanto ao polo da relação (objetivo, subjetivo); Quanto à extensão do conceito (amplo, estrito); Quanto aos destinatários (geral, individual); Quanto ao fato regulado (abstrato, concreto); Quanto à imperatividade (cogente ou de ordem pública, dispositiva); Grau de Liberdade do Agente (vinculado, discricionário); Planos (Escada Ponteana) (existência, validade, eficácia); Efeitos Temporais & Prazos (ex tunc, ex nunc, pro futuro = modulação, prazo); Hermenêutica & Jurisprudência (HERMENÊUTICA = lupa sobre o livro, vale para métodos, alcance e integração; JURISPRUDÊNCIA = Dama da Justiça, vale para súmulas e precedentes). Passar o mouse num grupo mostra as opções. Todos os grupos têm símbolo; se um dia faltar algum, ele entra em `faltam` (`GRUPOS`, `src/esferasSoltas.ts`) e aparece com círculo tracejado. As miniaturas do menu são CLIPES em movimento (27/12, pedido do usuário), gravados por `ferramentas/galeria/miniaturas/`: esfera nova = gravar o clipe dela.
- TODAS AS CATEGORIAS TÊM O MESMO PADRÃO DOURADO (26/12): o símbolo é de `ouro()`, igual ao anel (com cristal quando ajuda); também a lupa e a capa do livro da interpretação. Prata (`prateado()`) só onde o usuário pediu: a bolinha do sentido estrito, o homem do sentido subjetivo e a Dama da Justiça.
- BOTÃO DE CATEGORIAS (26/12): bolinha 3D ao lado dos botões de mapa, chave e balão. O usuário escolhe a categoria e arrasta a esfera para qualquer lugar da sala; liga números e setas a ela; e põe balões nela (vão junto quando ela anda). Vale também para as esferas que já vêm ao lado das obras. Toda categoria nova entra nessa lista. A legenda de cima e as penduradas embaixo também se mudam no painel da esfera.
- Os outros símbolos são livres (já prontos: balança, lupa, escada, escudo); escolher o que lembra o conceito.
- Esfera nova: uma linha em `public/galerias/esferas.json`, na obra dela (`galeria#obra`). Não cobrir a obra, o poste nem outra esfera (há teste).
- SETAS (27/12, usuário): podem ligar balões, obras e categorias (esferas), em qualquer ordem, dentro da mesma sala.
- VISTA DO CÂNION (27/12, usuário): margem do rio cheia de verde, mas sem pesar (na escada, uma parte das plantas; na foto das janelas, todas); tamareira só ao longe; rochas bonitas e naturais, todas da mesma cor de pedra, clara e quente no sol, mais escura na sombra; nuvem sem afunilar em triângulo na frente.
- RALO (27/12, usuário): onde sobrar buraco ou houver água no chão, um ralo (`ralo()` em `salaModelo.ts`, grelha de bronze). Nada de mureta ou ralo onde a vista já resolve ("precisa mesmo disso?"): janela até o chão.
- NÚMEROS EM TUDO (27/12, usuário): o número da apostila se prende em obra, categoria, balão, item de mapa mental, legenda e balão de categoria. Acompanha o balão que anda ou cresce. Num mapa, a contagem segue pelo mapa inteiro, com uma cor só.
- LEGENDAS PENDURADAS NUMA CATEGORIA nunca se tapam: mais de três, ou compridas, ficam uma embaixo da outra, na ordem (27/12).
- (usuário, 31/12) Nome e legendas da categoria aceitam QUEBRA DE LINHA (Enter no painel; Esc fecha). Legenda de várias linhas fica uma embaixo da outra.
- JARDIM DOS BENS PÚBLICOS (27/12, usuário: "agora você já tem outras texturas"): madeira pintada de verde-sálvia claro sobre o cedro dele, terraço em lajes grandes de pedra, balaustrada inteira da mesma pedra. Nada de tapete de seixos.

## Bichos e vasos (27/12, usuário: "amo pássaro")
- TODO JARDIM, NATUREZA OU PAISAGEM TEM PÁSSAROS: pousados, andando e voando. Onde há água, também. Pássaro de horizonte (`porBando`) só ao longe, no céu da paisagem.
- QUEM VAI ONDE (`src/habitantes.ts`): pisco e borboletas junto de flores; martim-pescador onde há água; beija-flor em jardim; CORUJA SÓ EM AMBIENTE NOTURNO; dodô no terraço do Jardim dos Bens Públicos, sempre andando no chão.
- SALA SÉRIA OU FECHADA também tem: uma borboleta, um pássaro, aos poucos e ao acaso. Com passagem aberta, entram e saem POR ELA. Sala completamente fechada: não entram nem saem, já estão lá quando se entra.
- ELES CHEGAM PERTO de quem visita, e levantam voo se a pessoa avança demais. Nunca atravessam parede (há teste) nem atrapalham o clique em número, obra ou mapa.
- URNA DE ROSAS nas salas sérias; no concreto do Tributário, a urna de pedra com violetas. Sempre no canto, sem tapar obra, mapa, porta nem degrau. As flores são pouso de borboleta.
- JARDIM CLÁSSICO (`src/jardimClassico.ts`): canteiros de buxo, lavanda e rosas, fonte de três taças no eixo de uma janela, leões na saída do terraço, estátua no nicho de cerca viva. Planta de recorte sem borda branca.
- CÂNION DO TRIBUTÁRIO (27/12, usuário): também tem pássaros.  DENTRO OU FORA, pássaro pousa e chega perto; com vidro no meio, pousa o mais perto que der. Na escada de fora, pousados no corrimão e na varanda, vindo do vazio e voltando para ele, com um bando no céu e outro sobre o rio. Nas salas com janela, um bando plana no vidro (`bandoDaJanela`).
- COMPANHEIRO (27/12, usuário): haverá SEMPRE um pet, UM POR MATÉRIA (cada galeria com o seu), que anda junto de quem visita e passa com ele de sala em sala, em todas as galerias. Os modelos o usuário vai enviar.
- TETOS DE CAIXAS (27/12, usuário: "eu gosto de caixas, mas tem que ser diferentes, senão confunde as salas"): cada sala do Administrativo tem o SEU desenho, e nenhum se repete (`src/tetosDeMadeira.ts`; há teste). Mezanino, clássico; colunata, octógonos; rotunda, cúpula; nichos de luz, caixas miúdas e fundas; jardim, losangos; plenário, uma grande caixa central; arquivo, gavetas desencontradas; crepúsculo, sóis redondos. As CORES das salas estão aprovadas: não mexer.
- FLORES E VASOS VARIAM (27/12, usuário): cada sala tem a sua cor de flor e a sua pedra de vaso (`vasoDaSala` em `src/habitantes.ts`; há teste). As pedras são as fotos que o usuário enviou. Alguns vasos são de uma cor só, outros MISTURADOS, com cada rosa inteira da sua cor.
- TETO CONDIZ COM A SALA (27/12, usuário): mesmo estilo, mesma madeira e mesmo tom das paredes.
- PAISAGENS COM AVES VARIADAS (27/12, usuário): garças, bandos escuros, trio de martins no cânion, trio de piscos no jardim. O passarinho laranja só fica pousado.
- COMPANHEIRO, UM POR MATÉRIA (27/12, usuário): `src/companheiro.ts`. Constitucional: filhote de labrador. Administrativo: gato laranja. Empresarial: gato preto e branco. Tributário: lebre. Civil: labrador adulto (o usuário não quer pato de pet). Passeia com quem visita, muda de sala junto e nunca atravessa parede, obra ou água.
- ESCADA E RAMPA (usuário): ele sobe e desce; cada pata pisa no SEU degrau; o corpo inclina inteiro, nunca estica.
- CADA BICHO COM O SEU ANDAR (usuário): coelho e lebre SÓ saltam, com pausa entre os pulos, até para se virar; cão e gato pisam uma pata de cada vez, e CACHORRO NÃO ANDA COMO GATO (corpo alto, perna quase esticada, passada curta, pata baixa: opção `cao` de `scripts/passo.py`). A pata no chão não escorrega (há teste). Conferir sempre também POR CIMA, da altura dos olhos.
- ANIMAIS CARINHOSOS (usuário): chegam perto quando você para, olham para você, inclinam a cabeça e abanam o rabo; pássaros e borboletas se viram para você.
- ELES TÊM VIDA PRÓPRIA (usuário): com você parado, passeiam pela sala, cheiram um canto, vão até a água e bebem; na fonte alta apoiam as patinhas na borda. Depois voltam.
- PATO É DA ÁGUA (usuário): os patos moram nos lagos do Civil (`src/patos.ts`): nadam, boiam, comem de cabeça na água, vêm para perto de você. Mexeu nos canteiros: medir o lago de novo (`LAGOS`).
- PLANTA NASCE DA TERRA (usuário): samambaia e árvore sempre enraizadas no musgo, nunca soltas na água, no piso ou no ar; tronco com raízes. Casca e pedra sem emenda nem foto esticada.

## Sons e jeito dos bichos (27/12, usuário)
- **Sons**: água, pássaros, patos, passos do visitante e do bicho, ronronar. Baixinhos, mais altos de perto, do lado certo. Botão de mudo (fica guardado). Feitos em `src/sons.ts`, sem arquivo.
- **Assobio** (patinha ou tecla F): o bichinho larga tudo e vem correndo.
- **O bicho passeia livre**, com você parado ou andando; vai atrás só se você muda de sala, de andar ou vai longe. De vez em quando vem sozinho pedir carinho. Dá corridinhas.
- **Desvio natural**: vê a obra antes, abre a curva, gira devagar, a cabeça vira primeiro. Nunca atravessa parede, obra nem quem visita.
- **Manias**: cão senta, deita, se espreguiça, se sacode, cheira; gato senta, se lambe, deita, se espreguiça, se enrosca e ronrona.
- **Gato sobe** sozinho em escada, banco, base, moldura larga e escultura, PULANDO; só onde o apoio plano medido cabe o corpo. Nunca pata no ar.
- **Gato em moldura grande e escultura** (vale mais que a regra antiga de não subir em obra): em coisa fina fica SENTADINHO, patas juntas, rabo caindo macio; em coisa larga também deita. Só com apoio plano medido (`apoioFirme`); nunca tapa a pintura.
- **Corpo**: a cabeça gira inteira (`cabecaDe`), sem deformar; sentado o bicho não encolhe; rabo nunca passa do chão nem da parede; a beirada das coisas barra do focinho ao rabo. Pelo com fios finos. Conferir de vários ângulos antes de publicar.
- **Vasinho no capitel** de cada estátua do Constitucional, com pedra e flores diferentes (`vasinho`).
- **Mureta e parede do lado**: flancos e quatro patas (esticadas, quando deita) têm folga; apertado, o bicho se afasta sozinho (`desencosta`). O calcanhar é da perna, não do rabo.
- (usuário, 30/12) Lebre: nunca pula sem sair do lugar. Para virar, levanta um pouco a frente e gira sobre as patas de trás; só pula quando vai para a frente.

## Plantas e flores
- **Bem variadas e com flores**, em todas as matérias que têm jardim, cada canteiro com o seu conjunto (`src/mudas.ts`). Raiz sempre na terra ou no musgo, flor de tamanho natural, cor viva sem neon. Usar os modelos do usuário, com crédito. No Civil, até 40 mil triângulos de mudas por sala.
- **Corrimão nunca solto no ar**: preso na parede por suportes, pontas entrando nela (`corrimao`). Só existe onde há parede ou guarda.
- **Cachorro anda como cachorro** (`scripts/passo.py … cao`): passada aberta (0,72 da altura do quadril), centrada debaixo do corpo, a mão dobra ao subir, a cabeça acompanha; `passo` e `corre` medidos no modelo, para a pata não escorregar.
- **Folha nunca é uma risca fina de lado**: o cartão de folhas é dobrado na diagonal (`cartao`) e o que fica de quina se desfaz (`folhaDeLado`).
- **TODA MELHORIA ENTRA EM TODAS AS GALERIAS** (usuário, 27/12), sem atrapalhar as obras nem os números do palácio da memória: bicho, planta, vaso e som nunca tapam obra, número, fio ou placa.
- **Vaso em cima de estátua ou coluna tem proporção** com a peça: a boca do vaso não passa muito do topo, e ele fica no centro dela (`vasinho` mede o topo).
- **Verdes de uma família só**: natural é variado, mas aparentado. Nenhuma folha azulada ou neon (`VERDE` em `src/mudas.ts`). Na beira do canteiro, forração cobrindo a terra (`forrar`).
- **Brincam com passarinhos e borboletas** (`brinca`): convida abaixado, corre, o amiguinho voa e volta. Nunca encosta nem machuca.
- **Sala escura (noturna)**: muitas borboletas azuis que brilham (`luzente`), com luz no chão embaixo.
- **O DODÔ é pet** no Administrativo, junto do gato laranja (`DODO`): anda gingando, um pé plantado de cada vez, cabeça que avança a cada passo; não senta como cachorro. Os dois não se atravessam.
- **Passo, trote e GALOPE do cachorro** vêm das fotos do usuário, da aula da AnimSchool e do Pixelblog 25 (SLYNYRD). Correndo: encolhe, empurra, estica, um instante no ar; patas da frente separadas, buscando o chão, NUNCA penduradas; rabo atrás e para cima.
- **Língua de fora** (`src/lingua.ts`): correndo, recuperando o fôlego, feliz (carinho, brincadeira, assobio) e, de vez em quando, com sede, até beber.
- **POSES DO CACHORRO PELAS FOTOS DO USUÁRIO** (`scripts/poses.py`, com ossos): senta (anca no chão, patas da frente retas), leão, convite para brincar (cotovelos no chão, traseiro alto), esticado (só o filhote), de lado, barriga para cima e rosquinha. Deitar e levantar é movimento, sem corte. Patas MOLES quando dorme, nunca em gancho; rabo e quadril nunca entram no chão; pele nunca vira lâmina. Só deita onde o corpo inteiro cabe.
- **Dorme de olho fechado** e pisca acordado; a sombra acompanha o corpo deitado.
- **Olham para trás** de vez em quando, para o lado em que você está (cão e gato), com o pescoço girando macio, sem torcer.
- **LINGUAGEM DO GATO** (guias que o usuário mandou): rabo em pé com gancho na ponta quando vem até você ou recebe carinho; piscada lenta, o "beijo de olhos"; amassa pãozinho (`amassa`); abaixado e de rabo balançando quando vai brincar; rabo baixo passeando. Sinais de medo e raiva (orelha para trás, pelo eriçado, lombo arqueado) ficam de fora: eles são carinhosos.
- **Gato anda com passada longa, baixa e macia** (fotos do usuário, 27/12): a pata de trás entra debaixo da barriga, o pulso da frente dobra ao subir, a cabeça vai na linha das costas; passeando, o rabo varia: baixo, no ar ou em pé.
- **Gato CORRE como gato** (folhas do usuário: Tezuka School, Rusty Animator e outras): encolhe com as costas arqueadas e as patas de trás debaixo do corpo, empurra, voa esticado; peito e quadril alternados, cabeça firme. Pata nunca em gancho, costas sem vinco.
- **Só o rabo é rabo** (`rabosDe`): o que levanta ou balança se acha pela pele, a partir da ponta; perna esticada para trás nunca é puxada junto.
- **POSES DO GATO PELAS FOTOS DO USUÁRIO** (27/12, `scripts/poses.py`, com ossos): sentado de costas bem inclinadas (anca no chão, peito alto, patas da frente juntas e retas, rabo em volta); pãozinho com as patas guardadas; rosquinha com o focinho no rabo; espreguiçada de braços retos; em pé nas patas de trás ESTICADAS; pulo esticado no ar; lambida com a pata na boca, cabeça baixa e olho quase fechado. Só no chão: em móvel, moldura e escultura, apenas o que cabe.
- **Nenhuma pata colada na coxa, nenhum caco ou furo na pele**: conferir cada pose de lado, de cima e por trás, comparando com a foto na mesma posição.
- **Olho aberto é olho molhado**: um brilho pequeno dentro do olho, nunca faixa branca. Trocou o modelo parado? Medir de novo `olhos` e `olhoZ`.
- **Descer escada** (fotos do usuário): corpo inclinado, uma pata da frente esticada buscando o degrau, cabeça baixa olhando para ele, traseiro alto; o gato desce de rabo em pé.
- **Foto de brincadeira não é modelo** (usuário): cachorro em pé, de skate, de lado ou escorregando na escada ficam fora. Só pose natural de bicho de verdade.
- **Barriga para cima** (fotos do usuário): corpo meio torcido, uma perna de trás dobrada para o alto e a outra caída, bem abertas; mãos moles no peito; cabeça tombada para o lado.
- **LÍNGUA DO CACHORRO** (fotos do usuário, 27/12): larga, macia, ponta redonda, sai para a frente POR CIMA do lábio e nunca é comprida demais; balança com o fôlego, a cabeça e o passo. Boca FECHADA na maior parte do tempo: só sai depois de correr, brincando, vindo ao assobio, com sede ou muito feliz; sentado quietinho ou dormindo, guardada.
- **Olho de cachorro é castanho**, com contorno preto fino e um brilho pequeno; sem branco embaixo.
- **O DODÔ tem olho aberto**: amarelo com pupila preta redonda, pequeno, encaixado na cavidade; rabinho branco; sem riscos nas emendas (`scripts/olhos-dodo.py`).
- **O USUÁRIO ESCOLHE QUEM VAI COM ELE** (27/12): setinha ao lado da patinha. Não é fixo: troca quando quiser, vale em todas as salas e matérias e fica salvo. Sem escolha, o de cada matéria. Bicho novo entra em `PETS` (`src/companheiro.ts`).
- **CACHORRO DEITA E LEVANTA EM 4 ESTÁGIOS** (roteiro e imagens do usuário, 27/12; vale para todo cachorro): 1) barriga para cima; 2) de lado, ombro e costelas no chão, patas de trás separadas; 3) meio-levantado, quadril ainda no chão, mãos plantadas empurrando o peito; 4) em pé. Um estágio por vez, NUNCA direto do 1 para o 4. A cabeça gira primeiro, o quadril por último.
- **BARRIGA PARA CIMA, PATAS** (fotos com contraste do usuário): o JOELHO é a parte redonda que encosta na barriga, dos dois lados; perna de trás em Z, com o jarrete fechado; uma mais para o alto, a outra caída. Cotovelo nas costelas, pulso dobrado no ponto mais alto, patinha caída com o dorso para cima, dedos juntos. A coluna torce (peito para cima, quadril tombado), a cabeça cai para o mesmo lado, no máximo 60 graus. O rabo fica solto no chão; entre as pernas, só às vezes.
- **Corpo deitado encosta no chão**: sem vão embaixo do tronco, sem pregas pontudas na virilha, sem pata atravessando pata. Olho fechado é só uma linha, sem anel.
- **Corrigir pose = comparar lado a lado com a foto, na mesma posição e com contraste forte, e dizer primeiro as diferenças** (usuário).
- **PLUMA DO DODÔ** (pinturas e museus que o usuário mandou): rabo em pluma branca e crespa, bico escurecendo na ponta (`scripts/penacho-dodo.py`, penas desenhadas por nós).
- **Foto com marca-d'água ou de licença desconhecida é só referência**: nunca vira textura nem entra no repositório.
- CACHORRO NA ESCADA (27/12, usuário): desce e sobe pelo MEIO do vão, com folga da parede e do corrimão, e só vira depois que o corpo inteiro saiu do último degrau.
- CACHORRO DEITADO (27/12, usuário): nunca flutua: tronco, cabeça e patas tocam o chão, com sombra suave de contato embaixo de cada um. De lado: cotovelos e joelhos dobrados, lado do focinho e orelha no chão, queixo recolhido, cintura cheia. De barriga para cima: pouca torção de pescoço, punhos dobrados sobre o peito, pelo sem dobra pontuda.
- CACHORRO LEVANTANDO (27/12, usuário): de lado → deitado de cabeça erguida → mãos plantadas, peito sobe → em pé. Nunca direto. No meio do caminho o pescoço acompanha os ombros, sem jogar a cabeça para trás.
- CACHORRO SE COÇANDO (27/12, usuário): sentado, tomba a cabeça para a pata, olho meio fechado, a pata de trás bate rápido perto da orelha, para um instante e volta.
- LABRADOR, PELO (27/12, usuário): fio curto na direção certa (focinho para trás, lombo reto, costela 30° para baixo, perna para baixo), orelha e lombo dourados, peito, barriga e trás das coxas creme; nada esticado. Texturas geradas pelo usuário no Gemini, em `scripts/pelo/`.
- CACHORRO NA ESCADA, CORPO (27/12, folhas do usuário): cada pata encosta no seu degrau; o tronco inclina com a escada; descendo, cabeça baixa lendo o degrau e uma mão alcança antes; subindo, olha para a frente; o rabo segue quase reto para trás.
- JARDINS E CANTEIROS, TODAS AS GALERIAS (27/12, usuário): "não colado, plantado". Terra escura e úmida com casca, seixos e folhas secas (nunca rampa verde lisa); sombra suave onde a terra encosta na pedra; três alturas sem vazios (forração e pendentes quebrando a quina, folhagens médias variadas, árvores com tronco mais grosso na base e copa cheia); folhas que deixam a luz passar (sem mancha preta), tons variados; brisa leve. Respeitar o estilo da sala e não pesar.
- **ABERTURA PARA FORA É CAMINHO DE BICHO** (28/12, usuário: "qualquer uma que é para o lado externo dá"): todo rasgo, claraboia ou janela SEM VIDRO deixa pássaros e borboletas entrarem e saírem, em todas as salas. Passam sempre pelo meio do vão, nunca pela parede, viga ou vidro, e voam ora alto, ora baixo. Sala nova: pôr as aberturas dela em `src/aberturas.ts`.
- **BORBOLETAS DIFERENTES EM CADA SALA** (28/12, usuário): 15 tipos; cada sala tem a sua dupla, que não se repete em nenhuma outra, e a sala vizinha não tem nenhuma igual (`duplaDa` em `src/habitantes.ts`). A noturna fica só com as azuis que brilham.
- **NADA PODE AGARRAR** (28/12, usuário): bicho novo ou planta nova não pode pesar no andar. Medir o chão em malha pesada só por `src/chaoRapido.ts`; cálculo longo se divide entre os quadros; o que está longe não entra no reflexo do piso.
- **VASO CHEIO E FLOR DE VERDADE** (28/12, usuário): nenhuma terra vazia, nenhuma flor dura de uma cor só. Folha embaixo, flor no meio, haste alta atrás, cada uma num tom. **Folha e flor NUNCA atravessam a pedra do vaso**: passam por cima da borda e caem por fora; conferir também por baixo (`src/buque.ts`).
- **ABERTURA MOSTRA A PAISAGEM** (28/12, usuário, Sala 9 do Tributário): rasgo ou janela para fora nunca é um painel claro e vazio: por ele se vê o lugar de fora.
- **O BICHO VIRA PELAS PATAS** (28/12, usuário): a pata no chão fica plantada, a outra dá o passinho para o lado, e o corpo acompanha: cabeça, peito e por último o traseiro. Nunca gira no lugar deslizando (`src/passadas.ts`). Andando, a coluna serpenteia e, no cachorro, a bacia sobe quando o peito desce (folhas do usuário).
- **O LETREIRO DA SALA NUNCA COBRE OS BOTÕES** (28/12): no meio, na sobra ao lado deles; na tela estreita, desce uma linha.

- (28/12) PLANTAS EM TODAS AS GALERIAS: toda planta nasce enterrada na terra (raiz ~2 cm dentro, na altura real do musgo/montinho), com sombra de contato na base. A borda do recorte da folha é afinada por `fwidth` + `alphaToCoverage` (nada de serrilhado nem orla dura); samambaia com fronde curvada e mais nós; lavanda com pés altos e baixos pendendo para lados aleatórios, variação de escala e volume. Nunca mais pesado — só suavidade de borda.
- (28/12) OLHO DO CACHORRO: usa a foto que o usuário gerou (`salas/bichos/olho-cao.webp`, imagem dele no Gemini), com a pálpebra de pelo que desce ao piscar. PELO DO LABRADOR: texturas reais do usuário em `scripts/pelo/*.webp` (não repintar). BOCA/BOCEJO: seguir as referências em 4/6 ângulos — lábios arredondados, canto curto, língua sem furar o queixo, nariz em gominhos com narina em vírgula e philtrum.

- (28/12) NARIZ DO CACHORRO: nos DOIS (labrador e filhote) o couro vem da textura do usuário (`scripts/pelo/couro.webp`, cópia em `salas/bichos/nariz-cao.webp`), projetada no focinho; nada de gominhos desenhados por código. Sob o nariz, o triângulo do lábio de cima tem a cor e o fio do pelo, com o sulco (philtrum) no meio.

- (29/12) SALA NOVA = MEDIR PARA OS BICHOS: toda sala nova (estilo novo) deve ter, em `src/medidasEscadas.ts`, as medidas de escada/rampa/degrau (ou ser marcada plana); o teste `medidasEscadas.test.ts` falha se faltar. Medir: nº de degraus, fundo e altura de cada degrau, largura, inclinação e onde fica. Os bichos medem o degrau no próprio terreno (`Terreno.degrau`), mas a tabela diz onde há o que medir. Desníveis pequenos (sobressaltos, soleiras) também.
- (29/12) OS BICHOS SOBEM EM ESCULTURAS, BASES, PEDESTAIS E EM QUALQUER LUGAR QUE ALCANCEM (poleiros, `acharPoleiros`): especialmente os gatos; a lebre também, até 0,9 m (`ALCANCE_LEBRE`). Esculturas e bases NÃO são só obstáculo. Sala nova: conferir na página de teste (`__poleiros()`) que eles aparecem.
  - (30/12) Em cima: o gato senta, deita ou se lambe; se o lugar é comprido, anda um pouco, SÓ PARA A FRENTE (não se vira lá em cima), devagar, cabeça baixa, uma pata na frente da outra. A lebre fica quietinha olhando a sala, 8 a 18 s. Só sobem onde o corpo INTEIRO cabe no plano: escultura sem lugar plano, ou com beirada estreita na base, ninguém sobe. Escultura pesada também é medida (`relevo`, em `chaoRapido.ts`).
  - (30/12, com fotos de gatos reais) Gato pula no máximo 2 m de altura (`ALCANCE_GATO`). SENTADO: bumbum assentado, anca caída de lado, os dois pés de trás juntinhos na frente dela, rabo dando a volta no corpo. LUGAR ESTREITO: quatro patas num montinho e o rabo pende pela borda. DEITADO: corpo recolhido, um braço esticado e o outro dobrado. DESCENDO: mergulha de cabeça para baixo, rabo para cima. VIRANDO (no chão): a cabeça vai primeiro e o corpo vem atrás em curva. Nenhuma pata entra na obra nem fica no ar; só o rabo passa da borda.
- (29/12) NAS SALAS O BICHO NUNCA SOME NEM REAPARECE DE UMA VEZ: ele sempre volta andando, subindo e descendo. Só na escada de FORA (cânion do Tributário) ele pode sumir e reaparecer perto de você (o usuário prefere assim).
- (29/12) SOMBRA DOS BICHOS SEGUE A LUZ: fora, o sol (`SOL`), sombra comprida na diagonal; dentro, o foco do teto mais perto. Nada de mancha redonda fixa.
- (29/12) SEM MANCHA ESCURA (PENUMBRA) NO VÃO DAS PORTAS do Tributário/Civil.

- (29/12) GALERIA NO CELULAR (fotos 360° no Drive): é automática, mas só manda a sala VISITADA (parado uns 5 s). Obra, título, mapa, adesivo, esfera, seta ou número novo refazem sozinhos. **Mudou o VISUAL de qualquer sala (luz, piso, planta, vaso, porta, cânion, modelo de obra)? Subir `VERSAO_DAS_FOTOS` em `src/fotosDaSala.ts`** (hoje 5), senão o celular fica com a foto velha. Sala nova ou galeria nova entra no celular na primeira visita.

- (29/12) GALERIA NO CELULAR = TUDO AUTOMÁTICO (usuário: "isso deve ser feito automático"): sala nova, galeria nova, obra, mapa mental, número, ponto 360°, porta aberta com escada e pet vão para o celular SOZINHOS, sem botão e sem pedir. Nada de passo manual para o usuário (só o que o Google exige, como implantar o script do Drive). Hoje o envio só roda para a sala que o usuário visita e onde fica parado 5 s; falta um passeio automático por todas as salas.

## Estela de Hammurabi, Sala 9 do Tributário (29/12, usuário)
- A Estela de Hammurabi (a lei escrita em pedra) fica de pé na Sala 9 (Tributário, Intensivo II · Aula 1), à esquerda do bloco central (lugar marcado pelo usuário em 29/12), de frente para a entrada. Modelo do usuário: "Stela of Hammurabi (replica)", pmanuelian, Sketchfab, **CC-BY-NC-SA 4.0** (uso não comercial; crédito obrigatório; versão modificada mantém a mesma licença). Crédito em `public/galerias/salas/LEIA-ME-estela.txt`.
- Arquivo `public/galerias/salas/estela-de-hammurabi.glb` (texturas 2048 px, com relevo e rugosidade; sem o chão de madeira do museu nem a plaquinha). Posição (x −6,75, z −7,2, onde o usuário marcou, virada ao centro, com foco de luz quente) em `ESTELA` (`src/salaFenda.ts`), que também bloqueia o piso (ninguém atravessa).
- Original completo (4096 px, com plaquinha e chão): guardar em `acervo/` no PC.
- **Tamanho real e base (30/12, usuário: "2,25 metros de altura", "a base deve ser de marmore preto lindo")**: a pedra tem 2,25 m, em cima de uma base de MÁRMORE PRETO polido com veios (`public/galerias/salas/marmore-preto.jpg`), em rodapé, corpo e tampo com aba, na medida do pé da peça + folga, 33 cm de altura (`baseDaEstela`, `src/salaFenda.ts`).
- **TODA ESCULTURA (regra geral, 29/12, usuário: "sempre toda escultura é assim, memorize")**: fica no lugar que o usuário marcar (ele desenha um retângulo verde no chão), VIRADA PARA O CENTRO DA SALA (de frente para quem olha), com um FOCO DE LUZ quente em cima apontado para ela (`SpotLight` 0xffd6a3, como `pôrEstela`). Escultura junto a uma parede olha para o lado oposto da parede. Bloqueia o piso (ninguém atravessa).
- Estela: lugar marcado = junto à parede esquerda, antes da primeira faixa preta (x −6,75; z −7,2), virada para +x (centro).
- **ESCULTURA = QUADRO = OBRA (29/12, usuário)**: para o app é tudo a mesma coisa. Toda escultura (como a Estela de Hammurabi, chave `estela#hammurabi`, `CHAVE_DA_ESTELA`) aceita NÚMERO preso nela (modo afixar), CLIQUE que abre no cenário (`ObraTelaCheia`: holofote, giro em volta, zoom, números e adesivos) e tem os mesmos efeitos do quadro. Escultura nova: nomear o nó do .glb `sculpture.<nome>` com a frente para +Z, registrar em `grupos` e em `alvos`, e deixar o prefixo da chave passar nos filtros de números (`Leitor.tsx`, `testeFundos.tsx`).
- (usuário, 30/12) Gato deitado: as duas patinhas da frente lado a lado, bem encostadas, retas, sem uma esticada e outra dobrada, e **nunca cruzadas**. **O pulso não dobra.** A ponta da pata vai no máximo até a linha do queixo.
- (usuário, 30/12) Levantar de deitado: direto, ou sentando antes (estica as da frente, depois as de trás).
- (usuário, 30/12) Borboleta, pássaro e outros bichos nunca ficam dentro do gato: contornam; quem está pousado levanta voo.
- (usuário, 30/12) Orelha por dentro rosa empoeirado e macio, sem riscos brancos; a borda e a ponta têm pelo preto; a ponta é arredondada, nunca cortada reta.
- (usuário, 30/12) As duas mãozinhas do mesmo tamanho e grossura.
- (usuário, 30/12) Uma pata nunca atravessa a outra ("dois corpos não ocupam o mesmo espaço"). Conferir quadro a quadro em todas as poses.
- (usuário, 30/12) Deitado e sentado, a parte de trás é cheia e redonda (como nas fotos): nada reto e sem carne, e sem abrir para os lados feito asa. As costas do gato deitado fazem um arco.
- (usuário, 30/12) Em cima das obras o gato usa os MESMOS movimentos de ossos do chão (nunca a malha deformada no desenho, que amassa as patas). Deitado, ele não abaixa a cabeça (o queixo entrava no móvel).

## Afresco na parede (31/12, usuário: "coloque aqui este afresco, pintado diretamente na parede")
- Afresco vai PINTADO DIRETO NA PAREDE, sem moldura e sem cavalete: reboco fino a 6 mm do concreto (cobre furos e juntas), beirada de massa que ondula de leve e se apaga, grão do reboco na tinta, a mesma luz da parede mais um foco quente fraco.
- Ele é obra: aceita número, seta e abre em tela cheia.
- Sala 9 do Tributário: Rafael, "Justiniano entrega as Pandectas a Triboniano", na parede da esquerda, ao lado da Estela de Hammurabi, no retângulo que o usuário marcou (`AFRESCO` em `src/salaFenda.ts`: meio z −3,1, com a borda direita no limite que o usuário riscou depois; de 0,5 a 3,9 m; 2,56 × 3,4 m).

## Título da obra (31/12, usuário: "o que digitamos aqui não aparece normalmente na legenda da obra e deveria")
- TODA obra (quadro, escultura, afresco) mostra na sala a plaquinha com o título que o usuário escreveu: quadro e afresco logo acima; escultura, inclinada no chão à frente.
- O campo do título mostra o texto inteiro (cresce para baixo) e o Enter pula linha, na tela e na plaquinha.
- Obra nova fora da lista de quadros da aula (como a estela e o afresco): ligar a plaquinha com `legendar(...)` em `GaleriaPorDentro.tsx`.

## Sala 9 do Tributário sem vaso na quina da entrada (31/12, usuário: "nao coloca vaso ali")
- Nenhum vaso perto da estela e do afresco. Não recolocar (substitui o pedido anterior de vaso na quina).

## Negrito, itálico e sublinhado (31/12, usuário: "PERMITIR COLOCAR NEGRITO E ITALICO NOS BALÕES E MAPAS" / "e sublinhado")
- Vale em balão da parede, balão no ar, mapa mental e balão de esfera: botões N, I, S (ou Ctrl+B, Ctrl+I, Ctrl+U).
- No trecho escolhido; sem trecho, no balão inteiro. Repetir tira. O estilo acompanha as palavras quando o texto muda.

## Pôster na parede (31/12, usuário: "como se trata de um pôster, então aproveite a duct tape")
- Pôster não tem moldura: vai preso nos quatro cantos por pedaços curtos de silver tape (textura do modelo que o usuário mandou; a banana não entra). A fita tem de mostrar a textura: trama, rugas, brilho e ponta rasgada ("ta muito sem textura"); juntar cor, relevo e brilho do modelo, com o contraste reforçado. É obra: número, adesivo, título, tela cheia.
- Sala 9 do Tributário: "Resident Evil 3: A Extinção", no retângulo vermelho, entre o afresco e a estela (`POSTER` em `src/salaFenda.ts`).
- ATENÇÃO: o cartaz tem direitos reservados e o repositório está público. O usuário pediu assim e disse que vai deixar o repositório privado.
- Adesivo colado na tela cheia tem de aparecer na sala em TODA obra (usuário: "perceba que nao ta ficando a colagem"). Obra fora do laço dos quadros: `colar(...)` em `GaleriaPorDentro.tsx`.

## Sala 9: luz do canto das obras (31/12)
- A luz geral (de cima) do canto do afresco, do pôster e da estela é ÂMBAR (`LUZ_DO_ALTO` em `src/salaFenda.ts`). Os focos das obras continuam como estavam: não mudam com a cor.
- O afresco de Rafael tem foco próprio visível, como a estela (usuário: "nao colocou luz na outra obra de rafael").

## Jardim dos Bens Públicos, revisão (usuário, 31/12: "Sim, todos")
- Folha sem pontinho branco: o fundo do canvas é preto (`r.domElement.style.background`), porque a borda macia das folhas grava transparência. Vale para todas as salas.
- Sol do jardim = sol das manchas no piso da sala: a sombra cai para a casa. Sombra pintada uma vez (`Sombras` em `src/jardimClassico.ts`); objeto novo no jardim tem de entrar nela.
- Verde sóbrio e em manchas; canteiro cheio, quase sem terra; água rasa e clara, não azul do mar; fonte com limo e pedra envelhecida; bancos e vasos no terraço sem tapar a fonte; ciprestes e arbustos na frente da sebe do lado.
- Nenhuma peça atravessa outra: o leão fica no vão da balaustrada, ao lado do pilar (`SAIDA_DO_TERRACO`).
- O jardim fecha com sebe e copas nos quatro lados: nunca corte seco nem céu debaixo de árvore. Tronco tem cor de casca, não de folha (`casca` em `plantar`).
- QUALIDADE (usuário, 31/12): o que ele enviou em alta entra em boa qualidade onde se vê de perto; versão leve só ao longe.
- SEBE, BUXO e PAREDÃO de jardim usam a hera 3D do usuário fotografada (`hera.webp`, `scripts/hera-densa.py`): folha grande na sebe alta, miúda no buxo. Grama: `relva.webp` + tufos 3D na beira do caminho.
- CIPRESTE: o italiano do usuário (`cipreste-italiano`), fuso estreito e alto, com raminhos soltos na borda.

## Porta do jardim e bancos (usuário, 31/12)
- "deixar a porta do centro aberta para eu ir nesse jardim": na Sala 5 do Administrativo a porta do meio fica SEMPRE aberta e o jardim é caminhável. Objeto novo no jardim entra também em `livreNoJardim`, para ninguém atravessar.
- "permitir que eu sente nos bancos das galerias, onde tiver bancos": clicar no banco senta; andar levanta. Banco novo, em qualquer sala, tem de entrar em `src/bancos.ts`.

## Degrau: pata ou salto (usuário, 31/12: "Faça um limite de degrau em que ele vai com a pata ou ele precisa saltar" / "O mesmo para gato")
- Limite (altura do cotovelo): labrador 30 cm, gato 22 cm, filhote 22 cm (`salto` em `COMPANHEIRO`). Até aí sobe andando; acima, SALTA. Lebre e dodô sempre saltam.
- Salto do labrador = clipe do próprio modelo (`hopping_water_fwd_01`, trecho `pula`, `scripts/labrador-salto.py`). NÃO inventar movimento de cachorro calculado: pernas esticadas "como borracha" foi reprovado. Primeiro procurar o clipe real no modelo.
- Sala nova com degrau acima do limite: dar a altura real em `alto` (não a rampa de quem visita).

## Rosas variadas (usuário, 31/12: "o colorido não está em cada rosa separada")
- No vaso misturado, a cor é por ROSA inteira (nunca cortar uma rosa em duas cores) e vizinhas não repetem. Botões da urna: `scripts/botoes-da-urna.py` → `src/rosasDaUrna.ts`. Vaso novo: conferir de perto.

## Plantas no jardim (31/12, depois de "Analise as partes do jardim e encontre erros")
- Planta nasce de terra ou floreira, nunca direto da pedra do piso. Hera presa na parede não balança com o vento (o topo atravessava a parede).
- Hera nunca espremida (folha no tamanho certo), borda esgarçada (nunca retângulo colado) e longe de porta que abre.
- Sombra no chão só de coisa que existe em cima dele.

## Esferas: esfera e letra separadas (usuário, 31/12: "permitir aumentar o tamanho só da legenda ou só da esfera")
- No painel: **Esfera − +** muda só a bola; **Letra − +** muda só o nome, as legendas e os balões dela.

## Banco de frente para cada obra (usuário, 31/12)
- Cada obra ganha um banco diante dela, virado para ela, **só onde sobra passagem**; sem lugar, fica sem (`bancosDasObras`, `src/bancos.ts`).
- (31/12) Banco **exatamente no meio** da peça (mede-se ela toda). O **mapa mental conta como uma peça só**. Quanto maior, mais longe, para ver tudo sentado; para caber muda só a distância, nunca vai para o lado. Sentado, a vista já mira o meio. Estela, afresco e pôster também.
- (31/12) **Três ou mais peças juntas** não pedem um banco cada: 3 peças, 2 bancos (`juntarVizinhas`).
- Estilo da sala: Civil = granito; Tributário = concreto e madeira; Administrativo = clássico estofado; as demais = madeira e metal.
- Modelos leves em `public/galerias/salas/bancos/` (gerados por `scripts/bancos-da-obra.py`). Dá para sentar em todos.

## Sala 9: cores (usuário, 31/12)
- Parede das obras: âmbar forte. Parede do mapa: laranja avermelhado, bem distinto. As duas vão até o fundo, perto da segunda faixa escura.
- **Sala ou área nova: escolher o banco que mais combina** com o estilo dela (usuário, 31/12: "coloque o que mais combina"), entre os de `ferramentas/galeria/modelos-guardados/moveis/LEIAME.md`; dentro e fora. Jardim clássico: ferro fundido e madeira (`bench (1)`, de Spark).
- Banco encostado em balaustrada ou parede: **encosto nela**, assento para o lado livre (usuário, 31/12: no jardim estava "virado para o outro lado").

## Adesivos em qualquer lugar (usuário, 31/12)
- Na sala, o botão **Adesivos** cola em parede, chão, banco, pedestal: onde se quiser. Os das obras continuam como eram.

## Relevos de Neumagen, Sala 9 (usuário, 31/12)
- Na parede de **travertino da direita**, atrás do bloco de latão (NÃO na de concreto), lado a lado, com a mesma altura e a mesma luz quente.
- **Fiel ao original** (usuário, 1/1): nunca acrescentar o que a peça não tem (moldura, pontas, prateleira), nem mudar o contorno ou a cor da pedra, nem com a desculpa de combinar.
- **Moedas do pagamento** (usuário, 1/1): enchem todo o monte e o cesto, sem buracos, e **nunca por cima das mãos**.
- **Rostos** do pagamento: têm de ficar nítidos. O desenho deles vem da foto da cópia clara; a cor é a do original. O pagamento fica no **tamanho real, 1,39 m** (usuário, 1/1). Na mão do último, **um pano envolvendo moedas** (leitura do usuário): pintado de tecido, sem mudar o formato. A pedra mostra quase só a própria foto (pouca sombra calculada). O homem da esquerda tem o rosto gasto de verdade.
- **Pagamento** = obrigação principal ("DINHEIRO"). Só as **moedas** são de ouro, cada uma redonda.
- **Escola** = obrigação acessória ("FAZER OU NÃO FAZER"). Só os **pergaminhos e a mala** são pintados, na cor deles (não dourado). Madeira não precisa.
- Um arco dourado volta da acessória para a principal: "se descumprida".
