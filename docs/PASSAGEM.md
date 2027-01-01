# Passagem — Galerias (21/12, tarde)

- **31/12, degrau: pata ou salto.** O movimento calculado do degrau alto foi reprovado pelo usuário e apagado. Limite `salto` por bicho; acima dele, `venceDegrau` manda um `pulo`. Labrador usa o salto REAL do modelo (trecho `pula`, `scripts/labrador-salto.py`, acrescentado ao `labrador.bicho`, +1,1 MB). Altura real da arquibancada: `arquibancadaReal` (`src/salaVozes.ts`).
- **31/12, árvores variadas + heras na fachada.** `scripts/arvores-pacote.py` (folha engrossada: fina virava serrilhado) e `scripts/heras-cartao.py` + `herasNaFachada` (`src/jardimClassico.ts`). `src/mudas.ts`: cobertura da folha cresce com a distância (anti-serrilhado). Modelos originais guardados em `ferramentas/galeria/modelos-guardados/` (LEIAME.md diz onde usar cada um). Rosas misturadas: cor por rosa inteira (`scripts/botoes-da-urna.py`, `src/rosasDaUrna.ts`, `corDosBotoes`).
- **31/12, erros do jardim consertados:** céu aparecendo nos arcos cegos (faltava o forro curvo), corrimão solto no fim do terraço (`panosDoFundo`), bolinhas de sombra no piso, hera dos arcos espremida e retangular, plantas saindo da pedra (floreiras) e cipó na frente da porta.
- **31/12, esfera e letra separadas:** `le` (escala das letras) e `rl` (raio com que a letra foi medida) em `EsferaSolta`; `medidasDaLetra` e `comRaio`.
- **31/12, luz laranja** na parede da direita da Sala 9 (`LUZ_DA_DIREITA`, `src/salaFenda.ts`), mesma extensão do âmbar do outro lado.
- **31/12, bancos todos recebidos:** catálogo dentro/fora em `modelos-guardados/moveis/LEIAME.md`; os 3 sem licença aberta também guardados, a pedido (TORNAR O REPOSITÓRIO PRIVADO); um banco diante de cada obra (`bancosDasObras`, `scripts/bancos-da-obra.py`); Sala 9 com âmbar mais forte e laranja distinto, estendidos até z=-17.
- **31/12, bancos do jardim:** trocados pelo de ferro e madeira (`bancos/ferro.glb`).
- **31/12, banco no meio da peça:** `porBancos` mede obras, estela/afresco/pôster e mapas (3+ caixas), `distanciaDaObra` pela medida; refaz quando o mapa muda; sentar mira o meio.
- **31/12, peças juntas:** 3 viram 2 bancos (`juntarVizinhas`).
- **31/12, adesivos em qualquer lugar:** `AdesivosNaObra` também na sala; guardados em `parede:<sala>`, nas medidas da sala.
- **31/12, figurinha legível:** importa até 1600 px (antes 512, textura 448); nasce com 1,4 m na sala; vai até 5 m. As já importadas precisam ser importadas de novo.
- **31/12, Sala 9 sem mureta:** o rasgo da direita vai até o chão (`RASGO.y0 = 0`, `src/salaFenda.ts`).
- **31/12, relevos de Neumagen (Sala 9, travertino da direita, z = -19,6):** `RELEVOS`/`arcoDaVolta` em `src/salaFenda.ts`; `porRelevos` na galeria. `relevo-escola.glb` = modelo do usuário (`scripts/relevo-da-escola.py`, pinta pergaminhos e mala). `relevo-pagamento.glb` = feito da foto de Trier (`scripts/relevo-de-foto.py`, fiel ao original: sem nada acrescentado; moedas de ouro enchendo o monte (sem ir sobre a mão); rostos com o desenho da foto da cópia clara (5º argumento); o pano envolvendo moedas do último pintado de tecido; tamanho real 1,39 m). Profundidade: Depth Anything V2 pequeno (ONNX da Qualcomm AI Hub, fora do repo). A foto não está no repo.
- **31/12, bancos do usuário chegando** (ainda vai mandar mais; só responder a análise quando avisar que terminou): guardados em `ferramentas/galeria/modelos-guardados/moveis/`. Pedido: usar dentro e fora e pôr bancos na frente de cada obra, padronizando pelo estilo. Segurados por licença: `vintage_zen_dining_chair` (Sketchfab Standard) e `scanned-benches-on-cobble.zip` (sem licença).
- **31/12, jardim aberto e bancos:** Sala 5 do Administrativo: a porta do meio fica aberta (`arcoaberto`, `folhaAberta`), anda-se no jardim (`livreNoJardim` em `src/jardimClassico.ts`, usado por `pisoNogueira`) e a casa tem fachada de pedra (`fachada` em `src/salasNogueira.ts`). Sentar: `src/bancos.ts` (lista de bancos por sala) + `sentar`/`sentado` em `GaleriaPorDentro.tsx`; clique senta, W A S D levanta. Cipreste novo: `scripts/cipreste-italiano.py` (modelo do usuário fotografado em 8 lados + raminhos; 1,5 mil faces) → `bichos.mjs`. O modelo original NÃO está no repositório (12 MB, sem licença escrita).
- **28/12, pelo novo e plantas aterradas:** pelo do labrador refeito com as texturas em alta do usuário (`scripts/pelo/{claro,dourado,creme}.webp`: dourado-areia seamless no corpo, damasco nas orelhas/topo, creme no focinho/peito/patas) — rebake `pelo.py → sem_lingua.py → poses.py → bichos.py … foto=2048 → bichos.mjs … 9000`. Plantas: `alphaToCoverage` + borda afinada por `fwidth` (sem serrilhado) em `mudas.ts`, `jardimCivil.ts` (folhaDeLado) e `escadaNaRocha.ts` (moita); samambaia mais enterrada, mais nós na fronde e raiz na sombra; lavanda em pés altos/baixos pendendo (pende) e mais pés; sombra de contato na terra em volta de cada raiz (jardimCivil.montar).
- **28/12, vaso de flores do campo, vista da fenda e virada:** `scripts/buque.py` separa as espécies de `flowers.glb` e a urna (borda arredondada) → `bichos.mjs`; `src/buque.ts` (`LEVAS`: quantas de cada, altura, inclinação) planta tudo por instância, e o shader levanta o que entraria na pedra. Usado por `porUrna` com `urna-campo` (Tributário e jardim do Administrativo). Sala 9: o rasgo agora é `vista` (`janela.z` em `SalaNova`: janela na parede direita). Virada: `src/passadas.ts` (pata plantada, testada) + `pisaX`/`pisaZ`, `ginga` e `peito` em `src/companheiro.ts`.
- **28/12, travadinhas:** o maior peso era `degrauEm` (cada passo do companheiro contra todas as folhas do jardim, até 78 ms): agora `src/chaoRapido.ts` (casinhas de 0,5 m). Também: vasinho do capitel medido aos poucos, companheiro montado em partes (`respira`), jardim do Administrativo fora do reflexo (`semReflexo`), e a nitidez desce sozinha se o computador ficar lento (`nitidez`, nunca abaixo de 1).
- **28/12, borboletas:** `scripts/borboletas.py` (12 pinturas em `bichos/asas/`, uma malha só `borboleta.bicho`; `asaDe` em `bichoForma.ts`). Quem mora onde: `duplaDa` em `src/habitantes.ts`.
- **28/12, bichos pelas aberturas:** `src/aberturas.ts` tem as aberturas SEM VIDRO de cada sala (`aberturasDe`) e os caminhos de voo (`vaosDe`, conferidos por raio: nada de viga). `Vida` (`src/bichos.ts`) entra e sai por `vaos` em duas pernas (até a frente do vão, depois fora) e às vezes passeia alto ou baixo (`alto`). Salas abertas ganham `visitas`. Fechadas por vidro: Administrativo inteiro, vidro/noturna/shed, janelas do cânion, crescente. Conserto junto: a laje que tapava o céu da sala "claraboia" (Constitucional).
- **27/12, rochas de verdade nos jardins:** `scripts/rocha.py` (assa o relevo na cor) → `bichos.py … parado` → `bichos.mjs` faz `bichos/rocha-*.bicho` e `seixo-*.bicho`. `plantarRochas` e `ROCHAS` em `src/mudas.ts` (instâncias, nas proporções da pedra, musgo só por cima); `Jardineiro.rocha` e `seixo` só dizem onde; o espelho d'água planta as mesmas (`rochasEm`). `rock_face_01` e `namaqualand_cliff_01` estão guardadas para o cânion do Tributário.
- **28/12, cara dos cachorros:** olho de cachorro desenhado no fragment shader de `src/companheiro.ts` (uniform `cao`: amêndoa, contorno preto, íris castanha, pálpebra de pelo que fecha em linha; gatos seguem no jeito antigo). Lábios moles em curva: `cimaMole`/`baixoMole` em `src/lingua.ts` valem para a pele E para o lábio, senão descolam. `Boca`: `dente` (tamanho), `miolo` (bloco do modelo que some), `recua` e `cortes` (filhote). LIMITE: modelo + boca não pode passar de 8192 pontos (o labrador está em 8153), senão o cachorro some. Nariz do adulto: `scripts/pelo.py` + `scripts/pelo/couro.webp` (textura do usuário). Bocejo: parado, de tempos em tempos, com o eixo do queixo (`eixoQ`) seguindo a cabeça virada.
- **27/12, andar do cachorro, boca e rabo:** `scripts/joelho.py` (o labrador não tinha joelho) serve a `passo.py` e `poses.py`; `pe_de_cao` em `passo.py` dá a inclinação do pé e da pata em cada fase (anda na ponta dos dedos, o calcanhar nunca deita). Ordem do labrador: `passo.py … cao` → `pelo.py` → `sem_lingua.py` → `poses.py` → `bichos.py`. `src/lingua.ts`: `cortaBoca` corta a pele na linha dos lábios (os pontos de baixo são só do queixo) e devolve o contorno; dele saem lábio, gengiva, céu da boca, garganta e dentes (`perfil`, `dente`; tipos -1 a -7 em `boca.y`, pintados no shader de `companheiro.ts`). A boca abre antes da língua e fecha depois. Passada do adulto alongada (`JOELHO` em `passo.py`); virada em curva: `gira` limitado, uniforme `dobra` arqueia o corpo e `curto` dá passinhos no lugar. Rabo: uniforme `onda` (o balanço corre até a ponta; `curva` sobe a ponta).
- **27/12, jardins:** `Jardineiro.forrar` (jardimCivil.ts) faz terra úmida com casca (`terraComMusgo`), seixos, hera que passa da borda (`piso` = altura do chão em volta), folha seca e moitas; `scripts/jardim-atlas.py` monta `civil/jardim.webp`, `terra.jpg` e `rocha-liquen.jpg`. Brisa = `VENTO` (mudas.ts). Feito em Civil 1 e 2, no canteiro de Constitucional (`canteiroDaArvore`) e nos canteiros de Administrativo. Falta: verde de fora do Tributário. Limite de triângulos do Civil: 170 mil. Texturas novas do usuário em `ferramentas/galeria/polyhaven/` (CC0).
- **27/12, patas na escada:** `solaEm` (companheiro.ts) dá onde a sola de cada pata está em cada quadro; a altura vem do degrau sob ela, e quem é a pata vem do corpo parado (`vP`), não da posição no trote. `degrauEm` (GaleriaPorDentro) mede no centro de casinhas de 2,5 × 5 cm. `naEscada` alinha antes de chegar. Medido na Sala 1 do Civil: patas mais de 3 cm dentro da pedra em 118 de 400 quadros antes, 12 depois (giros no patamar). PRÓXIMO: jardins de todas as galerias (REGRAS.md, imagem ANTES/DEPOIS do usuário), focinho/orelha/nariz do labrador com as texturas `373ef477…` (Gemini), sentado olhando para cima, pedindo carinho em pé.
- **27/12, cachorro: escada, contato com o chão e coçadinha:** `src/companheiro.ts`: `naEscada` (anda reto pelo meio do vão, vira só com o corpo todo fora dos degraus), `contatoDe`/`sombraDeContato` (sombra tirada da própria malha em cada quadro das poses de ossos). `scripts/poses.py`: poses `esfinge` (entre `apoio` e `delado`) e `coca` (coça atrás da orelha; `VAIVEM.coca` faz a batida). `scripts/bichos.py`: cintura cheia no `delado`. FALTA: sentado olhando para cima, pedindo carinho em pé. O usuário vai mandar textura de focinho/cabeça, orelha, nariz e almofadas.
- **27/12, pelo do labrador:** `python3 scripts/pelo.py labrador.blend SAIDA.blend` pinta a foto do modelo com retalhos de `scripts/pelo/*.webp` (Gemini do usuário) colados em 3D na direção do pelo; depois `poses.py` e `bichos.py … foto=2048`. No app `fios: 0.12` desliga quase todo o pelo desenhado pelo código.
- **27/12, cachorro em 4 estágios e pluma do dodô:** `scripts/poses.py`: pose nova `apoio` (só cachorro, `CAO`; atenção: `GATO` também é verdadeiro para o filhote), `delado` parte do `apoio`, `barriga_cao`, `palma` (vira a mão inteira), `junta` (dedos juntos), `quando` (a cabeça gira antes). `scripts/bichos.py`: quando há `apoio`, a pele das juntas é refeita sem pregas (delta mush) e o tronco cede até o chão. No app: `SONO`/`sonos` em `src/companheiro.ts`. Dodô: depois da conversão, `olhos-dodo.py` e então `penacho-dodo.py`. PRÓXIMAS poses pedidas: sentado olhando para o usuário, coçando o pescoço, em pé pedindo. Pelo do labrador visto de perto ainda é manchado.
- **27/12, escolher o companheiro, língua e olhos:** `PETS`, `petEscolhido`, `escolherPet`, `bichoDe` em `src/companheiro.ts` (guardado em `galeria.companheiro`); troca na hora por `trocaBicho` em `GaleriaPorDentro`. Dodô como segundo só no Administrativo e só se não for o escolhido. Língua: `cai` em `Boca`. Cor do olho: `iris`. Dodô: depois de reconverter, rodar `scripts/olhos-dodo.py`. PRÓXIMO (fotos já enviadas): cachorro se coçando, em pé pedindo, sentado olhando para cima para o usuário; dodô com penacho branco de pluma no rabo e bico mais escuro; texturas de pelo e pena que o usuário vai subir.
- **27/12, poses dos gatos, pulo, olhos e descida de escada:** gato laranja: `scripts/passo.py` (`conserta` tira grãos soltos e refaz os pesos da coxa e das juntas) → `poses.py` → `bichos.py`; gato preto: `scripts/gatopreto.py` → o mesmo caminho. No app: `DE_GATO` (mania → sequência de poses), `VAIVEM` (patinha), trecho `salto` no pulo, `desce` (cabeça baixa e rabo em pé na escada), brilho do olho em `vivo` (medidas `olhos`/`olhoZ`). PENDENTE: iguana (nada no repositório; o usuário precisa subir um modelo CC-BY).
- **27/12, poses de ossos e linguagem do gato:** `python3 scripts/poses.py MODELO.blend` (depois do `passo.py`, antes do `bichos.py`) grava as ações; converter com `senta=senta:0:7:1` e assim por diante, com as poses por ÚLTIMO. O labrador ganha um joelho novo ali. No app: `poses` em `COMPANHEIRO`, `via` e `poseDeOssos` em `companheiro.ts`; pálpebra por `olhos`/`olhoZ`/`palpebra`; rabo do gato em `ergue`. Gato laranja: `passo.py "bicolor Cat.glb" X.blend conserta` agora faz `passo`, `trote` e `galope` de gato (converter com `so=Ginger.002` e `galopa=galope:0:24:1.5`); o preto só tem o andar que veio no modelo. PRÓXIMO: gato enroscado e de barriga para cima com ossos, iguana (falta modelo CC-BY), bandos descendo para pousar.
- **27/12, galope, língua, dodô e brincadeira:** `scripts/passo.py … cao` gera `passo`, `trote`, `galope` (converter com `galopa=galope:0:24:1.5`); passadas medidas em `COMPANHEIRO`. `src/lingua.ts` cria a língua e abre o queixo (medir `canto` e `ponta` no quadro parado). Dodô: `scripts/bichos.py … pousa=Armature:0:144:3 so=Sphere_0,Sphere_1 foto=2048 dodo`; segundo companheiro em `GaleriaPorDentro` (só Administrativo). Brincar: `convida`/`brinca` em `companheiro.ts` e `src/bichos.ts`. Borboleta `luzente` = `animated_butterfly.glb` (Artistic_side, CC-BY). PRÓXIMO: poses de deitar e dormir com ossos (rosquinha, de lado, barriga para cima, esticado, leão), pelas fotos do usuário.
- **27/12, sons, assobio e manias:** `src/sons.ts` (tudo por WebAudio; botão de mudo guardado em `galeria.som`; F ou patinha assobia). `companheiro.ts`: passeio livre, corridinhas, desvio em curva (`volta`, `contorna`), manias (`pose`, uniformes `empina`/`treme`), gato salta para bancos e obras (`alto`, `apoioFirme`; medido em `acharPoleiros`). Poses e rabo no shader (`junta`, `estica`, `cauda`); caminho em volta das peças em `rota` (aos poucos). Plantas e flores variadas (`src/mudas.ts`): Civil 1 e 2, árvore do Constitucional, jardim do Administrativo. Corrimão do Civil com suportes; passo e trote dos cachorros refeitos. A fazer: iguana ou lagarto (esperando o modelo do usuário); gato mais enroladinho em `enrosca`; mais espécies; plantas e flores variadas em todas as matérias; iguanas (falta modelo).
- **27/12, vida própria e jardins do Civil:** o companheiro passeia e bebe (`escolhe`, `bebe`; beiras achadas aos poucos em `acharBeiras`). Civil: labrador no lugar do pato (`scripts/ossos.py` → `passo.py … cao` → `bichos.py`). Patos nos lagos: `src/patos.ts`. Jardineiro: samambaia, árvore e raízes na altura do musgo; pedra com foto por três lados (`pedraInteira`); casca espelhada. A fazer: sons.
- **27/12, companheiro:** `src/companheiro.ts` (Passeio = cabeça, testada; `porCompanheiro` = desenho). Um por matéria em `COMPANHEIRO`. Segue o rastro do visitante, pisa em cada degrau (`degrauEm` no GaleriaPorDentro, raio com memória), pulo da lebre em `pula`. Modelos: `scripts/passo.py` → `scripts/bichos.py` → `scripts/bichos.mjs`. Falta: pavão, cisne e outros nos jardins e paisagens; bandos do céu descerem para pousar.
- **27/12, vasos e aves:** pedra e cor das flores por sala (`PEDRA`, `ROSAS`, `vasoDaSala` em `src/habitantes.ts`; a cor é trocada no shader de `porUrna`). `porBando` aceita `ave` (martim, pisco). Laranja: só pousado, no jardim. Pássaro atrás de vidro pousa perto da janela.
- **27/12, tetos do Administrativo:** um desenho de caixas por sala em `src/tetosDeMadeira.ts` (`TETO_DA_SALA` em `salasNogueira.ts`). O usuário disse que OUTRAS salas também se parecem: levantar quais (Constitucional é a principal suspeita) e diferenciar. Cores das salas: aprovadas.
- **27/12, jardim novo, bichos e vasos:** jardim da Sala 5 do Administrativo refeito em `src/jardimClassico.ts`. Bichos: `src/bichoForma.ts` (malha com os quadros da animação), `src/bichos.ts` (a vida deles, testada), `src/habitantes.ts` (quem mora onde, vasos e pousos); ligados em `habitar(i)` na GaleriaPorDentro, só andam em sala visível. Conversão: `scripts/bichos.py` + `scripts/bichos.mjs`. Créditos em `docs/creditos-modelos.md`.
  - Cânion do Tributário povoado (`povoarCanion` e `bandoDaJanela` em `src/habitantes.ts`). PRÓXIMO: o PET que acompanha o usuário por todas as salas, um por matéria (ele vai enviar os modelos; preferir com animação de andar e parado).
  - PENDENTE com o usuário: autor/licença da urna de rosas e da coruja (`owl.zip`). Plantas não usadas em `ferramentas/galeria/plantas/`.
- **27/12, vistas do Tributário (fotos do usuário):** `horizonte.jpg` agora é a volta inteira (360 x 180), feita por `scripts/horizonte-canion.html` (abrir com o vite; `escada=1` mostra a mata leve da escada); a varanda e a mureta da Sala 6 saíram, o vidro vai até o piso. Mata do rio: `scripts/margens-do-rio.py TAMAREIRAS.png` (tamareiras do usuário, borsh_and, CC-BY, em planos cruzados; foto delas por `scripts/tamareiras-em-foto.html`). A folha `plantas.webp` estava sendo lida de cabeça para baixo (`flipY`). Céu de fora virado (`CEU_DE_FORA`). Sala 1: fundo do vale `desfiladeiro-fundo.jpg` sem emenda (`scripts/fundo-do-desfiladeiro.py`). Sala 7: ralo no pé dos nichos. Concreto das Salas 3 a 10 com grão mais nítido.
  - RALOS que o usuário mandou: "Simple Urban Drain" é Sketchfab Standard (não pode ir para repositório público; ele vai deixar privado e aí trocar no lugar de `ralo()`); "Storm drain" (maranello55, CC-BY, 300 mil triângulos, sem foto); "Old Drain Grate" (sem autor nem licença no arquivo). Nenhum foi guardado no repositório.
- **27/12, Escolher outra aula:** a busca procura só no botão escolhido (Intensivo II, I ou Complementares) e os botões ficam na tela enquanto se digita.
- **26/12, consertos apontados pelo usuário nas fotos (Tributário):** rocha em cacos na varanda (eram dois cânions desenhados juntos; agora só o mais perto, em `GaleriaPorDentro`), pedras borradas das Salas 3 a 10 (`grao`), janela da Sala 6 (varanda, sem esticar) e ardósia da Sala 7.
- **26/12, Administrativo:** (1) cada sala com a sua cor (`TINTA`); (2) coluna do canto não cobre mais a porta (eram os "pedaços soltos"); (3) vista da Sala 8 = `paisagem-360-mar.jpg` em volta inteira; (4) jardim da Sala 5 com `cipreste`, `buxo` e `sebe` de `jardimCivil.ts`; (5) corredor mais claro e madeira espelhada (sem emenda); (6) `salaNaGaleria`: Defesa do Patrimônio Público separada dos Intensivos, sala sem aula do curso sai do caminho; (7) `escolherCurso` compara palavra inteira ("Intensivo II" não cai mais no "Intensivo I"), e `apostilaDaAula` deixa por último PDF de II preso em aula de I. Nada foi apagado do banco. Roteiro do Gemini: `docs/gemini-administrativo.md`.
- **26/12, Direito Civil, Salas 1 e 2 na VERSÃO 2 (jardim dentro da sala):** `salaCivil1.ts` e `salaCivil2.ts` refeitas pelos scripts `ferramentas/galeria/civil/salas/*-v2.py` e imagens `docs/imagens-civil/*-v2.jpg`. Peças novas em `src/ilhasCivil.ts`; `bordo` e `cuba` em `jardimCivil.ts`; `reflexoDaSala` em `salaCivilComum.ts`. Sala 1: 13 lugares de obra (4 + 4 na varanda, 2 no fundo, 3 à direita). Sala 2: saída agora na parede do fundo, à direita.
- **26/12, Tributário, INTENSIVO II COMEÇOU (Salas 9 e 10):** `src/salaFenda.ts` (Sala 9 · A Fenda da Incidência, Intensivo II aula 1) e `src/salaPonte.ts` (Sala 10 · A Ponte da Solidariedade, aula 2), pelas imagens do Gemini do usuário (`docs/imagens-tributario/sala-9.jpg`, `sala-10.jpg`). Faltam as Salas 11 a 16.
  - (26/12, 2ª volta) Planta e luz das duas refeitas MEDINDO as imagens (posição das peças pela perspectiva e cor de cada região). Sala 9: o feixe do rasgo se perde no ar atrás do bloco, sem faixa na parede da esquerda; teto e fundo escuros; duas manchas de sol no piso. Sala 10: ponte e viga mais longe da entrada; uma faixa de sol em diagonal no piso; o céu gira 4,93 para as nuvens caírem na claraboia.
  - (26/12) A ponte da Sala 10 ficou rente ao piso (estava 15 cm acima e o usuário notou o degrau).
  - (26/12) Ardósia das Salas 9 e 10 agora é de uma pedra real com relevo (`lascada.jpg`, `scripts/ardosia-lascada.py`). Travertino em ondas, mármore verde e seis pisos do usuário guardados em `ferramentas/galeria/pedras/`.
  - Os nomes são os que vieram com as imagens (trocam os de `docs/gemini-tributario.md`).
  - `salaTributario` já entende o Intensivo II: Sala = 8 + aula. Sala nova: basta criar o arquivo e pôr em `NOVAS`, `SALAS_TRIBUTARIO`, `TITULO_TRIBUTARIO` e `LUZES`.
  - CUIDADO: o apelido interno da sala não pode repetir o de outra matéria ("fenda" já é de Constitucional; as medidas se misturam e a tela escurece). Há teste.
  - Novo no molde: `raio` (feixe de luz no ar) e `veioCorrido` (travertino com veios seguidos). Material `xisto` = a pedra `g-pilar.jpg` em placas.
  - Sala 10: a porta de saída fica a 3,6 m do fundo; a Sala 11 pode ter até 17 m de largura.

- **25/12, Tributário, INTENSIVO I COMPLETO (Salas 1 a 8, 1 aula por sala):** Salas 3 a 8 construídas pelas imagens do Gemini do usuário (`docs/imagens-tributario/sala-3..8.jpg`). Faltam as Salas 9 a 16 (Intensivo II): esperar as imagens; pedido em `docs/gemini-tributario.md`.
  - Molde das salas novas: `src/salaModelo.ts` (tipo `SalaNova`, entrada, porta de saída, janela, luz comum). Uma sala = um arquivo: `salaPatio`, `salaCanais`, `salaPortico`, `salaEspera`, `salaRecinto`, `salaVozes`. Para uma sala nova: criar o arquivo e pôr em `NOVAS`, `SALAS_TRIBUTARIO`, `TITULO_TRIBUTARIO`, `AULAS` e `LUZES` (salasTributario.ts). O Intensivo II ainda precisa entrar em `salaTributario` (aula 1 = Sala 9).
  - (26/12) Pedras das Salas 3 a 8 tiradas das próprias imagens do Gemini (`g-*.jpg`, `scripts/pedras-gemini.py`): concreto de tábuas, travertino, ardósia da parede e do pilar, calcário. Só valem nas salas de `NOVAS`; Salas 1 e 2 ficam como estavam. Diferenças que sobram: a imagem é vista mais de trás (aqui se entra pela porta) e a porta é menor (encaixa na escada de fora).
  - (26/12) NOMES das salas: Constitucional em `src/nomesDasSalas.ts` (29, um por aula), Administrativo em `NOME_DA_SALA` (salasNogueira.ts; o tema antigo vem embaixo). Cada nome fala de algo que existe na sala (teste). O nome fica sempre no alto da galeria (`.nome-da-sala`). As chaves dos mapas mentais não mudaram.
  - Janelas: `horizonte.jpg` = o cânion da escada fotografado em 180° do alto (lido pela direção do olhar; nada fica fora da sala). Travertino: a foto do usuário esticada em veios (`veio`).
  - Medida que aperta: distância da porta de saída ao fundo da sala + metade da largura da sala SEGUINTE < 12,4 m. Há teste (salas da mesma altura não se atravessam). Sala 8: a porta fica a 3,7 m do fundo, então a Sala 9 pode ter até 17 m de largura.
  - Corrigido: com 3 salas ou mais, duas escadas pediam o mesmo quadro e a abertura parava em 19% (`noQuadro` agora é fila). Altura dos andares: usar `alturaDe(g)`, nunca `g.position.y`.
