// What grows where it hardly ever rains: cactuses of every shape, trees that
// have let their leaves go, and the palms that stand about whatever water
// there is. Asked for as the parcel 'sertao' (coisas.js). A shine of 13 takes
// a colour from outside.
import * as T from 'three'
import {registra} from './coisas.js'
import {em,junta,forma,tora,bola} from './feitio.js'
import {vara} from './marinhos.js'
import {dado} from './ruido.js'
import {leve} from '../leve.js'

const {sin,cos,PI,max,min,hypot,atan2,sqrt,floor,abs}=Math,V=(...a)=>new T.Vector3(...a),TAU=PI*2
const VERDE=0x4f9a4c,CLARO=0x8cc462,ESPINHO=0xf6efc8
// An arm of a cactus along a line of points, with `n` ribs, that ends round:
// light along the ribs, dark between them, a row of thorns on each.
function braco(P,r0,r1,n,{claro=CLARO,escuro=VERDE,espinhos=true,fim=true,anel=n*2}={}){
  const pts=P.map(p=>V(...p)),c=new T.CatmullRomCurve3(pts),L=max(3,Math.round(c.getLength()/.52)),pos=[],nor=[],cor=[],I=[],l=[],a=V(),b=V(),t=V(),u=V(1,0,0),k=new T.Color(),A=new T.Color().setHex(claro,T.LinearSRGBColorSpace),B=new T.Color().setHex(escuro,T.LinearSRGBColorSpace),aneis=L+(fim?4:1)
  for(let i=0;i<aneis;i++){
    const s=min(1,i/L),e=max(0,i-L)/3,w=e*PI/2,R=(r0+(r1-r0)*s)*(fim?cos(w):1);c.getPoint(s,a);c.getTangent(s,t);b.crossVectors(t,u).normalize();u.crossVectors(b,t).normalize();a.addScaledVector(t,(r0+(r1-r0)*s)*sin(w)*.9)
    for(let j=0;j<anel;j++){const q=j/anel*TAU,cr=j%2?.76:1.08,x=cos(q),y=sin(q),d=V().addScaledVector(u,x).addScaledVector(b,y);pos.push(a.x+d.x*R*cr,a.y+d.y*R*cr,a.z+d.z*R*cr);const m=d.clone().multiplyScalar(cos(w)).addScaledVector(t,sin(w)+.001).normalize();nor.push(m.x,m.y,m.z);k.copy(j%2?B:A).multiplyScalar(.86+.18*s);cor.push(k.r,k.g,k.b)
      if(espinhos&&!(j%2)&&i<L&&i%2===(j/2)%2&&i){const p=V(a.x+d.x*R*1.05,a.y+d.y*R*1.05,a.z+d.z*R*1.05),g=new T.ConeGeometry(.018,.20,3,1,true).translate(0,.10,0);l.push([forma(g,ESPINHO),new T.Matrix4().compose(p,new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().addScaledVector(t,.35).normalize()),V(1,1,1))])}}
    if(i)for(let j=0;j<anel;j++){const q=(j+1)%anel,o=(i-1)*anel;I.push(o+j,o+q,o+anel+q,o+j,o+anel+q,o+anel+j)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(I);const f=forma(g,0xffffff),C=f.attributes.cor.array;for(let i=0;i<cor.length/3;i++){C[4*i]=Math.round(min(1,cor[3*i])*255);C[4*i+1]=Math.round(min(1,cor[3*i+1])*255);C[4*i+2]=Math.round(min(1,cor[3*i+2])*255)}
  // (Wound the wrong way round they would be seen from within.)
  const x=f.index.array;for(let i=0;i<x.length;i+=3){const q=x[i+1];x[i+1]=x[i+2];x[i+2]=q}
  l.push([f,em()]);return {l,ponta:c.getPoint(1),dir:c.getTangent(1)}
}
const flor=(p,d,k=1,cor=0xfffaf0)=>{const m=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()),l=[];for(let i=0;i<7;i++){const w=i/7*TAU,g=new T.ConeGeometry(.075,.34,4).scale(1,1,.35).translate(0,.17,0).rotateX(.85).rotateY(w);l.push([forma(g,cor),new T.Matrix4().compose(p,m,V(k,k,k))])}l.push([bola(.075,0xffd23f,0,6),new T.Matrix4().compose(p.clone().addScaledVector(d,.10*k),m,V(k,k,k))]);return l}
// The one on every road of the backlands: a trunk, and arms that go up like a candlestick's.
function mandacaru(s,{alto=5.6,bracos=7}={}){
  const x=dado(s),l=[],w0=x()*TAU,T0=braco([[0,-.5,0],[.05,alto*.35,.04],[.02,alto*.72,-.03],[.0,alto,0]],.40,.27,6);l.push(...T0.l);const pontas=[[T0.ponta,T0.dir]]
  for(let i=0;i<bracos;i++){const w=w0+i*2.39996,y=alto*(.24+.50*((i*.618)%1)),R=.75+.55*x(),h=alto*(.24+.24*x()),X=cos(w),Z=sin(w),b=braco([[X*.15,y,Z*.15],[X*R*.72,y+.14,Z*R*.72],[X*R,y+.62,Z*R],[X*R*1.02,y+h*.65,Z*R*1.02],[X*R*.98,y+h,Z*R*.98]],.20,.19,5);l.push(...b.l);pontas.push([b.ponta,b.dir])}
  pontas.forEach(([p,d],i)=>{if(i%3===1)l.push(...flor(p.clone().addScaledVector(d,.12),d,1.3));else if(i%3===2)l.push([bola(.15,0xe0355a,0,8),em(p.x,p.y+.16,p.z)])});return junta(l)
}
// Low and wide: a heap of arms that lie down first and then look up.
function xique(s){const x=dado(s),l=[];for(let i=0;i<11;i++){const w=i*2.39996+x()*.4,R=.5+1.15*sqrt(i/11),h=.75+.75*x(),X=cos(w),Z=sin(w),b=braco([[X*.08,-.1,Z*.08],[X*R*.65,.10,Z*R*.65],[X*R,.36,Z*R],[X*R*1.06,h,Z*R*1.06]],.15,.12,5,{claro:0x9ac86a,escuro:0x5a9a58});l.push(...b.l);if(i%4===0)l.push(...flor(b.ponta.clone().addScaledVector(b.dir,.06),b.dir,.7,0xffb0c8))}return junta(l)}
// As round as a head, with a red cap on.
function coroa(s,k=1){const x=dado(s),n=12,g=new T.SphereGeometry(.5,n*2,9),p=g.attributes.position,c=[],l=[];for(let i=0;i<p.count;i++){const a=V().fromBufferAttribute(p,i),w=Math.round(atan2(a.z,a.x)/TAU*n*2),o=(w+n*4)%2;p.setXYZ(i,a.x*(o?.87:1.04)*k,(a.y*.82+.36)*k,a.z*(o?.87:1.04)*k);c.push(o)}g.computeVertexNormals();const f=forma(g,0xffffff),C=f.attributes.cor.array;for(let i=0;i<p.count;i++){const h=c[i]?[84,150,78]:[158,204,110];C.set([...h,0],4*i)}l.push([f,em()])
  for(let i=0;i<n;i++)for(let j=0;j<4;j++){const w=i/n*TAU,t=.45+j*.40,q=V(sin(t)*cos(w),cos(t),sin(t)*sin(w)),r=new T.ConeGeometry(.013,.17,3,1,true).translate(0,.08,0);l.push([forma(r,ESPINHO),new T.Matrix4().compose(V(q.x*.52*k,(q.y*.42+.36)*k,q.z*.52*k),new T.Quaternion().setFromUnitVectors(V(0,1,0),q),V(k,k,k))])}
  l.push([tora(.21*k,.17*k,.24*k,0xc8405a,0,12),em(0,.72*k,0)],[bola(.175*k,0xe05a70,0,10),em(0,.96*k,0,0,[1,.55,1])]);for(let i=0;i<5;i++){const w=i*1.257+x();l.push([bola(.036*k,0xff8ac0,0,5),em(cos(w)*.12*k,1.05*k,sin(w)*.12*k)])}return junta(l)}
