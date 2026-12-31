// Where people live on the far worlds, put together in the words of vila.js:
// the market of Fuzuê, the village on stilts of Mil Ilhas, the post in the
// middle of Poeirão, the igloos of Picolé; and what is no place to be, the
// nests and the yards of the robots.
import * as T from 'three'
import {MONTA} from './conteudo.js'
import {caixa,tora,bola,argola,cristal,forma,em,junta} from './feitio.js'

const {sin,cos,PI,abs,hypot,atan2}=Math,G=180/PI
const meia=(r,cor,b=0,l=22)=>forma(new T.SphereGeometry(r,l,10,0,PI*2,0,PI/2),cor,b)
// A roof of cloth, its strips of two colours, sagging a little; and what stands under it.
export const tolda=(L,P,h,a,b)=>{const l=[],n=8;for(let i=0;i<n;i++){const g=new T.BoxGeometry(L/n,.06,P,1,1,4),p=g.attributes.position;for(let k=0;k<p.count;k++){const z=p.getZ(k)/P;p.setY(k,p.getY(k)-z*.55-.16*(1-4*z*z))}g.computeVertexNormals();l.push([forma(g,i%2?a:b),em((i+.5)/n*L-L/2,h,0)]);l.push([forma(new T.CylinderGeometry(L/n/2,L/n/2,.05,10,1,false,0,PI).rotateX(PI/2),i%2?a:b),em((i+.5)/n*L-L/2,h-.30,P/2,0,[1,1,1],0,PI/2+PI/2)])}return junta(l)}
export const barraca=(a,b,bens)=>{const l=[[tolda(4.4,3.2,2.9,a,b),em()]];for(const x of [-2,2])for(const z of [-1.4,1.4])l.push([tora(.07,.07,z>0?2.55:3.1,0x6d4a34,0,8),em(x,0,z)]);l.push([caixa(4.2,.95,1,0x8a5c3c),em(0,0,.8)],[caixa(4.5,.12,1.2,0xc08a58),em(0,.95,.8)]);let i=0;for(const c of bens)for(let k=0;k<4;k++){const x=-1.75+i*.24,s=.13+.05*((i*7)%3);l.push([i%5===4?caixa(.26,.3,.26,c):bola(s,c,i%7===3?170:0,8),em(x,1.07+(i%5===4?0:s),.62+.32*((i*5)%2))]);i++}return junta(l)}
const lanternas=(L,n,cai,cores)=>{const l=[];for(let i=0;i<=n;i++){const t=i/n,y=-cai*(1-(2*t-1)**2);l.push([bola(.15,cores[i%cores.length],255,8),em((t-.5)*L,y-.16,0)]);if(i<n){const u=(i+1)/n,y2=-cai*(1-(2*u-1)**2),d=hypot(L/n,y2-y);l.push([forma(new T.CylinderGeometry(.018,.018,d,4),0x3a2a4a),em(((t+u)/2-.5)*L,(y+y2)/2,0,0,1,0,PI/2+atan2(y2-y,L/n))])}}return junta(l)}
const mastro=(h,cor)=>junta([[tora(.13,.09,h,cor,0,10),em()],[bola(.22,0xffd23f,255,12),em(0,h+.1,0)],[tora(.34,.30,.35,0x5a4a6a,0,12),em()]])
// Pads for whoever comes and goes, and the way home: as at every place.
export function porto(k,lista){lista.forEach(([x,z,t=1.6],i)=>{k.peca('pouso',x,z,0,t,-1.55*t);k.pouso(x,z,{r:5*t,y:t*.53,meu:!i})})}