- **25/12, cânion mais nítido:** a foto aérea ficava borrada de perto. Agora: rio com água animada (`aguaDoRio`, malha `rio.glb`), cerca de 2.600 plantas do deserto instanciadas (`plantas.glb/.webp`: creosoto, sálvia, zimbro e capim do pacote de Mojave do usuário, versão caprichada perto da escada e leve longe), aço galvanizado que reflete céu e sol (`reflexoDeFora`), pedra nítida somada à foto perto da escada (`pintarCanion`) e o terreno passando por baixo da escada. Cores acertadas por foto do lugar enviada pelo usuário (rio azul-escuro, verde no raso, terra vermelha). Gerar de novo: `python3 -I scripts/escada-rocha.py ESCADA.glb PASTA_CLIFF_SIDE MOJAVE.glb` (o MOJAVE.glb está dentro do zip da raiz). "Desert Shrubs" (Sketchfab Standard) NÃO entra no repositório enquanto ele for público.
- **25/12, Tributário · escada na rocha:** no lugar do corredor entre a Sala 1 e a Sala 2, sai-se para o cânion do rio e sobe-se um andar (4,81 m). `src/escadaNaRocha.ts` (piso, luz, rocha, cânion, sombra do sol desenhada uma vez, portas), `scripts/escada-rocha.py` (gera `salas/tributario/fora/`, ~8,5 MB), `GaleriaPorDentro` (`corredores[].fora`, `montarFora`, `abrirPortas`, `soDoLado`). Só se carrega ao chegar perto da saída. `VERSAO_DAS_FOTOS = 2` (as portas mudaram). Falta: Salas 3 a 5 (imagens do Gemini) e medir a fluidez no PC do usuário.
- **TRIBUTÁRIO, SALA 1 · A FORTALEZA DAS LIMITAÇÕES (24/12):** `src/salasTributario.ts` (planta, piso em dois níveis, materiais, luz calculada no shader) ligada em `GaleriaPorDentro.tsx` (`ehPropria`, `pisoProprio`, `lugarProprio`) e no `Leitor.tsx` (`porTema`). Abre nas aulas 1 e 4 a 8 do Intensivo I. Texturas: `scripts/pedra-tributario.py`. Teste visual: `fundos-teste.html?tributario=1&salas=1&obras=1`.
  - O mezanino enviado (95 MB) era o SÓTÃO INTEIRO do galpão: 928 mil triângulos, sem passarela nem escada; não servia e foi apagado a pedido do usuário. A ideia do telhado ficou em `public/galerias/REGRAS.md`. A vaga é `MEZANINO_GLB`.
  - As janelas mostram o CÂNION DO USUÁRIO: `grampians_grand_canyon_australia.glb`, panorâmica feita de dentro dele por `scripts/canion-tributario.html`. Guardados na raiz do repositório (não entram no aplicativo) como vistas para as próximas salas: `horseshoe_bend_near_grand_canyon.glb` (vale com rio: melhor para a Sala 2, com névoa e janela estreita), `terrain_001_-_canyonlands_national_park_ut.glb` (torre de pedra: janela grande), `waterfalls_of_upper_part_of_kanoto_iwa.glb` (riacho: pátio com água, precisa ser aliviado). Islândia, Rec Paillou e `cannon_4k.exr` foram apagados com o ok do usuário.
  - POLY HAVEN (24/12, .zip do usuário): paredes das janelas e da entrada em concreto de fôrma (`forma.jpg`; `inteira: true` = a foto traz as juntas e corre medida na sala); corten = Rust Coarse 01, com a cor da foto (o Rusty Metal 05 virava camuflagem; o Rusty Corrugated Iron parecia madeira); a mesma foto é a pátina do bronze da escada. `escovado.jpg` (passeio) e `seixo.jpg` (fundo e beira da água) estão prontos para a Sala 2, ainda sem uso.
  - ROCHA do Alasca nos pedestais: testada e REPROVADA pelo usuário (24/12, "ficou horrível"); tirada. Não usar pedra solta escaneada como pedestal.
  - LATÃO: `ouro()` na cor pedida (#C5A059) + pátina do Metal042A.
  - CÉU nas fendas do teto: `ceu.jpg` (nuvens douradas, `scripts/ceu-tributario.py`), visto pela direção do olhar (`ceuDasFendas`), com o sol no fundo da sala. Antes era uma cor lisa.
  - Pedestais clássicos enviados em 24/12: nenhum usado na Sala 1; dois guardados em `ferramentas/galeria/pedestais/` (ver REGRAS.md).
  - PEDESTAIS (pedido do usuário, 24/12): concreto com os FRISOS do vaso que ele enviou (`friso.jpg`, faixa de 3 x 0,35 m), moldura lisa (`liso.jpg`) e tampo de latão (`expositores` em salasTributario.ts). O basalto saiu.
  - Vaso hexagonal de concreto e duas salas com luz em faixas (24/12): guardados como ideia (ver o fim de REGRAS.md).
  - SALA 2 · A NASCENTE DOS TRIBUTOS (24/12, CONSTRUÍDA pela imagem do Gemini do usuário): `src/salaNascente.ts` (medidas, piso, lugares, luz `LUZ_NASCENTE`, água, peças); `src/pedreiro.ts` = as peças comuns das duas salas; `materiaisTributario(sala, banco)` escolhe a luz e divide as fotos entre salas e corredor. Aulas 2 e 3 do Intensivo I.
    - Água: o reflexo é uma conta no shader (`aguaDaNascente`), sem desenhar a sala de novo. Mudou medida da sala, o reflexo acompanha (usa as mesmas constantes). O sol da parede fica em `solNaParede`.
    - O cânion da janela da Sala 1 passa por onde está a Sala 2: por isso, em `GaleriaPorDentro.tsx`, o cânion só aparece para quem está na Sala 1 e a Sala 2 só surge a 3,6 m da porta.
    - Testar: `fundos-teste.html?tributario=1&salas=1&de=1` (só a Sala 2) ou `&salas=2&atual=1` (as duas, com o corredor). Sem conferir ainda: fluidez no PC do usuário.
  - GEMINI (24/12, usuário): as próximas salas nascem de uma imagem do Gemini. Pedidos prontos, sala por sala (2 a 7), em `docs/gemini-tributario.md`; as 5 pranchas de imagens foram enviadas ao usuário (não estão no repositório: mostram modelos sem licença de redistribuição). Esperar a imagem aprovada antes de construir.
  - PRÓXIMO: Sala 2 com a ideia e a estrutura de `brutalist_interior_vr_room.glb` (água, passeio, parede inclinada, árvore sob a fenda); ver REGRAS.md. Falta o usuário dizer o tema/aulas. `concrete_wall_protection.glb` fica guardado, sem uso. Não apagar nenhum dos dois.
  - MATERIAIS REFEITOS (24/12, o usuário achou os primeiros horríveis): ardósia, travertino, calcário e bronze são os ENVIADOS POR ELE, com a cor da foto respeitada. Antes a cor era "lavada" e repintada (corten laranja aceso) e a ardósia vinha de outro pacote.
  - TETO: mesmo concreto de fôrma das paredes (`forma.jpg`), pedido do usuário; o fundo dos caixotões recebe o claro que volta do piso e as laterais das vigas acendem com as fendas (`luzDaFortaleza`).

- **Prazo das aulas novas = 30/11/2027 (decisão do usuário, 24/12):** `FIM_AULAS` em `cronograma.ts`, igual à meta do G7.
- **Apagados do repositório (usuário, 24/12):** prova escrita, jogos (`components/jogos/`, `jogos/`), Caderno de erros e a lista "Galeria das apostilas". As galerias da apostila continuam. Tabelas do banco intocadas. Na revisão guiada, o que você esqueceu fica guardado na aula e reaparece na revisão seguinte (`esquecidosDe`). Os modelos 3D que só os jogos usavam (`public/lofts`, cidade, prancheta, personagem e móveis do Poly Haven, 84 MB) também foram apagados. O panorama da cidade visto das janelas do Constitucional já está em imagem; para refazê-lo por `ferramentas/galeria/vista-constitucional/cidade.html`, recuperar `cidade.glb` pelo Git.

- **Fila fixa e código morto apagado (24/12, pedido do usuário):** "Arrumar" saiu; a fila é sempre aula → revisão (`sequencia.ts`; a preferência `agora.passos` não é mais lida). Apagados do repositório (recuperáveis pelo Git): trilha com jogos, prática e guia de sentença e treino de juris (só abriam pela trilha), `MontarObras`, `ObraDaNoite`, `cena3d`, `montagem`, `palacioDb`, `folha`, `transcricao` e funções sem uso de `db.ts`/`vidaDb.ts`. Tabelas e dados do banco NÃO foram tocados.

- **O dia é AULA e REVISÃO (24/12, regra do usuário):** a fila do Agora vem só com esses dois passos; os outros continuam desligados em Meu dia → Arrumar. Preferência `agora.passos` passou a `{v:2, passos}`; a antiga é lida com só os dois ligados (passos próprios ficam). A revisão junta as aulas que vencem hoje (`RevisaoDoDia`) e depois o rodízio do Intensivo I. A **Rotina** (casa) é obrigação, mas fora da fila: lista simples embaixo do passo.

- **Sem descer a tela (24/12, usuário):** Agora · Meu dia · Vida · Andamento ficam no cabeçalho fixo (`#abas-agora`, preenchido pelo `AgoraFaca`) e cada um abre no lugar do passo, que continua montado. Cartão do passo mais baixo quando há conteúdo. Questões da aula/revisão: uma por vez, com os números em cima (`QuestoesDaSessao`); as opções da aula ficam acima das questões.

- **Galeria no celular (25/12, só visualização, AUTOMÁTICA a pedido do usuário):** sem botão. Com a galeria aberta no PC e o usuário parado, `mandarAoCelular` (GaleriaPorDentro) compara a sala com a do Drive (`oQueMandar`, marcas em `fotosDaSala.ts`): obra, título, mapa ou adesivo novo = fotografa por trás (render target, a tela não pisca) a entrada e a frente de cada obra em 360°; só número novo = manda só os números. `mandarSala` guarda em `Prumo/galeria` (um JSON por ponto + `indice.json`). Vale para toda matéria com galeria, mas só para a sala VISITADA. **Mudou o visual de sala ou modelo de obra: subir `VERSAO_DAS_FOTOS`.** Celular: `celular/src/galeria.ts` (WebGL direto; CSS 3D deixava cantos pretos). **Precisa do `docs/prumo-sync.gs` novo implantado pelo usuário**; enquanto for o antigo, nada é fotografado e o aviso fica em Configurações → Celular. Falta testar no aparelho e com o Drive real.
- **Celular enxuto (25/12, usuário):** tela Hoje = aula do dia (2 passos, como o PC), revisões, rotina da casa, contas; tarefas e compromissos só se existirem. Saíram: relógio do próximo aviso, linha do tempo, anotar rápido, 5 blocos do G7, prova escrita, simulado do G7, anotar ideias, rever apostilas às 20h45. `enxugar` (rotina.ts) tira os avisos velhos sem perder os horários mudados pelo usuário. Flashcards só no menu e só se houver. APK sem símbolos de depuração (`[profile.dev]` strip). A máquina nova do GitHub ignorava `~/.android/debug.keystore` e o Android recusava ("pacote inválido"): o workflow agora assina no fim com `apksigner` e confere a chave.
- **Claro e escuro (24/12):** conferidas todas as telas nos dois. Letras apagadas (`--ink-3`) com contraste de leitura; dourado de letra no claro é `--brass-letra`; o cartão do passo é escuro nos dois (`--heroi`), nada de caixa branca à noite. Trocar numa janela troca nas outras. Visual e Celular saíram do menu e estão em Configurações.
- **Percentual do edital corrigido (24/12):** antes 1 aula vista já contava o tema inteiro, e os temas SEM aula seguravam o total em ~50%. Agora cada tema vale a fração de aulas vistas, só entre os temas com aula (`coberturaDoEdital`); os sem aula ficam na lista "Buracos". Revisado passa a contar o rodízio do Intensivo I (`ciclo_fixo.etapa >= 2`). O texto compara aulas FEITAS com o plano desde 19/12 (`ritmoNecessario().saldo`), não mais edital × tempo. `RitmoG7` desconta sozinho as horas das aulas concluídas (`horasEstimadas`; preferência ganhou `em`).
- **Biblioteca e Questões enxutas (24/12):** Biblioteca: matéria, curso, lista; só avisa o que falta; "O que falta" abre a conferência. Questões: "Bateria de hoje", simulado e prova; filtros e importar ficam recolhidos.
- **Saíram (usuário):** "Ficha da aula" e "trilha com jogos" (arquivo `TrilhaDoDia.tsx` ficou sem uso; as anotações continuam no banco e no Leitor).

- **Vida (24/12, usuário):** o bloco Rotina saiu da tela (a fila "Meu dia" faz esse papel; a tabela `vida_rotina` continua no banco). "Casa hoje" fica, aberta, e agora se chama "Rotina" (são as tarefas da casa, `CasaHoje`). Em Vida ficam SÓ Rotina, Sessões do Arthur (7 dias; os horários se editam em Configurações) e Contas. Tarefas, outros compromissos e caixa do celular só aparecem quando existem. Saíram: anotar, hoje/folga, constância, agenda e horários (dados no banco).

- **Prumo minimalista (23/12, pedido do usuário):** a tela inicial ("Agora") é uma FILA sem relógio: uma coisa de cada vez, terminou aparece a próxima (`src/sequencia.ts`, `AgoraFaca.tsx`; substitui `ordens.ts`). "Deixar para depois" joga o passo para o fim. Preferências: `agora.passos` (ordem, ligados, passos próprios "meu:…") e `agora.dia.AAAA-MM-DD` (feitos/pulados; antes das 5h vale o dia anterior). Embaixo, fechadas, abre uma por vez: Meu dia (com "Arrumar"), Vida (Dia a dia + Vida juntos, blocos recolhidos) e Andamento (ritmo do G7, cronograma, filas, trilha). Menu: Agora, Biblioteca, Questões, Configurações.
- **Próxima aula (23/12):** ao concluir, `BlocosAula` oferece a próxima da ordem e a próxima da mesma matéria. No fim da apostila há "Terminei a leitura: ir para as questões" (`aoFim` do Leitor).
- **Barra da apostila:** Vade Mecum fica; Biblioteca, G7, Dizer o Direito e Qconcursos no "Mais"; páginas marcadas atrás do botão do marcador. Na galeria, Mapa/Chave/Balão só com o desenho, e a ajuda do teclado some em 12 s.
- **Regra do usuário:** app MINIMALISTA. Coisa nova entra recolhida; nada de botão, texto ou caixa sem necessidade.

- **Números (23/12):** tom por número (`tomDoNumero`), vários contornos (`contorno` + `contornos`, ver `contornosDe`; dados antigos valem) e fim do `!---->` (comentários HTML do texto colado; `limparTextoNumero` conserta também o que já estava salvo). Quadros escondidos: só aparece o do número sob o mouse. O contorno acende também pelo número da apostila (`data-foco` na raiz do Leitor); na obra em cena os outros números se apagam.

- **Coisas sumiam sem perguntar (23/12):** o `tauri-plugin-dialog` troca `window.confirm` por uma versão assíncrona, e o app não dá permissão para ela aparecer: todo `if (confirm(…))` valia "sim". Agora é `src/perguntar.ts` (`perguntar`, `avisar`); `perguntar.test.ts` impede a volta. Clique em número não tira mais.

- **Categorias em esferas (26/12, em andamento):** o usuário está ditando qual símbolo é de cada categoria jurídica (lista em REGRAS.md). Prontos: prazo = ampulheta, sentido objetivo = motor (`motor()`), sentido subjetivo = homem e alma em fumaça (`alma()`; corpo por `scripts/corpo.py`; a fumaça contorna o corpo todo), interpretação = lupa sobre o livro (`interpretacao()`; peças por `scripts/lupa-e-livro.py`; já na Sala 9 de Tributário, "Literal · art. 111"), sentido formal = ânfora de ouro que se reconstrói (`vaso()`, `salas/vaso.glb`), sentido lato = esfera armilar (`armilar()`, sem arquivo), sentido estrito = funil cheio de bolas grandes de ouro, com uma só, menor e de prata, que escorre entre elas e cai (movimento simulado uma vez em `src/funil.ts`) (`funil()`, `salas/funil.glb`), planos da existência, validade e eficácia = escada de três degraus com a bola que sobe quicando até o seu (`plano(n)`), jurisprudência = Dama da Justiça (`dama()`, `salas/dama-da-justica.glb`, por `scripts/dama-da-justica.py` e `.mjs`; uso conferido pelo usuário; falta o nome do autor), efeitos ex tunc, ex nunc e modulação = placa de três setas com linha do tempo (`efeitos(qual)`, sem arquivo), ato discricionário = homem, dois portais sem porta e muro de pedra em volta; ato vinculado = os mesmos dois portais, com o muro só deixando ir para um (`discricionario(vinculado)`; o homem andando por `scripts/homem-que-escolhe.py`), sentido material trocado em 27/12 = camadas de ouro e núcleo (`materia()`, casca por `scripts/nucleo.mjs`), abstrato = quadrados torcidos (`abstrato()`, sem arquivo), concreto = blocos de concreto que caem e se encaixam (`concreto()`, `scripts/blocos.py`), geral = farol que alcança figuras anônimas (`geral()`, `scripts/farol.py`), individual = carta lacrada com uma nomeação (`individual()`, sem arquivo), cogente = livro acorrentado que as duas partes não abrem (`cogente()`, `scripts/livro-trancado.py`, `scripts/duas-partes.py`), dispositiva = aperto de mãos sobre o pergaminho e a pena (`dispositiva()`, `scripts/aperto-de-maos.py`), todos em `src/esferas.ts`; menu por grupos em `src/components/MenuDeCategorias.tsx` (`GRUPOS`; todos os grupos completos; miniaturas são WebP animado, gravadas por `ferramentas/galeria/miniaturas/gravar.sh`); **botão da bolinha** (4º, ao lado de mapa/chave/balão): escolhe a categoria, a esfera nasce na frente, arrasta (roda = perto/longe), clique abre o painel (`PainelDaEsfera.tsx`: nome, tamanho, balões, tirar). Guarda em `galeria.esferas` (`esferasSoltas.ts`), inclusive as mudanças nas que vêm da obra. Números e setas se prendem nela pela chave `esfera#id`. Categoria nova: `CATEGORIAS` + figura em `public/galerias/esferas/`; motor e alma ainda sem esfera em sala. Outros motores guardados em `ferramentas/galeria/motores/`; outros corpos, em `ferramentas/galeria/corpos/`.
- **Fundo de pedras nas águas de Constitucional (26/12):** `fundo()` em `src/agua.ts` (foto `salas/civica/fundo-pedras.webp`, por `scripts/fundo-do-lago.py`, das pedras roladas do usuário em `ferramentas/galeria/chaos-molhados/`). As pedras são vistas através da água, com profundidade. Na sala do mar, sem pedras.
- **Galáxias (26/12):** enviadas pelo usuário, guardadas em `ferramentas/galeria/galaxias/` (LEIA-ME lá). Ainda sem uso; falta autor e licença do céu estrelado.
- **Esferas dos conceitos (26/12):** `src/esferas.ts` + `public/galerias/esferas.json`. Primeiras cinco em volta de A Condição Humana (Sala 9): art. 100 (escudo), 103, II (ampulheta), 108 (escada, 4 itens), 111 (lupa), 112 (balança). Regras em REGRAS.md. Ainda não recebem números da apostila.
- **Contorno com formas (26/12):** Livre, Redondo e Retângulo (o usuário tirou o Quadrado; `formaPuxada` em `contorno.ts`; quina = ponto repetido, guarda-se igual ao livre). Lembra a última forma. Na obra em tela cheia a pintura agora usa `telaClara`, como na galeria (a luz quente tingia).
- **Quadro do número piscando de lado (26/12):** a folga de 30 px estava com o sinal trocado na conta do meio (`lugarDosQuadros.ts`). Quadro aberto agora fica no lado em que está enquanto couber.
- **"O Prumo não conseguiu abrir" sem mensagem (26/12):** era lentidão. O Tailwind lia o repositório inteiro a cada abertura; agora só `src/` (`source("./")` em `index.css`; classe do Tailwind fora de `src/` não funciona mais). O aviso de erro só sai aos 2 min; aos 25 s diz "ainda está carregando".
- **Número em balão e em item de mapa (27/12, usuário):** o clique só valia em obra e esfera. Agora a chave em `obra.fios` pode ser `mapa#<mapa>/<item>` ou `esfera#<id>~i0` / `~b0` (legenda / balão); funções em `obrasApostila.ts`, lugar em `ondePrende` (`GaleriaPorDentro.tsx`). Item apagado só esconde o número ("Desfazer" traz de volta).
- **Cogente refeito (27/12, usuário):** livro de cristal com prata (`livroDeCristal`), corpos com cinco formas (`scripts/duas-partes.py`), corrente de comprimento fixo que passa pelas mãos (`PEGA`, `puxao`). Miniatura regravada.
- **Jardim dos Bens Públicos (27/12, usuário):** `madeiraClara`, `pedraClara` e `terraco` em `salasNogueira.ts`, com as texturas de Civil.
- **Setas entre balões, obras e categorias (27/12, usuário):** botão ↗ na galeria, dois cliques (de onde sai, onde chega). A que sai de um balão fica no mapa dele (`setas` em `mapaMental.ts`); a que sai de obra ou esfera fica na preferência `galeria.setas`, por sala (`src/setasLivres.ts`, desenho em `setaPeloAr`). Acompanha a esfera quando ela muda de lugar. Clique na seta: cor ou apagar.
- **A Condição Humana, Magritte: TIRADA (27/12, usuário).** O quadro, a legenda e o cartão saíram; os números saem do banco na primeira abertura (cópia na preferência `obra.fios.magritte`, em `Leitor.tsx`). As cinco esferas passaram para `DA_SALA` (`src/esferasSoltas.ts`), no mesmo lugar.
- **Limpeza do repositório (27/12, usuário):** saíram armário de armas, painéis de luz de propaganda, suporte de pôster, três salas de referência (redonda, exposição, céu), luvas de drones, `OBJ.zip`, dois motores, anel e cubo quantum, refletor repetido, memorial soviético, dois zips do Guernica (fica `picture-guernica.zip`) e o teto da capela. Recuperáveis pelo Git. `extras.py` (Pavilhão III antigo) precisa do zip do memorial se for rodado de novo.
- **Letreiro das salas (26/12):** nome + curso e aula, em todas as galerias e na lista do celular (`src/rotuloDaAula.ts`). A contagem das salas segue do Intensivo I para o II (`salasAntes`): Constitucional II começa na Sala 15.
- **Plantas que chegaram no commit "sim" (26/12), na raiz, todas CC-BY (pedem crédito):** 3d_fern_-_01, fern_grass_02, japanese_maple, realistic_beech_fern, tropical_plant, tropical_plants_pack_m02p. Ainda não usadas.
- **O Contrato de Casamento, Hogarth (23/12):** `galerias/empresarial-2-casamento#400` (imagem do usuário com a luz aberta: 8–158 → 0–250, `scripts/quadro-glb.py`, 3,3 m, meio a 2,2 m do chão), Empresarial Intensivo II aula 1, parede da direita. Cartão em "Sociedade de pessoas e sociedade de capital" (escolha minha; muda em `obras-apostila.json`). `NA_PAREDE` agora guarda também o lado.

- **Ponta da seta (23/12):** em `setaEntreMapas`, seta para quadro usa o mesmo desenho plano da parede (`porCima` e `alcancar` em `mapaNaParede.ts`; teste `setaNaObra.test.ts`). O cone ficou só para obra solta, outra parede e chão.

- **Selecionar x mover o balão (23/12):** `noTexto` (`mapaMental.ts`) decide; `letras` e `verCursor` em `GaleriaPorDentro.tsx`.

- **Cor das setas (23/12):** galeria (`pintarSeta` em `EditorDoMapa.tsx`, campo `cor` da seta) e apostila (`pintarSeta` em `Leitor.tsx`, `mudarCorDaMarcacao` em `db.ts`). Sem migration.

- **Largura e altura do balão (23/12):** pela própria bolinha (`puxado`). Campos novos na ideia: `kw` e `kh` (sem nada = 1); mapas antigos não mudam.

- **Pinturas mais claras (23/12):** `telaClara`/`clareiaSombras` em `src/molduras.ts` (Embaixadores e Síndicos). O do fundo (Amor Sacro) segue com o ajuste próprio dele.

- **Fio em destaque (23/12):** mouse num número destaca os fios dele e apaga o resto (`Fios` em `Leitor.tsx`).

- **Poste com legenda em toda obra (23/12):** `src/posteDaObra.ts` + `public/galerias/legendas.json` + `salas/poste-placa.glb` (tirado do modelo do usuário por `scripts/poste-placa.py`, 29 KB). Os Embaixadores foram para o fundo da parede direita (`NA_PAREDE`). Obra nova: pôr a legenda no JSON (o teste cobra). Falta conferir na ficha do museu de Lyon (site bloqueado aqui) as medidas do Chinard, vindas só do resumo da busca.

- **Os Embaixadores (23/12):** `galerias/empresarial-2-frente#300` (imagem do usuário, `scripts/quadro-glb.py`, 2,1 m), Empresarial Intensivo II aula 1, parede da direita. Cartão na apostila em "Sociedade simples" (escolha minha; muda em `obras-apostila.json`). Suporte de plaquinha do usuário: `public/modelos/pedestais/poste-cordao-veludo.glb` (ainda não usado em nenhuma sala).

- **Balões e caixas sem limite (23/12):** `MapaMental.l = 1` = solto: tamanho livre (até 50x) e por cima de obra, canto, porta, chão e teto. Em `src/mapaNaParede.ts`: `andarSolto`/`esticarTrilha` (a trilha segue e dobra no canto), `papelSolto` e o ajuste de profundidade no material (até 0,95 m da parede o mapa ganha). Mapa antigo só fica solto quando o usuário muda lugar ou tamanho, a partir de onde aparece (`lugarAgora`).

- **Figuras dos elementos e texturas novas:** as 17 figuras do Constitucional vão INTEIRAS (tábua e painéis do original) e direto na parede, sem pedestal nem moldura (`porFigura`). Balões individuais ganharam couro, veludo, madeira (do trono), bronze com pátina de verdade e esmalte vidrado em todas as cores (mais creme, verde-garrafa e vinho) (`METAIS` em `src/placaDoBalao.ts`, imagens em `public/galerias/placas/`).
- FIGURAS DOS ELEMENTOS (23/12): 17 figuras do Museu de História Natural de Viena nas salas de Constitucional (`FIGURAS`, `porFigura` em `src/pedraCivica.ts`; `montarFigura` em `GaleriaPorDentro`). Versões leves (60 mil triângulos, textura 2048, ~1,6 MB) em `public/galerias/salas/civica/figuras`, feitas por `scripts/figuras-elementos.py` + `.mjs` (originais de 12 MB só com o usuário). Licença CC-BY-NC: uso pessoal, não comercial.
- BALÃO INDIVIDUAL × MAPA, SETAS PARA QUALQUER LUGAR (23/12): botão "Balão" na galeria cria uma placa (`No.u` = 1; mapa novo = 0; antigo sem ramo = placa; `ehPlaca`). Só a placa usa `placa()` (textura, entalhe na cor do balão, `No.p`); no mapa `No.p` é ignorado (não apagado). Arquivos em `public/galerias/placas`. Setas: `Seta.alvo` (`Alvo`: ponto na obra ou na sala), criadas em `apontar` e desenhadas por `setaEntreMapas` com um `Lugar`. Substitui as notas de placas abaixo.
- MAPA MENTAL, PLACAS (23/12): balão colorido é desenhado por `placa()` (`src/placaDoBalao.ts`): textura feita no próprio programa, borda chanfrada, luz e letra gravada. `No.p` pinta só aquele balão (`ouro`, `prata`, `bronze` ou cor), em Balão > "Cor só deste balão".
- MAPA MENTAL, CORES (23/12): 2º nível continua em balão branco com a cor do ramo; do 3º em diante cada ideia tem balão pintado com cor própria (`comCores`/`corNova` em `src/mapaMental.ts`, 8 + 40 cores), sem repetir no mapa. Mapa antigo ganha as cores ao desenhar e as guarda quando é aberto.
- MAPA MENTAL, RAMOS PARA CIMA/BAIXO E MARCA-TEXTO (23/12): `No.l` aceita também `b` (baixo) e `c` (cima), em qualquer nível; `arranjar` guarda o espaço de cada ramo nos quatro lados (mapa antigo fica idêntico). `ladosCertos(..., arrastada)` vira o ramo arrastado. Grifos em `No.g` (`grifar`, `comTexto`), botão "Grifar" no `EditorDoMapa`.
- FIGURINHAS DO USUÁRIO (23/12): painel de adesivos com aba "Minhas" e botão "Importar" (`importarAdesivo` em `src/adesivos.ts`). Cada uma é uma preferência `adesivos.meu.<id>` (quadrado padrão de 512 px, WebP, dentro do banco; `encaixe`). Tirar da coleção só esconde (`fora`), para não sumir de onde está colada.
- LIMPEZA DOS ADESIVOS (23/12): `scripts/adesivos-limpeza.py` marca `fora` no banco (esconde sem apagar). Para trazer uma figura de volta, mexer nas listas e rodar o script.
- UM NÚMERO, VÁRIOS PONTOS E TRECHOS (23/12): `FioObra.mais` (outros pontos na obra) e `FioObra.ligas` (outros trechos da apostila), opcionais: número antigo não muda. Contas em `src/obrasApostila.ts`; bolinhas em `bolinhas` (`ObraEm3D.tsx`); o quadro fica no 1º ponto à vista. Modo número: trecho → número existente liga; número da apostila → ponto da obra acrescenta. Número fora da vista não desenha mais fio até o canto da tela.
- MAPA MENTAL, DOIS LADOS (23/12): no tema, botões "← Ramo" e "Ramo →". `ladosCertos` (`src/mapaMental.ts`): ideia arrastada para o outro lado passa a ser daquele lado (colchete e próximos ramos); mapa antigo é acertado ao abrir, sem mudar nada de lugar.
- CANTOS DA SALA ONDA (23/12): o bloqueio dos cantos curvos era um quadrado (parava a 1,5 m da parede); agora segue a curva (`curvas`), a 0,4 m como no resto da sala.
- QUADRO DO FUNDO MENOR (23/12): `TAM_FUNDO` = 0,73 em `GaleriaPorDentro` (Amor Sacro, Empresarial Intensivo II aula 1). Os números são guardados na medida da peça, por isso acompanham sozinhos.
- OBRAS DE FRENTE, PORTAS À ESQUERDA, BARRA (23/12): frente de cada obra de Constitucional 1 em `FRENTE` (`GaleriaPorDentro`), igual nas duas paredes. Saídas de Constitucional e Administrativo de volta à esquerda (água e tanques acompanham; mapa salvo não muda: se caiu num vão de porta, aparece na parede da frente). `preparar(i)` começa a 5 m da porta, mostra barra (`passo`), abre em 20 s mesmo com falha.
- ÁGUA DO LEÃO (22/12): as bicas das salas 5, 16 e 17 de Constitucional nascem dentro da garganta (`GARGANTA` em `src/pedraCivica.ts`).
- PINGOS NATURAIS (22/12): gotas e véus refeitos em `src/agua.ts`, valem para as 21 salas de Constitucional. O desenho da queda anda no tempo (uv.y = segundos), por isso acelera; cada gota sorteia outro voo na placa de vídeo; o tamanho segue a altura da tela (`tela`).
- FONTES DO USUÁRIO (22/12): originais em `public/modelos/fontes` (LFS, com LEIA-ME). A de três taças está na sala 3 de Constitucional em versão leve (0,63 MB, 22 mil triângulos): `scripts/fonte-tres-tacas.py` + `.mjs`; níveis da água em `TRES_TACAS` (`src/agua.ts`), pedra em `porFontes` (`src/pedraCivica.ts`). A de água animada segue só guardada. Um texto de apostila (Criança e Adolescente, aula 2, `_426`) teve o nome encurtado: passava de 260 letras no Windows e travava o Pull.
- OURO ÚNICO em todas as galerias (22/12): `src/ouro.ts` (barra de ouro do usuário). Molduras douradas usam ele; `dourada-1520.glb` foi endireitada (vinha 7° inclinada). Guardada para futuras obras: moldura `ouro-antigo`. Coluna de mármore em pares nas salas 3 e 10 de Constitucional (`colunasDaSala`).
- PEDRAS DE CONSTITUCIONAL REFEITAS (22/12): placas grandes sem repetição, junta e chanfro no shader, relevo e brilho dos próprios materiais (`src/pedraCivica.ts`, `scripts/pedra-civica.py`). Piso e blocos em Crema Marfil (BlenderKit, `scripts/blenderkit.py`). Saíram `arenito.jpg` e `marmore.jpg`.
- COR DA ÁGUA (22/12): toda a água de Constitucional com o azul do mar da sala 20 (`MAR_FUNDO`/`MAR_CRISTA` em `src/agua.ts`). Sala 1: a água não cobre mais a terra do ipê (`vao`).
- MAR VIVO, sala 20 de Constitucional (22/12): `materialDoMar` em `src/agua.ts` pinta a própria esfera do céu (do horizonte para baixo). Ondas em `mar-vivo.png` (`scripts/animacao-da-agua.py modelo.glb mar-vivo`).
- ÁGUA DE CONSTITUCIONAL (22/12): `src/agua.ts` (o que há em cada sala em `aguasDaSala`; tudo se mexe na placa de vídeo, o laço só anda o relógio `agua.tempo`). Imagens: `agua-viva.png` (96 quadros da animação, `scripts/animacao-da-agua.py`) e `ondas.jpg` (`scripts/ondas-da-agua.py`); os modelos originais não estão no repositório (4 MB e 36 MB). `water.glb` (pingo, 20 MB) não foi usado.
- CONSTITUCIONAL CÍVICO (22/12): materiais em `src/pedraCivica.ts` (pedra medida em metros do mundo, não estica); em `GaleriaPorDentro`, `civ` e `K(antes, cívica)` só valem quando a galeria não é de Empresarial nem de Administrativo. Fotos das pedras (tiradas dos modelos do usuário): `scripts/pedra-civica.py` → `public/galerias/salas/civica/`. Leões: `leao(...)` em `detalhes`, `porLeoes` em `pedraCivica.ts`, modelo leve por `scripts/leao-civico.mjs`. À espera do usuário: colunas gregas e foto de Crema Marfil para o piso. Prévia: `docs/previa/constitucional-civico.jpg`.
- SALAS DE ADMINISTRATIVO (22/12): `src/salasNogueira.ts` (tema de cada aula em `TEMAS`, plantas, por onde se anda em `pisoNogueira`, lugares das obras em `lugaresNogueira`) e `src/malhaDeMadeira.ts` (peças de marcenaria numa malha só por material, com a luz pintada nos vértices). A sala é montada aos pedacinhos (`fila` + `respiro`), sem travar. Texturas: `scripts/nogueira-texturas.py` → `public/galerias/salas/nogueira/`. Mapas mentais ficam na chave `sala:adm-<sala>`. Ainda não há obras de Administrativo. Prévia: `docs/previa/salas-administrativo.jpg`; teste: `fundos-teste.html?administrativo=1&de=0&salas=8`. Falta conferir no PC do usuário.
- TRAVADAS DA GALERIA (22/12): a galeria era desmontada e refeita (com todas as salas anteriores) a cada troca de apostila. Agora mora em `src/components/GaleriaViva.tsx` (uma só, viva; cada `LeitorPdf` empresta a vaga). Andar não refaz nada (`aCaminho`); abrir outra aula por fora refaz. Só ficam acesas a sala atual e as vizinhas; `preparar(i)` em `GaleriaPorDentro` carrega fotos, materiais, sombras e reflexo aos poucos antes de mostrar. Sombra parada: quem mexer em peça da sala precisa de `r.shadowMap.needsUpdate = true`. Medido só no navegador, sem placa de vídeo (andando 2 salas: 8 galerias → 1; pior parada na 1ª virada 2,5 s → 0,2 s). Falta confirmar no PC.
- MAPA MENTAL (22/12): câmera parada ao abrir/editar (`mostrar` em `GaleriaPorDentro` só vira a cabeça se a ideia sair da vista).
- VADE MECUM VIVO (22/12): `src/components/VadeVivo.tsx`; mora no `Leitor` e a apostila só empresta a vaga (como a galeria). Guarda a rolagem ao mudar de lugar. Fechar o quadro no X zera (volta à lista).
- PEIXES DE CONSTITUCIONAL (26/12): `src/peixes.ts` (rumo no processador, só no tanque à vista; corpo e cauda na placa de vídeo, com a animação do modelo gravada em `*-nado.png` por `scripts/peixes.mjs`). A água de baixo de cada sala ficou transparente só para o que nada logo abaixo; sem peixe, a cor é a mesma. Nove espécies; quem mora em cada tanque sai de `moradores()`; cada sala só baixa as suas.
- ESCOLHER OUTRA AULA (26/12): em qualquer dia, sábado também, a lista tem três botões (Intensivo II, Intensivo I, Complementares). A escolhida fica guardada em `aula.escolhida.<data>` e continua o dia todo, até ser concluída (`aulaDoDia` em `src/db.ts`).
- GALERIA QUE NÃO APARECIA AO LADO DA APOSTILA (26/12): se uma leitura do banco falhasse (números, curiosidades, julgados), a galeria sumia calada. Agora `Leitor.tsx` lê primeiro a aula, tenta de novo quando o banco está ocupado (`insistir`) e não depende dos extras.
- TRIBUTÁRIO, DUAS SALAS POR ANDAR (26/12): `sobeAte(i)` em `src/escadaNaRocha.ts` diz se a sala seguinte fica um andar acima ou ao lado; as portas falsas saíram (`vaos` só faz as duas de verdade) e as frestas do vão foram fechadas. Salas empilhadas: `doAndar` (GaleriaPorDentro) escolhe a do piso mais perto. NOME DA SALA fixo no alto (`.nome-da-sala`), o tema some em 7 s (`.tema-da-sala`).
- ARDÓSIA DAS SALAS 1 E 2 DE TRIBUTÁRIO (26/12): trocada pela `lascada.jpg` (a das Salas 9 e 10) e a Sala 1 ganhou o claro que o piso devolve às paredes (`LUZ` em `src/salasTributario.ts`).
- SALAS 1 E 2 DE CIVIL (26/12): "O Pátio da Nascente" (`src/salaCivil1.ts`, aula 1) e "Os Degraus da Capacidade" (`src/salaCivil2.ts`, aula 2), do Intensivo I, feitas pelo script e pela imagem do usuário (`docs/imagens-civil/`, `ferramentas/galeria/civil/salas/`). Lista em `src/salasCivil.ts`; peças comuns (água, vidro, passagem) em `src/salaCivilComum.ts`; plantas em `src/jardimCivil.ts`; texturas por `scripts/materiais-civil.py`. Uma passagem curta com portas de cobre liga as duas. Diferenças do script: teto da Sala 1 a 11,2 m (como na imagem, e não 13 m); a ponte da Sala 2 é só para ver, ainda não se sobe nela. Sala nova: entrar em `CIVIS` e ganhar o nome em `TITULO_CIVIL`. Testes: `src/salasCivil.test.ts`.
- NOMES DE CIVIL (26/12): propostos em `docs/nomes-civil.md` (25 do Intensivo I + 11 do II). Ainda não aplicados: esperam as salas e o aval do usuário.
- ESCADA COM VIDRO CURVO (22/12): peças em `src/guardaDaEscada.ts` (medidas em `GUARDA`); o metal é uma malha só por lance, para ficar leve. Prévia: `docs/previa/escada-vidro-curvo.png`.
- SALA 1 DE EMPRESARIAL (22/12): mureta do fundo tirada (peça e bloqueio de passagem).
- VADE MECUM ESTREITO (22/12): cabeçalho da lei se ajusta à largura do quadro (abaixo de 700 px os botões ficam só com o ícone).
- TELA EM TRÊS PARTES (22/12): contas em `src/divisoes.ts`; barras `BarraDeDividir` e `grade`/`lugar` em `TelaDividida.tsx`; guardado em localStorage `leitor.divisoes`. Os quadros abertos (`paineis`) agora moram no `Leitor`. Prévia: `docs/previa/tela-em-tres.png`.
- TAMANHO DE CADA IDEIA (22/12): `No.k` (0,5 a 2; sem nada = 1), `comTamanho` em `src/mapaMental.ts`; a fonte sai de `fonteDe(nivel, k)`.
- SETA ENTRE MAPAS (22/12): `Seta.mapa` = mapa de chegada; guardada no mapa de onde sai. Desenho em `setaEntreMapas` (`src/mapaNaParede.ts`), refeita por `fazerSetas` em `GaleriaPorDentro`. Só dentro da mesma sala. Prévia: `docs/previa/seta-entre-mapas.png`.
- MAPA MENTAL, mais (22/12): arrastar sem abrir (tema = mapa todo; ramo = ele e os de dentro), balões (`No.b`) e setas entre ideias (`MapaMental.setas`). Campos novos são opcionais: mapa antigo abre igual e não é regravado.
- MAPA MENTAL NA PAREDE (22/12): botão "Mapa mental" → clique na parede → escreve NA PRÓPRIA PAREDE, com a apostila ao lado (sem outra tela). `src/components/EditorDoMapa.tsx`: campo de texto invisível, teclado e barra; `PapelDoMapa` em `src/mapaNaParede.ts` pinta o mapa, o cursor e a seleção na parede; `GaleriaPorDentro` cuida do mouse (`ideiaNoMouse`, `segura`). Árvore e arranjo em `src/mapaMental.ts`. Preferência `galeria.mapas` (por aula: `sala:<item_id>`). Testado só no navegador (sala reta "onda" e curva "rotunda"). Prévia: `docs/previa/mapa-mental-na-parede.png`.
- MAIS ADESIVOS (22/12): 2.879 no banco (3,7 MB, só lido quando precisa). Aba "Matérias" com as 17 matérias (figuras + palavras). Listas para editar: `scripts/adesivos-extras.txt` (figuras), `scripts/adesivos-extras.py` (marcas e palavras gerais), `scripts/adesivos-materias.py` (cada matéria); depois rodar `scripts/adesivos.py`. Licenças em `public/adesivos/LICENCA.txt`. UM SOBRE O OUTRO: a ordem da lista é a camada (`mudarCamada`); o último colado ou movido fica por cima; botões frente/trás. Testado só no navegador.
- Painel "Adesivos" aberto (22/12): caixas e números não reagem ao mouse (`colando`, em `ObraEm3D.tsx`); fechou, voltam.
- QUADROS DOS NÚMEROS (22/12): `src/lugarDosQuadros.ts` decide lado, largura e altura (um para cada lado, sem sobrepor), usado na galeria e na obra aberta. Quadro fora de uso não recebe clique (dá para pegar o adesivo embaixo); acorda com o mouse no número e dorme 1,2 s depois, menos escrevendo. Tirado o aviso "Arraste para girar". Testado só no navegador. Prévia: `docs/previa/quadros-um-de-cada-lado.png`.
- ADESIVOS NA OBRA (21/12): `src/adesivos.ts` (banco, busca, plano 3D preso à peça, ponto de colagem), `src/components/AdesivosNaObra.tsx` (colar, mover, tamanho, giro, tirar) e `PainelAdesivos.tsx`. Banco com 1.576 figuras em `public/adesivos/adesivos.json`, montado por `scripts/adesivos.py` (Fluent Emoji, MIT + nomes do Unicode CLDR). Preferência `obra.adesivos`. Também: quadro de número em uso passa na frente dos outros. Testado só no navegador, falta conferir no PC. Prévia: `docs/previa/adesivos-na-obra.png`.
- Feito: molduras automáticas (`src/molduras.ts`, 11 modelos em `public/galerias/molduras/`), fundo na cor da moldura, cavalete na tela cheia com a trava encostando no topo (`public/galerias/cavaletes/`), números e caixas na tela cheia, arrastar números (obra e apostila, salva sozinho), cor por obra (12 cores), caixa do número 400 px, botão "Tags" removido do Leitor. Prévia: `docs/previa/cavalete-moldura.jpg`.
- Feito: 9 salas novas de Empresarial (`src/salasForma.ts`), na ordem dos renders: elipse, rotunda, recortes (imagens 3 e 7 eram a mesma sala), octógono, espiral, crescente, bloco, trevo, triângulo. `SALAS_EMPRESARIAL` = onda + essas 9. Cada sala: planta própria, claraboia no formato do render com DOMO de céu (`public/galerias/salas/domos/`, a parte de baixo da imagem é o zênite), sanca quente, janelas/pátios onde o render tem.
- Feito: ESCADA no chão no fim de cada sala de Empresarial → corredor curto por baixo → escada que sobe na sala seguinte (em linha reta). A câmera desce e sobe (`alturaDaEscada`). Domo também na claraboia em S da onda. Prévia: `docs/previa/salas-empresarial.jpg`. Teste: `fundos-teste.html?salas=2&empresarial=1&de=K`.
- ORDEM (pedido do usuário): Empresarial = Intensivo I aulas 1–8 (elipse, rotunda, recortes, octógono, espiral, crescente, bloco, trevo) e depois Intensivo II aula 1 = ONDA (com Os Síndicos); Intensivo II aula 2 = triângulo. `salaEmpresarial(curso, aula)`; o Leitor junta Intensivo I + II numa galeria só (`aulasEmpresarial`). Direito Econômico fica sem galeria. Teste: `fundos-teste.html?salas=2&empresarial=1&de=7&obras=1&obrasEm=1&atual=1&galeria=empresarial-2`.
- Ao abrir cada apostila, a galeria abre DIRETO na sala dela (salas com escada na entrada: a câmera já começa em cima, no piso). Domos agora são meia esfera acima do poço (antes vazavam nas salas seguintes). Recortes: janela do chão ao teto no fundo do nicho, com céu de nuvens atrás (o usuário gostou). Fotos na ordem: `docs/previa/salas-empresarial-ordem.jpg`.
- Essas salas são SÓ de Empresarial. Empresarial hoje tem uma obra só (Os Síndicos), na parede da sala "onda" (paredes retas): nada a mudar. Só quando vierem obras para as salas curvas, decidir com o usuário onde ficam.

# Passagem — Pavilhão II (30/11)

- Feito: pinturas recompostas com fotos de alta (Primavera, Verão, Outono, Inverno, Cibele) via `ferramentas/galeria/pinturas_compor.py`; `primavera.sh` e `outono.sh` refazem as duas.
- Feito: medalhões de Fevereiro, Abril e Maio de frente; pescoço da Fama direita do Outono; `galeria-v4.blend` remontado com as pinturas.
- **Bake concluído** em 01/12 (2h48). O `.glb` foi gerado no PC e enviado (commit 6f9afad, 95,7 MB), mas **não passou na conferência** e o anterior voltou para `public/galerias/` (o novo segue no histórico, commit 6f9afad).
  - Ganhou: cornija 3D nas quatro paredes, esculturas do teto, grades e faixa de relevo, vitrine da Mãe-Pátria, mais spots.
  - **Perdeu**: a Liberdade de Delacroix com a moldura (`sculpture.200.tela/.moldura`), `sculpture.800.tela`, os refletores PAR do chão (`portal_refletor_2/3`), `spot_quadro_0-2`, `portal_teto_apollon_fundo` e a tampa do corte. Provável causa: o `galeria-v4.blend` foi assado sem `extras.py`/`anexo.py` e sem `troca.mjs`/`tampa.mjs` (ver `parte.sh`).
  - Defeitos visíveis: cornija em preto e branco (sem o dourado), paredes e piso escuros no fim norte da sala.
  - Fotos lado a lado (anterior × novo) foram tiradas na nuvem com three.js; repetir com `ferramentas/galeria/galerias.html` no PC.
  - 01/12 (nuvem, com bpy 5.3 via pip): vistoria de buracos em `ferramentas/galeria/buracos/`; cornija dourada corrigida por `gt/cornija_fosca.mjs` (a cor procedural se perdia); refletor LED branco de 5 cm em `public/modelos/iluminacao/refletor-led/`; Liberdade + 19 refletores escondidos na cornija em `public/modelos/obras/pavilhao-2/acrescimos-pav2.glb`. Usuário escolheu refletores **escondidos em cima da cornija**, luz fraca. Próximo bake: rodar antes `ferramentas/galeria/refletores/aplicar_no_blend.py` (ver `PROXIMO-GLB.md`).
- Próximo passo: quando existir `acervo/galerias/constitucional/trabalho/bake/galeria.glb`, seguir `ferramentas/galeria/PROXIMO-GLB.md` (unlit, comprime, luzes, reduz, texmax, partes do visor, push).
- Incompleto: conferir no 3D a cornija encostando reta no corte do teto; canto preto à direita do painel de Maio; grades A/B/C, faixa de losangos, demais medalhões, quinas sul, painel branco oeste.
- Decisões do usuário: foto sempre cobre até a moldura; encaixe pela geometria e continuidade dos padrões (sem degraus/duplicações); mármores num tom só; uma fonte por parte; mostrar as duas vistas lado a lado; mostrar obra por obra antes de aplicar.

## Novo rumo (01/12): Prumo
- O app passa a se chamar **Prumo** (ex-Prumo) e vira assistente de vida + estudo para TDAH. O Painel da Controladoria (artefato) é só do trabalho na prefeitura.
- Rotina do usuário: acorda 8h30 e toma o remédio do TDAH (Venvanse e Atentah); trabalha 12h–16h nos dias úteis; estudo da manhã nos dias úteis 9h–11h30 (migração 139, escada de carga cresce à noite).
- Prévia aprovada em ideia, visual v2 (inspirado em Structured, Tiimo e Things 3): `docs/prototipos/hoje-tdah.html` → https://claude.ai/artifact/6tTFjXvYT1whdYn966BXB1
- Feito: migração 138 (`vida_*`: caixa de entrada, contas recorrentes, compromissos, tarefas com passos, rotina, constância; prefs `vida.trabalho`, `vida.parar`, `vida.meta_foco`), `src/vida.ts` (regras + leitura da caixa de entrada) com testes, `src/vidaDb.ts`.
- A fazer (nesta ordem): telas React no visual da prévia — Hoje (Agora + linha do tempo + widgets), Vida (contas, compromissos, tarefas, rotina, triagem), modo foco, caixa rápida Ctrl+Espaço; renomear a marca para Prumo **sem mudar** `identifier` (br.verlex.app) nem `verlex.db` (são a pasta de dados do usuário).
- Não testado no app real (a nuvem não roda o Tauri): conferir no PC com `npm run tauri dev`.

- **Mensagem para o Claude do PC (01/12):** `docs/PARA-O-CLAUDE-DO-PC.md` — teto do bake provavelmente anterior às correções de furos; refletores nos lugares dos originais (`refletores_originais.py`); cornija no tom do dourado do teto; Liberdade de volta.

## Como trabalhamos
- Revezamento conforme os créditos: **um Claude por vez**, na `main` (desde 18/12; o ao-vivo puxa da `main`).
- Ao começar: conferir se não há trabalho local pendente, buscar a versão mais recente e ler `docs/PROJETO.md` e este arquivo.
- A cada etapa: atualizar este arquivo, commit e push, sem force push. Não esperar o crédito acabar.
- **Na nuvem:** código, textos, questões e jogos.
- Nuvem: `lfs.github.com` liberado também no ambiente "Default" (01/12); arquivos grandes (LFS) funcionam nos dois.
- 01/12: `cornija-ovulos.jpg` e `cornija-tile.jpg` passaram para o LFS (mesmo conteúdo). No PC, se aparecerem alteradas após o pull, rodar `git lfs pull`.
- **Só no PC:** modelagem, bake, `.glb` e texturas. A pasta `acervo/` não vai para o GitHub.

## Regras das galerias (ver também `public/galerias/REGRAS.md`)
- Prumo é um game de galerias de arte por matéria; a cidade é o mapa. Para avançar de galeria: nossos jogos + questões reais de concurso da matéria.
- Escultura, relevo e ornamento sempre em 3D; foto só como textura sobre volume. O que faltar no escaneamento é modelado em relevo pelas fotos.
- Ornamento repetido: uma só fonte em toda a galeria.
- Grade de flor-de-lis minúscula, como no original; não ampliar padrões para ficarem legíveis.
- Cada escultura numa cor só.
- Pavilhão II: terminar a sala inteira, fazendo as correções necessárias, sem pressa.

## Personagem e jogos
- 3ª pessoa ao andar; 1ª pessoa nas atividades.
- Para jogar: sentar, pôr os óculos VR e abrir uma janela com os nossos jogos da matéria.
- Usar as animações Mixamo quando couberem (originais só no PC). Trocar o personagem base, que é avatar de pessoa real, antes de publicar.

## Cronograma do Sucesso (12 meses)
- Início em 19/11/2026; editais TJMG + TJBA (união).
- Se não couber uma aula por dia, a baixa incidência fica por último.
- Simulado (chefão) no 1º sábado de cada mês.

## 01/12 (PC): conferência do teto
- `conferir_teto.py` rodado no PC → `ferramentas/galeria/conferencia/RELATORIO-TETO.md`.
- **Nenhum .blend do PC tem os furos tampados**: os únicos com o teto (`trabalho/galeria-v4.blend`, 30/11 22:13, e `trabalho/bake/assado.blend`) têm os mesmos 50 furos (27 grandes) do .glb de 01/12. Os outros .blend são só a cornija ou a galeria sem o teto.
- O que tampava os furos no .glb publicado era a peça `portal_teto_apollon_fundo` (e `tampa_corte`), feita na sessão da nuvem; ela não existe em nenhum .blend do PC. Próximo passo: recriar o fundo/tampa no `galeria-v4.blend` (aguardando decisão do usuário). Bake não rodado.

## 01/12 (PC): Furo 1 — decisão do usuário
- **Não recriar** `portal_teto_apollon_fundo` (retirado de propósito em 26/11). Furos resolvidos um por um, com aprovação do usuário a cada um.
- **Furo 1** (oeste, y ≈ 1,69, sob o medalhão de Junho, 124 × 32 cm): o usuário escolheu fechar **como no Louvre**. A versão 1 da nuvem (`buracos/furo01/antes-depois-v1.jpg`, placa marrom manchada) foi recusada.
- Como é no Louvre (foto `public/modelos/obras/pavilhao-2/cornija/Medalhão_junho_Galeria_de_Apolo_Gervaise_Jacques.jpg`, faixa nas linhas ~380–500): embaixo do painel escuro do medalhão, a plaquinha JVNIVS (verde, moldura dourada) encostada no pé do painel; abaixo, um degrau marfim liso (~14 cm), uma fileira de contas douradas (~9 cm) e então a cornija. Escala aproximada da foto: 1 px ≈ 4,7 mm.
- **Furo 1, versão 2 (nuvem, 01/12) — aguardando aprovação do usuário:** `buracos/furo01/textura.py` refeito como no Louvre (pé do painel escuro, plaquinha JVNIVS 18 × 7,5 cm centrada em y = 1,56, degrau marfim 5,5 cm e contas 3,2 cm tirados da foto, repetidos sem emenda; relevo: plaquinha +8 mm, degrau +10 mm com chanfro, contas em meia-esfera). `buracos/peca_furo.py` agora sem caminhos fixos: `blender -b <galeria-v4.blend> -P ferramentas/galeria/buracos/peca_furo.py -- --furo 1 [--salvar]` (ou `--fonte <.blend/.glb>`); gera `furo01/portal_furo01.glb` e, com `--salvar`, grava a peça no .blend como `...-furos.blend`. Na nuvem a peça foi gerada sobre o teto do .glb de 01/12 (mesmos 50 furos do galeria-v4.blend). Antes × depois: `buracos/furo01/antes-depois-v2.jpg`. **v3 (pedido do usuário):** galos e flores pintados em boa qualidade no painel, recortados da foto em alta `vao-cancer-painel-grades-hd.jpg` (galo da esquerda de Junho, ~0,43 mm/px, tom acertado pela foto de Junho); o da direita é o mesmo galo espelhado (não há foto em alta dele) — `buracos/furo01/antes-depois-v3.jpg`. **v4:** sem a fileira de contas (parecia cornija dupla em cima da cornija 3D, que já tem os óvulos; entre as duas fica a beirada escaneada onde os cativos se apoiam, que corre a sala toda); o marrom liso (parecia buraco) virou o fundo escuro no tom da pintura em alta, com um bloco único de folhagem + flores + galo de cada lado do medalhão (o da direita espelhado) — `buracos/furo01/antes-depois-v4.jpg`. Teste magenta: Furo 1 fechado; o magenta que resta nas vistas é de outros furos.
- **Furo 1 v5 — MÉTODO DE COLAGEM (pedido do usuário, usar nos próximos furos):** vista frontal sem perspectiva do teto em volta do furo (`buracos/vista_frontal.py`, 1 px = 1 mm, furo transparente) → a foto do Louvre é encaixada em cima por pontos em comum (SIFT + homografia) → preenche o furo → cor, brilho e temperatura igualados ao escaneamento num anel de 6 cm (Lab, média/desvio) → recorte do furo vira `textura.jpg`. Peça 4,5 cm à frente do escaneamento (na frente da faixa de acanto e da faixa cinza). **Descoberta: o medalhão do Furo 1 é o de MAIO (MAIVS)**, não Junho — só a foto de Maio encaixou (120 pontos). Regra nova do usuário: no teto do Pavilhão II pode ser pintura/foto (ver REGRAS.md), mantendo o que já está em 3D. `buracos/furo01/antes-depois-v5.jpg`, `colagem-frontal.jpg`.
- **Cornija sobe até as contas (usuário: "essa parte todinha é onde a cornija entra"):** `ferramentas/galeria/cornija_sobe/cornija_sobe.py` apaga do escaneamento a faixa rasgada abaixo da fileira de contas (z < 3,035, junto às paredes), sobe as 214 peças `portal_cornija*` 15,6 cm e o alto das paredes `pav2_mar_*`/`pav2_par_*` junto. Testado na nuvem (`cornija_sobe/2026-12-01-antes-depois.jpg`). **Correção do usuário:** a fileira de ovais no alto da nossa cornija JÁ SÃO as contas do Louvre; por isso a cornija sobe 21,1 cm (ZC = 3,09) para essa fileira ocupar o lugar das contas do escaneamento, que são apagadas junto com a faixa rasgada. Sem fileira extra (`CONTAS_EXTRA=1` só se pedir). `cornija_sobe/2026-12-01-contas.jpg`. A peça do Furo 1 precisa ser cortada em z ≥ 3,09 (a parte de baixo agora fica dentro da cornija).
- **Putti em alta (01/12):** foto em alta projetada sobre o 3D (forma mantida) — `ferramentas/galeria/fotos_em_alta/` (putti de GEMINI e CANCER feitos). Próximo: o putto da esquerda do Furo 1 e outros trechos embaçados.  (a parte de baixo agora fica dentro da cornija). Falta: vão preto acima das portas de vidro (não subiram) e confirmar a altura nos dois lados da sala no PC. Só passar ao Furo 2 com aprovação; bake só quando o usuário mandar.

## 02/12/2026 — Prumo focado em revisões (G7 cobre questões)
- Usuário: estudo começa às 9h; o Prumo é para **revisões**. O G7 agora tem banco de questões, simulados, caderno de erros, informativos e roteiro.
- `src/App.tsx`: aba "Programação" virou **"Revisões de hoje"** (primeira e padrão). Abas Questões, Jurisprudência, Editais e Curiosidades ficam **escondidas** (`NO_G7`), sem apagar nada; "Mostrar mais" traz de volta. Botão **"Abrir o G7"** no menu.
- Apostilas do curso: `prumo/apostilas/` na main (449 PDFs, 15 disciplinas). Ideia seguinte: cartão de revisão a partir de cada erro do G7, com a regra tirada da apostila da aula.

## 03/12/2026 — Caderno de erros do G7 (revisão 1/7/30 dias)
- Migração **140_erros_g7.sql** (tabela `erros_g7`), registrada em `lib.rs`.
- `src/erros.ts` (+ `erros.test.ts`, 5 testes): lembrou → 1 → 7 → 30 dias → fixado; esqueceu → volta e revê amanhã; máx. 5 cartões novos/dia; só "não sabia a regra" vira cartão (desatenção/chute ficam só anotados).
- `src/errosDb.ts` e `src/components/CadernoErros.tsx`: no topo de "Revisões de hoje" — "Hoje: revisar X cartões", cronômetro de 35 min, frente → vira → Lembrei/Esqueci, botão "Anotar erro".
- Conferir no PC: `cargo check`/`tauri dev` (aqui na nuvem faltam as bibliotecas GTK; tsc e 110 testes passam).

## 03/12/2026 — Ritmo até o fim do G7 e programação ajustada ao portal
- Levantamento do portal do G7 (02/12): acesso até **25/05/2027**; 41 de 986 vídeos vistos (~4%); faltam ~193 h (Intensivo II) + ~150 h (Complementares, parcial).
- Migração **141**: marca como estudadas (Data Zero hoje, 1ª revisão amanhã) Penal I e II, Proc. Civil I, Constitucional IV (Intensivo II) e Defesa do Patrimônio Público 1–3 (= Improbidade I–III do G7), só se ainda sem Data Zero; inclui aulas novas Proc. Civil 12, Proc. Penal 13 e 14, Eleitoral 3 e 4 (títulos a conferir; Agrário não existe como matéria no Prumo); grava `g7.ritmo`.
- `src/ritmo.ts` (+4 testes) e `components/RitmoG7.tsx`: faixa no topo de "Revisões de hoje" com a meta de horas por semana (em 1,5x), semanas restantes e adiantado/atrasado; botão para atualizar as horas que faltam (copiar do G7).
- Todas as migrações aplicadas em SQLite limpo sem erro; tsc ok; 114 testes.
- Migração **142**: matéria **Direito Agrário** (fragrância Vetiver) com as 4 aulas do G7 (curso "Direito Agrário"; títulos a conferir). Não está nos editais TJMG/TJBA, então `prioridadeComplementar` = 99 e ela não entra sozinha na aula do dia (regra de `agenda.ts`).
- Migração **143**: aulas do G7 que faltavam — Constitucional 12–15 e Proc. Civil 11 (Intensivo II), Ambiental 8, Eleitoral 1–2, Pessoa com Deficiência e Pessoa Idosa (cursos de Direitos Humanos). Trabalho e Processo do Trabalho ficam fora por decisão do usuário. Confirmado pelo usuário: Improbidade (Intensivo II do G7) e Defesa do Patrimônio Público são o mesmo conteúdo — no Prumo fica um só curso de 7 aulas.
- Migração **144**: títulos de Constitucional 13 e 15 e Proc. Civil 12 (Intensivo II). PDFs (roteiros e slides) em `prumo/apostilas/` neste ramo — anexar no app pela aula.

## 03/12/2026 — Nome Prumo e tela "Dia a dia"
- App renomeado para **Prumo** (logo de fio de prumo, título, textos). Identificador `br.verlex.app` e banco `verlex.db` mantidos para não perder dados.
- Nova aba **Dia a dia** (primeira do menu): anotar em uma linha (vira tarefa, compromisso ou conta), rotina com check, compromissos de hoje/amanhã (com hora de sair), tarefas de hoje com passos, contas dos próximos 10 dias (Paguei), caixa de entrada e sequência de dias. Prévia: docs/prototipos/previa-dia-a-dia.png.
- 03/12: tiradas do menu (o G7 já oferece): Editais, Questões comentadas, Jurisprudência e Curiosidades; botão "Mostrar mais" removido. Código e dados ficam (lista NO_G7 em src/App.tsx) — para reativar, tirar o id da lista.
- 03/12: jogo "Número ↔ tese" tirado da Arena e do sorteio da revisão (arquivo NumeroTese.tsx mantido).
- 03/12: Palácio da memória como método principal: aba renomeada ("Palácio da memória") e selo "Método principal" no card; demais jogos continuam como apoio.
- 03/12: Palácio da memória diário (30 min, 11h–11h30) com as aulas da revisão do dia: cartão PalacioDoDia em "Revisões de hoje" (abre a Cidade só com essas aulas; Arena ganhou prop `inicial`) e item na Rotina (migração 145).
- 03/12: caminhada tirada da Rotina (migração 146). Prévias: previa-palacio-do-dia.png, previa-rotina.png.
- 03/12: Biblioteca fora do menu; apostilas ligadas sozinhas ao abrir (1x/dia): comando Rust `listar_apostilas` (padrão %USERPROFILE%\magistratura\prumo\apostilas, ou pref `apostilas.pasta`) + src/apostilasAuto.ts (curso pelo nome do arquivo ou único curso com a aula). scripts/ao-vivo.bat: tauri dev + git pull a cada 30 s para o usuário ver as mudanças ao vivo.
- 03/12: novo horário (migração 147): erros 9h, aula G7 9h20 (5 blocos), anotar 11h30, trabalho 12h, revisões 18h, palácio 19h (cartão PalacioDoDia 19h–19h30), tarefas da casa 19h30, telas 22h30.
- 03/12: tempo livre 16h–18h (leituras etc.) na Rotina (migração 148).
- 03/12: contador de blocos da aula (BlocosAula, topo de Revisões de hoje): 5 blocos de 20 min + pausa de 5, salva por dia em pref `aula.blocos.AAAA-MM-DD`, registra 20 min de foco por bloco; mínimo de 2 em dia ruim.
- 03/12: "Casa hoje" no Dia a dia (src/casa.ts casaDoDia + testes): tarefa do dia da semana, quinzenal em semanas ISO pares, no 1º sábado do mês as mensais (trimestrais em jan/abr/jul/out, anuais em jan). Marcas por dia em pref `casa.AAAA-MM-DD`.
- 03/12: aula em 1x (migração 149): blocos de 30 min com pausa de 3 (BlocosAula), aula 9h–11h45, anotar 11h45–12h, caderno de erros junto das revisões às 18h; g7.ritmo velocidade=1.
- 03/12: palácio sabe o que está pronto (src/palacio.ts PRONTOS: só Constitucional Int. I aula 1, 3 pavilhões). Cidade: lofts não prontos mostram "Em construção". PalacioDoDia separa prontas × a construir; MapaPalacio (topo da aba Palácio) lista prontos e a fila de construção (aulas vistas/em revisão, pela próxima revisão). Ao montar pavilhão novo: acrescentar em PRONTOS.
- 03/12: Cidade com botões + e − de zoom (canto superior direito) e alcance maior da roda do mouse (25 a 1000).
- 04/12: acesso ao G7 estendido até 30/11/2027 (migração 150, g7.ritmo.fim).
- 04/12: Intensivo I em ciclo fixo (migração 151, tabela ciclo_fixo; src/ciclo.ts, src/cicloDb.ts): fila em rodízio pela aula 1 de cada matéria; 7/30/60/90/180 dias (lembrei pouco repete o intervalo; na 1ª, volta em 3 dias); cota em pref `ciclo.cota` (1 por dia útil, 6 em ter/qui). Essas aulas saem da fila do SM-2 (filaDoDia, contarAgendadas, carga). Cartão CicloIntensivoI e RevisaoGuiada (escrever no papel 10 min → conferir 10 min → o que esqueci vira cartão do Caderno de erros e fica em pref `palacio.reforco.<item>` → lembrei bem/pouco). BlocosAula some em ter/qui e fim de semana.
- 04/12: Complementares na semana (migração 152): tira Penal Militar, PPM e Internacional Privado da programação (apaga só a linha em sm2_estado das inéditas); ritmo 398 h; pref `aula.semana` define o curso da manhã (seg/sex Intensivo II, qua/dom Complementares); BlocosAula some nos outros dias. Sábado: simulado.
- 04/12: sábado com aula do Intensivo II (migração 153); simulado à tarde. Previsão de término das aulas: ~15/07/2027.
- 04/12: fila de construção do palácio desde o início: mesma ordem do rodízio do Intensivo I (ciclo_fixo.ordem), depois o Intensivo II.

## Palácio: aula em construção + Complementares na fila
- `src/palacio.ts`: `PartePronta.completa`; Constitucional I aula 1 = em construção (visitável, mas segue na fila). `emConstrucao()`.
- `MapaPalacio`: fila inclui aula 1 das Complementares em rodízio após o Intensivo I; rótulos "pronta"/"em construção".

## Roteiros do palácio: todas as aulas
- Os 446 .txt das apostilas/slides (antes no repo `guilhermesofe/apostilas`) agora ficam em `prumo/apostilas-texto/` (20/12).
- `docs/palacio/rascunhos/<matéria>/*.md`: 223 roteiros automáticos (sumário + títulos/subtítulos por bloco, na ordem do texto). Gerados por script (títulos curtos, numeração 1) / 1.1. / a) / I)). Revisar à mão na ordem da fila antes de cada obra; revisados ficam em `docs/palacio/*.md`.
- Revisado à mão: Constitucional I aula 1; Constitucional II aula 4.

