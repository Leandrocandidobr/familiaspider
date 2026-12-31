// What a base is built of (estado.js): every piece drawn here, with its edges
// cut and its lamps lit, and how the whole of one is put together as a place of
// its world like any other (vila.js, conteudo.js), so that ships come to it,
// people walk about in it, and grass keeps out.
import * as T from 'three'
import {MONTA} from '../conteudo.js'
import {caixa,tora,bola,argola,forma,em,junta} from '../feitio.js'
import {bisel} from '../maquinas.js'
import {leve} from '../../leve.js'
import {bicho} from '../bichario.js'
import {bandeira} from '../../mundo/bandeira.js'
import {conta} from '../../mundo/conta.js'
import {base,PECAS,CELULA as L,ANDAR as H,TURMA,lado} from './estado.js'

const {sin,cos,PI,max,min,atan2,hypot}=Math,G=180/PI
const BR=0xeef1f6,CL=0xc6cedc,CZ=0x8b95aa,ES=0x2b3246,LA=0xff8f3a,CI=0x7ff2ff,OU=0xffc93f,VD=0x4fbf6a,VE=0x2c8a4a,TE=0x6a4630,VI=0x9fe6ff,VM=0xe24a3a
// (On a weak phone the edges are left as they are.)
const b=(w,h,d,cor,br=0,c=.05)=>forma(leve?new T.BoxGeometry(w,h,d):bisel(w,h,d,c),cor,br),cil=(r0,r1,h,cor,br=0,l=14)=>tora(r0,r1,h,cor,br,l)
const m=(g,x=0,y=0,z=0,giro=0,k=1,rx=0,rz=0)=>[g,em(x,y,z,giro,k,rx,rz)]
const dois=f=>[-1,1].flatMap(f),quatro=f=>[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([x,z])=>f(x,z))

