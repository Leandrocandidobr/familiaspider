// The fortress of Doutor Sucata: a rock with a deck of old plates bolted to
// it, a face of tin as tall as a building, and four lamps on long arms that
// keep a skin of light round it all (guerra.js puts them out). Within its
// skin it is a world like the port (estacao.js): one lands, and goes on foot.
import * as T from 'three'
import {MUNDOS} from './mundos.js'
import {MONTA} from './conteudo.js'
import {dado,semente,fbm3} from './ruido.js'
import {caixa,tora,bola,argola,cristal,forma,em,junta} from './feitio.js'
import {placa} from './porto.js'

const {sin,cos,PI,hypot,atan2,round,min,max,floor}=Math,G=180/PI,V=(...a)=>new T.Vector3(...a)
const CIMA=V(-.8742,-.3862,.2942).normalize(),ONDE=V(4.321e6,2.718e6,.038e6),R=190e3
export const PATIO=94,ESCUDO=196
// Where the lamps of the skin stand, at the ends of their arms, and the guns that are for ships.
export const GERADORES=[0,1,2,3].map(i=>{const w=i*PI/2+PI/4;return [sin(w)*222,26,cos(w)*222]})
export const TORRES=[0,1,2,3,4,5].map(i=>{const w=i*PI/3+PI/6;return [sin(w)*(PATIO-3),2.2,cos(w)*(PATIO-3)]})

