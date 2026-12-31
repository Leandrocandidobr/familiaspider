// The cadets of Porto Estrela: a corner of the deck that is theirs, what they
// say, and where one of them hides. Who they are is in player/people; how they
// stand and move there is in cadetes.js.
import * as T from 'three'
import {caixa,tora,bola,argola,forma,em,junta} from './feitio.js'

const {sin,cos,PI}=Math
// The middle of it, between two of the painted ways (porto.js).
export const CLUBE={x:38,z:-40,r:8}
// `em`: where each stands, from the middle of the corner, and which way (degrees, 0 to the south).
export const CADETES={
  noah:{nome:'Noah',em:[-3.1,1.5,-50],cor:'#2fc4d8',falas:['Valeu por me buscar! Lá na cápsula só tinha biscoito espacial.','Quer ir pra Lua? Eu piloto. Quer dizer... você pilota e eu aviso onde tem cratera.','Sabia que daqui dá pra ver a sua casa? Tá bem pequenininha, mas dá.']},
  jeremy:{nome:'Jeremy',em:[1.9,3.0,-20],cor:'#7ed957',falas:['Eu conheço cada cantinho desse porto. Cada um!','O foguete ali atrás sou eu que tô montando. Falta só... tudo.','Aposto que você não me acha.']}
}
// Where he hides: [x, z] on the deck, or on top of what stands there (`em`: how high its floor is); and what he lets out.
export const CANTOS=[
  {id:'planeta',x:1.9,z:-31.6,em:.80,dica:'Tem um planeta rodando em cima da minha cabeça!'},
  {id:'pastel',x:-51.8,z:13.4,em:.22,dica:'Que cheirinho bom de pastel...'},
  {id:'oficina',x:37.4,z:20.2,dica:'Eca, encostei na graxa!'},
  {id:'comando',x:3.5,z:48.5,dica:'Psiu! A Comandante não pode saber que eu tô aqui.'},
  {id:'capivara',x:8.4,z:-107,dica:'Tem uma capivara gigante me olhando!'},
  {id:'carga',x:64.6,z:-29.4,dica:'Essas caixas são ótimas pra se esconder.'},
  {id:'deposito',x:-61,z:-36.4,dica:'Aqui tá cheio de caixa. Será que tem lanche?'},
  {id:'mato',x:22.6,z:-22.6,dica:'Achei mato no espaço. Mato!'}
]
export const QUANTOS=4,PERTO=2.7
// How near one is, in words: metres, what is said, how warm it is from 0 to 1.
const GRAUS=[[8,'Tá FERVENDO!',1],[17,'Tá quente!',.78],[32,'Tá morno...',.54],[55,'Tá frio.',.30],[1e9,'Tá gelado!',.08]]
export const calor=d=>GRAUS.find(([m])=>d<m)

// Hide and seek, with nothing drawn: he hides, he is looked for, he is found, and off he goes to somewhere else.
export function esconde({cantos=CANTOS,quantos=QUANTOS,sorte=Math.random}={}){
  const fila=[...cantos];for(let i=fila.length-1;i>0;i--){const j=Math.floor(sorte()*(i+1));[fila[i],fila[j]]=[fila[j],fila[i]]}
  // (Never first in the one farthest off, for the ones who are still learning where things are.)
  if(fila[0].id==='capivara')fila.push(fila.shift())
  const s={fase:'conta',t:0,n:0,total:quantos,canto:fila[0],d:1e9,grau:GRAUS.at(-1),dica:false,mostra:false}
  // Where he goes from here.
  s.depois=()=>fila[s.n%fila.length]
  // Tells what has just happened: 'esconde', 'risada', 'dica', 'mostra', 'achou', 'fim'.
  s.passo=(dt,eu,onde)=>{
    s.t+=dt;if(s.fase==='conta'){if(s.t<3.2)return null;s.fase='procura';s.t=0;s.ri=5;return 'esconde'}
    if(s.fase==='achou'){if(s.t<2.6)return null;if(s.n>=s.total){s.fase='fim';return 'fim'}s.canto=s.depois();s.fase='procura';s.t=0;s.ri=6;s.dica=s.mostra=false;return 'esconde'}
    if(s.fase!=='procura')return null
    s.d=eu?Math.hypot(eu.x-onde.x,eu.z-onde.z,(eu.y-onde.y)*1.2):1e9;s.grau=calor(s.d)
    if(s.d<PERTO){s.fase='achou';s.t=0;s.n++;return 'achou'}
    if(!s.dica&&s.t>16){s.dica=true;return 'dica'}
    // Nobody is left looking for ever.
    if(!s.mostra&&s.t>55){s.mostra=true;return 'mostra'}
    if((s.ri-=dt)<0){s.ri=s.d<26?3.4:6.5;return 'risada'}
    return null
  }
  return s
}

