// What there is in each of the worlds: its places and who is in them, what
// grows, who bites, and what there is to do.
import {MUNDOS} from './mundos.js'
import {caixa,tora,bola,argola,cristal,forma,em,junta} from './feitio.js'
import * as T from 'three'

const {sin,cos,PI}=Math
// --- How each kind of place is put together (vila.js has the words for it) -----------------
export const MONTA={
  // The base of the family, up on the moon.
  baseLua(k){
    const {peca:p,forma:f}=k
    p('pouso',0,-38,0,2.1,-3.3);p('pouso',-36,-34,0,1.6,-2.4);p('pouso',36,-34,0,1.6,-2.4)
    k.pouso(0,-38,{r:10.4,y:1.11,meu:true});k.pouso(-36,-34,{r:8,y:.96});k.pouso(36,-34,{r:8,y:.96})
    p('estufa',0,30,180);p('modulo',-15,26,150);p('moduloB',15,26,205);p('moduloC',-27,15,110);p('garagem',29,12,250);p('tunel',-7.6,28.6,8,.62);p('tunel',7.6,28.6,-8,.62)
    p('deposito',-36,-2,95);p('depositoB',40,-6,-80);p('jipe',21,3,205);p('caminhao',25,-3,250)
    p('modulolunar',-15,-12,20);p('broca',44,26,15);p('torreAlta',-46,28,10,1.25);p('telhado',-46,28,40,.8,10.1);p('torreBaixa',46,-26,0)
    for(let i=0;i<4;i++){p('painel',-40+i*4.6,42,200,1.15);p('painel',-40+i*4.6,47,200,1.15)}
    for(const [x,z,g] of [[-12,-22,0],[12,-22,90],[-22,4,30],[18,14,80],[0,14,0],[-26,-20,0],[26,-20,0]])p('poste',x,z,g,1.25)
    p('caixas',-8,8,14,.55);p('caixa',-5.4,9.4,40,.6);p('tambores',9,9,10,.8);p('tamboresB',11,7.4,70,.8);p('caixaB',17,-16,20,.7);p('tamboresC',-18,-17,0,.9)
    k.teleporte(11,-9)
    // The flag of the base, that no wind moves.
    f(tora(.09,.07,7,0xd8dce8,70),0,0,0);f(caixa(.12,1.7,2.7,0xe23a34),0,0,5.2,{});f(caixa(.16,.44,2.7,0xfff3dc),0,0,5.83);f(bola(.2,0xffd23f,85),0,0,7.05)
    k.ponto('praca',0,6);k.ponto('mastro',0,0)
    k.gente('abelha',3.2,4,200,{quem:'abelha',nome:'Comandante Abelha',falas:['Bem-vindo à Base Lunar! Aqui a gravidade é fraquinha: um pulo teu vira voo.','Olha pro céu: aquela bolona azul é a nossa Terra.'],missoes:true})
    k.gente('sapo',18,-1,120,{quem:'sapo',nome:'Sapo Mecânico',falas:['Tô apertando os parafusos do jipe. Na Lua até chave de roda voa!','Se a nave tremer entrando no ar, segura firme que é normal. Quase sempre.']})
    k.gente('flamingo',-5,20,30,{quem:'flamingo',nome:'Flamingo Jardineira',falas:['Na estufa eu planto tomate, alface e saudade de Goiânia.','Já viu os cristais do ninho? Lindos. Os moradores é que são bravos.']})
    k.gente('panda',-22,-22,160,{quem:'panda',nome:'Panda do Radar',falas:['Tem nave chegando toda hora. Fica de olho nas pistas!','Captei um barulho estranho lá na nave caída...']})
  },
  // A nest: crystals all round, and in the middle of them the pods.
  ninho(k){
    const {r}=k
    for(let i=0;i<26;i++){const w=i/26*6.283+r()*.2,d=34+r()*20,t=1.2+r()*2.6;k.peca(i%3?'cristais':'cristal',cos(w)*d,sin(w)*d,r()*360,t,-.3,{tom:k.rgb(i%4===0?0xff8ad8:i%3?0x9f8bff:0x6fd8ff),tomba:(r()-.5)*26})}
    for(let i=0;i<18;i++){const w=r()*6.283,d=9+r()*24;k.peca('cristaisB',cos(w)*d,sin(w)*d,r()*360,.35+r()*.7,-.1,{tom:k.rgb(r()<.5?0x9f8bff:0xff8ad8),solido:false})}
    k.peca('rocha2',-30,14,40,1.6,-.6);k.peca('rocha3',28,-22,10,1.5,-.6);k.peca('arco',0,-42,8,2.1,-3,{solido:false});for(const s of [-1,1])k.solido(s*18.5,-42,{w:6,d:6,r:3,h:14})
    const casulos=k.l.casulos??[[0,0],[-15,9],[13,12],[4,-17]];k.guarda({casulo:1},0,0,{fixos:casulos,ninho:true,perto:78,raio:4})
  },
  // One that did not make it down whole.
  destroco(k){
    const {r}=k;k.peca('capivara',0,0,28,72/k.acha('capivara').tam.z,3.6,{tomba:-9,vira:17,solido:false})
    k.solido(0,0,{w:15,d:58,h:9,g:28,y:-1})
    for(let i=0;i<22;i++){const w=r()*6.283,d=22+r()*26;k.peca(['caixa','caixaB','tambores','tamboresC','caixas','painel'][i%6],cos(w)*d,sin(w)*d,r()*360,.6+r()*.6,-.15,{tomba:(r()-.5)*40,vira:(r()-.5)*40})}
    for(let i=0;i<7;i++){const w=r()*6.283,d=30+r()*24;k.peca('rocha'+(1+i%3),cos(w)*d,sin(w)*d,r()*360,.7+r(),-.5)}
    k.guarda({lata:4,latao:2,zangao:2},0,34,{raio:16,perto:58})
  }
}