// Leaves as flat as a hand, one on the edge of another, and flowers along the last.
function palma(s,n=9){
  const x=dado(s),l=[],folhas=[],g0=new T.SphereGeometry(1,12,8);const poe=(p,q,k,t)=>{const m=new T.Matrix4().compose(p,q,V(k*.72,k,k*.17)),o=g0.clone().translate(0,.92,0);l.push([forma(o,(a,b)=>b>1.7?0xa6d47a:t%2?0x6fb45c:0x5da652),m]);folhas.push({p,q,k,t})
    for(let i=0;i<7;i++){const a=i*2.4,r=.62*sqrt((i+.5)/7),e=V(cos(a)*r*.72*k,(.92+sin(a)*r)*k,.17*k*sqrt(max(0,1-r*r))*(i%2?1:-1)).applyQuaternion(q).add(p);l.push([forma(new T.TetrahedronGeometry(.035),ESPINHO),em(e.x,e.y,e.z,a)])}}
  for(let i=0;i<3;i++){const w=i*2.1+x();poe(V(cos(w)*.18,-.12,sin(w)*.18),new T.Quaternion().setFromEuler(new T.Euler((x()-.5)*.5,w,(x()-.5)*.7,'YXZ')),.50+.12*x(),0)}
  for(let i=0;folhas.length<n&&i<40;i++){const f=folhas[floor(x()*folhas.length)];if(f.t>2)continue;const a=(x()-.5)*1.9,e=V(sin(a)*.66*f.k,(.92+cos(a)*.90)*f.k,0).applyQuaternion(f.q).add(f.p),q=f.q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler((x()-.5)*.7,(x()-.5)*1.6,-a*.85,'YXZ')));poe(e,q,f.k*(.74+.12*x()),f.t+1)}
  for(const f of folhas.filter(f=>f.t>=1))for(const a of [-.45,.35]){const e=V(sin(a)*.66*f.k,(.92+cos(a)*.96)*f.k,0).applyQuaternion(f.q).add(f.p);l.push([forma(new T.ConeGeometry(.075,.17,6),x()<.5?0xffc23a:0xff6a4a),em(e.x,e.y+.04,e.z,0,1,PI)])}return junta(l)
}
// Grey and twisted: it is not dead, it is waiting.
function seca(s,H=4.6){
  const x=dado(s),l=[],cor=0xdcc4ae,cresce=(p,d,r,h,k)=>{const m=p.clone().addScaledVector(d,h*.5).add(V((x()-.5)*.22,0,(x()-.5)*.22).multiplyScalar(h)),q=p.clone().addScaledVector(d,h);l.push(vara(p.toArray(),m.toArray(),r,r*.84,cor,0,k?5:7),vara(m.toArray(),q.toArray(),r*.84,r*.66,k%2?0xefdcc4:cor,0,k?5:7));if(k>3)return;const n=k?2:3,w0=x()*TAU;for(let i=0;i<n;i++){const w=w0+i*TAU/n+x()*.8,t=.42+.42*x(),e=V(cos(w),0,sin(w)).multiplyScalar(Math.tan(t)).add(d).add(V(0,.16,0)).normalize();cresce(q,e,r*.62,h*(.62+.22*x()),k+1)}}
  cresce(V(0,-.4,0),V((x()-.5)*.3,1,(x()-.5)*.3).normalize(),.24,H*.34,0);return junta(l)
}
// A leaf like a feather, `L` long, that goes out, up, and down again.
function pluma(L,{sobe=.55,cai=1.5,larg=.54,cor=0x4f9a3f,ponta=0xb4d062,n=13,fino=.088}={}){
  const P=[],N=[],C=[],I=[],k=new T.Color(),A=new T.Color().setHex(cor,T.LinearSRGBColorSpace),B=new T.Color().setHex(ponta,T.LinearSRGBColorSpace),poe=(x,y,z,t,e)=>{P.push(x,y,z);N.push(x*.4,.92,z*.10);k.copy(A).lerp(B,t*t*.8+e*.2);C.push(k.r,k.g,k.b);return P.length/3-1},em_=t=>[L*(t*.94),L*(sobe*t-cai*.5*t*t)]
  for(let i=0;i<n;i++){const t=.10+.88*i/(n-1),[z,y]=em_(t),w=larg*sin(PI*min(1,.12+t*.92))**.7*L*.36;for(const s of [-1,1]){const z2=z+w*.62,a=poe(s*.02,y,z-fino*L*.45,t,0),b=poe(s*.02,y+.02,z+fino*L*.45,t,0),c=poe(s*w,y-w*.42,z2,t,1);s>0?I.push(a,b,c):I.push(b,a,c)}}
  {let q=null;for(let i=0;i<=6;i++){const t=i/6,[z,y]=em_(t),a=poe(-.028*(1-t*.7),y+.012,z,t*.3,0),b=poe(.028*(1-t*.7),y+.012,z,t*.3,0);if(q)I.push(q[0],q[1],b,q[0],b,a);q=[a,b]}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);const f=forma(g,0xffffff),c=f.attributes.cor.array;for(let i=0;i<C.length/3;i++)for(let j=0;j<3;j++)c[4*i+j]=Math.round(min(1,C[3*i+j])*255);return f
}
// Tall, its trunk all scales, with dates under the leaves.
function tamareira(s,H=8.4){
  const x=dado(s),l=[],w0=x()*TAU,pende=.35+.75*x(),n=leve?6:10,no=t=>V(cos(w0)*pende*t*t,-.5+(H+.5)*t,sin(w0)*pende*t*t);for(let i=0;i<n;i++){const a=no(i/n),b=no((i+1)/n);l.push(vara(a.toArray(),b.toArray(),.255-.007*i,.30-.008*i,i%2?0x9a7048:0x86603c,0,8))}
  const c=no(1);l.push([bola(.40,0x7a5836,0,9),em(c.x,c.y,c.z,0,[1,1.2,1])]);const M=leve?12:19;for(let i=0;i<M;i++){const t=i/M,w=i*2.39996,L=3.2+.5*x();l.push([pluma(L,{...(leve&&{n:9,fino:.13}),sobe:1.15-1.35*t,cai:1.35+.5*t,cor:t>.82?0x9a9a44:i%2?0x4c9640:0x5aa84a}),em(c.x,c.y+.30-.25*t,c.z,w)])}
  for(let i=0;i<(leve?2:4);i++){const w=w0+i*1.7+.5,X=c.x+cos(w)*.62,Z=c.z+sin(w)*.62;l.push(vara([c.x,c.y+.1,c.z],[X,c.y-.35,Z],.03,.025,0xe8a83a,0,4));for(let j=0;j<(leve?5:11);j++)l.push([bola(leve?.11:.085,j%3?0xb0522a:0xd8803a,0,5),em(X+(x()-.5)*.36,c.y-.45-x()*.62,Z+(x()-.5)*.36)])}return junta(l)
}
// The palm of the springs: where one stands there is water. Its leaves are fans.
function buriti(s,H=7.4){
  const x=dado(s),l=[],n=8;for(let i=0;i<n;i++)l.push(vara([0,-.5+(H+.5)*i/n,0],[0,-.5+(H+.5)*(i+1)/n,0],.24-.004*i,.24-.005*i,i%2?0xb09a7c:0xa08a6c,0,9));
  for(let i=0;i<15;i++){const t=i/15,w=i*2.39996,e=.95-1.7*t+.15*x(),L=1.35+.3*x(),d=V(cos(w)*cos(e),sin(e),sin(w)*cos(e)),p=V(0,H,0),q=p.clone().addScaledVector(d,L);l.push(vara(p.toArray(),q.toArray(),.05,.03,0x8aa84a,0,4))
    const g=new T.CircleGeometry(1.12,15,-.32,PI+.64),v=g.attributes.position;for(let k=0;k<v.count;k++){const X=v.getX(k),Y=v.getY(k),r=hypot(X,Y),a=atan2(Y,X),f=k&&k%2?.74:1.05;v.setXYZ(k,X*f,Y*f,-r*r*.26+(k%2?.05:-.03)*r)}g.computeVertexNormals();const o=forma(g,(a,b)=>hypot(a,b)>.72?0xa8c858:t>.8?0xa09a48:i%2?0x58a048:0x68b054),m=new T.Matrix4().lookAt(V(),d.clone().add(V(0,-.55,0)),V(0,1,0)),r=new T.Quaternion().setFromRotationMatrix(m).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2+.5));l.push([o,new T.Matrix4().compose(q,r,V(1,1,1))])}
  for(let i=0;i<3;i++){const w=i*2.1+x(),X=cos(w)*.75,Z=sin(w)*.75;l.push(vara([0,H-.1,0],[X,H-1.0,Z],.035,.02,0xb0803a,0,4));for(let j=0;j<8;j++)l.push([bola(.085,0x9a3a24,0,5),em(X*(.5+.6*x())+(x()-.5)*.2,H-.75-x()*.75,Z*(.5+.6*x())+(x()-.5)*.2)])}return junta(l)
}
// Grass that shines like straw of gold.
function dourado(s,n=22,H=.95){const x=dado(s),l=[];for(let i=0;i<n;i++){const w=x()*TAU,R=.20*sqrt(x()),h=H*(.6+.5*x()),c=.35+.5*x(),g=new T.PlaneGeometry(.032,h,1,3).translate(0,h/2,0),v=g.attributes.position;for(let j=0;j<v.count;j++){const y=v.getY(j)/h;v.setXYZ(j,v.getX(j)*(1.1-y*.7),v.getY(j)*(1-.10*y),c*y*y*h*.5)}g.computeVertexNormals();const m=em(cos(w)*R,-.03,sin(w)*R,w+x());l.push([forma(g,(a,b)=>b>h*.5?0xffd86a:0xc8943a),m]);if(i%2)l.push([forma(new T.OctahedronGeometry(.045).scale(.8,1.4,.8),0xfff0c0),m.clone().multiply(em(0,h*.90,c*h*.5))])}return junta(l)}
// Big jars for water, as they stand by the doors.
function jarro(k,cor=0xc8703c){const p=[[.0,.0],[.26,.02],[.40,.22],[.44,.44],[.36,.68],[.20,.84],[.19,.92],[.27,1.0]].map(([a,b])=>new T.Vector2(a*k,b*k)),g=new T.LatheGeometry(p,16);return junta([[forma(g,(a,b)=>b>.36*k&&b<.52*k?0xf0c088:cor),em()],[forma(new T.CircleGeometry(.20*k,14).rotateX(-PI/2).translate(0,.90*k,0),0x4a2a20),em()]])}

registra('sertao',()=>{
  const M={mandacaru:mandacaru(3),mandacaruB:mandacaru(11,{alto:4.2,bracos:5}),xique:xique(4),coroa:coroa(2),palma:palma(5,10),palmaB:palma(17,7),seca:seca(6),secaB:seca(23,3.6),tamareira:tamareira(3),tamareiraB:tamareira(14,6.6),buriti:buriti(5),buritiB:buriti(9,5.6),dourado:dourado(3),jarro:jarro(1),jarroB:jarro(.7,0xa8522e)},o={}
  for(const k in M){const b=M[k].boundingBox;o[k]={nome:k,geo:M[k],tam:b.getSize(V())}}return o})
void abs
