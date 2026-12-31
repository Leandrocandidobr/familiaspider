// The desert of the Earth, a flight of the ship away from the cities, or a step
// through a teleport: Vila Rapadura by its oasis, the white dunes with pools
// between them, the gorge and the robots' dig at the end of it, the temple of
// the Great Capybara, and the hollow where the Queen of the scarabs lives.
//
// The land is in areias.js, what grows in sertao.js, who lives there in
// bichos-do-sertao.js, and how some of them fight in bando-do-sertao.js.
import * as T from 'three'
import {MUNDOS} from './mundos.js'
import {MONTA} from './conteudo.js'
import {serra,mesas} from './relevo.js'
import {areias,veia,ALTO,FUNDO,LAGOA,MIRANTE,NINHO,TEMPLO,TOCA} from './areias.js'
import {caixa,tora,bola,argola,cristal,forma,em,junta,rgb} from './feitio.js'
import {tolda,barraca,porto} from './povoados.js'
import {estatua} from './oceano.js'
import {vara} from './marinhos.js'
import {registra} from './coisas.js'
import {guardado} from './guardado.js'
import {um,canto} from './tropa.js'
import {leve} from '../leve.js'
import './sertao.js'
import './bichos-do-sertao.js'

const {sin,cos,PI,hypot,atan2,abs,min,max,sqrt,floor}=Math,G=180/PI,TAU=PI*2
const longe=(x,z)=>mesas(x,z,41,900,190,.55,900)+serra(x,z,41,2600,1100,.10,1500,3600)
export const chaoDoDeserto=(x,z)=>areias(x,z,longe)
// Where the white sand is: nothing grows on it but at its edge.
const BRANCO=[-20,-470,330],noOuro=(x,z)=>hypot(x-BRANCO[0],(z-BRANCO[1])*1.15)>BRANCO[2]-40
const DE=['base','mato','feitos','sertao'],AREIA=0xe6b878,CLARA=0xf6d8a0,OURO=0xf2b632,AZUL=0x2f6fd0

Object.assign(MUNDOS,{deserto:{
  id:'deserto',nome:'Deserto do Calango',cara:'areia',sem:41,R:190e3,pos:[6e10,0,0],g:.95,relevo:1,mar:.02,dunas:true,paredao:true,naTerra:true,centro:[.071,.946,.317],molda:chaoDoDeserto,frase:'Sol de rachar, duna gigante e água de coco',
  pal:[0xe9a757,0xf6c677,0xfff3dd,0xdd8449,0xb2492c,0xe58a50,0x7e3026,0xffdcae],lim:[.34,.50,.56,.78],agua:[0x52e8dc,0x1590b4],ar:{cor:0xffdcb0,alto:0x3f8fe0,forca:1,espessura:.05},
  pedra:0xe8a878,bicho:[[1,.72,.42],[.86,.46,.34],[1,.86,.55]],poCor:0xf4d09a,ninhada:['escorpiao','besourinho'],tempestade:true,
  fauna:[
    {b:'jegue',perto:[52,58],chance:.30},{b:'ema',perto:[-150,-60],chance:.42},{b:'calango',nome:'Calango-verde',tom:0x7fd05a,perto:[-40,70],chance:.55},{b:'guara',perto:[26,68],chance:.62},
    {b:'arara',nome:'Arara-azul',tons:[0x2f6fe8,0x3f7ff0],perto:[90,-20],chance:.5},{b:'urubu',perto:[250,60],chance:.45},{b:'tatu',tom:0xc89068,perto:[-70,-120],chance:.34},{b:'borboleta',perto:[30,150],chance:.3}
  ],
  mato:[
    {n:['mandacaru','mandacaruB'],de:'sertao',cela:30,raio:340,chance:.40,k:[.75,1.35],pe:.02,inclina:.45,faixa:[4.5,130],solido:.16,moita:260,falha:.02,onde:noOuro},
    {n:['xique','palma','palmaB'],de:'sertao',cela:17,raio:150,chance:.34,k:[.75,1.5],pe:.03,inclina:.5,faixa:[3.5,130],solido:.34,moita:120,falha:.08,onde:noOuro},
    {n:['coroa'],de:'sertao',cela:9,raio:70,chance:.20,k:[.5,1.2],pe:.05,inclina:.5,faixa:[3.5,130],solido:.5,moita:70,falha:.12,onde:noOuro},
    {n:['dourado'],de:'sertao',cela:3.1,raio:44,sombra:false,chance:.46,k:[.8,1.5],pe:.02,inclina:.6,faixa:[.7,120],balanca:true,moita:34,falha:.16,onde:noOuro},
    {n:['ossada'],de:'feitos',cela:240,raio:leve?380:620,chance:.24,k:[.7,1.7],pe:.12,inclina:.4,faixa:[4,60],solido:.4},
    {n:['pedra1','pedra2','pedra3'],cela:10,raio:70,chance:.26,k:[.12,.5],pe:.14,inclina:1,tons:[0xf0b070,0xe09058,0xffd0a0],onde:noOuro},
    {n:['rocha1','rocha2','rocha3'],cela:84,raio:620,chance:.36,k:[.8,3.2],pe:.14,inclina:1,solido:.80,tons:[0xf0a468,0xe08a54,0xffc48c],onde:noOuro}
  ],
  floresta:{cela:11,onda:170,q:-.12,ralo:.016,denso:.40,alto:[.7,118],inclina:.55,cor:0xa8984a,menos:[BRANCO],tipos:[
    {n:'tamareira',de:'sertao',peso:3,k:[.75,1.2],alto:[.7,6.4],tronco:.24},{n:'tamareiraB',de:'sertao',peso:2,k:[.8,1.3],alto:[.7,6.4],tronco:.24},{n:'buriti',de:'sertao',peso:2,k:[.8,1.2],alto:[.7,4.6],tronco:.24},
    {n:'seca',de:'sertao',peso:1.6,k:[.7,1.3],alto:[6,118],tronco:.25},{n:'secaB',de:'sertao',peso:1.6,k:[.7,1.4],alto:[6,118],tronco:.25},{n:'acacia',peso:1.8,k:[.55,1.0],alto:[5,118],tons:[0x8fa84a,0xa8b054,0x7a9a48]}]},
  relva:{cobre:.92,de:.45,ate:7,inclina:.6,alto:[.22,.60],ponta:0xa8c850,mistura:.80,flores:[0xffe060,0xffffff,0xff8a5a],menos:BRANCO},
  // (`perto`: from how near by it is drawn on a weak phone: a hill hides it from farther off.)
  lugares:[
    {id:'oasis',tipo:'oasis',de:DE,nome:'Vila Rapadura',icone:'casa',cor:'#ffd23f',x:0,z:0,r:62,plano:50,borda:84,sobe:-4.2,casa:true},
    {id:'mirante',perto:430,tipo:'barraca',de:DE,nome:'Barraca do Coco',icone:'estrela',cor:'#fff3dc',x:MIRANTE.x,z:MIRANTE.z,r:42,plano:15,borda:36,livre:20},
    {id:'canion',perto:430,tipo:'canion',de:DE,nome:'Cânion do Eco',icone:'missao',cor:'#ff8a5a',x:352,z:Math.round(veia(352)),r:44,plano:6,borda:12,livre:10},
    {id:'garimpo',perto:330,tipo:'garimpo',de:DE,nome:'Garimpo do Sucatão',icone:'robo',cor:'#ff7a4a',mal:true,x:FUNDO.x,z:Math.round(FUNDO.z),r:52,plano:38,borda:50},
    {id:'templo',tipo:'templo',de:DE,nome:'Templo da Capivara',icone:'templo',cor:'#ffd23f',mal:true,x:TEMPLO.x,z:TEMPLO.z,r:92,plano:80,borda:132},
    {id:'ninho',perto:300,tipo:'ninhoAreia',de:DE,nome:'Ninho dos Escorpiões',icone:'alien',cor:'#ffb04a',mal:true,x:NINHO.x,z:NINHO.z,r:52,plano:32,borda:80,sobe:-15},
    {id:'toca',perto:330,tipo:'toca',de:DE,nome:'Toca da Rainha',icone:'chefe',cor:'#c08aff',mal:true,x:TOCA.x,z:TOCA.z,r:58,plano:30,borda:46}
  ],
  missoes:[
    {id:'jegues',nome:'Os jegues fujões',com:'flamingo',icone:'coracao',conta:'Quatro jegues fugiram. Encoste neles, que eles te seguem, e leve todos pro curral!',
      falas:['Deixei a porteira aberta um minutinho e os quatro jegues sumiram no mundo!','Chega pertinho que eles vão atrás de você. Aí é só trazer pro curral. Eles param pra pensar às vezes.'],
      passos:[{tipo:'leva',de:'oasis',ate:'curral',porta:[-9.6,0],bicho:'jegue',nome:'Jegues no curral',itens:[[-96,-52],[118,46],[-70,150],[62,-168]]},{tipo:'volta',a:'flamingo',texto:'Conte pra Tia Flor'}],fim:['Todos em casa! O cinzento tá com cara de quem vai fugir de novo. Olha a cara dele.']},
    {id:'rali',nome:'Rali do Calango',com:'sapo',icone:'nave',conta:'Passe por 16 argolas de carro, pelas dunas e pelo cânion, antes do tempo acabar.',
      falas:['Tá vendo aquele bugue verde? É o Calango. Eu que montei, com peça que sobrou de tudo.','Sai da vila, entra no cânion, volta e sobe duna. Dezesseis argolas! Segura firme na descida.'],
      passos:[{tipo:'corre',de:'oasis',tempo:130,raio:7.5,carro:true,fora:'Entre num carro e siga as argolas',argolas:[[62,-36,2.6],[122,-36,2.6],[172,-12,2.8],...[218,268,326,392].map(x=>[x,Math.round(veia(x)),2.6]),...[326,268,218].map(x=>[x,Math.round(veia(x))+1,2.6]),[170,-14,2.8],[128,30,2.8],[104,100,3.0],[66,192,3.4],[-32,200,3.4],[-92,108,2.8]]}],fim:['Dezesseis! E o bugue ainda tem quatro rodas. Eu tinha apostado em três.']},
    {id:'garimpo',nome:'Barulho no cânion',com:'abelha',icone:'robo',conta:'Siga o cânion até o fim e desligue os robôs do garimpo.',
      falas:['Lá no fundo do cânion tem um garimpo do Doutor Sucata. É marreta batendo dia e noite!','Rachou até meu pote de rapadura. Vai lá e desliga tudo, faz favor.'],
      passos:[{tipo:'limpa',onde:'garimpo',nome:'Robôs',quem:{lata:4,latao:3,zangao:2}},{tipo:'chefe',onde:'garimpo',quem:'parafuso',nome:'Parafuso'},{tipo:'volta',a:'abelha',texto:'Volte pra Dona Rapadura'}],fim:['Silêncio... Escuta! Dá até pra ouvir a rapadura derretendo.']},
    {id:'ninho',nome:'Ferrão pra todo lado',com:'sapo',icone:'alien',conta:'Quebre os 4 ovos do ninho e encare o Ferrão-Mor.',
      falas:['Os escorpiões fizeram ninho lá pro sul, bem no caminho das dunas grandes.','São quatro ovos do tamanho de um barril. Quebra tudo, que o Ferrão-Mor aparece pra reclamar.'],
      passos:[{tipo:'quebra',onde:'ninho',nome:'Ovos'},{tipo:'chefe',onde:'ninho',quem:'ferrao',nome:'Ferrão-Mor',ajuda:'escorpiao'},{tipo:'volta',a:'sapo',texto:'Conte pro Zé da Bomba'}],fim:['Agora dá pra andar de chinelo de novo. Melhor notícia do ano!']},
    {id:'templo',nome:'O Faraó Folha-Dupla',com:'panda',icone:'templo',conta:'Vença as múmias de papel, encare o Faraó e recupere a Capivara de Ouro.',
      falas:['Faz três mil anos que esse templo guarda a Capivara de Ouro. E faz três mil anos que acabou o papel.','Aí as múmias se enrolaram com o que tinha. Vai lá, vence o Faraó e traz a Capivara. Se puder, traz um rolo também.'],
      passos:[{tipo:'limpa',onde:'templo',nome:'Múmias',longe:84,quem:{mumia:6,escorpiao:2}},{tipo:'chefe',onde:'templo',quem:'farao',nome:'Faraó Folha-Dupla',ajuda:'mumia',longe:80},{tipo:'junta',de:'templo',nome:'Capivara de Ouro',itens:[[-40,0,33.2]],peca:'capivaraOuro',parcela:'tesouros'},{tipo:'volta',a:'panda',texto:'Leve a Capivara pro Professor Poeira'}],fim:['É ela! Olha a cara de paz. Vou botar na praça, pra todo mundo ficar calmo junto.']},
    {id:'rainha',nome:'A Rainha Escaravelho',com:'calango',icone:'chefe',conta:'Desça na toca e vença a Rainha. Bata quando ela ficar tonta, de casco aberto!',
      falas:['Eu sou o prefeito, e prefeito não tem medo. Mas a Rainha Escaravelho... rapaz.','Ela rola pedra, cava e voa. Quando cai do voo fica tonta, de casco aberto: é a hora! Eu fico aqui torcendo. De longe.'],
      passos:[{tipo:'chefe',onde:'toca',quem:'rainha',nome:'Rainha Escaravelho',ajuda:'besourinho',longe:62},{tipo:'volta',a:'calango',texto:'Conte pro Prefeito Calango'}],fim:['Venceu a Rainha! Você agora é Guardião do Deserto. Tem traje novo no armário.','E eu também ajudei, né? Torci muito.']},
    {id:'volta',nome:'Rasante no deserto',com:'panda',icone:'nave',conta:'14 argolas de nave, das dunas ao cânion.',nave:true,
      falas:['Preciso de umas fotos do deserto de cima. Você voa, eu finjo que fui eu que tirei.','São catorze argolas. Passa por dentro do cânion, que é a parte bonita!'],
      passos:[{tipo:'corre',de:'oasis',tempo:120,argolas:[[-60,-190,40],[-90,-360,42],[10,-500,46],[150,-430,50],[250,-240,120],[215,Math.round(veia(215)),46],[300,Math.round(veia(300)),44],[400,Math.round(veia(400)),44],[500,Math.round(veia(500)),46],[640,-36,60],[560,240,60],[300,420,60],[-30,560,96],[-330,240,60]]}],fim:['Ficou lindo! Na legenda eu pus: foto do Professor Poeira.']}
  ]
}})