// --- The moon ---------------------------------------------------------------------------------
Object.assign(MUNDOS.lua,{
  pedra:0xb4b8cc,centro:[-.822,.067,.566],bicho:[[.80,.74,1],[.62,.86,1],[1,.70,.92]],frase:'Gravidade baixinha e nem um ventinho',poCor:0xc4c8d8,
  fauna:[{b:'coelho',tom:0xf4f2ff,perto:[66,44],chance:.5}],
  mato:[
    {n:['pedra1','pedra2','pedra3'],cela:8,raio:64,chance:.42,k:[.10,.42],pe:.12,inclina:.9,tons:[0xb4b8cc,0x989db4,0xd2d5e2]},
    {n:['pedra1','pedra2','pedra3','rocha1'],cela:27,raio:230,chance:.38,k:[.5,1.5],pe:.10,inclina:.8,solido:.82,tons:[0xaeb2c8,0x9298b0,0xc6cad9]},
    {n:['rocha1','rocha2','rocha3'],cela:96,raio:760,chance:.34,k:[1.1,3.6],pe:.10,inclina:.75,solido:.80,tons:[0xa6abc2,0x8b91aa,0xbcc0d2]},
    {n:['cristaisB','cristais'],de:'feitos',cela:34,raio:210,chance:.5,k:[.4,1.7],pe:.05,inclina:.7,solido:.5,moita:240,falha:.42,tons:[0x9f8bff,0x6fd8ff,0xff9ade]}
  ],
  lugares:[
    {id:'base',tipo:'baseLua',nome:'Base Lunar',icone:'casa',cor:'#ffd23f',x:0,z:0,r:72,plano:66,borda:170},
    {id:'ninho',tipo:'ninho',nome:'Ninho dos Lunáticos',icone:'alien',cor:'#c79bff',mal:true,x:430,z:-330,r:60,plano:40,borda:130,sobe:-10,de:['base','mato','feitos']},
    {id:'caida',tipo:'destroco',nome:'Nave caída',icone:'nave',cor:'#ff9a4a',mal:true,x:-420,z:-400,r:62,plano:46,borda:120,de:['base','mato','naves']}
  ],
  missoes:[
    {id:'celulas',nome:'Pulo de gente grande',com:'abelha',icone:'raio',conta:'Junte 6 células de energia flutuando em volta da base. Pule alto!',
      falas:['Caíram seis células de energia aqui em volta. Tão flutuando lá no alto!','Na Lua você pula seis vezes mais. Bora lá pegar?'],
      passos:[{tipo:'junta',de:'base',nome:'Células de energia',tempo:150,itens:[[-14,-2,7],[16,20,9],[-32,24,8],[40,4,8],[-30,-28,7],[22,-32,9]]},{tipo:'volta',a:'abelha',texto:'Volte pra Comandante Abelha'}],fim:['Isso que é pulo! A base tá com luz de sobra.']},
    {id:'ninho',nome:'Faxina no ninho',com:'abelha',icone:'alien',conta:'Quebre os 4 casulos dos Lunáticos e encare o Grandão.',
      falas:['Os Lunáticos fizeram um ninho aqui do lado, cheio de casulo.','Cada casulo solta bicho sem parar. Quebra tudo que eles param!'],
      passos:[{tipo:'quebra',onde:'ninho',nome:'Casulos'},{tipo:'chefe',onde:'ninho',quem:'grandao',k:1.7,hp:46,nome:'Rei Lunático'}],fim:['Limpou geral! Agora a base dorme em paz.']},
    {id:'caida',nome:'O segredo da nave caída',com:'abelha',icone:'nave',conta:'Vença os robôs da nave caída e traga a caixa-preta.',
      falas:['O Panda achou uma nave enorme caída perto daqui. Tá cheia de robô mandado pelo Doutor Sucata.','Passa por eles, pega a caixa-preta e traz pra cá.'],
      passos:[{tipo:'limpa',onde:'caida',nome:'Robôs',quem:{lata:4,latao:3,zangao:2}},{tipo:'chefe',onde:'caida',quem:'parafuso',nome:'Parafuso'},{tipo:'junta',de:'caida',nome:'Caixa-preta',itens:[[0,30,1.2]],peca:'caixa'},{tipo:'volta',a:'abelha',texto:'Leve a caixa-preta pra base'}],fim:['Olha só: a caixa diz que tem base inimiga no espaço. Guarda essa!']},
    {id:'volta',nome:'Volta da Lua',com:'sapo',icone:'nave',conta:'Passe a nave por 12 argolas antes do tempo acabar.',nave:true,
      falas:['Quero ver se você pilota mesmo. Botei doze argolas em volta da base.','Entra na nave, decola e passa em todas. O tempo começa na primeira!'],
      passos:[{tipo:'corre',de:'base',tempo:95,argolas:[[0,-170,40],[150,-300,55],[360,-380,60],[560,-260,80],[620,-20,60],[520,230,50],[280,360,70],[0,400,95],[-260,330,70],[-440,130,50],[-430,-140,60],[-220,-260,45]]}],fim:['Doze de doze! Tá contratado pra piloto da base.']}
  ]
})

