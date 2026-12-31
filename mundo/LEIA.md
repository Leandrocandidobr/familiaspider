# O mundo salvo

O servidor que guarda a conta de cada jogador: quem ele tem no time, os poderes e os níveis, a grana, as medalhas, as roupas compradas e o clã. É um Worker da Cloudflare com um Durable Object só, que guarda tudo num SQLite dele. Cabe no plano gratuito.

- `regras.js` são as regras, sem nada da Cloudflare: dá para rodar no Node (`test/mundo.test.mjs`).
- `servidor.js` é o Worker em volta delas: confere a porta, segura quem tenta demais e chama as regras.
- O jogo fala com ele por `src/mundo/conta.js`, que guarda no celular o que ainda não subiu. Sem internet o jogo abre e paga do mesmo jeito, e acerta as contas quando ela volta.

## Conta

Ninguém dá nome, e-mail nem idade. A conta é um nick e um **código** (`capivara-foguete-1234`), que o próprio celular sorteia. O código abre a conta em outro aparelho. O servidor só guarda o resumo (SHA-256) do código e da chave de cada aparelho, nunca o que chegou.

Só cria conta quem tem a senha da família ou um convite de clã. A senha não vai para o servidor: vai a chave que ela vira no celular, e o servidor confere que essa chave abre a foto da família publicada com o jogo. Depois da primeira vez, basta o resumo dela.

## Preços e prêmios

Estão em `src/mundo/tabela.js`. O jogo usa a tabela direto, e ao publicar ela vira `mundo.json` ao lado da página. O servidor lê esse arquivo de tempos em tempos: mudou o preço ali e publicou, mudou no servidor, sem instalar nada.

São duas moedas, e nenhuma se compra com dinheiro de verdade:

- **grana**, para personagens, roupas e o que mais vier;
- **medalha**, que só sai em missão, para comprar poder e subir de nível.

## Dono do jogo

O dono tem tudo liberado e no nível máximo, e vê a turma toda em Minha conta. Ele entra com um código só dele. O servidor guarda o resumo desse código no segredo `DONO`:

    printf 'dono:%s' "o código sem traços, em minúsculas" | sha256sum
    npx wrangler secret put DONO -c mundo/wrangler.jsonc

Em Minha conta → Ver a turma toda, o dono também pode:

- **Liberar tudo pra uma conta**: ela fica com tudo aberto e no nível máximo, como o dono, mas sem as ferramentas de dono. Dá pra tirar depois, e a conta volta a ter só o que era dela.
- **Código novo** pra quem perdeu o seu. O celular que ainda guarda o antigo avisa que o código foi trocado.
- **Recomeçar o mundo**: zera grana, medalhas, personagens, poderes, roupas e o progresso de todo mundo. Ficam o apelido, o código, o clã e quem tem tudo liberado. Pede a palavra RECOMEÇAR por escrito, e não tem volta.

## Mudar uma tabela que já existe

O que muda numa tabela que já tem gente dentro entra em `MUDANCAS`, no `mundo/regras.js`, sempre no fim e sem tirar nenhuma: cada mudança é feita uma vez só, quando o servidor liga.

## Publicar

    npx wrangler deploy -c mundo/wrangler.jsonc

O endereço fica em `NUVEM`, no `src/mundo/conta.js`. Para experimentar em casa, abra o jogo com `?mundo=http://127.0.0.1:8799/` e um servidor local nessa porta; sem isso, em `localhost`, não há conta e tudo fica liberado.