const FERRO=0x5a5566,ESCURO=0x2b2734,FERRUGEM=0x8a4a32,CLARO=0x8d8799,ROXO=0x8a3fd0,VERMELHO=0xff4a3a,LARANJA=0xff8a2a,PEDRA=[0x54435f,0x64506c,0x453650,0x735c74]
const faixa=(r0,r1,cor,b=0,{de=0,ate=PI*2,l=48}={})=>forma(new T.RingGeometry(r0,r1,l,1,de,ate-de).rotateX(-PI/2),cor,b)
const viga=(a,b,r,cor,l=6,brilho=30,r1=r)=>{const d=V(...b).sub(V(...a)),h=d.length();return [forma(new T.CylinderGeometry(r1,r,h,l,1).translate(0,h/2,0),cor,brilho),new T.Matrix4().compose(V(...a),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,1,1))]}
let feito=null
export function geoForte(){
  if(feito)return feito;const l=[],E=PATIO,r=dado(semente('forte')),tons=[0x57525f,0x625a66,0x4d4855,0x6b5a58,0x745848]
  // The rock, all faces and dents, cut flat at the top.
  {const g=new T.IcosahedronGeometry(1,7),p=g.attributes.position,a=V();for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).normalize();const h=1+.30*fbm3(a.x*1.6+4,a.y*1.6,a.z*1.6,71,3)+.10*fbm3(a.x*5,a.y*5,a.z*5+9,17,2);p.setXYZ(i,a.x*138*h,min(-2.4,a.y*82*h-74),a.z*138*h)}g.computeVertexNormals();const c=new Uint8Array(p.count);l.push([forma(g,(x,y,z)=>PEDRA[floor((fbm3(x*.018,y*.022,z*.018,5,2)*.5+.5)*3.99)]),em()]);void c}
  // Plates, no two alike, with the glow of the furnace between some of them.
  l.push([faixa(0,E+1.5,ESCURO,0,{l:60}),em(0,-.04,0)]);const A=[0,9,18,27,37,48,60,72,83,E+1.4]
  for(let i=0;i<A.length-1;i++){const r0=A[i]+(i?.14:0),r1=A[i+1]-.14,n=i?round(PI*2*r1/(8+i*.6)):1;for(let j=0;j<n;j++){const f=n>1?.14/r1:0,k=r();if(k<.03)continue;l.push([faixa(r0,r1,k>.90?FERRUGEM:tons[floor(r()*tons.length)],0,{de:j/n*PI*2+f,ate:(j+1)/n*PI*2-f,l:n>1?3:24}),em(0,k>.8?.035:0,0)])}}
  l.push([faixa(26.6,27.2,VERMELHO,255,{l:64}),em(0,.05,0)],[faixa(82.7,83.3,VERMELHO,255,{l:96}),em(0,.05,0)],[forma(new T.CylinderGeometry(E+1.5,E-2,6,48,1,true),FERRO,30),em(0,-3,0)],[forma(new T.CylinderGeometry(E+1.8,E+1.8,.8,48,1,true),VERMELHO,255),em(0,-2.4,0)],[forma(new T.CylinderGeometry(E-2,70,10,40,1,true),ESCURO,30),em(0,-11,0)])
  // A wall that was put together out of whatever there was, open where the ships come in.
  for(let i=0;i<36;i++){const w=i/36*PI*2,x=sin(w)*E,z=cos(w)*E,h=3.2+2.6*r();l.push([caixa(15.8,h,1.3,[FERRO,FERRUGEM,CLARO,0x4a4456][floor(r()*4)],36),em(x,-.2,z,w,1,(r()-.5)*.10)]);if(i%2)l.push([tora(.7,.45,h+3+3*r(),ESCURO,60,6),em(sin(w+.087)*E,0,cos(w+.087)*E)]);if(i%4===1)l.push([bola(.6,VERMELHO,255,8),em(sin(w+.087)*E,h+4.6,cos(w+.087)*E)])}
  // Claws, that close over it from without.
  for(let i=0;i<8;i++){const w=i*PI/4+PI/8;let a=[sin(w)*96,-10,cos(w)*96];for(const [R1,y,k,k1] of [[136,8,5.2,4.4],[158,44,4.4,3.2],[156,82,3.2,1.9],[138,112,1.9,.3]]){const b=[sin(w)*R1,y,cos(w)*R1];l.push(viga(a,b,k,i%2?FERRO:0x4d4660,7,40,k1),[bola(k1*1.25,FERRUGEM,40,8),em(...b)]);a=b}l.push([bola(1.5,VERMELHO,255,8),em(...a)])}
  // The arms of the four lamps.
  for(const [x,y,z] of GERADORES){const w=atan2(x,z),d=hypot(x,z);for(const s of [-1,1])for(const e of [-1,1])l.push(viga([sin(w)*(E-4)+cos(w)*s*3.4,-6+e*2.4,cos(w)*(E-4)-sin(w)*s*3.4],[sin(w)*(d-6)+cos(w)*s*2.2,y-13+e*1.6,cos(w)*(d-6)-sin(w)*s*2.2],.75,CLARO));for(let k=0;k<7;k++){const t0=k/7,t1=(k+1)/7,q=t=>[(E-4)+(d-6-E+4)*t,-6+(y-13+6)*t],[p0,y0]=q(t0),[p1,y1]=q(t1);l.push(viga([sin(w)*p0+cos(w)*3,y0,cos(w)*p0-sin(w)*3],[sin(w)*p1-cos(w)*3,y1,cos(w)*p1+sin(w)*3],.4,FERRUGEM,5))}l.push([tora(6.4,4.4,8,FERRO,40,8),em(x,y-16,z)],[tora(4.6,5.6,2.2,ROXO,40,8),em(x,y-8.6,z)]);for(let j=0;j<4;j++){const q=w+j*PI/2+PI/4;l.push(viga([x+sin(q)*5,y-8,z+cos(q)*5],[x+sin(q)*8.4,y+4,z+cos(q)*8.4],.7,ESCURO,6,50,.35))}}
  // The face: brow, eyes that glow, and teeth, with the furnace behind them.
  {const Z=-78,q=(w,h,d,c,b,x,y,z,g=0,rx=0,rz=0)=>l.push([caixa(w,h,d,c,b),em(x,y,Z+z,g,1,rx,rz)]);q(46,26,24,FERRO,34,0,0,0);q(40,16,22,0x6a6478,34,0,26,0);q(48,5,27,FERRUGEM,30,0,40,1);q(30,7,18,FERRO,34,0,45,0);q(50,6,4,ROXO,40,0,34.2,12.6,0,.18);for(const s of [-1,1]){q(9,30,20,ESCURO,40,s*26,0,-1,0,0,s*.05);q(7,18,16,CLARO,60,s*31,8,0);l.push([forma(new T.CylinderGeometry(6,6,4,20).rotateX(PI/2),ESCURO,60),em(s*10.5,28.6,Z+12.4)],[forma(new T.CylinderGeometry(4.6,4.6,1,20).rotateX(PI/2),VERMELHO,255),em(s*10.5,28.6,Z+14.8)],[forma(new T.CylinderGeometry(1.6,1.6,1,14).rotateX(PI/2),0xffe6a8,255),em(s*9.4,29.4,Z+15.4)]);l.push(viga([s*17,48,Z],[s*25,66,Z-3],1.6,FERRO,7,40,.9),viga([s*25,66,Z-3],[s*20,80,Z-1],.9,FERRUGEM,7,40,.3),[bola(1.7,VERMELHO,255,10),em(s*20,81,Z-1)]);l.push([forma(new T.TorusGeometry(5,1.3,8,18),CLARO,60),em(s*36.4,17,Z,PI/2)])}
    q(33,13,3,0x1a1420,0,0,4,11.4);q(31,11,1,LARANJA,255,0,5,12.6);for(let i=0;i<8;i++){q(3.1,5.4,2.2,CLARO,60,-14.6+i*4.17,11.4,13.4);q(3.1,5.0,2.2,0x9a93a8,60,-13+i*4.17,4.0,13.4)}for(let i=0;i<5;i++)q(2.4,3,1.2,0x3a3444,50,-9+i*4.5,47,9);for(let i=0;i<26;i++){const x=(r()-.5)*44,y=r()*24;if(Math.abs(x)<17&&y<18)continue;q(3+4*r(),2+3*r(),1,[FERRUGEM,CLARO,0x4a4456][floor(r()*3)],36,x,y,11.9,0,0,(r()-.5)*.12)}
    // Its stacks, and its great dish.
    for(const [x,h,k] of [[-13,18,2.4],[0,24,3],[13,15,2.2]])l.push([tora(k,k*.86,h,ESCURO,40,10),em(x,50,Z-6)],[argola(k*1.02,.5,LARANJA,255,18),em(x,50+h,Z-6,0,1,PI/2)])}
  return feito=junta(l)
}