// --- The others: what grows there, who lives there ----------------------------------------------
const pedras=(tons,k=1)=>[
  {n:['pedra1','pedra2','pedra3'],cela:11,raio:70,chance:.30,k:[.12*k,.5*k],pe:.12,inclina:1,tons},
  {n:['rocha1','rocha2','rocha3'],cela:74,raio:620,chance:.34,k:[.9*k,3.4*k],pe:.12,inclina:1.1,solido:.80,tons}
]
Object.assign(MUNDOS.fuzue,{
  pedra:0xd0a8e0,centro:[-.85,.321,.417],bicho:[[1,.55,.85],[.55,.95,.85],[1,.85,.4]],frase:'Tudo é colorido, até a grama',poCor:0xf0b8e0,
  fauna:[{b:'capivara',tom:0xb48ad6,perto:[80,-26],chance:.6},{b:'borboleta',perto:[-30,48]},{b:'pernalta',tom:0xe8a0d0,perto:[-190,150]},{b:'arraia',tom:0xc88af4,perto:[40,30]}],
  mato:[
    {n:['capim','blocos','flor'],cela:4.6,raio:36,chance:.60,k:[.5,1.2],pe:.02,inclina:.8,faixa:[1.4,300],balanca:true,moita:60,falha:-.25},
    {n:['cogumelo','caracol','gelatina','samambaia'],de:'mato',cela:15,raio:130,chance:.52,k:[.6,1.6],pe:.04,inclina:.7,faixa:[1.6,340],solido:.4,moita:120,falha:-.1,tons:[0xff7ac0,0xffb04a,0x7ad8ff,0xc98aff]},
    {n:['arco','arcoB'],de:'feitos',cela:260,raio:1300,chance:.42,k:[1.6,4.6],pe:.08,inclina:.6,faixa:[2,400],tons:[0xd08ae0,0xe0a080,0x90b0e0]},
    ...pedras([0xc88ad8,0x9a6ac0,0xe0a8c8])
  ]
})
Object.assign(MUNDOS.mil,{
  pedra:0xc8b898,centro:[-.90411,-.360723,.22905],bicho:[[.45,.85,1],[1,.72,.45],[.6,1,.7]],frase:'Mar pra todo lado e coqueiro na areia',poCor:0xf4e2b0,
  fauna:[{b:'siri',tom:0xff7a4a,perto:[44,92],chance:.7},{b:'arara',perto:[-20,-10]},{b:'peixe',perto:[6,196],chance:.6},{b:'baleia',tom:0x4478b4,chance:.6},{b:'capivara',tom:0xb07a48,nome:'Capivara-de-praia',chance:.3}],
  mato:[
    {n:['capim','samambaia','flor'],cela:3.8,raio:46,chance:.55,k:[.5,1.15],pe:.02,inclina:.8,faixa:[5,400],balanca:true,moita:70,falha:-.2},
    {n:['trancada','polvinho','samambaia'],cela:30,raio:200,chance:.55,k:[1.2,2.6],pe:.03,inclina:.7,faixa:[14,420],solido:.2,moita:260,falha:-.1},
    ...pedras([0xb8a888,0x988a72,0xd8ccb0])
  ]
})
Object.assign(MUNDOS.poeirao,{
  pedra:0xe0a070,centro:[-.768,.635,.089],bicho:[[1,.6,.3],[.95,.4,.35],[1,.85,.5]],frase:'Sol forte, duna alta e cânion fundo',poCor:0xf0c088,
  fauna:[{b:'corcova',tom:0xe0a262,perto:[-24,104],chance:.45},{b:'tatu',tom:0xd09a68,perto:[86,10],chance:.5},{b:'calango',tom:0x6fc08c,chance:.6},{b:'baleia',areia:true,nome:'Baleia-das-dunas',tom:0xd08a52,chance:.7}],
  mato:[
    {n:['espinho','garra'],cela:9,raio:80,chance:.26,k:[.5,1.2],pe:.04,inclina:.8,moita:90,falha:.1},
    {n:['cacto','cactoB'],de:'feitos',cela:24,raio:330,chance:.42,k:[.8,1.7],pe:.03,inclina:.6,solido:.3,moita:260,falha:.05},
    {n:['ossada'],de:'feitos',cela:190,raio:760,chance:.34,k:[.9,2.4],pe:.10,inclina:.5,solido:.4},
    {n:['arcoB','arco'],de:'feitos',cela:340,raio:1500,chance:.46,k:[2,6],pe:.08,inclina:.7,tons:[0xd8804a,0xc0603a,0xe8a060]},
    ...pedras([0xd08048,0xb05a34,0xe8a868],1.2)
  ]
})
Object.assign(MUNDOS.picole,{
  pedra:0xb8dcf0,centro:[-.952,.298,.065],bicho:[[.7,.92,1],[.85,.8,1],[.6,1,.95]],frase:'Frio de rachar, mas é lindo',poCor:0xf2faff,
  fauna:[{b:'pinguim',perto:[76,34],chance:.55},{b:'peludo',tom:0xa8d4f0,perto:[-96,66],chance:.45},{b:'arraia',tom:0x8adcff,nome:'Arraia-do-gelo',perto:[-10,-30]}],
  mato:[
    {n:['cristaisB','cristais'],de:'feitos',cela:26,raio:260,chance:.46,k:[.5,1.8],pe:.05,inclina:.8,solido:.45,moita:200,falha:.1,tons:[0x8fe0ff,0xb8f0ff,0x7ab8ff]},
    {n:['cristal'],de:'feitos',cela:120,raio:900,chance:.42,k:[3,9],pe:.10,inclina:.7,solido:.5,moita:520,falha:.05,tons:[0x7ad0ff,0xa8e8ff]},
    {n:['luminaria','abajur'],cela:44,raio:300,chance:.36,k:[1,2],pe:.03,inclina:.5,solido:.2,moita:300,falha:.05},
    ...pedras([0xb0d8f0,0x88b8e0,0xe8f6ff],1.1)
  ]
})