## Obra da noite + instalador
- `ObraDaNoite` (aba Hoje): 1ª aula da fila de construção, botão "Ver roteiro" (lê `docs/palacio` via `import.meta.glob`, revisado > rascunho — `src/roteiros.ts`), avisos 21h20/21h30. Fila extraída para `src/palacioDb.ts`.
- Migração 154: rotina "Obra do palácio" 20h30.
- `.github/workflows/instalador-windows.yml`: gera o instalador (.exe/.msi) a cada push no ramo. `scripts/instalar.bat`: compila e instala no PC (NSIS silencioso).

## Obra item a item
- `itensDaObra(md)` (src/roteiros.ts): roteiro → lista de itens na ordem da apostila (revisado: cada "N. subtópico" sob "###"; rascunho: títulos e subtítulos de "Na ordem do texto").
- `ObraDaNoite`: mostra 1 item por vez ("Construa agora · item X de N"), Anterior / Terminei, próximo; posição salva em `palacio.obra.<matéria>|<curso>|<aula>`. Prévia: docs/previa/previa-obra-*.png.

## Relógio + cronômetro no cabeçalho
- Cronômetro flutuante (TempoDeTela) removido do App (arquivo mantido).
- `RelogioTimer` no cabeçalho: hora de Brasília (America/Sao_Paulo) e cronômetro de N minutos (pausar, cancelar, bipe + "Tempo!" no fim). Prévias: docs/previa/previa-relogio-*.png.

