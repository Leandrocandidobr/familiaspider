// The great ones of the streets, each waiting at a ring of light of their
// own: Doutor Sucata, in a machine put together out of cars, on the bridge;
// Pequizão, the pequi gone wrong, in Praça Cívica; and Lagartão, who came
// up out of the sea for a bowl of noodles, in the great crossing of Shibuya. As everything here,
// nobody is hurt and nobody can lose. Each strikes in turn, always showing
// where it will fall; what it does leaves an opening, and enough blows there
// leave it dizzy, with its weak place in reach.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {fala} from '../ui/fala.js'
import {borda} from './mira.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0)
const tint=(g,hex,glow=0,kind=0)=>{
  g=g.index?g.toNonIndexed():g
  const c=new T.Color(hex),n=g.attributes.position.count,color=new Float32Array(n*3),surface=new Float32Array(n*3)
  for(let i=0;i<n;i++){color.set([c.r,c.g,c.b],3*i);surface.set([kind,glow,1],3*i)}
  g.setAttribute('color',new T.BufferAttribute(color,3));g.setAttribute('surface',new T.BufferAttribute(surface,3));return g
}
const all=l=>mergeGeometries(l),ball=(rx,ry,rz,x=0,y=0,z=0,n=16)=>new T.SphereGeometry(1,n,Math.round(n*.7)).scale(rx,ry,rz).translate(x,y,z)
const block=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z),rod=(r0,r1,l,n=14)=>new T.CylinderGeometry(r0,r1,l,n)
// Edges cut off, so that a box is a thing somebody made.
const cut=(w,h,d,b,x=0,y=0,z=0)=>{const s=new T.Shape(),W=w/2,H=h/2;s.moveTo(-W+b,-H);s.lineTo(W-b,-H);s.lineTo(W,-H+b);s.lineTo(W,H-b);s.lineTo(W-b,H);s.lineTo(-W+b,H);s.lineTo(-W,H-b);s.lineTo(-W,-H+b);s.closePath();return new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b*.6,bevelOffset:-b*.6,bevelSegments:1}).translate(x,y,z-d/2+b)}
const aim=(g,x,y,z,dx,dy,dz)=>g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,V(dx,dy,dz).normalize())).translate(x,y,z)
const wheel=(r,w,x,y,z,axis='x')=>{const l=[tint(new T.TorusGeometry(r*.74,r*.28,10,22),0x1d1c20),tint(rod(r*.52,r*.52,w,16).rotateX(Math.PI/2),0xb9bec4,0,4),tint(rod(r*.18,r*.18,w*1.15,10).rotateX(Math.PI/2),0x50555c)];return l.map(g=>{if(axis==='x')g.rotateY(Math.PI/2);else if(axis==='y')g.rotateX(Math.PI/2);return g.translate(x,y,z)})}
// A small car, nose along +z.
const carro=(cor,s=1)=>all([tint(cut(1.5,.55,3.0,.12,0,.45,0),cor),tint(cut(1.3,.55,1.5,.14,0,.93,-.15),cor),tint(block(1.12,.38,1.56,0,.93,-.15),0x2a4a60,.05),tint(block(1.34,.34,1.1,0,.93,-.15),0x2a4a60,.05),tint(block(1.54,.12,.16,0,.28,1.48),0xb9bec4),tint(block(1.54,.12,.16,0,.28,-1.48),0xb9bec4),
  ...[-1,1].flatMap(k=>[tint(ball(.14,.12,.05,k*.52,.50,1.47,10),0xfff0c0,.8),tint(block(.24,.12,.05,k*.5,.50,-1.48),0xe2302a,.6),...wheel(.34,.22,k*.74,.30,.95),...wheel(.34,.22,k*.74,.30,-.95)])]).scale(s,s,s)
const FERRO=0x4a4f57,ACO=0xb9bec4,OURO=0xe0a92e,FERRUGEM=0xa4532c

