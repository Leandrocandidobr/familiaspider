# Cidades de verdade

## Shibuya

Como `art/places/shibuya.bin` é feito. Os dados vêm da compilação do projeto
[jeantimex/tokyo](https://github.com/jeantimex/tokyo) (MIT, em `LICENSE-tokyo.txt`),
que junta Project PLATEAU (MLIT, Japão), OpenStreetMap e GSI.

Na ordem: `exporta2.mjs` (abre os ladrilhos e recorta), `faces.py` (prédios e
sólidos, com `predios.py`), `chao.py`, `vias.py`, `gente.py`, `placas.py`
(a folha de letreiros), `monta.py`, `altos.py`, `grava.py`.

## Goiânia

Como `art/places/goiania.bin` é feito, na pasta `goiania`. O dado é um recorte do
OpenStreetMap do centro (da Praça Cívica à Estação Ferroviária, com folga em
volta), baixado pela Overpass API em dezembro de 2026 com `out geom` e salvo ali
como `goiania-osm.json`. Depois é só `tudo.sh`:

- `ruas.py`: a malha das ruas e os sinaleiros
- `quadras.py`: as quadras, os canteiros, as praças, os bosques e a água
- `lotes.py`: os lotes e os prédios dentro de cada quadra
- `vias.py`: as faixas por onde os carros andam e a pintura no asfalto
- `chao.py`: o chão, em triângulos
- `coisas.py`: árvores, postes, gente, feira, bancos e carrinhos
- `mapeados.py`: os prédios que o mapa traz com o desenho certo
- `grava.py`: junta tudo no arquivo

`planinho.py` faz o mapa do menu (`src/places/goiania-plano.js`) e `murais.py`,
as pinturas das empenas.

As ruas, as quadras, os parques e os nomes de ruas são os de verdade. Os prédios
comuns, as lojas, os letreiros e os murais são inventados.

## Licença dos dados

`shibuya.bin` e `goiania.bin` são bases derivadas do OpenStreetMap
(© colaboradores do OpenStreetMap) e seguem a licença
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