## Correção: "migration 137 was previously applied but has been modified"
- Causa: checksum da migração diferente do gravado no banco (quebra de linha CRLF×LF entre a build do PC e a do instalador). O plugin SQL recusa abrir → app inteiro vazio.
- `src-tauri/src/reparo.rs`: no `setup`, antes de qualquer `load`, atualiza `_sqlx_migrations.checksum` (SHA-384) para o conteúdo atual de cada migração já aplicada (procura `verlex.db` em app_config_dir e app_data_dir). Nada é reexecutado. Teste unitário no próprio arquivo.
- `.gitattributes`: `*.sql text eol=lf`.

## Prova escrita + aba Treino removida
- Aba "Treino escrito e oral" saiu do menu (componente `TreinoComSentenca` mantido em App.tsx, exportado).
- Jogo `ProvaEscrita` (src/components/jogos/ProvaEscrita.tsx, lógica em src/provaEscrita.ts): sorteia aula vista (Intensivo I, data_zero ou revisão) com roteiro; tópico com 2+ subtópicos vira questão; 10/15/20/30 min; mínimo 120 palavras; sem colar; espelho = subtópicos (pré-marca por palavras-chave); nota; até 3 pontos faltantes viram cartões no caderno de erros. Aparece mesmo sem material dos outros jogos.
- Migração 155: rotina "Prova escrita" 17h30.

## Menu enxuto
- Escondidas (NO_G7, nada apagado): Meta do Dia, Cadastrar, Matérias e gatilhos, Sites e contas. Menu: Dia a dia, Revisões de hoje, Palácio da memória.

## Prova do dia
- `ProvaDoDia` em Revisões de hoje (após BlocosAula): abre a ProvaEscrita ali mesmo; guarda `prova.feita.DATA` com as estrelas. Botão em destaque 17h30–18h. Continua também nos jogos.

## Constitucional I aula 1: o que falta na galeria
- `docs/palacio/constitucional-intensivo-i-aula-01.md` agora lista só o que falta (34 itens: números novos em Moisés, Magna Charta, EUA, Delacroix, Lyon; 2 obras novas no Pav. III: A Justiça de Ceschiatti e a CF/88). Roteiro completo renomeado para `roteiro-completo-constitucional-i-aula-01.md` (não casa com a busca, de propósito). A Obra da noite usa a lista do que falta.

## Metodologia (docs/METODOLOGIA.md)
- Simulado misturado (jogos/SimuladoMisturado.tsx: 5 ProvaEscrita de matérias diferentes, 40 palavras, 5 min).
- ProvaEscrita: props minPalavras/minutosPadrao/evitar/rotulo/onQuestao; nota < 6 agenda o tema para voltar em 7 dias (pref `prova.volta`, prioridade no sorteio).
- PreTeste (no cartão da aula, antes do bloco 1): 3 tópicos da próxima aula não vista do curso do dia; pref `preteste.DATA`.
- Migração 156: rotina movimento 08h50 e dormir 23h.

## Rotina
- Migração 157: sem "Mexer o corpo"; dormir 00h. rotinaDoDia ordena madrugada (< 05h) no fim.

- Dosimetria saiu da lista de jogos (código mantido); sorteio sem material cai na Prova escrita.

## Modo guiado (menos escolhas)
- `src/ordens.ts` ordemDoMomento(min, diaSemana, temAula) → foco + ordem no imperativo (testes). `AgoraFaca` no topo de Revisões de hoje: mostra a ordem e só o cartão do foco; "Ver o dia inteiro" mostra tudo.
- Arena: "Jogo de hoje" (rodízio diário) com um botão; "ver todos os jogos" esconde o resto.

## Modo ordem
- Menu lateral escondido (botão "Menu"; "← Voltar para o agora" fora da aba Hoje).
- AgoraFaca recebe `passos` por foco (lista de etapas; cada etapa recebe `proximo`). Revisões: CicloIntensivoI `auto` abre a próxima aula sozinho (fechar no X pausa) e, sem aulas, passa ao Caderno de erros. Prova: ProvaDoDia `direto` já abre a prova. Casa: CasaHoje (exportado de DiaADia) inline.

## Prova escrita: correção mais rigorosa + português
- `src/provaEscrita.ts`: `cobertura(texto, ponto)` usa radical de 5 letras (limitar = limitação), números contam em dobro; ponto só pré-marca com 60%. Mostra "faltou dizer: …" em cada ponto.
- `src/portugues.ts` (novo, offline): `revisarPortugues` (haver, a nível de, onde, crase, implicar em, acentos de termos jurídicos, art., maiúsculas de diplomas, informalidade, frase longa, ponto final) e `descontoPortugues` (−0,1 por aviso, até −1). Testes em `portugues.test.ts`.
- Prévia: `docs/previa/previa-correcao-portugues.png`.

## Correção "quase IA" da prova escrita (offline)
- Ortografia real: `src-tauri/src/ortografia.rs` (crate `spellbook`, dicionário VERO pt-BR em `src-tauri/dic/`, LGPLv3/MPL), comando `ortografia`; front em `src/ortografia.ts` (ignora latim, siglas e nomes próprios). Teste Rust feito em crate avulsa (cargo check local falha por gdk-sys); CI do Windows compila.
- `src/provaEscrita.ts`: sinônimos jurídicos (iuris tantum = relativa, Supremo = STF…), `contradiz` (negação do que o espelho afirma), lista de autores conta com 2 citados.
- `src/parecer.ts`: parecer do examinador + 8 critérios de forma (introdução, artigo, jurisprudência, doutrina, parágrafos, conclusão, conectivos, repetição).
- `src/portugues.ts`: + "e" no lugar de "é", existir/haver, cujo o, há…atrás, comparativo duplo, concordância simples.
- Prévia: `docs/previa/previa-correcao-inteligente.png` (ortografia da prévia = saída real do Rust para o texto de teste).
- Número de processo (REsp 931.556/RS, ADI…) não é cobrado na cobertura: `semNumeroDeProcesso` em provaEscrita.ts.

## Lei seca na prova escrita (só número e ano)
- ProvaEscrita: botão "Consultar lei seca" abre `<VadeMecum embutido soNumero />` abaixo do texto e conta as consultas.
- `soNumero` faz a lista e o título mostrarem só número/ano (`numeroDaLei` em src/leis.ts, teste em numeroDaLei.test.ts). Fora da prova, o Vade-Mécum mostra os nomes normalmente.
- Prévia: docs/previa/previa-prova-lei-seca.png

## Palácio quebrado no instalador ("version ht… is not valid JSON")
- Arquivos 3D ficam no Git LFS; o checkout do CI não baixava LFS e o instalador levava ponteiros. Corrigido com `lfs: true` no workflow; ao-vivo.bat agora faz `git lfs pull`.

## Montar obras (quadro + preparador) — qualquer apostila
- `src/components/MontarObras.tsx` (aberto pelo botão "Montar obras" da Obra da noite): à esquerda, todos os itens da apostila (`lerRoteiroCompleto`: roteiro-completo, revisado ou rascunho); à direita, as obras (as da galeria já entram sozinhas + obras novas). Arrastar ou clicar item → clicar obra. Seletor no topo troca para qualquer aula.
- Cada obra: campo "Como vai ser" + Preparador (5 perguntas de loci em `PERGUNTAS`) + "Copiar pedido de ajuda para o Claude" (`pedidoParaClaude`).
- Salvo em preferência `palacio.montagem.<materia>|<curso>|<aula>`. Lógica e testes: `src/montagem.ts`, `montagem.test.ts`.
- Roteiro da Obra da noite agora aparece organizado por obra (`RoteiroOrganizado`), não em texto cru. Lista "ainda sem palácio" recolhida.
- Prévias: docs/previa/previa-montar-obras.png, previa-preparador.png
- Preparador: botão principal "Copiar para Gemini" (`pedidoParaGemini`: 3 obras reais conferidas, pontos de cada conceito, foto pronta para o Meshy); "Pedir ajuda ao Claude" ficou secundário.
- Aula do G7: botão G7 abre o site dentro do Prumo (`SiteEmbutido` exportado de TelaDividida, agora acompanha a rolagem da página).
- Migração 158: g7.ritmo.fim = 2028-03-22 (acesso dobrado).
- Migração 159: usuário preferiu manter 52 semanas; fim volta a 2027-11-30 (acesso real vai até 22/03/2028 = folga para revisar).
- Ritmo G7 adaptativo: `limite` (mig. 160 = 2028-03-22). Se atrasar, calcularRitmo empurra o prazo mantendo o ritmo planejado, até o limite; depois disso a semana sobe.
- G7 embutido: `src-tauri/src/video_solto.js` (initialization_script só no painel g7) deixa a janelinha de vídeo do G7 arrastável (alça '⠿ arraste') e põe o botão '⧉ Vídeo solto' (picture-in-picture). Testado em página simulada.
- Ordens com pendências (`comPendencias` em ordens.ts): aula do dia (< 5 blocos) vira a ordem a qualquer hora; depois, revisões pendentes do ciclo. Não substitui dormir, telas, manhã e trabalho. AgoraFaca relê as pendências a cada 30 s.

- G7 dentro do Prumo: botão "Salvar login do G7" na barra do modo aula (guarda no cofre do Windows; o painel é recriado e preenche e-mail/senha sozinho).

## Combinado: fotos da doutrina
O usuário manda fotos de cada página lida da doutrina (na 1ª foto diz livro e matéria).
Para cada página: gravar o conteúdo como ANOTAÇÃO (tabela anotacoes, tipo nota, com item_id do tópico correspondente da apostila; via migration nova), indicando livro e página; tirar os conceitos para o quadro
"Montar obras"; criar perguntas de revisão e de prova escrita; testar, commitar e dar push (o ao vivo atualiza).
Uso pessoal de estudo.
- Modo aula do G7: botão "Apostila ao lado" (escolhe PDF da biblioteca, lembrado em `aula.apostila`; abre o Leitor com o G7 no quadro ao lado). Ao recarregar a página, main.tsx fecha quadros de site presos.
- Doutrina: migration 161 = Bernardo Gonçalves p. 638 (notas em Constitucional Intensivo II aula 1 — cotas ADI 7.654 — e aula 4 — conceito de propriedade). Próximas páginas: 162, 163…
- Doutrina NA APOSTILA: anotação "📖 …" com linha final "🔎 trecho" vira nota_pdf na página do PDF onde o trecho aparece (Leitor, uma vez só). Toda nova página de doutrina deve trazer a linha 🔎.
- Login do G7 saiu da barra do modo aula: fica na aba do menu "Configurações (logins)" (antiga "Sites e contas", agora visível).
- Regra automática da doutrina por foto agora está no CLAUDE.md do repositório. Notas da apostila: maiores, abertas por padrão, expandem na margem esquerda ao lado do texto.
- Barra da apostila: saiu "Doutrina (N)" (as notas já aparecem na página) e "Abrir fora" quando não faz nada (modo aula, grafo).
- G7: botões "Só o vídeo" (so_player via eval; video_solto.js deixa o player em tela cheia no quadro) e "Flutuar" (VideoFlutuante em App: caixa arrastável/redimensionável, posição em localStorage video.caixa).
- Vade Mecum embutido: sem cabeçalho e sem capa; lista de leis ocupa o quadro e, escolhida a lei, só o texto com "← Todas as leis".

## 06/12 — G7 (nuvem)
- Cartão da aula do G7 mostra disciplina e aula (`proximaAulaNova` em `db.ts`; complementares pela ordem de importância da agenda; o pré-teste usa a mesma).
- Tirado o "Só o vídeo". Tela cheia do player fica só no quadro/flutuante (`tela_cheia_so_no_quadro` em `sites.rs`, Windows, `webview2-com`).
- Blocos da aula ficam na aula (`aula.blocos.item.<id>`): se não terminar, no dia seguinte continua de onde parou. 5 blocos = aula concluída (`concluirInedita`, Data Zero + 1ª revisão).
- `ao-vivo.bat` descarta o `Cargo.lock` alterado pela compilação antes de puxar (travava a atualização).
- Pré-teste: tópico só com número ("3.1") vira o texto do 1º item dele.
- Cartão da aula: botões G7 flutuante, Apostila, Vade Mecum, Dizer o Direito, Qconcursos. Painel do site reaberto rápido tenta de novo ("already exists").
- Cartão da aula: botão "← Voltar ao bloco N". Verificação geral no navegador (Tauri simulado + 163 migrações em SQLite): sem erros.
- G7 flutuante = janela própria sempre por cima (`video_fora`, rótulo g7-solto). Tela cheia do player de mentira em todos os frames (`tela_cheia.js`): sem piscar a janela.
- Ícone do app trocado pelo símbolo do Prumo (dourado em fundo escuro, `npx tauri icon`). Títulos de janela, mensagens e pasta de backup dizem Prumo (cofre de senhas segue "Prumo" para não perder logins).
- Prumo Celular (`celular/`): app Android (Tauri) com avisos da rotina agendados no sistema; APK gerado pelo GitHub Actions (`celular-android.yml`) e publicado na versão "celular". Etapa 2: sincronizar pelo Google Drive.
- Prumo Celular redesenhado (Newsreader + Instrument Sans, linha do tempo manhã/tarde/noite, modo Editar, tema escuro). CI do APK usa o Android SDK da máquina (setup-android travava nas licenças).
- (Substituído em 18/12: o ao-vivo puxa da `main`.)

- Rotina: remédio 9h, trabalho 13h–18h (decisão do usuário, 07/12). Aula 9h30–12h, estudo da noite a partir das 18h.

- 07/12: aula nova seg–sáb (migration 164: seg/qua/sex Intensivo II, ter/qui/sáb Complementares); 3 blocos de manhã (9h30–11h10) + 2 à noite (18h15–19h20); prova escrita 11h25; domingo = recuperar. ordens.ts, AgoraFaca (meta 3 blocos antes das 18h15), celular/rotina.ts.

## 07/12 — Etapa 2: sincronização PC ↔ celular
- Ponte Apps Script: docs/prumo-sync.gs (usuário implanta como App da Web; link …/exec?k=SENHA). Arquivo Drive: Prumo/prumo-sync.json {pc, celular}.
- PC: src/sync.ts (puro, testado), src/syncDb.ts, comando Rust sync::sync_drive (reqwest; só script.google.com), menu → caixa "Celular"; sincroniza ao abrir e a cada 5 min. Entradas do celular viram vida_entrada com 📱; tarefas feitas → concluirTarefa.
- Celular: celular/src/sync.ts; painel com aula/blocos, revisões, tarefas (marcar feita), compromissos e Anotar rápido; link em Editar.
- Rotina: remédio e café 8h30; aula 9h00–10h40 (3 blocos) + 18h15–19h20 (2); ideias 10h40; prova 10h55.
- Ícone do celular = do PC (workflow roda tauri icon).
- cargo check não roda aqui (sem gtk); sync.rs não compilado localmente.
- aulaDoDia (db.ts): aula começada (1–4 blocos) continua antes da aula nova do curso do dia (BlocosAula e sync).
- 07/12: Intensivo II seg–sex, Complementares sáb e dom (migration 166); bloco 3 da aula de ontem (165). Sync automático: PC a cada 2 min + ao focar a janela, só grava se mudou; celular a cada 2 min + ao abrir.
- 07/12 celular: menu ☰; aula no topo com "Bloco feito" (ação → PC soma bloco e conclui no 5º); revisões Lembrei/Esqueci (→ registrarRevisaoCiclo); rotina esconde o que passou; avisos com nome da aula; avisos de compromissos (véspera 20h e 1h antes) e contas (véspera e dia, 9h); títulos sem "Aula 01 ·". Pendentes: flashcards e widget.
- 07/12 celular: sem internet (aviso + dados guardados), abertura animada, animação de troca de tela, vibração (plugin haptics), flashcards (PC manda 40 cartões; ação "cartao" → responderCartao), widget Android (celular/android-extra, aplicado no CI; lê prumo-widget.json gravado pelo comando salvar_widget). Widget não testado em aparelho.
- 07/12 casa: plano novo em src/casa.ts (TAREFAS_CASA, regras diária/semanal/quinzenal/mensal dia 1/1º sábado/trimestral/anual; tirados 24 reciclável, 40 validade, 44 contas/docs, 52 dedetização; filtro de água anual; dentista jan e jul; contas Copasa/Energisa/Rio Cable/G7/aluguel Marcelino + Zé Carlos grama no dia 1). Não feito acumula (casaPendente, "desde"). casaDb.ts (prefs casa.feitas/anteriores/adiadas). PC: Casa hoje por turno com Fiz/Não fiz; celular idem (ação "casa" op fiz/desfiz/adiar). Sync PC 30 s, celular 30 s aberto + na hora ao marcar.
- 07/12: casa toda num horário só, depois do trabalho (20h), todos os dias.
- 07/12: palácio e obra viram um bloco só (20h45–22h15: 10 min percorrer + construir). Revisões 19h20–20h com JogoDoDia (Arena sorteio=1 com a aula de hoje + revisões do ciclo) antes do ciclo e do caderno de erros. Celular VERSAO_ROTINA 5.
- 07/12: contas mensais (migration 167): água 7, luz 10, aluguel 10, internet 15, G7 20, cartão 5 (1ª em 05/01). Tiradas da lista da casa (fica só Zé Carlos no dia 1).
- 07/12: contas de dezembro já pagas (migration 168): próximos vencimentos em janeiro.
- 07/12: visual claro/escuro/dia e noite (6h–18h claro) no PC (src/visual.ts, EscolhaTema no menu; index.css usa :root[data-tema=escuro]) e no celular (menu ☰ → Visual).
- 07/12: APK assinado sempre com celular/android-extra/debug.keystore (chave de depuração, senha android). Antes cada build tinha chave nova e o Android recusava atualizar ("pacote inválido"). Precisou desinstalar uma vez.
- 07/12: aulaDoDia só continua aula começada do mesmo grupo do dia (Intensivo II em dia útil; Complementar parada volta no sábado).

