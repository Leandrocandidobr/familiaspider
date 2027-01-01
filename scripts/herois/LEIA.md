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
python3 /tmp/corpo/py/herois.py      os heróis, o Shape, o Covid e os inimigos (ou só os nomes que vierem depois)
python3 /tmp/corpo/py/porto.py       o Noah e o Jeremy, os cadetes do Porto Estrela (roda por cima do herois.py)
python3 /tmp/corpo/py/reis.py        o João Reis e a Magna, os donos do Porto Estrela (não são de jogar)
python3 /tmp/corpo/py/povo.py        as pessoas da rua, em /tmp/corpo/sai/povo.bin (copiar para art/herois)
python3 /tmp/corpo/py/leva.py        leva tudo para art/herois (rodar na pasta do jogo)
node scripts/herois/retratos.mjs     tira as fotos do menu, com o jogo aberto em ?debug
python3 scripts/herois/py/numeros.py os cartões dos visuais numerados do Noah e do Jeremy, com o rosto de cada um
node scripts/herois/rostos.mjs       tira os rostos do rádio: cinco bocas de cada um que fala
python3 scripts/herois/py/folha.py   junta esses rostos em art/aliancas/rostos.webp
```

`herois.py` tem a tabela de quem é quem: proporções, rosto, cabelo, cores e desenho da roupa. `rostos.py` cuida dos rostos, `pecas.py` das golas, luvas, botas e cintos, `touca.py` da máscara e do gorro, `casa.py` das roupas do dia a dia, `barbas.py` das barbas (a rala é pintada na pele, a cheia tem fios), `gigantes.py` do Shape e do Covid, `inimigos.py` dos robôs e do Papai Noel infectado, `comando.py` das duas líderes de aliança, TherezinhaX e Higinex, que falam e dão missões mas não são jogáveis, `povo.py` das pessoas da rua: doze corpos em dois tamanhos e os movimentos delas num arquivo só. Quem pinta a roupa de cada uma é `src/povo/tinta.js`, e quem decide para onde ela vai é `src/povo/index.js`. As pessoas dos chamados da cidade (`src/game/chamados`) usam os mesmos corpos, por `src/povo/elenco.js`, e têm rosto que muda: contente, com medo, chorando.

Todo herói também sabe falar: o lugar da boca vai no começo do arquivo do corpo (`boca`), e `actor.fala(abre, sorri)` a mexe.

`leva.py` só leva os movimentos citados pelo nome em `src/heroi` e `src/game/brawl`.

## Um herói novo

1. Rosto, cores e roupas em `GENTE`, no `herois.py`: um corpo de herói (`fulano`) e um de casa (`fulano-casual`).
2. No jogo: `src/player/people/index.js` (quem é), `src/player/wardrobe.js`, `src/game/look.js`, `src/player/mascara.js` (a máscara), `src/heroi/trajes.js` (as cores dos trajes de prêmio), `src/game/brawl/index.js` e `src/game/chamados/parceiro.js` (como luta) e a lista `heroes` em `src/main.js`.
3. As fotos do menu: `node scripts/herois/retratos.mjs /tmp/retratos fulano`, em `art/people` (176×176) e `art/roupas` (240×304).
4. Para ele começar preso e entrar no time quando for salvo, o nome dele em `PRESOS`, no `src/game/libertos.js`. Quem se libera no espaço vai em `CADETES`, no mesmo arquivo, e precisa de um lugar em `src/cosmos/clube.js` e de uma missão com `libera` em `src/cosmos/porto.js`.
5. As cores dos trajes de prêmio também podem ficar num arquivo à parte, como em `src/heroi/cadetes.js`, sem mexer no `trajes.js`; a pintura da nave fica em `src/cosmos/frota.js`.

As botas, os punhos e o cinto usam as quatro cores do traje e mudam junto com ele.

## No jogo

`src/heroi/anima.js` escolhe o movimento a cada passo e mistura um com o outro. `poses.js` guarda as poses desenhadas (balanço, voo, mergulho, parede) e `golpes.js` as da luta. Uma pose é uma lista de direções: para onde aponta cada braço, cada perna, o corpo e a cabeça.