// Each stands on nought, in the middle of its square; a wall, on the line z=0, its outside to +z.
const FAZ={
  piso:()=>[m(b(3.98,.30,3.98,ES,30,.06),0,-.15,0),...quatro((x,z)=>[m(b(1.86,.10,1.86,(x+z)?CL:0xb4bdce,20,.05),x*.96,.03,z*.96),m(b(1.30,.03,.08,CZ,40,.01),x*.96,.09,z*.96+.4),m(b(1.30,.03,.08,CZ,40,.01),x*.96,.09,z*.96-.4)]),m(b(.10,.05,3.7,CI,255,.02),0,.05,0)],
  parede:()=>[m(b(3.98,.34,.42,ES,40),0,.17,0),m(b(3.98,.26,.42,LA,30),0,H-.13,0),m(b(3.90,2.86,.22,BR,20,.06),0,1.73,0),...[-1.3,0,1.3].flatMap(x=>[m(b(1.12,2.20,.32,CL,24,.09),x,1.74,0),m(b(.86,.10,.35,CZ,50,.02),x,2.50,0),m(b(.86,.10,.35,CZ,50,.02),x,2.32,0)]),...dois(s=>[m(b(.22,H-.1,.46,CZ,50,.05),s*1.88,H/2,0)]),m(b(3.3,.07,.36,CI,255,.02),0,.46,0),m(b(.50,.34,.36,OU,40,.05),-1.3,1.05,0)],
  janela:()=>[m(b(3.98,.34,.42,ES,40),0,.17,0),m(b(3.98,.26,.42,LA,30),0,H-.13,0),m(b(3.90,.78,.24,BR,20,.06),0,.70,0),m(b(3.90,.40,.24,BR,20,.06),0,2.96,0),...dois(s=>[m(b(.62,2.5,.30,BR,20,.06),s*1.62,1.70,0),m(b(.22,H-.1,.46,CZ,50,.05),s*1.88,H/2,0)]),m(caixa(2.7,1.70,.07,VI,170),0,1.08,0),m(b(2.84,.12,.34,CZ,60,.03),0,1.10,0),m(b(2.84,.12,.34,CZ,60,.03),0,2.78,0),m(b(.09,1.70,.20,CZ,60,.02),0,1.94,0),m(b(2.4,.06,.30,CI,255,.02),0,.46,0)],
  porta:()=>[m(b(.86,H-.3,.40,BR,20,.08),-1.55,(H-.3)/2,0),m(b(.86,H-.3,.40,BR,20,.08),1.55,(H-.3)/2,0),m(b(3.98,.62,.46,LA,30,.06),0,H-.31,0),...dois(s=>[m(b(.16,2.66,.50,ES,40,.04),s*1.12,1.36,0),m(b(.07,2.4,.52,CI,255,.02),s*1.02,1.36,0),m(b(.42,.50,.46,CZ,50,.05),s*1.58,1.5,0),m(b(.20,.12,.50,VD,255,.02),s*1.58,1.6,0)]),m(b(2.1,.10,.50,CI,255,.03),0,2.74,0),m(b(2.2,.06,.60,OU,30,.02),0,.03,0)],
  mureta:()=>[m(b(3.98,.12,.20,LA,30,.03),0,1.02,0),m(b(3.9,.08,.10,CZ,50,.02),0,.62,0),...[-1.88,-.63,.63,1.88].map(x=>m(cil(.07,.06,1.0,CZ,60,8),x,0,0)),m(b(3.9,.16,.24,ES,40,.03),0,.08,0)],
  // Up towards +z, from one side of its square to the other.
  escada:()=>[...Array.from({length:11},(_,i)=>m(b(3.0,.14,.42,i%2?CL:BR,24,.03),0,.20+i*(H-.2)/10.4,-1.78+i*.36)),...dois(s=>[m(b(.16,.30,5.15,ES,40,.04),s*1.56,H/2-.12,0,0,1,-Math.atan2(H,L)),m(b(.09,.09,5.15,LA,30,.02),s*1.60,H/2+.92,0,0,1,-Math.atan2(H,L)),...[-1.6,0,1.6].map(z=>m(cil(.05,.05,.95,CZ,60,8),s*1.60,H/2+z/L*H,z))])],
  domo:()=>[m(tora(11,11,.34,ES,30,48),0,-.30,0),m(tora(10.7,10.7,.05,CL,20,48),0,.04,0),...[3.4,7,10.2].map(r=>m(argola(r,.05,r===7?LA:CI,255,60),0,.09,0,0,1,PI/2)),m(argola(11,.42,CZ,60,56),0,.12,0,0,1,PI/2),...Array.from({length:14},(_,i)=>{const w=i/14*PI*2;return m(b(1.1,.9,.8,i%3?BR:LA,30,.10),sin(w)*11,.3,cos(w)*11,w)}),...Array.from({length:3},(_,i)=>m(forma(new T.TorusGeometry(10.92,.07,6,40,PI),CZ,60),0,.1,0,i*PI/3))],
  cama:()=>[m(b(1.7,.36,2.7,ES,30,.08),0,.24,0),m(b(1.56,.30,2.5,BR,0,.12),0,.54,0),m(b(1.62,.20,1.65,0x3f7ad8,0,.09),0,.66,.40),m(b(1.62,.08,.30,OU,0,.03),0,.74,-.30),m(b(1.1,.24,.52,0xffffff,0,.11),0,.78,-.88),m(b(1.8,1.2,.18,CL,24,.08),0,.8,-1.36),m(b(1.2,.08,.22,CI,255,.03),0,1.20,-1.34),m(b(.62,.62,.55,CL,24,.07),1.35,.33,-1.05),m(cil(.05,.05,.4,CZ,60,8),1.35,.64,-1.05),m(bola(.20,0xffe9b0,255,12),1.35,1.16,-1.05)],
  bau:()=>[m(b(1.7,.86,1.05,0x3c78d8,34,.12),0,.45,0),m(b(1.76,.46,1.11,0x2f5fb8,34,.16),0,1.02,0),...[-.56,0,.56].map(x=>m(b(.16,1.30,1.17,CZ,70,.04),x,.64,0)),m(b(.44,.36,.16,OU,60,.05),0,.86,.55),m(b(.16,.12,.18,CI,255,.03),0,.86,.58),...quatro((x,z)=>[m(b(.22,.16,.22,ES,40,.04),x*.72,.06,z*.40)])],
  mesa:()=>[m(b(2.2,.14,1.1,CL,30,.05),0,.98,0),...dois(s=>[m(b(.18,.94,.9,ES,40,.05),s*.92,.48,0)]),m(b(1.9,.10,.8,ES,40,.03),0,1.06,0),...[[-.72,.46,.35],[.02,.72,0],[.76,.46,-.35]].flatMap(([x,h,g])=>[m(b(.68,.50,.07,ES,50,.03),x,1.28+h*.3,-.34,g),m(caixa(.60,.40,.02,x?0x2fe0c8:0x4fb8ff,255),x+.0,1.09+h*.3,-.295,g)]),...[-.5,-.3,-.1,.1,.3,.5].map((x,i)=>m(b(.12,.05,.12,[VM,OU,VD,CI,LA,BR][i],255,.02),x,1.12,.18)),m(cil(.32,.28,.5,LA,20,16),0,0,1.15),m(b(.6,.5,.10,LA,20,.05),0,.85,1.42)],
  sofa:()=>[m(b(2.6,.40,1.1,0x8f4fc8,0,.12),0,.40,0),m(b(2.6,.86,.32,0x8f4fc8,0,.13),0,.86,-.50),...dois(s=>[m(b(.32,.64,1.1,0x7a3fb0,0,.12),s*1.28,.60,0),m(b(1.04,.18,.84,0xa868dc,0,.08),s*.55,.68,.06),m(b(.44,.40,.18,s>0?OU:CI,0,.08),s*.84,.94,-.18,s*.3,1,-.25)]),...quatro((x,z)=>[m(cil(.06,.05,.2,ES,40,8),x*1.15,0,z*.42)])],
  planta:()=>[m(cil(.42,.56,.62,BR,20,16),0,0,0),m(argola(.56,.06,LA,30,22),0,.60,0,0,1,PI/2),m(cil(.50,.50,.06,TE,0,16),0,.56,0),...Array.from({length:9},(_,i)=>{const w=i*2.4,t=.45+.07*(i%4);return m(forma(new T.ConeGeometry(.17,1.5-.1*(i%3),5).translate(0,.7,0),i%2?VD:VE,0),sin(w)*.12,.6,cos(w)*.12,w,1,t)}),m(bola(.12,0xff6a9a,0,8),.12,2.0,.05),m(bola(.10,OU,0,8),-.2,1.8,.12)],
  luz:()=>[m(cil(.34,.26,.24,ES,40,12)),m(cil(.10,.07,3.5,CZ,60,10)),...[0,1].map(i=>m(b(1.0,.10,.26,CL,40,.04),i?-.42:.42,3.52,0,0,1,0,i?-.18:.18)),...[-1,1].map(s=>m(b(.62,.06,.20,0xfff0c0,255,.02),s*.55,3.50+.02,0,0,1,0,s*.18)),m(argola(.18,.04,LA,30,14),0,2.9,0,0,1,PI/2)],
  mina:()=>[m(b(2.7,.4,2.7,ES,40,.10),0,.2,0),...quatro((x,z)=>[m(cil(.12,.10,3.0,LA,40,10),x*1.12,.3,z*1.12,0,1,z*-.13,x*.13)]),m(b(1.7,.7,1.7,LA,34,.14),0,3.15,0),m(b(1.2,.4,1.2,ES,40,.08),0,3.65,0),m(b(.9,.9,.5,CL,30,.08),1.2,.85,0),m(caixa(.5,.4,.04,CI,255),1.2,.75,.26),m(b(.8,.55,.8,CZ,50,.07),-1.15,.66,.7),...[[-1.2,.98,.6],[-1.0,1.02,.85],[-1.3,1.0,.9]].map(([x,y,z],i)=>m(forma(new T.OctahedronGeometry(.17,0),i?0x7ff2ff:0xd79aff,255),x,y,z,i))],
  horta:()=>[...[-1.2,0,1.2].flatMap((x,k)=>[m(b(.98,.42,3.5,CL,20,.08),x,.21,0),m(b(.80,.10,3.3,TE,0,.03),x,.42,0),...[-1.3,-.65,0,.65,1.3].flatMap((z,i)=>k===0?[m(bola(.24,0x6fcf4a,0,9),x,.60,z,i,[1,.8,1]),m(bola(.15,0xa8e86a,0,8),x,.70,z)]:k===1?[m(cil(.025,.02,.7,VE,0,5),x,.42,z),m(bola(.11,VM,20,8),x+.10,.82,z),m(bola(.10,VM,20,8),x-.09,.98,z+.06),m(bola(.18,VD,0,7),x,1.12,z,0,[1,.6,1])]:[...[0,1,2,3].map(q=>m(forma(new T.ConeGeometry(.05,.55,4).translate(0,.25,0),VD,0),x,.44,z,q*1.6,1,.45)),m(forma(new T.ConeGeometry(.10,.3,8).rotateX(PI),LA,0),x,.50,z)])]),...dois(s=>[m(cil(.04,.04,1.5,CZ,60,8),s*1.85,0,-1.7),m(cil(.04,.04,1.5,CZ,60,8),s*1.85,0,1.7)]),m(cil(.05,.05,3.7,CI,170,8),-1.85,1.5,1.85,0,1,-PI/2),m(cil(.05,.05,3.7,CI,170,8),1.85,1.5,1.85,0,1,-PI/2)],
  solar:()=>[m(cil(.55,.42,.3,ES,40,14)),m(cil(.14,.12,1.7,CZ,60,10)),m(b(3.5,.12,2.4,ES,40,.04),0,1.95,0,0,1,.5),...[-1.12,0,1.12].flatMap(x=>[-.56,.56].map(z=>m(b(1.02,.05,1.02,0x2a5fd0,170,.02),x,1.95+.08*cos(.5)-z*sin(.5),z*cos(.5)+.08*sin(.5),0,1,.5))),m(b(.5,.4,.4,LA,30,.06),0,.5,.4)],
  antena:()=>[m(b(1.5,.4,1.5,ES,40,.10),0,.2,0),m(cil(.20,.14,3.2,BR,30,12),0,.3,0),m(forma(new T.SphereGeometry(1.3,20,6,0,PI*2,0,PI*.36),CL,60),0,2.5,-.30,0,1,-PI*.62),m(cil(.04,.04,1.1,CZ,60,6),0,3.6,.2,0,1,.9),m(bola(.13,VM,255,8),0,4.32,1.02),...[0,1,2].map(i=>m(argola(.34-.07*i,.03,LA,40,16),0,1.0+.6*i,0,0,1,PI/2))],
  pista:()=>[m(tora(5.7,5.7,.28,ES,40,40),0,-.1,0),m(tora(5.3,5.3,.05,0x5a6478,20,40),0,.18,0),m(argola(5.0,.10,OU,255,48),0,.25,0,0,1,PI/2),m(argola(3.4,.07,CI,255,40),0,.25,0,0,1,PI/2),...[-1,1].map(x=>m(b(.5,.03,3.0,0xffffff,0,.01),x*.95,.25,0)),m(b(1.5,.03,.5,0xffffff,0,.01),0,.25,0),...Array.from({length:8},(_,i)=>{const w=(i+.5)*PI/4;return m(b(.4,.3,.4,i%2?LA:CI,255,.08),sin(w)*5.5,.22,cos(w)*5.5,w)})],
  teleporte:()=>[],
  cerca:()=>[...[0,1,2,3].flatMap(r=>{const w=r*PI/2;return [...[.45,.95].map(y=>m(b(11.4,.13,.12,0xb98452,0,.03),sin(w)*5.7,y,cos(w)*5.7,w)),...[-5.7,-3.8,-1.9,0,1.9,3.8].map(q=>m(b(.22,1.3,.22,0x8f6038,0,.04),sin(w)*5.7+cos(w)*q,.62,cos(w)*5.7-sin(w)*q))]}),m(b(1.9,.5,.9,CL,20,.08),-3.6,.25,-4.2),m(b(1.7,.10,.7,0x5fd0ff,170,.02),-3.6,.49,-4.2),m(b(1.6,.7,1.1,0xe8c860,0,.16),3.4,.35,-4.1)],
  aquario:()=>[m(b(2.5,.7,1.3,ES,40,.08),0,.35,0),m(caixa(2.3,1.25,1.1,0x6fe0ff,170),0,.70,0),m(b(2.5,.16,1.3,LA,30,.05),0,2.02,0),...quatro((x,z)=>[m(b(.10,1.3,.10,CZ,60,.02),x*1.18,1.32,z*.58)]),m(b(2.2,.10,1.0,0xf0d8a0,0,.03),0,.76,0),...[[-.7,.55],[.2,.8],[.8,.45]].map(([x,h],i)=>m(forma(new T.ConeGeometry(.09,h,5).translate(0,h/2,0),[VD,0xff7ab8,VE][i],0),x,.8,-.2))],
  // The mast of the flag, in the middle of it all.
  mastro:()=>[m(tora(1.5,1.35,.34,CL,30,8)),m(tora(1.1,.95,.30,LA,30,8),0,.34,0),m(cil(.11,.07,7.6,BR,60,12),0,.5,0),m(bola(.24,OU,85,14),0,8.2,0),...quatro((x,z)=>[m(b(.3,.24,.3,CI,255,.07),x*.92,.42,z*.92,PI/4)])],
  // Under a floor that has a room below it: a lamp.
  teto:()=>[m(b(3.6,.06,3.6,BR,20,.03),0,-.33,0),m(b(1.5,.06,1.5,0xfff3d8,255,.03),0,-.37,0),m(b(1.7,.05,1.7,CZ,50,.03),0,-.35,0)],
  pe:()=>[...quatro((x,z)=>[m(cil(.24,.20,3.4,CZ,50,10),x*1.6,-3.6,z*1.6)]),m(b(3.7,.3,3.7,ES,30,.06),0,-.42,0)]
}
const prontas=new Map()
export const obra=t=>{let g=prontas.get(t);if(!g){const l=FAZ[t in {capivara:1,jegue:1,ema:1}?'cerca':t]?.()??[];if(t==='teleporte')l.push(m(tora(2,1.9,.3,0x3a4058,70,24)),m(argola(1.7,.09,CI,255,36),0,.32,0,0,1,PI/2),m(tora(1.5,1.6,2.4,CI,170,20),0,.3,0));prontas.set(t,g=junta(l));g.computeBoundingBox()}return g}
// Where a piece stands, about the flag: [x, y, z, turn in degrees].
export function onde([t,i,j,k,r]){
  const y=k*H,P=PECAS[t];if(P.classe==='parede'){const w=r*PI/2;return [i*L+sin(w)*L/2,y,j*L+cos(w)*L/2,r*90]}
  return [i*L,y,j*L,r*90]
}