// --- Doutor Sucata -----------------------------------------------------------
function sucata(mesh,pivo){
  const corpo=pivo(0,3.55,0),tronco=pivo(0,.7,0,corpo),cabine=pivo(0,3.15,.15,tronco)
  mesh(all([tint(cut(2.0,1.0,1.6,.16),FERRO),...[-1,1].flatMap(s=>[tint(rod(.42,.42,.5,16).rotateZ(Math.PI/2).translate(s*1.0,-.15,0),OURO)]),...[0,1,2,3].map(i=>tint(rod(.13,.13,.45,10).translate(-.6+i*.4,.5,-.55),FERRUGEM))]),corpo)
  // The chest is the front of a lorry, and its grille a mouth.
  mesh(all([tint(cut(3.5,2.7,2.3,.26,0,1.45,0),0xb63a28),tint(cut(3.7,.42,2.5,.10,0,.42,0),0xe0a92e),tint(block(2.5,.95,.12,0,1.12,1.16),0x17181c),...[-5,-4,-3,-2,-1,0,1,2,3,4,5].map(i=>tint(new T.ConeGeometry(.11,.42,4).rotateX(i%2?Math.PI:0).translate(i*.22,1.12+(i%2?.24:-.24),1.24),0xeee6d2)),
    ...[-1,1].flatMap(s=>[tint(rod(.36,.36,.16,20).rotateX(Math.PI/2).translate(s*1.15,2.05,1.16),ACO),tint(ball(.29,.29,.12,s*1.15,2.05,1.24),0xffd06a,1.1),tint(block(.86,.14,.30,s*1.12,2.44,1.16).rotateZ(0),0x23262b)]),
    tint(cut(3.6,.34,2.4,.10,0,2.88,0),FERRO),tint(block(.9,.36,.06,0,.42,1.27),0xf1ece0),tint(block(.7,.05,.02,0,.42,1.31),0x23262b),
    ...[-1,1].flatMap(s=>[tint(rod(.16,.19,2.4,12).translate(s*.85,3.2,-1.12),FERRO),tint(new T.TorusGeometry(.19,.05,6,16).rotateX(Math.PI/2).translate(s*.85,4.4,-1.12),OURO),tint(ball(.15,.22,.15,s*.85,4.45,-1.12,10),0xff7a22,1.2),...wheel(.86,.62,s*2.05,2.15,0)]),
    tint(cut(1.7,1.7,.7,.14,0,1.6,-1.35),FERRO),...[0,1,2].map(i=>tint(block(1.3,.10,.10,0,1.1+i*.45,-1.74),FERRUGEM))]),tronco)
  // In the glass on top, the doctor himself.
  const doutor=pivo(0,.42,0,cabine)
  mesh(tint(all([rod(1.12,1.24,.34,24).translate(0,.1,0).toNonIndexed(),new T.TorusGeometry(1.08,.10,8,28).rotateX(Math.PI/2).translate(0,.28,0).toNonIndexed()]),OURO),cabine)
  mesh(all([tint(ball(.62,.52,.42,0,.22,0,16),0xf3f1ea),tint(block(.10,.55,.06,0,.34,.38),0x3a6ea8),tint(ball(.42,.46,.42,0,.98,.04,18),0xeab18c),tint(ball(.12,.13,.17,0,.93,.46,10),0xe39a78),...[-1,1].flatMap(s=>[tint(ball(.40,.17,.22,s*.42,1.12,-.10,12),0xf4f3ee),tint(ball(.24,.22,.2,s*.44,1.32,-.06,10),0xf4f3ee),tint(new T.TorusGeometry(.155,.045,8,18).translate(s*.18,1.06,.42),0x3b2a1a),tint(ball(.125,.125,.05,s*.18,1.06,.42,12),0x7ff0c8,.9),tint(ball(.24,.085,.10,s*.19,.80,.40,10).rotateZ(-s*.12),0xe9e7df),tint(block(.20,.05,.06,s*.18,1.27,.40).rotateZ(-s*.10),0xf4f3ee),tint(ball(.07,.10,.05,s*.42,.98,.04,8),0xe39a78)]),tint(ball(.16,.05,.05,0,.68,.40,10),0x5a1f1c)]),doutor)
  const vidro=mesh(new T.SphereGeometry(1.06,26,18,0,6.283,0,1.75).translate(0,.62,0),cabine,'vidro')
  // Legs: a tyre at the knee and a car for a shoe.
  const pernas=[1,-1].map((s,i)=>{const q=pivo(s*.95,-.15,0,corpo),j=pivo(0,-1.45,0,q),p=pivo(0,-1.35,0,j)
    mesh(all([tint(rod(.30,.36,1.4,14).translate(0,-.7,0),FERRO),tint(rod(.12,.12,1.3,8).translate(s*.30,-.7,.18),OURO)]),q);mesh(all([...wheel(.50,.5,0,0,0),tint(cut(.78,1.15,.8,.12,0,-.72,0),0xd98a2b),tint(block(.5,.7,.06,0,-.72,.42),FERRO)]),j);mesh(carro([0x2f6fae,0x3f8a4e][i],.86).translate(0,-.62,.42),p);return {s,q,j,p}})
  const bracos=[1,-1].map((s,i)=>({s,ombro:V(s*2.25,2.15,0),L:[2.15,2.35],upper:mesh(all([tint(rod(.30,.34,1,14).translate(0,.5,0),FERRO),tint(rod(.40,.40,.10,14).translate(0,.45,0),OURO)])),fore:mesh(all([tint(rod(.42,.32,1,14).translate(0,.5,0),0xd98a2b),tint(rod(.48,.48,.08,14).translate(0,.8,0),FERRO)])),elbow:mesh(all(wheel(.46,.46,0,0,0))),
    mao:mesh(carro([0xd9b02c,0x8a4aa0][i],1.05).rotateX(-Math.PI/2).translate(0,-.7,-.45)),at:V(s*3.2,2.2,1.6),to:V(s*3.2,2.2,1.6)}))
  return {corpo,tronco,cabeca:cabine,doutor,pernas,bracos,vidro,quadril:3.55,peito:V(0,5.6,0),raio:2.0,alto:8.6}
}
// --- Pequizão -------------------------------------------------------------------
function pequi(mesh,pivo){
  const corpo=pivo(0,3.0,0),bola=pivo(0,0,0,corpo)
  // The rind, in lobes, split open in front.
  const casca=new T.IcosahedronGeometry(2.25,5).toNonIndexed(),p=casca.attributes.position
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),l=1+.075*Math.cos(a*4)*(1-(y/2.25)**2)+.02*Math.sin(x*9+y*7)*Math.sin(z*8);p.setXYZ(i,x*l*1.04,y*l*.98,z*l)}
  casca.computeVertexNormals()
  const verde=tint(casca,0x5f9a34),c=verde.attributes.color,q=verde.attributes.position
  for(let i=0;i<q.count;i++){const n=.80+.24*Math.sin(q.getX(i)*3.1+q.getY(i)*2.2)*Math.sin(q.getZ(i)*2.7+1)+.10*Math.sin(q.getY(i)*7);c.setXYZ(i,c.getX(i)*n,c.getY(i)*n,c.getZ(i)*n)}
  mesh(verde,bola)
  const espinho=(k,l=.6)=>{const y=1-2*(k+.5)/46,a=k*2.39996,r=Math.sqrt(1-y*y);return [r*Math.sin(a),y,r*Math.cos(a),l]}
  mesh(all(Array.from({length:46},(_,k)=>espinho(k)).filter(([x,y,z])=>!(z>.45&&Math.abs(x)<.75)).map(([x,y,z,l])=>tint(aim(new T.ConeGeometry(.17,l,6).translate(0,l/2,0),x*2.26,y*2.2,z*2.22,x,y,z),0xf0dc9a))),bola)
  const rosto=pivo(0,0,0,bola)
  mesh(all([...[-1,1].flatMap(s=>[tint(ball(.52,.56,.22,s*.74,.52,2.06,18),0xfdf7e6,.08),tint(ball(.20,.25,.10,s*.62,.46,2.26,12),0xc42a1c,.35),tint(ball(.09,.12,.06,s*.60,.46,2.34,10),0x160c0a),tint(cut(1.15,.26,.34,.08,0,0,0).rotateZ(-s*.42).translate(s*.76,1.12,2.08),0x2f5a1c)]),
    tint(ball(1.10,.58,.30,0,-.72,1.98,22),0x3a120e),tint(ball(.62,.24,.20,0,-1.02,2.10,14),0xd8465a),...[-4,-3,-2,-1,0,1,2,3,4].flatMap(i=>[tint(new T.ConeGeometry(.12,.40,5).rotateX(Math.PI).translate(i*.225,-.36-.035*i*i*.5,2.20),0xfff3cf),i%2?tint(new T.ConeGeometry(.11,.34,5).translate(i*.215,-1.10+.03*i*i*.5,2.18),0xfff3cf):tint(ball(.01,.01,.01),0xfff3cf)])]),rosto)
  // The kernel: yellow, and sorry to be seen.
  const miolo=mesh(all([tint(ball(1.38,1.30,.62,0,-.05,1.82,24),0xffc61e,.42),...Array.from({length:22},(_,k)=>{const a=k*2.4,r=1.05*Math.sqrt(k/22);return tint(aim(new T.ConeGeometry(.045,.26,5).translate(0,.13,0),r*Math.sin(a),-.05+r*Math.cos(a)*.95,2.36-.25*r*r,.4*Math.sin(a),.4*Math.cos(a),1),0x9a5a12)}),...[-1,1].map(s=>tint(new T.TorusGeometry(.17,.05,6,14).translate(s*.42,.25,2.44),0x4a2208)),tint(ball(.20,.14,.06,0,-.38,2.45,10),0x4a2208)]),bola);miolo.visible=false
  const copa=pivo(0,2.05,0,bola)
  mesh(all([tint(rod(.20,.30,.9,10).translate(0,.3,0),0x6b4a2a),...Array.from({length:9},(_,k)=>{const a=k/9*6.283,g=new T.SphereGeometry(1,12,8).scale(.42,.07,1.05).translate(0,0,1.0).rotateX(-.25-.25*(k%2)).rotateY(a).translate(0,.45+.12*(k%3),0);return tint(g,k%2?0x3f7f2c:0x5aa03a)})]),copa)
  const pernas=[1,-1].map(s=>{const q=pivo(s*.95,-1.75,0,corpo),j=pivo(0,-.62,.1,q),p=pivo(0,-.55,-.1,j);mesh(tint(rod(.34,.26,.72,10).translate(0,-.32,.05),0x6b4a2a),q);mesh(tint(all([rod(.27,.30,.62,10).translate(0,-.28,-.05).toNonIndexed(),ball(.30,.28,.30).toNonIndexed()]),0x7d5832),j);mesh(all([tint(ball(.52,.26,.72,0,.02,.28,14),0x54401f),...[-1,0,1].map(i=>tint(ball(.17,.15,.24,i*.30,-.02,.92,8),0x7d5832))]),p);return {s,q,j,p}})
  const bracos=[1,-1].map(s=>({s,ombro:V(s*1.95,.35,0),L:[1.85,1.95],upper:mesh(tint(rod(.24,.30,1,10).translate(0,.5,0),0x6b4a2a)),fore:mesh(all([tint(rod(.36,.24,1,10).translate(0,.5,0),0x7d5832),tint(aim(new T.ConeGeometry(.10,.4,5),0,.6,.34,0,.2,1),0xf0dc9a)])),elbow:mesh(tint(ball(.34,.34,.34),0x4f8a30)),
    mao:mesh(all([tint(ball(.62,.52,.56,0,0,0,14),0x5f9a34),...[-1,0,1].map(i=>tint(ball(.19,.20,.40,i*.34,-.10,.50,10),0x54882e)),tint(ball(.17,.17,.32,s*-.55,-.05,.10,8),0x54882e),...[-1,0,1].map(i=>tint(aim(new T.ConeGeometry(.09,.32,5).translate(0,.16,0),i*.3,.42,.0,i*.4,1,0),0xf0dc9a))])),at:V(s*3,1.2,1.4),to:V(s*3,1.2,1.4)}))
  return {corpo,tronco:bola,bola,cabeca:rosto,rosto,miolo,pernas,bracos,quadril:3.0,peito:V(0,3.0,0),raio:2.3,alto:6}
}
// --- Lagartão -------------------------------------------------------------------
// A great lizard, more belly than anything, with a noodle bowl for a hat.
function lagarto(mesh,pivo){
  const PELE=0x2f8f7a,ESCURO=0x1f6a60,CLARO=0xf2d9a0,PLACA=0x54e0ff,GARRA=0xf4ecd8
  const pele=(g,cor=PELE)=>{const m=tint(g,cor),c=m.attributes.color,q=m.attributes.position;for(let i=0;i<q.count;i++){const n=.90+.12*Math.sin(q.getX(i)*5.1+q.getY(i)*3.7)*Math.sin(q.getZ(i)*4.3+q.getY(i)*2.1);c.setXYZ(i,c.getX(i)*n,c.getY(i)*n,c.getZ(i)*n)}return m}
  const corpo=pivo(0,3.3,0),tronco=pivo(0,.6,0,corpo),cabeca=pivo(0,3.35,.75,tronco)
  mesh(all([pele(ball(1.75,1.35,1.65,0,0,-.1,22)),tint(ball(1.25,1.15,.55,0,.05,1.18,18),CLARO)]),corpo)
  // The belly in bands, the back in plates that shine.
  mesh(all([pele(ball(1.95,2.05,1.75,0,1.15,0,26)),tint(ball(1.52,1.72,.62,0,.95,1.28,22),CLARO),...[0,1,2,3,4].map(i=>tint(ball(1.36-.12*Math.abs(i-2),.055,.10,0,.05+i*.48,1.80-.10*Math.abs(i-1.6),16),0xd9b678)),pele(ball(1.25,1.0,1.15,0,2.75,.35,18)),
    ...[0,1,2,3].flatMap(i=>[tint(aim(new T.ConeGeometry(.62-.07*i,1.55-.16*i,4).scale(.28,1,1).translate(0,.6,0),0,2.75-i*.85,-1.05-.42*Math.sin((i+.6)*.9),0,.62-.22*i,-1),PLACA,.38),...[-1,1].map(s=>tint(aim(new T.ConeGeometry(.28,.75,4).scale(.35,1,1).translate(0,.28,0),s*.72,2.45-i*.8,-1.05-.35*Math.sin((i+.6)*.9),s*.5,.5-.2*i,-1),PLACA,.30))])]),tronco)
  // The head: a long mouth, round eyes, two stubs of horn; the jaw apart.
  const rosto=pivo(0,0,0,cabeca)
  mesh(all([pele(ball(1.02,.86,1.0,0,.45,.1,20)),pele(ball(.78,.46,.98,0,.32,1.05,18)),pele(ball(.52,.22,.4,0,.62,1.62,12),ESCURO),...[-1,1].flatMap(s=>[tint(ball(.36,.40,.30,s*.62,.92,.62,16),0xfffbe8,.1),tint(ball(.17,.21,.10,s*.60,.93,.90,12),0x1d1512),tint(ball(.055,.06,.04,s*.56,1.02,.985,8),0xffffff,.7),pele(ball(.42,.16,.32,s*.62,1.24,.58,12).rotateZ(-s*.12),ESCURO),tint(ball(.07,.05,.05,s*.20,.74,1.92,8),0x14302c),tint(aim(new T.ConeGeometry(.16,.55,8).translate(0,.2,0),s*.62,1.12,-.18,s*.5,1,-.3),GARRA),tint(ball(.24,.13,.05,s*.80,.36,.90,10),0xf08a7a)]),
    ...[-3,-2,-1,1,2,3].map(i=>tint(new T.ConeGeometry(.085,.26,5).rotateX(Math.PI).translate(i*.20,.02,1.62-.10*i*i*.35),0xffffff))]),rosto)
  const queixo=pivo(0,.12,.25,cabeca)
  mesh(all([pele(ball(.70,.24,.92,0,-.12,.72,16)),tint(ball(.52,.14,.72,0,.00,.78,14),0xd8465a),tint(ball(.26,.09,.44,0,.08,.92,12),0xf2707a),...[-2,-1,1,2].map(i=>tint(new T.ConeGeometry(.08,.22,5).translate(i*.24,.14,1.34-.10*i*i*.4),0xffffff))]),queixo)
  // The bowl, upside down, its noodles over one eye.
  const tigela=pivo(.10,1.18,-.05,cabeca)
  mesh(all([tint(new T.SphereGeometry(.86,22,12,0,6.283,0,1.45).scale(1,.72,1),0xd8261c),tint(new T.TorusGeometry(.86,.07,8,26).rotateX(Math.PI/2).translate(0,.08,0),0xf4ecd8),tint(rod(.34,.30,.12,18).translate(0,.64,0),0xd8261c),...Array.from({length:9},(_,k)=>{const w=-1.5+k*.36,l=.38+.22*((k*7)%4)/3;return tint(new T.TubeGeometry(new T.CatmullRomCurve3([V(.84*Math.sin(w),.06,.84*Math.cos(w)),V(.95*Math.sin(w),-.12,.95*Math.cos(w)),V(.93*Math.sin(w+.08),-.12-l,.93*Math.cos(w+.08))]),6,.045,5),0xffe08a)}),tint(rod(.17,.17,.05,14).rotateX(1.2).translate(.62,-.06,.70),0xfff4e8),tint(ball(.07,.07,.03,.64,-.03,.74,8),0xf2809a)]),tigela)
  const pernas=[1,-1].map(s=>{const q=pivo(s*1.15,-.55,0,corpo),j=pivo(0,-1.15,.25,q),p=pivo(0,-1.0,-.2,j);mesh(pele(ball(.82,1.05,.95,0,-.35,.05,16)),q);mesh(pele(all([rod(.42,.52,1.05,14).translate(0,-.45,-.08).toNonIndexed(),ball(.50,.46,.50).toNonIndexed()]),ESCURO),j);mesh(all([pele(ball(.68,.34,.98,0,-.12,.34,16)),...[-1,0,1].map(i=>tint(aim(new T.ConeGeometry(.15,.46,6).translate(0,.16,0),i*.38,-.16,1.18,0,-.15,1),GARRA))]),p);return {s,q,j,p}})
  const bracos=[1,-1].map(s=>({s,ombro:V(s*1.65,2.05,.45),L:[1.55,1.65],upper:mesh(pele(rod(.34,.42,1,12).translate(0,.5,0))),fore:mesh(pele(rod(.40,.30,1,12).translate(0,.5,0),ESCURO)),elbow:mesh(pele(ball(.38,.38,.38))),
    mao:mesh(all([pele(ball(.48,.40,.46,0,0,0,14)),...[-1,0,1].map(i=>tint(aim(new T.ConeGeometry(.12,.48,6).translate(0,.2,0),i*.28,-.05,.36,i*.12,-.15,1),GARRA))])),at:V(s*2.6,2.4,2.0),to:V(s*2.6,2.4,2.0)}))
  // The tail, in links, each on the one before.
  const cauda=[];let pai=corpo;for(let i=0;i<6;i++){const n=pivo(0,i?0:-.35,i?-1.18:-1.15,pai),r0=1.02-.16*i,r1=.90-.16*i;mesh(all([pele(ball(r0,r0*.92,.95,0,0,-.45,14),i%2?PELE:ESCURO),tint(ball(r0*.62,r0*.42,.8,0,-r0*.52,-.45,10),CLARO),tint(aim(new T.ConeGeometry(.36-.045*i,.95-.12*i,4).scale(.3,1,1).translate(0,.35,0),0,r1*.72,-.45,0,1,-.35),PLACA,.34)]),n);cauda.push(n);pai=n}
  return {corpo,tronco,cabeca,rosto:null,queixo,tigela,cauda,pernas,bracos,quadril:3.3,peito:V(0,5,0),raio:2.1,alto:8.2,boca:V(0,7.4,2.6)}
}
export const CHEFES={
  lagarto:{nome:'Lagartão',hp:200,faz:lagarto,tom:[.25,1.5,1.9],chama:'LAGARTÃO: entre no círculo pra lutar!',
    chega:['RÓÓÓAR! Que cheirinho bom... cadê o LÁMEN dessa cidade?','Vou comer tudo! O prato, a mesa e o poste!'],
    perde:['Ufa... eu só estava com fome. Ninguém me avisou que tinha que pagar.','Desculpa a bagunça! Vou lavar os pratos e depois dormir no mar.'],golpes:['sopro','martelo','rabo','sopro','pisao'],grito:'RÓÓÓAR!',fraco:'Ele ficou tonto! Bate na barriga dele!'},
  sucata:{nome:'Doutor Sucata',hp:210,faz:sucata,tom:[2.0,.45,.2],chama:'DOUTOR SUCATA: entre no círculo pra lutar!',
    chega:['Quem mandou vocês mexerem com os MEUS robôs?','Olha só o que eu fiz com os carros dessa cidade! Quero ver derrubar isso!'],
    perde:['Nããão! Meu robozão levou três anos pra ficar pronto!','Tá bom, tá bom... vou consertar todos os carros. Mas eu volto!'],golpes:['martelo','carro','martelo','pisao','carro'],grito:'QUEBRA TUDO!',fraco:'Ele ficou tonto! Bate na cabine de vidro!'},
  pequi:{nome:'Pequizão',hp:180,faz:pequi,tom:[1.9,1.4,.15],chama:'PEQUIZÃO: entre no círculo pra lutar!',
    chega:['RRRÁÁ! Ninguém mais vai me comer com arroz!','Cuidado com os meus espinhos!'],
    perde:['Ai, ai, ai... eu só estava bravo porque ninguém sabe roer direito.','Vou voltar pro meu pé. Podem me visitar!'],golpes:['rola','espinhos','martelo','pulo'],grito:'RRRÁÁ!',fraco:'Ele abriu! Bate no miolo amarelo!'}
}