MUNDOS.forte={id:'forte',nome:'Fortaleza do Sucata',cara:'lua',sem:73,R,pos:ONDE.clone().addScaledVector(CIMA,-R).toArray(),centro:CIMA.toArray(),onde:ONDE.toArray(),estacao:true,mal:true,vista:3.4e6,g:.9,relevo:1,ar:null,pedra:0x8d8799,poCor:0xb8a8b0,frase:'Derrube os quatro geradores do escudo!',
  pal:[0x54435f,0x64506c,0x735c74,0x54435f,0x64506c,0x8d8799,0x453650,0xff8a2a],lim:[.30,.52,.55,.78],molda:(x,z)=>hypot(x,z)<PATIO+1.8?0:-2600,mato:[],fauna:[],bicho:[[1,1,1],[1,1,1],[1,1,1]],
  lugares:[{id:'forte',tipo:'forte',nome:'Fortaleza',icone:'chefe',cor:'#ff5a4a',x:0,z:0,r:PATIO-2,plano:PATIO-4,borda:PATIO-3,mal:true,de:['base']}],
  casco:geoForte,raio:PATIO+1.5,passam:0,perfil:[[0,PATIO+2],[-6,PATIO+2],[-16,100],[-34,132],[-74,150],[-110,128],[-146,70],[-166,10]],aneis:[],bolas:[],torres:[[0,-78,30,-1,64]],
  // Once in, and the lamps out (guerra.js): this is what is left to do.
  missoes:[{id:'nucleo',nome:'Dentro da Fortaleza',com:'ninguem',icone:'chefe',passos:[{tipo:'limpa',onde:'forte',longe:88,nome:'Robôs',quem:{lata:5,latao:3,zangao:3}},{tipo:'chefe',onde:'forte',longe:88,quem:'sucatao',nome:'Sucatão',ajuda:'lata'},{tipo:'junta',de:'forte',nome:'Núcleo do escudo',itens:[[0,-30,2.4]]},{tipo:'foge',tempo:75,texto:'Vai explodir! Corra pra nave e decole!'}]}]}

