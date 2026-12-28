# Família Spider

Jogo de mundo aberto da família: José, Bruna, Leandro, J. Miguel e Hicaro em Manhattan, em Goiânia e em Shibuya, e mais dois heróis presos na cidade, Rafael e Valdeir, que entram no time quando são salvos; com cinco roupas (Original, Shape, Apressadinho, Covid e Capitão Sol), robôs, aliens e supervilões, chamados pela cidade (prédio em chamas, andaime quebrado, herói preso, robô ladrão, criança perdida, bichinho no telhado), carros que explodem, barcos, dia e noite, chuva, uma arena com chefe, o Maremoto (um gigante que sai do rio em Manhattan e derruba prédios), duas alianças de heróis com quartel-general, líderes e missões pelo rádio (Nação Profética, em Manhattan, com a TherezinhaX e a Bruna; Vida Nova, em Shibuya, com a Higinex e o Rafael) e o planeta visto do espaço para escolher onde descer. Baseado no [Swingverse](https://github.com/earthtojake/swingverse) (licença MIT, em `LICENSE`).

## Baixar

Na página [Baixar](https://github.com/Leandrocandidobr/familiaspider/releases/tag/baixar):

- **Android:** `FamiliaSpider.apk`.
- **Xbox em modo dev:** `FamiliaSpider-Xbox.msix` e os arquivos `.appx`, que são as dependências. No portal do Xbox, tipo do app: Game.

## Pastas

- `site/` é o jogo já montado para a Cloudflare, e `docs/` o mesmo jogo para o GitHub Pages e os aplicativos.
- `worker/` é o servidor: entrega o jogo e as salas online. Publicar: `npx wrangler deploy`.
- `android/` e `xbox/` são os aplicativos, montados pelo GitHub a cada mudança.
- `src/heroi/` são os heróis: corpo, movimento, poses e golpes; `scripts/herois/` monta os corpos.
- `src/game/espaco/` é a subida da rua até o espaço e a descida em outra cidade; `scripts/espaco/` pinta as nuvens e o chão visto de cima.
- `src/povo/` são as pessoas da rua: quem são, para onde vão e como se vestem.
- `src/game/chamados/` são os chamados da cidade: quem pede ajuda, o fogo, o caminhão dos bombeiros, quem vai nas costas do herói e o parceiro que luta ao lado. `src/game/libertos.js` diz quem ainda está preso; como criar outro herói está em `scripts/herois/LEIA.md`.
- `src/game/alianca/` são as duas alianças: as logos, o rádio e os rostos que falam, a voz (a do próprio celular, em português), as missões (`apagao.js` e `sementes.js`), o convite e quem faz parte. Os quartéis-generais estão em `src/places/qg/`.
- `src/game/marcador.js` é o lugar escolhido no mapa: enquanto ele existe, a bússola mostra só ele.
- `src/game/maremoto/` é o evento do gigante; `scripts/people/maremoto.py` esculpe o corpo dele, que é original deste jogo.
- `src/places/` são os mapas da arena, de Goiânia e de Shibuya; `scripts/places/` prepara a arena e `scripts/cidades/`, as duas cidades.

## Créditos

- Arena: Amazon Lumberyard Bistro, Open Research Content Archive (ORCA), 2017, licença [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/). Simplificada para rodar no navegador.
- Os heróis, os robôs, as pessoas da rua e os Papais Noéis infectados partem dos corpos, cabelos e movimentos do [Quaternius](https://quaternius.com) (Universal Base Characters e Universal Animation Library 1 e 2, domínio público, CC0). Rostos, roupas, máscaras, golpes e poses foram feitos para este jogo, em `scripts/herois`.
- Parte dos pedestres usa modelos da Renderpeople, que seguem a licença deles e não estão aqui como arquivos separados.
- O planeta e as regiões vistas de cima foram pintados a partir dos contornos do [Natural Earth](https://www.naturalearthdata.com/) (domínio público).
- Goiânia: mapa © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL 1.0). As ruas, as quadras, os parques e os nomes de rua do centro são os de verdade; os prédios comuns, as lojas, os letreiros e os murais são inventados. `art/places/goiania.bin` é uma base derivada, sob ODbL 1.0; como ela é feita está em `scripts/cidades/goiania`.
- Shibuya: mapa © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL 1.0), prédios do [Project PLATEAU](https://www.mlit.go.jp/plateau/) (MLIT, Japão, CC BY 4.0) e relevo do [GSI](https://maps.gsi.go.jp/), através do projeto [jeantimex/tokyo](https://github.com/jeantimex/tokyo) (MIT). As lojas, os letreiros e os telões são inventados; as letras são fontes livres (OFL) do Google Fonts e Noto. `art/places/shibuya.bin` é uma base derivada, sob ODbL 1.0; como ela é feita está em `scripts/cidades`.