Object.assign(MONTA,{
  feira(k){
    const {forma:f}=k,C=[0xff5a7a,0xffb52e,0x3fc7b0,0x8f6bff,0xff7ad0,0x4fa8ff],bens=[0xff5a4a,0xffd23f,0x62d86a,0xb07aff,0xff9a3a,0x5fd8ff]
    porto(k,[[0,-46,2.1],[-34,-42],[34,-42]]);k.teleporte(12,-15,0xff9ae0)
    // The square: a fountain with a crystal that never stops shining.
    f(tora(3.6,3.3,.55,0xc8a0e8,20,24),0,0);k.solido(0,0,{w:7,d:7,r:3.5,h:.6});f(tora(2.9,2.9,.1,0x4fe0f0,255,24),0,0,.5);f(tora(1.0,.7,1.2,0xe0c0f8,20,12),0,0,.4);f(cristal(.62,3.4,0xff8ae8,255),0,0,1.4);for(let i=0;i<5;i++)f(cristal(.28,1.5,0x9af0ff,255),cos(i*1.257)*.7,sin(i*1.257)*.7,1.3,{vira:cos(i*1.257)*-24,tomba:sin(i*1.257)*24})
    for(let i=0;i<8;i++){const w=i/8*PI*2+.39,x=sin(w)*21,z=cos(w)*21,g=w*G+180;if(i===3||i===4)continue;f(barraca(C[i%6],0xfff3dc,[bens[i%6],bens[(i+2)%6],bens[(i+4)%6],bens[(i+1)%6]]),x,z,0,{g});k.solido(x-sin(w)*.8,z-cos(w)*.8,{w:4.4,d:1.2,h:1.1,g});k.solido(x,z,{w:4.6,d:3.3,h:.12,y:2.72,g})}
    // Round tents, and posts with lamps from one to the next.
    for(const [x,z,a,b] of [[-36,8,0xff5a7a,0xffd23f],[36,6,0x3fc7b0,0xfff3dc],[-22,36,0x8f6bff,0xffb0e0],[24,36,0xffa02e,0xfff3dc]]){const l=[];for(let i=0;i<12;i++){const g=new T.ConeGeometry(5.6,3.6,3,1,true,i*PI/6,PI/6);l.push([forma(g,i%2?a:b),em(0,5.1,0)]);l.push([forma(new T.CylinderGeometry(4.7,5.0,3.4,3,1,true,i*PI/6,PI/6),i%2?b:a),em(0,1.7,0)])}l.push([bola(.4,0xffd23f,255,12),em(0,7.1,0)],[caixa(1.9,2.4,.3,0x3a2048),em(0,0,4.6)]);f(junta(l),x,z,0,{g:atan2(-x,-z)*G});k.solido(x,z,{w:10,d:10,r:5,h:4.6})}
    const P=8;for(let i=0;i<P;i++){const w=i/P*PI*2,x=sin(w)*14.5,z=cos(w)*14.5;f(mastro(5.2,0x7a4a9a),x,z);k.solido(x,z,{w:.7,d:.7,r:.35,h:5.2});const q=(i+.5)/P*PI*2,R=14.5*cos(PI/P),L=2*14.5*sin(PI/P);f(lanternas(L,9,1.1,[0xffd23f,0xff7ad0,0x7ff0ff]),sin(q)*R,cos(q)*R,5.15,{g:q*G})}
    // The gate, from the pads.
    for(const s of [-1,1]){f(tora(.9,.7,6.4,0xd080e8,0,12),s*5.4,-27);k.solido(s*5.4,-27,{w:1.6,d:1.6,r:.8,h:6.4})}f(forma(new T.TorusGeometry(5.4,.62,10,28,PI),0xffb52e),0,-27,6.3);f(forma(new T.TorusGeometry(5.4,.2,8,28,PI),0x9af0ff,255),0,-27.55,6.3);f(caixa(6.4,1.5,.5,0x3a2048),0,-27,8.6);for(let i=0;i<5;i++)f(caixa(.7,.8,.2,C[i],255),-2.2+i*1.1,-27.32,8.95)
    k.gente('flamingo',3.5,16.5,180,{quem:'flamingo',nome:'Dona Rosa',falas:['Moço, moça, leva um fuzelim! Tá fresquinho, colhi de cabeça pra baixo.','Aqui a gente aceita estrela, troco e abraço.']})
    k.gente('sapo',-17.5,8,70,{quem:'sapo',nome:'Seu Girino',falas:['Freguês novo! De que planeta tu é?','O pessoal do ninho anda roubando a feira. Uma vergonha.']})
    k.gente('panda',17,9,290,{quem:'panda',nome:'Mestre Bambu',falas:['Já deu a volta de argola em cima da feira? É a tradição.','Tenho peça de nave usada. Quase sem fogo.']})
    k.gente('abelha',-6,-20,20,{quem:'abelha',nome:'Fiscal Zuzu',falas:['Bem-vindo ao Fuzuê, a maior feira do lado de cá do sol!'],ato:'acena'})
  },
  palafita(k){
    const {forma:f}=k,palha=0xe0b45a,madeira=0xa8744a,escura=0x7a5234
    porto(k,[[0,-44,2.1],[-34,-38],[34,-36]]);k.teleporte(-11,-14,0x7ff0ff)
    const cabana=(cor,t=1)=>{const l=[];for(const x of [-2.6,2.6])for(const z of [-2.6,2.6])l.push([tora(.17,.15,1.5,escura,0,8),em(x,0,z)]);for(let i=0;i<7;i++)l.push([caixa(.94,.14,7.2,i%2?madeira:0xb88256),em(-3.0+i*1.0,1.42,0)]);l.push([tora(2.7,2.6,2.5,cor,0,16),em(0,1.55,-.4)],[forma(new T.ConeGeometry(4.0,2.6,14),palha),em(0,5.2,-.4)],[forma(new T.ConeGeometry(4.35,.9,14,1,true),0xc89a44),em(0,4.35,-.4)],[caixa(1.25,1.9,.3,0x3f2a1c),em(0,1.55,2.1)],[bola(.2,0xffd98a,255,10),em(1.1,3.1,2.4)]);for(const s of [-1,1])l.push([caixa(.9,.9,.25,0x9fe8ff,170),em(s*1.75,2.5,1.65,s*.72)]);for(let i=0;i<4;i++)l.push([caixa(1.8,.12,.42,madeira),em(0,.2+i*.33,4.9-i*.42)]);return junta(l)}
    for(const [x,z,c,g] of [[-20,10,0x4fc3b8,120],[20,12,0xff8a6a,235],[-26,-10,0xffd06a,80],[27,-9,0x7ab8ff,285],[0,30,0xf7a0c0,180]]){f(cabana(c),x,z,0,{g});k.solido(x,z,{w:7,d:7.2,h:.16,y:1.42,g});k.solido(x,z,{w:5.2,d:5.2,r:2.65,h:2.6,y:1.55});k.solido(x,z,{w:7.4,d:7.4,r:3.7,h:1.2,y:4.2})}
    // The fire everyone sits round.
    for(let i=0;i<9;i++){const w=i*.698;f(bola(.42,0x8a7a6a,0,8),sin(w)*1.6,cos(w)*1.6,.1)}for(let i=0;i<4;i++)f(tora(.14,.12,1.7,escura,0,7),sin(i*1.57)*.5,cos(i*1.57)*.5,.1,{tomba:cos(i*1.57)*-50,vira:sin(i*1.57)*50});f(forma(new T.ConeGeometry(.7,1.7,9),0xffa53a,255),0,0,1.0);f(forma(new T.ConeGeometry(.38,1.1,8),0xfff0a0,255),0,0,1.0)
    for(const [x,z,g] of [[-5,3,60],[5,3,300],[0,-6,0]]){f(tora(.42,.42,3.4,madeira,0,10),x,z,.45,{g,vira:90})}
    for(const [x,z] of [[-9,18],[9,18],[-14,-22],[14,-22],[-34,2],[34,2],[-7,60],[7,60]]){f(tora(.12,.10,2.8,escura,0,8),x,z);f(forma(new T.ConeGeometry(.24,.7,8),0xffa53a,255),x,z,3.1)}
    // The pier, out over the water, just above it.
    const L=112;for(let i=0;i<L/1.05;i++)f(caixa(4.4,.14,.92,i%3?madeira:0xb88256),0,72+i*1.05,1.5,{nivel:0,g:(i*37%5-2)*.5});for(let z=74;z<72+L;z+=9)for(const s of [-1,1]){f(tora(.2,.17,8.2,escura,0,8),s*2.15,z,-6,{nivel:0});if(z%18<9)f(bola(.17,0xffd98a,255,8),s*2.15,z,2.5,{nivel:0})}k.solido(0,72+L/2,{w:4.6,d:L,h:.5,y:1.14,nivel:0});for(let i=0;i<3;i++)f(caixa(4.4,.16,1.6,madeira),0,67+i*1.6,.55+i*.35,{nivel:0});k.ponto('pier',0,72+L)
    k.gente('sapo',3.6,-3.5,200,{quem:'sapo',nome:'Capitão Brejo',falas:['Cuidado com a maré: aqui ela sobe quando dá vontade.','Já nadei em volta de cada ilha dessas. São mais de mil, perdi a conta no vinte.']})
    k.gente('flamingo',-4,6,140,{quem:'flamingo',nome:'Coral',falas:['As pérolas brilham mais no raso, de tardinha.','Lá em cima do morro tem um ninho. A gente nem dorme com o barulho.']})
    k.gente('panda',1.4,96,180,{quem:'panda',nome:'Pescador Juca',falas:['Tô pescando desde ontem e só veio bota. Astronauta usa bota demais.'],y:1.55,nivel:0})
  },
  posto(k){
    const {peca:p,forma:f}=k,barro=0xd89a5a,claro=0xf0c088,porta=0x6a3a22
    porto(k,[[0,-46,2.1],[-35,-40],[35,-40]]);k.teleporte(13,-13,0xffd27a)
    const domo=(r,h,cor)=>junta([[tora(r,r*.98,h,cor,0,20),em()],[meia(r*.985,claro),em(0,h,0,0,[1,.72,1])],[tora(r*.16,r*.10,r*.5,cor,0,10),em(0,h+r*.66,0)],[caixa(1.5,2.2,.5,porta),em(0,0,r*.96)],[forma(new T.CylinderGeometry(.75,.75,.5,14,1,false,0,PI).rotateX(PI/2).rotateZ(PI/2),porta),em(0,2.2,r*.96)],...[-1,1].map(s=>[bola(.42,0xffd98a,255,12),em(sin(s*.9)*r*.97,h*.62,cos(s*.9)*r*.97,s*.9,[1,1.2,.35])]),...[0,1,2,3,4,5].map(i=>[tora(.09,.09,.9,porta,0,6),em(sin(i*1.047+.5)*r*.9,h*.86,cos(i*1.047+.5)*r*.9,i*1.047+.5,1,PI/2)])])
    for(const [x,z,r,h] of [[-19,12,5.2,3],[19,14,4.6,2.8],[0,29,6.4,3.6],[-30,-4,3.6,2.4],[31,-3,4,2.6],[9,33,3,2.2]]){f(domo(r,h,barro),x,z,0,{g:atan2(-x,-z)*G});k.solido(x,z,{w:r*2,d:r*2,r,h:h+r*.55})}
    // Cloth from wall to wall, for some shade, and the well under it.
    for(const [x,z,g,c] of [[-9,17,30,0xd84a3a],[10,18,-28,0x3f8ab0],[0,8,0,0xf2b04a]])f(tolda(6.4,4.6,3.7,c,0xfff0d0),x,z,0,{g});for(const [x,z] of [[-3.2,6],[3.2,6],[-3.2,10.4],[3.2,10.4]])f(tora(.09,.09,3.9,0x7a4a2c,0,8),x,z)
    f(tora(1.6,1.5,1,barro,0,18),0,8);f(tora(1.2,1.2,.1,0x4fd8e8,255,18),0,8,.75);k.solido(0,8,{w:3.2,d:3.2,r:1.6,h:1})
    p('turbina',-42,20,30,1.3);p('turbina',44,24,-20,1.3);p('turbina',-46,34,30,1.1);for(let i=0;i<4;i++)p('painel',36+i*4.6,34,200,1.15);p('torreAlta',28,-22,10,1.1);p('jipe',-12,-20,130);p('tambores',22,-8,10,.8);p('tamboresB',24,-9.6,70,.8);p('caixas',-22,-12,14,.55);p('caixaB',-19,-14,40,.6);for(const [x,z,g] of [[-11,-24,0],[11,-24,90],[-26,24,30],[26,26,80]])p('poste',x,z,g,1.2)
    k.gente('panda',4.5,3,210,{quem:'panda',nome:'Xerife Poeira',falas:['Aqui o sol se põe e ninguém reclama do escuro.','Se ouvir um ferrão batendo, corre. Ou não corre, tu que é herói.']})
    k.gente('sapo',-13,-15,60,{quem:'sapo',nome:'Mecânico Brejeiro',falas:['Esse jipe já rodou o planeta inteiro. Duas vezes, porque se perdeu.','Os robôs do ferro-velho tão montando alguma coisa grande.']})
    k.gente('abelha',-5,14,160,{quem:'abelha',nome:'Dona Favo',falas:['Água fresca do poço! A melhor do deserto. A única, aliás.']})
  },
  iglus(k){
    const {peca:p,forma:f}=k,neve=0xf4fbff,sombra=0xc4e2f4
    porto(k,[[0,-46,2.1],[-35,-40],[35,-40]]);k.teleporte(12,-14,0x9ae8ff)
    const iglu=r=>{const l=[[meia(r,neve,0,24),em()]];for(const y of [.28,.56,.80])l.push([argola(r*cos(Math.asin(y))*1.004,.045,sombra,0,32),em(0,y*r,0,0,1,PI/2)]);l.push([forma(new T.CylinderGeometry(1.35,1.35,2.4,16,1,false).rotateX(PI/2),neve),em(0,.62,r*.98)],[forma(new T.CylinderGeometry(1.02,1.02,.1,16).rotateX(PI/2),0x24405f),em(0,.62,r*.98+1.19)],[forma(new T.TorusGeometry(1.2,.13,8,18),0x9ae8ff,255),em(0,.62,r*.98+1.2)]);for(const s of [-1,1])l.push([bola(.45,0xffd98a,255,12),em(sin(s*1.0)*r*.88,r*.46,cos(s*1.0)*r*.88,0,[.8,.8,.8])]);return junta(l)}
    for(const [x,z,r] of [[-19,10,4.8],[19,12,4.4],[0,28,6],[-30,-6,3.6],[30,-4,3.8]]){f(iglu(r),x,z,-.1,{g:atan2(-x,-z)*G});k.solido(x,z,{w:r*1.9,d:r*1.9,r:r*.95,h:r*.62});k.solido(x,z,{w:r*1.2,d:r*1.2,r:r*.6,h:r*.92})}
    // What the place is called after, as tall as a house.
    f(junta([[tora(.42,.42,3.2,0xe8b878,0,12),em()],[forma(new T.CapsuleGeometry(1.9,4.2,8,22),0xff5a8a),em(0,6.6,0,0,[1,1,.62])],[forma(new T.CapsuleGeometry(1.93,1.0,8,22),0xffe08a),em(0,8.4,0,0,[1,.98,.63])],[forma(new T.CapsuleGeometry(.24,2.6,6,10),0xffa0bc),em(-.72,6.2,1.02)],[forma(new T.CapsuleGeometry(.24,2.6,6,10),0xffa0bc),em(.72,6.2,1.02)]]),0,2);k.solido(0,2,{w:3.6,d:2.4,r:1.8,h:10})
    for(let i=0;i<7;i++){const w=i/7*PI*2;f(tora(.10,.08,2.2,0x5a7a9a,40,8),sin(w)*9,2+cos(w)*9);f(cristal(.28,.9,0x9ae8ff,255),sin(w)*9,2+cos(w)*9,2.1)}
    p('broca',-40,18,20,1);p('estufa',38,24,250);p('depositoB',-38,-22,70);p('caixas',-14,-16,14,.55);p('caixaB',-17,-15,40,.6);p('tambores',18,-10,10,.8);for(const [x,z,g] of [[-11,-24,0],[11,-24,90],[-24,26,30],[26,26,80]])p('poste',x,z,g,1.2)
    k.gente('panda',4.6,-3,205,{quem:'panda',nome:'Doutora Geladinha',falas:['Bem-vindo ao Picolé! Não lambe nada, por favor.','A gente estuda o gelo que brilha. Ele canta de noite.']})
    k.gente('flamingo',-6,-6,120,{quem:'flamingo',nome:'Rosinha das Neves',falas:['Perdi a sensibilidade das asas em agosto e tô ótima.','Os Geladões fizeram um covil logo ali. Folgados!']})
    k.gente('sapo',-10,12,150,{quem:'sapo',nome:'Seu Friorento',falas:['Sapo no gelo, tu já viu? Perdi uma aposta.']})
  },
  // A yard of the robots: walls, guns, lights that go round.
  quartel(k){
    const {forma:f,r}=k,aco=0x5a6072,claro=0x8a92a8;for(let i=0;i<12;i++){if(i===0||i===6)continue;const w=i/12*PI*2,x=sin(w)*30,z=cos(w)*30,g=w*G;f(junta([[caixa(13,3.6,1.1,aco,40),em()],[caixa(13.2,.5,1.5,claro,60),em(0,3.5,0)],[caixa(12,.22,.12,0xff4a3a,255),em(0,2.4,-.58)],...[-1,1].map(s=>[tora(.7,.6,5,0x3a3f50,60,8),em(s*6.6,0,0)])]),x,z,-.3,{g});k.solido(x,z,{w:13.4,d:1.4,h:3.9,g})}
    f(tora(4.6,4.2,1,aco,60,10),0,0);k.solido(0,0,{w:9,d:9,r:4.5,h:1});f(tora(1.4,1.0,6,claro,60,10),0,0,1);f(argola(2.2,.24,0xff4a3a,255,28),0,0,5.2,{tomba:90});f(bola(1.1,0xff6a4a,255,16),0,0,8);k.solido(0,0,{w:2.8,d:2.8,r:1.4,h:6,y:1})
    for(let i=0;i<14;i++){const w=r()*6.283,d=11+r()*14;k.peca(['caixa','caixaB','tambores','tamboresC','caixas'][i%5],cos(w)*d,sin(w)*d,r()*360,.6+r()*.4)}
    k.guarda({torre:1},0,0,{fixos:[[-17,-17],[17,-17],[-17,17],[17,17]],perto:64});k.guarda({lata:3,latao:2,zangao:2},0,14,{raio:12,perto:56})
  }
})
