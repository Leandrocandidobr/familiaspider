# Os heróis

Cada herói do jogo é um corpo só, com 52 ossos, uma folha de desenhos (cor, relevo, pele) e os mesmos movimentos. Os arquivos prontos ficam em `art/herois/`.

O ponto de partida são corpos, cabelos e movimentos do [Quaternius](https://quaternius.com), todos em domínio público (CC0):

- Universal Base Characters [Standard]
- Universal Animation Library e Universal Animation Library 2 [Standard]

## Refazer

Os scripts leem e gravam em `/tmp/corpo`:

```
/tmp/corpo/ubc/      o pacote dos corpos, descompactado
/tmp/corpo/UAL1.glb  e UAL2.glb, os movimentos
/tmp/corpo/py/       cópia de scripts/herois/py
```

Precisam de Python 3 com `numpy`, `scipy`, `opencv-python` e `bpy`.

```
python3 /tmp/corpo/py/clipes.py      lê os movimentos
python3 /tmp/corpo/py/herois.py      os cinco heróis, o Shape, o Covid e os inimigos
python3 /tmp/corpo/py/povo.py        as pessoas da rua, em /tmp/corpo/sai/povo.bin (copiar para art/herois)
python3 /tmp/corpo/py/leva.py        leva tudo para art/herois (rodar na pasta do jogo)
node scripts/herois/retratos.mjs     tira as fotos do menu, com o jogo aberto em ?debug
```

`herois.py` tem a tabela de quem é quem: proporções, rosto, cabelo, cores e desenho da roupa. `rostos.py` cuida dos rostos, `pecas.py` das golas, luvas, botas e cintos, `touca.py` da máscara e do gorro, `casa.py` das roupas do dia a dia, `gigantes.py` do Shape e do Covid, `inimigos.py` dos robôs e do Papai Noel infectado, `povo.py` das pessoas da rua: doze corpos em dois tamanhos e os movimentos delas num arquivo só. Quem pinta a roupa de cada uma é `src/povo/tinta.js`, e quem decide para onde ela vai é `src/povo/index.js`. As pessoas dos chamados da cidade (`src/game/chamados`) usam os mesmos corpos, por `src/povo/elenco.js`, e têm rosto que muda: contente, com medo, chorando.

`leva.py` só leva os movimentos citados pelo nome em `src/heroi` e `src/game/brawl`.

## No jogo

`src/heroi/anima.js` escolhe o movimento a cada passo e mistura um com o outro. `poses.js` guarda as poses desenhadas (balanço, voo, mergulho, parede) e `golpes.js` as da luta. Uma pose é uma lista de direções: para onde aponta cada braço, cada perna, o corpo e a cabeça.