export function chefao(ctx,all){
  const {motor,suit,play,tell,flash,pop,feel,heroes,foes,sparks,bar,quando=()=>{}}=all
  const material=ctx.material({side:T.DoubleSide,dynamic:true,name:'Chefão'}),glass=new T.MeshBasicMaterial({color:0xa8e4ff,transparent:true,opacity:.20,depthWrite:false})
  const lista=[],a=V(),b=V(),c=V(),d=V(),e=V(),pose=new T.Matrix4()
  // The ring on the floor where each waits.
  function posto({id,at,raio=15}){
    const C=CHEFES[id],m=new T.ShaderMaterial({name:'Desafio',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},tom:{value:new T.Color(...C.tom)}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform float t;uniform vec3 tom;varying vec2 q;void main(){float a=(1.-q.y)*(1.-q.y);a*=.6+.3*sin(q.y*18.-t*5.);a+=smoothstep(.92,1.,1.-q.y);gl_FragColor=vec4(tom*a*.8,1.);}'})
    const g=new T.Group();for(const [r0,r1,h] of [[2.1,2.1,1.6],[.7,1.1,70]]){const k=new T.Mesh(new T.CylinderGeometry(r0,r1,h,36,1,true).translate(0,h/2,0),m);k.frustumCulled=false;k.renderOrder=4;g.add(k)}
    g.position.set(...at);g.name='Desafio';ctx.scene.add(g)
    const o={id,C,at:V(...at),raio,g,m,descanso:0};lista.push(o);return o
  }
  const mark=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({name:'Alvo',transparent:true,depthWrite:false,uniforms:{k:{value:0},faixa:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 q;uniform float k,faixa;void main(){if(faixa>.5){float e=smoothstep(.80,.88,abs(q.x)),s=step(.5,fract(q.y*4.+k*3.))*.35;gl_FragColor=vec4(1.,.28,.10,max(e*.9,s+.12));return;}float r=length(q);if(r>1.)discard;float edge=smoothstep(.86,.90,r)*(1.-smoothstep(.97,1.,r)),c=1.05-.95*k,ring=smoothstep(c-.10,c-.04,r)*(1.-smoothstep(c,c+.03,r));gl_FragColor=vec4(mix(vec3(1.,.25,.08),vec3(1.,.8,.2),ring),max(max(edge,ring*.9),.20+.16*k));}'}))
  mark.visible=false;mark.renderOrder=2;ctx.scene.add(mark)
  const estrelas=Array.from({length:6},()=>{const s=new T.Shape();for(let i=0;i<10;i++){const w=i*Math.PI/5,q=i%2?.16:.36;s[i?'lineTo':'moveTo'](q*Math.sin(w),q*Math.cos(w))}const m=new T.Mesh(tint(new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),0xffd23a,.8),material);m.visible=false;m.frustumCulled=false;ctx.scene.add(m);return m})
  const part=kind=>({giant:kind,boss:true,kind:'chefao',p:V(0,-90,0),v:V(),yaw:0,turn:new T.Quaternion(),tumble:V(),spin:0,wall:null,fly:false,guard:0,hp:1,size:kind==='mao'?1.5:2.1,big:true,mode:'gone',age:0,wait:9,phase:0,wraps:0,free:0,air:false,flip:1,fresh:0,daze:0,slow:0,hits:0,pose:null})
  const partes=[part('corpo'),part('mao'),part('cabeca')],[pCorpo,pMao,pCabeca]=partes
  const carros=[]

  let on=null,P=null,mode='',age=0,t=0,hp=0,daze=0,vez=0,yaw=0,golpe='',fase=0,passos=0,ajuda=0,bateu=false,busy=null,vel=V(),nota=0,cai=0,rolou=0
  const pos=V(),alvo=V(),dir=V(0,0,1),modelos={}
  function modelo(id){
    if(modelos[id])return modelos[id]
    const group=new T.Group();group.visible=false;ctx.scene.add(group)
    const linha=borda(),mesh=(geo,parent=group,como='')=>{const m=new T.Mesh(geo,como?glass:material);m.castShadow=!como;m.frustumCulled=false;if(como)m.renderOrder=3;else linha.de(m);parent.add(m);return m}
    const pivo=(x,y,z,parent=group)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
    return modelos[id]={group,linha,...CHEFES[id].faz(mesh,pivo)}
  }
  const perto=()=>heroes().reduce((m,h)=>{const q=h.motor.position.distanceTo(pos);return !m||q<m.q?{h,q}:m},null)?.h
  const chao=(x,z,y=pos.y)=>motor.below(x,y+4,z,14)?.y??y
  const poe=(m,k=0)=>{mode=m;age=0;fase=k;bateu=false}
  function comeca(o){
    if(on)return
    on=o;P=modelo(o.id);P.group.visible=true;hp=o.C.hp;daze=vez=ajuda=0;pos.copy(o.at);pos.y=chao(o.at.x,o.at.z,o.at.y);d.subVectors(motor.position,pos);yaw=Math.atan2(d.x,d.z);poe('chega');cai=34
    P.miolo&&(P.miolo.visible=false);P.rosto&&(P.rosto.visible=true)
    for(const f of partes){f.chefe=api;f.mode='gone';if(!foes.includes(f))foes.push(f)}
    for(const f of foes)if(!f.giant&&all.vivo(f)){f.mode='gone';f.age=0}
    for(const h of heroes()){d.subVectors(h.motor.position,pos).setY(0);const l=d.length();if(l<6){d.normalize();if(l<.1)d.set(0,0,1);h.motor.fling(d.x*14,8,d.z*14)}}
    o.g.visible=false;bar(true,1,o.C.nome);play('alert');tell(o.C.nome.toUpperCase()+'!',3);quando(true)
  }
  function impacto(x,y,z,R,forca){
    a.set(x,y,z);suit.ring(a.clone().setY(y+.12),R*1.25,.5,[2.4,1.2,.4]);suit.ring(a.clone().setY(y+.2),R*.7,.35,[2.4,2,1]);suit.shatter(a.clone(),14,8,y);play('quake',1.2);play('heavy');feel(true);ctx.quebra?.nuvem(a.clone().setY(y+.6),R*.5,1.2,V(0,1,0),.6)
    for(const h of heroes()){const p=h.motor.position;b.subVectors(p,a);if(Math.hypot(b.x,b.z)<R&&p.y<y+1.9&&p.y>y-2)h.harm(forca,b.setY(0).normalize().clone())}
  }
  const bem=(f,heavy)=>{a.copy(f.p).y+=f===pCabeca?1.6:1;flash(a,heavy?1.1:.7);pop(a,['POW!','TUM!','CLANG!','BLAM!','PÁ!'][Math.floor(Math.random()*5)]);play(heavy?'heavy':'hit',1);if(on?.id==='sucata')play('clang');feel(heavy)}
  function struck(f,hurt,heavy){
    if(!on||mode==='chega'||mode==='fim')return
    const k=f===pCabeca?1.8:f===pMao?1.15:.55;hp-=hurt*k;if(nota<=0||heavy){nota=.12;bem(f,heavy)}
    if(mode!=='tonto'){daze+=hurt*(f===pMao?1.25:.6);if(daze>13&&mode!=='rolando')tonto()}
    bar(true,Math.max(0,hp/on.C.hp),on.C.nome)
    if(hp<=0)return perdeu()
    if(ajuda<(hp<on.C.hp*.35?2:hp<on.C.hp*.68?1:0)){ajuda++;tell(on.id==='sucata'?'Ele chamou os robôs!':'Ele chamou ajuda!',1.8);play('alert');all.chama(ajuda===1?['sucata','bomba']:['salta','sucata','bomba'],pos)}
  }
  // A car still over its head comes down beside it.
  function larga(){const m=step.carga;if(!m)return;step.carga=null;const to=pos.clone().addScaledVector(d.set(Math.sin(yaw),0,Math.cos(yaw)),-3);carros.push({m,to,age:0,time:1,v:V(to.x-m.position.x,to.y-m.position.y+10,to.z-m.position.z)})}
  function tonto(){larga();daze=0;poe('tonto');busy=null;mark.visible=false;a.copy(pos).y+=P.alto*.8;pop(a,'TONTO!');tell(on.C.fraco,2.6);play('scrap');play('tonto')}
  function perdeu(){larga();poe('fim');hp=0;mark.visible=false;for(const f of partes)f.mode='gone';play('grito')}
  function acaba(){
    larga()
    const o=on;P.group.visible=false;on=null;o.descanso=50;bar(false);for(const f of partes){const i=foes.indexOf(f);if(i>=0)foes.splice(i,1)}
    for(const s of estrelas)s.visible=false;quando(false)
  }
  // Which blow comes next, and where it is meant for.
  function escolhe(){
    golpe=on.C.golpes[vez++%on.C.golpes.length];const q=perto()?.motor.position??motor.position;alvo.copy(q)
    dir.subVectors(q,pos).setY(0);const l=dir.length();if(l>.1)dir.divideScalar(l);else dir.set(Math.sin(yaw),0,Math.cos(yaw))
    if(golpe==='martelo'&&l>11)golpe=on.id==='sucata'?'carro':'pulo'
    poe('mira');if(Math.random()<.6){a.copy(pos).y+=P.alto;pop(a,on.C.grito);play('roar')}
  }
  const local=(p,out)=>out.copy(p).sub(pos).applyAxisAngle(up,-yaw)
  function anda(dt,v,to){
    d.subVectors(to,pos).setY(0);const l=d.length();if(l<.05)return 0
    d.divideScalar(l);const s=Math.min(l,v*dt);a.copy(pos).addScaledVector(d,s)
    // Not out of its own ground, nor off an edge, nor through a wall.
    if(a.distanceTo(on.at)>on.raio)return 0
    const y=motor.below(a.x,pos.y+1.6,a.z,3.2)?.y;if(y==null)return 0
    b.copy(pos).setY(pos.y+3);c.copy(b).addScaledVector(d,s+P.raio);if(motor.geo.cast(b,c,.6,false)<s+P.raio-.05)return 0
    pos.set(a.x,y,a.z);passos+=s;return s/dt
  }
  function step(dt){
    t+=dt;nota-=dt
    for(let i=carros.length-1;i>=0;i--){const o=carros[i];o.age+=dt;o.v.y-=20*dt;o.m.position.addScaledVector(o.v,dt);o.m.rotateX(5*dt);o.m.rotateZ(2*dt);if(o.age>o.time){impacto(o.to.x,o.to.y,o.to.z,3.4,9);play('boom',.9);ctx.quebra?.estoura(o.to.clone().setY(o.to.y+.6),V(0,1,0),8,6);ctx.scene.remove(o.m);carros.splice(i,1);mark.visible=false}}
    for(const o of lista){
      o.m.uniforms.t.value=t;o.descanso-=dt
      const q=motor.position,l=Math.hypot(q.x-o.at.x,q.z-o.at.z),y=Math.abs(q.y-o.at.y)
      o.g.visible=!on&&o.descanso<=0&&l<700
      if(on||o.descanso>0)continue
      if(l<26&&y<9&&!o.disse){o.disse=true;tell(o.C.chama,3)}else if(l>40)o.disse=false
      if(l<2.3&&y<2.4&&motor.action.mode!=='air'&&!all.ocupado())comeca(o)
    }
    if(!on)return
    age+=dt
    // Thicker while it is open to blows.
    P.linha.poe(mode==='chega'||mode==='fim'?0:mode==='tonto'?2:1)
    // Everyone gone: it goes back to waiting.
    if(mode!=='chega'&&!heroes().some(h=>h.motor.position.distanceTo(on.at)<75)){on.descanso=0;acaba();lista.forEach(o=>o.descanso=Math.min(o.descanso,2));return}
    const h=perto(),q=h?.motor.position??motor.position
    b.subVectors(q,pos);const quer=Math.atan2(b.x,b.z),erro=Math.atan2(Math.sin(quer-yaw),Math.cos(quer-yaw)),longe=Math.hypot(b.x,b.z)
    let v=0,lean=0,wob=0,sobe=0,gira=0;const [L,R]=P.bracos
    const solto=(k,y=1.6)=>k.to.set(k.s*(P.raio+1.25),y+.22*Math.sin(t*2+k.s),1.5)
    if(mode==='chega'){
      cai=Math.max(0,cai-dt*(18+age*26));sobe=cai;for(const k of P.bracos)k.to.set(k.s*(P.raio+1.6),P.alto*.8,.4)
      if(!cai&&!bateu){bateu=true;age=0;impacto(pos.x,pos.y,pos.z,6.5,11);ctx.quebra?.estoura(pos.clone().setY(pos.y+.4),V(0,1,0),16,9)}
      if(bateu){for(const k of P.bracos)solto(k,1.4);sobe=-.7*Math.exp(-age*4)*Math.cos(age*9);if(age>.9&&!fase){fase=1;play('roar');a.copy(pos).y+=P.alto;pop(a,on.C.grito);tell(on.C.chega[0],3.4)}if(age>1.9)poe('anda')}
    }else if(mode==='anda'){
      yaw+=erro*Math.min(1,2.4*dt);for(const k of P.bracos)solto(k)
      if(longe>5.2&&Math.abs(erro)<1)v=anda(dt,on.id==='sucata'?3.0:3.6,q)
      if(age>1.35+.5*Math.sin(vez*2.1))escolhe()
    }else if(mode==='mira'){
      const T0=golpe==='rola'?1.15:golpe==='espinhos'?.95:1.25,u=Math.min(1,age/T0)
      if(u<.7&&golpe!=='rola'&&golpe!=='sopro'){alvo.lerp(q,Math.min(1,6*dt))}else if((golpe==='rola'||golpe==='sopro')&&u<.6){dir.subVectors(q,pos).setY(0).normalize()}
      if(golpe!=='rola'&&golpe!=='sopro')dir.subVectors(alvo,pos).setY(0).normalize();yaw+=Math.atan2(Math.sin(Math.atan2(dir.x,dir.z)-yaw),Math.cos(Math.atan2(dir.x,dir.z)-yaw))*Math.min(1,7*dt)
      const reto=golpe==='rola'||golpe==='sopro'
      if(golpe==='martelo'){
        const l=local(alvo,c),far=Math.hypot(l.x,l.z),reach=Math.min(far,P.raio+4.2);if(far>P.raio+4)v=anda(dt,5.5,alvo)
        l.multiplyScalar(reach/(far||1));if(!busy)busy=l.x>0?L:R;busy.to.set(l.x*.6+busy.s*.6,P.alto*.95,l.z*.35);(busy===L?R:L).to.set(-busy.s*(P.raio+1.2),1.8,1.6)
        a.copy(l).applyAxisAngle(up,yaw).add(pos);const y=chao(a.x,a.z);mark.position.set(a.x,y+.09,a.z);mark.scale.set(3.1,1,3.1);step.at=(step.at??V()).set(a.x,y,a.z);lean=-.14
      }else if(golpe==='carro'){
        for(const k of P.bracos)k.to.set(k.s*1.1,P.alto+.9,.1);lean=-.16;mark.position.copy(alvo).setY(chao(alvo.x,alvo.z)+.09);mark.scale.set(3.4,1,3.4)
        if(!step.carga){step.carga=new T.Mesh(carro([0x2f6fae,0xc8342a,0x3f8a4e,0xe0a92e][vez%4],1.15),material);step.carga.castShadow=true;step.carga.frustumCulled=false;ctx.scene.add(step.carga);play('scrap')}
        step.carga.position.copy(pos).setY(pos.y+P.alto*(.3+.95*Math.min(1,u*1.6)));step.carga.rotation.set(0,yaw,.1*Math.sin(t*20))
      }else if(golpe==='pisao'||golpe==='pulo'){
        if(golpe==='pulo'){mark.position.copy(alvo).setY(chao(alvo.x,alvo.z)+.09);mark.scale.set(4.4,1,4.4)}else{mark.position.copy(pos).setY(pos.y+.09);mark.scale.set(8,1,8)}
        sobe=-.8*u;for(const k of P.bracos)k.to.set(k.s*(P.raio+1.7),1+4*u,.3)
      }else if(golpe==='rola'){
        mark.position.copy(pos).addScaledVector(dir,9).setY(pos.y+.10);mark.rotation.y=Math.atan2(dir.x,dir.z);mark.scale.set(2.3,1,9);wob=Math.sin(age*40)*.07*u;for(const k of P.bracos)k.to.set(k.s*1.6,3.2,1.9)
      }else if(golpe==='sopro'){
        // A deep breath: where it will go shows on the ground.
        mark.position.copy(pos).addScaledVector(dir,P.raio+8.5).setY(pos.y+.10);mark.rotation.y=Math.atan2(dir.x,dir.z);mark.scale.set(2.2,1,8.5);lean=-.22*u;for(const k of P.bracos)k.to.set(k.s*2.6,3.4,.6);wob=Math.sin(age*34)*.02*u
      }else if(golpe==='rabo'){
        mark.position.copy(pos).setY(pos.y+.09);mark.scale.set(P.raio+5.2,1,P.raio+5.2);lean=.16*u;for(const k of P.bracos)k.to.set(k.s*2.4,2.0,2.0)
      }else if(golpe==='espinhos'){sobe=-.5*u;wob=Math.sin(age*46)*.05*u;for(const k of P.bracos)k.to.set(k.s*1.5,2.6,1.9);mark.position.copy(pos).setY(pos.y+.09);mark.scale.set(P.raio+3,1,P.raio+3)}
      if(!reto)mark.rotation.y=0
      mark.visible=true;mark.material.uniforms.k.value=reto?t:u;mark.material.uniforms.faixa.value=reto?1:0
      if(age>T0){poe('bate');play('swish',.5);if(golpe!=='carro')mark.visible=false;vel.copy(pos)}
    }else if(mode==='bate'){
      if(golpe==='martelo'){
        lean=.24;const l=local(step.at,c);busy.to.set(l.x,.35,l.z)
        if(age>.16&&!bateu){bateu=true;busy.at.copy(busy.to);impacto(step.at.x,step.at.y,step.at.z,3.3,9)}
        a.copy(step.at);pMao.p.copy(a);if(bateu)pMao.mode='stand'
        if(age>2.5){busy=null;poe('anda')}
      }else if(golpe==='carro'){
        for(const k of P.bracos)k.to.set(k.s*1.0,P.alto*.6,3.2);lean=.26
        if(step.carga){const m=step.carga;step.carga=null;const T1=1.05,to=mark.position.clone();to.y-=.09;carros.push({m,to,age:0,time:T1,v:V((to.x-m.position.x)/T1,(to.y-m.position.y)/T1+10*T1,(to.z-m.position.z)/T1)});play('swish',.4)}
        if(age>1.8)poe('anda')
      }else if(golpe==='pisao'){
        sobe=age<.34?-.8+7.5*age:Math.max(0,1.75-(age-.34)*14)
        if(!sobe&&!bateu&&age>.3){bateu=true;impacto(pos.x,pos.y,pos.z,8,10)}
        for(const k of P.bracos)solto(k,2.4);if(age>1.7)poe('anda')
      }else if(golpe==='pulo'){
        const u=Math.min(1,age/.85);b.copy(vel).lerp(alvo,u);if(b.distanceTo(on.at)<on.raio)pos.set(b.x,chao(b.x,b.z),b.z);sobe=5.5*4*u*(1-u);for(const k of P.bracos)k.to.set(k.s*(P.raio+1.9),4.4,.2)
        if(u>=1&&!bateu){bateu=true;impacto(pos.x,pos.y,pos.z,4.8,10)}
        if(age>2.1)poe('anda')
      }else if(golpe==='espinhos'){
        if(!bateu){bateu=true;play('boom',.6);suit.ring(pos.clone().setY(pos.y+2.6),6,.4,[2,1.8,.6]);for(let i=0;i<14;i++){const w=i/14*6.283+yaw;b.set(Math.sin(w),.02,Math.cos(w));sparks.push({p:pos.clone().addScaledVector(b,P.raio+.4).setY(pos.y+1.1),v:b.clone().multiplyScalar(9),age:1.8})}}
        for(const k of P.bracos)k.to.set(k.s*(P.raio+2),3.4,.2);if(age>1.5)poe('anda')
      }else if(golpe==='sopro'){
        // Water, in a long stream of drops, low over the street.
        lean=.20;for(const k of P.bracos)k.to.set(k.s*2.7,2.6,1.2);if(!bateu){bateu=true;play('roar');play('sopro',.9)}
        if(age<1.35){
          step.gota=(step.gota??0)-dt;while(step.gota<=0){step.gota+=.06;const w=.10*Math.sin(age*7)+.05*(Math.random()-.5);b.copy(P.boca).applyAxisAngle(up,yaw).add(pos);c.copy(dir).applyAxisAngle(up,w);sparks.push({p:b.clone(),v:c.clone().multiplyScalar(17).setY(-(b.y-pos.y-1)/(.62+.35*Math.random())),age:1.6,cor:0x4fc8ff,r:1.7+.9*Math.random()})}
          if(Math.random()<dt*20)ctx.quebra?.nuvem(a.copy(pos).addScaledVector(dir,P.raio+4+11*Math.random()).setY(pos.y+.5),1.0,.8,V(0,1.5,0),.35)
        }else mark.visible=false
        if(age>2.3)poe('anda')
      }else if(golpe==='rabo'){
        // Round it goes; the way out is over the tail.
        const u=Math.min(1,age/.75);yaw+=dt*(u<1?8.6:0);wob=.10*Math.sin(age*9);for(const k of P.bracos)k.to.set(k.s*2.9,3.0,.8);if(!bateu){bateu=true;play('swish',.9);suit.ring(pos.clone().setY(pos.y+.4),P.raio+5,.5,[.5,1.8,2.2])}
        if(u<1)for(const h of heroes()){b.subVectors(h.motor.position,pos);const l=Math.hypot(b.x,b.z);if(l<P.raio+5&&b.y<1.7&&b.y>-1.5)h.harm(9,b.setY(.25).normalize().clone())}
        if(age>2.0){if(vez%2)tonto();else poe('anda')}
      }else if(golpe==='rola'){
        gira=1;const s=17*dt;a.copy(pos).addScaledVector(dir,s);const y=motor.below(a.x,pos.y+1.6,a.z,3.4)?.y;b.copy(pos).setY(pos.y+2.4);c.copy(b).addScaledVector(dir,s+P.raio)
        const parede=motor.geo.cast(b,c,.8,false)<s+P.raio-.05;rolou+=s/P.raio
        for(const h of heroes()){b.subVectors(h.motor.position,pos);if(Math.hypot(b.x,b.z)<P.raio+.5&&b.y<4)h.harm(10,b.setY(.2).normalize().clone())}
        if(Math.random()<dt*24)ctx.quebra?.nuvem(pos.clone().setY(pos.y+.4),1.2,.9,V(0,1,0),.5)
        if(parede||y==null||a.distanceTo(on.at)>on.raio||age>1.25){if(parede){impacto(pos.x,pos.y,pos.z,3,8);daze=99}rolou=0;if(parede||vez%2)tonto();else poe('anda')}else pos.set(a.x,y,a.z)
        for(const k of P.bracos)k.to.set(k.s*1.2,1.6,1.4)
      }
    }else if(mode==='tonto'){
      wob=Math.sin(t*3)*.10;lean=on.id==='sucata'?.5:.12;sobe=on.id==='sucata'?-1.7:-.6;for(const k of P.bracos)k.to.set(k.s*(P.raio+.9),.4,1.9)
      if(P.miolo&&age>.3){P.miolo.visible=true;P.rosto.visible=false}
      a.set(0,.1,P.raio+(on.id==='sucata'?1.9:.6)).applyAxisAngle(up,yaw).add(pos);pCabeca.p.copy(a);pCabeca.mode='stand'
      if(age>5.4){if(P.miolo){P.miolo.visible=false;P.rosto.visible=true}pCabeca.mode='gone';tell('Ele acordou!',1.3);poe('anda');play('roar')}
    }else if(mode==='fim'){
      wob=Math.sin(age*33)*.06*Math.max(0,1-age/3);lean=.3;sobe=-Math.min(2.0,age*.8);for(const k of P.bracos)k.to.set(k.s*(P.raio+1.2),.6,1.2);if(P.miolo){P.miolo.visible=true;P.rosto.visible=false}
      if(Math.floor(age*5)!==Math.floor((age-dt)*5)&&age<3){a.set((Math.random()-.5)*4,1+P.alto*.7*Math.random(),(Math.random()-.5)*2+1).applyAxisAngle(up,yaw).add(pos);flash(a,1.6);suit.ring(a.clone(),3.2,.4,[2.6,1.3,.4],false,V(0,0,1));suit.shatter(a.clone(),6,8,pos.y);play('boom',.7);feel(true)}
      if(age>3.2){
        const o=on;a.copy(pos).y+=2;for(let i=0;i<4;i++)suit.ring(a.clone(),5+3*i,.6+.15*i,[2.6,1.6,.4],i>0);play('boom');play('cheer');ctx.jukebox?.festa?.();ctx.quebra?.estoura(a.clone(),V(0,1,0),26,12);tell('VOCÊS VENCERAM O '+o.C.nome.toUpperCase()+'!',5)
        acaba();o.descanso=70;all.venceu?.(o.id);if(all.pagina)setTimeout(()=>fala(o.C.nome,o.C.perde),900)
        return
      }
    }
    if(mode!=='tonto')pCabeca.mode='gone';if(!(mode==='bate'&&golpe==='martelo'&&bateu))pMao.mode='gone'
    const cp=mode==='anda'||mode==='mira'||mode==='bate'&&golpe!=='rola'
    pCorpo.p.copy(pos);pCorpo.mode=cp?'stand':'gone'
    // Nobody stands inside it.
    if(mode!=='chega'&&mode!=='fim')for(const h of heroes()){const m=h.motor.position;b.subVectors(m,pos);const l=Math.hypot(b.x,b.z),r=P.raio*.8;if(l<r&&b.y<P.alto*.8&&b.y>-1&&l>1e-3){const x=pos.x+b.x/l*r,z=pos.z+b.z/l*r;if(motor.clear(x,m.y+.02,z)){m.x=x;m.z=z}}}
    // --- How it stands
    const G=P.group,k=Math.min(1,(mode==='bate'?16:6)*dt);G.position.copy(pos);G.position.y+=Math.max(0,sobe);G.rotation.y=yaw
    const agacha=Math.min(0,sobe);P.corpo.position.y+=(P.quadril+agacha+.10*Math.sin(passos*2.6)*(v?1:.25)+.05*Math.sin(t*2)-P.corpo.position.y)*Math.min(1,14*dt)
    P.tronco.rotation.x+=(lean-P.tronco.rotation.x)*k;P.tronco.rotation.z=wob+.035*Math.sin(passos*1.3);P.corpo.rotation.y=.10*Math.sin(passos*1.3)*(v?1:0)
    if(P.bola){if(gira)P.bola.rotation.x=rolou;else P.bola.rotation.x+=(lean-P.bola.rotation.x)*k;for(const p of P.pernas)p.q.visible=!gira}
    if(P.cauda){const bate=mode==='bate'&&golpe==='rabo';P.cauda.forEach((n,i)=>{const y=bate?-.42:.16*Math.sin(t*1.7-i*.7)+(v?.10*Math.sin(passos*1.3-i*.6):0);n.rotation.y+=(y-n.rotation.y)*Math.min(1,(bate?14:5)*dt);n.rotation.x+=((i<2?.13:-.07)-(bate?.04:0)-n.rotation.x)*Math.min(1,5*dt)})
      const abre=mode==='bate'&&golpe==='sopro'&&age<1.4?.62:mode==='chega'||mode==='mira'?.30+.10*Math.sin(t*14):mode==='tonto'?.34:.06+.05*Math.sin(t*2.1);P.queixo.rotation.x+=(abre-P.queixo.rotation.x)*Math.min(1,12*dt);P.tigela.rotation.z+=((mode==='tonto'||mode==='fim'?.42:.10+.04*Math.sin(t*2.4))-P.tigela.rotation.z)*Math.min(1,7*dt);P.cabeca.rotation.y=mode==='tonto'?.3*Math.sin(t*2.6):.10*Math.sin(t*1.1);P.cabeca.rotation.x=-P.tronco.rotation.x*.6}
    if(P.doutor){P.doutor.rotation.y=.35*Math.sin(t*1.3);P.doutor.position.y=.42+.05*Math.abs(Math.sin(t*(mode==='mira'?9:3)));P.doutor.rotation.z=mode==='tonto'?.25*Math.sin(t*4):0}
    for(const p of P.pernas){
      const w=passos*1.3+(p.s>0?0:Math.PI),s=v?Math.sin(w):0,ab=-agacha*.42;p.q.rotation.x+=(-.42*s-ab-p.q.rotation.x)*Math.min(1,12*dt);p.j.rotation.x+=((v?.55*Math.max(0,Math.cos(w)):0)+ab*2-p.j.rotation.x)*Math.min(1,12*dt);p.p.rotation.x=-p.q.rotation.x-p.j.rotation.x
      if(v&&Math.floor(w/Math.PI)!==p.n){p.n=Math.floor(w/Math.PI);if(p.s>0)play('quake',.28)}
    }
    G.updateMatrixWorld(true)
    for(const m of P.bracos){
      m.at.lerp(m.to,Math.min(1,(mode==='bate'?24:6)*dt))
      const from=e.copy(m.ombro).applyMatrix4(P.tronco.matrixWorld);G.worldToLocal(from);const to=b.copy(m.at),L0=m.L[0],L1=m.L[1];c.subVectors(to,from);const far=c.length(),l=Math.min(far,L0+L1-.02);c.divideScalar(far||1);to.copy(from).addScaledVector(c,l)
      const x=(L0*L0-L1*L1+l*l)/(2*l),y=Math.sqrt(Math.max(0,L0*L0-x*x)),out=d.set(m.s,.2,-.45);out.addScaledVector(c,-out.dot(c)).normalize();const mid=from.clone().addScaledVector(c,x).addScaledVector(out,y)
      for(const [n,p0,p1] of [[m.upper,from,mid],[m.fore,mid,to]]){n.position.copy(p0);a.subVectors(p1,p0);const w=a.length();n.quaternion.setFromUnitVectors(up,a.divideScalar(w||1));n.scale.set(1,w,1)}
      m.elbow.position.copy(mid);m.mao.position.copy(to);a.subVectors(to,mid).normalize()
      if(on.id==='sucata')m.mao.quaternion.setFromUnitVectors(V(0,-1,0),a);else m.mao.quaternion.setFromUnitVectors(V(0,0,1),a)
      m.mao.visible=m.upper.visible=m.fore.visible=m.elbow.visible=!gira
    }
    estrelas.forEach((m,i)=>{m.visible=mode==='tonto';if(m.visible){const w=t*3+i*1.047;P.cabeca.getWorldPosition(a);m.position.set(a.x+1.7*Math.cos(w),a.y+(P.bola?3.2:2.2)+.2*Math.sin(w*2),a.z+1.7*Math.sin(w));m.rotation.y=w*2}})
  }
  function limpa(){if(on)acaba();for(const o of carros)ctx.scene.remove(o.m);carros.length=0;if(step.carga){ctx.scene.remove(step.carga);step.carga=null}mark.visible=false}
  const api={posto,step,struck,toque(){},comeca,limpa,partes,lista,get on(){return on},get mode(){return mode},get golpe(){return golpe},get hp(){return hp},fere(n){hp=Math.max(1,hp-n)},get pos(){return pos}}
  return api
}
