// The Capivara: the family's great ship, as it is within. A bridge with the
// whole of space before it, a room to live in, the engines, and three ladders
// to three guns. It is walked about in on a spot of its own, far from
// everything (AQUI); what is seen through its windows is where the ship is
// (bordo.js). Nose at -z, as from without.
import * as T from 'three'
import {MONTA} from './conteudo.js'
import {dado,semente} from './ruido.js'
import {caixa,tora,bola,argola,forma,em,junta} from './feitio.js'
import {placa,luzDeMapa} from './porto.js'

const {sin,cos,PI,round,abs}=Math,G=180/PI
export const AQUI=[20000,0,0],LARGO=9,ALTO=6.4,DE=-27,ATE=23
// Where one sits down to do something, and what: on the floor of it, metres.
export const LUGARES={
  piloto:{nome:'Pilotar',curto:'Piloto',icone:'nave',em:[0,.3,-20.4],r:1.9},
  esquerda:{nome:'Canhão da esquerda',curto:'Canhão esquerdo',icone:'raio',em:[-7.2,0,1.2],r:1.5},
  cima:{nome:'Canhão de cima',curto:'Canhão de cima',icone:'raio',em:[0,0,2.6],r:1.5},
  direita:{nome:'Canhão da direita',curto:'Canhão direito',icone:'raio',em:[7.2,0,1.2],r:1.5}
}
// What the great ship is asked to do by itself, besides what the port asks (porto.js).
export const CRUZEIRO=[
  {id:'cerco',nome:'O cerco dos piratas',icone:'chefe',vale:4,recorde:true,conta:'Onda atrás de onda, cada vez maior. Até onde vocês aguentam?',passos:[{tipo:'voa',texto:'Alguém no leme! Solte as amarras'},{tipo:'cerco',nome:'Piratas'}],fim:['Recorde anotado na parede da ponte. Com canetinha, mas tá valendo.']},
  {id:'assalto',nome:'Assalto à Fortaleza',icone:'chefe',vale:6,conta:'Vá com a Capivara até a Fortaleza, quebre os geradores e todos os canhões.',passos:[{tipo:'voa',texto:'Alguém no leme! Solte as amarras'},{tipo:'vai',onde:'forte',texto:'Voe até a Fortaleza, pertinho da Lua'},{tipo:'geradores'},{tipo:'torres',nome:'Canhões'},{tipo:'explode',onde:'forte'}],fim:['Do céu mesmo! Nem precisou descer. Vou fazer um bolo.']}
]
export const PONTOS={mesa:{em:[5.5,0,-16.4],r:2.3},radio:{em:[-5.7,0,-16.4],r:2.2},porta:{em:[7.4,0,13],r:2},buzina:{em:[-3.6,.3,-22.6],r:1.4},comida:{em:[-5.9,0,-7],r:1.9}}
// The guns, as they stand on the hull (metres from the middle of it), which way each looks when
// nobody turns it, and how far it goes to either side, up and down.
export const CANHOES={
  esquerda:{em:[-19.5,1.5,-3],yaw:PI/2,lado:1.75,sobe:1.1,desce:.95},
  cima:{em:[0,10.6,3],yaw:0,lado:Infinity,sobe:1.35,desce:.12},
  direita:{em:[19.5,1.5,-3],yaw:-PI/2,lado:1.75,sobe:1.1,desce:.95}
}