// --- What it is built of ----------------------------------------------------------------------------
const tri=pts=>{const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));return s},chapa=(s,d)=>new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2)
// A house of the backlands: one floor, a colour nobody else has, and a front that goes up higher than the roof, for show.
const FRENTES=[
  w=>[[-w,0],[-w,1.0],[-w*.62,1.0],[-w*.62,1.55],[-w*.26,1.55],[-w*.26,2.1],[w*.26,2.1],[w*.26,1.55],[w*.62,1.55],[w*.62,1.0],[w,1.0],[w,0]],
  w=>{const l=[[-w,0],[-w,.9],[-w*.70,.9]];for(let i=0;i<=12;i++){const a=PI-i/12*PI;l.push([cos(a)*w*.62,1.0+sin(a)*1.25])}return l.concat([[w*.70,.9],[w,.9],[w,0]])},
  w=>[[-w,0],[-w,1.25],[-w*.82,1.45],[-w*.66,1.1],[-w*.34,1.35],[0,2.25],[w*.34,1.35],[w*.66,1.1],[w*.82,1.45],[w,1.25],[w,0]]]
function casinha(cor,friso,porta,qual=0,{w=6.4,d=5.8,h=3.3}={}){
  const f=FRENTES[qual%3](w/2+.14),BR=0xfff8ec,z=d/2,l=[[caixa(w,h,d,cor),em()],[caixa(w+.18,.45,d+.18,friso),em()],[caixa(w-.2,.12,d-.4,0xc88a5a),em(0,h-.02,-.1)],[forma(chapa(tri(f.map(([x,y])=>[x*1.035,y*1.05+(y>0?.10:0)])),.24),friso),em(0,h-.28,z-.16)],[forma(chapa(tri(f),.36),cor),em(0,h-.30,z-.14)],[caixa(w+.34,.16,.46,BR),em(0,h-.36,z-.12)]]
  // The door to one side, the window to the other, both framed in white.
  const X=qual%2?1.45:-1.45;l.push([caixa(1.62,2.52,.12,BR),em(X,.10,z+.02)],[caixa(1.24,2.24,.12,porta),em(X,.12,z+.07)],[caixa(.05,2.2,.05,0x3a2a22),em(X,.12,z+.12)],[caixa(2.1,.18,1.0,0xe0c090),em(X,0,z+.45)],[bola(.06,OURO,85,6),em(X+.14,1.15,z+.15)])
  l.push([caixa(1.72,1.42,.12,BR),em(-X,1.05,z+.02)],[caixa(1.36,1.08,.10,0x2a4a62,170),em(-X,1.22,z+.05)]);for(const s of [-1,1])l.push([caixa(.68,1.10,.07,porta),em(-X+s*1.03,1.21,z+.10,s*-.35)]);l.push([caixa(1.5,.28,.34,0xb06a3a),em(-X,.84,z+.22)]);for(let i=0;i<5;i++)l.push([bola(.13,[0xff5a7a,0xffd23f,0xff8a4a][i%3],0,6),em(-X-.6+i*.3,1.20,z+.26)])
  // To the sides a small window each; behind, the kitchen door, and what the last coat of paint did not reach.
  for(const s of [-1,1])l.push([caixa(.10,1.10,1.24,BR),em(s*w/2,1.20,-.5)],[caixa(.12,.86,1.0,0x2a4a62,170),em(s*(w/2+.01),1.32,-.5)],[caixa(.16,.10,1.34,friso),em(s*(w/2+.02),1.12,-.5)]);l.push([caixa(1.30,2.20,.10,BR),em(-X*.7,.10,-z-.01)],[caixa(1.02,2.0,.12,porta),em(-X*.7,.12,-z-.04)],[caixa(1.7,.10,.9,0xc88a5a),em(-X*.7,2.36,-z-.40,0,1,.22)],[caixa(.10,.80,.96,BR),em(X*.9,1.40,-z-.01,PI/2)],[caixa(.12,.58,.74,0x2a4a62,170),em(X*.9,1.51,-z-.02,PI/2)]);for(let i=0;i<6;i++)l.push([caixa(.46,.17,.05,i%2?0xc8683e:0xb85a34),em(X*1.0+(i%3-1)*.50+(i>2?.22:0),.55+(i>2?.21:0),-z-.01)])
  // Something of its own over the door: a sun, a star, a flower.
  const y=h+.62;if(qual%3===0)for(let i=0;i<8;i++)l.push([caixa(.10,.34,.06,friso),em(cos(i*PI/4)*.36,y+sin(i*PI/4)*.36-.17,z+.10,0,1,0,0)]);else if(qual%3===1){const e=[];for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.17:.42;e.push([cos(a)*r,sin(a)*r])}l.push([forma(chapa(tri(e),.08),OURO,40),em(0,y+.1,z+.08)])}else for(let i=0;i<6;i++)l.push([bola(.14,friso,0,8),em(cos(i*TAU/6)*.25,y+sin(i*TAU/6)*.25,z+.08,0,[1,1,.4])]);if(qual%3!==1)l.push([bola(.20,qual%3?OURO:BR,0,10),em(0,y,z+.10,0,[1,1,.4])])
  l.push([bola(.12,0xffe0a0,255,8),em(X,2.92,z+.22)]);for(const s of [-1,1])l.push([tora(.09,.09,.55,friso,0,8),em(s*(w/2-.1),h-.55,z+.32,0,1,PI/2)]);return junta(l)
}
// Little flags on a string, from post to post.
function bandeirinhas(L,n,cai,desvio=0){const l=[],C=[0xff4a5a,0xffd23f,0x2fa86a,0x3f8af0,0xffffff,0xff8ad0],s=tri([[-.17,0],[.17,0],[.17,-.44],[0,-.29],[-.17,-.44]]);for(let i=0;i<n;i++){const t=(i+.5)/n;l.push([forma(new T.ShapeGeometry(s),C[(i+desvio)%6]),em((t-.5)*L,-cai*(1-(2*t-1)**2),0,0,1,0,.06*sin(i*3))])}for(let i=0;i<8;i++){const a=i/8,b=(i+1)/8,y=t=>-cai*(1-(2*t-1)**2);l.push(vara([(a-.5)*L,y(a),0],[(b-.5)*L,y(b),0],.014,.014,0xf0e6d0,0,3))}return junta(l)}
// It turns by itself, and water comes up.
const torreDoVento=H=>{const l=[];for(const x of [-1,1])for(const z of [-1,1])l.push(vara([x*1.25,0,z*1.25],[x*.30,H,z*.30],.075,.06,0xc8d0dc,60,6));for(let i=1;i<6;i++){const t=i/6,r=1.25-.95*t,q=1.25-.95*(t-1/6);for(let j=0;j<4;j++){const p=k=>[[1,1],[1,-1],[-1,-1],[-1,1]][k%4],[a,b]=p(j),[c,e]=p(j+1);l.push(vara([a*r,H*t,b*r],[c*r,H*t,e*r],.04,.04,0xc8d0dc,60,4),vara([a*q,H*(t-1/6),b*q],[c*r,H*t,e*r],.028,.028,0xaab4c4,60,4))}}l.push([caixa(1.1,.12,1.1,0x8a5c3c),em(0,H,0)],[tora(.10,.10,1.1,0x8a94a8,85,8),em(0,H,0)],[tora(.07,.07,H,0x8a94a8,85,6),em()]);return junta(l)}
const roda=()=>{const l=[[argola(1.62,.05,0xd8dee8,85,26),em()],[argola(.72,.04,0xd8dee8,85,20),em()],[bola(.22,0xe23a34,40,10),em()]];for(let i=0;i<16;i++){const a=i/16*TAU,g=new T.BoxGeometry(.36,1.06,.03);l.push([forma(g,i%4?0xf4f6fa:0xe23a34,40),em(cos(a)*1.14,sin(a)*1.14,.02,0,1,0,a-PI/2).multiply(new T.Matrix4().makeRotationY(.55))])}return junta(l)}
// Where one leans, and buys, and hears the news.
const guardaSol=(a,b,h=2.6)=>{const l=[[tora(.05,.05,h,0xf4efe4,0,8),em()]];for(let i=0;i<10;i++)l.push([forma(new T.ConeGeometry(1.75,.62,2,1,true,i*TAU/10,TAU/10),i%2?a:b),em(0,h,0)]);l.push([bola(.09,a,0,8),em(0,h+.33,0)]);return junta(l)}
const espreguica=cor=>junta([[caixa(.72,.10,1.25,0xfff8ec),em(0,.34,.25)],[caixa(.66,.06,1.2,cor),em(0,.44,.25)],[caixa(.72,.08,.95,0xfff8ec),em(0,.36,-.42,0,1,-1.0)],[caixa(.66,.06,.9,cor),em(0,.42,-.42,0,1,-1.0)],...[-1,1].flatMap(s=>[[caixa(.07,.36,.07,0xe8dcc8),em(s*.31,0,.75)],[caixa(.07,.36,.07,0xe8dcc8),em(s*.31,0,-.22)]])])
const coco=(p,l)=>{l.push([bola(.17,0x6fae4a,0,9),em(...p,0,[1,1.12,1])],[tora(.09,.09,.04,0xfff6e4,0,9),em(p[0],p[1]+.16,p[2])],[tora(.012,.012,.26,0xff5a7a,0,5),em(p[0]+.02,p[1]+.16,p[2],0,1,.2,-.25)])}
const jangada=()=>{const l=[];for(let i=0;i<6;i++)l.push([tora(.21,.21,5.4-.25*abs(i-2.5),i%2?0xd8b07a:0xc89a62,0,9),em(-.98+i*.39,.05,-2.7+.12*abs(i-2.5),0,1,PI/2)]);l.push([tora(.06,.045,5.2,0xa87a4a,0,8),em(0,.2,.7)],[caixa(1.5,.10,.5,0xb8864e),em(0,.62,-1.4)],...[-.6,.6].map(x=>[tora(.05,.05,.45,0xa87a4a,0,6),em(x,.2,-1.4)]));const v=new T.PlaneGeometry(1,1,10,10),p=v.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i)+.5,b=p.getY(i)+.5,w=(1-b)**.85;p.setXYZ(i,.55*sin(a*PI)*w,.75+b*4.5,.7-a*3.4*w-.0)}v.computeVertexNormals();l.push([forma(v,(x,y)=>y>2.2&&y<3.1?0xff7a3a:0xfff6e4),em()],vara([0,.85,.7],[0,.75,-2.7],.04,.03,0xa87a4a,0,6));return junta(l)}
// Two trees and something to lie in.
const rede=(L,a,b)=>{const g=new T.PlaneGeometry(1,1,12,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),w=.75*(1-(2*u)**4*.75);p.setXYZ(i,u*L*.72,-1.0*(1-(2*u)**2)-.34*(1-(2*v)**2)*(1-(2*u)**2),v*w*1.5)}g.computeVertexNormals();return junta([[forma(g,(x,y,z)=>(floor((z+3)*7))%2?a:b),em()],...[-1,1].flatMap(s=>[-.2,0,.2].map(q=>vara([s*L*.36,-.01,q],[s*L*.5,.38,0],.012,.012,0xfff3dc,0,3)))])}
const chapeu=()=>junta([[tora(.135,.135,.010,0xf0d08a,0,18),em()],[tora(.074,.060,.062,0xe8c478,0,14),em(0,.006,0)],[tora(.0765,.0745,.018,0xe23a34,0,14),em(0,.008,0)]])
// Painted on the rock by somebody's family, a very long time ago: `#`, a dab of red; `o`, of white.
const PINTURAS=[[
  '..........................#####...','..#....#....#............#######..','.###..###..###..........#########.','..#....#....#...........##o######.','.###..###..###.....#....#########.','#.#.##.#.##.#.#....##...########..','..#....#....#.....####..#.#..#.#..','.#.#..#.#..#.#...#....#.#.#..#.#..','.#.#..#.#..#.#......................'],[
  '..#..#............ooo.............','..#..#....#####..ooooo....#...#...','..####..########..ooo......#.#....','.#o####.########............#.....','.######.#######......#####..#.....','..####..#.#.#.#.....#######.......','.................#.#########.#....','..#..#..#..#......#..#.#..#.......','.#.##.##.##.#.....................']]
