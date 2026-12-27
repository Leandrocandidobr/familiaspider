# O céu, da rua até o espaço

A subida é uma só, sem corte: a cidade de verdade fica para trás, passam as nuvens, a região, a costa, o continente e o planeta inteiro. A descida é o mesmo caminho ao contrário.

## No jogo

- `src/game/espaco/ceu.js`: as nuvens por cima da cidade, a terra em volta dela e a placa de altura. Tudo desenhado junto com a cidade.
- `src/render/alturas.js` e `src/render/aerial.js`: o céu que escurece e o ar que fica mais limpo lá em cima.
- `src/game/espaco/trilho.js`: leva qualquer herói para cima (pelo mapa) e de volta para a cidade.
- `src/game/espaco/planeta.js`: a Terra, desenhada por conta, sem malha, de 2 km até 19 mil km de altura.
- `src/game/espaco/index.js`: a passagem entre as duas cenas, a escolha do lugar e a descida.

## As imagens (`art/espaco`)

Rodar numa pasta de trabalho `/tmp/ceu`, com os scripts daqui dentro dela e a partir da pasta do jogo aberta como atual onde o caminho começar por `art/`:

```
python3 nuvem.py    nuvem.png (a folha que se repete) e flocos.png (quatro nuvens soltas)
npm pack world-atlas@2.0.2 && mkdir wa && tar -xzf world-atlas-2.0.2.tgz -C wa
python3 costa.py    os contornos da terra
python3 chao.py     o chão de cada cidade em quatro tamanhos
```

`chao.py` parte de `f-goiania.png`, `f-shibuya.png` e `f-manhattan.png`: fotos do próprio jogo, tiradas bem de cima e sem névoa. Em volta delas a cidade continua com pedaços dela mesma, e as roças, os rios e os parques são pintados. As costas são as de verdade, do [Natural Earth](https://www.naturalearthdata.com/) (domínio público).