Object.assign(MONTA,{
  forte(k){
    const {peca:p,forma:f}=k,C=[0x8a3fd0,0xff5a3a,0xffb52e]
    for(const [x,z,t] of [[0,70,2.1],[-52,46,1.7],[52,46,1.7]]){p('pouso',x,z,0,t,-1.55*t);k.pouso(x,z,{r:5*t,y:t*.53,meu:!x,sai:atan2(x,z)});for(const s of [-1,1]){const w=atan2(x,z)+s*.17,d=hypot(x,z);f(tora(.12,.09,1.6,ACO_,60,6),sin(w)*d,cos(w)*d);f(bola(.32,0xff5a4a,255,8),sin(w)*d,cos(w)*d,1.7)}}
    for(let i=0;i<36;i++){const w=i/36*PI*2;k.solido(sin(w)*PATIO,cos(w)*PATIO,{w:17,d:1.4,h:4.6,g:w*G})}k.solido(0,-78,{w:46,d:24,h:42});for(const s of [-1,1])k.solido(s*27,-79,{w:10,d:20,h:30})
    // What keeps it going, behind glass: the thing they came for.
    f(junta([[tora(5.2,4.4,1.5,FERRO,40,10),em()],[tora(3.4,3.4,.4,LARANJA,255,20),em(0,1.5,0)],[argola(4.9,.22,VERMELHO,255,32),em(0,1.55,0,0,1,PI/2)],...[0,1,2,3].map(i=>[tora(.45,.3,7,ESCURO,60,8),em(sin(i*PI/2+.78)*3.7,1.2,cos(i*PI/2+.78)*3.7)]),[argola(3.9,.34,CLARO,60,24),em(0,8.1,0,0,1,PI/2)]]),0,-30);k.solido(0,-30,{w:10.4,d:10.4,r:5.2,h:1.6})
    // Heaps of what he took from everybody.
    const r=k.r;for(const [x,z,n] of [[-30,-22,5],[32,-18,5],[-66,4,6],[66,6,6],[-24,30,3],[26,32,3]])for(let i=0;i<n;i++)p(['caixa','caixaB','tambores','tamboresC','caixas','caixa'][i%6],x+(r()-.5)*11,z+(r()-.5)*11,r()*360,.6+r()*.6);p('deposito',-58,-36,60,1.1);p('broca',60,-38,20,1.2);p('torreAlta',-36,56,10,1);p('garagem',72,-10,270,1.1);p('caminhao',-70,22,40)
    for(const [x,z,g] of [[-14,46,0],[14,46,90],[-40,-6,30],[40,-4,80]])p('poste',x,z,g,1.25)
    for(const [t,x,z,y,g,la,co] of [['PROIBIDO ENTRAR',0,-64.6,20.4,0,24,'#ff5a3a'],['SUCATA S.A.',-52,28,5.4,24,10,'#ff9a3a']]){const o=placa(t,{larg:la,brilho:co}),[a,b]=k.onde(x,z);o.position.set(a,k.altura(x,z)+y,b);o.rotation.y=g*PI/180;k.malha(o)}
    k.guarda({torre:1},0,10,{fixos:[[-30,14],[30,14],[-22,-44],[22,-44]],perto:70});k.guarda({lata:4,latao:2,zangao:2},0,24,{raio:13,perto:44})
    k.halo(0,-30,5,16,0xff8a3a);k.halo(0,-62,11,30,0xff7a2a);k.halo(-10.5,-62,29,17,0xff4a3a);k.halo(10.5,-62,29,17,0xff4a3a);k.luz(0,-30,4.5,17,[1.1,.62,.3]);k.luz(0,-60,9,24,[1.1,.55,.28]);k.luz(0,60,5,16,[1,.4,.36])
  }
})
const ACO_=0x6a6478