const pintura=(i,t=.26)=>{const P=PINTURAS[i],l=[],W=P[0].length*t+1.6,H=P.length*t*1.2+1.5,s=tri([[-W/2,0],[-W/2+.5,H*.62],[-W*.30,H],[W*.18,H*1.05],[W/2-.3,H*.8],[W/2+.2,H*.3],[W/2,0]]);l.push([forma(chapa(s,1.1),0xe8b480),em(0,-.3,-.56)]);P.forEach((r,j)=>[...r].forEach((c,k)=>{if(c==='.')return;l.push([forma(new T.CylinderGeometry(t*.56,t*.56,.04,6).rotateX(PI/2),c==='o'?0xfff3dc:0x9a2f22),em((k-r.length/2)*t,(P.length-j)*t*1.2+.35,.02)])}));return junta(l)}
// Of the temple.
const obelisco=(H,r=1.0)=>{const g=new T.CylinderGeometry(r*.62*1.414,r*1.414,H,4).rotateY(PI/4).translate(0,H/2,0),l=[[caixa(r*3,.7,r*3,CLARA),em()],[forma(g,AREIA),em(0,.7,0)],[forma(new T.ConeGeometry(r*.62*1.414,r*1.3,4).rotateY(PI/4),OURO,85),em(0,.7+H+r*.65,0)]],C=[AZUL,0xc8402e,OURO];for(let i=0;i<6;i++){const y=1.5+i*(H-2)/6,w=r*(1-.38*(y/H))+.02;for(const a of [0,PI/2,PI,-PI/2])l.push([i%3===1?bola(.24,C[i%3],0,8):i%3?caixa(.62,.18,.10,C[i%3]):caixa(.16,.6,.10,C[i%3]),em(sin(a)*w,y,cos(a)*w,a,i%3===1?[1,1,.3]:1)])}return junta(l)}
const papel=(n=3,r=1.15,h=2.1)=>{const l=[];for(let i=0;i<n;i++){const y=i*(h+.06),k=1-.05*i;l.push([tora(r*k,r*k,h,i%2?0xfffdf8:0xf6f0e6,0,22),em(.08*sin(i*2),y,.08*cos(i*3))],[tora(r*.34,r*.34,.03,0x7a5a3a,0,12),em(.08*sin(i*2),y+h,.08*cos(i*3))]);for(const q of [.33,.66])l.push([argola(r*k+.005,.02,0xd8cfc0,0,22),em(.08*sin(i*2),y+h*q,.08*cos(i*3),0,1,PI/2)])}return junta(l)}
const tira=(L,w=.9)=>{const g=new T.PlaneGeometry(w,L,1,8).translate(0,-L/2,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,.16*sin(y*1.7));p.setX(i,p.getX(i)+.10*sin(y*1.1))}g.computeVertexNormals();return forma(g,0xfffdf8)}
const tocha=(cor=0xffb04a)=>junta([[tora(.30,.22,.5,0x6a4a34,0,8),em()],[tora(.11,.10,1.6,0x6a4a34,0,8),em(0,.4,0)],[tora(.20,.46,.42,OURO,85,12),em(0,1.9,0)],[forma(new T.ConeGeometry(.34,1.15,9),cor,255),em(0,2.75,0)],[forma(new T.ConeGeometry(.17,.7,8),0xfff3c0,255),em(0,2.6,0)]])
const coluna_=(H,r=.95)=>{const l=[[tora(r*1.35,r*1.35,.45,CLARA,0,14),em()],[tora(r,r*.88,H,AREIA,0,14),em(0,.45,0)],[tora(r*.9,r*1.5,.8,0x3f9a6a,0,14),em(0,.45+H,0)],[tora(r*1.5,r*1.5,.35,OURO,40,14),em(0,1.25+H,0)]];for(const [q,c] of [[.12,AZUL],[.5,0xc8402e],[.86,AZUL]])l.push([tora(r*(1.02-.12*q),r*(1.02-.12*q),.36,c,0,14),em(0,.45+H*q,0)]);return junta(l)}