## 07/12/2026 — Backup no Drive e apostilas fora do OneDrive
- Botão/caixa "Fazer backup" removidos. Backup semanal silencioso: `VACUUM INTO` (cache) → `sync::enviar_backup_drive` → ponte `parte:"backup"` → Drive `Prumo/backup/prumo-AAAA-MM-DD.db`, guarda as 4 mais novas. PDFs não vão (originais estão no PC).
- `preparar_backup_drive` apaga as pastas velhas `Documentos/Prumo-backup-*`.
- **Precisa colar a nova versão de `docs/prumo-sync.gs`** no Apps Script (Implantar → Gerenciar → editar → Nova versão; mesmo link).
- Migration 169: `apostilas.pasta` = `C:\Users\guilh\Prumo\apostilas`; `apostilas.mover` = pasta do OneDrive. Na 1ª abertura `mover_pasta` copia tudo, confere e apaga do OneDrive; depois as apostilas que faltarem são ligadas às aulas.
- Nome VerLex → Prumo em pastas (`prumo/apostilas`), pacotes (`prumo-*.json`; os antigos `verlex-*` ainda são aceitos) e textos. Mantidos: `br.verlex.app`, `verlex.db`, executável `verlex.exe`/crate e o cofre de senhas "VerLex".
- Login dos sites: o Prumo escreve a senha do cofre por cima da que o navegador interno lembrou (corrige G7 com senha antiga).
- Trocar/remover login fecha a janela e o quadro do site (o script com a senha é criado junto com a janela; antes ficava a senha velha até reiniciar o Prumo).
- Migration 170 zera `backup.ultimo` (era do backup antigo e segurava o 1º envio). Resultado do backup em `backup.status`, mostrado na caixa Celular.
- Backup: o banco vai compactado em .zip (verlex-AAAA-MM-DD.db.zip) e com prazo de 5 min (antes 30 s → "error sending request").
- Migration 171: sessões do Arthur como compromissos semanais por 1 ano (seg 18–21h, qui 19h, sex 9h30, sáb 9h; 1h cada exceto seg) — "silêncio, não entrar no quarto".
- Executável renomeado: crate `prumo`/`prumo_lib` → `prumo.exe` (dados seguem em br.verlex.app/verlex.db; instalar.bat fecha os dois nomes).
- Sessões do Arthur: faixa no topo (vermelha durante: "NÃO ENTRE NO QUARTO"; amarela 30 min antes) — `AvisoSessao`. Editor em Configurações (logins): dia, hora, duração, semanal/quinzenal (com data da 1ª). Guarda em `sessoes.semana` e refaz os compromissos de hoje até 1 ano (`sessaoDb.ts`).
- Celular: sessões do Arthur com faixa no topo do app (vermelha/amarela), aviso 30 min antes, aviso FIXO (ongoing) durante e "terminou" no fim; `limparSessaoFixa` tira o fixo quando acaba. Resumo do PC manda `duracao` dos compromissos.
- Celular: faixa discreta por cima de todos os apps durante a sessão (android-extra/PrumoSessao.kt: alarme → serviço em primeiro plano + janela TYPE_APPLICATION_OVERLAY, pílula vinho 12sp no topo). Sessões vão no prumo-widget.json (`sessoes`). Pede "Aparecer sobre outros apps" 1 vez ao abrir. Celular usa horário padrão se o PC ainda não mandou as sessões.
- Migration 172: boleto do dentista 10/01 e 10/02/2027 (contas, sem repetir). Celular não abre mais sozinho a tela de "Aparecer sobre outros apps" (usuário liga à mão).
- 18/12: botão "Entrar no museu" no topo de Palácio da memória (abre a Cidade com todas as galerias; antes o museu ficava escondido em "ver todos os jogos").
- Cidade (museu): câmera inicial calcula a distância para enquadrar todos os prédios (folga 8%).
- 18/12/2026: galeria Pav II com mármore em todas as paredes e piso uniforme (ferramentas/galeria/gt/pav2_conserta.mjs).
- 18/12/2026: TUDO PASSA A SER NO MAIN. Juntados os branches claude/jolly-mccarthy (Mosaico) e main (apostilas → prumo/apostilas).
  ao-vivo.bat, instalar.bat e o CI do celular agora usam `main`. Instalador Windows só roda manual (o usuário usa o ao-vivo).
  Piso do Pav II com a textura das placas das outras salas.
