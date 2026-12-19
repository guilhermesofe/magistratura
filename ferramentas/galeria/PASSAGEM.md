# Galeria Constitucional — passagem de trabalho

Documento para continuar o trabalho numa nova conversa. Leia inteiro antes de mexer.

## Onde está cada coisa

- **Galeria publicada (visualizador):** https://claude.ai/artifact/7LRpFik6xU1AZDtjdBPHb2
- **Modelo final da galeria:** `public/galerias/constitucional-1.glb` (Git LFS, ~80–90 MB)
- **Visualizador (three.js):** `ferramentas/galeria/galerias.html`. O artifact usa este arquivo e recebe o `.glb` em partes base64 de 12 MB (`constitucional-1-parteNN.txt`). A lista `arquivo: [...]` precisa ter o número certo de partes.
- **Scripts de montagem:** `ferramentas/galeria/` (cópias). Na sessão original eles rodavam em uma pasta temporária (scratchpad). Os caminhos absolutos `D = ".../scratchpad/"` dentro dos scripts precisam ser trocados pela pasta nova.
- **Modelos-fonte:** `public/modelos/...`. O teto do Pavilhão II é `public/modelos/obras/pavilhao-2/galerie_dapollon_-_musee_du_louvre.glb` (não alterar o original).
- **Fotos de referência do usuário:** `public/modelos/obras/pavilhao-2/cornija/` (subidas pelo usuário) e `ferramentas/galeria/referencias/` (enviadas no chat). As que têm marca d'água "dreamstime" servem só como referência, nunca como textura.
- **Regras do usuário:** `public/galerias/REGRAS.md`.

## Arquivos .blend que NÃO estão no repositório

> **Situação em 26/11 (PC do usuário):** o `brutalist_A_final.blend` original e os `galeria-v3/v4.blend` **se perderam** (ficaram só na sessão da nuvem). No PC existem `acervo/concrete_B_final.blend`, `concrete_C_final.blend` e `concrete_D_final.blend`. Enquanto o A não aparecer, o teto é trabalhado direto no `.glb` final (o teto não é assado). Daqui em diante vale a regra "Onde ficam os arquivos" do `REGRAS.md`: fontes em `acervo/galerias/constitucional/fontes/`, trabalho em `acervo/galerias/constitucional/trabalho/`.

A montagem parte de `galeria-v3.blend` (67 MB) e gera `galeria-v4.blend` (~330 MB). Eles ficavam no scratchpad e não foram para o GitHub (tamanho). Para remontar do zero, gere-os de novo com `prep.py` a partir do `.blend` original da galeria brutalista (que o usuário enviou no começo) ou peça o arquivo ao usuário. O `.glb` final no repositório está atualizado e pode ser usado diretamente no visualizador.

## Pipeline (ordem)

1. `prep.py` → `galeria-v3.blend`
2. `extras.py` (abre v3, adiciona tudo, executa `teto_apollon.py`, salva `galeria-v4.blend`)
3. `anexo.py` (Concrete D + corredor, salva v4)
4. `bake.py` (Cycles, lightmaps). Variáveis: `PXM=70 SAMPLES=32 MAXP=12`. **Montagem por partes:** `SO='regex'` assa só os objetos cujo nome casa; o resto reutiliza `bake/obj/<nome>.jpg`. Objetos com nome começando por `portal_`, `sculpture.` (exceto 100), `stand.500`, `vitrine`, `cavalete` etc. **não** são assados.
5. `gt/unlit.mjs` → `gt/troca.mjs` (Moisés HQ) → `cap.cjs` (precisa de `node serv.mjs <pasta>` na porta 8765) → `gt/tampa.mjs` → `gt/comprime.mjs` → `gt/luzes.mjs` → `gt/reduz.mjs` → `gt/texmax.mjs`
6. base64 + `split -b 12000000` em partes para o visualizador.

`parte.sh` faz 2→6 de uma vez (usa a variável `SO`). `veloc.cjs` abre a galeria num Chromium sem tela (bibliotecas do CDN servidas localmente) e tira uma foto: `node veloc.cjs t-ver.html "irPara(x, z, olhaX, olhaZ, inclinação)"` (coordenadas do visualizador: x = x do Blender, z = −y do Blender).

Atenção: mudar a malha de um objeto assado exige assá-lo de novo (incluir no `SO`), senão a textura reaproveitada não casa com a UV nova.

