# Família Spider

Jogo de mundo aberto da família: José, Bruna, Leandro, J. Miguel e Hicaro em Manhattan, em Goiânia e em Shibuya, dois heróis presos na cidade, Rafael e Valdeir, que entram no time quando são salvos, dois cadetes no espaço, Noah e Jeremy, que se liberam no Porto Estrela, e Juan e Kira, do Esquadrão Dino; com cinco roupas (Original, Shape, Apressadinho, Covid e Capitão Sol), robôs, aliens e supervilões, chamados pela cidade (prédio em chamas, andaime quebrado, herói preso, robô ladrão, criança perdida, bichinho no telhado), carros que explodem, barcos, dia e noite, chuva, uma arena com cinco desafios, o Maremoto (um gigante que sai do rio em Manhattan e derruba prédios), duas alianças de heróis com quartel-general, líderes e missões pelo rádio (Nação Profética, em Manhattan, com a TherezinhaX e a Bruna; Vida Nova, em Shibuya, com a Higinex e o Rafael) e o planeta visto do espaço para escolher onde descer. Baseado no [Swingverse](https://github.com/earthtojake/swingverse) (licença MIT, em `LICENSE`).

## Baixar

Na página [Baixar](https://github.com/Leandrocandidobr/familiaspider/releases/tag/baixar):

- **Android:** `FamiliaSpider.apk`.
- **Xbox em modo dev:** `FamiliaSpider-Xbox.msix` e os arquivos `.appx`, que são as dependências. No portal do Xbox, tipo do app: Game.

## Publicar e atualizar

`npm run publicar` monta `site/` e `docs/` e dá um número à versão (`docs/versao.txt`). Depois é gravar no git e mandar para a `main`.

Quem tem o aplicativo do Android não instala de novo: a cada vez que abre, ele olha esse número, baixa só os arquivos que mudaram, confere um por um e troca. Se a versão nova não abrir, ele volta sozinho para a anterior. O número da versão é o segundo em que ela foi publicada, e por isso o menu do jogo, em Ajustes, mostra a versão como dia e hora (`Versão 31/12 · 11:52`): é ali que quem joga vê que o jogo mudou. Mexeu à mão em alguma coisa dentro de `docs/`? Rode `npm run versao`, ou o aplicativo recusa a versão por não bater com a lista.

Só quando muda o próprio aplicativo (a pasta `android/`: código Java, permissões, ícone) é preciso instalar o APK outra vez. Aí some 1 em `casca`, em `android/casca.properties`, e o menu do jogo avisa quem tem o antigo.

Para pedir a senha de novo a todo mundo, troque o nome da `key` em `src/senha.js` e ponha o antigo em `antigas`.

## President Strike 1.6

Uma missão que é um jogo à parte, numa página só dela (`ps.html`). Entra-se pelo quartel-general, falando com o líder ou no computador das missões. É uma brincadeira com o CS 1.6 feita para celular: tinta no lugar de bala e nenhum superpoder.

- Dois times de cinco presidentes inventados, comunistas e fascistas. Quem faltar é completado por bots: café com leite, de boas ou madeirada.
- Cinco mapas (Poeira 2, Repartição, Rodoviária, Camelódromo e Obra Parada) e dois modos (bomba e mata-mata).
- Toda rodada começa com 5 segundos pra comprar, nos dois modos. Ninguém volta sozinho: quem é pintado assiste, e todos voltam juntos quando um time inteiro cai. No mata-mata cada pintada vale um ponto, quem fizer 40 primeiro ganha e as armas são de graça.
- Dezesseis armas de tinta, coletinho com ou sem capacete, bexiga, farinha (cega) e fumacê. O dinheiro é o do CS: todos começam com $ 800.
- A loja abre sozinha no começo de cada rodada e volta a abrir sempre que se está na área de entrada. O botão "Pronto" começa na hora. Quem ainda está comprando quando a rodada começa não perde a loja: ela só se fecha depois de 3 segundos sem toque. No controle, o direcional anda por ela, A compra e B fecha.
- Quem nasce com a bomba é avisado, e setas mostram o caminho até o A e o B, pintados no chão e marcados com uma placa no alto.
- Quem pinta vários seguidos sem ser pintado ouve o locutor: Pintada dupla, Pintada tripla, Monster Paint, Ultra Paint e Raaaampage.
- Quem abre a sala manda o link pelo WhatsApp, e quem recebe cai direto nela.

Para mexer:

- `src/ps/` é o jogo: `jogo.js` as regras e as rodadas, `jogada.js` a partida na tela, `bots.js`, `rede.js` o online, `armas.js` os números de cada arma e o que está à venda, `pinos.js` as setas do A e do B, `alvos.js` as letras pintadas no chão, `elenco.js` os dez presidentes, `roteiro.js` tudo o que eles falam, `capa.js` os menus.
- `scripts/ps/` faz o que o jogo carrega de `art/ps/`: `elenco.py` e `gente.py` os presidentes, `armas.py` as armas, `mapas/` e `assa.mjs` os mapas com a luz já calculada, `capa.py` e `cartoes.py` a capa e o cartão do convite, `sons.py` os sons.
- `scripts/vozes/` transforma as gravações em `art/vozes/`. Para trocar uma fala: mude em `roteiro.js`, grave de novo e rode `corta.py` e depois `empacota.py`.

## Missões dos quartéis-generais

Cada aliança chama pelo rádio e tem duas missões. A segunda aparece depois que a primeira foi vencida.

| Aliança | Primeira | Segunda |
| --- | --- | --- |
| Nação Profética (Manhattan) | O **Apagão** apaga a cidade: ache as antenas dele e acenda tudo de novo | O **Magnetão** levanta os carros com três ímãs gigantes, e o chefe é em cima do quartel-general |
| Vida Nova (Shibuya) | A **Rainha Vespa** rouba quatro sementes da horta | A **Dona Nevasca** congela a cidade: solte quatro pessoas do gelo antes de enfrentar a vilã |

Vilão vencido não some para sempre. Depois de alguns minutos de sossego um deles chama no rádio, ao acaso (vale também para o Maremoto e para os robôs dos presentes): volta um pouco mais forte a cada vitória, até 50% a mais, e com tudo em outros lugares. Quem está em Goiânia pode viajar direto para lá.

Os outros vilões da cidade chegam sozinhos, sem missão: veja "Vilões", em Luta.

Fica em `src/game/alianca/`: `roteiros.js` diz quais são as missões e quem volta, `apagao.js`, `magnetao.js`, `sementes.js` e `nevasca.js` são as quatro missões, `falantes.js` tem o que cada um fala. Os golpes dos vilões estão em `src/game/brawl/invasores.js` e os corpos em `bichos.js`.

## Esquadrão Dino, na Cidade dos Heróis

Uma cidade só deles (`sunset`, no mapa do mundo fica em Sydney). Chega-se pelo quadro de missões dos quartéis-generais, pelo portal no alto de um prédio de Manhattan, pelo mapa ou de nave. Ela tem os chamados e os vilões de sempre, com uma diferença: **lá, vilão derrotado vira gigante**.

| Quem | Cor | Arma, e ela atira | Dino-robô |
| --- | --- | --- | --- |
| José | Vermelho | Espada-vela, corta o ar | Oxalaia |
| Juan | Azul | Marreta-trovão | Uberabatitã |
| Leandro | Verde | Machado-clava | Anquilossauro |
| Valdeir | Preto | Canhão-chifre | Carnotauro |
| Bruna | Rosa | Adagas-asa | Tupandactylus, que voa |
| Kira | Amarelo | Bumerangue-raio | Santanaraptor |

Quatro deles são bichos que viveram no Brasil: Oxalaia, Uberabatitã, Santanaraptor e Tupandactylus, que é pterossauro. O relógio, as armas e os robôs são desenho próprio do jogo.

1. Na praça, os Cacos de barro atacam. Cada golpe enche a energia do relógio; cheia, o botão da pata transforma, com pose.
2. Aparece **um** vilão por vez, sorteado: o Lorde Escória, o Maremoto ou um dos vilões da rua. Derrotado, ele cresce.
3. Os seis dinos chegam correndo (um voando) e se juntam no **Dinotitã**, de 31 metros: soco, espada, tiro, escudo, Golpe Titã, e dá para pegar ônibus e jogar.
4. Online, um pilota e até cinco entram no robozão e atiram, em primeira pessoa. O piloto troca entre primeira e terceira pessoa. Os lugares vazios atiram sozinhos.
5. Herói do esquadrão sem jogador vira bot e luta junto.

Quem vence pela primeira vez ganha o traje de Dino (a arma funciona em qualquer cidade), o Juan e a Kira. As jaquetas se compram na loja, no preço das roupas.

Fica em `src/game/esquadrao/`: `quem.js` diz quem é quem, `dinos.js` os seis robôs e a união, `gigante.js` a luta dos gigantes, `viloes.js` e `escoria.js` os vilões, `armas.js` os tiros, `index.js` a missão e o online. Os trajes estão em `src/heroi/esquadrao.js` e as poses em `src/heroi/poses-esquadrao.js`.

## Andar e pular

No celular o direcional anda; empurrado até o fundo e mantido lá por um instante, o herói passa a correr, só um pouco mais rápido. Assim dá para chegar numa porta sem passar dela. Correr de verdade é só com o Apressadinho, apertando o botão do poder (`PASSO` e `CORRIDA`, em `src/game/motor.js`).

O pulo é do tamanho do aperto: um toque é um pulo curto (uns 3 m de altura), segurar o botão é o super pulo de herói. Vale no teclado e no controle também.

A nave chamada na cidade aparece na bússola e ganha um pino com a distância até ela, e o botão de entrar aparece mesmo no meio de uma luta.

Os robôs, os aliens e os vilões que aparecem sozinhos na rua vêm em grupos menores e deixam um bom tempo de sossego entre um grupo e outro (`SOSSEGO`, em `src/game/brawl/index.js`). Em Ajustes dá para desligar de vez.

## Luta

Cada um da família luta do seu jeito. Batendo sem parar, a primeira sequência joga o inimigo para cima, continua no alto e desce com ele; a segunda acaba no golpe especial. E dá para chamar o especial na hora: bater duas ou três vezes, esperar um instante e bater de novo.

| Quem | Jeito de lutar | Golpe especial |
| --- | --- | --- |
| José | Capoeira | Meia-lua de compasso |
| Leandro | Boxe | Cruzado de nocaute |
| Bruna | Chute-boxe | Chute parafuso |
| J. Miguel | Judô | Ippon: passa o inimigo por cima do ombro |
| Hicaro | Break | Hélice, girando nas mãos |
| Rafael | Parkour | Furacão de chutes |
| Valdeir | Touro | Ombrada, que atravessa quem estiver na frente |
| Noah | Caratê | Soco cometa: voa de punho na frente, girando |
| Jeremy | Foguete | Sobe girando com os dois punhos e leva o inimigo junto |

O contador mostra a escola, sobe de nível (Boa, Massa, Brabo, Lendário, Inacreditável) e tem uma barrinha com o tempo que falta para o combo cair. Cada pancada toca uma nota mais aguda que a anterior.

### Vilões

De vez em quando um vilão desce na rua, com nome, barra de vida e três golpes, um depois do outro. Todo golpe avisa antes: uma marca no chão, uma pose, um som. Depois dele sobra um instante para bater de volta. Quem apanha muito seguido fica tonto, e com menos da metade da vida o golpe vem mais forte.

| Vilão | Os três golpes | Como escapar |
| --- | --- | --- |
| **Capitão Rojão** | Rojões que caem nas marcas, busca-pé que corre atrás e leque de traques | Sair das marcas, pular o busca-pé |
| **Dona Enchente** | Onda, jorros que sobem da rua e bolhas | Pular a onda, sair das marcas |
| **Tatu-Tanque** | Rola de parede em parede, cava e sai embaixo de você, tiro de canhão | Deixar rolar: ele fica tonto. Bater no morrinho enquanto cava tira ele do buraco |
| **Zé Carrapicho** | Espinhos para todo lado, laço com cabeçada e moitas que cruzam a rua | Pular os espinhos, ficar longe do laço |
| Apagão | Raios, sumiço e temporal | Sair das marcas |
| Rainha Vespa | Ferrões, mergulho e zangões | Desviar do mergulho |
| Fantasma | Cópias, susto e cartas | Achar o de verdade |
| Magnetão | Puxa, chuva de sucata e parafusos | Correr do ímã |
| Dona Nevasca | Bolas de neve, gelo e pirueta | Pular o anel de gelo |

Os robôs também batem em sequência, até três golpes, e os grandes acabam com uma pancada no chão.

- `src/game/brawl/invasores.js` tem os vilões e os aliens; `novatos-luta.js`, os golpes dos quatro primeiros da tabela. Os corpos estão em `bichos.js` e `novatos.js`, e as peças que todos usam em `moldes.js`.
- Para criar um vilão: o corpo em `novatos.js`, a ficha em `VILOES`, os golpes em `novatos-luta.js` e o nome de cada golpe no fim de `ATOS`. A ordem de `ATOS` e de `VILOES` é o que um celular manda para o outro, então o novo entra sempre no fim.

### Para mexer nos golpes

- `src/game/brawl/estilos.js`: as escolas e os poderes, golpe por golpe. Para criar um golpe: o tempo e a força ali, o desenho em `src/heroi/golpes.js`.
- `src/game/brawl/efeitos.js`: o rastro da mão e do pé, os raios e as estrelinhas.
- `test/combos.test.mjs` confere que todo golpe citado existe e tem desenho.

## Arena

Uma praça fechada, com um portal em cada cidade. Quem chega escolhe um cartaz (toque, teclas de 1 a 5 ou controle), e dá para ir direto de um deles pelo guia, na aba Missões.

| Desafio | O que é | Recorde |
| --- | --- | --- |
| Papai Noel Covid | Cinco ondas de Papais Noéis doentes, e o Noelzão no fim | Menor tempo |
| Invasão dos Robôs | Cinco ondas de robôs, e o **Rei Sucata** no fim | Menor tempo |
| Arena dos Chefes | Fantasma, Apagão, Rainha Vespa, Dona Nevasca, Magnetão e Rei Sucata, um de cada vez | Menor tempo |
| Turma da Bagunça | Capitão Rojão, Dona Enchente, Tatu-Tanque e Zé Carrapicho, um de cada vez | Menor tempo |
| Sobrevivência | Ondas sem fim, com um vilão a cada cinco e cinco corações para o time todo. Vencer um vilão devolve um coração | Onda mais longe |

Só a Sobrevivência dá para perder. Os recordes ficam guardados no aparelho. No fim o portal abre, e para jogar de novo é só bater no quadro de desafios da praça ou tocar em "Desafios".

O Rei Sucata cai do céu, bate com os dois punhos (o anel que corre pelo chão se pula), cospe brasa da fornalha, salta em cima da marca no chão e chama robôs duas vezes.

Em dois celulares, quem escolhe primeiro comanda e o outro entra no mesmo desafio: onda, vilão, vida, corações e tempo são os mesmos nos dois. Se quem comandava sair, o outro continua dali.

- `src/game/arena/`: `desafios.js` as ondas, os recordes e o que passa de um celular para o outro, `painel.js` os cartazes, o resultado e a faixa do alto, `quadro.js` o quadro da praça.
- `src/game/brawl/arena.js` toca os desafios, e `src/game/junto/luta.js` é a luta entre celulares.
- `art/arena/cartazes.webp` são as cinco fotos, tiradas do próprio jogo com `scripts/arena/`.

## Chamados da cidade

De vez em quando alguém pede ajuda na rua, e qualquer chamado também pode ser escolhido no menu, em Missões. Nenhum deles dá para perder.

- **Entregador de pizza:** só ajudar, sem briga. São três entregas contra o cronômetro, e o melhor tempo fica guardado.
- **Carro desgovernado** e **Ônibus sem freio:** quem chega perto segura com as teias até parar. Os outros carros saem da frente, e dá para subir no teto do ônibus.
- **Assalto ao banco:** cada robô leva um saco de dinheiro, e o último foge.
- E os que já existiam: prédio em chamas, herói em apuros, andaime, robô ladrão, criança perdida, bicho no telhado e a pipa do Biel.

Para criar outro: um arquivo em `src/game/chamados/`, uma linha em `TIPOS` (`index.js`) e outra em `LISTA` (`lista.js`).

## Nave e espaço

Nos três pontinhos, **Chamar a nave**. Ela desce na praça mais próxima (ou espera no ar, na beirada do prédio), e dali se vai voando até o espaço, sem corte: treme ao rasgar o ar, sai fogo no vidro, e o pouso levanta poeira. A vista é de dentro da cabine; o botão **Câmera** mostra a nave por fora, e a escolha fica guardada.

- **Lua:** gravidade baixa, base da família, ninho de Pulões e uma nave caída.
- **Fuzuê**, a feira colorida; **Mil Ilhas**, quase só mar; **Poeirão**, o deserto; **Picolé**, o gelo. Cada um tem um povoado, gente para conversar e quatro missões. Mais longe há sempre outro planeta, sorteado, o mesmo para todo mundo: tem plantas, bichos, um posto com alguém dentro e missões.
- **Paisagem:** morros a poucos passos do povoado, montanhas com neve no alto, mesas de pedra e vulcões, floresta até onde a vista alcança e grama que balança com o vento e abre caminho para quem passa. É tudo procedural: cada árvore é pensada pela placa de vídeo a partir do número do quadrado de chão em que está, então não ocupa memória, e está sempre no mesmo lugar para todo mundo. De perto a mesma árvore vira um modelo de verdade, com tronco para escalar; o jipe e os robôs derrubam as que estiverem no caminho.
- **Bichos:** capivaras que brilham, coelhos na Lua, pinguins, camelos de três corcovas, baleias que saltam do mar e das dunas. Ninguém machuca nenhum: dá para dar petisco, fazer amizade e fazer carinho. Cada um que se vê entra no álbum, no menu.
- **Veículos:** o botão do carro chama, e ele desce do céu. **Brasa**, o jipe vermelho e azul, vira um robô bombeiro; **Canarinho**, o bugue amarelo e verde, vira um robô passarinho, que plana. No deserto há mais um, o **Calango**, e onde tem mar a lancha **Lambari**. Os robôs dão soco, atiram e fazem as missões também.
- **Turbo e hiperespaço:** segurar o **Turbo** só acelera. Dois toques seguidos no Turbo, segurando no segundo, ligam o hiperespaço, para os mundos distantes (no teclado, também o **X**). Soltou, ele desliga.
- **Mapa do espaço, bússola e rumo:** nos três pontinhos, **Mapa do espaço** (ou um toque na bússola, no alto da tela) mostra os mundos e as estações por distância e direção. Tocar num deles marca o rumo: a marca dele fica na tela com a distância, mesmo quando ele está fora da vista, e aparece na bússola, que mostra também os mundos mais próximos.
- **Piloto automático:** com um rumo marcado aparece o botão **Piloto automático**. A nave decola, sai do mundo onde está, cruza o espaço desviando dos outros, entra por cima do povoado e pousa sozinha. Mexeu no controle, ele desliga. Vale para a Capivara também.
- **Piratas:** quem fica de bobeira no espaço é achado pela turma do Doutor Sucata. Aparece o aviso com dois botões, **Encarar!** e **Fugir!**; sem resposta em dez segundos, eles atacam. No hiperespaço e no piloto automático ninguém acha a nave.
- **Espaço sem fim:** depois dos mundos de sempre há os sorteados e, bem mais longe, um por quadra do céu, sempre o mesmo para todo mundo. Os três mundos mais próximos ficam sempre marcados na tela, por mais longe que estejam: há sempre para onde ir. Os que ficam muito para trás saem da memória e são refeitos iguais na volta.
- **Pulo e mochila a jato:** a pé, o pulo é o de sempre. No ar, apertar o pulo de novo e segurar liga a mochila; soltou, ela desliga e a pessoa cai. O tanque enche sozinho assim que se pisa em alguma coisa. O Capitão Sol, que na cidade voa sozinho, aqui usa a mochila como todo mundo.
- **Trajes:** doze trajes de astronauta de corpo inteiro, com capacete e mochila a jato, e três armas (Laser, Bolhão e Raio de Gelo). São postos por cima do corpo de quem joga, na medida de cada um; as roupas da cidade ficam como estavam.
- **Teleporte:** em cada povoado há um, que leva de volta para a cidade. A nave também desce em Goiânia, Nova York, Shibuya e no Deserto do Calango.
- Na **Baixa**, o espaço, o fundo do mar e o deserto são uma página à parte (`nave.html`), aberta dentro das nuvens ou das bolhas, para a cidade não ocupar a memória.

### Porto Estrela e a guerra das naves

- **Porto Estrela**, uma cidade pequena pendurada entre a Terra e a Lua: cantina, oficina, comando, oito pistas e nave de gente chegando, pousando e indo embora o tempo todo. Tem teleporte, oito missões e um raio que puxa de volta quem cai da beirada.
- **João Reis e Magna**, da Nação Profética, são os donos do Porto Estrela. Na loja deles, na praça do porto, ela vende naves, kits, roupas e o resto, e aceita nave usada na troca; ele é o mecânico, com kits e combustível. Cada um dá duas missões: Teste do motor novo e Cadê minhas peças? (João), Entrega da Magna e O calote dos piratas (Magna).
- **Clube dos Cadetes**, no convés do porto, com barraca, luneta e um foguete pela metade: é lá que se libera o **Noah** e o **Jeremy** para jogar.
  - **O resgate do Noah:** a cápsula dele ficou sem combustível lá fora. Espantar os piratas, chegar pertinho (o raio da nave engancha sozinho e segura a cápsula na frente do nariz) e puxar até o porto.
  - **Esconde-esconde do Jeremy:** ele se esconde quatro vezes pelo porto, e a barra diz se está quente ou frio. Quem demora ganha uma dica, e depois a marca no mapa.
  - Quem entra no time pode ser escolhido na hora, ali mesmo, e aparece no menu de personagens. A nave de cada um tem a pintura dele.
- **Guerra de naves:** defender o porto dos piratas do Doutor Sucata, escoltar um cargueiro, enfrentar o **Encouraçado Sucata** (170 metros: quebram-se os motores e depois atira-se dentro da boca) e derrubar a **Fortaleza**, perto da Lua: primeiro os quatro geradores do escudo, depois o pouso, os robôs, o Sucatão, o núcleo e a corrida até a nave antes de tudo explodir.
- A mira ajuda quem está perto do centro. A nave tem escudo que volta sozinho; se acabar, o guincho leva ao porto e a missão recomeça.
- Longe de tudo, às vezes aparece uma emboscada. Dá para aceitar ou recusar, e sem resposta ela vai embora.

### Capivara, a nave grande da família

Uma nave como a pequena, só que bem maior e com coisa dentro, para até quatro jogadores: um pilota e os outros vão nos canhões. Está atracada no Porto Estrela, na rampa com o arco, e abre direto pelos três pontinhos, em **Nave pra 4**, já com quem chamou sentado no comando.

- **Voa, pousa e espera como a pequena:** sobre qualquer mundo aparece **Pousar**; pousada, dá para **Sair da nave**, andar por ali e **Entrar na nave** de novo, direto no comando. Com a tripulação a bordo, a saída é só no porto. Quem pega um teleporte deixa a Capivara voltar sozinha para a rampa.

- **Por dentro** se anda a pé enquanto ela voa: a ponte com as janelas, a mesa das missões, o rádio, a cozinha do pão de queijo, o sofá, os beliches, o aquário, as máquinas, o teleporte e as escadas dos três canhões. A porta de dentro só abre atracada; pousada em outro mundo, sai-se pelo botão do comando.
- **Quem não tem gente tem robô:** canhão vazio atira sozinho, sem tanta pontaria, e sem ninguém no leme ela mesma dá a volta na briga, vai até a Fortaleza e volta para o porto. Dá para jogar sozinho em qualquer lugar da nave.
- **Missões:** as de nave do porto, com mais piratas, e mais duas: **O cerco dos piratas**, onda atrás de onda até a nave não aguentar, com recorde guardado, e **Assalto à Fortaleza**, só com os canhões.
- **Chamar a família:** no rádio, **Chamar a família** abre a nave e manda o link (`nave.html?nave=CÓDIGO`) pelo WhatsApp. Quem está no porto vê as naves abertas na rampa e no rádio. No aplicativo, o link abre o jogo direto a bordo.
- Cada um aparece para os outros com o herói, a roupa e o traje que escolheu, com o nick em cima. Na Baixa, os outros aparecem de mascote, para não pesar.
- Quem chamou é o capitão: a nave, os piratas e os tiros são contados no celular dele. Se ele fechar, todos voltam para o porto; se um celular ficar um tempo no bolso, entra de novo sozinho.

### Fundo do mar

Quem nada no rio de Nova York, no mar ou nos lagos de Goiânia tem o botão **Mergulhar** (segurar **Descer** faz o mesmo). Chega-se no recife, a poucos metros da luz, e dali o fundo vai descendo até **Atlântida**, a 118 m, e a fossa, mais funda ainda. Subir até a superfície leva de volta ao mesmo lugar da cidade.

- **Nado:** para onde se olha, em três dimensões, com **Rápido**, **Giro** (o torpedo), **Subir** e **Descer**. Dentro das cúpulas há ar, e se anda a pé.
- **Lugares:** a Base Tatuí, com piscina de lua e gente para conversar; Atlântida, com o palácio, o templo e a feira debaixo da cúpula; o naufrágio; o estaleiro do Sucatão; e a Fossa do Polvão. Seis missões, uma delas uma corrida de argolas.
- **Bichos:** peixinhos em cardume, golfinhos, tartarugas, águas-vivas, cavalos-marinhos, baleias. As ilhas de Mil Ilhas também têm um recife em volta.
- **Trajes de mergulho:** Mergulhador, Coralino, Escafandro, Abissal e o Guardião de Atlântida, que se ganha vencendo o Polvão. O traje do espaço e o do mar são guardados separados.
- **Boto**, o submarino, com torpedo e buzina de golfinho, vem pelo botão do carro.

### Deserto do Calango

Nos três pontinhos, **Deserto**. Chega-se a pé na vila, e **Voltar**, no menu ou no teleporte, devolve ao mesmo lugar da cidade. A nave também desce lá: ele fica no meio do Saara, e entre o espaço e o chão se passa por dentro de uma nuvem de areia.

- **Vila Rapadura**, com casa de fachada enfeitada, bandeirinha, feira, cata-vento, curral e um píer na lagoa. O prefeito é um calango de chapéu.
- **Em volta:** as dunas brancas com lagoas azuis e a Barraca do Coco, ao norte; a chapada vermelha com o **Cânion do Eco**, uma ponte de corda de lado a lado e pinturas na pedra, a leste; as dunas grandes, ao sul; e o **Templo da Capivara**, com pirâmide de subir, a oeste.
- **Sete missões:** levar os jegues fujões para o curral (eles seguem quem encosta, e às vezes param para pensar), o rali de bugue pelo cânion, o garimpo dos robôs, o ninho dos escorpiões, o **Faraó Folha-Dupla** e suas múmias de papel higiênico, a **Rainha Escaravelho** e a corrida de nave.
- **Calango**, o bugue de duna que é um lagarto, com rabo e prancha, fica parado na vila e vem pelo botão do carro em qualquer mundo.
- **O vento:** passa moita rolando, redemoinho que joga para cima quem entra nele (dizem que o Saci mora lá) e, de vez em quando, uma **tempestade de areia** de meio minuto. No planeta Poeirão também. Nunca começa no meio de uma briga.
- **Miragem:** aquela sorveteria no meio das dunas.
- **Para vestir:** chapéu de couro, de palha, de explorador e turbante, por cima da própria roupa; o traje Nômade; e o Guardião do Deserto, de quem vencer a Rainha.

Tudo está em `src/cosmos/`:

- `cidade.js` é a nave na cidade, e `index.js` o voo e os mundos; `universo.js` é o espaço, `carta.js` a folha plana em que se joga perto do chão, `relevo.js` o chão, `mapa.js` o mapa de cada mundo.
- `mundos.js` diz que mundos há e `conteudo.js` o que há em cada um: lugares, gente, plantas, inimigos e missões. `povoados.js` monta as vilas.
- `floresta.js` são as matas (de longe, cartões com o retrato de cada árvore; de perto, os modelos de `arvores.js`), `relva.js` a grama e `mato.js` as pedras e as plantas miúdas. As contas da mata são as mesmas aqui e na placa (`ruido.js`, `SORTE`).
- `fauna.js` diz o que os bichos fazem e `bichario.js` desenha cada um; `veiculos.js` é como se dirige e `maquinas.js` as peças dos carros, cada uma com um lugar no carro e outro no robô; `sorteio.js` mobilia os planetas sorteados.
- `estacao.js` desenha o que foi construído no espaço e diz onde a nave bate; `porto.js` e `forte.js` são o porto e a fortaleza (cada um é um mundo com folha própria, mas sem bola), `guerra.js` são os piratas, os tiros e as missões de nave, e `encouracado.js` o navio grande.
- `capivara.js` é a nave grande por dentro, com as missões só dela, e `bordo.js` o que se faz a bordo: andar, sentar, os canhões, os robôs e o piloto automático. O que está dentro é uma cena parada; o que está fora é que gira em volta. `tripulacao.js` é a mesma nave em vários celulares, `colegas.js` como os outros são vistos e `chamada.js` o convite. A sala em si, que serve para qualquer jogo, é `src/game/junto/sala.js`, sobre os relês cifrados (`linha.js`) e a ligação direta entre os aparelhos (`cano.js`).
- `oceano.js` é o fundo do mar da Terra: o relevo, os lugares e as missões. `mar.js` é como ele se vê, `nado.js` como se nada, `bichos-do-mar.js` e `marinhos.js` os bichos e os corais, e `mergulho.js` a entrada pela cidade.
- `deserto.js` é o deserto da Terra: lugares, casas e missões. `areias.js` é o relevo dele, `sertao.js` as plantas, `bichos-do-sertao.js` os bichos, `bando-do-sertao.js` como os inimigos de lá brigam, `tropa.js` os jegues e `tempestade.js` o vento.
- `cabine.js`, `painel.js` e `telas.js` são a cabine e os botões; `traje.js`, `armadura.js` e `chapeus.js`, os trajes; `bando.js`, os inimigos.
- Os modelos ficam em `art/cosmos/`, feitos por `scripts/cosmos/`.

## Imagem: Baixa, Média e Alta

Fica nos três pontinhos, em **Imagem**, e também nos Ajustes. A escolha é guardada no aparelho.

- **Automática** olha o aparelho. Celular com 2 GB de memória, ou com uma placa das mais simples, abre na Baixa; os outros ficam como sempre foram.
- **Baixa** é a cidade feita de outro jeito, para celulares como o Moto E7: imagem menor, a cidade termina na névoa a algumas centenas de metros, menos carros e gente, uma sombra só, e 30 quadros por segundo firmes. As ruas, as missões e o jogo em família são os mesmos.
- **Média** é o que a maioria dos celulares já usa, e **Alta** é tudo ligado.

Entrar na Baixa ou sair dela abre o jogo de novo. Se um celular mais simples não der conta na Automática, o jogo avisa uma vez e abre na Baixa da próxima vez. Para testar sem guardar: `?quality=leve`, `low` ou `high` no endereço.

- `src/leve.js` diz quem é o celular fraco e se a página é da Baixa; `src/vista.js`, até onde a cidade é desenhada; `src/game/ui/grafico.js` é a tela da escolha.
- O que muda no desenho está atrás de `LEVE` em `src/render/` (`wash.frag`, `finish-leve.frag`, `ceu-leve.js`, `ar-leve.js`, `acabamentos-leves.js`, `figuras-leves.js`) e em `src/island/perf/perto.js`, que diz a que distância cada coisa some.

## Conta, grana e clã

Cada jogador tem uma conta, guardada num servidor (`mundo/`), e nada se perde se o celular for limpo ou trocado.

- **Conta:** é um nick e um código, como `capivara-foguete-1234`. Ninguém dá nome, e-mail nem idade. O código abre a conta em outro celular, e dá para mandar para si mesmo pelo WhatsApp. Sem internet o jogo abre e paga igual, e acerta as contas quando ela volta.
- **Time:** cada conta começa com 2 personagens e 1 poder, à escolha. Os outros personagens se compram com grana; Rafael, Valdeir, Noah, Jeremy, Juan e Kira entram pelas missões.
- **Duas moedas, as duas ganhas jogando:** a **grana** sai de missões, chamados, arena, robôs da rua e President Strike; a **medalha** só sai em missão, e compra poderes e os níveis deles, de 1 a 10. Cada nível bate mais forte e recarrega antes (a velocidade é a mesma em todo nível). O Capitão Sol só abre para quem já tem os outros quatro.
- **Roupas:** José, Leandro e Bruna têm todas. Os outros vêm com a padrão, e cada roupa a mais tem o mesmo preço. As de prêmio continuam sendo de prêmio.
- **Lojas nos mapas:** nada se compra pelo menu. Manhattan (no pátio do QG da Nação Profética e na calçada), Goiânia, Shibuya e a Cidade do Pôr do Sol têm quatro barracas: **Ateliê** (roupas e acessórios), **Treino dos Heróis** (poderes, níveis e personagens), **Casa dos Bichinhos** e **Oficina** (naves, kits, combustível, veículos e armas). Cada planeta tem uma feirinha com um pouco de tudo. A loja só mostra o que ainda falta; "Achar lojas", no menu, marca a mais perto.
- **Menu:** um só, igual na cidade, na nave, no espaço e nos planetas, só com o que a conta já tem. Chamar o bichinho, vestir, trocar de personagem e escolher a nave são por ali.
- **Carros na cidade:** Canarinho, Brasa e Calango, de quem tiver, também andam em Manhattan, Goiânia, Shibuya e Pôr do Sol. Chame em Meus carros, no menu, estando na rua. Turbo no botão do balanço, pulo, tiro, e os que viram robô viram robô.
- **Trocas:** nave velha entra por metade do preço na compra de outra do mesmo tamanho, e cristal vira grana no posto de combustível.
- **Misturar:** boné, chapéus, óculos, camisas, calças, sapatos, mochila, capa e outras peças, que vão por cima da roupa de sempre, cada personagem com a mistura dele. São 30 peças, muitas com cor à escolha, na aba Misturar da loja.
- **Base própria:** em terra firme ou no fundo do mar, pela pausa do espaço: Fincar minha bandeira. Dá para levantar chão, parede, porta, janela, escada, cúpula, máquinas, horta e cercado, guardar coisas no baú e contratar gente que trabalha e recebe por dia. Quem não aparece por 60 dias perde a base.
- **Clã:** faz parte da Nação Profética ou da Vida Nova, que decide o tipo da bandeira; o desenho, a figura e as cores são do clã. Entra-se por convite, que também serve de porta para um amigo que não tem a senha da família.
- **Menu:** três abas. Em Herói ficam o personagem, o nick, o poder com o nível, o clã e o bolso; em Jogar, com quem e para onde; em Ajustes, o som e a imagem. Na tela do jogo não aparece dinheiro nenhum.

Os preços e os prêmios estão em `src/mundo/tabela.js`. Como o servidor funciona e como publicar está em `mundo/LEIA.md`.

## Pastas

- `site/` é o jogo já montado para a Cloudflare, e `docs/` o mesmo jogo para o GitHub Pages e os aplicativos.
- `worker/` é o servidor: entrega o jogo e as salas online. Publicar: `npx wrangler deploy`.
- `mundo/` é o servidor das contas, da grana e dos clãs, e `src/mundo/` o lado do jogo: a conta no celular, a loja, o clã, a bandeira e a tabela de preços.
- `src/game/bicho/` são os bichinhos companheiros (cachorro, gato, tartaruga de rodinha, coelho astronauta e calopsita): `modelos.js` faz o corpo de cada um, `index.js` diz como andam, sobem nas costas e mordem, `lista.js` guarda qual vai junto. As fotos da loja estão em `art/bichos`.
- `src/game/extras/` são as peças de misturar: `lista.js` diz quais existem e quem usa o quê, `index.js` molda cada uma no corpo de quem veste. As fotos da loja estão em `art/extras`.
- `src/cosmos/base/` é a base própria: `estado.js` tem as regras, `obras.js` as peças e `mestre.js` a construção.
- `src/sound/ambiente.js` é o som de cada lugar (cidade, água, praia, fundo do mar, mata, deserto, gelo, porto, base e espaço); `scripts/sons/ambiente.py` monta as gravações de `art/ambiente`.
- `src/cosmos/hangar.js` é a garagem: as naves (Jabuticaba, Besouro, Marimbondo e Sucuri), as cores, as peças e o tanque do hiperespaço. As fotos da loja estão em `art/naves`.
- `android/` e `xbox/` são os aplicativos, montados pelo GitHub a cada mudança.
- `src/heroi/` são os heróis: corpo, movimento, poses e golpes; `scripts/herois/` monta os corpos.
- `src/cosmos/` é o espaço: a nave, os planetas, o porto, o mar e o deserto. Os cadetes estão em `clube.js` (o canto deles, os esconderijos e as regras), `cadetes.js` (os dois de corpo inteiro) e `resgate.js` (a cápsula e o raio que puxa).
- `src/game/espaco/` é a subida da rua até o espaço e a descida em outra cidade; `scripts/espaco/` pinta as nuvens e o chão visto de cima.
- `src/povo/` são as pessoas da rua: quem são, para onde vão e como se vestem.
- `src/game/chamados/` são os chamados da cidade: quem pede ajuda, o fogo, o caminhão dos bombeiros, quem vai nas costas do herói e o parceiro que luta ao lado. `src/game/libertos.js` diz quem ainda está preso ou falta encontrar no espaço; como criar outro herói está em `scripts/herois/LEIA.md`.
- `src/game/alianca/` são as duas alianças: as logos, o rádio e os rostos que falam, a voz (gravada para os líderes e os vilões, em `src/vozes.js`, e a do próprio celular para o resto), as missões (`apagao.js` e `sementes.js`), o convite e quem faz parte. Os quartéis-generais estão em `src/places/qg/`.
- `src/game/ui/pinos.js` é o pino da missão no cenário, com a distância; `src/nick.js`, o nick de cada um.
- `src/cadencia.js`, `src/render/` e `src/island/perf/` são o que deixa o jogo leve em celular modesto.
- `src/game/marcador.js` é o lugar escolhido no mapa: enquanto ele existe, a bússola mostra só ele.
- `src/game/anonovo/` é a virada do ano: fogos nas cidades das 18h do dia 31 até o fim do dia 1º, a contagem até meia-noite e as cinco caixas de fogos. Em outro dia, `?festa=30` mostra a virada em 30 segundos. Os estouros são do rubberduck, no OpenGameArt (CC0).
- `src/game/maremoto/` é o evento do gigante; `scripts/people/maremoto.py` esculpe o corpo dele, que é original deste jogo.
- `src/places/` são os mapas da arena, de Goiânia e de Shibuya; `scripts/places/` prepara a arena e `scripts/cidades/`, as duas cidades.

## Créditos

- As vozes gravadas, a música e parte dos sons do President Strike foram feitas no [ElevenLabs](https://elevenlabs.io), com vozes prontas de lá.
- Sete músicas são do Leandro (`voando`, `anoitecer`, `monstros`, `gigantes`, `uniao`, `subindo` e `estrelas`, em `art/music`). Outras sete foram feitas no ElevenLabs (`predios`, `telhados`, `luar`, `briga`, `robos`, `transforma` e `espaco`).
- Os sons ambiente partem de gravações do [OpenGameArt](https://opengameart.org) em domínio público (CC0), de IgnasD, isaiah658, RandomMind, qubodup, Rango Mango, gmason, rubberduck, Kresiek The Furry, blacklodgegames, wubitog, Some Weirdo, aquinn, TinyWorlds e Spring Spring, misturadas com outras feitas no ElevenLabs.
- Arena: Amazon Lumberyard Bistro, Open Research Content Archive (ORCA), 2017, licença [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/). Simplificada para rodar no navegador.
- Os heróis, os robôs, as pessoas da rua e os Papais Noéis infectados partem dos corpos, cabelos e movimentos do [Quaternius](https://quaternius.com) (Universal Base Characters e Universal Animation Library 1 e 2, domínio público, CC0). Rostos, roupas, máscaras, golpes e poses foram feitos para este jogo, em `scripts/herois`.
- No espaço, as naves, os bichos, os robôs, as plantas e os astronautas partem de modelos do [Quaternius](https://quaternius.com) (Ultimate Space Kit, Ultimate Spaceships, Cyberpunk Game Kit e Animated Mech Pack), e as bases, do [KayKit Space Base Bits](https://github.com/KayKit-Game-Assets/KayKit-Space-Base-Bits-1.0), de Kay Lousberg; o navio afundado, o bote e os canhões partem do [Pirate Kit](https://kenney.nl/assets/pirate-kit), da Kenney, e o baú, do Low Poly RPG Pack, do Quaternius: todos de domínio público, CC0. Os planetas, o relevo, os trajes, os povoados, a cabine, os bichos soltos, os do mar, os corais, Atlântida, o submarino, os carros e os robôs em que eles viram foram feitos para este jogo.
- Do Sketchfab, com licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), reduzidos e adaptados para o jogo (`scripts/cosmos`): a base aérea Ninho do Carcará parte de [Flying Aircraft Carrier, Sci-Fi Sky Airbase](https://sketchfab.com/3d-models/flying-aircraft-carrier-sci-fi-sky-airbase-c597dd7a7f574a28a1cb6deabf4e85a6), de PolyNeast; a nave Calango, de [Borderlands style space ship](https://sketchfab.com/3d-models/borderlands-style-space-ship-1bf4bf7a147041d8ac3776551d505974), de B.M.A; a Garça, de [Space Fighter](https://sketchfab.com/3d-models/space-fighter-7862be0a14a4455cb51e78db16c13ba7), de pirate8888; a Carcará, de [Space Fighter](https://sketchfab.com/3d-models/space-fighter-e766136d4871441289d37d44a4bbcd3b), de Comrade1280; a Tatu, de [Spaceship BLT-001](https://sketchfab.com/3d-models/spaceship-blt-001-by-jungle-jim-32bb195d9b9d43d9a45f5ae00f4f6f7a), de Jungle Jim; e a Arraia, de [Spaceship O-100 MK2](https://sketchfab.com/3d-models/spaceship-o-100-mk2-e62c25d5f5474af3921170716efaba6e), de FilipZelinka.
- Parte dos pedestres usa modelos da Renderpeople, que seguem a licença deles e não estão aqui como arquivos separados.
- O planeta e as regiões vistas de cima foram pintados a partir dos contornos do [Natural Earth](https://www.naturalearthdata.com/) (domínio público).
- Goiânia: mapa © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL 1.0). As ruas, as quadras, os parques e os nomes de rua do centro são os de verdade; os prédios comuns, as lojas, os letreiros e os murais são inventados. `art/places/goiania.bin` é uma base derivada, sob ODbL 1.0; como ela é feita está em `scripts/cidades/goiania`.
- Shibuya: mapa © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL 1.0), prédios do [Project PLATEAU](https://www.mlit.go.jp/plateau/) (MLIT, Japão, CC BY 4.0) e relevo do [GSI](https://maps.gsi.go.jp/), através do projeto [jeantimex/tokyo](https://github.com/jeantimex/tokyo) (MIT). As lojas, os letreiros e os telões são inventados; as letras são fontes livres (OFL) do Google Fonts e Noto. `art/places/shibuya.bin` é uma base derivada, sob ODbL 1.0; como ela é feita está em `scripts/cidades`.
