// What everything costs and what everything pays, in the game's own two kinds
// of money: g is grana, for things; m is medalha, which only missions give, for
// powers and their levels; c is cristal, dug out of the rocks of other worlds.
// Nothing here is ever paid for with real money.
//
// The game reads it as it is, and the server (mundo/) reads the copy that is
// published beside the page, mundo.json: a price changed here is a price
// changed there, with nothing to install.
const FAMILIA=['jose','leandro','bruna','miguel','hicaro']
const mochila=['familia-libertos','familia-premios','familia-missoes','familia-chamados','familia-arena','familia-aliancas','familia-viloes','familia-maremoto','familia-cosmos','familia-roupas','familia-mascaras','familia-bicho','familia-nave','familia-base','familia-extras','familia-anonovo']

export const TABELA={
  inicio:{g:300,m:0,c:0,escolhe:{heroi:[2,FAMILIA],poder:[1,['corda','forte','veloz','covid']]}},
  // A deed is a:b:c. It pays what is written for it, or for a:b, or for a.
  // `dia`: how many times in a day; `uma`: once and for all; `n`: how many may be told together.
  premios:{
    // The robots of the street, by the handful.
    rua:{g:4,n:50,dia:60},
    // The calls of the city, the missions of the squares and of the headquarters, the arena.
    vilao:{g:150,m:1,dia:40},
    chamado:{g:120,m:1,dia:60},
    // New Year's Eve: the five boxes lit (game/anonovo).
    anonovo:{g:500,m:5,dia:1},
    missao:{g:400,m:4,dia:20},
    arena:{g:300,m:3,dia:20},
    onda:{g:40,n:40,dia:12},
    // Up in space, by how much each is worth in stars (cosmos/porto.js, `vale`).
    cosmos:{g:240,m:2,dia:30},
    'cosmos:2':{g:120,m:1,dia:30},
    'cosmos:4':{g:320,m:3,dia:30},
    'cosmos:5':{g:400,m:4,dia:20},
    'cosmos:6':{g:480,m:5,dia:20},
    // President Strike: a match won, and a match played.
    'ps:ganhou':{g:220,m:2,dia:20},
    'ps:jogou':{g:90,m:1,dia:20},
    // A stone broken with the laser, a new animal for the album.
    pedra:{c:1,n:30,dia:80},
    bicho:{g:30,dia:60},
    // What grew in the garden of a base.
    colheita:{g:35,n:8,dia:4},
    // Whoever is set free joins the team.
    'salvou:rafael':{g:200,m:2,uma:1,da:[['heroi','rafael']]},
    'salvou:valdeir':{g:200,m:2,uma:1,da:[['heroi','valdeir']]},
    'salvou:noah':{g:200,m:2,uma:1,da:[['heroi','noah']]},
    'salvou:jeremy':{g:200,m:2,uma:1,da:[['heroi','jeremy']]},
    'salvou:juan':{g:200,m:2,uma:1,da:[['heroi','juan']]},
    'salvou:kira':{g:200,m:2,uma:1,da:[['heroi','kira']]}
  },
  loja:{
    // Another of the family: the one thing that is dear.
    heroi:{preco:{g:6000},itens:Object.fromEntries(FAMILIA.map(id=>[id,{}]))},
    // The powers cost the same, whichever. The Captain is for who has the other four.
    poder:{preco:{m:20},nivel:{max:10,preco:{m:4}},itens:{corda:{},forte:{},veloz:{},covid:{},voador:{pede:[['poder','corda'],['poder','forte'],['poder','veloz'],['poder','covid']]}}},
    // The little friends that go along (game/bicho), one price for any of them.
    mascote:{preco:{g:900},itens:{cachorro:{},gato:{},tartaruga:{},coelho:{},calopsita:{}}},
    // Ships (cosmos/hangar.js). The family's own is everybody's; besides it, one more small one and a
    // capital, and half of what it cost is given back for one that is sold.
    nave:{vagas:2,classes:{um:1,capital:1},vende:.5,itens:{besouro:{classe:'um',preco:{g:1200}},marimbondo:{classe:'um',preco:{g:1800}},tatu:{classe:'um',preco:{g:2000}},garca:{classe:'um',preco:{g:2400}},calango:{classe:'um',preco:{g:3000}},carcara:{classe:'um',preco:{g:3600}},sucuri:{classe:'capital',preco:{g:4000}},arraia:{classe:'capital',preco:{g:6000}}}},
    // Their parts, good for whichever of them is flown.
    peca:{preco:{g:200,c:15},nivel:{max:5,precos:[{g:300,c:25},{g:450,c:40},{g:600,c:60},{g:800,c:90}]},itens:{motor:{},escudo:{},canhao:{}}},
    // Guns for going about on foot up there, and things to drive (cosmos/catalogo.js). The first of each is everybody's.
    arma:{preco:{g:500},itens:{bolhao:{},gelo:{preco:{g:700}}}},
    veiculo:{preco:{g:900},itens:{brasa:{},calango:{preco:{g:1200}},pirarucu:{preco:{g:1400}}}},
    // For the great drive: used up, and bought again.
    combustivel:{conta:1e6,itens:{galao:{preco:{g:30}},cheio:{preco:{g:60}}}},
    // Who works at somebody's base (cosmos/base), hired once; and what the lot of them, so many, are paid a day.
    recruta:{preco:{g:250},itens:{bento:{},zuleide:{},tiao:{},marlene:{},juca:{},dalva:{},nino:{},cida:{}}},
    salario:{conta:1e6,itens:Object.fromEntries([1,2,3,4,5,6,7,8].map(n=>['t'+n,{preco:{g:25*n}}]))},
    // Hats, glasses, shirts and the like, to mix over whatever is worn (game/extras).
    extra:{preco:{g:150},itens:{bone:{},couro:{},cauboi:{},palha:{},quepe:{},safari:{},gorro:{},fone:{},coroa:{preco:{g:600}},capacete:{preco:{g:400}},escuro:{},redondo:{},estrela:{},mergulho:{},bigode:{preco:{g:80}},lisa:{preco:{g:100}},listrada:{},xadrez:{},time:{preco:{g:250}},regata:{preco:{g:100}},jeans:{},bermuda:{preco:{g:100}},faixa:{},tenis:{},bota:{},galocha:{},mochila:{},capa:{preco:{g:350}},asas:{preco:{g:500}},prancha:{preco:{g:250}}}},
    // Whose clothes, and which: `jeremy:skin1`. One price for them all.
    roupa:{preco:{g:300},qualquer:'^[a-z]+:[a-z0-9]+$'}
  },
  // One kind of money for another, each of it: what was dug out, sold at the port.
  troca:{c:{g:6}},
  mochila
}
// Whose clothes are all theirs already.
export const VESTIDOS=['jose','leandro','bruna']
// What a deed pays: its own line, or that of its kind (mundo/regras.js does the same).
export const premio=ev=>{const P=TABELA.premios;for(let e=ev;e;e=e.includes(':')?e.slice(0,e.lastIndexOf(':')):'')if(Object.hasOwn(P,e))return P[e];return null}
