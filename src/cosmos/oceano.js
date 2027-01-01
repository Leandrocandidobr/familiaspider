// The bottom of the sea of the Earth: from the reef, where one comes down out
// of a city's water (cidade.js), over the shelf with the family's base and the
// wreck, down the wall, to the plain where the city lies that everybody has
// heard of; and the hole where somebody very large lives.
//
// The sheet is that of any world (carta.js), its middle the middle of the
// city, and nought is the top of the water.
import * as T from 'three'
import {MUNDOS} from './mundos.js'
import {MONTA} from './conteudo.js'
import {n2,fbm2,crista2} from './ruido.js'
import {caixa,tora,bola,argola,cristal,forma,em,junta,rgb} from './feitio.js'
import {coluna,vara,PEDRA,OURO} from './marinhos.js'
import {bicho} from './bichario.js'

const {sin,cos,PI,hypot,min,max,atan2,abs,sqrt}=Math,G=180/PI,passo=(a,b,x)=>{x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
export const RECIFE={x:0,z:-430},FOSSA={x:262,z:196}
// How deep it is.
export function fundo(x,z){
  const w=26*n2(x/95,z/95,71)+9*n2(x/33,z/33,72),d=hypot(x-RECIFE.x,z-RECIFE.z)+w*passo(40,120,hypot(x-RECIFE.x,z-RECIFE.z)),pe=passo(346,430,d)
  // The reef, a slope, a shelf, and then the wall.
  let y=-9-29*passo(46,156,d)-15*passo(156,300,d)-62*passo(320,350,d)
  y+=(crista2(x/62,z/62,73,3)**2*15-2.5)*passo(26,100,d)*(1-.72*pe)+fbm2(x/21,z/21,74,3)*2.3+pe*fbm2(x/150,z/150,75,3)*10
  // Far off there are hills again, and nothing much on them.
  y+=passo(560,900,hypot(x,z+150))*(58+38*fbm2(x/260,z/260,76,3))-44*passo(92,38,hypot(x-FOSSA.x,z-FOSSA.z))
  return min(y,-4.6)
}

const vivos=[0xff6a5a,0xffa83a,0xff7ac0,0xa070ff,0x3fd0c0,0xffe066,0xff8f6a],frios=[0x5ff0ff,0x8a9aff,0xff7ae0,0x7affb0,0xffd07a]
Object.assign(MUNDOS,{atlantida:{
  id:'atlantida',nome:'Fundo do mar',cara:'mar',sem:67,R:190e3,pos:[0,-6e10,0],g:.95,gBichos:.26,relevo:1,mar:.5,fundo:true,molda:fundo,turvo:.40,frase:'Desce que lá embaixo tem cidade',
  pal:[0xf6e2ae,0xb9bd96,0x7f8fa6,0xd08a92,0xb06a8a,0x8a7a9a,0x6d7390,0xffffff],lim:[.50,.535,.62,.80],agua:[0x46d6e4,0x0b4aa6],ar:{cor:0x9fe4ff,alto:0x2f8fff,forca:1,espessura:.05},
  pedra:0xa8b0c8,bicho:[[.55,.52,.66],[.72,.42,.52],[.42,.58,.62]],poCor:0xd8d2b0,
  fauna:[
    {b:'peixinho',perto:[8,-404],chance:.72},{b:'bandeira',perto:[-16,-436],chance:.6},{b:'tartaruga',perto:[30,-392],chance:.5},{b:'cavalinho',perto:[-190,-250],chance:.5},{b:'golfinho',perto:[-60,-360],chance:.5},
    {b:'aguaviva',perto:[40,-150],chance:.5,n:[4,8]},{b:'siri',praia:false,tom:0xff7a4a,perto:[-172,-214],chance:.45},{b:'arraia',nome:'Arraia-manta',tom:0x55709a,h:[7,15],roda:[26,52],n:[2,4],k:[.8,1.3],longe:170,cela:230,perto:[90,-120],chance:.5,vista:46},
    {b:'baleia',nome:'Baleia-cantora',modo:'cardume',tom:0x3f6fa0,anda:4.2,foge:4.2,h:[30,40],roda:[84,120],larg:1,n:[1,1],k:[.9,1.1],longe:260,cela:520,bate:1.1,medo:-1,perto:[0,-20],chance:.3,vista:120,jeito:[0,.55,.3,0]}
  ],
  mato:[
    {n:['galhada','galhadaB','mesa','cerebro','leque','tubos','anemona'],de:'marinhos',cela:6.4,raio:74,chance:.62,k:[.55,1.5],pe:.04,inclina:.95,faixa:[-52,-4],moita:52,falha:-.22,tons:vivos},
    {n:['mesaB','galhadaB','cerebro','tubosB','leque'],de:'marinhos',cela:26,raio:165,chance:.56,k:[2.0,4.2],pe:.05,inclina:.9,faixa:[-60,-10],moita:120,falha:-.14,tons:vivos,solido:.42},
    {n:['capimMar'],de:'marinhos',cela:2.7,raio:34,sombra:false,chance:.62,k:[.7,1.6],pe:.03,inclina:.8,faixa:[-64,-4],moita:26,falha:.02,balanca:true,tons:[0x5fb85a,0x8ac85a,0x3f9a7a]},
    {n:['alga','algaB'],de:'marinhos',cela:14,raio:150,chance:.58,k:[.8,1.5],pe:.01,inclina:.8,faixa:[-64,-17],moita:96,falha:.10,balanca:true,tons:[0x8fa83a,0x6f9a3f,0xa8b04a]},
    {n:['estrela','concha'],de:'marinhos',cela:19,raio:66,sombra:false,chance:.40,k:[.7,1.5],pe:.02,inclina:.5,faixa:[-80,-4],tons:[0xff8a5a,0xffc06a,0xd89aff,0xff7a9a]},
    {n:['luzinhas','luzinhasB'],de:'marinhos',cela:9,raio:112,chance:.50,k:[.7,1.9],pe:.03,inclina:.8,faixa:[-400,-66],moita:58,falha:-.12,tons:frios},
    {n:['chifre','anemona'],de:'marinhos',cela:14,raio:130,chance:.46,k:[1.1,2.8],pe:.03,inclina:.8,faixa:[-400,-62],moita:90,falha:-.05,tons:[0x7a8aff,0xb07aff,0x4fc0d8,0xff7ac0]},
    {n:['chamine'],de:'marinhos',cela:66,raio:270,chance:.36,k:[1.2,3],pe:.04,inclina:.5,faixa:[-400,-92],solido:.5,moita:220,falha:.02},
    {n:['pedra1','pedra2','pedra3'],cela:10,raio:70,chance:.32,k:[.14,.55],pe:.12,inclina:1.1,tons:[0x9aa4c0,0x7a84a4,0xb8bcd0]},
    {n:['rocha1','rocha2','rocha3'],cela:58,raio:330,chance:.42,k:[1,3.6],pe:.12,inclina:1.3,solido:.80,tons:[0x8a94b2,0x6f7898,0xa4a8c4]}
  ],
  lugares:[
    {id:'recife',tipo:'boia',nome:'Recife',icone:'casa',cor:'#ffd23f',x:RECIFE.x,z:RECIFE.z,r:34,plano:9,borda:40,de:['mato','mar']},
    {id:'base',tipo:'baseMar',nome:'Base Tatuí',frase:'A casa da família no fundo do mar',icone:'casa',cor:'#ffd23f',x:-214,z:-236,r:58,plano:44,borda:92,casa:true},
    {id:'cidade',tipo:'atlantida',nome:'Atlântida',frase:'A cidade que afundou de pé',icone:'templo',cor:'#7ff0ff',x:0,z:0,r:104,plano:74,borda:128,de:['mato','marinhos']},
    {id:'naufragio',tipo:'naufragio',nome:'Naufrágio',frase:'Cuidado: o tesouro tem dono',icone:'missao',cor:'#ff9a4a',mal:true,x:206,z:-222,r:50,plano:20,borda:62,de:['base','mato','mar','marinhos']},
    {id:'estaleiro',tipo:'estaleiro',nome:'Estaleiro do Sucatão',frase:'Aqui nem peixe entra',icone:'robo',cor:'#ff7a4a',mal:true,x:-268,z:150,r:62,plano:44,borda:110},
    {id:'fossa',tipo:'fossa',nome:'Fossa do Polvão',frase:'Ele tem oito braços e nenhuma paciência',icone:'chefe',cor:'#ff8ad8',mal:true,x:FOSSA.x,z:FOSSA.z,r:56,plano:26,borda:52,de:['mato','marinhos']}
  ],
  missoes:[
    {id:'tartarugas',nome:'Solta as tartarugas',com:'flamingo',icone:'coracao',conta:'Cinco tartarugas ficaram presas nas redes. Encoste pra soltar cada uma!',
      falas:['Os robôs largaram rede velha no recife inteiro, e cinco tartarugas ficaram presas!','É só chegar pertinho que você desenrola. Vai com carinho, tá?'],
      passos:[{tipo:'junta',de:'recife',bicho:'tartaruga',nome:'Tartarugas soltas',itens:[[-26,30,3],[34,18,3.4],[52,72,4],[-58,64,4],[6,104,4.6]]},{tipo:'volta',a:'flamingo',texto:'Conte pra Doutora Camarão'}],fim:['Todas nadando! Uma delas me mandou beijo. Tartaruga manda beijo? Agora manda.']},
    {id:'corrida',nome:'Corrida das bolhas',com:'abelha',icone:'nave',conta:'Passe por 12 argolas, nadando ou no Boto, antes do tempo acabar.',
      falas:['Terminei de ajeitar o Boto, nosso submarino. Tá estacionado aqui do lado da base!','Passa nas doze argolas pra eu ver se não caiu parafuso. O tempo começa na primeira.'],
      passos:[{tipo:'corre',de:'base',tempo:115,raio:7,fora:'Caia na água e siga as argolas',argolas:[[0,-62,9],[46,-92,12],[104,-96,16],[156,-120,12],[196,-88,14],[214,-30,12],[186,24,12],[140,46,14],[96,70,16],[44,78,14],[-8,66,12],[-44,34,10]]}],fim:['Doze! E o Boto voltou inteiro. Quase chorei, mas aqui embaixo ninguém ia notar.']},
    {id:'naufragio',nome:'O tesouro do naufrágio',com:'sapo',icone:'missao',conta:'Vença os piranhões e os robôs do naufrágio e pegue o baú.',
      falas:['Tem um navio pirata encalhado na beira do paredão, com um baú cheio de ouro.','O Doutor Sucata também soube. Ele mandou o Tuba-Lata, um tubarão de lata, tomar conta!'],
      passos:[{tipo:'limpa',onde:'naufragio',nome:'Guardas',quem:{piranha:6,baiacu:3,zangao:2}},{tipo:'chefe',onde:'naufragio',quem:'tubalata',nome:'Tuba-Lata',ajuda:'piranha'},{tipo:'junta',de:'naufragio',nome:'Baú',itens:[[-15,6,1.0]],peca:'bau',parcela:'mar'},{tipo:'volta',a:'sapo',texto:'Leve o baú pro Capitão Perereca'}],fim:['Olha quanto ouro! Vai virar... mais uma base! Brincadeira. Vai virar sorvete pra todo mundo.']},
    {id:'cristais',nome:'A luz de Atlântida',com:'realeza',icone:'raio',conta:'Junte 7 cristais espalhados pelas ruínas em volta da cidade.',
      falas:['Bem-vindos a Atlântida! Faz uns três mil anos que ninguém desce aqui.','A bolha da cidade vive de cristal, e a correnteza levou sete. Traz de volta pra gente?'],
      passos:[{tipo:'junta',de:'cidade',nome:'Cristais',itens:[[-84,-34,3],[-96,30,4],[-44,86,3],[30,96,5],[88,52,4],[98,-22,3],[52,-88,5]]},{tipo:'volta',a:'realeza',texto:'Leve os cristais pra Princesa Marola'}],fim:['A cidade inteira acendeu! O rei até levantou do trono. Isso não acontecia desde... nunca.']},
    {id:'polvao',nome:'O Polvão acordou',com:'rei',icone:'chefe',conta:'Desça na fossa e acalme o Polvão. Dica: atire, e fuja quando ele girar!',
      falas:['Lá na fossa mora o Polvão. Ele era bonzinho, até o Doutor Sucata prender uma antena na cabeça dele.','Quebra a antena, que ele volta ao normal. Mas cuidado: são oito braços e todos bravos!'],
      passos:[{tipo:'chefe',onde:'fossa',quem:'polvao',nome:'Polvão',ajuda:'piranha'},{tipo:'volta',a:'rei',texto:'Volte pro Rei Girinão'}],fim:['O Polvão veio pedir desculpa. Trouxe flor. Oito buquês!','Você agora é Guardião de Atlântida. Tem um traje novo no seu armário!']},
    {id:'estaleiro',nome:'Fecha o estaleiro',com:'panda',icone:'robo',conta:'Desligue os robôs do estaleiro que sujam o mar.',
      falas:['Tá vendo a água turva pra lá? É o estaleiro do Doutor Sucata. Ele joga óleo no mar!','Desliga todo mundo, por favor. Meus livros já tão grudando.'],
      passos:[{tipo:'limpa',onde:'estaleiro',nome:'Robôs',quem:{lata:4,zangao:5,latao:2}},{tipo:'chefe',onde:'estaleiro',quem:'rebite',nome:'Rebite'},{tipo:'volta',a:'panda',texto:'Volte pro Sábio Cascudo'}],fim:['O mar tá azul de novo. Vou escrever teu nome no livro da cidade. Com caneta de verdade!']}
  ]
}})

// The islands of Mil Ilhas have a reef round them too, and who goes with it.
MUNDOS.mil.turvo=.44
// And meadows of sea grass on the slopes (relva.js).
MUNDOS.atlantida.relva={cobre:.62,de:-74,ate:44,inclina:.7,alto:[.34,.95],ponta:0x6fd07a,mistura:.55}
MUNDOS.mil.mato.push(
  {n:['galhada','mesa','cerebro','tubos','leque','anemona'],de:'marinhos',cela:7.2,raio:62,chance:.62,k:[.6,1.7],pe:.04,inclina:1,faixa:[-46,-2.6],moita:60,falha:-.12,tons:vivos},
  {n:['galhadaB','mesaB','cerebro'],de:'marinhos',cela:34,raio:150,chance:.5,k:[1.8,3.6],pe:.05,inclina:.9,faixa:[-60,-5],moita:140,falha:-.1,tons:vivos,solido:.42},
  {n:['alga','capimMar'],de:'marinhos',cela:9,raio:80,chance:.46,k:[.6,1.2],pe:.02,inclina:.8,faixa:[-60,-6],moita:70,falha:.06,sombra:false,balanca:true,tons:[0x6fae4a,0x8fbf4a,0x4f9a6a]})
MUNDOS.mil.fauna.push({b:'peixinho',perto:[20,196],chance:.6},{b:'tartaruga',perto:[-34,214],chance:.5},{b:'golfinho',perto:[60,250],chance:.45})

// --- How the places are put together ----------------------------------------------------------------
// The ribs of a dome of glass, and the ring it stands on.
const costelas=(R,n,cor,luz)=>{const l=[];for(let i=0;i<n;i++)l.push([forma(new T.TorusGeometry(R,.10+R*.004,6,26,PI/2),cor,85),em(0,0,0,i/n*PI*2)]);for(const e of [.42,.86]){const r=R*cos(e);l.push([forma(new T.TorusGeometry(r,.08+R*.003,6,52).rotateX(PI/2),cor,85),em(0,R*sin(e),0)])}l.push([forma(new T.TorusGeometry(R,.34,8,56).rotateX(PI/2),0xf2efe4,40),em(0,.05,0)],[forma(new T.TorusGeometry(R+.22,.07,6,56).rotateX(PI/2),luz,255),em(0,.36,0)],[tora(R*.09,R*.05,.7,0xf2efe4,40,14),em(0,R-.25,0)],[bola(R*.035,luz,255,10),em(0,R+.55,0)]);return junta(l)}
const poste=(h,luz)=>junta([[tora(.16,.10,h,0x39405a,60,8),em()],[tora(.34,.30,.25,0x2a3048,60,10),em()],[argola(.26,.05,0xffb52e,85,16),em(0,h,0,0,1,PI/2)],[bola(.24,luz,255,10),em(0,h+.12,0)]])
const placa=(txt,c)=>junta([[caixa(3.4,1.1,.18,0xfff3dc),em(0,0,0)],[caixa(3.1,.82,.05,c),em(0,.14,.10)],...txt.map(([x,w])=>[caixa(w,.30,.05,0xfff3dc,255),em(x,.40,.13)])])
// Somebody everybody looks up to here: a capybara, in gold.
export const estatua=(n,cor,b,t)=>{const g=bicho(n).geo,o=new T.BufferGeometry(),q=g.attributes.cor,c=new Uint8Array(4*q.count),k=[cor>>16&255,cor>>8&255,cor&255];for(let i=0;i<q.count;i++)c.set([...k,b],4*i);o.setAttribute('position',g.attributes.position);o.setAttribute('normal',g.attributes.normal);o.setAttribute('cor',new T.BufferAttribute(c,4,true));o.setIndex(g.index);return junta([[o,em(0,0,0,0,t)]])}

Object.assign(MONTA,{
  // Where one comes down: the float overhead, its chain, and a sign that says the rest.
  boia(k){
    const {forma:f}=k,y=k.altura(0,0);f(tora(.9,.7,.7,0x3a4058,60,12),0,0,-.1);const elos=[];for(let i=0;i<(-y-1.6)/.62;i++)elos.push([argola(.20,.055,0x8d95a8,85,10),em(0,.7+i*.62,0,i%2?PI/2:0,[.75,1.35,1])]);f(junta(elos),0,0)
    f(junta([[tora(1.7,1.7,1.1,0xe23a34,30,20),em()],[tora(1.72,1.72,.34,0xfff3dc,30,20),em(0,.4,0)]]),0,0,0,{nivel:-1.3});k.halo(0,0,-2.2-y,3,0xffd98a)
    f(placa([[-1.0,.5],[-.1,.9],[.9,.4]],0x1f6fb0),4.4,2.2,1.5,{g:200});f(tora(.10,.10,1.6,0x6d4a34,0,8),4.4,2.2);k.solido(0,0,{w:1.8,d:1.8,r:.9,h:.6})
    // The way: lamps, down to the edge of the wall and to the base.
    const v=k.v;for(const [x,z] of [[2,38],[4,78],[2,120],[0,164],[-2,208],[0,250],[-34,58],[-70,92],[-106,126],[-142,156],[-176,180],[52,60],[98,106],[140,150],[176,182]]){f(poste(3.2,x<-10?0xffd23f:x>10?0xff9a4a:0x6ff0ff),x,z,-.1);k.halo(x,z,3.3,2.6,x<-10?0xffd23f:x>10?0xff9a4a:0x6ff0ff)}void v
    k.peca('bote',-14,-8,40,1,.05,{tomba:8,vira:16,solido:false})
  },
  // The family's own house down here: domes full of air, that one walks into through their skin.
  baseMar(k){
    const {forma:f}=k,p=k.peca,branco=0xf4efe4,y0=k.altura(0,0)
    const D=[[0,0,16],[-27,13,10],[26,15,10]];for(const [x,z,r] of D){k.domo(x,z,r,{cor:0x7fe8ff,y:.2,nivel:y0});f(costelas(r,r>12?12:8,0xd8dee8,0x6ff0ff),x,z,.1,{nivel:y0});f(tora(r-.3,r-.3,.5,0x5c6680,30,48),x,z,-.25,{nivel:y0});f(tora(r*.62,r*.62,.04,0xe8b23a,0,40),x,z,.25,{nivel:y0});f(tora(r*.56,r*.56,.05,0x39405a,20,40),x,z,.25,{nivel:y0});k.solido(x,z,{w:2*r-.6,d:2*r-.6,r:r-.3,h:.5,y:-.25,nivel:y0})}
    // Passages from the one to the others.
    for(const [x,z,r] of D.slice(1)){const w=atan2(x,z),d=hypot(x,z),a=15.2,b=d-r+.8,L=b-a,cx=sin(w)*(a+b)/2,cz=cos(w)*(a+b)/2;f(junta([[forma(new T.CylinderGeometry(2.3,2.3,L,18,1,true,0,PI).rotateZ(PI/2).rotateY(PI/2).rotateX(0),0xd8dee8,85),em(0,0,0,0,[1,1,1])],[caixa(4.2,.3,L+1,0x5c6680,30),em(0,-.05,0)]]),cx,cz,.0,{nivel:y0,g:w*G});k.solido(cx,cz,{w:4,d:L+2,h:.5,y:-.25,nivel:y0,g:w*G});for(let i=0;i<=4;i++){const q=a-1+(L+2)*i/4;k.seco(sin(w)*q,cos(w)*q,2.7,y0+.3)}}
    // In the great one: where they plan, where they rest, the way home.
    k.teleporte(-9,-6,0x7ff0ff,{nivel:y0+.25});const mesa=junta([[tora(2.2,2.0,.9,0x39405a,40,8),em()],[tora(2.4,2.4,.12,branco,40,8),em(0,.9,0)],[tora(1.9,1.9,.05,0x5fe8ff,255,8),em(0,1.0,0)],[forma(new T.ConeGeometry(.5,.9,5),0x7ff0ff,170),em(.5,1.0,.2)],[forma(new T.ConeGeometry(.8,.5,7),0x7ff0ff,170),em(-.6,1.0,-.3)]]);f(mesa,0,-1.5,.25,{nivel:y0});k.solido(0,-1.5,{w:4.4,d:4.4,r:2.2,h:1,y:.25,nivel:y0})
    for(let i=0;i<5;i++){const w=PI*.72+i*.40,x=sin(w)*12.4,z=cos(w)*12.4;f(junta([[caixa(2.9,1.0,.9,branco,34),em()],[caixa(2.6,1.5,.16,0x2a3048,60),em(0,1.0,.24)],[caixa(2.3,1.2,.05,[0x5fe8ff,0xffb52e,0x7affb0,0xff8ad8,0x5fe8ff][i],255),em(0,1.15,.13)],...[-.9,-.3,.3,.9].map((q,j)=>[bola(.09,[0xff5a4a,0xffd23f,0x62d86a,0x5fd8ff][j],255,6),em(q,1.02,-.30)])]),x,z,.25,{nivel:y0,g:w*G+180+180});k.solido(x,z,{w:2.9,d:1,h:2.2,y:.25,nivel:y0,g:w*G})}
    f(junta([[caixa(4.6,.55,1.5,0xff8a5a),em()],[caixa(4.6,1.2,.4,0xff7a4a),em(0,0,.75)],...[-1,1].map(s=>[caixa(.4,.85,1.5,0xff7a4a),em(s*2.3,0,0)])]),9.4,5.6,.25,{nivel:y0,g:58});k.solido(9.4,5.6,{w:5,d:1.7,h:.6,y:.25,nivel:y0,g:58});f(tora(.9,.9,.45,0x8a5c3c,0,12),6.6,3.6,.25,{nivel:y0});for(const [x,z] of [[11.5,-6],[-12,5]]){f(tora(.7,.6,.8,0xe8b23a,20,12),x,z,.25,{nivel:y0});p('samambaia',x,z,30,1.5,.95+y0-k.altura(x,z),{solido:false})}
    // The kitchen garden, and the workshop.
    for(let i=0;i<3;i++)f(junta([[caixa(7,.7,1.5,0x8a5c3c),em()],[caixa(6.6,.12,1.2,0x4a3222),em(0,.66,0)]]),-27,9.4+i*3.4,.25,{nivel:y0});for(let i=0;i<15;i++)p(['flor','capim','samambaia'][i%3],-29.6+(i%5)*1.3,9.4+(i/5|0)*3.4,i*50,.6,1.0+y0-k.altura(-29.6+(i%5)*1.3,9.4+(i/5|0)*3.4),{solido:false})
    p('caixas',30,18,20,.6,.25+y0-k.altura(30,18));p('tambores',22,19,60,.7,.25+y0-k.altura(22,19));f(junta([[caixa(3.6,1,1.2,0x7a5234),em()],[caixa(1.1,.5,.5,0xe23a34,40),em(.8,1,0)],[tora(.10,.10,.9,0x8d95a8,85,8),em(-.8,1.1,0,0,1,0,1.2)],[bola(.26,0xffd23f,85,10),em(-.2,1.2,.2)]]),27,8.6,.25,{nivel:y0,g:170});k.solido(27,8.6,{w:3.6,d:1.2,h:1,y:.25,nivel:y0,g:170})
    // Outside: the mast, the lamps, the place of the submarine.
    f(junta([[tora(.22,.12,11,0xd8dce8,85,10),em()],...[0,1,2].map(i=>[argola(1.5-i*.4,.07,0xffb52e,85,24),em(0,7.2+i*1.3,0,0,1,PI/2)]),[bola(.42,0xff5a4a,255,12),em(0,11.2,0)]]),0,24);k.halo(0,24,11.2,5,0xff6a5a)
    for(const [x,z] of [[-18,-20],[18,-20],[-38,-4],[38,0],[-14,30],[14,31]]){f(poste(4,0xffe0a0),x,z);k.halo(x,z,4.2,3.4,0xffd98a)}k.luz(0,0,6.5,24,[.50,.42,.28],y0);k.halo(0,0,9,30,0x1c5a78);for(const [x,z,r] of D)k.luz(x,z,.2,r+.4,[.74,.70,.58],y0,true)
    f(junta([[tora(6.4,6.0,.5,0x5c6680,40,8),em()],[tora(5.0,5.0,.06,0xe8b23a,0,32),em(0,.5,0)],[tora(4.5,4.5,.07,0x39405a,20,32),em(0,.5,0)],...[0,1,2,3].map(i=>[bola(.3,0x6ff0ff,255,8),em(sin(i*PI/2+PI/4)*5.7,.7,cos(i*PI/2+PI/4)*5.7)])]),0,-30,-.1);k.ponto('doca',0,-30,3.4);k.solido(0,-30,{w:12,d:12,r:6,h:.6,y:-.1})
    k.gente('sapo',2.6,2.4,200,{quem:'sapo',nome:'Capitão Perereca',nivel:y0,y:.25,falas:['Bem-vindo à Base Tatuí! Aqui o sinal de internet é uma bolha de cada vez.','Pra entrar e sair é só atravessar a bolha. Não fura, eu já testei. Com o panda.'],missoes:true})
    k.gente('flamingo',-22,10,120,{quem:'flamingo',nome:'Doutora Camarão',nivel:y0,y:.25,falas:['Cuido dos bichos daqui. Já viu os golfinhos? Dá um petisco que eles te seguem!','Coral é bicho, sabia? Um monte de bichinho morando junto. Que nem prédio.']})
    k.gente('abelha',24.6,11.6,20,{quem:'abelha',nome:'Zumba da Oficina',loja:'feira',nomeLoja:'Oficina da Zumba',vende:'Naves, submarino, roupas e mais',nivel:y0,y:.25,falas:['O Boto é meu xodó: vai fundo, solta torpedo e não reclama.','Chama ele no botão de veículo que ele vem sozinho. É rosa pra ninguém pisar.']})
  },
  // The city: under a bubble as large as a stadium, all of it still alight.
  atlantida(k){
    const {forma:f,r}=k,y0=k.altura(0,0),marmore=0xf0eadc,azul=0x2f9ac8,N={nivel:y0},R=60,L=0x7ff0ff
    k.domo(0,0,R,{cor:0x5fe0ff,y:0,nivel:y0,forte:1.25});f(junta([[forma(new T.TorusGeometry(R,1.1,10,96).rotateX(PI/2),OURO,85),em(0,.1,0)],[forma(new T.TorusGeometry(R,.22,6,96).rotateX(PI/2),L,255),em(0,1.25,0)]]),0,0,0,N);k.halo(0,0,20,150,0x123c58);k.luz(0,0,0,R+1.5,[1.0,.92,.76],y0,true)
    // The ground of it: rings of colour round the middle, and the avenue.
    k.solido(0,0,{w:2*R-1,d:2*R-1,r:R-.5,h:.6,y:-.35,nivel:y0});for(const [a,c,h] of [[R-.6,0xd9c79a,.22],[40,0x6fae6a,.24],[27,marmore,.26],[24.6,azul,.27],[22,marmore,.28],[15,0xe8b23a,.29],[14.2,marmore,.30],[9.5,0x2f7fb0,.31],[8.7,marmore,.32]])f(tora(a,a,.05,c,0,64),0,0,h-.05,N);for(let i=0;i<16;i++){const w=i/16*PI*2;f(caixa(1.1,.04,11.6,i%2?0xf2c24a:azul),sin(w)*18.6,cos(w)*18.6,.255,{...N,g:w*G,t:[.55,1,.52]})}
    for(const [z,l] of [[-41,38],[40,28]])f(junta([[caixa(9,.05,l,marmore),em()],[caixa(.5,.06,l,azul),em(-3.8,0,0)],[caixa(.5,.06,l,azul),em(3.8,0,0)]]),0,z,.24,N)
    // The great crystal, that holds the bubble up.
    f(junta([[tora(4.4,4.0,.6,marmore,0,8),em()],[tora(3.4,3.1,.6,0xdcd2bc,0,8),em(0,.6,0)],[tora(2.4,2.0,.7,marmore,0,8),em(0,1.2,0)],[argola(2.0,.14,OURO,85,28),em(0,1.95,0,0,1,PI/2)]]),0,0,.2,N);k.solido(0,0,{w:8,d:8,r:4.1,h:1.2,y:.2,nivel:y0})
    {const g=junta([[cristal(1.15,5.2,0x7ff4ff,255),em(0,0,0)],[forma(new T.ConeGeometry(.63,1.7,6),0x7ff4ff,255),em(0,-.8,0,0,1,PI)]]),o=k.solto(g,0,0,3.6,N),aros=[2.2,2.9].map((q,i)=>k.solto(argola(q,.10,i?0xffd23f:0xfff3dc,i?85:255,40),0,0,6.0,N));k.anima((dt,t)=>{o.rotation.y=t*.5;o.position.y=o.userData.y+.35*sin(t*1.1);aros.forEach((a,i)=>{a.rotation.set(1.1+.5*sin(t*.7+i*2),t*(i?-.6:.8),.3*sin(t*.5+i))})});k.luz(0,0,6.5,46,[.42,.92,1.05],y0);k.halo(0,0,6.4,16,0x8ff4ff)}
    // The temple, at the end of the avenue: steps, columns, a roof, and who is in it.
    const TZ=40;for(let i=0;i<4;i++){const w=26-i*1.7,d=20-i*1.7;f(caixa(w,.55,d,i%2?0xe2d8c2:marmore),0,TZ,.2+i*.55,N);k.solido(0,TZ,{w,d,h:.56,y:.2+i*.55,nivel:y0})}
    const c=coluna(8,.80);for(const x of [-8.6,-5.2,-1.75,1.75,5.2,8.6])for(const z of [-6,6]){f(c,x,TZ+z,2.4,N);k.solido(x,TZ+z,{w:1.7,d:1.7,r:.8,h:9,y:2.4,nivel:y0})}for(const z of [-2,2])for(const x of [-8.6,8.6]){f(c,x,TZ+z,2.4,N);k.solido(x,TZ+z,{w:1.7,d:1.7,r:.8,h:9,y:2.4,nivel:y0})}
    const frontao=new T.Shape();frontao.moveTo(-11,0);frontao.lineTo(11,0);frontao.lineTo(0,4.4);const telha=new T.ExtrudeGeometry(frontao,{depth:15.6,bevelEnabled:false}).translate(0,0,-7.8);f(junta([[caixa(21.6,1.0,15.2,marmore),em(0,0,0)],[caixa(21.8,.28,15.4,OURO,85),em(0,1.0,0)],[forma(telha,0xdc7a4a),em(0,1.26,0)],[forma(new T.ShapeGeometry(frontao),marmore).clone(),em(0,1.30,-7.86,PI,[.93,.88,1])],[argola(1.15,.16,OURO,85,28),em(0,2.95,-7.95)],[bola(.72,L,255,14),em(0,2.95,-7.9,0,[1,1,.4])],...[-1,0,1].map(s=>[bola(.5,OURO,85,10),em(s*10.9,s?1.9:5.9,-7.4)])]),0,TZ,11.3,N);k.solido(0,TZ,{w:21.6,d:15.2,h:2,y:11.3,nivel:y0});k.solido(0,TZ,{w:11,d:15.2,h:3.6,y:13,nivel:y0})
    f(junta([[caixa(6.4,1.4,5,0xdcd2bc),em()],[caixa(5.6,.5,4.2,marmore),em(0,1.4,0)]]),0,TZ+2.4,2.4,N);k.solido(0,TZ+2.4,{w:6.2,d:4.8,h:1.8,y:2.4,nivel:y0});f(estatua('capivara',OURO,85,3.0),0,TZ+2.6,4.3,{...N,g:180});k.luz(0,TZ-3,6.5,24,[1.1,.80,.42],y0);for(const s of [-1,1]){f(junta([[tora(.5,.3,1.5,OURO,85,10),em()],[tora(.3,.7,.5,OURO,85,12),em(0,1.5,0)],[forma(new T.ConeGeometry(.46,1.5,9),0xffb04a,255),em(0,2.6,0)],[forma(new T.ConeGeometry(.24,.9,8),0xfff0a0,255),em(0,2.5,0)]]),s*5.2,TZ-8.2,2.4-.55,N);k.halo(s*5.2,TZ-8.2,4.6,3,0xffa84a,y0)}
    // Houses: white, with round roofs of glazed blue, and lights in the windows.
    const casa=(w,d,h,t,torre)=>{const l=[[caixa(w,h,d,marmore),em()],[caixa(w+.5,.35,d+.5,0xdcd2bc),em(0,h,0)],[forma(new T.SphereGeometry(min(w,d)*.42,20,10,0,PI*2,0,PI/2),t,60),em(0,h+.3,0)],[tora(.10,.05,1.1,OURO,85,6),em(0,h+.3+min(w,d)*.41,0)],[bola(.2,OURO,85,8),em(0,h+1.45+min(w,d)*.41,0)],[forma(new T.CylinderGeometry(.85,.85,.3,14,1,false,0,PI).rotateX(PI/2).rotateZ(PI/2),0x24506a),em(0,1.9,d/2+.02)],[caixa(1.7,1.9,.3,0x24506a),em(0,0,d/2)]];for(const s of [-1,1]){l.push([caixa(.8,1.1,.2,0xffe08a,255),em(s*w*.31,h*.48,d/2+.02)],[caixa(.2,1.1,.8,0xffe08a,255),em(s*(w/2+.02),h*.48,0)],[caixa(1.1,.14,.4,OURO,85),em(s*w*.31,h*.48-.2,d/2+.1)])}if(torre)l.push([tora(1.5,1.2,h+6,0xe8e0cc,0,14),em(w/2,0,-d/2)],[tora(1.8,1.8,.4,OURO,85,14),em(w/2,h+6,-d/2)],[forma(new T.ConeGeometry(1.7,3.2,14),t,60),em(w/2,h+8,-d/2)],[bola(.24,L,255,8),em(w/2,h+9.9,-d/2)]);return junta(l)}
    const casas=[[-33,-22,7,6,4.6,azul,0],[-22,-38,6,6,5.4,0x3fc0b0,1],[33,-22,7,6,4.6,0x3fc0b0,0],[22,-38,6,6,5.4,azul,1],[-42,2,6,7,5,0xe87a5a,1],[42,2,6,7,5,0xe8a04a,1],[-34,26,7,6,4.4,0x3fc0b0,0],[34,26,7,6,4.4,azul,0],[-24,46,5,5,6,0xe8a04a,0],[24,46,5,5,6,0xe87a5a,0]];for(const [x,z,w,d,h,t,tr] of casas){const g=atan2(-x,-z)*G;f(casa(w,d,h,t,tr),x,z,.2,{...N,g});k.solido(x,z,{w:w+.4,d:d+.4,h:h+.3,y:.2,nivel:y0,g});k.solido(x,z,{w:min(w,d)*.7,d:min(w,d)*.7,r:min(w,d)*.35,h:min(w,d)*.38,y:h+.4,nivel:y0});if(tr){const q=g/G,cx=x+w/2*cos(q)+(-d/2)*sin(q),cz=z-w/2*sin(q)+(-d/2)*cos(q);k.solido(cx,cz,{w:2.8,d:2.8,r:1.4,h:h+7,y:.2,nivel:y0})}}
    // Gardens, fountains, and lamps down the avenue.
    for(const s of [-1,1]){f(junta([[tora(2.6,2.5,.6,marmore,0,20),em()],[tora(2.2,2.2,.06,0x4fe0f0,255,20),em(0,.55,0)],[tora(.5,.3,1.3,0xdcd2bc,0,10),em()],[tora(.3,1.0,.3,marmore,0,14),em(0,1.3,0)],[estatua('peixinho',OURO,85,2.4),em(0,2.4,0,0,1,-.7)]]),s*14,-26,.2,N);k.solido(s*14,-26,{w:5.2,d:5.2,r:2.6,h:.6,y:.2,nivel:y0});for(const z of [-54,-45,-36,-27,28]){f(poste(4.2,0xffe0a0),s*6,z,.2,N);k.halo(s*6,z,4.6,2.4,0xffd98a,y0)}}
    for(let i=0;i<34;i++){const w=r()*6.283,d=29+r()*28,x=sin(w)*d,z=cos(w)*d;if(abs(x)<8||casas.some(c=>hypot(c[0]-x,c[1]-z)<6.5)||abs(z-TZ)<12&&abs(x)<16)continue;k.peca(['galhada','galhadaB','mesa','leque','tubos','anemona','capimMar'][i%7],x,z,r()*360,1.1+r()*1.5,.16+y0-k.altura(x,z),{solido:false,tom:rgb(vivos[i%vivos.length])})}
    // The gate, and what is left outside of what was larger once.
    for(const s of [-1,1]){f(junta([[tora(2.0,1.5,11,marmore,0,14),em()],[tora(2.2,2.2,.5,OURO,85,14),em(0,11,0)],[forma(new T.ConeGeometry(1.9,3.4,14),azul,60),em(0,13.2,0)],[bola(.3,L,255,8),em(0,15,0)],[tora(2.3,2.3,1,0xdcd2bc,0,14),em()]]),s*8.4,-R,0,N);k.solido(s*8.4,-R,{w:3.6,d:3.6,r:1.8,h:14,nivel:y0});k.halo(s*8.4,-R,15,5,0x7ff0ff,y0)}f(junta([[forma(new T.TorusGeometry(7.2,.7,10,32,PI),marmore),em(0,0,0)],[forma(new T.TorusGeometry(7.2,.24,8,32,PI),OURO,85),em(0,0,-.62)]]),0,-R,8.2,N)
    for(let i=0;i<30;i++){const w=i/30*PI*2+r()*.12,d=70+r()*24,x=sin(w)*d,z=cos(w)*d;if(abs(x)<11&&z<0)continue;k.peca(['colunaQ','colunaB','bloco','colunaQ','bloco'][i%5],x,z,r()*360,.9+r()*.9,-.3,{tomba:i%5===2?0:(r()-.5)*16,vira:(r()-.5)*16,tom:rgb(PEDRA)})}
    for(const [x,z,g,t] of [[-80,-14,70,1.25],[76,30,250,1.1],[-52,78,140,1.0]]){const q=coluna(9,.95);f(q,x,z,.85*t,{g,t,tomba:86});k.solido(x,z,{w:2.2,d:2.2,r:1.1,h:1.8})}
    // The avenue goes on, out to the foot of the wall.
    for(const z of [-68,-78,-88,-98])for(const s of [-1,1]){f(z%20?poste(4.2,L):coluna(5.4,.55,{quebrada:.8}),s*6.4,z,-.1);if(z%20)k.halo(s*6.4,z,4.4,3,L)}
    k.gente('flamingo',-4,-9,180,{quem:'realeza',nome:'Princesa Marola',nivel:y0,y:.2,falas:['Visita! Visita de verdade! Papai, vem ver, elas têm perna!','Essa bolha é de ar puro, colhido lá em cima. Pode tirar o capacete, se quiser.'],missoes:true})
    k.gente('sapo',0,TZ-6.6,180,{quem:'rei',nome:'Rei Girinão III',nivel:y0,y:2.4,falas:['Eu sou o Rei Girinão Terceiro. O Primeiro era meu avô. O Segundo, ninguém sabe.','Admirem a Grande Capivara! Ela boiou por aqui há três mil anos e ficou todo mundo calmo.'],missoes:true})
    k.gente('panda',15,-13,300,{quem:'panda',nome:'Sábio Cascudo',nivel:y0,y:.2,falas:['Li todos os livros da biblioteca. Estavam molhados, mas li.','Dizem que a cidade afundou porque alguém deixou a torneira aberta.']})
    k.gente('abelha',6.8,-52,170,{quem:'guarda',nome:'Guarda Ferroada',nivel:y0,y:.2,ato:'acena',falas:['Alto lá! Quem nada aí? Ah, é você. Pode entrar.','O Polvão mora na fossa, logo ali atrás. Não acorda ele, viu? Ele já acordou.']})
  },
  // It went down with all its gold.
  naufragio(k){
    const {r}=k;k.peca('navio',0,0,34,1,-1.2,{tomba:-7,vira:13,solido:false,tom:[1,1,1]});k.solido(0,0,{w:10.5,d:27,h:7.4,g:34});k.solido(5.4,8.2,{w:10,d:9,h:12.5,g:34});k.solido(-1.4,-2,{w:1.2,d:1.2,r:.6,h:28})
    for(let i=0;i<9;i++){const w=r()*6.283,d=17+r()*17;k.peca(i%3?'canhao':'bote',cos(w)*d,sin(w)*d,r()*360,.9+r()*.3,-.2,{tomba:(r()-.5)*36,vira:(r()-.5)*30})}for(let i=0;i<14;i++){const w=r()*6.283,d=14+r()*24;k.peca(['tambores','caixa','caixas','caixaB'][i%4],cos(w)*d,sin(w)*d,r()*360,.5+r()*.4,-.2,{tomba:(r()-.5)*50,vira:(r()-.5)*40,tom:k.rgb(0x9a7a5a)})}
    for(let i=0;i<16;i++){const w=r()*6.283,d=13+r()*22;k.peca(['galhada','leque','tubos','anemona'][i%4],cos(w)*d,sin(w)*d,r()*360,.9+r()*1.4,-.05,{solido:false,tom:k.rgb(vivos[i%vivos.length])})}
    k.halo(0,0,9,20,0xff9a4a);k.luz(-15,6,3.4,20,[1.0,.62,.30]);k.guarda({piranha:3,baiacu:2},-4,-12,{raio:11,perto:46})
  },
  // A yard of the robots' like any other, but for the water, and what they let into it.
  estaleiro(k){MONTA.quartel(k);k.luz(0,0,9,44,[1.0,.42,.26]);k.halo(0,0,8,9,0xff6a4a);for(let i=0;i<8;i++){const w=i/8*PI*2+.4;k.halo(sin(w)*29.4,cos(w)*29.4,2.6,2.6,0xff5a3a)}for(const [x,z] of [[-17,-17],[17,-17],[-17,17],[17,17]])k.halo(x,z,3,2.2,0xffa04a)},
  // Bones, and stones set in a ring by eight arms at once.
  fossa(k){
    const {forma:f,r}=k;for(let i=0;i<15;i++){const w=i/15*PI*2,d=34+r()*7;k.peca('rocha'+(1+i%3),cos(w)*d,sin(w)*d,r()*360,1.8+r()*2.6,-1,{tom:k.rgb(0x8f86b4)})}
    for(let i=0;i<22;i++){const w=r()*6.283,d=8+r()*26;k.peca(i%3?'luzinhas':'chifre',cos(w)*d,sin(w)*d,r()*360,1+r()*1.4,-.1,{solido:false,tom:k.rgb([0xff7ae0,0xb07aff,0x5ff0ff][i%3])})}
    // A garden of its own: everybody has something they are proud of.
    for(let i=0;i<8;i++){const w=i/8*PI*2;f(junta([[tora(1.2,1.1,.4,0x6a6488,0,12),em()],[bola(.5,[0xff8ad8,0xffd23f,0x7ff0ff,0xb0ff8a][i%4],170,12),em(0,.75,0)]]),sin(w)*15,cos(w)*15)}
    k.halo(0,0,6,46,0x5a2470);k.luz(0,0,9,52,[1.25,.72,1.35]);k.guarda({piranha:2,choque:3},0,0,{raio:16,perto:48})
  }
})
void vara;void sqrt