registra('tesouros',()=>{const g=junta([[estatua('capivara',OURO,85,1.0),em(0,.02,0)],[tora(.95,.85,.14,0x3a2a6a,20,22),em(0,-.12,0)],[argola(.92,.04,OURO,85,28),em(0,-.02,0,0,1,PI/2)]]);return {capivaraOuro:{nome:'capivaraOuro',geo:g,tam:g.boundingBox.getSize(new T.Vector3())}}})

// --- The places ---------------------------------------------------------------------------------------
// A tree with a trunk that stops one, and nothing else of it that does.
const pe=(k,n,x,z,g,t=1,h=6)=>{k.peca(n,x,z,g,t,-.1,{solido:false});k.solido(x,z,{w:.8*t,d:.8*t,r:.4*t,h:h*t})}
Object.assign(MONTA,{
  oasis(k){
    const {forma:f,r}=k,y0=k.altura(0,0);porto(k,[[0,-46,2.1],[-35,-38],[35,-38]]);k.teleporte(13,-14,0xffd27a)
    // The square, with a pole in the middle and flags from it to all sides.
    for(const [a,c,h] of [[10.4,0xe0b880,.10],[9.6,0xfff0d4,.12],[7.4,0xd8804a,.14],[6.8,0xfff0d4,.16],[3.4,0x3f9ac8,.18],[2.9,0xfff0d4,.20]])f(tora(a,a,.05,c,0,44),0,0,h-.05,{nivel:y0});for(let i=0;i<16;i++){const w=i/16*TAU;f(caixa(.62,.04,3.0,i%2?0xd8804a:0x3f9ac8),sin(w)*5.1,cos(w)*5.1,.135,{nivel:y0,g:w*G})}k.solido(0,0,{w:20.8,d:20.8,r:10.4,h:.14,nivel:y0})
    f(junta([[tora(1.7,1.6,.7,0xf6e0b8,0,8),em()],[tora(1.9,1.9,.12,0xd8804a,0,8),em(0,.7,0)],[tora(.13,.09,8.4,0xe8c088,0,10),em(0,.7,0)],...[0,1,2,3].map(i=>[tora(.135-.01*i,.135-.01*i,.7,i%2?0xff4a5a:0x2fa86a,0,10),em(0,2+i*1.7,0)]),[bola(.24,OURO,85,12),em(0,9.2,0)]]),0,0,.18,{nivel:y0});k.solido(0,0,{w:3.4,d:3.4,r:1.7,h:.9,nivel:y0});const P=8,RP=13.2;for(let i=0;i<P;i++){const w=(i+.5)/P*TAU,x=sin(w)*RP,z=cos(w)*RP;f(junta([[tora(.09,.07,4.9,0xa8744a,0,8),em()],[bola(.14,0xffe0a0,255,8),em(0,5,0)]]),x,z,0,{nivel:y0});k.solido(x,z,{w:.4,d:.4,r:.2,h:4.8,nivel:y0});f(bandeirinhas(RP+.4,17,.9,i),x/2,z/2,6.9,{nivel:y0,g:w*G-90,vira:0,tomba:0});f(bandeirinhas(2*RP*sin(PI/P),12,.6,i+3),sin(w+PI/P)*RP*cos(PI/P),cos(w+PI/P)*RP*cos(PI/P),4.8,{nivel:y0,g:(w+PI/P)*G})}
    // Houses, no two of a colour.
    const C=[[-20,7,0xff8ab0,0xfff3dc,0x3f8a9a,0],[-23.5,17.5,0x5fc4e8,0xfff3dc,0xe0584a,1],[-17,28,0xffc84a,0xd8603a,0x2f7a5a,2],[-5.5,33,0x8fd070,0xfff3dc,0x8a4a2a,0],[6,33.5,0xf2f0e6,0x3f8af0,0x3f6fc0,1],[17,28.5,0xff9a5a,0xfff3dc,0x3a5a8a,2],[24.5,-6,0xb890e8,0xfff3dc,0xd8804a,0],[-24.5,-5,0xf6e0a0,0xe0584a,0x2f7a8a,2],[-24,-17,0x7ae0c0,0xfff3dc,0x8a3a5a,1]]
    for(const [x,z,c,a,p,q] of C){const g=atan2(-x,-z)*G;f(casinha(c,a,p,q),x,z,-.05,{g});k.solido(x,z,{w:6.6,d:6,h:3.4,g});k.solido(x+sin(g/G)*2.75,z+cos(g/G)*2.75,{w:6.6,d:.5,h:4.6,g})}
    // (The buggy stands by the man who put it together.)
    k.ponto('bugue',-37,20);k.v.pontos.bugue.yaw=2.0
    // What there is to buy.
    for(const [x,z,g,a,b] of [[11.5,15.5,222,0xe0584a,[0xb0683a,0xb0683a,0x8a4a2a,0xd8904a]],[17.5,8.5,248,0x2fa86a,[0xff6a3a,0xffc23a,0xff3a3a,0x8ac85a]],[-10.5,16.5,150,0x3f8af0,[0x6fae4a,0x8a5a34,0xffe0a0,0x6fae4a]]]){f(barraca(a,0xfff8ec,b),x,z,.02,{g});k.solido(x-sin(g/G)*-.8,z-cos(g/G)*-.8,{w:4.4,d:1.2,h:1.1,g});k.solido(x,z,{w:4.6,d:3.3,h:.12,y:2.72,g})}for(const [x,z,t] of [[14.4,14,1],[15.1,14.6,.8],[-13.4,15.2,1],[-7.8,18.6,.9],[-16.4,5.4,1.1],[8.8,29.6,1]])k.peca(t>.95?'jarro':'jarroB',x,z,r()*360,t,0,{tom:[1,1,1]})
    // Water: the wind brings it up, and it is kept in white jars as large as a room.
    f(torreDoVento(9.4),-34,10);k.solido(-34,10,{w:2.6,d:2.6,h:9.4});{const o=k.solto(roda(),-34,10,10.35),a=20/G;o.position.x+=sin(a)*.62;o.position.z+=cos(a)*.62;o.rotation.y=a;k.anima((dt,t)=>{o.rotation.z=-t*1.5})}f(junta([[caixa(.06,.06,1.9,0x8a94a8,85),em(0,0,-1.1)],[forma(chapa(tri([[0,-.05],[1.1,-.5],[1.4,.0],[1.1,.55]]),.05),0xe23a34,40),em(0,0,-1.6,PI/2)]]),-34,10,10.35,{g:20})
    for(const [x,z] of [[-38.5,3],[-30,19.5]]){f(junta([[tora(2.1,2.1,2.2,0xfbf6ea,0,22),em()],[forma(new T.ConeGeometry(2.25,.75,22),0xf0e8d8),em(0,2.55,0)],[tora(.36,.36,.2,0x3f8ac0,0,12),em(0,2.85,0)],[tora(.07,.07,.5,0x8a94a8,85,8),em(0,.5,2.1,0,1,PI/2)]]),x,z);k.solido(x,z,{w:4.2,d:4.2,r:2.1,h:2.6})}
    f(junta([[tora(1.45,1.35,.95,0xd8a878,0,16),em()],[tora(1.1,1.1,.08,0x4fd8e8,255,16),em(0,.7,0)],...[-1,1].map(s=>[tora(.08,.08,2.5,0x8a5c3c,0,8),em(s*1.25,.6,0)]),[tora(.07,.07,2.6,0x8a5c3c,0,8),em(-1.3,2.35,0,0,1,0,-PI/2)],[forma(new T.ConeGeometry(2.1,1.0,4).rotateY(PI/4),0xc8703c),em(0,3.6,0,0,[1,1,.8])],[tora(.22,.28,.4,0xb8864e,0,10),em(.2,1.3,0)]]),-31,-25);k.solido(-31,-25,{w:2.9,d:2.9,r:1.45,h:1})
    // The pen for those who run away.
    {const X=35,Z=24,R=7.6;k.ponto('curral',X,Z);for(let i=0;i<18;i++){const w=i/18*TAU;if(i===12||i===13||i===14)continue;const v=(i+1)/18*TAU,x=X+sin(w)*R,z=Z+cos(w)*R;f(tora(.13,.11,1.5,0x9a6a40,0,8),x,z,-.05);if(i===11)continue;const mx=X+(sin(w)+sin(v))*R/2,mz=Z+(cos(w)+cos(v))*R/2,g=((w+v)/2)*G,L=2*R*sin(PI/18)+.1;for(const y of [.55,1.1])f(caixa(L,.16,.08,0xc08a58),mx,mz,y,{g});k.solido(mx,mz,{w:L,d:.3,h:1.35,g})}f(junta([[tora(.13,.11,1.5,0x9a6a40,0,8),em()]]),X+sin(15/18*TAU)*R,Z+cos(15/18*TAU)*R,-.05);f(junta([[caixa(2.6,.6,1.0,0x9a6a40),em()],[caixa(2.4,.5,.8,0xf0d070),em(0,.28,0)]]),X+4,Z+3,0,{g:40});f(junta([[caixa(2.4,.6,1.0,0x8a5c3c),em()],[caixa(2.2,.06,.8,0x5fd8f0,170),em(0,.5,0)]]),X+4.4,Z-2.6,0,{g:-30})}
    // (Those who are home stay home, till the next time somebody leaves the gate open.)
    {const l=[0,1,2,3].map(i=>{const b=um({tinta:k.tinta,quem:'jegue',i}),[x,z,w]=canto(i),[a,c]=k.onde(35+x,24+z);b.g.position.set(a,k.altura(35+x,24+z),c);b.g.rotation.y=w;b.g.visible=false;k.malha(b.g);return b});k.anima((dt,t,olho,eu)=>{const ha=!!guardado.feitas.deserto?.jegues&&!k.v.fugidos;for(const b of l){b.g.visible=ha;if(ha)b.anima(dt,0,.55*max(0,sin(t*.6+b.i*1.9)))}})}
    // Down to the water: steps, a pier, and what goes out from it.
    for(let i=0;i<16;i++)f(caixa(2.4,.14,.92,i%2?0xc89a62:0xb8864e),9,72+i*1.02,1.0,{nivel:0});for(let i=0;i<5;i++)for(const s of [-1,1])f(tora(.13,.12,4.2,0x8a5c3c,0,8),9+s*1.05,73+i*3.6,-3,{nivel:0});k.solido(9,79.8,{w:2.5,d:16.4,h:.4,y:.74,nivel:0});for(let i=0;i<10;i++){const z=52+i*2.05,h=k.altura(9,z);f(caixa(2.4,.16,1.7,0xe8cfa0),9,z,max(0,1.05-h),{});if(h<.95)k.solido(9,z,{w:2.4,d:2,h:.3,y:max(0,.9-h)})}
    {const J=k.solto(jangada(),14.5,88,-.02,{nivel:0});k.anima((dt,t)=>{J.position.y=J.userData.y+.07*sin(t*1.1);J.rotation.set(.03*sin(t*.9),.5+.12*sin(t*.23),.045*sin(t*1.3))})}
    for(const [x,z,c,d] of [[-6,66,0xff5a6a,0xfff8ec],[-13,63,0xffd23f,0x3f8af0],[24,66,0x2fa86a,0xfff8ec]]){f(guardaSol(c,d),x,z,-.1);for(const s of [-1,1])f(espreguica(c),x+s*1.3,z+.8,.02,{g:8*s})}
    for(const [x,z,t,n] of [[-9,58,1.0,0],[-19,57,1.15,1],[18,59,1.1,0],[30,57,1.0,1],[-31,50,1.1,0],[41,50,1.05,1],[29,10,.95,1],[-13,-9,.9,0],[21,-22,1.0,1],[-20,-27,1.0,0],[44,-8,1.05,0],[-43,-14,1.0,1],[35,38,1.05,0],[-41,25,1.05,1]])pe(k,n?'tamareiraB':'tamareira',x,z,x*37%360,t)
    for(const [x0,z0,x1,z1,a,b] of [[-9,58,-19,57,0xff5a6a,0xfff8ec]]){const L=hypot(x1-x0,z1-z0);f(rede(L*.94,a,b),(x0+x1)/2,(z0+z1)/2,1.75,{g:-atan2(z1-z0,x1-x0)*G})}for(let i=0;i<9;i++){const w=r()*TAU,d=38+r()*9;const x=sin(w)*d,z=cos(w)*d;if(z<-26||hypot(x-35,z-24)<11||hypot(x-9,z-58)<8)continue;k.peca(['palma','xique','coroa','palmaB'][i%4],x,z,r()*360,.8+r()*.5,-.05,{tom:[1,1,1]})}
    // On a plinth in the square stands what comes home from the temple, when it does.
    f(junta([[caixa(2.2,.5,2.2,0xf6e0b8),em()],[caixa(1.7,1.0,1.7,0xfff0d4),em(0,.5,0)],[caixa(2.0,.16,2.0,0xd8804a),em(0,1.5,0)],[caixa(1.1,.34,.05,OURO,85),em(0,.85,-.87)]]),-5.6,-6.6,.14,{nivel:y0,g:40});k.solido(-5.6,-6.6,{w:2,d:2,h:1.8,nivel:y0,g:40});{const o=k.solto(estatua('capivara',OURO,85,1.25),-5.6,-6.6,1.82,{nivel:y0});o.rotation.y=40/G+PI;let e=0;o.visible=false;k.anima(dt=>{if((e-=dt)<0){e=1;o.visible=!!guardado.feitas.deserto?.templo}})}
    miragem(k)
    k.gente('calango',6.4,-6.4,215,{bicho:true,k:3.1,tom:0x6fd05a,usa:chapeu().applyMatrix4(em(0,.300,.285,0,1,-.12)),quem:'calango',nome:'Prefeito Calango',nivel:y0,y:.62,falas:['Seja bem-vindo à Vila Rapadura! Eu sou o prefeito. Fui eleito porque corro mais que os outros.','Beba água. É lei. Eu que fiz.'],missoes:true});f(junta([[forma(new T.DodecahedronGeometry(1.3,0).scale(1.5,.42,1.9),0xd89a62),em(0,.28,0)]]),6.4,-6.4,0,{nivel:y0,g:215});f(guardaSol(0x2fa86a,0xfff8ec,3.0),7.9,-7.6,.1,{nivel:y0})
    k.gente('flamingo',24.5,20.5,300,{quem:'flamingo',nome:'Tia Flor',chapeu:['palha',.95,.22],falas:['Jegue é bicho sério. Se ele empaca, é porque pensou. E pensou melhor que você.','Quer fazer carinho? Atrás da orelha, que ele fecha o olho.']})
    k.gente('sapo',-29,13,120,{quem:'sapo',nome:'Zé da Bomba',chapeu:['couro',.62,.16],falas:['Esse cata-vento puxa água lá do fundo. Se parar de ventar, eu assopro.','Já deu volta no Calango? Não no prefeito. No bugue.']})
    k.gente('abelha',10,12.6,220,{quem:'abelha',nome:'Dona Rapadura',chapeu:['turbante',.62,.20],falas:['Rapadura é doce, mas não é mole não! Prova essa aqui.','Se vir uma sorveteria no meio das dunas, não corre. É miragem. Eu já caí três vezes.']})
    k.gente('panda',-10.5,-10.5,30,{quem:'panda',nome:'Professor Poeira',chapeu:['safari',.62,.20],falas:['O Templo da Capivara fica lá pro lado que o sol se põe. Cuidado com as múmias. E com o papel.','No Cânion do Eco tem pintura de família antiga. Tem até bicho-preguiça. Demoraram pra pintar.']})
  },
  // A hut of straw, on top of the whitest sand there is, with everything there has to be.
  barraca(k){
    const {forma:f}=k,l=[];for(const x of [-1,1])for(const z of [-1,1])l.push([tora(.13,.11,2.9,0x8a5c3c,0,8),em(x*2.1,0,z*2.1)]);l.push([forma(new T.ConeGeometry(4.1,1.9,16),0xe0b45a),em(0,3.6,0)],[forma(new T.ConeGeometry(4.35,.9,16,1,true),0xc89a44),em(0,3.0,0)],[tora(1.9,1.8,1.05,0xb8864e,0,14),em()],[tora(2.15,2.15,.12,0xf0d8a8,0,14),em(0,1.05,0)],[tora(1.2,1.2,.2,0x4a3222,0,14),em(0,1.0,0)]);for(let i=0;i<7;i++)coco([cos(i*.9)*1.75,1.35,sin(i*.9)*1.75],l);f(junta(l),0,0);k.solido(0,0,{w:3.8,d:3.8,r:1.9,h:1.15});k.solido(0,0,{w:7.6,d:7.6,r:3.8,h:.9,y:2.9})
    f(junta([[tora(.08,.08,3.4,0x8a5c3c,0,8),em(-1.3,0,0)],[tora(.08,.08,3.4,0x8a5c3c,0,8),em(1.3,0,0)],[caixa(3.4,1.2,.14,0x2fa86a),em(0,2.1,0)],[bola(.44,0x6fae4a,0,12),em(-1.05,2.7,.16,0,[1,1,.35])],[tora(.24,.24,.05,0xfff6e4,0,14),em(-1.05,2.75,.30,0,1,PI/2)],...[0,1,2].map(i=>[caixa(.44,.5-.1*i,.06,0xfff8ec),em(-.2+i*.62,2.46,.09)])]),5.4,2.6,0,{g:28})
    const C=[[0xff5a6a,0xfff8ec],[0x3f8af0,0xffd23f],[0xffb03a,0xfff8ec],[0x9a6af0,0xfff8ec]];for(let i=0;i<4;i++){const w=.5+i*1.45,x=sin(w)*9.6,z=cos(w)*9.6;f(guardaSol(...C[i]),x,z,-.1);for(const s of [-1,1])f(espreguica(C[i][0]),x+s*1.25*cos(w),z-s*1.25*sin(w),.02,{g:w*G})}
    for(let i=0;i<4;i++)f(forma(new T.SphereGeometry(1,16,10).scale(.36,1.35,.055),(x,y)=>abs(x)<.05?0xfff8ec:abs(y)<.3?[0xffd23f,0xff5a6a,0x2fa86a,0x3f8af0][i]:[0x3f8af0,0xffd23f,0xff5a6a,0xff8a3a][i]),-5.6-i*.7,-3.4+i*.35,1.2,{g:35+i*4,tomba:-10,vira:4*i-6})
    k.gente('sapo',2.9,2.4,45,{quem:'coco',nome:'Seu Coco',chapeu:['palha',.66,.16],falas:['Água de coco geladinha! Tá quente? Então a fila anda.','Essas lagoas são de chuva. Pode pular da duna, que a água é funda e não tem nem piranha.','Dizem que a areia daqui veio andando do mar. Eu acredito, eu vim andando também.']})
  },
  // One goes over it, or along the bottom of it.
  canion(k){
    const {forma:f,r}=k,i=(veia(353)-veia(351))/2,L=hypot(1,i),tx=1/L,tz=i/L,nx=-tz,nz=tx,g=atan2(tx,tz)*G,A=47,q=t=>[nx*t,nz*t],h0=k.altura(...q(-A)),h1=k.altura(...q(A)),H=t=>h0+(h1-h0)*(t+A)/(2*A)+.35-4.6*(1-(t/A)**2),N=78,D=2*A/N
    // A bridge of ropes, from one rim to the other.
    const l=[];for(let j=0;j<=N;j++){const t=-A+j*D;l.push([caixa(D*.80,.10,1.9,j%3?0xc08a58:0xa8744a),em(t,H(t),0,0,1,0,0)]);if(j%4===0&&j<N)for(const s of [-1,1]){const u=min(A,t+4*D);l.push(vara([t,H(t)+1.15,s*.98],[u,H(u)+1.15,s*.98],.035,.035,0xe8d0a0,0,4),vara([t,H(t)+.05,s*.98],[t,H(t)+1.15,s*.98],.022,.022,0xe8d0a0,0,3),vara([t,H(t)+.04,s*.92],[u,H(u)+.04,s*.92],.04,.04,0xe8d0a0,0,4))}}
    for(const e of [-1,1])for(const s of [-1,1])l.push([tora(.24,.20,3.4,0x8a5c3c,0,9),em(e*(A+.4),H(e*A)-1.4,s*1.05)],[bola(.2,OURO,85,8),em(e*(A+.4),H(e*A)+2.1,s*1.05)]);// (Steps up to it, at both ends: the ground there is not what it is on paper.)
    const gp=atan2(nx,nz)*G-90;for(const e of [-1,1])for(let j=1;j<=6;j++){const t=e*(A+j*.62),y=H(e*A)+.05-j*.30,[x,z]=q(t);l.push([caixa(.66,1.7,2.3-.04*j,j%2?0xb8804c:0xa8703e),em(t,y-1.7,0)]);if(j===6)k.rampa(x,z,y-.15,...q(e*A),H(e*A)+.10,2.2)}f(junta(l),0,0,0,{nivel:0,g:gp});for(let j=0;j<N;j+=6){const a=-A+j*D,b=min(A,a+6*D);k.rampa(...q(a),H(a)+.10,...q(b),H(b)+.10,1.9)}
    // An arch that nobody built; and who was here before.
    k.peca('arcoB',tx*-30,tz*-30,g,2.0,-2,{solido:false,tom:rgb(0xc8683e)});for(const s of [-1,1])k.solido(tx*-30+nx*s*12.4,tz*-30+nz*s*12.4,{w:4.4,d:4.4,r:2.2,h:12})
    for(const [a,b,w,p] of [[12,-14.4,0,0],[27,14.4,180,1]]){const x=tx*a+nx*b,z=tz*a+nz*b;f(pintura(p),x,z,0,{g:atan2(-nx*Math.sign(b),-nz*Math.sign(b))*G});k.solido(x,z,{w:9.6,d:1.2,h:3.4,g:atan2(-nx*Math.sign(b),-nz*Math.sign(b))*G});void w}
    // Somebody slept here last night.
    {const x=tx*18+nx*9,z=tz*18+nz*9;f(junta([[forma(new T.ConeGeometry(2.1,2.3,4,1,true).rotateY(PI/4),(x,y)=>y>.4?0xffb03a:0xff7a3a),em(0,1.1,0,0,[1.2,1,1])]]),x,z,0,{g:g+20});k.solido(x,z,{w:3,d:2.6,h:1.6,g:g+20});for(let j=0;j<7;j++)f(bola(.2,0x8a7a6a,0,6),tx*13+nx*7.5+cos(j*.9)*.7,tz*13+nz*7.5+sin(j*.9)*.7,.05);f(forma(new T.ConeGeometry(.35,.9,7),0xffa53a,255),tx*13+nx*7.5,tz*13+nz*7.5,.5)}
    for(let j=0;j<9;j++){const a=-40+j*9.6,b=(j%2?1:-1)*(9+r()*3.4);if(abs(a+30)<6||a>8&&a<32)continue;k.peca(j%3?'tamareiraB':'buriti',tx*a+nx*b,tz*a+nz*b,r()*360,.7+r()*.3,-.1,{solido:false,tom:[1,1,1]})}
  },
  // The robots' yard once more, with a hole in the ground to it.
  garimpo(k){
    MONTA.quartel(k);const {forma:f,r}=k,y0=k.altura(0,0);for(const [x,z,t] of [[-13,12,1.7],[14,-11,1.5]])k.peca('broca',x,z,r()*360,t,-.4)
    const trilho=[];for(let i=0;i<26;i++){const x=-27-i*1.0;trilho.push([caixa(.26,.12,2.0,0x7a5234),em(x,0,0)])}for(const s of [-1,1])trilho.push([caixa(26,.12,.10,0x9aa4b8,85),em(-40,.10,s*.62)]);f(junta(trilho),0,-3,.05,{nivel:y0});const vagao=c=>junta([[caixa(2.2,.9,1.5,0x5a6072,60),em(0,.55,0)],[caixa(2.4,.12,1.7,0x8a92a8,60),em(0,1.42,0)],...[-.7,.7].flatMap(x=>[-1,1].map(s=>[tora(.30,.30,.14,0x2a2e3c,60,12),em(x,.32,s*.66,0,1,PI/2)])),...[0,1,2,3,4].map(i=>[forma(new T.OctahedronGeometry(.42),c,i%2?170:85),em(-.7+i*.35,1.55+.16*(i%2),(i%3-1)*.34,i)])]);f(vagao(OURO),-33,-3,.12,{nivel:y0});f(vagao(0x5ff0ff),-36,-3,.12,{nivel:y0});k.solido(-34.5,-3,{w:5.6,d:1.6,h:1.6,nivel:y0})
    for(let i=0;i<8;i++){const w=r()*TAU,d=16+r()*10;f(junta([[cristal(.36+.3*r(),1.6+1.3*r(),[0xffc23a,0x5ff0ff,0xff8ad0][i%3],170),em()],[cristal(.24,1.1,[0xffc23a,0x5ff0ff,0xff8ad0][i%3],170),em(.4,-.1,.2,0,1,.35,-.3)]]),cos(w)*d,sin(w)*d,-.1)}
  },
  // They built it for somebody who never asked for anything.
  templo(k){
    const {forma:f,r}=k,y0=k.altura(0,0),N={nivel:y0},PX=-40
    // The pyramid: shelves, and a stair up to where the gold is.
    const n=8,H=3.9;for(let i=0;i<n;i++){const w=64-i*7.8;f(caixa(w,H-.45,w,i%2?0xdcaa66:AREIA),PX,0,-.4+i*H,N);f(caixa(w+.5,.5,w+.5,CLARA),PX,0,-.4+(i+1)*H-.5,N);k.solido(PX,0,{w,d:w,h:H,y:-.4+i*H,nivel:y0});if(i<n-1)for(const s of [-1,1])for(const c of [-1,1])f(caixa(.9,1.1,.9,OURO,85),PX+s*(w/2-.6),c*(w/2-.6),-.4+(i+1)*H,N)}
    const E=PX+32,passos=n*6;for(let i=0;i<passos;i++){const y=(i+1)*H/6-.4,x=E+3.9-i*.65;f(caixa(4.4,H/6,6.4,i%2?0xf2cf94:CLARA),x-1.6,0,y-H/6,N)}k.rampa(E+5.2,0,-.4,E-26.3,0,30.8,6.4,{nivel:y0});for(const s of [-1,1]){const g=new T.BoxGeometry(37.6,1.0,.8);f(forma(g,OURO,60),E+2.6-15.8,s*3.6,15.4,{...N,vira:-45+4.7})}
    const T0=n*H-.4;f(junta([[caixa(3.0,.9,3.0,0x3a2a6a,20),em()],[caixa(3.4,.2,3.4,OURO,85),em(0,.9,0)]]),PX,0,T0,N);k.solido(PX,0,{w:3.2,d:3.2,h:1.1,y:T0,nivel:y0});for(const s of [-1,1])for(const c of [-1,1]){f(tocha(),PX+s*3.2,c*3.2,T0,N);k.halo(PX+s*3.2,c*3.2,T0+2.8,2.4,0xffa84a,y0)}k.halo(PX,0,T0+2,16,0x7a5a20,y0)
    // The Great Capybara, that looks to where the sun comes up, and minds nothing at all.
    const t=13.5,Z=junta([[estatua('capivara',0xe2ac68,0,t),em(0,-3.2,0)]]);f(caixa(34,1.6,13,CLARA),15.5,0,-.2,N);k.solido(15.5,0,{w:34,d:13,h:1.4,nivel:y0});f(Z,13.5,0,1.4,{...N,g:90});k.solido(11,0,{w:20,d:8.4,h:10.4,y:1.4,nivel:y0});k.solido(25.6,0,{w:7,d:5.2,h:11.4,y:1.4,nivel:y0});for(const s of [-1,1]){f(junta([[caixa(12,2.4,2.9,0xe2ac68),em()],...[0,1,2].map(i=>[caixa(.7,1.5,.5,0xc8904e),em(6.1,0,-.9+i*.9)])]),25.5,s*4.2,1.4,N);k.solido(25.5,s*4.2,{w:12,d:2.9,h:2.4,y:1.4,nivel:y0})
      // What she has on her head, in stripes of blue and gold.
      for(let i=0;i<7;i++)f(caixa(3.4-.12*i,1.02,.55+.07*i,i%2?OURO:AZUL,i%2?85:20),22.6-.10*i,s*(3.3+.24*i),12.0-i*1.0,{...N,tomba:0,vira:0,g:s*-8})}
    f(junta([[forma(new T.SphereGeometry(3.45,20,8,0,TAU,0,PI*.5).scale(1,.62,.98),(x,y)=>floor(y*1.6)%2?AZUL:OURO,40),em()],[argola(3.42,.24,OURO,85,30),em(0,.05,0,0,1,PI/2)]]),22.9,0,12.7,N);f(junta([[forma(new T.CylinderGeometry(.5,.34,2.6,10),OURO,85),em(0,1.3,0)],[bola(.55,0x5ff0ff,255,12),em(0,2.9,0)]]),25.6,0,13.2,{...N,vira:-14});k.halo(26,0,16,4,0x6ff0ff,y0)
    // The way there: stones that point up, and those who keep it; some of what holds the roof up has been made do with.
    for(const x of leve?[76,48,36]:[76,62,48,36])for(const s of [-1,1]){if(x===76||x===48){f(obelisco(x===76?13:9),x,s*10.5,-.2,N);k.solido(x,s*10.5,{w:3,d:3,h:.7,nivel:y0});k.solido(x,s*10.5,{w:1.8,d:1.8,h:x===76?13.6:9.6,nivel:y0})}else{f(junta([[caixa(3.4,1.3,2.2,CLARA),em()],[estatua('capivara',0xd89a56,0,2.1),em(-.2,.55,0,PI/2)]]),x,s*10.5,0,{...N,g:s>0?90:-90});k.solido(x,s*10.5,{w:2.4,d:3.6,h:3,nivel:y0});f(tocha(),x-7,s*8.5,0,N);k.halo(x-7,s*8.5,2.8,2.2,0xffa84a,y0)}}for(let i=0;i<24;i++)f(caixa(2.3,.10,5.6,i%2?0xf2cf94:0xe0b070),80-i*2.1,0,-.02,N)
    for(const s of [-1,1])for(let i=0;i<7;i++){const x=-4+i*9.4,z=s*27,q=(i*3+(s>0?1:0))%5;if(q===2){f(papel(3,1.15,2.3),x,z,0,N);k.solido(x,z,{w:2.3,d:2.3,r:1.15,h:7,nivel:y0});continue}const h=q===4?3.4:8.4;f(coluna_(h),x,z,-.1,N);k.solido(x,z,{w:2.1,d:2.1,r:1.05,h:h+1.6,nivel:y0});if(q===1||q===3)f(tira(3+r()*3,.9),x+.2,z-s*1.1,h*.9+1,{...N,g:s>0?180:0});if(i<6&&q!==4&&(i*3+3+(s>0?1:0))%5!==4&&(i*3+3+(s>0?1:0))%5!==2){f(caixa(10.4,1.1,2.4,CLARA),x+4.7,z,h+1.5,N);k.solido(x+4.7,z,{w:10.4,d:2.4,h:1.1,y:h+1.5,nivel:y0})}}
    // It has come undone in places.
    for(let i=0;i<9;i++){const x=-2+r()*62,z=(r()<.5?-1:1)*(15+r()*8),a=r()*360;const g=new T.PlaneGeometry(1.0,7+r()*6,1,12).rotateX(-PI/2),p=g.attributes.position;for(let j=0;j<p.count;j++){const v=p.getZ(j);p.setX(j,p.getX(j)+.8*sin(v*.5+i));p.setY(j,.10+.10*abs(sin(v*.9+i)))}g.computeVertexNormals();f(forma(g,0xfffdf8),x,z,.02,{...N,g:a})}for(const [x,z] of [[33,17],[8,-20],[52,-19]])f(junta([[forma(new T.CylinderGeometry(1.1,1.1,1.5,22).rotateZ(PI/2),0xfffdf8),em(0,1.1,0)],[forma(new T.CylinderGeometry(.36,.36,1.54,12).rotateZ(PI/2),0x7a5a3a),em(0,1.1,0)]]),x,z,0,{...N,g:x*31%360})
    for(let i=0;i<8;i++){const w=r()*TAU,d=66+r()*12;k.peca(i%3?'rocha'+(1+i%3):'seca',cos(w)*d*.9,sin(w)*d,r()*360,.6+r()*.8,-.3,{tom:i%3?rgb(0xf0b070):[1,1,1]})}
    k.guarda({mumia:3},30,-20,{raio:9,perto:44});k.guarda({mumia:3},30,20,{raio:9,perto:44});k.guarda({mumia:2,escorpiao:2},-6,0,{raio:10,perto:30})
  },
  ninhoAreia(k){
    const {r}=k;for(let i=0;i<20;i++){const w=i/20*TAU+r()*.2,d=30+r()*16;if(i%5===0){k.peca('ossada',cos(w)*d,sin(w)*d,r()*360,.8+r()*.6,-.5);continue}k.peca(i%5===1?'seca':'rocha'+(1+i%3),cos(w)*d,sin(w)*d,r()*360,i%5===1?.8+r()*.5:1+r()*1.8,-.5,{tom:i%5===1?[1,1,1]:rgb(0xe89a60),tomba:(r()-.5)*14})}
    for(let i=0;i<14;i++){const w=r()*TAU,d=8+r()*20;k.peca('cristaisB',cos(w)*d,sin(w)*d,r()*360,.3+r()*.5,-.1,{tom:rgb(r()<.5?0xffb04a:0xff7a3a),solido:false})}k.peca('arco',0,-36,8,1.9,-3,{solido:false,tom:rgb(0xc0683e)});for(const s of [-1,1])k.solido(s*16.6,-36,{w:5.6,d:5.6,r:2.8,h:13})
    k.guarda({casulo:1},0,0,{fixos:[[0,0],[-15,9],[13,12],[4,-17]],ninho:true,perto:74,raio:4})
  },
  // She likes things about her to be round, and hers.
  toca(k){
    const {forma:f,r}=k,y0=k.altura(0,0);for(let i=0;i<6;i++){const w=(i+.5)/6*TAU,x=sin(w)*38,z=cos(w)*38,h=k.altura(x,z)-y0;f(junta([[caixa(5,3.6,4,0x6a4a3a),em(0,-1.6,0)],[caixa(5.5,.5,4.5,OURO,85),em(0,2,0)],[estatua('besouro',i%2?0x8a5ac8:0x4aa0a0,20,2.0),em(0,2.45,-.2)]]),x,z,h*.6,{nivel:y0,g:w*G+180});k.solido(x,z,{w:5,d:4,h:4.6,y:h*.6-.6,nivel:y0,g:w*G+180});f(tocha(0xb07aff),sin(w+.42)*33,cos(w+.42)*33,0,{});k.halo(sin(w+.42)*33,cos(w+.42)*33,2.8,3,0xb07aff)}
    for(let i=0;i<11;i++){const w=r()*TAU,d=20+r()*10,t=.6+r()*1.3;f(bola(t,i%2?0xe0a860:0xd09850,0,14),sin(w)*d,cos(w)*d,t*.8);k.solido(sin(w)*d,cos(w)*d,{w:2*t*.9,d:2*t*.9,r:t*.9,h:1.8*t})}
    // Her chair.
    f(junta([[tora(5,4.4,1,0x5a3a7a,20,10),em()],[tora(3.6,3.4,.6,OURO,85,10),em(0,1,0)],[caixa(4.4,5,1,0x7a4ab0,20),em(0,1.6,-1.6)],...[-1,0,1].map(s=>[forma(new T.ConeGeometry(.6,2.2-.5*abs(s),6),OURO,85),em(s*1.5,7.5-.3*abs(s),-1.6)]),...[-1,1].map(s=>[bola(.6,OURO,85,12),em(s*2.2,3,.4)])]),0,-26,-.1);k.solido(0,-26,{w:9.6,d:9.6,r:4.8,h:1});k.solido(0,-27.6,{w:4.4,d:1,h:6.4});for(let i=0;i<5;i++)k.peca('ossada',sin(i*1.3+.6)*27,cos(i*1.3+.6)*27,i*70,.55,-.4,{solido:false})
    k.guarda({besourinho:3},0,8,{raio:12,perto:44})
  }
})