- 18/12/2026: Pav II com o mármore da parede da Constituição americana; cornija no lugar original (sob a pintura), mármore sobe até ela.
- 18/12/2026: Pav II com frisos finos no piso e soleiras de mármore preto nas passagens.
- 18/12/2026: Constitucional inteiro com mármore americano nas paredes e piso cinza único. Padrão registrado em public/galerias/REGRAS.md (arquitetura congelada).
- 18/12/2026: portas para fora com vidro do modelo public/modelos/portas/porta-vidro.glb.
- 18/12/2026: galeria Constitucional sem o lado de fora; vista da cidade a partir da metade do prédio (ferramentas/galeria/vista-constitucional).
- 18/12/2026: vidro nas aberturas do Pav I; Guernica e Pátria-Mãe Chama retirados (modelo e obras.json).
- 18/12/2026: chão do Pav I restaurado (laje), vidros cobrindo os vãos inteiros, faixa cinza do teto do Pav II coberta com friso.
- 18/12/2026: teto pintado do Pav II alargado até as paredes (era 22 cm mais estreito).
- 18/12/2026: Pav II com o teto inteiro da Galerie d'Apollon (Louvre), bem mais alto; modelo em ferramentas/galeria/louvre/.
- Leitor: popup do (i) agora abre fora do cartão (portal, posição fixa); não fica mais cortado.
- Galeria: GLB carregado com ?v= no modo dev (sem cache velho); ao-vivo repete git lfs pull se falhar.
- ao-vivo sem prompt: scripts/Prumo.vbs abre ao-vivo.bat oculto; ao-vivo.bat cria atalho 'Prumo' na Area de Trabalho com icone.
- ao-vivo: se o pull falhar por alteracao local, guarda (stash) e puxa de novo.
- Atalho Prumo mostra tela de carregamento (scripts/carregando.ps1) ate prumo.exe abrir.
- Aula G7: cronometro do bloco escondido (so aparece na pausa).
- Carregamento so termina quando o app desenha a tela: main.tsx chama /__prumo_pronto (plugin no vite.config), que grava .prumo-pronto; o HTA espera esse arquivo.
- Tela de carregamento refeita em PowerShell (scripts/carregando.ps1), sempre por cima (TopMost).
- Janela principal nasce escondida (visible:false); main.tsx mostra apos desenhar; Rust mostra apos 90 s por garantia. Rust nao compilado aqui (sem gtk).
- Galeria Civil: public/galerias/civil-1.glb = modelo vr_gallery_1 (parede branca); ligado ao predio Direito Civil (Cidade.tsx) com entrada em Loft.tsx.
- Civil aberto para visita (SO_VISITA em palacio.ts). Modelo conferido: paredes e teto fechados (o ceu da foto era camera fora da sala).
- Galeria Civil, obra 100 = Apolo e Dafne (Bernini), na entrada (x 0,3, z −3,4), pedestal, placa e spot. Montagem: ferramentas/galeria/gt/civil_obj.mjs (OBJ -> apolo-e-dafne.glb) e civil_monta.mjs (sala vr_gallery_1 + obra -> public/galerias/civil-1.glb). Entrada agora na porta (4,3; −3,5).
- Conceitos da obra: clicar na escultura (sculpture.N) abre ConceitosObra: passam sozinhos (8 s + 65 ms/letra), pausa/espaço, ← →, Esc; câmera vai ao "ponto"/"dist" de cada conceito; "ligacao" abre com clique; numero 0 = "A obra" (mito + porquê), fora da sequência. Conteúdo: public/galerias/civil-1.obras.json (Civil Int. I Aula 1, Pessoa natural).
- Civil-1 corrigido: a galeria é do Intensivo II, Aula 1 (Responsabilidade civil: espécies e subjetiva). obras.json refeito (9 conceitos + "A obra").
- Galerias: botão "Apostila" (AULA_DA_GALERIA em Loft.tsx) abre o PDF da aula no Leitor durante a visita.
- Loft espera o GLB chegar (confere "glTF" no começo; tenta de novo a cada 8 s) em vez de dar erro de JSON quando o ao-vivo ainda está baixando.
- Apostila na galeria abre na metade direita (galeria segue visivel); carregar estavel (useCallback).
- Clique na obra: nomes chegam sem ponto (sculpture100) — regex corrigida. Números (sprites) presos na obra, um por conceito; clicar vai ao conceito.
- Conceitos editaveis no app (botao Editar no painel da obra): escrever, acrescentar, retirar, zoom; salvos na preferencia galeria.conceitos.<galeria> e substituem os do obras.json por obra. Apostila aberta: galeria encolhe para a metade esquerda.
- Editor de conceitos: '📍 Escolher o lugar do numero' -> proximo clique na obra grava o ponto (superficie: true, numero colado na peca).
- Apolo e Dafne girado 180 (rot 180): Dafne de frente para a porta. Numeros da obra arrastaveis (salva o ponto). Na obra: arrastar gira em volta do ponto, rodinha aproxima.
- Apolo e Dafne: rot -150 (de lado; da porta se veem Dafne, Apolo e os putti).
- Apolo e Dafne: textura em marmore de Carrara (apolo-cor-carrara.jpg) e pedestal de museu (rodape e tampo escuros, corpo de marmore claro, 0,5 m).
- Marmore da obra: patina natural (mistura do original clareado com branco envelhecido). Apostila na galeria: quadro flutuante (46vw), galeria inteira atras, botao troca de lado.
- Pedestal proporcional a base da obra (+6 cm); regra gravada em REGRAS.md (pedestal, marmore com patina, obra virada para a porta).
- Cada numero tem o seu lapis: edita so aquele conceito no proprio painel (texto, ligacao, lugar, zoom). O botao do topo virou 'Acrescentar ou retirar'.
- Maquete: clicar numa obra leva para a frente dela (caminhar) e abre os conceitos; ao fechar, volta a maquete. Caminhando: ao fechar os numeros, fica de frente para a obra.
- Civil: obra 1 m mais perto da porta (x 1,3); pedestal e suporte da placa em marmore preto (textura gerada marmore-preto.jpg); suporte fino. Com numeros abertos, clicar fora da obra fecha (sem andar).
- Placa refeita do tamanho do texto, letra maior (30 cm de largura). Numeros sem lugar escolhido procuram a superficie da obra (raio de frente) — nunca no vazio. Regras gravadas.
- Pedestal/placa/suporte viraram modulo reutilizavel: gt/museu.mjs + gt/placa.py + museu/*.jpg; civil_monta.mjs usa o modulo.
- Numeros: arrastar/escolher lugar so vale sobre a obra (raio so na obra aberta).
- Atualizacao do ao-vivo: tela animada do Prumo (lembrar.ts, vite:beforeFullReload) e o app volta a mesma tela (useLembrado em sessionStorage: aba, jogo, predio da cidade, modo da galeria). public/icone.png = icone do app.
- Civil: obra em x=1,5, pedestal 0,4 (folga do teto 0,58 m); passeio da câmera ao clicar na obra; caixa de conceitos menor e número acima dela.
- Editor de conceitos: um número por vez (◀ ▶), câmera vai ao número, painel estreito ao lado e a obra desliza para a esquerda.
- Caixa de conceitos também ao lado (direita, 340px), obra desliza à esquerda; ↑ ↓ sobem/descem a câmera na obra.
- Tela de carregamento: não é mais TopMost; vira janela 'dona' do Prumo (fica por cima só dele).
- Zoom não entra na obra (para a 30 cm); obras maciças (DoubleSide); botões escondidos com a obra aberta.
- Cena da obra: zoom número a número (sem volta inteira), sala escurece; mármore do Apolo mais quente.
- Câmera de cinema em cada número + vinheta (Loft.tsx, foco.base/manual).
- Números: sizeAttenuation false + naObra() recola pontos salvos na superfície.
- Conceitos: tela única (editar inline, + e lixeira), altura pelo texto; cinema mais forte com faixas pretas.
- 19/12: Constitucional: teto do Louvre assenta na nossa cornija (corte reto), cornija também nas pontas; vista da cidade desligada (volta o lado de fora do modelo); galeria mais leve (1,74 mi triângulos, 55 MB) com ferramentas/galeria/gt/leve.mjs.
- 19/12: cornija do Constitucional subiu +15 cm (SOBE=0.15, subir aos poucos até o usuário dizer pare); cantos sem cruzamento.
- 19/12: cornija do Constitucional +30 cm (SOBE=0.30).
- 19/12: cornija do Constitucional +60 cm (SOBE=0.60), mármore do alto acompanha.
- 19/12: Constitucional: teto parado em +60; só a cornija subiu +20 cm (SOBE_COR=0.20).
- 19/12: cornija +30 cm sobre o teto (SOBE_COR=0.30).
- 19/12: Constitucional: cornija na altura da cornija pintada do teto (SOBE_COR=0.37) e teto 2,62 m de largura (borda atrás da nossa cornija).
- 19/12: Constitucional: tirada a parte do teto atrás da cornija.
- 19/12: Constitucional: cornija +11 cm até encostar na beirada da pintura (SOBE_COR=0.48, corte em 0.37).
- 19/12: Constitucional Pav II: paredes de cima 6 cm mais perto de cada lado (sem buracos no teto).
- 19/12: Constitucional: teto e cornijas desceram juntos 45 cm (SOBE=0.15).
- 19/12: Constitucional: sem a linha do degrau (paredes no lugar), azulejos contínuos; teto mais largo fecha os buracos.

- Constitucional: refletores velhos de fora (pontinhos soltos na maquete) agora sempre removidos em pav2_conserta.mjs. Placas de mármore conferidas: mesma escala do original (2,69 × 2,84 m por UV) em todas as paredes.
- Constitucional: novo passo `ferramentas/galeria/gt/alinha.mjs` (entre pav2_conserta e leve) reprojeta o UV do mármore das paredes pela posição no mundo (0,372/0,352 por m): frisos contínuos e placas do mesmo tamanho em todas as peças.
- Constitucional: tracinhos pretos do teto (ceiling_lights_rail e luminárias spot_obra_*.luminaria) removidos em pav2_conserta.mjs; as luzes continuam.
- Galerias: números zerados a pedido (obras.json só com o registro 0 de cada obra; chave de edição agora `galeria.conceitos.v2.*`, a antiga fica guardada no banco). Obra sem números abre e mostra "+ Acrescentar".
- Conceitos: botão "Lugar do número" retirado; número novo nasce no centro da obra (api.centro) e é arrastado.
- 19/12: aula nova = só leitura da apostila (sem blocos de vídeo; emVideo() false em agenda.ts) + 30 min 'Questões da apostila lida' (LEITURA_QUESTOES). Videoaula G7 saiu da sessão. Questões do Intensivo II escritas pelo Claude entram por migration (prova 'Apostila · Intensivo II', ligadas à aula por questao_itens).
- Migration 173 = 24 questões da apostila de Administrativo Intensivo II (aulas 1–3). Fonte: ferramentas/questoes-apostila/administrativo.json; gerar com gera.mjs. Faltam: Civil 8, Constitucional 12, Penal 8, Proc. Civil 8, Proc. Penal 12, Tributário 6.
- 19/12: cartão do 'Agora' (BlocosAula.tsx) virou 'Leitura da apostila → Questões da apostila lida' (2 passos; chaves aula.leitura.item.<id> e aula.leitura.<dia>; abre a apostila do item direto; questões via QuestoesDaSessao). ordens.ts e celular (syncDb) ajustados; G7 saiu.

- Migration 174: 63 questões da apostila de Tributário, Intensivo II (aulas 1 a 6), feitas com ferramentas/questoes-apostila/gera.mjs a partir de tributario.json.
- Migration 175: 71 questões da apostila de Civil, Intensivo II (aulas 1 a 8), de civil.json.
- Migration 176: 68 questões da apostila de Penal, Intensivo II (aulas 1 a 8), de penal.json.
- Migration 177 (refeita): 170 questões de Processo Civil, Intensivo II, aulas 1 a 12, escritas lendo cada apostila INTEIRA (não o sumário). Fonte: processo-civil.json.
- Migration 178 (refeita): 161 questões de Constitucional, Intensivo II, aulas 1 a 8 e 11 a 15, escritas lendo cada apostila INTEIRA. Fonte: constitucional.json.
- Migration 179 (refeita): 186 questões de Processo Penal, Intensivo II, aulas 1 a 12, escritas lendo cada apostila INTEIRA. Fonte: processo-penal.json.
- Migration 180: corrige as alternativas de 47 questões de Constitucional (aulas 13 a 15) e das 186 de Processo Penal, que tinham ficado só com as letras. Reaplica 178 e 179 (ON CONFLICT atualiza).
- FILA: obras do palácio na margem da própria apostila (cada apostila vira a sua galeria), presas a um trecho exato como as notas de doutrina. Ler public/galerias/REGRAS.md antes.

## 19/12/2026 — abrir qualquer aula, recomeço, jogos fora do menu
- Aula nova (BlocosAula): botões "Outra aula" (lista de todas as aulas, com busca, ponto dourado = vista, nº de questões), "Ficha da aula" (anotações presas à aula) e "Questões" (vai direto às questões). `listarAulas()` em db.ts. Aula já vista aberta por aí não refaz a Data Zero. Em dia sem aula nova aparece "Abrir uma aula".
- Recomeço: cronograma de 19/12/2026 a 18/12/2027 (cronograma.ts). Migration 181 apaga leituras começadas de aulas não vistas; vistas continuam vistas. Cursos acessíveis até 22/03/2028.
- Aba "Palácio da memória" saiu do menu. Arquivos dos jogos ficam no repositório (o usuário pediu para NÃO apagar).
- Obras na apostila (19/12): `public/galerias/obras-apostila.json` liga cada pavilhão a matéria/curso/aula e a um trecho da apostila. O Leitor (`src/obrasApostila.ts`) junta os números de cada obra (obras.json + conceitos editados no app) num cartão "🖼 Obra · Pavilhão" e cola na margem ao lado do trecho (última ocorrência; sem trecho achado, alto da 1ª página). Um número pode ter `trecho` próprio. Constitucional pav. I–III → Intensivo I aula 1; Civil pav. I → Intensivo II aula 1. Trechos provisórios = nome do tema (sem o texto da apostila aqui).
- Obra em 3D no cartão (src/components/ObraEm3D.tsx): tira os nós "sculpture<obra>…" do .glb da galeria (o GLTFLoader remove os pontos dos nomes), cenário escuro, holofote quente invisível, sombra no chão. No cartão: vista de três quartos, clique abre tela cheia de frente (frente = lado oposto à placa_obra_<obra>), girar e zoom, sem andar nem deslocar. Margem do Leitor: tiradas as caixas de jurisprudência/curiosidade (CaixaExtra) a pedido do usuário.
- Números com fio (19/12): na tela cheia da obra, botão "+ Número" → clicar num ponto da peça → aviso no Leitor → clicar no trecho da apostila. Gravado em preferencia `obra.fios` ({"galeria#obra": [{n, p (ponto na peça), arquivo, pagina, x, y}]}). Fio curvo fino (SVG, componente Fios no Leitor) do número na obra até a bolinha no trecho; cor fixa por obra (corDaObra). Clicar na bolinha tira o número.
- Corredor das obras (19/12, src/components/CorredorObras.tsx): a faixa à direita do Leitor é uma maquete — corredor reto, sem teto, câmera ortográfica no alto olhando ao longo dele (INCL 0,85; LADO −0,06), que desce com a rolagem (1 px de apostila = 3,4 cm de corredor; cada obra na altura do seu trecho). Obras alternam parede esquerda/direita na ordem da apostila, de frente para o centro, cada uma com spot quente. Clique numa obra → ObraTelaCheia (de frente, texto ao lado, "+ Número"). Os cartões 🖼 saem da margem (o corredor os substitui). GLTFLoader com MeshoptDecoder (constitucional-1.glb é comprimido). Referência visual: maquete "Louvre scene" (Sketchfab, Dessertfox, CC-BY) mandada pelo usuário — não está no repositório.
- Pinturas: penduradas na parede, centro a 1,60 m (detecção por espessura ou nós tela/moldura). Modelos de galeria do usuário vão para public/galerias/modelos/ (LEIA-ME). Pendente: textura das paredes/piso de cada galeria (REGRAS.md).
- 19/12: modelos de galeria recebidos guardados em acervo/modelos-galeria (fora do git); catálogo com autor/licença em public/galerias/modelos/LEIA-ME.md. Pendente: escolher galeria por apostila.
- 19/12: corredor virou fila de salas ligadas em linha reta (7 modelos em public/galerias/salas, repetidos do início ao fim da apostila, sem teto). Print: docs/exemplo-salas-em-fila.png. Pendente: crédito CC-BY no app; quadros podem ficar longe da parede em salas com base larga.
- 19/12: cada apostila = uma galeria (sala = item_id % 7, provisório) duplicada até o fim, sem esticar; muro da apostila (muro-1/2 = brick walls de Iansnezhich e Asif Janjua, CC-BY) colado por fora e formando a passagem nas pontas; comentários só como ícone sobre o trecho; galeria colada à apostila. Regras em public/galerias/REGRAS.md. Pendente: usuário escolher galeria e muro de cada apostila.
- 19/12: escolha de galeria e muro por apostila no alto da galeria (‹ Galeria N › ‹ Muro N ›), salva em preferencias galeria.visual.item.<id>.
- 19/12: galeria aparece em TODAS as apostilas (antes só nas que tinham obras).
- 19/12: galeria colada à direita da página (conteúdo centralizado com largura da página; antes ficava na borda da tela).
- 19/12: ficam só as galerias 1, 2 e 4; paredes de separação entre as cópias cortadas (CORTE por galeria) para formar uma galeria contínua. Print: docs/exemplo-galerias-juntas.png.
- 19/12: galeria 4 com corte do teto mais baixo (ALTURA_CORTE 0.45) para tirar as luminárias brancas.
- 19/12: galeria por disciplina (salaDaMateria); câmera perspectiva no meio, por cima; cópias espelhadas (portas se encontram); meia luz + holofote por obra; botão de galeria retirado (fica só o de muro). Print: docs/exemplo-galeria-meia-luz.png.

## 20/12/2026 — textos das apostilas dentro do magistratura
- Os 446 .txt do repositório `guilhermesofe/apostilas` (texto tirado dos PDFs, com o OCR de 3 apostilas escaneadas) foram copiados para `prumo/apostilas-texto/`, mesmas pastas e nomes. Conferido por sha256: os 446 iguais.
- Separados de `prumo/apostilas/` (só PDFs, lida pelo app) para não misturar. O app não usa esses .txt; servem para o Claude achar a aula certa (regra das fotos de doutrina no CLAUDE.md, já apontando para a pasta nova).
- O usuário vai apagar o repositório `apostilas` no GitHub.

## 20/12/2026 — rotina do dia sem o Palácio antigo
- 20h45–22h15 deixou de ser "Palácio da memória: percorrer e construir". Agora o foco é `galeria` (ordens.ts): "Reveja as apostilas da revisão", no Leitor, com as notas e a galeria de obras ao lado do texto.
- Cartão novo `src/components/GaleriaDoDia.tsx`: lista as aulas da revisão de hoje (cicloDeHoje) e abre cada apostila no Leitor. Substitui PalacioDoDia e ObraDaNoite no "Agora" e no "Ver o dia inteiro" (os arquivos continuam no repositório, sem uso).
- Ciclo do Intensivo I (RevisaoGuiada): etapas 3+ eram "Percorrer o palácio + prova"; agora "Apostila com a galeria" (10 min) e "Passada rápida na apostila" (5 min), com botão que abre a apostila no Leitor do Prumo. Tirado o `onPalacio` (levava à aba de jogos).
- Celular: sai o bloco "Palácio da memória · 20h45"; o PC não envia mais `palacio` no resumo (campo continua opcional no tipo); aviso das 20h45 virou "Rever as apostilas da revisão no Leitor".
- Não testado no app real (a nuvem não roda o Tauri).

## 20/12/2026 — branches
- Rotina sem o Palácio (40d18a1) passou para a `main` com o OK do usuário.
- Ele pediu para apagar as branches antigas (ccr-b5a87aa4-n1fyc3, ccr-b5a87aa4-n1fyc3-vpz323, claude/charming-dijkstra-beg6xn, claude/jolly-mccarthy-vu9ycf), todas sem nada fora da `main`. A nuvem não conseguiu apagar (o GitHub recusou, 403); ficou para ele apagar no GitHub.
- Docs que citavam a branch antiga agora dizem `main`.
- Usuário (20/12): "mande direto ao main". CLAUDE.md agora manda commit e push direto na `main`.

## 20/12/2026 — galeria ao lado da apostila: câmera deitada, galeria 2 e galeria 1 sem quadros
- Câmera deitada: `INCL = 0.95` rad (~54° a partir da vertical), olhando para a frente da galeria; fov ajustado por cos(INCL) para manter 1 px = 1 px de apostila no meio da tela.
- Galeria 2 (sala-2, vr_art_gallery_01): a faixa azul era a caixa de céu do modelo (material Emission_Env, 12 triângulos em volta da sala). Agora sai antes de medir a sala (a sala fica com a largura certa e o piso em y=0).
- Galeria 1 (sala-1, Louvre): sem os 24 quadros do modelo (materiais aiStandardSurface4SG a 28SG); ficam piso, paredes, teto cortado e bancos. Lista por galeria em `TIRAR`.
- A correção antiga da faixa azul (sessão de 19/12) não tinha chegado ao git.
- Sem prints: a nuvem desta sessão não tem navegador (download do Chromium bloqueado). Não testado no app real.
- 20/12: UMA SALA SÓ POR APOSTILA (pedido do usuário). Antes a sala era repetida em fila até o fim da apostila; agora há uma sala só, no tamanho do modelo, e a apostila inteira (topo ao fim) é mapeada no comprimento dela: obra na posição proporcional ao trecho (k = comprimento da sala / altura da apostila), câmera anda junto. Muro por fora e passagens nas duas pontas continuam. Sem teste no app real.
- 20/12: maquete inteira ao lado da apostila: câmera parada, enquadra a sala toda (menor distância em que os 8 cantos cabem, fov 35°, INCL mantido). Obra do trecho visível com holofote 90, as outras 25.
- 20/12: muro fixo por galeria (MURO_DA_SALA em CorredorObras): galerias 1 e 4 = muro-2 (tijolo, "normal"); galeria 2 = muro-1 (cubo liso sem textura, "branco"). Seletor de muro tirado do alto da galeria; Leitor não lê mais a preferência galeria.visual.item.<id>. Decisão: muro-1 não tem textura (branco liso) e muro-2 tem textura de tijolo, por isso normal = muro-2.
- 20/12: maquete maior e mais alta: painel 380 px (xl 540 px), apostila afastada (pr 460/640 px); painel com a altura real da área de leitura (rolagem.clientHeight); sala centralizada no quadro com setViewOffset (antes a ponta de longe deixava espaço vazio em cima e o muro era cortado embaixo).
- 20/12: arrastar gira a maquete (azimute livre; inclinação 0,05–1,35 rad a partir da vertical). A distância se ajusta para a sala inteira caber. Roda continua rolando a apostila; clique sem arrastar (até 5 px) abre a obra.
- 20/12: galeria 1 sem buracos: no lugar de cada quadro tirado entra um painel liso (caixa do tamanho do quadro + 3% de folga, cor 0xa0987d, média da textura da parede), escurecido junto com a sala. Galeria 2 não recebe painel (a peça tirada lá era a caixa de céu).
- 20/12: meia luz das galerias ~30% mais clara: HemisphereLight 0,45→0,6; DirectionalLight 0,35→0,45; cor dos materiais ×0,55→×0,7; emissivo ×0,25→×0,33. Holofotes iguais (90 na obra do trecho visível, 25 nas outras).

## 20/12 (nuvem): tela Vida
- Nova aba **Vida** (`src/components/Vida.tsx`, logo abaixo de "Dia a dia"): todas as contas (nova, editar, excluir, paguei, pagas em 45 dias com "desfazer"), agenda de 30 dias (novo, editar, excluir), "Hoje é folga", "Encerrar o dia", calendário de constância (4 semanas) e horários (meta de foco, hora de parar, trabalho e dias).
- `vidaDb.ts`: `salvarTrabalho`, `salvarHoraParar`, `salvarMetaFoco`. "Encerrar o dia" do Dia a dia agora também grava `encerrarDia`.
- Ainda sem tela: `PreTeste`, `TempoDeTela`, `PalacioDoDia`, `VideoaulaG7`, `jogos/cena3d.ts`; comando Rust `preparar_backup` não é chamado. Faltam modo foco e Ctrl+Espaço.
- Não testado no app real: conferir no PC com `npm run tauri dev`.
- Fundo atrás da maquete da galeria (20/12): 4 imagens feitas no Gemini em `public/galerias/fundos/fundo-1..4.jpg`; `FUNDO` em CorredorObras.tsx = 3 (penumbra), escolhido pelo usuário. Comparar: `fundos-teste.html?sala=0&fundo=3` (`src/testeFundos.tsx`). A torre do Sketchfab não foi usada (o fundo era do site, não vinha no arquivo).
- Zoom da apostila (20/12): a galeria saiu de dentro da rolagem (painel fixo à direita, 480/720 px desde 20/12); o zoom (botões, Ctrl +/−, Ctrl + roda ou pinça) aumenta só o PDF. Fios desenhados na área que junta as duas (`area` no Leitor).
- Maquete (20/12): INCL 0,95 → 1,12; parede da frente em vidro por plano de corte que segue a câmera (`frente`/`vidro`/`fantasma` em CorredorObras.tsx, `CORTE_FRENTE` = [0,6; 2,4; 0,6] m). Conferido em print nas galerias 1, 2 e 4 (página de teste).
- Galeria 1 (20/12): muro trocado por revestimento liso de mármore preto (`REVESTIR`, função `revestir`, textura marmore-preto-4k.jpg), conferido em print.
- Galeria 1 (20/12): `revestirDentro` mede as paredes com raios a 1,2 m (só peças com mais de 1,8 m de altura; 15% mais saliente) e põe placas de mármore preto por dentro, com a abertura da porta nas pontas. Conferido em print.
- 20/12: `REVESTIR` = todas; porta das pontas aberta por shader (discard na faixa da porta, `furo` em revestirDentro). Conferido em print nas 3 galerias.
- 20/12: maquete volta sozinha à vista padrão após arrastar (`soltouEm`, `duplo`). Print do usuário mostrava a maquete vista de cima e torta.
- 20/12: paredes viraram blocos maciços (`bloco` em revestirDentro); vidro da frente pela face de dentro medida (`interior`). Conferido em print nas 3 galerias + retorno após giro.
- 20/12: espessura única `T` nas pontas, shader apaga o modelo fora do interior e fora da caixa externa, piso da porta/passagem próprio, enquadramento por `caixaFora`. Conferido em print (frente e girada) nas 3 galerias.
- 20/12: portal da entrada do Louvre (`PORTAL` em CorredorObras.tsx). Original de 53 MB / 997 mil triângulos ficou só no upload da nuvem: guardar o original em acervo/ no PC (drapers_hall_doorway.glb, Sketchfab artfletch). Cópia: leve.mjs com LIMITE=45000, lockBorder true, error 0.01 (com lockBorder false apareciam buracos pretos).
- 20/12: mármore das paredes trocado de preto para branco (`marmore` em CorredorObras.tsx). Portal do Louvre enviado (lfs.github.com liberado de novo no ambiente Default).
- 20/12: mármore por galeria (`MARMORE`): 1 Carrara, 2 branco, 4 preto. Conferido em print.
- Louvre: mármore branco, moldura escura do portal recolorida em branco, piso de tábuas (só no Louvre; texturas guardadas em public/modelos/superfícies/madeiras). Constitucional = Louvre, só ela; demais matérias giram nas galerias 2 e 4.
- Obras de Constitucional dentro do Louvre: posição limitada ao interior revestido (não entram no bloco). Teste: fundos-teste.html?sala=0&obras=1.
- Corrigido: o piso de tábuas ficava escondido sob o parquet do modelo do Louvre; agora mede a altura do piso do modelo e fica por cima.
- Louvre: mármore branco mais claro (emissive), tábuas a cada ~5 m em peças inteiras, parquet do modelo removido, esculturas viradas para o centro da galeria e apoiadas no piso novo.
- Peças planas giradas 90° (Liberdade, obras 600/700) agora ficam deitadas na parede, frente para o centro. Vale para todas as galerias.
- Louvre: obra na quina olha o epicentro, as demais a linha do meio; Moisés com GIRO_EXTRA (180°+90° anti-horário, pedido do usuário); obras 700 e 900 em vitrines no chão.
- Teste: painel de madeira vitoriano nas faces internas das paredes do Louvre (PAINEL). Poste com cordão de veludo guardado em public/modelos/pedestais/poste-cordao-veludo.glb (opção).
- Menu: Biblioteca voltou (saiu de NO_G7). Louvre com painel: modelo acima de 0,9 m escondido. A faixa branca na parede direita é a obra 400 (relevo Marbury), não falha.
- Louvre sobre a fundação (old_basement_foundation, Air Digital Photogrammetry, CC-BY 4.0): public/galerias/salas/fundacao-louvre.glb, sem redução (6,4 mi triângulos, textura 4096). Alicerce centrado e esticado no comprimento sob a galeria; terreno não vira vidro. Marbury (400) em pedestal de mármore.
- Fundação: escala igual (terreno sem deformar), alicerce centrado sob a galeria inteira (bug: a linha que centralizava estava dentro de um comentário).
- Fundação: escala min(kx,kz)*0,9; laje de concreto enchendo o alicerce; nível = mediana do solo em volta; terreno cortado acima do piso dentro da planta.
- Nova GaleriaPorDentro.tsx (1ª pessoa) no lugar da maquete no Leitor; painel 46%/52% da largura. Teste: fundos-teste.html?dentro=1&obras=1.
- CorredorObras.tsx removido; GaleriaPorDentro com sanca (RectAreaLight + fita), Reflector no piso. Teste: fundos-teste.html?obras=1.
- Galeria por dentro: luz neutra, spots mirando a parede com penumbra total, Reflector em baixa resolução (esfumado).
- 2026-12-20: GaleriaPorDentro com 3 salas ligadas por vãos do chão ao teto (sanca → claraboia → lisa); obras só na sala 1.
- 2026-12-20: Galeria: cada sala = uma aula do curso (aulasDoCurso no db.ts), entrada sempre à esquerda no fundo; formatos alternam sanca/claraboia/lisa.
- 2026-12-20: Galeria: 4º formato de sala, 'pilares' (pilares finos + fitas de luz).
- 2026-12-20: Galeria: 5º formato de sala, 'divisoria' (parede no meio com vão central).
- 2026-12-21: Galeria: 6º formato de sala, 'janelas'; corrigido: formatos novos não ganham mais a claraboia por engano.
- 2026-12-21: Setas: com o cursor na galeria, só a galeria vira/anda; a apostila não troca de página (data-galeria).
- 2026-12-21: Galeria: saída → vão do centro da seguinte (corredor em S com sanca), luzes/pisos padronizados, salas carregam ao chegar na saída (aviso Carregando), reflexo só perto de você. Medido: 7 salas agora pesam igual a 1; o que mais pesa são os spots com sombra das obras.
- 2026-12-21: Galeria: 7º formato 'vidro' com paisagem lá fora.
- 2026-12-21: Sala de vidro com paisagem de outono 16384x4096; carregamento da sala seguinte só no vão da saída, com barra de progresso e preparo em segundo plano (compileAsync) para não travar.
- 2026-12-21: Carregamento da sala seguinte: vão escuro natural (sem barra), escuro se desfaz quando sala+corredor estão prontos.
- 2026-12-21: Árvore no meio da sala 1 de Constitucional (arvore-1.glb, ferramentas/galeria/gt/arvore.mjs reduz nuvem de pontos).
- 2026-12-21: migration 182 apaga arquivos repetidos (mesma aula + mesmo nome); anexarArquivo não duplica mais.
- 2026-12-21: Penumbra de corredor mal iluminado no vão de saída desde o início; apagarArquivosIdenticos (SHA-256) ao abrir o app apaga apostilas/slides idênticos repetidos na mesma aula.
- 2026-12-21: Repetidos: listas da Biblioteca/Abrir outra apostila mostram 1 por aula+nome; limpeza ao abrir apaga repetidos por nome e por conteúdo; arquivo físico só é apagado se nenhuma linha usa; galeria conta cada número de aula 1 vez; janela da sala 'janelas' com bosque vermelho 8192x2048.
- Sala janelas: paisagem ampliada (140 m de largura) e afastada 30 m: enche a janela sem sobra branca.
- Teste: __mapa() e ?atual=N na página de teste, para ver o mapa das salas (15 salas: nenhuma bate em outra).
- Sala de vidro: sempre longa (no mínimo 9 vãos, ~43 m), mesmo sem obras.
- Toda ligação entre salas tem corredor, inclusive da sala 1 para a 2 (sem virada direta).
- Formatos de sala NUNCA se repetem: só há tantas salas quantos formatos (hoje 7); aulas além disso esperam novos modelos do usuário.
- Sala janelas: paisagem 240 m + chão de folhas lá fora: de perto e de lado não sobra branco.
- Sala de VIDRO: paisagem 360 de outono (paisagem-360-outono.jpg) em volta da sala. Sala de JANELAS: paisagem 360 do bosque das fadas (paisagem-360-fadas.jpg); floresta vermelha (paisagem-janelas.jpg) guardada. paisagem-outono.jpg fica guardada.
- Sala de janelas: os redondos brancos das paredes viraram claraboias redondas (buracos reais, com aro), que mostram a mesma paisagem 360 de ângulos diferentes ao andar.
- Salas novas (catálogo do usuário, renders em anexo no chat): ESTILOS agora tem 21 formatos, sem repetir:
  01 sanca (+ fita no rodapé e moldura de luz no piso), 02 claraboia (+ frisos pretos verticais, céu de verdade no vão),
  03 lisa (+ cones de luz nas paredes e pontos no piso), 04 pilares (35 cm, base/capitel/quinas grafite),
  05 divisória (monólitos #52565B flutuando, base iluminada, trilhos curtos), 06 janelas (vigias grandes com aro chanfrado chumbo, luz rosada),
  07 vidro (bancos escuros, aletas brancas), 08 zenital (furo quadrado no forro), 09 ripado, 10 óculo (furo redondo, anel, disco),
  11 caixotões 3×3, 12 plintos, 15 nichos, 17 translúcidas, 20 arcadas (pórticos com abertura chanfrada), 16 cubo grafite,
  23 espelho d'água, 24 fenda (montanhas 360), 25 shed (dentes de serra + luz listrada), 26 oceano (vidro do chão ao teto, céu 360), 27 noturna (nebulosa 360).
  Faltam: 13 mezanino, 14 dois patamares, 18 octogonal, 19 cilíndrica, 21 cruz grega, 22 jardim zen (planta não retangular / níveis / modelos).
  Céus 360 em public/galerias/salas/paisagem-360-*.jpg (já desvirados). Claraboias mostram o céu por envMap de refração (vistaCeu).
- Sala shed (25): vidro do lado esquerdo de cada dente; a luz desce em diagonal para a direita (como no render), planos inclinados brancos.
- Sala shed (25), fiel ao render: faixas de luz na parede do fundo mais à esquerda e com listras inclinadas; piso com mancha listrada à direita (desenhada depois do véu do piso, renderOrder 1); teto com sombra (claro no alto, mais escuro embaixo); perfis finos cinza; linha de LED no alto das paredes laterais. Reflexo do piso: AINDA NÃO mexido (o usuário pediu para ser o último passo).
- Céu "anime" (skybox_anime_sky do usuário, virado de cabeça para cima) = public/galerias/salas/paisagem-360-anime.jpg, usado no vidro da sala shed. O vidro tem a face virada para dentro da sala (de costas ele vira espelho e mostra o chão do céu 360).
- Sala shed (25), 2ª rodada: vidros na posição do render (vidro 1 perto da parede esquerda, viga estreita, vidro 2 no meio, plano largo até a direita); cada faixa de sol nasce logo abaixo do seu vidro, já no triângulo do alto da parede (que agora é a própria parede), e desce para a direita; listras do piso mais curtas.
- Céu do vidro da shed: public/galerias/salas/ceu-anime-alto.jpg = o céu anime visto DE LADO (nuvens perto do horizonte), desentortado (projeção plana, sem esticar), num forro de nuvens alto acima do telhado; o vidro ficou transparente. paisagem-360-anime.jpg agora é a versão clareada (azul-claro como o render).
- Sala shed (25), reflexo (último passo, como o usuário pediu): só nessa sala o piso é mais claro e brilhante (véu do piso 0.6 com brilho próprio; espelho 384×768, mais nítido), refletindo as faixas de sol como no render. As outras salas seguem o piso padrão.
- NÚMEROS NA LEITURA (21/12): botão "1" (Número na obra) na barra do Leitor. Clique no trecho da apostila e depois no ponto da obra, na galeria por dentro ao lado: o número fica preso ali na hora (fio liga obra e trecho). Junto de cada número sai sempre o QUADRO: fundo creme um pouco transparente, letra Newsreader, escreve-se direto nele; marca-texto em 4 cores (amarelo, verde, rosa, azul) e borracha aparecem quando o quadro está em uso; lixeira tira o número. Texto guardado em FioObra.texto (preferência "obra.fios"), limpo por limparTextoNumero (só texto, quebra de linha e <mark>). Os quadros aparecem para os números da sala onde você está, a até 9 m. Esc sai do modo número sem fechar a apostila. Teste: fundos-teste.html?salas=1&obras=1&afixar=1.
- (21/12) A galeria por dentro (salas) é SÓ de Direito Constitucional (`temGaleria` em GaleriaPorDentro.tsx). As outras disciplinas abrem a apostila sem galeria ao lado (e sem o botão de número) até cada uma ganhar a sua galeria personalizada; Empresarial é a próxima (o usuário vai mandar).
- (21/12) LIMPEZA DE BOTÕES (pedido do usuário: "o que não aparece mais, some"): saíram as telas sem uso PalacioDoDia, PreTeste, TempoDeTela e VideoaulaG7; no Leitor, o botão "Termos" e os cartões de termos/curiosidades (CaixaExtra, espalhar, ESTILO_EXTRA) — o texto das páginas continua sendo lido só para pôr notas de doutrina, obras e o registro da jurisprudência; o jeito antigo de criar número (obra em tela cheia → "+ Número" → clicar na apostila; estado "ligando"); o componente pequeno ObraEm3D (sem uso). Número agora só pelo botão "1" da barra.
- Quadro do número: botões A− e A+ mudam o tamanho da letra (10 a 26 px), guardado no número (FioObra.tam).
- (21/12) Obras de Constitucional na galeria: as 9 obras do constitucional-1.obras.json estavam sem texto e cartoesDasObras as descartava; agora obra sem texto entra (na sala da sua aula: todas da Aula 1, Intensivo I). A obra 500 não existe no constitucional-1.glb (ficam 8). Números antigos: uma vez só (pref "obra.fios.limpos.v1"), as obras de Constitucional perdem os números do jeito antigo (fios sem campo "texto"); os números novos, com quadro, ficam. Os conceitos numerados antigos (galeria.conceitos.v2) não aparecem mais (só o nº 0, a obra); o texto continua guardado.
- (21/12) APAGADAS 8 telas que nenhum botão abria (pedido do usuário): Jurisprudência (Jurisprudencia.tsx, TreinoNumeros.tsx), Editais (Edital.tsx), Curiosidades (aba; o componente segue usado em Conexões), Meta do Dia (DesafioDoDia.tsx, desafios.ts), Cadastrar (Cadastro.tsx), Matérias e gatilhos (Materias.tsx), Museu (MapaPalacio.tsx; Arena segue usada pelos jogos do dia) e Treino de sentença (TreinoComSentenca; Treino e PraticaSentenca seguem na Trilha do Dia). Menu: Dia a dia, Vida, Revisões de hoje, Biblioteca, Configurações. Questões só pelo "Ir" da Meta. Aba lembrada de tela apagada volta para "hoje". Sem a tela de matérias, a fragrância de cada matéria não se edita mais pelo app (o aviso que mandava para lá saiu).
- (21/12) Obras viradas para o centro: o constitucional-1.glb não tem placa atrás das obras, então a frente vem de GIRO_FRENTE (chave "galeria#obra"): Moisés (100) e Marbury (400) giram 180°, o memorial escuro (820) gira 90°. NA_VITRINE e NO_MARMORE também usam "galeria#obra" (antes era só o número, e a obra 100 de outra galeria herdava o giro do Moisés).
- (21/12) Marbury (400): faixa de MÁRMORE BRANCO na parede atrás dele, do chão ao teto, 1 m mais larga que a obra (public/galerias/salas/marmore-branco.jpg, feito por código: veios cinza diagonais, veios finos e fio dourado). Lista NO_MARMORE.
- (21/12) Árvore da sala 1 de Constitucional plantada num CANTEIRO de pedra com terra (base-arvore-1.glb, 2,2 m; texturas PNG→JPEG, 18 MB→4,8 MB). base-arvore-2.glb guardada (reserva). BASE_DA_ARVORE em GaleriaPorDentro; não se atravessa o canteiro.
- (21/12) EMPRESARIAL: galeria só no Intensivo II (temGaleria(materia, curso)); hoje Empresarial tem 9 aulas (8 do Intensivo I + 1 do Intensivo II) e mais 5 de Direito Econômico. Sala 1 (Intensivo II, aula 1 "Sociedades") = estilo "onda", pelo render do usuário (public/galerias/salas/ref/empresarial-1.jpg): paredes brancas de cantos curvos, forro claro com rasgo de claraboia em S (vidro com montantes), sanca de luz QUENTE em todo o contorno, piso de granilite escuro polido com juntas douradas, mureta baixa sinuosa no fundo (só se o fundo não tiver saída). SALAS_EMPRESARIAL lista o formato de cada aula; aula sem formato não tem sala.
- Obra 1 de Empresarial: "Os Síndicos" (Rembrandt), versão Google Art Project reduzida a 3072 px, em moldura escura com filete dourado: public/galerias/empresarial-2.glb (nó sculpture.100.*), gerado por scripts/quadro-glb.py (serve para qualquer quadro novo). Ligada à aula em obras-apostila.json (trecho "Sociedades: conceito e classificação"; se não achar, fica no alto da pág. 1). Teste: fundos-teste.html?salas=1&obras=1&estilo=onda&galeria=empresarial-2.
- Moldura sem textura (quadro com brilho próprio) agora brilha na própria cor: moldura escura continua escura.
- (21/12) Árvore no canteiro: o tronco é achado pelos PONTOS mais baixos de verdade (a caixa do arvore-1.glb começa abaixo do 1º ponto; antes a árvore ficava ~70 cm fora do centro e ~25 cm acima da terra). Agora o tronco sai do meio do canteiro e entra na terra (terra a ~62% da altura do canteiro).
- (21/12) Claraboia em S (Empresarial): borda do forro sobe em curva lisa (raio 0,38 m) até o poço de 1,5 m, mais clara para cima; vidro com dois trilhos nas bordas e montantes atravessados (cinza-alumínio); pontas do S fechadas.
- (21/12) Claraboia em S: DEGRADÊ da luz do dia no poço (cor por vértice): embaixo o tom quente do forro, subindo clareia até um branco levemente frio; o lado esquerdo do S um pouco na sombra.
- (21/12) Apostila acompanha a sala: GaleriaPorDentro avisa `onEntrarSala` quando você entra de vez noutra sala; o Leitor acha a apostila da aula (`apostilaDaAula` em db.ts) e troca no lugar (`trocar`, sem empilhar). A galeria remonta e você começa na entrada dessa sala. Regra em public/galerias/REGRAS.md. Fotos da onda com Os Síndicos: docs/previa/onda-quadro-1.jpg e -2.jpg.
- (21/12) Janelas e domos apurados: domo "nublado-claro" (quase branco) trocado nas salas onda, elipse, recortes, crescente e triângulo (DOMO em salasForma.ts); montantes das janelas curvas a cada ~1,1 m. Fotos: docs/previa/janelas-*.jpg e domos-claraboias.jpg.
- (21/12) Redoma deslocada 15 m para o lado (DOMO_DESVIO), sem esticar no polo; desenhada primeiro (renderOrder -10, sem depthWrite). Empresarial: a janela mostra o céu da redoma (esfera até 30° acima do horizonte, em paredes() de salasForma.ts), sem bosque. Constitucional segue com bosques.
- (21/12) Redoma: meia esfera R 30, deslocada 15 m (DOMO_DESVIO), desenhada primeiro sem profundidade. Zênite das fotos suavizado (scripts/domo-polo.py; originais em domos/originais/). Janelas de Empresarial: céu do domo a partir de 4% da foto (sem a faixa de chão). Fotos: docs/previa/domos-claraboias.jpg, janela-recortes-ceu.jpg, janelas-empresarial.jpg.
- (21/12) Pátio sem árvores (rotunda, octógono). domo-polo.py: borrão entra aos poucos de 66° a 84° (até 12° de céu), sem anéis ao olhar para cima. Foto: docs/previa/trevo-claraboia-de-lado.jpg, patio-sem-arvores.jpg.
- (21/12) Pátio (muro, piso e árvores) retirado da rotunda e do octógono: janela só com céu. Abaixo do horizonte o céu da janela é espelhado (antes repetia uma faixa e fazia listras). Foto: docs/previa/janela-so-ceu.jpg.
- (22/12) Refino das 10 salas de Empresarial (pedido do usuário): céu único (CEU_UNICO), shadow gap + sombra de contato (paredes() em salasForma.ts), janelas com espessura (REV 18 cm), latão de orientação no piso (GaleriaPorDentro, junto de construirEscadas), bancos (BANCOS em salasForma.ts, entram em ctx.bl), e ajustes por sala (ver REGRAS.md 22/12). Sem pedestais vazios (regra). Fotos: docs/previa/refino-salas-1a5.jpg e refino-salas-6a10.jpg.
- (22/12) Tela branca no PC: ErroNaTela (src/components/ErroNaTela.tsx) em volta do App mostra o erro e 'Recomeçar na tela inicial'; index.html mostra erros de carregamento (ou, após 25 s sem desenhar, avisa).
- (22/12) Trevo refeito com 3 alcovas (TREVO em salasForma.ts; foto docs/previa/trevo-3-alcovas.jpg). PENDENTE se vierem esculturas em Empresarial: carregarObras usa posição de sala retangular; elipse (z -4,25), recortes e trevo (z -8,75) caem fora da parede. Definir posições por sala antes.
- (22/12) Janela branca no PC: resolvida reiniciando o PC (processo escondido travado).
- (22/12) Posições invisíveis das obras em Empresarial FEITAS (resolve o pendente acima): lugarDaObra/esculturaNoLugar/quadroNaParede/luzNoTeto em salasForma.ts, usadas em carregarObras.
- (22/12) Títulos das obras: preferência `obra.titulos`; TituloDaObra.tsx. Contorno: campo `contorno` em `obra.fios`; contorno.ts + Destaque.tsx. Galeria pausa com a obra aberta em tela cheia. Teclado segue o mouse (pointerenter em GaleriaPorDentro e Leitor). QuadroDoNumero refeito (tamanho do texto, cor, barra, marca-texto e borracha).
- (22/12) Setas ← →: ouvidas na janela inteira por GaleriaPorDentro (lados); só trocam página quando não há galeria visível.
- (22/12) Quadro do número: opacidade 15% fora do mouse (group-hover/group-focus-within em QuadroDoNumero.tsx).
- (22/12) Cartela do título: acima do quadro (ou à esquerda, sem espaço); letra encolhe para caber (letraQueCabe).
- (22/12) UM HORÁRIO SÓ (usuário: trabalho 13h–18h): migration 183 acerta `vida.trabalho` e a rotina do Dia a dia; `ordemDoMomento` recebe o expediente de Vida → Horários (EXPEDIENTE em ordens.ts é o padrão); salvar os horários em Vida atualiza a linha do trabalho na rotina. O celular (celular/src/rotina.ts) já estava em 13h–18h, mas não acompanha mudanças feitas em Vida.
- (22/12) Questões comentadas de volta ao menu, uma por vez (UmaPorVez.tsx; também na bateria e nas da aula aberta na aba). Abre em "Não resolvidas".
- (22/12) Casa hoje: 3 por dia (`tresDeHoje` em casa.ts): duas diárias em rodízio e a semanal/mensal mais atrasada. "Ver todas" mostra o resto. O celular recebe só as 3.
- (22/12) Alternativas MISTURADAS na tela (alternativas.ts; CartaoQuestao e ProvaPavilhao): 663 das 743 tinham gabarito B. `respostas.marcada` guarda a letra ORIGINAL do banco. Questão que cita letra ou ordem não é misturada.
- (22/12) ERRADAS REESCRITAS: em 694 das 743 questões a certa era a mais comprida. As erradas são refeitas com o tamanho e a estrutura da certa e UM erro cada; o gabarito não muda. Fonte em scripts/questoes/*-erradas.txt; scripts/questoes/gerar-erradas.py gera a migration e mede. Penal = 184, Administrativo = 185, Tributário = 186, Civil = 187, Constitucional = 188 e 189, Processo Civil = 190, 191 e 192, Processo Penal = 193 e 194. TODAS as matérias feitas (22/12): a certa é a única mais comprida em 108 de 743 questões (antes, 691); gabarito, certa, enunciado e comentário intactos.
- (22/12) Galeria ao lado da apostila: W A S D só andam; setas só viram a cabeça (← → ↑ ↓). Com o mouse na apostila, ↑ ↓ continuam rolando o texto.
- (22/12) Mapa mental não invade obra (quadro, título, escultura, vitrine): `medidasLivres` e `retDaObra` em `src/mapaNaParede.ts` acham o lugar livre mais perto só na hora de mostrar (o `p` salvo não muda). Depois de arrastar: botão "Desfazer". Conhecido: tema solto em cima da faixa de janelas pode encolher demais (já era assim).
- (22/12) Mapa mental: bolinha no canto do balão escolhido muda o tamanho (`alcaDe`, `naAlca`, `tamanhoPuxado` em `src/mapaMental.ts`); botões Menor/Maior com nome; mínimo agora 0,2.
- (22/12) Setas do mapa mental: traçado novo em `src/rotaDaSeta.ts` (curva simples se couber; senão contorna balões e obras pelas quinas). `curvaEntre` guarda os últimos caminhos. Entre paredes diferentes continua indo pelo alto, sem desvio.
- (22/12) Mapa mental: colchete por ideia (`c: 1` no nó, opcional; padrão nas ideias novas, `novaIdeia`; `colchetes` em `src/mapaMental.ts`). Apagar não move as outras ideias (`semMexer`); ideia nova em mapa mexido vai para o vazio mais perto (`comLugar`).
- (22/12) Chave solta: é um `MapaMental` só com a raiz `b: "chave"` (`v`: lado, `a`: comprimento), por isso usa o mesmo salvar, arrastar e desviar dos mapas.
- (22/12) Administrativo: partida recuada (z = -0,6; arquivo em x = -3,4), nichos mais claros, `PEDESTAL` no centro da rotunda.
- (22/12) Saídas entre salas passaram para a DIREITA (GaleriaPorDentro: `pe` agora é na parede +x; salasNogueira: vãos trocados, jardim montado espelhado). Mapa salvo onde agora é porta/vidro aparece no mesmo ponto da parede oposta (`trilhaDaParede`), sem alterar o que está salvo.
- (22/12) Regra dos números (reinicia por obra; cor diferente da anterior) conferida nas 12 obras e travada em `obrasApostila.test.ts`.
- (22/12) Peças de madeira enviadas: usada só a flor "Wood Carving 015", virou `salas/nogueira/entalhe.jpg` nas portas fechadas, na mesma cor da porta (pedido do usuário). As outras (painéis Hogwarts/Victorian, porta branca, paredes modulares, moldura de carvalho) não entraram: pesadas ou fora do estilo.
- (22/12) Quadro da parede do fundo: `galerias/empresarial-2-fundo#200` ("Amor Sacro e Amor Profano"), lista `NO_FUNDO` em GaleriaPorDentro; moldura `molduraDourada` em `src/molduras.ts` (serve a qualquer formato comprido). O cartão na apostila fica em "Regência subsidiária" (escolha minha; muda em `obras-apostila.json`). Teste: `fundos-teste.html?salas=1&obras=1&estilo=onda&galeria=empresarial-2&fundo=empresarial-2-fundo%23200`.


## Enxerto do focinho do filhote no labrador (em andamento, NÃO está no app)
- Pedido do usuário: pegar o focinho/boca/queixo INTEIRO do filhote e pôr no adulto, sem mexer na cor.
- `scripts/enxerto-focinho-a.py` (roda em dog-puppy.blend): exporta a frente da cabeça do filhote (1233 pontos, 2260 triângulos, corte 0,2 atrás do olho).
- `scripts/enxerto-focinho-b.py` (roda em labP.blend): apaga a frente do labrador (corte y=-2,21), escala o pedaço do filhote (x 7,2, y 8,3, z 9,9) e cola, tudo no osso Head. Gera labG.blend; depois o mesmo `bichos.py`/`bichos.mjs` do `convL.sh`.
- Resultado do 1º teste: a forma entrou (focinho 7 cm mais curto), mas faltam: UV/cor (ficou bege liso, sem nariz preto), parâmetros `boca` do `civil` (canto/ponta) para a nova forma, e a costura atrás do olho.
- O `labrador.bicho` do app foi restaurado (git); nada disso foi publicado.


## Labrador novo no lugar do adulto (28/12) — agora `labrador.bicho` (o antigo foi apagado a pedido do usuário)
- Modelo: `labrador-dog-no-description-serioulsy.zip` (= `other dog.zip`, iguais): "labrador dog from cotw game", 21.040 pontos, 115 ossos, 107 animações, textura 1024. Os clipes NÃO são alterados; só ganham o prefixo `A_` numa cópia de trabalho (`scripts/labrador-novo.py`).
- Trechos usados: pousa=idle_to_idle_lay_01 (quadro 0, de pé), anda=walk_fwd_01, corre=trot_fwd_01, galopa=canter_fwd_01, senta=idle_to_idle_sit_01, leao=idle_to_idle_lay_01. `COMPANHEIRO.civil` usa `nome: "labrador"`, sem boca/olhos por código (o rosto já vem pronto na malha), `poses: ["senta","leao"]`, `corre: 1.008` (passo medido).
- Falta (vão sendo acrescentados): poses apoio, esfinge, delado, barriga, rosca, convite, coca (usar os clipes do arquivo + o que aprendemos em `scripts/poses.py`); boca/língua/pálpebras por osso (Jaw, Tongue, UpperEyeLid…); `nuca`/`rabo` só estimados; galopa sem medir; foto do rosto de perto.
- Em `sonos()` entrou a cadeia só `["leao"]`, e o teste das cadeias de lado/barriga só vale para quem tem a pose `delado`.
- Só existe a branch `main` (o usuário apagou as outras).

## Filhote novo (28/12) — `filhote.bicho` (o antigo foi apagado)
- Modelo: `puppy_-_stylized_3d_model.glb` (1155 pontos, 82 ossos). Clipes do arquivo intocados; `scripts/filhote-novo.py` ACRESCENTA `novo_senta` (IdleEnergetic) e `novo_leao` (IdleLayDown, quadro 200).
- Trechos: pousa=Walk quadro 40 (rabo no meio, patas no chão), anda e corre=Walk (o clipe Run é galope: patas de trás sem chão, por isso o teste das patas não aceita como corrida), galopa=Run, senta, leao. `poses: ["senta","leao"]`, `corre: 0.612`.
- Falta: poses apoio/esfinge/delado/barriga/rosca/convite/coca (acrescentar), boca/língua por osso, `nuca`/`abana` estimados.

## Dodô: pescoço de lado (28/12)
- Causa: a cabeça girava até 63° em volta de um pivô no peito (x 0.17), atrás do pescoço, e o pescoço entortava. Agora o pivô fica no eixo do pescoço (`nuca: [0.31, 0.74, 0.1, 1, 0.12]`) e, nas aves (`bipede`), a virada da cabeça vale 40%.

## Poses acrescentadas nos cachorros novos (28/12)
- `scripts/poses-novas.py` ACRESCENTA ações `A_novo_<pose>` montadas com quadros de clipes que já existem (os clipes do arquivo não mudam). `bichos.py` agora ignora poses que o bicho não tem.
- Labrador: apoio = idle_to_idle_lay_01 (0–50), esfinge = (0–80), delado = (0–85) + idle_lay_one_off_02 quadro 100 (cabeça baixa, cochilando). Filhote: apoio/esfinge/delado = de pé (Walk 40) → IdleLayDown (quadros 45–75 / 60–120 / 90–300).
- Ainda sem clipe no arquivo (ficam de fora): barriga (de barriga para cima), rosca, convite (reverência de brincar), coca (coçar a orelha). Dormem só em leão / apoio→esfinge→delado.


## Esfinge e cochilo do filhote feitos à mão (28/12)
- `scripts/filhote-poses-a-mao.py` gira os ossos a partir da pose deitada do arquivo: esfinge (peito erguido, patas esticadas, cabeça alta) e delado (corpo rolado de lado, patas no flanco, cabeça descansando). Entram como ações novas `A_novo_esfinge` e `A_novo_delado`; clipes do arquivo intocados.
- Cuidado aprendido: ossos que o clipe não anima guardam o que foi mexido antes; o script zera todos antes de ler cada clipe e antes de salvar (senão a conversão sai deslocada/afundada). Altura mínima de todas as poses = 0 (nada entra no piso).
- Cochilo de lado refeito: corpo rola 63° (não 83°), a cabeça desvira (bochecha no chão, focinho reto) e as patas da frente ficam como o corpo rolou (puxá-las deformava o ombro).
- O filhote NÃO usa a pose `delado` (cochilo de lado): sem foto real de referência, a pedido do usuário. Fica fora de `poses`; a ação segue no .bicho, sem uso. Cadeia de dormir dele: leão, ou apoio → esfinge. Só voltar com foto de referência.

## Escada: esforço do corpo (28/12)
- Em `companheiro.ts` (variável `esf`): na escada, cachorros e gatos (quatro patas, sem os saltadores e a ave) ganham (1) balanço do peito maior, (2) sobe-e-desce do corpo no ritmo da passada (sobe no impulso das patas de trás, desce ao pousar) e (3) ao descer, o peito afunda e a garupa segura o peso. Já existiam: pata por degrau, inclinação do corpo, cabeça para cima/baixo e rabo de contrapeso.
- Não mexi na velocidade na escada (os testes de acompanhar o dono dependem dela) nem no pulo de degrau do gato.
- Piso: no .bicho dos cachorros novos, andar/trote/galope foram erguidos para a altura mínima ser 0 (o galope do labrador descia 2 cm abaixo do chão). Conferido: todos os trechos dos dois cachorros e dos gatos têm altura mínima ≥ −0,003 (comprimentos de corpo).

## Escada: clipes `sobe` e `desce` do gato laranja (28/12)
- `scripts/escada-gato.py ENTRADA-p.blend SAIDA.blend`: parte do `passo` (mesmos 25 quadros), mexe no corpo (sobe: garupa afunda e patas de trás dobram; desce: peito afunda, patas da frente esticam, cabeça baixa) e refaz as pernas com as patas no mesmo lugar. Converter com `sobe=sobe:0:24:1 desce=desce:0:24:1`.
- App: trechos `sobe`/`desce` em `bichoForma.ts`; em `companheiro.ts` o andar se mistura com o clipe conforme a inclinação da escada.
- Só o gato laranja por enquanto. Falta: gato preto, cachorros. Altura mínima dos clipes: −0,001 (ok). Subida ainda não conferida em foto na escada.
- Revertido: o laranjinha.bicho voltou à versão sem `sobe`/`desce` (as patas saíram esticadas e deslocadas no app). O código do app e scripts/escada-gato.py ficam, inertes, para refazer o clipe com as patas certas.

## Gato laranja: andar copiado do preto (28/12)
- As quatro patas do laranja, no passo, viravam palito com gancho ao levantar. `scripts/gato-andar-do-preto.py PRETO-p.blend LARANJA-p.blend SAIDA.blend` copia o desenho das pernas do preto (ação `passo2`), com a altura acertada para nada descer do chão (mínimo +0,001). Converter com `anda=passo2:0:24:1`; trote e galope do laranja continuam os velhos.
- `passo` do laranjinha: 0,457 → 0,571 (medido no clipe novo). `scripts/gato-tornozelo.py` foi um teste que não resolveu; fica só de registro.
- Os clipes de escada (`sobe`/`desce`, scripts/escada-gato.py) seguem fora do modelo; refazer sobre o andar novo.
- Correção (28/12): o lado (x) das patas fica como era no laranja; só o movimento para frente e para cima vem do preto (antes as patas de trás saíam todas para o mesmo lado, vistas por trás). Andar: altura mínima 0.
- Coxa (28/12): `scripts/gato-coxa.py ENTRADA.blend SAIDA.blend [coxa=1.5] [pata=1.25]` engrossa a coxa (osso Hip) e a pata (Ball) de trás do laranja na malha, depois `bichos.py` de novo. Altura do andar refeita para mínimo 0.
- Calcanhar (28/12): `gato-coxa.py` agora mede só o afastamento do eixo e a pata (Ball) não cresce na parte do calcanhar; usar `pata=1.2`.

## Gato laranja: pele esticada (28/12)
- Medida: o laranja tinha ~190 arestas esticadas (>2,2x) por quadro do andar (fitas de malha entre coxa e canela, no quadril e na axila); o preto, 14. `gato-coxa.py` agora suaviza os pesos da pele (`suave=0.5 rep=3`) antes de engrossar: máx 55, média 14.
- `gato-andar-do-preto.py`: a altura das juntas vem da altura do preto acima do chão (pé de trás desce em diagonal, não fica suspenso) e o recuo da perna é limitado (`RECUO`, 4º argumento, 0,7).
- `passo` do laranjinha: 0,756. Mínimos de altura: 0 em pousa/anda/corre/galopa.
- Para comparar gatos: desenho próprio a partir do .bicho, mesma fase e mesma pata (não é foto do app).
- Preenchimento da coxa (`enche=` em gato-coxa.py): testado com bola (1.0, enorme) e 0.42 (quase invisível); não resolve a faixa fina, que é a canela/pé de trás esticados. Desligado por padrão; o modelo do laranjinha não o usa.

## Bengal (em teste, NÃO está no app)
- Modelo do usuário (Sketchfab, CC-BY-NC-4.0, autor Nyilonelycompany: só uso não comercial, precisa de crédito). Só tem uma animação em CÍRCULO (ciclo de passo de 32 quadros, início no quadro 91 depois de tirar a deriva do osso raiz).
- `scripts/bengal-reto.py`: tenta endireitar a coluna curva do trecho anda no .pos. Ainda não presta: o ombro e o pescoço saem esticados. Falta refazer e decidir a licença antes de pôr o .bicho no repositório.

## Gato laranja saiu (29/12)
- Pedido do usuário: só fica o gato preto. `administrativo` passa a usar o mesmo gato preto (`GATO_PRETO`); o "Gato laranja" saiu da lista de escolha (quem tinha escolhido volta ao de cada matéria); `laranjinha.bicho` apagado (está no histórico do git, e os scripts `gato-*.py` continuam no repositório).
- Dodô na escada: o usuário quer pulinhos, um degrau de cada vez (ainda não feito).

## Dodô: escada aos pulinhos (29/12)
- Pedido do usuário: o dodô sobe e desce a escada pulando, um degrau de cada vez.
- `Bicho.pula` (só o DODO): onde há degrau perto (à frente, atrás ou debaixo, diferença > 2 cm) ele usa o salto da lebre (`pula()`), mirando a quina do degrau de cima e pousando um palmo dentro dele (comprimento do pulo até 0,52 m); no plano anda como sempre. Parado entre os pulos usa a pose `pousa`; no desenho, o corpo sobe e desce como o da lebre (`hop` em `companheiro.ts`).
- Teste novo com uma escada de 16 degraus como a do app (tread 0,2875 m, subida 0,172 m): sobe até 2,75 m e desce até 0, com mais de 12 pulos em cada sentido.
- Não conferido em foto: o roteiro de fotos manda o bicho andar sozinho e a câmera não o acompanha.
- Ajuste (29/12): na escada real o chão é uma rampa lisa com os degraus por cima; a quina agora se mede pela altura do degrau (`terreno.degrau`), não pela rampa (antes o pulo saía com 16 cm). Pulos mais altos (arco x2,6), mais rápidos (0,3 s) e quase sem pausa quando você está longe: desce a escada real em ~6 s (eram 14 s e ele ficava para trás e reaparecia). Simulação na escada real do app: dodô em cima, você embaixo.

## Dodô: cabeça parada no andar (29/12)
- Pedido: cabecinha paradinha, no máximo como uma galinha, bem suave. `scripts/dodo-cabeca.py dodo.bicho 0.85` troca o balanço da cabeça e do pescoço pela média do ciclo (vai e vem da cabeça: 0,122 → 0,018 do comprimento do corpo). Roda UMA vez só (cópia antes: guardar o arquivo do git).

## Jimmy tirado do Prumo (29/12)
- Pedido do usuário (o Jimmy faleceu): sai tudo o que fala dele. `casa.ts` sem as 8 tarefas dele; `tresDeHoje` agora mostra duas diárias + uma semanal/mensal (antes: Jimmy fixo + 1 diária + 1 outra); testes ajustados; planner impresso sem ele; celular reconhece "Tarefas: ... casa".
- Migração 195: o horário da rotina vira só "Rotina da casa". As migrações 147 e 183 ainda trazem o nome (já aplicadas nos bancos; não se edita migração aplicada). As marcas antigas em `casa.AAAA-MM-DD` com ids `jimmy-*` são ignoradas.

## Companheiro preso debaixo da escada (29/12)
- O app tem chão debaixo da escada. Se o bicho fica nesse chão enquanto você está em cima (andar diferente > 0,6 m, a menos de 3 m no plano, sem mudar de altura por 8 s), ele reaparece perto de você com a entrada suave (`preso` em `companheiro.ts`). Simulado na escada real do app e coberto por teste.

## Porta de correr espera o bicho (29/12)
- `abrirPortas` (GaleriaPorDentro): a porta abre se VOCÊ ou o bicho (gato/cachorro/dodô visível) estiver a menos de 2,5 m dela, no mesmo andar; só fecha depois que o bicho passou e se afastou. Não conferido em foto.

## Corpo na escada: degrau a degrau (29/12)
- Queixas do usuário: um degrau passa pelo corpo do gato; ele sobe e desce como se a escada fosse uma rampa. Causa: a altura do corpo era a média das 4 patas, que trocam de degrau uma de cada vez (vira rampa) e a quina podia ficar na altura da barriga. Agora, com `terreno.degrau`, a altura da metade da frente e da metade de trás do corpo é a do MAIOR degrau debaixo de cada metade (em `companheiro.ts`, bloco `metade`), nunca abaixo da altura das patas. No plano nada muda.
- Não conferido em foto (o roteiro de fotos não enquadrou o gato nessa escada): o usuário confere no app.

## Gato preto: clipes de escada `sobe` e `desce` (29/12)
- `scripts/escada-gato.py` (agora lê o nº de quadros do `passo`) rodado no `gatopreto-p.blend`; convertido com `sobe=sobe:0:19:1 desce=desce:0:19:1` além dos outros trechos. `gato.bicho` foi de 2,9 para 4,0 MB (cópia antiga fora do repo).
- No app o código que mistura `anda` com `sobe`/`desce` conforme a inclinação já existia (`companheiro.ts`, `f.trechos.sobe`). Subindo: garupa afunda e patas de trás dobram; descendo: peito afunda, patas da frente esticam. Não conferido em foto no app (o roteiro de fotos não enquadrou a escada): o usuário confere. Para voltar: `git checkout HEAD~1 -- public/galerias/salas/bichos/gato.bicho`.

## Medidas do degrau e do passo de cada bicho (29/12) — para a patinha cair em cada degrau
**Escada de ferro da Sala 9** (`ESCADA` em `salasForma.ts`, DEGRAUS 16): fundo do degrau = RUN/16 = 4,6/16 = **0,2875 m**; altura = D/16 = 2,75/16 = **0,172 m**; largura 2,2 m. Inclinação ≈ 31°. Proporção altura:fundo ≈ 0,60.
**Regra (gato, já feita):** o ciclo do passo na escada mede **2 degraus = 0,575 m** (2 × fundo). Assim as duas patas da frente se alternam, uma em cada degrau, e a pata de trás vem logo atrás. A pata da frente pisa no **meio** do degrau. Código: bloco "na escada, o passo mede DOIS degraus" em `companheiro.ts` (a fase do passo passa a depender da posição no degrau, medida no terreno por `degrau()`, e não mais da distância andada). Funciona em qualquer escada: mede fundo e altura do degrau no terreno (aceita fundo 0,15–0,5 m e altura 0,08–0,3 m).

| bicho | passo×tam (m por ciclo, no plano) | ciclo na escada (2 degraus) | fator | situação |
|---|---|---|---|---|
| gato preto | 0,74 × 0,62 = **0,459** | 0,575 | ×1,25 (passo mais longo) | feito (clipes `sobe`/`desce` + fase presa ao degrau) |
| filhote | 0,621 × 0,56 = **0,348** | 0,575 | ×1,65 (passo muito mais longo; talvez 1 pata por degrau não caiba) | a fazer — mesma regra do gato, avaliar visual |
| labrador | 0,56 × 1,05 = **0,588** | 0,575 | ×0,98 (quase igual já!) | a fazer — só travar a fase no degrau; falta clipe `sobe`/`desce` |
| lebre | 1,38 × 0,46 = **0,635** | — | — | anda aos saltos (`salta`): cada salto = 1 degrau, não usa o passo |
| dodô | 0,416 × 0,62 = **0,258** | 0,2875 (1 degrau/ciclo, é ave de 2 pés) | ×1,11 | já sobe aos pulinhos (`pula`), um degrau por pulo |
Como aplicar a outro bicho de 4 patas: o bloco só liga se `!bipede && !salta && !pula`; a conta usa `apoioF` (fase do meio do apoio da pata da frente, medida no clipe `anda`) e `peF` (onde essa pata pisa à frente do centro). Para o cachorro, conferir que `chao.anda[0]` é mesmo a pata da frente.
- **Estado (29/12):** a trava da fase no degrau (gato) passou em tipos, testes e build, mas NÃO foi vista em foto: o teste do ambiente teletransporta o gato para o topo. O usuário confere no app; se piorar, remover o bloco "na escada, o passo mede DOIS degraus" em `companheiro.ts`.
- **Teste de altura (29/12):** na escada o gato fica 15 cm mais alto (`ESC_SOBE` em `companheiro.ts`, suave), a pedido do usuário para ver se o corpo está afundando no degrau. Se não ajudar, é só zerar `ESC_SOBE`.
- **Decisão do usuário (29/12):** na escada externa o bicho pode sumir e reaparecer de uma vez perto dele quando ele olha para outro lado ou está de costas. Ele prefere assim. NÃO trocar por subida lenta nem esconder isso.

## Dentro das salas o bicho nunca some (29/12)
- Pedido do usuário: o sumir e reaparecer de uma vez só vale na escada de FORA (cânion do Tributário). Nas salas ele sempre volta andando, subindo e descendo. `Terreno.externa` (GaleriaPorDentro: parte de fora visível) liga as regras antigas (>9 m longe, 8 s preso); nas salas os limites sobem para 30 m e 45 s, só como último recurso (`limiteSumir` em `companheiro.ts`). Teste em `companheiro.test.ts` cobre TODOS os bichos (gato, filhote, labrador, lebre, dodô). Sem `externa` no terreno (testes), vale a regra antiga.
- **Os 15 cm de teste foram tirados (29/12):** `ESC_SOBE = 0`. A altura extra ligava e desligava a cada degrau e dava 'coices' no gato subindo.

## Dodô: corridinhas, bico parado, sem beirinhas (29/12)
- **Corridinhas para te alcançar:** `DODO.corre = 0.8` (≈0,94 m/s no máximo, o dobro do andar de 0,49); o mesmo clipe `anda`, com os passinhos mais rápidos pela distância. Só aparece quando ele está longe; perto, `fim` o desacelera.
- **Bico e cabeça parados no andar:** `scripts/dodo-bico.py` (3 partes, NÃO idempotente, já aplicadas no `dodo.bicho`): (1) cancela o desvio do bico (curso 3,7 cm × 6,8 cm × 6,7 cm → ~0,4 cm); (2) a MANDÍBULA abria e fechava no andar (5,7–10,2 cm; parado 7,1) → fixa em 7,0; (3) a cabeça acenava em torno do bico (nuca 7 cm) → cabeça como bloco rígido (curso médio 1,9 cm). Cópias antigas fora do repo. Em dois quadros ainda aparece uma pontinha caída no bico, que parece ser da modelagem (a conferir no app).
- **Sem beirinhas:** `Passeio.largo()` exige chão de verdade (e `pode`) dos DOIS lados do corpo (0,22 × tam) antes de cada passo; se já está numa faixa estreita, deixa sair. No salto: só o dodô (`pula`); a lebre fica como estava (a regra atrapalhava os saltos curtos dela). Teste: tábua de 16 cm no caminho.

## Porta sem mancha, cabeça da lebre, sombras que seguem a luz (29/12)
- **Mancha escura no vão da porta tirada:** era a PENUMBRA do corredor (piso, paredes e teto escurecendo + fundo preto) criada na saída de cada sala (`GaleriaPorDentro`, bloco "a saída desta sala já nasce em PENUMBRA"). Agora não é criada nas salas do Tributário (`ehTributario`, que inclui as do Civil). Administrativo e Empresarial continuam como estavam. Não conferido em foto.
- **Lebre fazendo "não" com a cabeça:** durante os saltos ela ficava olhando para você, e o corpo gira a cada salto. Agora, saltando, `vê` fica desligado, `p.guia` conta 20% e a cabeça vira 2,5× mais devagar (`companheiro.ts`).
- **Sombras que seguem a luz:** `Terreno.luz` (companheiro) + implementação em `GaleriaPorDentro` (`luz:` no terreno): fora, o SOL (`SOL` agora exportado de `escadaNaRocha.ts`) → sombra comprida (k = 1,33) na diagonal oposta ao sol; dentro, o foco do teto mais perto → sombra curta, para longe dele (k = distância horizontal / altura do foco, máx. 1,2). A mancha vira elipse esticada e deslocada. Sem `luz` (testes), fica como antes. Não conferido em foto.

## Medidas por sala, poleiros e a lebre (29/12)
- `src/medidasEscadas.ts`: tabela de TODAS as salas (Constitucional/estilos planos, Tributário, Civil, Administrativo, Empresarial) com tipo (plano, rampa, degraus), inclinação máx., caixa e medidas; teste `medidasEscadas.test.ts` obriga a registrar sala nova (regra também em `public/galerias/REGRAS.md`). Constitucional: piso plano. Empresarial: escada de 16 degraus (fundo 0,2875, altura 0,172, largura 2,2, ~31°). Tributário/Civil/Admin: rampas medidas por varredura do piso físico (patio 20°, recinto 9°, vozes 49°?, solidariedade 21° a −0,6 m, nascimento 31°, capacidade 20°, mezanino 43°, plenário 24°; fortaleza: escada de 2 lances × 12 degraus, 0,325 × 0,2).
- **Poleiros (esculturas, bases, bancos):** o usuário lembrou que os bichos sobem em tudo que alcançam. Gato: já subia (`acharPoleiros`, blocos até 1,5 m, obras até 3,7 m). **Lebre agora também**, até `ALCANCE_LEBRE` = 0,9 m (`companheiro.ts` e `medirPoleiros`). Teste: banco de 0,45 m sobe; 1,4 m não. Cachorros e dodô não sobem em esculturas.
- A varredura do `vozes` (49°) e `mezanino` (43°) é só o piso físico; pode ser quina de guarda-corpo. Conferir no app.

## Borboletas e pássaros não voam no meio do metal (29/12)
- Pedido: "pousam, mas não podem voar no meio deles". `src/solidos.ts` (`solidoDe`) marca em voxels de 12 cm a malha da torre de ferro (`escada.glb`, corrimões e degraus), repetida a cada andar; `construirFora` guarda `g.userData.metal` e a varanda do cânion (`habitantes.ts`) passa isso como `Recanto.solido`.
- `Vida.voar` (bichos.ts): se a curva entra no metal (fora da decolagem e do pouso), tenta curvas mais altas ou mais para o lado; o tremido da borboleta nunca a põe dentro. Pousar no metal continua valendo.
- Teste: grade de metal no caminho; ninguém voa dentro dela e todos ainda pousam. Não conferido em foto: o usuário confere no app.

## Corrimão (mureta) em frente à porta da torre tirado (29/12)
- Pedido do usuário: "tire a mureta" (e a sombra dela) na porta de saída do Tributário (Sala 9). No `escada.glb` a única peça ~1 m de altura ali era o corrimão do patamar (z -1,34 a -1,38; tubos a 1,06 e 0,71 m e dois postes em x -0,62 e 0,74). Tirei 64 triângulos (viram triângulos colapsados, mesmo tamanho de arquivo): faixa z∈[-1,52;-1,3], y∈[-0,05;1,12], x∈[-3,5;2,2]. Cópia antes: não versionada (git tem a anterior). `solidoDe` ignora triângulo colapsado.
- Não consegui renderizar a porta aqui; se a "mureta" que o usuário vê for outra peça, falta achá-la (perguntar a posição). O passeio continua limitado pela física (`pisoDoCaminho`), o patamar não ficou "caminhável" por isso.

## Um pouso, um bicho (29/12)
- Usuário: duas borboletas ficavam uma sobre a outra, se misturando. `Vida` agora tem grupo por `Recanto` (`GRUPOS`); `tomado(q)` recusa pouso a menos de 35 cm (e 60 cm de altura) de outro bicho pousado ou a caminho; vale em `sorteiaPouso`, `maisPerto` e `voar` (se o lugar já tem dono, segue voando). Teste: 5 bichos, 6 flores, 600 s, nunca juntos. Em testes, `vive` usa recanto próprio.

## Vaso fora do vão das portas (29/12)
- Usuário (print da Sala 10): "o vaso está no meio da porta". Em `GaleriaPorDentro` (bloco dos vasos) a área proibida em volta da entrada e da saída subiu de 2,2/1,9 m para 3,4 m nas salas do Tributário/Civil (`ehTributario`). Não conferido em foto; o vaso vai para outro canto livre. Se ainda tapar a porta, dizer qual (entrada ou saída).

- **Corrimão da porta da torre VOLTOU (29/12):** o usuário mandou voltar ("volta com a barra que tirou"). `escada.glb` restaurado ao original (idêntico ao do git). A "mureta" que ele vê não é esse corrimão; continua por achar (pedir a posição). `solidoDe` segue ignorando triângulo colapsado (inofensivo).

## Sombra do bicho: sol só lá fora (29/12)
- Usuário: "o labrador está flutuando". A sombra do sol (comprida, fraca) valia sempre que a porta de fora estava visível, mesmo com o bicho dentro da sala ou no túnel; ficava deslocada e quase sumia. Agora `luz` só usa o sol quando o bicho está além da porta (z local do corredor < -1,85); antes disso vale a sombra comum / do foco do teto. Não conferido em foto.

- **Cache do `escada.glb` (29/12):** o usuário seguia vendo o corrimão sem os tubos (só os postes) mesmo depois de restaurar o arquivo: o app guardava o `.glb` antigo. `traz` (escadaNaRocha.ts) agora pede `nome?v=2`; **ao trocar um .glb de `tributario/fora/`, subir esse número.**

## Galeria do celular: conferência de atualização (29/12)
- Pedido: "verifique se sempre está sendo atualizada com as novas obras, salas e galerias". Conferido no código: obra/título/mapa/adesivo/esfera/seta/número novos refazem sozinhos (`marcasDaSala`); sala ou galeria nova entra na 1ª visita (só a sala visitada e com o usuário parado 5 s; o celular lista tudo que está em `Prumo/galeria`).
- `VERSAO_DAS_FOTOS` estava em 4 desde 26/12; várias mudanças visuais depois (cânion, jardins, vasos, Sala 9, plantas, portas). Subi para 5: cada sala é refotografada na próxima visita. Regra de subir a cada mudança visual agora também em `public/galerias/REGRAS.md`.
- Limite conhecido: sala nunca visitada não vai ao celular. Se quiser, dá para fazer uma varredura em segundo plano que visita todas.

## Galeria do celular: mais pontos 360° e salas sem obra (29/12)
- Pedido: 360° em todas as salas, em vários pontos (obras, fora das obras e mapas mentais); Empresarial não subia. Causa: `mandarAoCelular` exigia `info.obras.length`; sala sem obra nunca ia. Tirei a exigência.
- `pontosDeFoto(sa, nomes, info)` agora tem: Entrada, frente de cada obra, **um ponto de frente para cada mapa mental** (até 6, "Mapa mental N: raiz") e **até 6 pontos livres** ("Sala, ponto N") a ≥4,5 m uns dos outros. Cada ponto liga aos 8 mais próximos (antes: todos). `VERSAO_DAS_FOTOS` = 6.
- Teste (envio simulado): sala de Empresarial sem obra → 6 pontos, 3,3 MB. Mapa mental ainda não testado em foto.
- Vale para TODAS as matérias (Constitucional, Tributário, Civil, Administrativo, Empresarial), mas só sobe a sala VISITADA com o usuário parado 5 s. Sala nunca visitada não vai.
- Ainda não feito (pedidos do usuário): pet na foto/sala do celular; porta aberta + ponto na escada com botão de subir/mudar de galeria.
- **Regra (29/12):** tudo da galeria do celular deve ser automático (ver `public/galerias/REGRAS.md`). Pendentes: passeio automático por todas as salas; pet na foto; porta aberta + ponto na escada com botão de subir/mudar de galeria (exige APK novo).

## Celular elegante + galeria por matéria + refazer (29/12)
- **Avisos**: as bolinhas dos dias (D S T Q Q S S) são círculos de 32 px, em linha própria, espalhadas na largura do cartão.
- **Galeria no celular**: lista em 2 níveis (Matéria → Salas da matéria → entrar). Dentro da sala há uma barra embaixo com os pontos agrupados: Entrada · Obras · Mapas mentais · Pela sala (toque troca de ponto). Cada ponto agora traz `tipo` (`PontoDaSala.tipo`); salas antigas são classificadas pelo nome. `VERSAO_DAS_FOTOS = 7` (o PC reenvia as salas já visitadas).
- **Refazer**: tarefas e passos da aula marcados no celular entram em "Feito agora" (só do dia) com botão **Refazer**. Novas ações no Drive: `tarefa {id, feita}` e `desfazBloco {id}`; o PC aplica em `src/syncDb.ts` (`concluirTarefa(id, feita)`; `desfazBloco` desce o contador da aula). Revisões (Lembrei/Esqueci) ainda não desfazem.
- **Passeio automático** (PC): com a galeria aberta e o usuário parado há 90 s, fotografa a próxima sala ainda não enviada e volta ao lugar. Testado: sala enviada, posição restaurada.

## Celular: "Salvar e sincronizar" mostra o resultado (29/12)
- Antes: ao tocar, a tela trocava para Hoje e, sem dados do PC, só aparecia "Buscando o dia…". Agora fica na tela Ligação, o botão vira "Sincronizando…" e aparece um cartão: verde (dia do PC recebido), vermelho (sem internet / senha errada / **Drive conectou mas o PC ainda não mandou o dia**).

## Sincronização de 5 em 5 minutos (29/12)
- PC (`src/App.tsx`) e celular (`celular/src/main.ts`): rodada automática a cada **30 min** com o app aberto (era 30 s). Continua sincronizando na hora ao abrir, ao voltar para a janela e, no celular, ao marcar/refazer algo.

## Pescoço do labrador mais curto (29/12)
- `Bicho.encurta` ([x, y] em comprimentos): o shader leva a cabeça para trás/cima proporcional ao peso `cabeca`, então o pescoço encolhe no meio. Labrador: `[-0.075, 0.03]`. Conferido em fotos de lado (andando e virando). Falta: curva do corpo ao virar (patas de trás se cruzam).

## Seta liga onde o usuário toca na categoria (29/12)
- Antes: a ponta de uma seta numa esfera de categoria era sempre o meio dela (`p:[0,0,0]`). Agora é o **ponto tocado** (balão ou casca), guardado em relação ao meio da esfera (acompanha se ela mudar de lugar). Setas antigas (`[0,0,0]`) seguem saindo do meio. `mesmaPonta` na esfera compara o ponto (< 6 cm = mesma ponta). Não vi em foto (só tipos/testes): conferir no app.
- **Pescoço com a cabeça virada** (29/12, depois do aviso do usuário): com `olha.x` grande a cabeça gira em volta do pescoço e ele parecia comprido; o shader agora encolhe mais o recuo (x, até +80%) e sobe menos a cabeça (y, até −60%) conforme vira. Conferido antes/depois em 4 ângulos.

## Celular: faixa vermelha FIXA durante a sessão do Arthur (29/12)
- `#faixa-fixa` (celular/src/main.ts, `faixaFixa`): fica fora do desenho do app, `position: fixed` no alto, z-index acima de tudo (inclusive a galeria 360°), pulsa em vermelho ("NÃO ENTRE NO QUARTO") e atualiza a cada 15 s e ao voltar ao app. Amarela nos 5 min antes. Some sozinha quando a sessão acaba. Testado com relógio simulado (seg 19h: vermelha; 21h30: some). Já existiam o aviso fixo na barra e a faixa por cima dos apps (Android, `PrumoSessao.kt`) — continuam.

## Faixa vermelha da sessão com o Prumo FECHADO (29/12)
- Android (`celular/android-extra/PrumoSessao.kt` + `aplicar.sh`): a janela por cima dos apps agora é uma **faixa vermelha de ponta a ponta** (15 sp, negrito, "SESSÃO DO ARTHUR até 21h00 — NÃO ENTRE NO QUARTO"), não mais a pílula vinho discreta. A notificação fixa passou a canal **importante** (`sessao2`) e vermelha.
- Funciona sem o app aberto: alarme exato → serviço em primeiro plano → janela. Novo `SessaoBoot` (BOOT_COMPLETED / MY_PACKAGE_REPLACED / TIME_SET / TIMEZONE_CHANGED): recria os alarmes depois de reiniciar o celular (antes só voltavam ao abrir o app).
- Precisa, uma vez, de "Aparecer sobre outros apps" ligado à mão (sem isso fica só a notificação vermelha). Os alarmes cobrem as próximas 20 sessões gravadas em prumo-widget.json (abrir o app renova). Kotlin não compila aqui: conferir o build do CI e testar no aparelho.
- **Amarela 15 min depois** (celular, app e Android): vermelha até o fim da sessão; depois "Sessão do Arthur terminou às 21h00 — pode ter atrasado: confira antes de entrar no quarto" em amarelo por mais 15 min (`FOLGA_SESSAO` / `SessaoAgendador.FOLGA`). Testado com relógio simulado: 19h vermelha, 21h05 amarela, 21h20 some.
- **A faixa não fecha** (prioridade máxima): no app não há botão de fechar e fica fora do desenho; no Android o serviço é `START_REDELIVER_INTENT` (volta se o sistema o matar), a notificação é ongoing + categoria alarme + `setDeleteIntent` (se dispensarem, o receiver a repõe) e um vigia de 15 s repõe a janela vermelha por cima dos apps se ela sair da tela. Kotlin não compila aqui: ver o build do CI e testar no aparelho.

## Balões NO AR (placas 3D flutuantes) (29/12)
- Botão novo (nuvem) ao lado do "Balão": clica em qualquer lugar da sala e o balão fica **flutuando** ali, de frente para quem clicou (0,8 a 2,4 m). `MapaMental.a = 1`. Os balões fixos na parede continuam como estavam.
- `PapelDoMapa` (mapaNaParede.ts): com `a`, usa `trilhaNoAr` (linha reta no ar, sem parede) e `placaPlana`: **frente**, **verso espelhado** (o mesmo escrito lê certo por trás; clicar no verso edita igual) e **5 fatias escuras** entre os dois que seguem o contorno do balão (espessura `ESPESSURA` = 3,5 cm). Escreve na profundidade (placa de verdade, não papel colado).
- Testado em foto: de frente, de quina, de lado (vira só uma linha fina) e por trás. Testes em `placaNoAr.test.ts`.
- Limites: para MOVER uma placa no ar, hoje se arrasta como as outras (gruda numa parede); falta arrastar pelo ar. Setas partindo de placa no ar usam o mesmo caminho dos balões soltos: conferir no app.

## Pescoço do labrador, de novo (29/12)
- `encurta` do labrador: -0,075 → -0,2 (e a cabeça 5 cm mais baixa, y -0,05); com a cabeça virada o encolhimento sobe de 1,8× para 2×. Foto de lado e com a cabeça virada para trás: pescoço curto.
- Fotos nas escadas: Empresarial sala 1 tem escada (z −12,8 a −17, desce 16 degraus). Corpo acompanha o degrau (±1,6 cm). Script de foto em teste usa `window.__THREE` (só na página de teste).

## Labrador: volta ao pescoço original (29/12)
- Tirei o `encurta` do labrador (remendo). O modelo original tem pescoço normal (45% das costas). Em vez disso, a virada da cabeça (`olha.x`) é limitada a ±0,6 só no labrador. Funções (poses, passos, fase) intactas. O `encurta` continua existindo no shader para outros bichos.

## Estela de Hammurabi na Sala 9 (29/12)
- `pôrEstela` em GaleriaPorDentro.tsx carrega `salas/estela-de-hammurabi.glb` quando a sala é `incidencia`; 2,25 m de altura, de frente para a sala, `ESTELA` em salaFenda.ts (x −6,75, z −7,2, virada para o centro; foco SpotLight quente) e bloqueio no `piso`. Licença CC-BY-NC-SA 4.0: crédito no LEIA-ME-estela.txt.
- Usei o segundo zip do usuário (`poly.glb`, com normal e rugosidade); o primeiro era o mesmo modelo só com cor.
- Fotos na página de teste: `fundos-teste.html?tributario=1&de=8&salas=1`.
- **Base da estela e vaso (29/12):** a base do modelo (chão do museu) era rasgada e branca: cortei o modelo acima do plinto (o .glb agora só tem a estela, com vértices recompactados) e pus uma base limpa de pedra escura (caixa 0,12 m) em `pôrEstela`. O vaso automático que ficava ao lado da estela foi para a quina marcada pelo usuário (`VASO_DA_QUINA`, canto da parede esquerda com a da entrada).

## Escultura = quadro = obra (29/12)
- A estela agora é obra de verdade: chave `estela#hammurabi` (`CHAVE_DA_ESTELA`), registrada em `grupos` e `alvos`; aceita NÚMERO (modo afixar; `Leitor.tsx` e `testeFundos.tsx` deixam passar o prefixo `estela#`), e o CLIQUE abre no cenário (`ObraTelaCheia`: holofote, giro, zoom, adesivos, título). O nó do .glb se chama `sculpture.hammurabi`, com a frente para +Z (a sala gira 90° para olhar para +x). Testado em foto: número preso, caixa de texto, e tela cheia.

## Fotos dos bichos na escada (30/12)
- Câmera de teste solta: `window.__camLivre = [x, y, z, yaw, pitch]` (só teste, em `GaleriaPorDentro.tsx`) fotografa de lado sem mexer em quem visita. Com paredes escondidas e uma linha amarela com o perfil dos degraus, deu para ver cada pata.
- **CORRIGIDO na seção "Bichos na escada, com o degrau de verdade": esta conferência usou a RAMPA (`t.piso`), não os degraus, e a conclusão abaixo estava errada.**
- Resultado: labrador, gato, filhote e dodô pisam nos degraus (descida e subida); o que parecia "pata flutuando" era a pata no ar, no meio do passo. Lebre salta vários degraus de uma vez e pousa na linha. Nada mudou no comportamento dos bichos.

## Gato subindo a escada (30/12)
- Defeito achado em foto: no trote, o gato subia com a traseira caída e a perna de trás esticada, mostrando o avesso rosado da pele.
- Conserto em `src/companheiro.ts`: (1) na escada o bicho de quatro patas nunca corre nem galopa (`emEsc`, usa o passo "anda", que trava as patas nos degraus); (2) na escada a velocidade fica no passo calmo (`naDegrau`); (3) o corpo pode afundar `0,2 × tam` no degrau mais alto (`folga`), para a perna do degrau de baixo não esticar.
- Conferido em foto: labrador, filhote e gato (descendo e subindo), dodô e lebre (subindo, com movimento real). Sobra uma mancha rosada pequena no gato em poucos quadros, no fim da escada.

## Bichos na escada, com o degrau de verdade (30/12)
- Na escada, `t.piso` é uma RAMPA lisa; a altura real do degrau é `t.degrau(x, z, h)` (até 17 cm abaixo). Teste de pata na escada tem de usar `degrau`. Cada bicho foi fotografado 50x subindo e 50x descendo, com o perfil real; depois dos últimos ajustes, 25+25 de novo em gato, filhote e labrador, e 50+50 no dodô.
- Quatro patas (`src/companheiro.ts`): o corpo segue a inclinação MÉDIA dos degraus (`media`), sem atraso, e gira no eixo certo (x = 0); `acerta()` limita a perna DEPOIS do corpo, no mesmo quadro (`ESTICA` e o teto de encolher). Perna medida: gato 0,3 a 1,35 do tamanho (antes 1,8 e invertida), filhote 0,3 a 1,38 (antes 2,3), labrador 0,5 a 1,25.
- Gato: corpo um tico mais alto na frente (a perna dele mede um degrau); o clipe `sobe/desce` não é mais usado, porque dobrava as patas duas vezes (continua no arquivo); o avesso avermelhado da coxa vira pelo preto (`gatoU`).
- Filhote: a pata da frente recolhida no modelo parado era tratada como de trás e entrava no degrau; agora `vao` separa frente e trás.
- Lebre: inclina com a escada (`ladeira`) e sobe o que faltar (`calco`) para as patas não entrarem na pedra.
- Dodô: pé e corpo vão no mesmo quadro (perna 0,5 a 1,2; antes 2,3); dobra as pernas no impulso e no pouso (`mola`); só pousa onde o pé cabe no degrau (`cabe`); correndo usa o clipe `anda` (sem clipe `corre`, o desenho quebrava com erro).
- Pata raspando na quina: `acerta` usa o degrau mais alto debaixo da sola inteira. Dodô: vira de frente parado antes de descer, agacha e pousa sem escorregar. Em 500 fotos (5 bichos, subindo e descendo), 2 encostam 3–4 cm por um quadro. Gato: ver a seção "Pata encosta no degrau".

## Bico do dodô firme (30/12)
- Andando, o corpo gingava e levava a cabeça: a ponta do bico ia de um lado para o outro. Uniform `firme` (x = quanto, y = vaivém para a frente): a cabeça fica parada, só com o vaivém de cada passo; andando, a ave olha para a frente.
- `firme.z`: o bico do modelo era torto ~1 cm para um lado; volta ao meio da cabeça (parado e andando).

## Pata encosta no degrau (30/12)
- Dodô: parte da altura real do degrau (flutuava 8 cm antes do pulo) e encolhe a perna só um pouco ao pousar (mínimo 0,72; antes 0,5).
- Lado de cada pata pelo MOVIMENTO (`ladoDaPata`, atributo `pata`): as patas da frente do gato se tocam no meio e saíam rasgadas. Peso da perna espalhado pela malha (`pernaDe`, atributo `segue`, uniform `rijo` só na escada): a coxa não afina mais.
- `degrauAdegrau` (quatro patas andando na escada): no ar, a pata já sabe onde vai cair e se adianta ou atrasa (`cabe`, até 0,1 do corpo) para caber inteira no degrau; no chão, fica presa na altura dele (`presa`, `firmeEm`). Com alcance maior que 0,1 a perna de trás vira elástico.
- Medido só com a pata pisando (encosta = de -2 a 3 cm): gato descendo 55-72% -> 79-96%, subindo 48-67% -> 72-78%; labrador 53-96% -> 86-98%; filhote também melhorou, com poucas amostras (uma pata dele nunca é contada como pisando).

## Gato subindo, pata de trás e lebre na escada (30/12)
- `alt1` usa sempre o degrau: quando a pata passava na altura do corpo, usava a rampa e ela pulava 10 cm.
- `agachado`: se a perna que pisa não alcança, o corpo abaixa um pouco (antes a pata saía do degrau). `garupa`: descendo com a pata de trás ainda no degrau de cima, a garupa sobe.
- Pata de trás (fotos do usuário, "cuidado"): a perna tem comprimento máximo (`atrasMax`, `pernaMax`, `traz`); ao passar da beirada, a pata solta e desce (`soltou`), sem ficar pendurada fora da quina.
- Encosta quando pisa: gato descendo 89-96%, subindo 87-94%; labrador 95-99%; filhote 80-100% (poucas amostras).
- Falta (labrador): encostou a pata na quina em 2 de 100 fotos (5 e 10 cm, um quadro).

## Lebre sem tranco na escada (30/12)
- `planeja` calcula o salto inteiro quando ele começa (21 pontos: altura e inclinação), com limite de velocidade para subir e descer; `contorno` tira o desenho do corpo por baixo e `assenta` acha a altura em que ele apoia sem entrar no degrau. Custa 4 a 6 ms uma vez por salto (medido sem placa de vídeo).
- A conta inclui a barriga (raspava na quina ao subir) e a pata de trás quando ela junta o corpo ao pousar.
- Maior mudança de altura de um quadro para o outro: 10-12 cm -> 4,9 cm (a velocidade normal do salto). No apoio, encosta em 81-84% dos quadros (antes 87-88%: agora ela sai do chão um pouco antes). Raspa 3-4 cm em 4 de 446 quadros.

## Pata de trás do gato descendo e trava da pedra (30/12)
- Regra do usuário: só o MEIO da pata pode encostar na quina, até **0,5 cm** (o pelo cede ali, dentro da pedra). Mais que isso não pode.
- `desviaDaPedra`: última conta de cada pata na escada, com os pontos reais da sola (`solasDe`). Passou do limite, a pata desvia até 5 cm para o lado livre; sem lugar, sobe. Vale para gato, labrador e filhote.
- Pata de trás dobrando na descida: em cima da beirada ela agora atravessa de uma vez (`salta_`), e a garupa sobe mais e mais rápido (`garupa`) quando a perna está dobrada. Em 4 descidas, perna abaixo de 40% do comprimento: 78 -> 8 quadros (de uns 1.580); abaixo de 50%: 236 -> 32. Em troca, a perna passa de 130% em 123 quadros (antes 85).
- `rijo` liga já na chegada da escada (`emEsc`): no primeiro degrau a pata balançava com o corpo.
- Medido com a régua de 0,5 cm (uma descida e uma subida de cada): gato 19 -> 0 patas dentro da pedra, filhote 12 -> 0, labrador 22 -> 1 (1,5 cm, no ar, virando no topo).
- Falta: numa ou noutra passada a pata de trás do gato ainda dobra por 1 ou 2 quadros na quina.

## Calcanhar do labrador no degrau (30/12)
- A trava (`desviaDaPedra`) olhava só a sola (6 cm). Agora olha até 16 cm do chão: calcanhar e começo da canela. Roda por último, depois de o corpo inclinar (`u.corpo`), e conta que a canela segue em parte o corpo (atributo `segue`, `fatiaG`).
- Medido até 16 cm, patas com mais de 0,5 cm dentro da pedra: labrador descendo 130 -> 7 (pior 4 -> 1 cm), subindo 28 -> 0. No primeiro degrau: 7 -> 3 quadros, pior 3,3 -> 1 cm.
- Falta: a canela do gato ainda entra até 1,7 cm em 13 quadros descendo e 18 subindo (de uns 390 cada); as patas de trás dele subindo encostam 85-88% (antes 90-94%). Labrador chegando ao primeiro degrau abaixa muito a cabeça.


## Cabeça do labrador e canela do gato na escada (30/12)
- **Cabeça do labrador:** o defeito não era a inclinação. O galope dele usava o clipe `canter_fwd_01`, em que o focinho anda a ~5 cm do chão o tempo todo; ao chegar na escada galopando, parecia mergulhar. Só as linhas `galopa` do `labrador.bicho` foram trocadas pelo clipe `run_fwd_01` do mesmo arquivo (cabeça alta), com `scripts/labrador-galope.py` (12 quadros suavizados para 26). Passada medida pela pata de apoio: `galopa: 1.92` (antes 1,018, nunca medida).
- **Perto da escada não galopa** (`escPerto`, até 1,4 m à frente): antes trocava do trote para o galope a um passo do degrau e ficava com as 4 patas no ar (recorte do usuário).
- **Canela na pedra:** em `pernaDe` a canela inteira segue a pata (até 0,48 da altura da perna; antes 0,24) e quem cede é a coxa. A trava `desviaDaPedra` fatia pelo lugar FINAL de cada ponto, desvia até 6 cm e, se precisar subir a pata, confere e completa.
- Medido (perna até 16 cm, mais de 0,5 cm dentro da pedra; ~390 quadros em cada sentido): gato 13 → 0 descendo e 18 → 0 subindo; labrador 7 → 1 (0,6 cm) e 0; filhote 3 → 0 e 0. Contato do gato: 91–96% nas quatro patas (as de trás subindo eram 85–88%).
- Regra ao trocar clipe: medir a altura do focinho e a passada no chão plano antes de usar.

## Passada natural, sem patinar, e o gato em pé (30/12)
Tudo em `src/companheiro.ts`; regras do usuário: "ele tem limite para esticar, igual qualquer ser vivo"; "se naturalmente não alcançar o outro degrau, que seja no mesmo".
- **Passada na escada:** `voltas`/`ritmoEsc` escolhem dois degraus por volta, um, ou mais passinhos no mesmo degrau, conforme a perna do bicho. Vale para degrau baixo, alto, estreito e fundo (testado com 0,22 a 0,90 m de fundo e 0,10 a 0,20 m de altura).
- **Limite da perna:** `medeLimite`/`limitaPerna` medem quanto a perna estica no andar do plano e nunca deixam passar disso; se não alcança, o corpo abaixa (`falta`).
- **Sem patinar:** barrado, o bicho para (antes as patas corriam no lugar). Dodô: a corridinha abre a passada (`corre: 0.56`, `pisaX`); o pé deslizava 49% do caminho, agora 6%. Filhote: passada medida (`passo: 0.57`). Labrador e gato: uns 10%.
- **Lado da pata:** ponto bem de um lado (|z| > 0,065) é da pata daquele lado; tirou as pontas no cotovelo do filhote. `canela: 0.24` só no filhote.
- **Gato em pé, patas para cima (`empe`):** só quando há algo no alto, perto e na frente (`acima()`: passarinho, borboleta, amiguinho no ar ou o visitante); se aquilo some, ele desce. O corpo fica sobre os pés (`medeEmpe`) e as mãos balançam uma de cada vez, no ombro e no cotovelo. Apoiado na vertical continua só na borda alta de água (`alta`).

## Patas no chão: filhote, gato, labrador e lebre (30/12)
Tudo em `src/companheiro.ts`, sem mexer nos arquivos `.bicho` (usuário: "encosta as patas do filhote no chão", "resolva o que não está perfeito ainda").
- **Filhote:** `assentaPatas` baixa a sola até o chão ao carregar (1 a 2 cm; `assenta: -0.18` separa as patas da frente das de trás) e ergue 1,5 cm a pata que está no ar. `semPedacoSolto` tira a bolinha solta do rabo.
- **Escada (gato e cães):** o corpo já abaixa para a pata que vai pousar (`pousando`); a perna de trás do gato, empurrando, não passa de 0,8 da medida do plano; a mão no ar não dobra até o peito; a da frente não fica esticada para trás.
- **Pata apoiada que encosta (descendo / subindo):** gato 92% / 98%, filhote 89% / 95%, labrador 95% / 97%.
- **Lebre:** no chão o corpo só anda o que as patas empurram (`andaNoSalto` depende do tamanho do pulo); as mãos saem do chão no impulso; entre um pulo e outro ela não troca de pose à toa (`descanso`, `folga`). Pata pousada escorrega cerca de 1 cm (as da frente escorregavam 8 cm, e 14 cm na pausa).
- **Pata dentro da pedra (mais de 0,5 cm):** zero nos cinco bichos, descendo e subindo (a lebre tinha 17 e 6).
- Falta: a pata que acaba de pousar às vezes leva 1 a 3 quadros para encostar, principalmente descendo.

## Lebre na escada: corpo deitado, patas que se mexem (30/12)
Pedidos do usuário: "deixa ele mais na horizontal, mais as patas que se mexem"; "e o corpo também"; "para descer, pensa no movimento contrário do que ele faz para subir"; "na subida, se esbarra no degrau de cima, é só colocar o corpo um pouquinho para cima, na hora de pular".
- **Pernas separadas do tronco:** `pernasDaLebre` mede o caminho pela pele a partir das solas (atributo `coxa`). No desenho, `deita` gira e levanta só o tronco; as patas ficam onde o degrau manda.
- **Pousa inteira no degrau:** em `pula`, a lebre escolhe o tamanho do pulo para as quatro patas caberem no mesmo degrau (`PES_LEBRE`; descendo, o calcanhar fica longe do degrau de trás). Lá ela fica encolhida (`cabeAqui`), não na pose de descanso, que tem as mãos à frente.
- **Só as pernas decidem a altura** (`baixos`): antes o peito, em cima do degrau seguinte, segurava a lebre uns 9 cm no ar.
- **Subindo**, na hora de pular o corpo vai um pouco na diagonal, para cima e para a frente (`subida` e `deita.w`), e o voo segue a linha da escada (pedido do usuário: "é na diagonal, para cima, um pouco"); **descendo**, só se inclina no fim, quando as mãos alcançam o degrau de baixo.
- **Na escada, cabeça para a frente** (`naEscada`): ela não vira para olhar você nem para trás (usuário: "sobe com a cabeça para frente").
- **A cabeça não vai e volta a cada pulo** (usuário: "ela se move naturalmente, quando ele quer olhar para o lado"): a lebre escolhe para onde olhar (`mira`), fica 2,5 a 5 s e volta devagar; o pulo não mexe nisso. Se parar no degrau por mais de 1,5 s, também pode olhar. Medido em 60 s no reto: 47 idas e voltas antes, 3 agora.
- **Parada no degrau**, corpo baixo e pernas dobradas; só se ergue para pular (`noPulo`). Menos que isso (0,1 em `subida * (0.1 + …)`) o peito raspa no degrau de cima.
- **Peito e pontinha da pata:** com degrau mais alto na frente, o corpo se ergue o mesmo tanto no primeiro, no meio e no último degrau (antes, no último, o peito raspava até 2,7 cm); no impulso, a altura é conferida no desenho de cada quadro.
- Medido no corpo todo, com 7 pontos de partida, subindo e descendo (14 viagens, uns 3.200 quadros): 0 quadros com mais de 0,5 cm dentro da pedra.

## Um degrau, um obstáculo e subir nas obras (30/12)
Perguntas do usuário: "quando é só um degrau, como eles fazem? e quando é só um obstáculo?"; "os coelhos e gatos estão conseguindo subir nas obras e nos suportes? para sentar ou ficar andando?".
- **Um degrau só** (16 cm, testado com os cinco): sobem e descem sem pata na pedra. A lebre passava a pontinha do pé até 2,7 cm do chão no pulo do reto; agora `assenta` confere também no reto.
- **Obstáculo:** todos dão a volta (caixa de 0,8 m e bloco de 2 m), sem atravessar.
- **Lebre no banco: BUG consertado.** Ela pulava para DENTRO do banco (`base` ficava na altura do chão). Agora pula em cima, com o desenho do salto (`faseDoSalto`), e fica 8 a 18 s.
- **Esculturas pesadas** (mais de 90 mil triângulos) eram ignoradas por `acharPoleiros`. `relevo` mede a altura delas aos pedacinhos. Obras 100 e 820 do Constitucional: não há lugar plano para o corpo, ninguém sobe. Vitrine de 1,3 m: só o gato. A lebre ganhou lugar próprio até 0,9 m quando o melhor da peça é alto.

## Gato nas obras: patas, poses e pulo pelas fotos do usuário (30/12)
Pedido: "veja a patinha do gato de não ultrapassar as obras e da lebre também" + fotos de gatos na beirada, andando, deitados, pulando e virando.
- **Medido** (raio-x quadro a quadro: o que do bicho está dentro da obra, fora da beirada ou dentro do chão), no banco, na vitrine e na moldura: 0 subindo, em cima e descendo. Antes o corpo atravessava a quina ao subir na vitrine e ao descer, e uma pata da frente afundava 2 cm na moldura. A lebre já estava em 0.
- **Consertos:** a curva do pulo ganha altura antes de avançar; ele salta 12 a 30 cm mais longe da obra; cada pata mede a altura da moldura, que é inclinada; a trava do chão só é solta no rabo.
- **Poses** (shader em `companheiro.ts`, `anca`): sentado, em apoio fino e deitado, como em REGRAS.md. O modelo e as animações não mudaram.
- **Andar em cima:** `trilho` no `Poleiro` (medido em `acharPoleiros`), `passeiaEmCima`/`andaEmCima` no `Passeio`.
- **Limite de 2 m:** a moldura grande (2,51 m) deixou de ser alcançada. Não existe salto em duas etapas (de um móvel para a moldura).

- Depois dos recortes (30/12): pata não amassa (pulso em arco no shader, só gato); deitado com as duas patinhas lado a lado (substitui "um braço esticado, outro dobrado"); levantar direto ou sentando antes; `PETS_NA_SALA` faz borboletas e pássaros contornarem os pets (teste em `bichos.test.ts`); orelha sem fios brancos. Com o limite de 2 m o gato não alcança mais o quadro grande (2,51 m); não há pulo em dois tempos.

## Gato: patas, anca, orelhas e curvas (30 e 31/12)
Pedidos: mãos de tamanhos diferentes, uma pata atravessando a outra, pulso dobrando, traseira reta e sem carne, partes retas demais, ponta e cor da orelha.
- **Causa do pulso/amassado:** em cima das obras o gato era deformado no desenho (shader). Agora usa sempre os movimentos de ossos (`COMPACTA` em `companheiro.ts`).
- **Levantar do pãozinho sentando:** clipe novo `sentapao` (`scripts/poses.py`; está na lista de chão de `scripts/bichos.py`, senão a perna passa do piso).
- **Refazer o `gato.bicho`:** `poses.py` → `escada-gato.py` → `bichos.py` → `bichos.mjs`, com o `barriga` do arquivo anterior (esse clipe não se reproduz), e depois `scripts/gato-retoque.py` UMA vez (mãos iguais, anca e lombo, patas que não se atravessam, barriga sem mancha, ponta e borda da orelha).
- **Curvas:** `src/arredonda.ts` divide as arestas compridas do gato ao carregar (3.580 → menos de 8.192 pontos); o arquivo não cresce. A cor de dentro da orelha é pintada no shader.
- **Medido:** raio-x no banco (com borboleta forçada embaixo) e na vitrine: 0 dentro; escada: 0 patas dentro do degrau.
- **Próximos (pedidos do usuário):** base da estela de Hamurábi em mármore preto, estela com 2,25 m; lebre virando pula sem sair do lugar.

## Estela de Hammurabi na base de mármore preto (31/12)
Pedido: base de mármore preto e a estela com 2,25 m. A pedra já media 2,25 m (conferido no app); ganhou a base `baseDaEstela` (33 cm) e subiu sobre ela. Os números presos na pedra sobem junto.

## Lebre virando (31/12)
Pedido: "o coelho na hora de virar está pulando sem sair no lugar". Era um pulo de tamanho zero, com o desenho inteiro do salto. Agora, em virada grande (mais de 0,7 rad) ou sem caminho, ela gira no chão sobre as patas de trás com a frente um pouco erguida (`pivo`/`roda` em `companheiro.ts`), em passos de até 1,1 rad, e depois pula. Teste em `companheiro.test.ts`.

## Esfera: legendas com quebra de linha (31/12)
Pedido: "permitir no texto da legenda soltar parágrafo". Nome e legendas do painel viraram `textarea` (Enter abre linha); `etiqueta` (`src/esferas.ts`) desenha as linhas.

## Afresco de Rafael na Sala 9 (31/12)
Pedido: "coloque aqui este afresco, pintado diretamente na parede", "é do lado do código de Hamurabi". O lugar saiu do ajuste da câmera da foto do usuário (erro de 3 px). Arquivos em `public/galerias/salas/`: `afresco-justiniano.jpg` (com o grão do reboco), `-relevo.jpg`, `.glb` (tela cheia; usa o mesmo .jpg) e `LEIA-ME-afresco.txt`. Domínio público. Falta conferir no PC do usuário.

## Título da obra na estela e no afresco (31/12)
As duas não entravam no laço que faz a plaquinha dos quadros. Agora usam `legendar`. O campo do título virou `textarea` que cresce; `linhasDoTitulo` respeita o Enter.

## Afresco mais para o lado (31/12)
"Colocar o afresco mais para o lado (limite indicado)": andou 37 cm para a direita (z −2,73 → −3,1), até a linha preta do usuário.
Depois: "não coloca vaso ali". O vaso da quina da Sala 9 (e o do canto perto da estela) saiu.

## Negrito, itálico e sublinhado nos balões e mapas (31/12)
`src/estilos.ts`: trechos `e: [de, até, estilo]` ao lado do texto (como o grifo `g`). Largura, quebra de linha, cursor e seleção levam o estilo em conta. No balão de esfera o campo mostra o texto puro; o estilo aparece no balão. Falta: celular só vê pelas fotos (ok); conferir no PC.

## Pôster com fita e adesivos na estela e no afresco (31/12)
Adesivos não apareciam na sala no afresco e na estela (faltava `colar`). Pôster novo: `poster-extincao.jpg/.glb` e `fita.png` em `public/galerias/salas/`. PENDENTE DO USUÁRIO: deixar o repositório privado (cartaz com direitos reservados).
31/12: fita refeita com textura visível (cor + relevo + brilho do modelo).

## Gato e dodô mais devagar (31/12, usuário: "o gato está andando muito rapido")
Gato: 3,2 -> 2 passadas/s te seguindo (0,92 m/s), 1,3 passeando (`ritmo`, `calmo`). Dodô: 3,6 -> 2,1 (0,73 m/s). Filhote, labrador e lebre ficaram (naturais). A passada segue presa à distância: as patas não patinam.
Ainda rápido (31/12): gato 1,4 passadas/s te seguindo (0,64 m/s), 1 passeando; dodô 1,6; na curva o giro não soma passos à caminhada.

## Luz âmbar no canto das obras da Sala 9 (31/12)
`LUZ_DO_ALTO` âmbar (só a luz geral; a pintura e o pôster não são tingidos). Foco do afresco: 40 -> 120.

## Jardim do Administrativo (Sala 5) revisto (31/12)
Pontinhos brancos das folhas (todas as salas): fundo do canvas preto. Jardim: sombras pintadas, verde sóbrio, forração, água clara, pátina na fonte, três bancos, mais dois vasos, ciprestes na sebe do lado. Tudo com o que já havia no repositório; texturas/modelos melhores pedidos ao usuário.
Leões e estátua refeitos do original (9 mil -> 58 mil faces), lavanda e roseira finas perto do terraço. Pendente: hera e sebe em alta.
31/12: hera, grama e pedrisco de verdade no jardim do Administrativo (`scripts/hera-densa.py`, `scripts/jardim-fotos.py`); ramo de hera dos jardins do Civil com a folha real. Cena: 2,03 milhões de triângulos.
Flores do campo da grass_1 nos canteiros (`scripts/campo-florido.py`). LEMBRETE: tornar o repositório PRIVADO (grass_1.glb não pode ser redistribuída).
