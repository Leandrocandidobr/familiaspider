# Cidades de verdade

Como `art/places/shibuya.bin` é feito. Os dados vêm da compilação do projeto
[jeantimex/tokyo](https://github.com/jeantimex/tokyo) (MIT, em `LICENSE-tokyo.txt`),
que junta Project PLATEAU (MLIT, Japão), OpenStreetMap e GSI.

Na ordem: `exporta2.mjs` (abre os ladrilhos e recorta), `faces.py` (prédios e
sólidos, com `predios.py`), `chao.py`, `vias.py`, `gente.py`, `placas.py`
(a folha de letreiros), `monta.py`, `altos.py`, `grava.py`.

`shibuya.bin` é uma base derivada do OpenStreetMap e segue a licença
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
