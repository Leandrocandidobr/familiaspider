# Família Spider

Jogo de mundo aberto da família: José, Bruna e Leandro em Manhattan, com quatro roupas (Original, Shape, Apressadinho e Covid), robôs, carros que explodem, dia e noite, chuva, uma arena com chefe e um mapa de Goiânia. Baseado no [Swingverse](https://github.com/earthtojake/swingverse) (licença MIT, em `LICENSE`).

## Baixar

Na página [Baixar](https://github.com/Leandrocandidobr/familiaspider/releases/tag/baixar):

- **Android:** `FamiliaSpider.apk`.
- **Xbox em modo dev:** `FamiliaSpider-Xbox.msix` e os arquivos `.appx`, que são as dependências. No portal do Xbox, tipo do app: Game.

## Pastas

- `site/` é o jogo já montado para a Cloudflare, e `docs/` o mesmo jogo para o GitHub Pages e os aplicativos.
- `worker/` é o servidor: entrega o jogo e as salas online. Publicar: `npx wrangler deploy`.
- `android/` e `xbox/` são os aplicativos, montados pelo GitHub a cada mudança.
- `src/places/` são os mapas menores (arena e Goiânia); `scripts/places/` prepara a arena.

## Créditos

- Arena: Amazon Lumberyard Bistro, Open Research Content Archive (ORCA), 2017, licença [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/). Simplificada para rodar no navegador.
- Os personagens usam modelos da Renderpeople, que seguem a licença deles e não estão aqui como arquivos separados.
