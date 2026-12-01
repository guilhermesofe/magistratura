# Refletor LED com suporte em U (modelo nosso)

Corpo e tela de LED do modelo original (`refletor-led-original.blend`, Sketchfab); suporte em U modelado por nós como nos
refletores reais (Philips, 200 W): base chata deitada na superfície, dois braços, um parafuso de cada lado no meio da
lateral = eixo da **báscula**. Cada arquivo tem duas peças: `refletor_suporte` (fixo) e `refletor_corpo` (origem no eixo;
gire em volta do eixo Y local para mirar). No arquivo, a tela está 35° acima de +X.

| arquivo | montagem | uso |
|---|---|---|
| `refletor-led-u-{branco,preto}-{5cm,30cm}-deitado.glb` | braços nas laterais curtas | luz mais aberta para os lados |
| `refletor-led-u-{branco,preto}-{5cm,30cm}-em-pe.glb` | braços nas laterais compridas | luz mais estreita |

A posição (chão, parede, teto, inclinada) e o ângulo da báscula dependem do que se quer iluminar e do lugar.
Gerado por `ferramentas/galeria/refletores/refletor_u.py` (variáveis COR, COMPR, EIXO=curto|comprido, SAIDA).
Testes de posição: `ferramentas/galeria/refletores/2026-12-01-posicoes-*.jpg`.