// --- Woods, grass and snow (floresta.js, relva.js, relevo.js) ---
// floresta: `onda` how wide a wood is, `q` how much of the land has any, `ralo` and `denso` how many
// squares have a tree out of a wood and in it, `alto` between what heights; tipos: how many of each
// (peso), how large (k), and in what colours. relva: `cobre` how much of the ground, `alto` the blade.
Object.assign(MUNDOS.fuzue,{
  floresta:{onda:280,q:.14,ralo:.05,denso:.86,alto:[2.8,380],inclina:.95,cor:0xd873b4,tipos:[
    {n:'copa',peso:3,k:[.75,1.45],tons:[0xff8cc6,0xffa9d6,0xf276b4,0xffbcae]},{n:'larga',peso:1.4,k:[.8,1.5],tons:[0xffb060,0xff9a70,0xffc65a]},
    {n:'chorao',peso:1.2,k:[.8,1.5],tons:[0xc08aff,0xa070f0,0xd8a0ff]},{n:'alta',peso:1.6,k:[.8,1.4],tons:[0x5fe0c8,0x7af0b8,0x48c8d8]},{n:'altaB',peso:1,k:[.8,1.5],alto:[60,400],tons:[0x8f7af0,0x6fb0ff]},
    {n:'pirulito',de:'mato',peso:.35,k:[1.1,2.2],tronco:.3},{n:'polvao',de:'mato',peso:.35,k:[1.1,2.2],tronco:.6},{n:'mola',de:'mato',peso:.35,k:[1.1,2.2],tronco:.3},{n:'cogumelao',de:'feitos',peso:.5,k:[.8,2.2],tronco:.9,tons:[0xff6ab0,0xff9a4a,0x9a6aff,0x4ad0c0]}]},
  relva:{cobre:1.05,de:.6,ate:430,inclina:1.1,alto:[.30,.72],ponta:0x9ff0d0,mistura:.28,flores:[0xffe060,0xff8ad0,0xffffff]},neve:[400,560,0xfff0fa]
})
Object.assign(MUNDOS.mil,{
  floresta:{onda:240,q:.20,ralo:.06,denso:.88,alto:[2.2,560],inclina:1,cor:0x4f9a4c,tipos:[
    {n:'palmeira',de:'feitos',peso:2,k:[.9,1.6],alto:[1.6,15],tronco:.2},{n:'palmeiraB',de:'feitos',peso:2,k:[.9,1.7],alto:[1.6,15],tronco:.2},
    {n:'copa',peso:3,k:[.75,1.5],alto:[8,460],tons:[0x5fae4c,0x74c25a,0x4c9a50,0x8fd05e]},{n:'larga',peso:1.4,k:[.8,1.6],alto:[8,460],tons:[0x6fb84e,0x58a64e]},
    {n:'alta',peso:1.6,k:[.8,1.5],alto:[40,560],tons:[0x3f8f56,0x4fa060,0x66b45c]},{n:'copaB',peso:.45,k:[.8,1.3],alto:[8,300],tons:[0xffd23f,0xff8ac0,0xc080f0,0xffb03f]}]},
  relva:{cobre:1.05,de:3.4,ate:560,inclina:1.1,alto:[.30,.74],ponta:0xc8ee7a,mistura:.34,flores:[0xffe060,0xffffff,0xff7a9a]}
})
Object.assign(MUNDOS.poeirao,{
  floresta:{cela:12,onda:330,q:-.03,ralo:.022,denso:.52,alto:[-80,330],inclina:.62,cor:0xa89a4a,tipos:[
    {n:'acacia',peso:3,k:[.8,1.4],tons:[0xb8b04a,0x9aa84e,0xd0b850]},{n:'acaciaB',peso:2,k:[.8,1.5],tons:[0xe0a84a,0xc8b04c]},{n:'baoba',peso:.55,k:[.9,1.5],tronco:1.3,tons:[0x9ab052,0xb8c060]}]},
  relva:{cobre:.60,de:-90,ate:360,inclina:.7,alto:[.24,.56],ponta:0xf4d684,mistura:.5}
})
Object.assign(MUNDOS.picole,{
  floresta:{onda:290,q:.10,ralo:.035,denso:.82,alto:[-60,420],inclina:.95,cor:0xa8cfe0,tipos:[
    {n:'nevado',peso:3,k:[.75,1.4],tons:[0x4a98a8,0x3f86a0,0x5aa8b0]},{n:'nevadoB',peso:2,k:[.8,1.5],tons:[0x3f7f9a,0x4f94b0]}]},
  relva:{cobre:.34,de:-60,ate:200,inclina:.7,alto:[.16,.40],ponta:0xffffff,mistura:.6}
})

