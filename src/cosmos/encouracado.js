// The great ship of Doutor Sucata: a hundred and seventy metres of plates from
// everywhere, with a mouth on it. Its nose is at -z, as that of every ship here.
import * as T from 'three'
import {dado,semente} from './ruido.js'
import {caixa,tora,bola,argola,forma,em,junta} from './feitio.js'

const {PI,floor,abs}=Math
// What there is on it to be broken (guerra.js): the engines first; then it opens its mouth.
export const PARTES=[
  {tipo:'motor',nome:'Motor',em:[-13,-4,86],r:8.5,hp:45},{tipo:'motor',nome:'Motor',em:[13,-4,86],r:8.5,hp:45},{tipo:'motor',nome:'Motor',em:[0,11,88],r:8.5,hp:45},
  {tipo:'canhao',nome:'Canhão',em:[-10,15.5,-34],r:5,hp:20},{tipo:'canhao',nome:'Canhão',em:[10,15.5,-34],r:5,hp:20},{tipo:'canhao',nome:'Canhão',em:[-21,-3,24],r:5,hp:20},{tipo:'canhao',nome:'Canhão',em:[21,-3,24],r:5,hp:20},{tipo:'canhao',nome:'Canhão',em:[0,-17,-16],r:5,hp:20},
  {tipo:'boca',nome:'Fornalha',em:[0,-3,-79],r:9.5,hp:150}
]
let feito=null
export function geoEncouracado(){
  if(feito)return feito;const l=[],r=dado(semente('encouracado')),FERRO=0x5f5a6c,ESCURO=0x2a2634,FERRUGEM=0x8f4d33,CLARO=0x9a94a8,ROXO=0x8a3fd0,VERMELHO=0xff4a3a,LARANJA=0xff8a2a,tons=[FERRO,0x6d6678,0x504b5c,FERRUGEM,0x77566a]
  // (w, h, d, colour, how it shines, and where the middle of it is.)
  const q=(w,h,d,c,b,x,y,z,g=0,rx=0,rz=0)=>l.push([caixa(w,h,d,c,b),em(x,y-h/2,z,g,1,rx,rz)])
  q(20,17,46,FERRO,30,0,0,-40);q(27,23,66,0x57526a,30,0,0,12);q(23,19,34,FERRO,30,0,1,60);q(29,3,64,ROXO,40,0,3.5,12);q(21,2.4,48,ROXO,40,0,2.5,-40);q(18,4,120,ESCURO,40,0,-12,6);q(10,6,60,CLARO,40,0,13,8)
  // Patches, everywhere.
  for(let i=0;i<92;i++){const z=-60+r()*134,s=r()<.5?-1:1,w=z<-20?10.2:z<45?13.7:11.7,h=z<-20?7:z<45?10:8;if(r()<.62)q(.8,2+4*r(),4+8*r(),tons[floor(r()*5)],36,s*w,(r()*2-1)*h,z,0,(r()-.5)*.12);else q(3+6*r(),.8,4+8*r(),tons[floor(r()*5)],36,(r()*2-1)*w*.7,(z<-20?8.6:z<45?11.6:10.6),z,(r()-.5)*.2)}
  for(let i=0;i<22;i++)for(const s of [-1,1])if((i*7)%5)q(.5,1.1,1.9,(i*3)%7?0xffe6a8:VERMELHO,255,s*(i<8?10.3:13.8),-3.4,-56+i*5.2)
  // The bridge, with its row of red windows, and the masts.
  q(15,8,20,CLARO,34,0,18,18);q(11,7,13,FERRO,34,0,25,20);q(11.6,1.8,13.6,VERMELHO,255,0,26,20);q(13,1.6,15,FERRUGEM,34,0,29,20);for(const [x,z,h] of [[-3.5,22,14],[3,24,19],[0,16,9]])l.push([tora(.5,.18,h,CLARO,70,6),em(x,29.6,z)],[bola(.8,VERMELHO,255,8),em(x,29.6+h,z)]);l.push([forma(new T.SphereGeometry(5,14,6,0,PI*2,0,PI*.42),CLARO,60),em(0,33,29,0,1,-2.1)])
  // A fin, and arms at the sides.
  {const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.9,0,-14,.9,0,-14,-.9,0,16,.9,0,16,-.3,24,17,.3,24,17],3));g.setIndex([0,2,4,1,5,3,0,4,1,1,4,5,2,3,4,3,5,4]);const n=g.toNonIndexed();n.computeVertexNormals();l.push([forma(n,ROXO,40),em(0,10,58)]);for(const s of [-1,1])l.push([forma(n.clone(),FERRUGEM,40),em(s*11,-1,56,0,.8,0,-s*1.75)])}
  for(const s of [-1,1]){q(9,9,40,0x4a4558,36,s*17,-3,24);q(9.4,2,40.4,LARANJA,36,s*17,-3,24);l.push([forma(new T.CylinderGeometry(3.6,3.6,44,10).rotateX(PI/2),CLARO,60),em(s*17,4,22)]);for(let i=0;i<5;i++)l.push([argola(3.9,.5,ESCURO,60,14),em(s*17,4,4+i*9)])}
  // The mouth: two jaws, teeth, the furnace in it, and eyes over all.
  q(25,11,30,FERRO,34,0,8,-72);q(26,3,31,ROXO,40,0,12.4,-72);q(23,6,28,0x4a4558,34,0,-13.6,-70);q(24,2,29,FERRUGEM,34,0,-17,-70);q(20,14,4,ESCURO,40,0,-4,-60);q(18,10,1,LARANJA,255,0,-4,-62.4)
  for(let i=0;i<7;i++){const x=-10.2+i*3.4;for(const [y,d,h] of [[2.6,1,6.4],[-10.4,-1,5.6]]){const g=new T.ConeGeometry(1.75,h,4);g.translate(0,-h/2,0);if(d<0)g.rotateX(PI);l.push([forma(g,0xe8e2d0,60),em(x,y,-85.4)])}}
  for(const s of [-1,1]){for(let i=0;i<5;i++)for(const [y,d,h] of [[2.6,1,5.4],[-10.4,-1,4.6]]){const g=new T.ConeGeometry(1.6,h,4);g.translate(0,-h/2,0);if(d<0)g.rotateX(PI);l.push([forma(g,0xe8e2d0,60),em(s*11.4,y,-81+i*4)])}q(7.5,3,1.2,VERMELHO,255,s*7.4,9,-87.2,0,0,-s*.34);q(9,2,2.4,ESCURO,50,s*7.4,11.4,-87,0,0,-s*.34);l.push([tora(1.5,.3,17,CLARO,60,6),em(s*9,12,-66,0,1,.5,-s*.5)]);l.push([argola(3,.7,CLARO,60,14),em(s*13.4,-6,-62,PI/2)])}
  // What drives it: bells, dark within (the fire is theirs that break: PARTES).
  for(const o of PARTES){const [x,y,z]=o.em;if(o.tipo==='motor')l.push([forma(new T.CylinderGeometry(9.4,6.6,15,14,1,true).rotateX(PI/2),CLARO,50),em(x,y,z-6)],[forma(new T.CylinderGeometry(8.6,5.8,14,14,1,true).rotateX(PI/2).scale(-1,1,1),ESCURO,50),em(x,y,z-6)],[argola(9.4,.9,LARANJA,40,18),em(x,y,z+1.4)],[forma(new T.CylinderGeometry(7,8,16,12).rotateX(PI/2),FERRO,40),em(x,y,z-19)]);else if(o.tipo==='canhao')l.push([bola(4.4,0x4a4456,40,12),em(x,y,z)],[argola(4.5,.7,FERRUGEM,40,16),em(x,y,z,0,1,PI/2)])}
  void abs;return feito=junta(l)
}