const BRANCO=0xe6eaf2,CLARO=0xb9c2d4,CINZA=0x8791a6,ACO=0x566076,AZUL=0x33405e,NOITE=0x232b40,LARANJA=0xff9a3a,CIANO=0x6ff0ff,OURO=0xffd23f,VERMELHO=0xff5a4a,VERDE=0x7dffb0,MADEIRA=0xa8744a,LUZ=0xfff3dc
// A wall along x or z, with holes to look out of: [from, to, low, high].
function parede(l,eixo,pos,a,b,furos=[],{alto=ALTO,esp=.5,baixo=AZUL,cima=BRANCO}={}){
  const q=(p0,p1,y0,y1)=>{if(p1-p0<.01||y1-y0<.01)return;for(const [f,g,c] of [[0,1.15,baixo],[1.15,1.3,LARANJA],[1.3,alto,cima]]){const y=Math.max(y0,f),z=Math.min(y1,g);if(z-y<.01)continue;const w=p1-p0,m=(p0+p1)/2;l.push([eixo==='x'?caixa(w,z-y,esp,c):caixa(esp,z-y,w,c),eixo==='x'?em(m,y,pos):em(pos,y,m)])}}
  let em_=a;for(const [p0,p1,y0,y1] of furos){q(em_,p0,0,alto);q(p0,p1,0,y0);q(p0,p1,y1,alto);
    // The frame of it.
    const m=(p0+p1)/2,w=p1-p0;for(const [y,h] of [[y0-.10,.16],[y1-.06,.16]])l.push([eixo==='x'?caixa(w+.3,h,esp+.24,CINZA,40):caixa(esp+.24,h,w+.3,CINZA,40),eixo==='x'?em(m,y,pos):em(pos,y,m)]);for(const p of [p0,p1])l.push([eixo==='x'?caixa(.18,y1-y0,esp+.24,CINZA,40):caixa(esp+.24,y1-y0,.18,CINZA,40),eixo==='x'?em(p,y0,pos):em(pos,y0,p)]);em_=p1}q(em_,b,0,alto)
}
let feito=null
// Floor, walls, roof and all that is built into them.
export function geoDentro(){
  if(feito)return feito;const l=[],r=dado(semente('capivara')),W=LARGO,q=(w,h,d,c,b,x,y,z,g=0,rx=0,rz=0)=>l.push([caixa(w,h,d,c,b),em(x,y,z,g,1,rx,rz)])
  // Plates underfoot: a warmer deck where they live, a darker one by the engines.
  for(let z=DE;z<ATE-.1;z+=2)for(let i=0;i<9;i++){const x=-W+1+i*2,sala=z>=-13&&z<9,maq=z>=9,c=sala?[0x8f6a4a,0x99734f,0x86633f][floor3(r)]:maq?[0x474f62,0x50596e,0x3f4759][floor3(r)]:[0x626d85,0x6b7690,0x59647b][floor3(r)];q(1.96,.2,1.96,c,0,x,-.2,z+1)}
  q(2*W,.1,ATE-DE,NOITE,0,0,-.32,(DE+ATE)/2)
  parede(l,'x',DE,-W,W,[[-7.7,-2.7,.9,5.7],[-2.5,2.5,.9,5.7],[2.7,7.7,.9,5.7]]);parede(l,'x',ATE,-W,W)
  parede(l,'z',-W,DE,ATE,[[-25.6,-20.5,1.3,5.3],[-20.1,-14.9,1.3,5.3],[4,8.2,1.5,5]]);parede(l,'z',W,DE,ATE,[[-25.6,-20.5,1.3,5.3],[-20.1,-14.9,1.3,5.3],[-11.8,-7.2,1,5.3],[-6.8,-2.2,1,5.3]])
  for(const z of [-13,9]){for(const s of [-1,1]){parede(l,'x',z,s<0?-W:2.9,s<0?-2.9:W,[],{esp:.4});l.push([tora(.32,.32,ALTO,LARANJA,30,10),em(s*2.9,0,z)])}q(6,1.5,.4,BRANCO,0,0,ALTO-1.5,z);q(5.4,.14,.5,CIANO,255,0,ALTO-1.62,z)}
  // The roof, its ribs, and its lamps.
  q(2*W+.6,.3,ATE-DE+.4,CLARO,0,0,ALTO,(DE+ATE)/2);for(let z=DE+2.5;z<ATE;z+=5)q(2*W,.35,.5,CINZA,30,0,ALTO-.35,z);for(const x of [-4.6,4.6])for(let z=DE+1.5;z<ATE-2;z+=5)q(.7,.10,3.4,LUZ,255,x,ALTO-.12,z+2.5)
  for(const s of [-1,1]){for(const [y,c,k] of [[5.7,CINZA,.16],[5.95,LARANJA,.10]])l.push([forma(new T.CylinderGeometry(k,k,ATE-9,8).rotateX(PI/2),c,50),em(s*(W-.55),y,(9+ATE)/2)]);for(let z=10;z<ATE;z+=3.1)q(.5,.6,.3,ACO,50,s*(W-.5),5.5,z)}
  // The bridge: a step up, and a floor with a light round it.
  q(11.4,.3,9.4,0x46516b,0,0,0,-22);q(11.6,.10,.14,CIANO,255,0,.20,-17.28)
  return feito=junta(l)
}
const floor3=r=>Math.floor(r()*2.999)
// What they sit on, and at.
const cadeira=(cor,t=1)=>junta([[tora(.62*t,.5*t,.12,ACO,60,14),em()],[tora(.13*t,.13*t,.5*t,CINZA,60,8),em(0,.1,0)],[caixa(1.15*t,.2*t,1.1*t,cor),em(0,.56*t,0)],[caixa(1.1*t,1.35*t,.2*t,cor),em(0,.72*t,.52*t,0,1,.12)],[caixa(.62*t,.36*t,.22*t,BRANCO),em(0,2.0*t,.68*t,0,1,.12)],...[-1,1].map(s=>[caixa(.18*t,.14*t,.8*t,ACO,40),em(s*.64*t,.98*t,.02)])])
// Somebody of brown wool, with goggles, who looks after the place.
export const capi=(t=1)=>{const P=0x9a6238,F=0x6a4024,b=(r,c,x,y,z,k=[1,1,1],br=0)=>[bola(r*t,c,br,14),em(x*t,y*t,z*t,0,k)];return junta([b(.62,P,0,.62,.10,[1,1.02,1.18]),b(.42,P,0,1.36,-.34,[.92,.86,1.0]),b(.30,F,0,1.22,-.78,[1.0,.80,.80]),b(.055,0x201410,.11,1.32,-1.02),b(.055,0x201410,-.11,1.32,-1.02),b(.12,F,.27,1.72,-.18),b(.12,F,-.27,1.72,-.18),b(.22,F,.34,.14,-.42,[1,.6,1.4]),b(.22,F,-.34,.14,-.42,[1,.6,1.4]),[argola(.17*t,.05*t,OURO,60,16),em(.18*t,1.5*t,-.66*t)],[argola(.17*t,.05*t,OURO,60,16),em(-.18*t,1.5*t,-.66*t)],b(.13,CIANO,.18,1.5,-.66,[1,1,.4],170),b(.13,CIANO,-.18,1.5,-.66,[1,1,.4],170)])}
const escada=(h,cor)=>{const l=[];for(const s of [-1,1])l.push([tora(.08,.08,h,cor,60,8),em(s*.42,0,0)]);for(let y=.45;y<h;y+=.48)l.push([forma(new T.CylinderGeometry(.06,.06,.84,7).rotateZ(PI/2),CLARO,60),em(0,y,0)]);return junta(l)}
// The ring on the floor that says: here.
const roda=cor=>junta([[argola(1.05,.07,cor,255,32),em(0,.05,0,0,1,PI/2)],[argola(.72,.03,cor,255,28),em(0,.04,0,0,1,PI/2)]])