// Rings all the way round a place, `n` of them, near `R` metres off, for the ship.
const volta=(n,R,h,f=0)=>Array.from({length:n},(_,i)=>{const w=f+i/n*PI*2,r=R*(1+.28*sin(i*2.3+f));return [Math.round(sin(w)*r),Math.round(-cos(w)*r),Math.round(h*(1+.45*sin(i*1.7+f*2)))]})
Object.assign(MUNDOS.fuzue,{
  lugares:[
    {id:'feira',tipo:'feira',nome:'Feira do Fuzuê',icone:'bolsa',cor:'#ffd23f',x:0,z:0,r:60,plano:56,borda:140},
    {id:'ninho',tipo:'ninho',nome:'Ninho dos Pulões',icone:'alien',cor:'#ff8ad8',mal:true,x:-430,z:-310,r:60,plano:40,borda:130,sobe:-8,de:['base','mato','feitos']},
    {id:'patio',tipo:'quartel',nome:'Pátio do Sucatão',icone:'robo',cor:'#ff9a4a',mal:true,x:390,z:380,r:62,plano:44,borda:120}
  ],
  missoes:[
    {id:'frutas',nome:'Fuga das frutas',com:'flamingo',icone:'estrela',conta:'As frutas da feira saíram voando. Pegue as 8 antes que sumam!',
      falas:['Ai, minha barraca! Abri o caixote e as frutas saíram voando.','São oito. Elas brilham, não tem como errar. Corre!'],
      passos:[{tipo:'junta',de:'feira',nome:'Frutas voadoras',tempo:140,itens:[[-12,30,3],[26,26,4],[40,-6,5],[-40,-10,4],[-46,24,6],[14,46,4],[0,62,5],[48,34,6]]},{tipo:'volta',a:'flamingo',texto:'Leve as frutas pra Dona Rosa'}],fim:['Todas! Toma um fuzelim de brinde. Só não morde do lado azul.']},
    {id:'ninho',nome:'Confusão no ninho',com:'sapo',icone:'alien',conta:'Quebre os 4 casulos dos Pulões e encare o Pulão-Mor.',
      falas:['Toda noite vem Pulão roubar a feira. Já levaram até a balança!','O ninho é ali no morro. Quebra os casulos que eles sossegam.'],
      passos:[{tipo:'quebra',onde:'ninho',nome:'Casulos'},{tipo:'chefe',onde:'ninho',quem:'grandao',k:1.75,hp:52,nome:'Pulão-Mor'},{tipo:'volta',a:'sapo',texto:'Conte pro Seu Girino'}],fim:['E a balança? Ah, deixa. Tu salvou a feira!']},
    {id:'patio',nome:'Cobrança indevida',com:'abelha',icone:'robo',conta:'Vença os robôs do Pátio do Sucatão e o chefe deles.',
      falas:['O Doutor Sucata mandou robô cobrar taxa de quem passa na feira.','Aqui não tem taxa! Vai lá no pátio deles e explica do teu jeito.'],
      passos:[{tipo:'limpa',onde:'patio',nome:'Robôs',quem:{lata:5,latao:3,zangao:3}},{tipo:'chefe',onde:'patio',quem:'rebite',nome:'Rebite'},{tipo:'volta',a:'abelha',texto:'Volte pra Fiscal Zuzu'}],fim:['Taxa cancelada! Tu é o novo xodó da feira.']},
    {id:'volta',nome:'Volta da feira',com:'panda',icone:'nave',conta:'14 argolas em volta da feira, de nave.',nave:true,
      falas:['Tradição é tradição: quem chega dá uma volta por cima da feira.','São catorze argolas. Eu cronometro!'],
      passos:[{tipo:'corre',de:'feira',tempo:105,argolas:volta(14,460,60,.2)}],fim:['Que voo! Ganhou desconto no freio.']}
  ]
})
Object.assign(MUNDOS.mil,{
  lugares:[
    {id:'vila',tipo:'palafita',nome:'Vila do Coqueiral',icone:'casa',cor:'#ffd23f',x:0,z:0,r:58,plano:44,borda:104},
    {id:'ninho',tipo:'ninho',nome:'Ninho do Morro',icone:'alien',cor:'#7ff0ff',mal:true,x:-430,z:-240,r:60,plano:40,borda:120,sobe:-8,de:['base','mato','feitos']},
    {id:'posto',tipo:'quartel',nome:'Posto do Sucatão',icone:'robo',cor:'#ff9a4a',mal:true,x:330,z:-330,r:62,plano:44,borda:120}
  ],
  missoes:[
    {id:'perolas',nome:'Pérolas do raso',com:'flamingo',icone:'estrela',conta:'Junte 7 pérolas boiando em volta do píer. Dá pra nadar!',
      falas:['A maré trouxe pérola! Tão boiando em volta do píer.','Nada até lá e me traz sete? Pode usar o jato também.'],
      passos:[{tipo:'junta',de:'vila',nome:'Pérolas',itens:[[9,120,.6],[-10,136,.6],[16,158,.7],[-18,170,.7],[0,196,.8],[30,186,.8],[-34,150,.7]]},{tipo:'volta',a:'flamingo',texto:'Leve as pérolas pra Coral'}],fim:['Lindas! Vou fazer um colar do tamanho do píer.']},
    {id:'ninho',nome:'Barulho no morro',com:'sapo',icone:'alien',conta:'Quebre os 4 casulos do morro e vença o Rei Marola.',
      falas:['Tem um ninho lá no alto do morro. É um barulho que ninguém dorme!','Sobe lá e quebra os casulos, faz esse favor.'],
      passos:[{tipo:'quebra',onde:'ninho',nome:'Casulos'},{tipo:'chefe',onde:'ninho',quem:'grandao',k:1.75,hp:52,nome:'Rei Marola'},{tipo:'volta',a:'sapo',texto:'Conte pro Capitão Brejo'}],fim:['Silêncio... dá até pra ouvir o mar. Obrigado!']},
    {id:'posto',nome:'Limpeza da praia',com:'sapo',icone:'robo',conta:'Tire os robôs do Posto do Sucatão da ilha.',
      falas:['Os robôs do Doutor Sucata montaram um posto na ilha e jogam óleo no mar.','Isso não! Vai lá e desliga todo mundo.'],
      passos:[{tipo:'limpa',onde:'posto',nome:'Robôs',quem:{lata:5,latao:3,zangao:3}},{tipo:'chefe',onde:'posto',quem:'parafuso',nome:'Parafuso'}],fim:['A praia tá limpa. Os peixes mandaram um joinha.']},
    {id:'volta',nome:'Rasante no mar',com:'panda',icone:'nave',conta:'14 argolas baixinhas sobre o mar, de nave.',nave:true,
      falas:['Tu passa de nave e espanta meus peixes. Então pelo menos passa bonito!','Catorze argolas, bem baixinhas.'],
      passos:[{tipo:'corre',de:'vila',tempo:110,argolas:volta(14,520,34,2.6)}],fim:['Bonito demais. Os peixes bateram palma. Barbatana, no caso.']}
  ]
})
Object.assign(MUNDOS.poeirao,{
  lugares:[
    {id:'posto',tipo:'posto',nome:'Posto Poeirão',icone:'casa',cor:'#ffd23f',x:0,z:0,r:60,plano:58,borda:140},
    {id:'ninho',tipo:'ninho',nome:'Toca dos Ferrões',icone:'alien',cor:'#ffb04a',mal:true,x:-440,z:-250,r:60,plano:40,borda:130,sobe:-10,de:['base','mato','feitos']},
    {id:'ferro',tipo:'quartel',nome:'Ferro-velho',icone:'robo',cor:'#ff7a4a',mal:true,x:420,z:310,r:62,plano:44,borda:120}
  ],
  missoes:[
    {id:'agua',nome:'Água no deserto',com:'abelha',icone:'estrela',conta:'Junte 7 gotas de orvalho antes que o sol seque.',
      falas:['De manhã cai orvalho em volta do posto. É a nossa água do dia!','O sol já tá esquentando. Pega as sete gotas, rápido!'],
      passos:[{tipo:'junta',de:'posto',nome:'Gotas de orvalho',tempo:150,itens:[[-52,14,3],[-30,56,4],[26,60,4],[60,20,5],[62,-26,4],[-60,-30,5],[0,84,6]]},{tipo:'volta',a:'abelha',texto:'Leve a água pra Dona Favo'}],fim:['O poço agradece! Hoje tem banho.']},
    {id:'ninho',nome:'A toca',com:'panda',icone:'alien',conta:'Quebre os 4 casulos da toca e vença o Ferrão-Rei.',
      falas:['Os Ferrões abriram uma toca atrás das dunas.','Se deixar, eles tomam o posto. Vai lá e quebra os casulos!'],
      passos:[{tipo:'quebra',onde:'ninho',nome:'Casulos'},{tipo:'chefe',onde:'ninho',quem:'grandao',k:1.8,hp:56,nome:'Ferrão-Rei'},{tipo:'volta',a:'panda',texto:'Volte pro Xerife Poeira'}],fim:['Tô te nomeando xerife-ajudante. Não tem salário, mas tem chapéu.']},
    {id:'ferro',nome:'Ferro-velho',com:'sapo',icone:'robo',conta:'Desmonte os robôs do ferro-velho e o Rebite.',
      falas:['Os robôs tão roubando peça do meu jipe pra se consertar!','Vai no ferro-velho e desmonta todo mundo. Traz minha rebimboca de volta!'],
      passos:[{tipo:'limpa',onde:'ferro',nome:'Robôs',quem:{lata:6,latao:4,zangao:2}},{tipo:'chefe',onde:'ferro',quem:'rebite',nome:'Rebite'},{tipo:'junta',de:'ferro',nome:'Rebimboca',itens:[[0,-14,1.2]],peca:'caixa'},{tipo:'volta',a:'sapo',texto:'Leve a rebimboca pro Mecânico'}],fim:['Minha rebimboca da parafuseta! Agora o jipe voa. Modo de dizer.']},
    {id:'volta',nome:'Rali do ar',com:'panda',icone:'nave',conta:'14 argolas entre as dunas, de nave.',nave:true,
      falas:['Aqui o rali é de nave. Areia no motor é normal.','Catorze argolas entre as dunas. Valendo!'],
      passos:[{tipo:'corre',de:'posto',tempo:105,argolas:volta(14,480,38,1.1)}],fim:['Nem levantou poeira! Mentira, levantou muita.']}
  ]
})
Object.assign(MUNDOS.picole,{
  lugares:[
    {id:'vila',tipo:'iglus',nome:'Vila do Picolé',icone:'casa',cor:'#ffd23f',x:0,z:0,r:60,plano:58,borda:140},
    {id:'ninho',tipo:'ninho',nome:'Covil dos Geladões',icone:'alien',cor:'#9ae8ff',mal:true,x:-400,z:260,r:60,plano:40,borda:130,sobe:-8,de:['base','mato','feitos']},
    {id:'usina',tipo:'quartel',nome:'Usina do Sucatão',icone:'robo',cor:'#ff7a4a',mal:true,x:420,z:-280,r:62,plano:44,borda:120}
  ],
  missoes:[
    {id:'flocos',nome:'Flocos que brilham',com:'panda',icone:'neve',conta:'Junte 7 flocos brilhantes em volta da vila.',
      falas:['O gelo que canta soltou uns flocos brilhantes. Preciso deles pra pesquisa!','São sete. Cuidado pra não espirrar em cima.'],
      passos:[{tipo:'junta',de:'vila',nome:'Flocos',tempo:150,itens:[[-50,20,4],[-22,56,3],[30,54,5],[58,16,4],[60,-30,5],[-58,-28,4],[4,80,6]]},{tipo:'volta',a:'panda',texto:'Leve os flocos pra Doutora Geladinha'}],fim:['Perfeito! Eles cantam em fá sustenido.']},
    {id:'ninho',nome:'Covil gelado',com:'flamingo',icone:'alien',conta:'Quebre os 4 casulos e vença o Geladão.',
      falas:['Os Geladões congelaram a porta da minha casa. Duas vezes!','Vai no covil deles e derrete essa folga.'],
      passos:[{tipo:'quebra',onde:'ninho',nome:'Casulos'},{tipo:'chefe',onde:'ninho',quem:'grandao',k:1.8,hp:56,nome:'Geladão'},{tipo:'volta',a:'flamingo',texto:'Conte pra Rosinha'}],fim:['Vou comemorar com um chá quente. Morno. Tá, frio.']},
    {id:'usina',nome:'Usina de frio',com:'sapo',icone:'robo',conta:'Desligue os robôs da usina e o Parafuso.',
      falas:['Os robôs montaram uma usina que deixa tudo mais frio ainda.','Mais frio! Pra um sapo! Dá um jeito nisso, pelo amor.'],
      passos:[{tipo:'limpa',onde:'usina',nome:'Robôs',quem:{lata:5,latao:4,zangao:3}},{tipo:'chefe',onde:'usina',quem:'parafuso',nome:'Parafuso'}],fim:['Subiu dois graus! Tô quase tirando o cachecol.']},
    {id:'volta',nome:'Slalom no gelo',com:'panda',icone:'nave',conta:'14 argolas entre os cristais, de nave.',nave:true,
      falas:['Preciso medir o vento lá em cima. Passa pelas argolas pra mim?','São catorze. O vento é de graça.'],
      passos:[{tipo:'corre',de:'vila',tempo:105,argolas:volta(14,470,46,.7)}],fim:['Dados ótimos! O vento é frio. Confirmado.']}
  ]
})