// The corner itself: a round rug with a star, a tent, a rocket he is putting together, something to look at the Earth with.
export function clube(k,placa){
  const {x:X,z:Z}=CLUBE,{forma:f}=k,AZUL=0x17697a,LARANJA=0xff8a2b,VERDE=0x2f9e58,OURO=0xffc62e,CREME=0xf5f2e8,ESCURO=0x23304a,ACO=0x5a6478
  const estrela=(r,q,cor,b=0)=>forma(new T.ShapeGeometry(new T.Shape(Array.from({length:10},(_,i)=>{const w=i*PI/5,a=i%2?q:r;return new T.Vector2(sin(w)*a,cos(w)*a)}))).rotateX(-PI/2),cor,b)
  f(junta([[forma(new T.CircleGeometry(6.2,44).rotateX(-PI/2),AZUL),em()],[forma(new T.RingGeometry(5.5,5.9,44).rotateX(-PI/2),OURO),em(0,.012,0)],[estrela(4.4,2.0,CREME),em(0,.016,0)],[estrela(3.5,1.6,LARANJA),em(0,.022,0)],...[0,1,2,3,4].map(i=>{const w=(i+.5)/5*PI*2;return [estrela(.62,.27,OURO),em(sin(w)*4.5,.018,cos(w)*4.5,w)]})]),X,Z,.045,{g:135})
  // The tent: two colours, gore by gore, with its door towards the square.
  const lona=[];for(let i=0;i<10;i++){const de=i*PI/5;if(i===9||i===0)continue;lona.push([forma(new T.ConeGeometry(2.9,3.6,2,1,true,de,PI/5).translate(0,1.8,0),i%2?LARANJA:CREME),em()])}
  f(junta([...lona,[forma(new T.CircleGeometry(2.8,28).rotateX(-PI/2),0x8a5ad0),em(0,.05,0)],[tora(.05,.04,1.2,ACO,60,6),em(0,3.4,0)],[forma(new T.ConeGeometry(.30,.8,3).rotateZ(-PI/2),OURO),em(.40,4.35,0)],[bola(.5,0xffe6a8,255,10),em(0,1.9,-.3,0,.36)],[caixa(.9,.34,.6,VERDE),em(-1.3,.05,-.9,.4)],[bola(.32,0xff5a7a,0,12),em(1.2,.34,-1.0)]]),X+5.2,Z-5.4,.0,{g:-45});k.solido(X+5.9,Z-6.1,{w:3.6,d:3.6,r:1.8,h:2.2})
  // The rocket, as far as he has got: a fin still leans on it, and a bucket of paint.
  const aleta=()=>forma(new T.ExtrudeGeometry(new T.Shape([[0,1.25],[.34,.80],[.98,-.10],[.98,-.92],[.62,-.60],[0,-.05]].map(p=>new T.Vector2(...p))),{depth:.12,bevelEnabled:false}).translate(0,0,-.06).rotateY(-PI/2),VERDE,20)
  f(junta([[tora(.62,.62,2.3,CREME,24,20),em(0,.9,0)],[forma(new T.ConeGeometry(.62,1.25,20),LARANJA,24),em(0,3.82,0)],[argola(.63,.07,VERDE,20,24),em(0,2.7,0,0,1,PI/2)],[argola(.30,.07,ACO,60,18),em(0,2.25,.58)],[bola(.27,0x6ff0ff,150,14),em(0,2.25,.50,0,[1,1,.5])],[tora(.34,.50,.42,ACO,70,16),em(0,.52,0)],...[0,1,2].map(i=>{const w=i*PI*2/3+.5;return [aleta(),em(sin(w)*.50,.95,cos(w)*.50,w)]}),[aleta(),em(1.22,.55,1.02,.9,1,-.35,.30)],[tora(.24,.20,.38,ACO,40,12),em(-1.15,0,.95)],[tora(.20,.20,.02,OURO,60,12),em(-1.15,.38,.95)]]),X+6.2,Z+2.2,.0,{g:-60});k.solido(X+6.2,Z+2.2,{w:1.7,d:1.7,r:.85,h:4})
  // The glass, on its three legs, turned to the Earth; and two bags to sit on.
  f(junta([...[0,1,2].map(i=>{const w=i*PI*2/3;return [tora(.045,.04,1.5,ACO,60,6),em(sin(w)*.34,0,cos(w)*.34,w,1,-.24)]}),[tora(.17,.12,1.35,ESCURO,50,14),em(0,1.42,-.45,0,1,.95)],[tora(.19,.19,.12,OURO,60,14),em(0,2.14,.55,0,1,.95)]]),X-5.4,Z-2.4,0,{g:200});k.solido(X-5.4,Z-2.4,{w:.9,d:.9,r:.45,h:1.8})
  for(const [x,z,c] of [[-4.6,3.6,VERDE],[3.9,5.2,LARANJA]]){f(bola(.78,c,0,16),X+x,Z+z,.30,{t:1});k.solido(X+x,Z+z,{w:1.2,d:1.2,r:.6,h:.7})}
  if(placa){const o=placa('CLUBE DOS CADETES',{larg:10.5,brilho:'#2fc4d8'}),[a,b]=k.onde(X+4.4,Z-4.6);o.position.set(a,k.altura(X,Z)+6.3,b);o.rotation.y=-PI/4;k.malha(o)}
  k.halo(X+5.2,Z-5.4,2.0,4,0xffc070);k.luz(X,Z,4.2,12,[1,.84,.62])
}