// The clan's flag, or the family's own, on a cloth that waves.
function pano(){
  const c=document.createElement('canvas');c.width=384;c.height=256;const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;const cla=conta.cla,svg=bandeira(cla?.bandeira??{},cla?.alianca??'nacao').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="384" height="256" '),im=new Image();im.onload=()=>{c.getContext('2d').drawImage(im,0,0,384,256);t.needsUpdate=true};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
  const g=new T.PlaneGeometry(3.3,2.2,14,1).translate(1.72,0,0),o=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,alphaTest:.4,toneMapped:false}));o.userData.solto=true;o.userData.base=g.attributes.position.array.slice();o.name='Bandeira';return o
}

Object.assign(MONTA,{
  minhabase(k){
    const l=lado(k.mundo.id),B=base.de(l);if(!B)return;const {forma:f}=k,y0=k.v.y,N={nivel:y0},mar=l==='mar',D=k.v.dados={},gira=(x,z,w)=>[x*cos(w)+z*sin(w),-x*sin(w)+z*cos(w)]
    const S=(x,y,z,w,o)=>k.solido(x,z,{nivel:y0,y,g:w*G,...o})
    f(obra('mastro'),0,0,0,N);S(0,0,0,0,{w:2.8,d:2.8,r:1.4,h:.6});S(0,0,0,0,{w:.3,d:.3,r:.15,h:8});{const o=pano(),[a,c]=k.onde(0,0);o.position.set(a,y0+7.0,c);k.malha(o);k.anima((dt,t)=>{const p=o.geometry.attributes.position,q=o.userData.base;for(let i=0;i<p.count;i++)p.setZ(i,.24*sin(q[3*i]*1.9-t*4.2)*(q[3*i]/3.4));p.needsUpdate=true})}
    let luzes=0,quantas=0;const pontos=(k.v.uteis=[]),marca=(tipo,x,y,z)=>{const [a,c]=k.onde(x,z);pontos.push({tipo,x:a,y:y0+y,z:c})}
    for(const p of B.p){
      const [t,i,j,q,r]=p,[x,y,z,g]=onde(p),w=g/G,P=PECAS[t];if(!['domo','teleporte'].includes(t))f(obra(t),x,z,y,{...N,g})
      if(t==='piso'){f(obra(q?'teto':'pe'),x,z,y,N);if(q&&quantas<3&&B.p.some(o=>o[0]==='piso'&&!o[3]&&o[1]===i&&o[2]===j)&&(i+j)%2===0){quantas++;k.luz(x,z,y-.8,8,[.95,.9,.8],y0)}S(x,y-.32,z,0,{w:L,d:L,h:.40,tag:'skylight'})}
      else if(t==='parede'||t==='janela')S(x,y,z,w,{w:L,d:.36,h:H})
      else if(t==='porta'){for(const s of [-1,1]){const [a,c]=gira(s*1.5,0,w);S(x+a,y,z+c,w,{w:1,d:.42,h:H})}S(x,y+2.75,z,w,{w:2.2,d:.42,h:.65})}
      else if(t==='mureta')S(x,y,z,w,{w:L,d:.2,h:1.05})
      else if(t==='escada'){const [a,c]=gira(0,-L/2-.2,w),[a1,c1]=gira(0,L/2-.6,w),[a2,c2]=gira(0,L/2-.1,w);k.rampa(x+a,z+c,y+.02,x+a1,z+c1,y+H+.10,3,N);S(x+a2,y+H-.12,z+c2,w,{w:3,d:1.1,h:.22,tag:'skylight'})}
      else if(t==='domo'){f(obra('domo'),x,z,y,N);k.domo(x,z,11,{cor:0x7fe8ff,y:0,nivel:y0});S(x,-.4,z,0,{w:21.6,d:21.6,r:10.8,h:.46});k.luz(x,z,6,16,[.75,.92,1],y0,true);k.halo(x,z,6.5,16,0x2a6a88,y0)}
      else if(t==='pista'){k.pouso(x,z,{r:5.2,y:y0-k.altura(x,z)+.22,meu:!D.pista,g,sai:atan2(x,z)});D.pista=true;S(x,-.4,z,0,{w:11,d:11,r:5.5,h:.62});for(const s of [-1,1])k.halo(x+s*4,z,1,2.4,0xffc93f,y0)}
      else if(t==='teleporte'){if(!k.v.tele)k.teleporte(x,z,0x6fe3ff,{nivel:y0+y+.05});else f(obra('teleporte'),x,z,y,N)}
      else if(['capivara','jegue','ema'].includes(t)){for(let a=0;a<4;a++){const u=a*PI/2;S(x+sin(u)*5.7,0,z+cos(u)*5.7,u,{w:11.4,d:.2,h:1.15})}for(let n=0;n<2;n++)solta(k,t,x,z,n,y0);marca('bicho',x,y,z)}
      else{const R={cama:[1.8,2.8,.75],bau:[1.75,1.1,1.25],mesa:[2.2,1.1,1.1],sofa:[2.6,1.1,.6],planta:[1,1,.7],luz:[.4,.4,3.5],mina:[2.7,2.7,3.8],horta:[3.7,3.7,.5],solar:[.8,.8,1.8],antena:[1.5,1.5,3.4],aquario:[2.5,1.3,2.1]}[t];if(R)S(x,y,z,w,{w:R[0],d:R[1],h:R[2]})}
      if(['bau','mesa','cama','horta','mina','aquario'].includes(t))marca(t,x,y,z)
      if(t==='luz'&&luzes++<5){k.luz(x,z,y+3.2,12,[1,.88,.62],y0);k.halo(x,z,y+3.4,3.4,0xffe0a0,y0)}
      if(t==='mina'){const o=k.solto(junta([m(cil(.10,.34,2.6,CZ,85,10),0,-.6,0),...[0,1,2,3,4].map(n=>m(b(.8-.12*n,.10,.24,OU,60,.02),0,1.5-.42*n,0,n*1.1))]),x,z,y+.5,N),y1=o.position.y;k.anima((dt,t)=>{o.rotation.y+=dt*7;o.position.y=y1+.18*sin(t*2.1+x)})}
      if(t==='aquario')peixes(k,x,y0+y,z,w)
    }
    // Those who work there, if they were paid today.
    if(base.pago||conta.tudo){const deles=TURMA.filter(q=>conta.tudo||conta.possui('recruta',q[0]));deles.slice(0,8).forEach(([id,nome,oficio],n)=>{const w=n*2.4,d=9+n*1.6;k.gente(['sapo','panda','abelha','flamingo'][n%4],sin(w)*d,cos(w)*d,n*70,{quem:'turma-'+id,nome:nome+', '+oficio,andante:!mar,oco:!mar,vai:null,espera:n*.7,passo:1.3+.1*n,k:.58,falas:[['O metal daqui é do bom. Já enchi o baú!','Se achar mais pedra, me chama.'],['A horta tá linda. Converso com as alfaces todo dia.','Tomate no espaço cresce redondinho.'],['Apertei tudo que dava pra apertar.','Se cair, eu conserto. Se subir, também.'],['Hoje tem feijão tropeiro. Sem gravidade ele tropeça mais.','Fome não entra nessa base!']][n%4]})})}
    k.halo(0,0,8.2,3,0xffc93f,y0);k.ponto('praca',0,6)
    k.v.chega={x:k.v.x+2.4,z:k.v.z+(mar?4.4:5.6)}
  }
})
// Two of the pen's own kind, that walk about in it.
function solta(k,t,x,z,n,y0){
  const g=bicho(t).geo,mat=k.tinta.comum({nome:'Bicho da base',lado:T.DoubleSide,def:{BICHO:1,SOLO:1},extra:{jeito:{value:new T.Vector4(.6,.03,0,.2)},passada:{value:new T.Vector4(0,0,0,Math.random())}}}),o=new T.Mesh(g,mat),K=(n?1:.72)*(t==='capivara'?1.2:1),[a,c]=k.onde(x,z);o.scale.setScalar(K);o.frustumCulled=false;let px=(n-.5)*4,pz=(n-.5)*3,w=n*2,al=[0,0],esp=n
  k.malha(o);k.anima(dt=>{const dx=al[0]-px,dz=al[1]-pz,d=hypot(dx,dz);let v=0;if(d<.3){if((esp-=dt)<0){esp=2+4*Math.random();al=[(Math.random()-.5)*7,(Math.random()-.4)*6]}}else{const q=atan2(dx,dz);w+=atan2(sin(q-w),cos(q-w))*min(1,dt*3);v=t==='ema'?1.3:.8;px+=sin(w)*v*dt;pz+=cos(w)*v*dt}px=max(-4.6,min(4.6,px));pz=max(-3.2,min(4.6,pz));o.position.set(a+px,y0,c+pz);o.rotation.y=w;const u=mat.uniforms.passada.value;u.x+=v*dt*5;u.y+=((v?1:0)-u.y)*min(1,dt*6)})
}
function peixes(k,x,y,z,w){
  for(let n=0;n<4;n++){const c=[0xff8a3a,0xffd23f,0xff5a9a,0x5f8aff][n],o=k.solto(junta([[bola(.10,c,30,8),em(0,0,0,0,[1,.8,1.7])],[forma(new T.ConeGeometry(.08,.14,5).rotateX(PI/2),c,30),em(0,0,-.2)]]),x,z,0,{nivel:y}),[a,b_]=k.onde(x,z);k.anima((dt,t)=>{const q=t*(.5+.13*n)+n*1.7,u=cos(q)*.85,v=sin(q)*.32;o.position.set(a+u*cos(w)+v*sin(w),y+1.0+.22*n+.05*sin(t*2+n),b_-u*sin(w)+v*cos(w));o.rotation.y=w+atan2(-sin(q),cos(q)*.38)})}
}
export const nomeDaBase=()=>{const c=conta.cla?.nome;return c?'Base '+c:'Minha base'}
