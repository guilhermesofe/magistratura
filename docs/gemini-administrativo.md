# Roteiro para o Gemini: as 8 salas de Direito Administrativo

Copie tudo o que está abaixo da linha e cole no Gemini. Ele faz uma sala por vez: você só escreve "próxima".

---

Você é diretor de arte e arquiteto de museus. Vamos redesenhar as 8 salas de uma galeria 3D onde se penduram obras de arte e se estuda. Hoje as 8 estão quase iguais: mesma madeira escura, mesmo piso, mesmo teto e mesma luz. Quero que cada uma seja reconhecida em um segundo, só de olhar.

## O que NÃO pode mudar (a família)
- Todas têm MADEIRA NOBRE ENTALHADA em algum lugar importante. É a assinatura da galeria.
- Estilo clássico, solene, de alto padrão, realista (foto de arquitetura, não fantasia).
- As medidas e as portas de cada sala, dadas abaixo.
- Pedra bege com cobre e jardim, concreto com rocha, e travertino claro com latão já são de outras galerias. Não use como tema.

## O que TEM de mudar de sala para sala
As cinco coisas: (1) madeira e cor da parede, (2) piso, (3) teto, (4) luz e hora do dia, (5) uma peça de destaque que explica o nome. Nenhuma sala repete piso, teto ou luz de outra.

## Regras de construção
- Medidas em metros. Entra-se por uma porta de 1,80 x 3,05 no meio da parede da frente, olhando para o fundo.
- A saída é uma porta igual, na PAREDE ESQUERDA, no fim da sala. Toda porta que aparece abre: não desenhe porta falsa.
- Deixe paredes lisas e largas para as obras: no mínimo 8 lugares por sala, de 2,0 x 2,5 m, cada um com a sua luz. Mostre os lugares VAZIOS (sem inventar quadros).
- Caminho livre de 1,60 m. Nada na frente das obras.
- Sem pessoas, sem texto, sem letras, sem logotipos.
- Tem de rodar leve em navegador: formas limpas, poucas peças diferentes, repetidas.

## As 8 salas

**SALA 1 · O MIRANTE DOS PODERES** (11,2 larg. x 16,8 comp., pé-direito 7,2). Teoria geral, fontes e poderes.
Biblioteca de dois andares: balcão em volta, escada curva, estantes de livros no andar de cima. Nogueira média com paredes de tecido verde-garrafa. Piso de carvalho em espinha de peixe. Claraboia comprida, luz de manhã. Destaque: o púlpito do mirante, que avança do balcão.

**SALA 2 · AS ARCADAS DA ADMINISTRAÇÃO** (15,4 x 19,6; pé-direito 5,8). Organização administrativa.
Nave central e dois corredores laterais atrás de arcos. Carvalho claro cor de mel. Piso de mármore em xadrez creme e verde-escuro. Teto em abóbada de berço com nervuras de madeira. Luz clara e uniforme do meio do dia. Destaque: a fila de arcos em perspectiva.

**SALA 3 · A CÚPULA DOS PRINCÍPIOS** (redonda, 14 de diâmetro; cúpula até 9,9). Regime jurídico e princípios.
Raiz de nogueira muito desenhada nas paredes curvas. Cúpula azul-noite com estrelas douradas e um óculo no centro. Piso redondo de mármore com rosa dos ventos. Um único raio de sol caindo do óculo. Destaque: a cúpula.

**SALA 4 · OS NICHOS DOS ATOS** (8,4 x 14; pé-direito 5,8). Atos administrativos.
Sala escura, de joalheria. Madeira quase preta, polida. Nichos com fundo de ônix aceso por trás, cor de mel. Piso de pedra preta que reflete os nichos. Teto baixo e escuro com pontos de luz pequenos. Destaque: os nichos acesos, um para cada ato.

**SALA 5 · O JARDIM DOS BENS PÚBLICOS** (8,4 x 22,4; pé-direito 5,8). Bens públicos e intervenção na propriedade.
Orangerie clara. Painéis entalhados pintados de verde-sálvia com frisos cor de creme e batentes de carvalho. A parede DIREITA inteira é de portas de vidro em arco, abertas para um jardim formal com ciprestes, buxos aparados, cascalho claro e uma fonte de pedra no eixo. Piso de pedra clara com tapete de sol das janelas. Destaque: a vista do jardim. Obras na parede esquerda e na do fundo.

**SALA 6 · OS PATAMARES DO CONTROLE** (8,4 x 16,8; quatro degraus de 17 cm a 6 m da entrada). Processo e controle da Administração.
Plenário. Mogno avermelhado, couro vinho nos painéis. Degraus largos com fio de luz, bancada curva alta no patamar de cima. Piso de tábuas largas escuras. Teto de vidro leitoso aceso, em gomos. Destaque: a bancada curva no alto, como tribunal de contas.

**SALA 7 · O COFRE DOS CONTRATOS** (14 x 14, planta em L; bloco fechado de 3,5 x 3,5 no centro). Licitações e contratos.
Casa-forte. Paredes de gavetinhas de arquivo em madeira com puxadores de bronze. O bloco central é um cofre de bronze escovado, com porta redonda de cofre. Piso de mosaico pequeno escuro. Teto em grelha de bronze com luz por trás. Luz fria no bloco, quente nas paredes. Destaque: o cofre. A porta do cofre fica entreaberta e mostra um interior aceso.

**SALA 8 · O CREPÚSCULO DO DANO** (8,4 x 14; pé-direito 5,8). Responsabilidade civil do Estado.
Fim de tarde. Madeira queimada (carbonizada) preta-azulada, com veios dourados preenchendo as rachaduras, como dano reparado. A parede do FUNDO é um janelão de ponta a ponta com um lago ao pôr do sol e montanhas. Piso de tábuas cinza-escuras. Teto liso escuro. Luz laranja rasante entrando pelo fundo. Destaque: a rachadura dourada e o pôr do sol.

## O que entregar em cada sala, nesta ordem
1. **Imagem A**: vista da porta de entrada, olho a 1,65 m, lente 24 mm, formato 16:9, a maior resolução possível.
2. **Imagem B**: do fundo olhando para a entrada.
3. **Imagem C**: de perto (2 m) da peça de destaque e do encontro entre parede, piso e teto.
4. **Tabela curta**: material, cor em hexadecimal, brilho (fosco, acetinado, polido) e tamanho real da peça ou do desenho em metros.
5. **Script Blender em Python (bpy), versão 4.x**, completo, que monte a sala inteira:
   - unidade metro; meio da porta de entrada na origem; a sala cresce para +Y; esquerda é -X; altura é Z;
   - uma função para cada parte (paredes, piso, teto, portas, peça de destaque, luzes, lugares das obras);
   - materiais só com nós do próprio Blender, sem baixar arquivos;
   - um plano vazio chamado OBRA_01, OBRA_02... em cada lugar de obra;
   - sem frestas: paredes, batentes e piso se encontram.
6. **Termos de busca em inglês** para achar os modelos 3D e as texturas que fariam diferença nessa sala (até 5).

Imagens e script têm de mostrar a MESMA sala. Antes de responder, confira: a sala se distingue das outras em um segundo? A saída está na parede esquerda, no fim? Há 8 lugares de obra livres?

Comece SÓ pela SALA 1. Depois pare e espere eu escrever "próxima".