Object.assign(MONTA,{
  capivara(k){
    const f=(g,x,z,y=0,o={})=>k.forma(g,x,z,y,o),W=LARGO,r=dado(9),letra=(t,x,z,y,g,larg,cor)=>{const o=placa(t,{larg,brilho:cor}),[a,b]=k.onde(x,z);o.position.set(a,y,b);o.rotation.y=g*PI/180;k.malha(o)}
    // What holds them in: the floor, the roof, and four walls and two more. (Shadows do not fall from it.)
    {const m=new T.Mesh(geoDentro(),k.tinta.comum({nome:'Capivara por dentro',lado:T.FrontSide})),[a,b]=k.onde(0,0);m.position.set(a,0,b);m.name='Capivara por dentro';k.malha(m)}
    const S=(x,z,w,d,h,y=0,o={})=>k.solido(x,z,{w,d,h,y,...o}),L=ATE-DE,M=(ATE+DE)/2;S(0,M,2*W+2,L+2,1,-1,{grip:false});S(0,M,2*W+2,L+2,1,ALTO);S(-W-.4,M,1.3,L+2,ALTO);S(W+.4,M,1.3,L+2,ALTO);S(0,DE-.4,2*W+2,1.3,ALTO);S(0,ATE+.4,2*W+2,1.3,ALTO)
    for(const z of [-13,9]){for(const s of [-1,1])S(s*(W+2.9)/2,z,W-2.9,.5,ALTO);S(0,z,6,.5,1.5,ALTO-1.5)}S(0,-22,11.4,9.4,.3)

    // --- The bridge ---
    for(let i=-2;i<=2;i++){const w=i*.30,x=sin(w)*8.6,z=-16.9-cos(w)*8.2+.35;f(junta([[caixa(2.45,.95,1.1,AZUL,30),em()],[caixa(2.45,.12,1.25,LARANJA),em(0,.93,0)],[caixa(2.2,.10,.86,NOITE,40),em(0,1.12,.02,0,1,.34)],[caixa(1.9,.04,.62,[CIANO,0x5fe0a0,OURO,CIANO,0xff7ad0][i+2],255),em(0,1.22,.02,0,1,.34)],...[-.7,-.35,0,.35,.7].map((q,j)=>[bola(.07,[VERMELHO,OURO,VERDE,CIANO,OURO][j],255,8),em(q,1.02,.54)])]),x,z,.3,{g:-w*G})}
    S(0,-24.9,9.8,1.5,1.2,.3);f(cadeira(0xff8a3a,.74),0,-21.7,.3);S(0,-21.6,.9,.9,.7,.3);for(const s of [-1,1]){f(cadeira(0x4f8bd0,.68),s*4.2,-20.4,.3,{g:s*-16});S(s*4.2,-20.3,.85,.85,.7,.3)}
    f(capi(.62),2.5,-24.9,1.42,{g:196});f(junta([[tora(.09,.07,.5,CINZA,60,8),em()],[bola(.16,VERMELHO,40,12),em(0,.55,0)]]),-3.6,-24.2,1.25)
    // The table where it is settled what to do, with all there is to go to over it.
    f(junta([[tora(1.35,1.1,.9,AZUL,30,16),em()],[tora(1.5,1.5,.14,LARANJA,0,20),em(0,.9,0)],[tora(1.2,1.2,.06,CIANO,255,24),em(0,1.03,0)]]),5.9,-16.4);S(5.9,-16.4,2.8,2.8,1.05,0,{r:1.4});{const o=new T.Mesh(new T.SphereGeometry(.82,26,18),luzDeMapa(k.u)),[a,b]=k.onde(5.9,-16.4);o.position.set(a,2.25,b);o.renderOrder=23;o.userData.solto=true;k.malha(o);k.anima(dt=>{o.rotation.y+=dt*.5})}letra('MISSÕES',8.6,-16.4,5.75,270,3.4,'#4fd8ff')
    f(junta([[caixa(2.6,1.05,1.3,AZUL,30),em()],[caixa(2.7,.12,1.4,LARANJA),em(0,1.05,0)],[caixa(2.3,1.3,.5,ACO,40),em(0,1.17,-.35)],[caixa(1.0,.55,.1,VERDE,255),em(-.45,1.62,-.08)],...[0,1,2].map(i=>[tora(.11,.09,.12,[OURO,VERMELHO,CIANO][i],60,10),em(.35+i*.32,1.72,-.06,0,1,PI/2)]),[tora(.05,.02,1.7,CLARO,70,6),em(1.05,2.4,-.35)],[bola(.12,VERMELHO,255,8),em(1.05,4.1,-.35)]]),-6.6,-16.4,0,{g:90});S(-6.8,-16.4,1.4,2.7,2.4);letra('RÁDIO',-8.6,-16.4,5.75,90,2.6,'#7dffb0')

    // --- Where they live: a kitchen, somewhere to sit before the window, beds, and a tank with fish ---
    f(junta([[caixa(1.5,1.0,7.6,0xe9d6b8),em()],[caixa(1.7,.14,7.8,MADEIRA),em(0,1.0,0)],[caixa(1.0,.7,1.3,ACO,40),em(-.3,1.14,-2.6)],[caixa(.1,.44,.9,LARANJA,255),em(.21,1.28,-2.6)],...Array.from({length:7},(_,i)=>[tora(.13,.11,.24+.1*(i%3),[0xff7ad0,OURO,0x62d86a,CIANO,LARANJA,0xb07aff,VERMELHO][i],i%2?170:0,10),em(-.42,1.14,-.9+i*.42)])]),-7.7,-7);S(-7.7,-7,1.6,7.8,1.15);f(junta([[caixa(.7,.12,7,MADEIRA),em()],[caixa(.7,.12,7,MADEIRA),em(0,1.1,0)],...Array.from({length:12},(_,i)=>[tora(.16,.14,.34+.16*(i%3),[0x62d86a,0xff8a3a,0xfff3dc,0x4fa8ff,0xff7ad0,OURO][i%6],0,10),em(0,i<6?.12:1.22,-3+(i%6)*1.15)])]),-8.45,-7,2.6)
    for(let i=0;i<4;i++){f(junta([[tora(.32,.26,.08,ACO,60,12),em()],[tora(.07,.07,.68,CINZA,60,8),em()],[tora(.4,.36,.16,[0xff5a7a,OURO,CIANO,0x62d86a][i],0,14),em(0,.68,0)]]),-6.1,-9.8+i*1.9)}letra('PÃO DE QUEIJO',-8.5,-7,5.6,90,4.6,'#ff9a3a')
    f(junta([[forma(new T.CircleGeometry(4.2,30).rotateX(-PI/2),0xb8455f),em(0,.02,0)],[forma(new T.RingGeometry(3.5,3.75,30).rotateX(-PI/2),0xffd7a0),em(0,.03,0)]]),4.6,-7);f(junta([[caixa(2.0,.55,6.4,0x3f7fb8),em()],[caixa(.6,1.25,6.4,0x356ca0),em(-1.15,0,0)],...[-1,1].map(s=>[caixa(2.6,.85,.6,0x356ca0),em(-.3,0,s*3.4)]),...[-2,0,2].map((z,i)=>[caixa(.4,.9,1.3,[0xff8a3a,OURO,0xff5a7a][i]),em(-.62,.5,z,0,1,0,-.3)])]),5.9,-7);S(5.7,-7,2.8,7.2,.62);S(4.8,-7,.7,7.2,1.3);f(junta([[tora(.8,.8,.08,MADEIRA,0,18),em(0,.5,0)],[tora(.10,.2,.5,ACO,60,8),em()],[tora(.14,.12,.24,BRANCO,20,10),em(.3,.58,.1)]]),2.7,-10.4);f(capi(.46),2.7,-10.4,.58,{g:60})
    const cama=(c,y)=>[[caixa(2.2,.22,4.0,MADEIRA),em(0,y,0)],[caixa(2.0,.28,3.8,c),em(0,y+.2,0)],[caixa(1.5,.24,.7,BRANCO),em(0,y+.44,1.4)]];f(junta([...cama(0xe23a34,.5),...cama(0x2f6fe0,2.6),...[-1,1].flatMap(s=>[-1,1].map(e=>[tora(.09,.09,3.9,CINZA,60,8),em(s*1.05,0,e*1.95)]))]),-7.5,6.2);S(-7.5,6.2,2.3,4.1,.95);S(-7.5,6.2,2.3,4.1,.5,2.6)
    f(junta([[caixa(1.5,.9,2.8,AZUL,30),em()],[caixa(1.4,1.6,2.7,0x5fd8e8,170),em(0,.9,0)],[caixa(1.5,.16,2.8,LARANJA),em(0,2.5,0)],...Array.from({length:7},(_,i)=>[bola(.13,[LARANJA,OURO,0xff7ad0,VERMELHO,0x62d86a][i%5],255,8),em((r()-.5)*.9,1.15+r()*1.1,(r()-.5)*2.1,r()*6,[.6,.8,1.5])])]),8,6.4);S(8,6.4,1.6,2.9,2.6)
    k.peca('chorao',7.7,-12,30,.34,0,{solido:false,tom:k.rgb(0x9ae06a)});f(tora(.75,.62,.7,BRANCO,20,12),7.7,-12);S(7.7,-12,1.5,1.5,.8)

    // --- The three ladders to the guns ---
    for(const [id,x,g,cor] of [['esquerda',-W+.55,90,VERMELHO],['direita',W-.55,270,VERMELHO]]){f(junta([[forma(new T.CylinderGeometry(1.5,1.5,.3,22).rotateX(PI/2),CINZA,50),em(0,2.5,-.18)],[forma(new T.CylinderGeometry(1.15,1.15,.34,22).rotateX(PI/2),NOITE,40),em(0,2.5,-.12)],[argola(1.3,.10,cor,255,30),em(0,2.5,.02)]]),x,1.2,0,{g});f(escada(2.6,LARANJA),x+(x<0?.35:-.35),1.2,0,{g});letra('CANHÃO',x*.985,1.2,4.75,g,2.6,'#ff5a4a');f(roda(cor),LUGARES[id].em[0],LUGARES[id].em[2])}
    f(junta([[tora(1.35,1.35,.3,CINZA,50,22),em(0,ALTO-.32,0)],[tora(1.05,1.05,.32,NOITE,40,22),em(0,ALTO-.36,0)],[argola(1.2,.10,VERMELHO,255,30),em(0,ALTO-.36,0,0,1,PI/2)]]),0,2.6);f(escada(ALTO-.3,LARANJA),0,3.3);S(0,3.35,.95,.2,ALTO,0,{grip:false});f(roda(VERMELHO),0,2.6);letra('CANHÃO DE CIMA',0,8.75,5.05,180,3.6,'#ff5a4a')
    k.teleporte(5.2,-1.2+5.6,0x6fe3ff)

    // --- The engines ---
    f(junta([[tora(2.6,2.2,.8,ACO,40,20),em()],[argola(2.3,.12,CIANO,255,36),em(0,.84,0,0,1,PI/2)],[tora(1.5,1.5,4.3,0x9fe6ff,170,20),em(0,.8,0)],[tora(2.2,2.6,.9,ACO,40,20),em(0,5.0,0)],[argola(2.3,.12,CIANO,255,36),em(0,4.96,0,0,1,PI/2)],...[0,1,2,3].map(i=>[tora(.2,.2,4.3,LARANJA,30,8),em(sin(i*PI/2+.78)*1.9,.8,cos(i*PI/2+.78)*1.9)])]),0,16.4);S(0,16.4,5.2,5.2,6,0,{r:2.4})
    {const g=junta([[bola(.62,CIANO,255,14),em()],[argola(.98,.08,0xffffff,255,26),em(0,0,0,0,1,PI/2)]]),l=[0,1,2].map(i=>k.solto(g.clone(),0,16.4,1.8+i*1.15));k.anima((dt,t)=>{for(const [i,o] of l.entries()){o.position.y=o.userData.y+.22*sin(t*2.6+i*2.1);o.rotation.set(sin(t+i)*.4,t*(1.6+i*.5),0);o.scale.setScalar(.86+.16*sin(t*5+i))}})}
    for(const s of [-1,1])for(let i=0;i<2;i++){f(junta([[tora(1.0,1.0,3.4,[0xd84a3a,0x3f7fb8][i],30,16),em(0,.3,0)],[tora(1.15,1.15,.3,ACO,50,16),em()],[tora(1.05,.5,.7,CLARO,50,16),em(0,3.7,0)],[tora(.16,.16,1.6,CINZA,60,8),em(0,4.2,0)]]),s*(s>0?7.2:7.4),s>0?18.6+i*2.6:11.4+i*2.8);S(s*(s>0?7.2:7.4),s>0?18.6+i*2.6:11.4+i*2.8,2.2,2.2,4.3,0,{r:1.1})}
    f(junta([[caixa(1.2,1,4,MADEIRA),em()],[caixa(1.3,.12,4.1,ACO,50),em(0,1,0)],[caixa(.5,.3,.9,VERMELHO),em(0,1.12,-1.1)],[tora(.1,.1,.8,CLARO,70,8),em(.1,1.2,.5,0,1,0,1.5)],[tora(.28,.28,.1,OURO,60,6),em(0,1.12,1.3)]]),-8,19.6);S(-8,19.6,1.3,4.1,1.1);k.peca('caixa',-5,20.6,20,.55);k.peca('tambores',4.6,20.4,0,.62);letra('MÁQUINAS',0,8.75,5.6+.15,0,.01,'#4fd8ff')
    // The way out, that opens when there is something on the other side of it.
    f(junta([[caixa(3.2,4.6,.3,CINZA,40),em()],[caixa(2.6,4.1,.4,ACO,40),em()],[caixa(.12,4.1,.46,LARANJA,255),em()],[caixa(3.4,.24,.42,VERDE,255),em(0,4.6,0)],...[-1,1].map(s=>[caixa(.2,4.7,.42,VERDE,255),em(s*1.6,0,0)])]),W-.45,13,0,{g:270});letra('SAÍDA',W-.62,13,5.4,270,2.4,'#7dffb0');f(roda(VERDE),PONTOS.porta.em[0],13)

    k.gente('panda',3.4,-15.6,200,{quem:'bolota',nome:'Imediato Bolota',falas:['Capitão na ponte! Ou capitã. Ou os dois, cabe todo mundo.','A Capivara é calma, mas não pisa na pata dela.','Missão se escolhe ali na mesa azul. Pra chamar a família, é no rádio.'],y:0});k.gente('flamingo',-8.6,-3.6+.2,90,{quem:'chef',nome:'Chef Rosado',falas:['Pão de queijo quentinho! No espaço ele cresce o dobro.','Quem pilota de barriga vazia faz curva torta.']});k.gente('sapo',3.7,13.4,215,{quem:'brejo',nome:'Engenheiro Brejo',falas:['O motor tá ronronando. Capivara ronrona? A nossa ronrona.','Se a luz piscar, eu tô consertando. Se apagar, eu também tô consertando.']})
    // Somebody has to sweep.
    {const g=junta([[tora(.52,.46,.2,BRANCO,20,20),em(0,.06,0)],[argola(.46,.04,CIANO,255,24),em(0,.2,0,0,1,PI/2)],[bola(.07,0x1d1730,0,8),em(.14,.27,-.32)],[bola(.07,0x1d1730,0,8),em(-.14,.27,-.32)],[bola(.12,LARANJA,20,10),em(0,.28,.05,0,[1,.6,1])]]),o=k.solto(g,0,-4,0),[x0,z0]=k.onde(0,0),P=[[0,-11],[1.6,-4],[-3.4,-1],[-3.6,5.5],[2,7.2],[3,0]];let i=0,w=0;k.anima((dt,t)=>{const [x,z]=P[i],a=x0+x-o.position.x,b=z0+z-o.position.z,d=Math.hypot(a,b);if(d<.3){i=(i+1)%P.length;return}const q=Math.atan2(-a,-b);w+=Math.atan2(sin(q-w),cos(q-w))*Math.min(1,dt*3);o.position.x-=sin(w)*dt*.9;o.position.z-=cos(w)*dt*.9;o.rotation.y=w;o.position.y=o.userData.y+.012*sin(t*30)})}
    k.halo(0,16.4,3,5,0x4fb8d8);k.luz(0,16.4,3.2,10,[.35,.85,1.0]);k.luz(-7,-7,3,7,[1,.72,.42]);k.luz(0,-24.4,2.4,7,[.4,.8,1]);k.luz(5.2,4.4,2,5,[.35,.75,1]);void round;void abs;void floor3
  }
})
MONTA.capivaraDentro=MONTA.capivara