// An ice-cream parlour out among the dunes. When one gets there, there never was one.
function miragem(k){
  const l=[[caixa(3.6,1.3,1.7,0xff8ac0),em(0,.5,0)],[caixa(3.8,.16,1.9,0xfff8ec),em(0,1.8,0)],...[-1.2,1.2].map(x=>[tora(.42,.42,.16,0x3a2a3a,20,16),em(x,.42,.95,0,1,PI/2)]),[tora(.06,.06,2.4,0xfff8ec,0,8),em(0,1.8,0)]];for(let i=0;i<10;i++)l.push([forma(new T.ConeGeometry(2.5,.8,2,1,true,i*TAU/10,TAU/10),i%2?0xff5a8a:0xfff8ec),em(0,4.3,0)]);l.push([forma(new T.ConeGeometry(.5,1.5,14),0xe8a858),em(2.6,2.6,0,0,1,PI)],[bola(.56,0xff9ac8,0,14),em(2.6,3.6,0)],[bola(.46,0x9ae8c0,0,14),em(2.6,4.25,0)],[bola(.36,0xfff3c0,0,14),em(2.6,4.75,0)],[bola(.12,0xe23a4a,40,8),em(2.6,5.12,0)],[tora(.06,.06,2,0xfff8ec,0,8),em(2.6,0,0)]);for(let i=0;i<5;i++)l.push([bola(.2,[0xff9ac8,0x9ae8c0,0xfff3c0,0x8a5a3a,0x9ac8ff][i],0,10),em(-1.3+i*.62,2.02,.25)])
  const o=k.solto(junta(l),170,-110,0),V=[[170,-110],[-190,-90],[-150,190],[150,230],[-240,120],[60,-190]];let n=0,some=0;const poe=()=>{n=(n+1+floor(Math.random()*(V.length-1)))%V.length;const [a,b]=k.onde(...V[n]);o.position.set(a,k.altura(...V[n]),b);o.userData.y=o.position.y};poe()
  k.anima((dt,t,olho,eu)=>{
    if(some>0){some-=dt;if(some<=0){poe();o.visible=true}return}const d=hypot(olho.x-o.position.x,olho.z-o.position.z);o.rotation.y=atan2(olho.x-o.position.x,olho.z-o.position.z)
    // It shakes in the heat; the nearer, the less there is of it.
    const s=1+.05*sin(t*5.1);o.scale.set(s*(1+.03*sin(t*7.7)),1.0+.09*sin(t*4.3),s);o.position.y=o.userData.y+.12*sin(t*3.1);if(d>430)return
    if(eu&&d<24){o.visible=false;some=22;k.som('vupt');for(let i=0;i<(k.leve?6:16);i++)k.po?.solta(new T.Vector3(o.position.x+(Math.random()-.5)*4,o.position.y+Math.random()*4.5,o.position.z+(Math.random()-.5)*3),new T.Vector3((Math.random()-.5)*2,1+Math.random()*1.5,(Math.random()-.5)*2),.9,1.3,[0xffc0dc,0xfff3dc,0xc0f0dc][i%3],{});k.diz(['Ué, cadê a sorveteria? Era miragem!','Sumiu de novo! O deserto tá de brincadeira.','Miragem... e eu já tinha escolhido o sabor!'][floor(Math.random()*3)],2.8)}
  })
}
void sqrt;void cristal;void ALTO;void LAGOA
