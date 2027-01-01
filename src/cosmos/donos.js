// João Reis and Magna, of the Nação Profética: the Porto Estrela is theirs. He
// mends ships and she sells them, side by side under one roof by the square
// (porto.js). Their bodies are fetched as the cadets' are (cadetes.js); what
// they sell is in mundo/lojas.js.
import * as T from 'three'
import {caixa,tora,bola,argola,junta,em} from './feitio.js'
import {pinta} from '../game/alianca/logos.js'

const {sin,cos,PI}=Math,BRANCO=0xe8ecf4,ACO=0x5a6478,ESCURO=0x241c3a,LARANJA=0xff8a5a,VERDE=0x7ce8c8,OURO=0xf2c53d,VERMELHO=0xc21a2c
// The middle of the shop, and which way it looks: at the tower.
export const LOJA={x:-33,z:-33,g:45}
const s_=sin(LOJA.g*PI/180),c_=cos(LOJA.g*PI/180)
// From the shop's own floor, u along it and v out of its front, to the deck.
export const noChao=(u,v)=>[LOJA.x+u*c_+v*s_,LOJA.z-u*s_+v*c_]
export const DONOS={
  joao:{nome:'João Reis',em:[6.2,3.1],vira:45,loja:'reis',nomeLoja:'Oficina do João Reis',vende:'Kits, combustível e naves',falas:['Aqui é a oficina do porto! Trouxe a nave pra revisão ou só veio ver a graxa?','Motor bom é que nem café: tem que esquentar sem queimar.','Eu e a Magna tocamos esse porto inteiro. Ela vende e eu faço voar.','Barulhinho na nave é normal. Silêncio é que é preocupante!']},
  magna:{nome:'Magna',em:[-4.6,3.5],vira:45,loja:'porto',nomeLoja:'Loja da Magna',vende:'Naves, kits, combustível, roupas e mais',falas:['Bem-vindo ao Porto Estrela! Aqui você chega a pé e sai voando.','Gostou dessa? Fica linda em você. Eu digo isso pra todo mundo, mas em você é verdade.','Traz a sua nave velha que eu aceito na troca. Até arranhada!','O João diz que tá pronto em cinco minutos. Eu já puxei a cadeira.']}
}
// What they ask for. They go at the end of the port's own (porto.js).
export const MISSOES=[
  {id:'testedrive',nome:'Teste do motor novo',com:'joao',icone:'correr',vale:4,conta:'Dez argolas com a nave, antes do motor esfriar.',falas:['Acabei de montar um motor novo na tua nave. Parafuso sobrou, mas isso é detalhe!','Dá uma volta nas dez argolas bem ligeiro. Se cair alguma peça, lembra onde foi.'],passos:[{tipo:'corre',de:'porto',raio:18,tempo:46,fora:'Entre na nave e decole',argolas:[[-130,-130,24],[-220,-40,58],[-200,90,96],[-90,190,70],[60,230,20],[190,150,-36],[250,10,-70],[180,-130,-30],[60,-220,26],[-60,-180,64]]}],fim:['Voltou inteira! A nave, digo. Você também, que bom.']},
  {id:'parafusos',nome:'Cadê minhas peças?',com:'joao',icone:'bolsa',vale:4,conta:'Junte as nove caixas de peças pelo porto.',falas:['Abri nove caixas de peça e a gravidade tirou folga. Foi peça pra todo lado!','Usa a mochila a jato e junta pra mim? Sem elas eu não fecho a nave do cliente.'],passos:[{tipo:'junta',de:'porto',nome:'Peças',peca:'caixa',itens:[[-20,-58,10],[-64,-20,13],[-76,24,8],[-14,62,15],[34,70,9],[70,26,13],[74,-22,10],[30,-62,14],[0,-16,20]]},{tipo:'volta',a:'joao',texto:'Leve as peças pro João Reis'}],fim:['Nove! Agora fecha. Se sobrar alguma, eu finjo que é de enfeite.']},
  {id:'entrega',nome:'Entrega da Magna',com:'magna',icone:'nave',espaco:true,vale:5,conta:'Escolte o cargueiro cheio de naves novas até o salto.',falas:['Vendi três naves de uma vez! O cargueiro já tá saindo com elas.','Só que pirata tem faro pra nave com cheiro de nova. Vai do lado dele e não deixa ninguém encostar!'],passos:[{tipo:'voa'},{tipo:'escolta',nomeNave:'Pedido Especial',casco:'cargueiro',cores:'feira',rumo:[-.62,.08,.78],longe:3700,v:44,ondas:[[.08,{ferrao:3}],[.34,{cacador:3}],[.62,{martelao:1,ferrao:3}],[.82,{cacador:2,martelao:1}]]}],fim:['Entregue, sem um arranhão! Cliente feliz volta. E traz o cunhado.']},
  {id:'calote',nome:'O calote dos piratas',com:'magna',icone:'escudo',espaco:true,vale:5,conta:'Três turmas de piratas levaram naves sem pagar. Derrube todas.',falas:['O Doutor Sucata mandou buscar umas naves "pra testar". Testou e não devolveu!','Aqui ninguém leva sem pagar. Vai lá e cobra por mim. Com juros!'],passos:[{tipo:'voa'},{tipo:'ondas',nome:'Caloteiros',ondas:[{ferrao:4},{cacador:3,ferrao:1},{martelao:2,cacador:2}]}],fim:['Conta paga! Você leva jeito pra cobrança.']}
]
// A ship on show, small, all of plain shapes.
const navinha=(c,d)=>[[bola(.42,c,10,12),em(0,0,0,0,[.8,.55,2.2])],[bola(.2,0x7fe8ff,120,10),em(0,.16,.30,0,[1,.7,1.3])],[caixa(1.7,.07,.55,d,10),em(0,-.04,-.25)],[caixa(.07,.42,.4,d,10),em(0,.05,-.62)],[tora(.12,.10,.35,0xffd890,200,10),em(0,0,-.92,0,1,-PI/2)]]
function bandeira(alto=2.4){
  const c=document.createElement('canvas');c.width=256;c.height=340;const x=c.getContext('2d');x.fillStyle='#c21a2c';x.beginPath();x.moveTo(0,0);x.lineTo(256,0);x.lineTo(256,270);x.lineTo(128,340);x.lineTo(0,270);x.fill();x.strokeStyle='#f2c53d';x.lineWidth=12;x.stroke();pinta(x,'nacao',128,138,200)
  const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=4;const o=new T.Mesh(new T.PlaneGeometry(alto*.753,alto),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,toneMapped:false}));o.userData.solto=true;return o
}
export function lojaDosReis(k,placa){
  const {forma:f}=k,{x:X,z:Z,g}=LOJA,l=[],P=(geo,u,y,v,giro=0,t=1,rx=0)=>l.push([geo,em(u,y,v,giro,t,rx)])
  // The floor, the back, the roof on its posts, and the line of light round it.
  P(caixa(21,.16,9.4,0x6b7690),0,0,0);P(caixa(21.2,.10,.16,OURO,200),0,.10,4.7);P(caixa(20.6,5.0,.3,0x3a4560),0,.1,-4.4);for(const s of [-1,1])P(caixa(.3,5.0,4.6,0x3a4560),s*10.2,.1,-2.2)
  for(const u of [-10,-.1,10])P(tora(.16,.14,5.3,BRANCO,30,8),u,.1,4.2);P(caixa(21.6,.26,10.2,BRANCO,20),0,5.3,.1);for(let i=0;i<14;i++){const c=i%2?0xfff3dc:i<7?LARANJA:VERDE;P(caixa(1.52,.07,1.9,c),-10.0+i*1.54,5.05,5.9,0,1,.28);P(caixa(1.52,.42,.07,c),-10.0+i*1.54,4.42,6.78)}
  P(caixa(9.6,1.5,.3,ESCURO),-5.1,5.75,4.9);P(caixa(9.6,1.5,.3,ESCURO),5.1,5.75,4.9);for(let i=0;i<9;i++)P(bola(.12,0xffe6a8,255,8),-9.4+i*2.35,4.95,4.5)
  // --- Hers: a counter, ships on stands, a wall of things in boxes ---
  P(caixa(5.2,1.0,1.0,LARANJA,10),-4.9,.1,1.9);P(caixa(5.5,.10,1.25,0xfff3dc),-4.9,1.1,1.9);P(caixa(.8,.5,.5,0x2b3044,20),-6.4,1.2,1.9);P(caixa(.6,.34,.06,0x7fe8ff,200),-6.4,1.28,2.17)
  const C=[0xff5a7a,0xffc23a,0x5fc8ff,0x62d79a,0xc08aff];for(const y of [1.3,2.3,3.3]){P(caixa(8.6,.08,.6,ACO),-5.3,y,-3.95);for(let i=0;i<10;i++)P(i%3?caixa(.5,.34+.16*(i%2),.42,C[(i+y*3|0)%5],15):bola(.24,C[(i+2)%5],30,10),-9.1+i*.84,y+(i%3?.08:.30),-3.95)}
  for(const [u,v,c,d] of [[-8.9,.6,0xe23a34,0xfff3dc],[-1.3,-1.6,0x2f6fe0,0xffc23a]]){P(tora(.55,.42,1.0,ACO,40,14),u,.1,v);P(argola(.5,.04,0x6ff0ff,255,24),u,1.16,v,0,1,PI/2);for(const [q,m] of navinha(c,d))l.push([q,em(u,1.75,v,.6,1.15).multiply(m)])}
  // --- His: a ship with its belly open on the lift, tools on the wall, the engine, drums and the pump ---
  for(const s of [-1,1])P(caixa(.34,1.9,.34,0xffc23a),5.0+s*1.5,.1,-.9);P(caixa(3.6,.16,1.2,ACO,40),5.0,1.95,-.9);for(const [q,m] of navinha(0xf4f4f4,VERDE))l.push([q,em(5.0,2.95,-.9,1.35,2.5).multiply(m)]);P(caixa(1.0,.08,.7,0x565d6b),5.4,2.20,.10,0,1,.9)
  P(caixa(5.4,2.0,.08,0x8a5a36),5.2,2.3,-4.2);for(let i=0;i<9;i++){const u=2.9+i*.56,c=[0xc2cad8,0xff5a4a,0xffc23a][i%3];P(caixa(.09,.75+.25*(i%3),.06,c,25),u,2.75,-4.12);P(i%2?argola(.14,.045,c,25,14):caixa(.34,.14,.07,c,25),u,2.72,-4.12)}
  P(caixa(5.0,.9,.8,0x3f6bb0),5.4,.1,-3.6);P(caixa(5.2,.08,1.0,0xb07a4a),5.4,1.0,-3.6);P(caixa(.7,.36,.4,VERMELHO,10),4.1,1.08,-3.6);P(tora(.28,.28,.5,0x565d6b,30,12),6.6,1.08,-3.6)
  P(tora(.55,.55,1.5,0xffa23a,10,14),8.9,.9,-.4,0,1,PI/2);P(argola(.5,.10,0x9cffe0,120,20),8.9,.9,1.15);P(caixa(1.2,.5,1.3,ACO),8.9,.1,.3);for(const [u,v,c] of [[2.0,-3.2,0x3fb35a],[2.9,-3.4,0x2f6fe0],[2.4,-2.4,0xff8a2b]])P(tora(.36,.36,1.05,c,10,12),u,.1,v)
  // The pump, by the front of it.
  P(caixa(1.0,2.0,.8,VERMELHO,20),9.1,.1,3.4);P(caixa(.7,.5,.06,0x9cffe0,220),9.1,1.35,3.83);P(caixa(1.2,.22,1.0,BRANCO,30),9.1,2.1,3.4);P(argola(.42,.05,0x1b1d25,0,18),9.75,1.2,3.4,PI/2)
  f(junta(l),X,Z,0,{g,nivel:0})
  const solido=(u,v,w,d,h,y=0)=>{const [x,z]=noChao(u,v);k.solido(x,z,{w,d,h,y,g,nivel:0})};solido(0,0,21,9.4,.16);solido(0,-4.4,20.6,.4,5.3);for(const s of [-1,1])solido(s*10.2,-2.2,.4,4.6,5.3);solido(0,.1,21.6,10.2,.3,5.3);solido(-4.9,1.9,5.4,1.2,1.2);solido(5,-.9,3.8,1.6,4);solido(5.4,-3.6,5.2,1,1.1);solido(9,.2,1.3,1.8,1.6);solido(9.1,3.4,1.2,1,2.3);solido(-8.9,.6,1.1,1.1,2.1);solido(-1.3,-1.6,1.1,1.1,2.1);for(const u of [-10,-.1,10])solido(u,4.2,.4,.4,5.3)
  const escreve=(t,u,y,v,larg,cor)=>{const o=placa(t,{larg,alto:larg*.17,brilho:cor}),[a,b]=k.onde(...noChao(u,v));o.position.set(a,y,b);o.rotation.y=g*PI/180;k.malha(o)};escreve('NAVES DA MAGNA',-5.1,6.52,5.10,8.9,'#ff8a5a');escreve('OFICINA JOÃO REIS',5.1,6.52,5.10,8.9,'#3fc7b0')
  for(const u of [-10.6,10.6]){const o=bandeira(2.6),[a,b]=k.onde(...noChao(u,4.5));o.position.set(a,3.5,b);o.rotation.y=g*PI/180;k.malha(o)}
  for(const [id,d] of Object.entries(DONOS)){const [x,z]=noChao(...d.em);k.gente('cadete',x,z,d.vira,{quem:id,nome:d.nome,falas:d.falas,loja:d.loja,nomeLoja:d.nomeLoja,vende:d.vende,nivel:.16})}
  const [lx,lz]=noChao(0,1.4);k.luz(lx,lz,3.8,15,[1,.86,.66])
}