## Pavilhão II — estado atual (publicado)

- **Sala:** ampliada para dentro do salão (o salão ficou 2,7 m mais estreito) e para o norte/sul. Interior: x −4,998 a −2,311; y −12,15 a 6,25 (Blender); 2,69 × 18,4 m. Paredes internas todas em mármore (placas da parede de Marbury). Parede de Marbury, Constituição dos EUA e bandeira foram para o novo fundo sul.
- **Porta para o salão:** 4 m, centrada no salão. **Entradas de vidro:** oeste (no eixo da porta do salão) e norte (no fim da sala).
- **Teto:** Galerie d'Apollon **inteira, sem emendas**, escala 0,4433 uniforme, textura 8K. O teto foi subido para as duas pontas curvas aparecerem inteiras (o pé das pontas, z=5,0 da galeria, assenta no topo das paredes, 2,85 m). Nas laterais a abóbada começa em z=6,55 da galeria (abaixo disso o escaneamento é falho). Tudo em `teto_apollon.py`.
- **Cornija 3D:** perfil em degraus com 63 mísulas por lado; textura `cornija-tile.jpg` (recortada da foto "Detail of the Galerie d'Apollon (23)", cores igualadas à foto do friso com a urna); fileira de óvulos `cornija-ovulos.jpg` (da foto do friso, sem marca d'água); faixa de fundo escura acima. Materiais `portal_cornija*` ficam sem iluminação (unlit) via `gt/unlit.mjs`.
- **Luz:** refletores PAR no chão (`public/modelos/iluminacao/refletor-par-chao.glb`), luz de baixo para cima; sem trilho no teto.
- **Letreiro:** a área do Pavilhão II no visualizador foi atualizada para a sala nova.

## Pendências (na ordem combinada com o usuário — uma montagem por vez, mostrando imagens antes de publicar)

1. ~~Tirar os pontinhos escuros~~ **Feito (26/11):** eram buracos do escaneamento mostrando a casca de fundo marrom; o fundo agora usa a mesma textura do teto (82% de brilho), direto no `.glb`.
2. Fazer a cornija dar a volta também nas paredes das pontas (sob as pinturas curvas), como no Louvre.
3. Bases dos grupos do zodíaco (cornucópias, anjinhos, leão, escorpião…): **não existem no escaneamento**. Combinado: relevo a partir das fotos sem marca d'água (começar por Libra, mostrar ao usuário antes de seguir). Dizer ao usuário exatamente quais fotos faltarem.
4. Comparação lado a lado com as fotos do usuário (mesmo enquadramento), mostrando as folhas.
5. Pendências antigas: manchas pretas externas/entradas; Chinard pequeno; Guernica (direitos autorais — usuário decide); objetos novos subidos (vitrines, escadas, mosaicos soviéticos, selo de Casimiro, Tabula Hebana, estela romana) aguardam onde colocar; teto da capela Fort St. Philip guardado em `public/modelos/tetos/`; divisão Estado de Direito / Social / Democrático e "fios" entre obras.

## Como o usuário gosta de trabalhar

- Português, explicações curtas e claras; mostrar imagens do progresso antes de publicar.
- Máxima qualidade gráfica; nunca reduzir modelos/texturas originais sem avisar.
- Não jogar trabalho fora: melhorar em cima do que existe e guardar versões boas.
- Fontes confiáveis; não afirmar fatos jurídicos/históricos sem base. Não escrever "para a apostila" nos textos.
- Salvar no GitHub (branch `ccr-b5a87aa4-n1fyc3`) só versões conferidas.


## 27/11 — Pavilhão II remontado no PC do usuário (sessão local)

- Scripts com caminhos relativos (R = pasta magistratura). Fontes em `acervo/galerias/constitucional/fontes/` (brutalist_A_final.blend); trabalho e texturas geradas em `acervo/galerias/constitucional/trabalho/` (fora do GitHub).
- Sala alargada para 3,38 m: teto da Galerie d'Apollon inteiro, cortado logo abaixo das mísulas (as "gomas"), cornija com balanço de 28 cm.
- Novos scripts: `relevo_faixa.py` (acanto + grade flor-de-lis em relevo 3D, foto `grade-flordelis-hd.jpg`), `relevo_base.py` (friso de medalhões + sofito com rosetas — PROVISÓRIO: o usuário está fazendo um modelo 3D da parte de baixo da cornija), `delacroix.py` e `pinturas.py` (pinturas em alta resolução encaixadas por SIFT: Delacroix, Primavera, Outono, ponta de Cibele), `previa.py`, `vistoria.py`, `vistas_teto.py`.
- Mãe-Pátria trocada pelo `rodina_volgograd.stl` (concreto claro), junto ao início do Guernica, braço apontando para ele.
- Falta: assar a luz (Cycles), gerar o `.glb` e trocar no visualizador; Inverno, Verão e Netuno (encaixe fraco); medalhões dos meses.

## Pav II — conserto (18/12/2026)
`gt/pav2_conserta.mjs <in> <out> piso-pav2.jpg`: troca malha de pav2_mar_o_n1_0/n2_0 pela de n2_1 (mármore),
remove painéis de concreto de walls.panels.001 dentro do Pav II e cria nó "piso_pav2" (textura das placas das outras salas, 1,2 x 2,4 m, Y=0.02).
Pendente: pav2_mar_passagem_o_0 usa material de piso.
Também: (4) paredes do Pav II com o mármore da parede da Constituição americana (portal_marmore_marbury_rev, UV em metros 2,686 x 2,84);
(5) cornija lateral (portal_cornija_o/l, consoles, óvulos, cimalha) desceu 0,27 m e apoia no topo do mármore (2,85 m).
Rodar sempre a partir do glb ORIGINAL (antes do conserto) — o script não é idempotente.
Piso: placas 1,65 x 3,3 m com friso fino escuro de 2 px (igual floor_tiles).
(6) soleiras de mármore preto (marmore_preto_placa) nas 4 passagens do Pav II, escondendo a emenda dos pisos.
(7) Padrão: todas as paredes internas (walls.001, walls.panels.001, walls.002, corr_par_*, parede_*, portas) com o mármore americano;
pisos (floor_tiles, corr_piso, passagem_social_piso, porta_ext_*_piso) com o cinza. Normais calculadas dos triângulos (malhas assadas não têm NORMAL).
(8) Vidro das portas para fora (glass_porta_oeste/norte + glass_porta_corredor em x=20.9) com o material do modelo porta-vidro.glb.
(9) Vista do andar: removidos walls.outside*, terraco_laje, tampa_corte, refletores e o piso de fora (floor_tiles/floor.001 fora das salas).
Galeria dentro de uma caixa de 80 m (centro 7,1.6,3) com fotos da cidade tiradas a 81 m de altura (metade do prédio 0 = Constitucional).
Fotos em ferramentas/galeria/vista-constitucional/ (nx px nz pz ny py), feitas com cidade.html + cid.cjs (copiados para lá; servidor precisa de /pub/ e /nm/).
(8b) Vidro também nas aberturas do Pav I: glass_vao_norte (z=-3.6, x -0.86..1.6, até 2.84) e glass_vao_leste_n/s (x=11.8, z -2.95..-2 e 2..3.15, até 3.56).
(10) Retirados Guernica (sculpture.800.tela) e A Pátria-Mãe Chama (sculpture.810) + spots; obras 800-* e 810-* tiradas do obras.json.
(5b) 2ª faixa do friso (portal_cornija_o/l_faixa2, +0,58 m) cobre o vão cinza entre a cornija e a pintura do teto.
(9b) terraco_laje é chão de salas do Pav I: fica (com piso cinza), cortada só fora das salas. Caixa "dentro" do Pav I: x -2.35..11.85, z -3.65..10.1.
Vidros dos vãos do Pav I com sobra, logo atrás da face externa (norte z=-3.63; leste x=11.83, até 5,2 m).
REVISÃO (5): pelo modelo da Galerie d'Apollon (Louvre) a cornija fica encostada na pintura do teto (3,12–3,70 m, lugar original).
Desfeitos a descida de 0,27 m e a 2ª faixa; as faixas pav2_mar_faixa_* (2,85–4,45) agora são de mármore, então o mármore sobe até a cornija.
O friso já é foto da cornija real (com mísulas); os consoles 3D ficam onde estavam.
(5a) teto pintado (portal_teto_apollon e _fundo) alargado em x por 2,69/2,47 em torno de x=-3,655: agora encosta nas paredes; esculturas ficam sobre a cornija.
(5d) TETO DO LOUVRE INTEIRO (rodar com APOLLON=../louvre/galerie-apollon.glb APOLLON_TEX=../louvre/teto-4096.jpg):
abóbada do modelo (y>=4,62) no lugar do teto recortado; escala x 2,69/8,25 (ajustada à base = 2,40 m e centralizada), z 18,41/43,46, y 0,42.
Cornija sobe 0,75 m (topo 4,45); teto_tampa removida; mármore nas pontas (2,85–6,2) e no alto das laterais (4,4–6,2).
O (5a) de alargar o teto antigo ficou sem efeito (o teto antigo é apagado).
(5e) 19/12: corte do teto do Louvre RETO (triângulo que cruza a linha fica, pontos de baixo levados até ela) e base em 4,43:
a cornija do teto original assenta no topo da nossa, sem dentes/vão branco. Teto esticado em z até as pontas (−6,21..12,12).
Cornija (friso, óvulos, cimalha) copiada também nas pontas norte e sul (portal_cornija_n_*/s_*), UV ajustado.
(9) vista da cidade DESLIGADA (travava): só com VISTA=1; o lado de fora volta a ser o do modelo.
LEVE: depois do conserto rodar `LIMITE=45000 node leve.mjs <saida.glb> public/galerias/constitucional-1.glb`
(malhas acima de 45 mil triângulos simplificadas, texturas no máx. 4096): 3,26 mi -> 1,74 mi triângulos, 99 -> 55 MB.
Comando completo: APOLLON=../louvre/galerie-apollon.glb APOLLON_TEX=../louvre/teto-4096.jpg node pav2_conserta.mjs <original> <saida> ../piso-pav2.jpg
(original = public/galerias/constitucional-1.glb do commit fed5310^).
(5f) SOBE=<m> sobe cornija e teto juntos (usuário diz onde parar). Agora SOBE=0.60 (mármore do alto sobe junto: 6,2+SOBE). Pontas da cornija com junção de topo (2,35 m entre as laterais).
(5g) SOBE_COR=<m>: só a cornija sobe (teto fica). Agora LARGURA=2.62 SOBE=0.60 SOBE_COR=0.37 (teto mais largo: a borda dele fica atrás da nossa cornija, que chega à altura da cornija pintada).
(5h) Parte do teto abaixo do topo da nossa cimalha (4,45+SOBE+SOBE_COR) é tirada (corte reto).
(5i) Corte do teto atrás da cornija guarda uma faixa de 30 cm achatada no topo (fecha a faixa branca das pontas).
(5j) Sem faixa achatada: CORTE_COR=0.37 (corte do teto fica) e cornija SOBE_COR=0.48 encosta na beirada da pintura. Comando atual: CORTE_COR=0.37 LARGURA=2.62 SOBE=0.60 SOBE_COR=0.48 APOLLON=... node pav2_conserta.mjs
(5k) APERTA=0.06: cornija e mármore de cima (desde 2,85 m, com degrau) 6 cm mais perto de cada lado; sem buracos junto ao teto. Comando atual: APERTA=0.06 CORTE_COR=0.37 LARGURA=2.62 SOBE=0.60 SOBE_COR=0.48 APOLLON=../louvre/galerie-apollon.glb APOLLON_TEX=../louvre/teto-4096.jpg node pav2_conserta.mjs <orig> <saida> ../piso-pav2.jpg; depois LIMITE=45000 node leve.mjs.
(5l) DESCE_PONTA=0.10: cornija das pontas 10 cm mais baixa, alinhada às laterais.
(5m) Conjunto (teto + cornijas + mármore de cima) desceu 45 cm: SOBE=0.15. Comando atual: DESCE_PONTA=0.10 APERTA=0.06 CORTE_COR=0.37 LARGURA=2.62 SOBE=0.15 SOBE_COR=0.48 APOLLON=../louvre/galerie-apollon.glb APOLLON_TEX=../louvre/teto-4096.jpg node pav2_conserta.mjs <orig> <saida> ../piso-pav2.jpg; depois LIMITE=45000 node leve.mjs.
(5n) APERTA desfeito (o degrau fazia linha); buracos fechados com teto mais largo (LARGURA=2.74). Comando atual: DESCE_PONTA=0.10 APERTA=0 CORTE_COR=0.37 LARGURA=2.74 SOBE=0.15 SOBE_COR=0.48 APOLLON=../louvre/galerie-apollon.glb APOLLON_TEX=../louvre/teto-4096.jpg node pav2_conserta.mjs <orig> <saida> ../piso-pav2.jpg; depois LIMITE=45000 node leve.mjs.
