// Trees: a trunk that forks, and a crown of round masses lit as if they were
// one, with leaves that stick out of its edge. Made here, out of plain shapes;
// asked for as the parcel 'arvores' (coisas.js). What is painted with a shine
// of 13 takes its colour from the world it grows on (floresta.js, tons).
import * as T from 'three'
import {registra} from './coisas.js'
import {em,junta,forma} from './feitio.js'
import {vara} from './marinhos.js'
import {dado} from './ruido.js'

const {sin,cos,PI,max,min,hypot,abs}=Math,V=(...a)=>new T.Vector3(...a),TAU=PI*2
const lerp=(a,b,t)=>a+(b-a)*t
// Points with their own normals and shades of grey: `poe(p,n,v)` gives back which it is.
function casca(){
  const P=[],N=[],C=[],I=[]
  return {poe(p,n,v){P.push(p.x,p.y,p.z);N.push(n.x,n.y,n.z);C.push(v);return P.length/3-1},tri(...a){I.push(...a)},
    pronta(brilho=13){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);const o=forma(g,0xffffff,brilho),c=o.attributes.cor.array;for(let i=0;i<C.length;i++){const v=max(0,min(255,Math.round(C[i]*255)));c[4*i]=c[4*i+1]=c[4*i+2]=v}return o}}
}
// `massas`: [x,y,z,r,flat]: the crown's own balls. `folhas`: how many leaves come out of it.
function copa(massas,x,{folhas=54,l=8,a=6,folha=.52,escuro=.60,cai=0}={}){
  const K=casca(),meio=V(),tot=massas.reduce((s,m)=>s+m[3]**2,0);for(const m of massas)meio.addScaledVector(V(m[0],m[1],m[2]),m[3]**2/tot)
  let y0=1e9,y1=-1e9,R=0;for(const [X,Y,Z,r,q=.86] of massas){y0=min(y0,Y-r*q);y1=max(y1,Y+r*q);R=max(R,hypot(X-meio.x,Z-meio.z)+r)}
  const n=V(),d=V(),p=V(),luz=(y,k=0)=>lerp(escuro,1,((y-y0)/(y1-y0))**.8)*(1+k),nor=(p,d)=>n.copy(p).sub(meio);
  massas.forEach(([X,Y,Z,r,q=.86],k)=>{
    const f=x()*9,tom=(x()-.5)*.12,ids=[]
    for(let j=0;j<=a;j++)for(let i=0;i<l;i++){
      if((j===0||j===a)&&i){ids.push(ids[j*l]);continue}
      const t=j/a*PI,w=(i+(j&1)*.5)/l*TAU+f;d.set(sin(t)*cos(w),cos(t),sin(t)*sin(w));const e=1+.10*sin(w*3+f+t*2)+.07*sin(w*5-f+t*5);p.set(X+d.x*r*e,Y+d.y*r*q*e-(d.y<0?0:0),Z+d.z*r*e);if(d.y<-.35)p.y=Y+(d.y*.62-.13)*r*q*e
      n.copy(p).sub(meio);n.y=n.y*1.15+R*.12;n.normalize().multiplyScalar(.62).addScaledVector(d,.55).normalize();ids.push(K.poe(p,n,luz(p.y,tom)))}
    for(let j=0;j<a;j++)for(let i=0;i<l;i++){const i1=(i+1)%l,A=ids[j*l+i],B=ids[j*l+i1],C=ids[(j+1)*l+i],D=ids[(j+1)*l+i1];if(j&1){if(j<a)K.tri(A,B,D);if(j<a-1)K.tri(A,D,C)}else{if(j)K.tri(A,B,C);if(j<a-1)K.tri(B,D,C);else K.tri(A,B,C)}}
  })
  // The leaves: two corners in the crown, and two out of it.
  const s=V(),u=V();for(let i=0;i<folhas;i++){
    const m=massas[Math.floor(x()*massas.length)],t=Math.acos(1-1.55*x()),w=x()*TAU;d.set(sin(t)*cos(w),cos(t),sin(t)*sin(w));p.set(m[0]+d.x*m[3]*.98,m[1]+d.y*m[3]*(m[4]??.86)*.98,m[2]+d.z*m[3]*.98)
    if(massas.some(o=>o!==m&&hypot(p.x-o[0],(p.y-o[1])/(o[4]??.86),p.z-o[2])<o[3]*.92))continue
    s.set(-sin(w),0,cos(w));u.copy(d).multiplyScalar(.42).addScaledVector(V(0,1,0),x()*1.1-.75-cai).addScaledVector(s,(x()-.5)*1.4).normalize();s.crossVectors(u,d).normalize();const k=folha*(.8+.6*x()),v=luz(p.y,.03+.10*x());n.copy(p).sub(meio);n.y+=R*.2;n.normalize();p.addScaledVector(d,.04)
    const e=(a,b,c=v)=>K.poe(p.clone().addScaledVector(u,a*k).addScaledVector(s,b*k).addScaledVector(d,.10*k*(1-abs(a-.5)*2)),n,c),a0=e(-.25,0),a1=e(.38,-.40),a2=e(.38,.40),a3=e(1.05,0,v*1.05);K.tri(a0,a1,a2,a1,a3,a2)}
  return K.pronta()
}
const tronco=(pts,r0,r1,cor,l=7)=>pts.slice(1).map((q,i)=>{const n=pts.length-1,a=lerp(r0,r1,i/n),b=lerp(r0,r1,(i+1)/n);return vara(pts[i],q,i?a*1.03:a*1.35,b,cor,0,l)})

// Broad leaves: a round crown, a tall one, and a wide one.
function redonda(s,{alto=8.6,r=3.1,cor=0x8a5c3c}={}){const x=dado(s),g=[],w0=x()*TAU,h=alto-r*1.35;g.push(...tronco([[0,-.7,0],[.10*cos(w0),h*.5,.10*sin(w0)],[.22*cos(w0),h*1.02,.22*sin(w0)]],.40,.24,cor));const ms=[[0,alto-r*.92,0,r*.78]];for(let i=0;i<5;i++){const w=w0+i*TAU/5+x()*.5,q=r*(.50+.12*x()),y=alto-r*(1.30+.35*x());ms.push([cos(w)*r*.62,y,sin(w)*r*.62,q]);if(i<3)g.push(vara([.16*cos(w0),h*(.62+.1*i),.16*sin(w0)],[cos(w)*r*.5,y,sin(w)*r*.5],.17,.09,cor,0,5))}g.push([copa(ms,x),em()]);return junta(g)}
function alta(s,{alto=11,r=2.4,cor=0x7c5a44}={}){const x=dado(s),g=[],w0=x()*TAU;g.push(...tronco([[0,-.7,0],[.16*cos(w0),alto*.3,.16*sin(w0)],[0,alto*.66,0]],.36,.18,cor));const ms=[];for(let i=0;i<7;i++){const t=i/6,w=w0+i*2.4,q=r*(1-.42*t)*(.62+.10*x()),R=r*.46*(1-t*.8);ms.push([cos(w)*R,alto*(.42+.47*t),sin(w)*R,q,.95])}g.push([copa(ms,x,{folhas:50}),em()]);return junta(g)}
function larga(s,{alto=7.4,r=4.4,cor=0x8c6040}={}){const x=dado(s),g=[],w0=x()*TAU,h=alto*.44;g.push(...tronco([[0,-.7,0],[.18*cos(w0),h*.6,.18*sin(w0)],[.05,h,0]],.52,.34,cor,8));const ms=[[0,alto-r*.42,0,r*.52,.72]];for(let i=0;i<6;i++){const w=w0+i*TAU/6+x()*.35,q=r*(.40+.08*x()),y=alto-r*(.50+.16*x()),X=cos(w)*r*.60,Z=sin(w)*r*.60;ms.push([X,y,Z,q,.70]);if(!(i&1))g.push(vara([.05,h*.96,0],[X*.9,y-.2,Z*.9],.24,.12,cor,0,5))}g.push([copa(ms,x,{folhas:56}),em()]);return junta(g)}
// Flat at the top, of dry lands.
function acacia(s,{alto=7.2,r=4.6,cor=0x7a5238}={}){const x=dado(s),g=[],w0=x()*TAU,f=[.5*cos(w0),alto*.42,.5*sin(w0)];g.push(...tronco([[0,-.7,0],[.32*cos(w0),alto*.2,.32*sin(w0)],f],.34,.22,cor));const ms=[];for(let i=0;i<4;i++){const w=w0+i*TAU/4+.5+x()*.5,R=r*(.42+.12*x()),y=alto*(.90+.10*x()),X=cos(w)*R,Z=sin(w)*R;ms.push([X,y,Z,r*(.46+.08*x()),.24]);g.push(vara(f,[X*.8,y-.12,Z*.8],.16,.07,cor,0,5))}ms.push([0,alto*1.02,0,r*.46,.26]);g.push([copa(ms,x,{folhas:52,a:5,escuro:.66}),em()]);return junta(g)}
// As stout as a bottle, with little on top.
function baoba(s,{alto=9.5,cor=0xa8785a}={}){const x=dado(s),g=[],L=9,A=9,K=new T.CylinderGeometry(1,1,1,L,A,true),p=K.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,w=Math.atan2(p.getZ(i),p.getX(i)),r=(1.35+.35*sin(t*2.6)-.95*t**2.2)*(1+.07*sin(w*4+s)+(t<.12?.35*(1-t/.12):0));p.setXYZ(i,cos(w)*r,-.6+t*alto*.72,sin(w)*r)}K.computeVertexNormals();g.push([forma(K,(a,b)=>b>alto*.5?0xb88868:cor),em()]);const ms=[];for(let i=0;i<6;i++){const w=i*TAU/6+x()*.4,h=alto*.62,R=2.0+1.1*x(),y=alto*(.86+.14*x()),q=[cos(w)*R,y,sin(w)*R];g.push(vara([cos(w)*.4,h,sin(w)*.4],q,.30,.12,0xb08060,0,5));ms.push([q[0],q[1]+.3,q[2],.95+.35*x(),.62])}g.push([copa(ms,x,{folhas:40,l:7,a:5}),em()]);return junta(g)}
// Of the cold: skirts of needles one over the other; `neve`: with snow on them.
function pinheiro(s,{alto=10,r=2.7,neve=false,saias=5}={}){
  const x=dado(s),g=[vara([0,-.7,0],[0,alto*.5,0],.32,.18,0x6e4c36,0,6)],K=casca(),B=neve?casca():null,n=V(),p=V(),L=12
  for(let k=0;k<saias;k++){const t=k/(saias-1),y=lerp(alto*.16,alto*.74,t),h=lerp(alto*.36,alto*.26,t),R=r*lerp(1,.40,t),f=x()*TAU,faz=(M,de,ate,inch,v0,v1)=>{const l=[];for(let j=0;j<2;j++)for(let i=0;i<L;i++){const w=i/L*TAU+f,b=i&1?.80:1.08,q=j?ate:de,rr=R*(1-q)*(j||de?1:b)*inch+(q>=1?.02:0),yy=y+h*q-(j||de?0:(i&1?.0:.16)*R*.5);p.set(cos(w)*rr,yy,sin(w)*rr);n.set(cos(w),.55,sin(w)).normalize();l.push(M.poe(p,n,lerp(v0,v1,q)*(i&1?.90:1)))}for(let i=0;i<L;i++){const a=(i+1)%L;M.tri(l[i],l[L+i],l[a],l[a],l[L+i],l[L+a])}return l}
    faz(K,0,1,1,.56+.16*t,.94);if(neve)faz(B,.13,1,1.07,.90,1)}
  g.push([K.pronta(),em()]);if(neve)g.push([B.pronta(0),em()]);return junta(g)
}
// A dome with strands that hang from its edge, nearly to the ground.
function chorao(s,{alto=8.4,r=3.6,cor=0x7a5a6a}={}){
  const x=dado(s),g=[],w0=x()*TAU;g.push(...tronco([[0,-.7,0],[.35*cos(w0),alto*.34,.35*sin(w0)],[0,alto*.72,0]],.44,.22,cor));const ms=[[0,alto-r*.55,0,r*.72,.62]];for(let i=0;i<5;i++){const w=w0+i*TAU/5;ms.push([cos(w)*r*.52,alto-r*.70,sin(w)*r*.52,r*.46,.62])}g.push([copa(ms,x,{folhas:26}),em()])
  const K=casca(),n=V(),p=V();for(let i=0;i<30;i++){const w=i*2.39996+x()*.3,R=r*(.62+.40*x()),L=alto*(.38+.30*x()),y=alto-r*.72,b=.13+.07*x(),q=[];for(let j=0;j<=3;j++){const t=j/3,rr=R*(1+.16*sin(t*2.4)),bb=b*(1-.72*t);n.set(cos(w),.25,sin(w)).normalize();for(const e of [-1,1]){p.set(cos(w)*rr-sin(w)*bb*e,y-L*t,sin(w)*rr+cos(w)*bb*e);q.push(K.poe(p,n,lerp(.86,.66,t)+.08*(i%3)))}}for(let j=0;j<3;j++)K.tri(q[2*j],q[2*j+2],q[2*j+1],q[2*j+1],q[2*j+2],q[2*j+3])}
  g.push([K.pronta(),em()]);return junta(g)
}
// Only boughs, with an ember here and there (`brasa`).
function seca(s,{alto=7,cor=0x4a3a3e,brasa=true}={}){const x=dado(s),g=[],cresce=(p,d,r,h,k)=>{const q=p.map((v,i)=>v+d[i]*h);g.push(vara(p,q,r,r*.66,cor,0,k>1?4:6));if(k>=3){if(brasa&&x()<.5)g.push([forma(new T.OctahedronGeometry(.16+.08*x(),0),0xffffff,41),em(...q)]);return}for(let i=0;i<(k?2:3);i++){const w=x()*TAU,t=.35+.5*x(),a=V(d[0]+cos(w)*t,d[1]*.8+.22,d[2]+sin(w)*t).normalize();cresce(q,[a.x,a.y,a.z],r*.64,h*(.62+.22*x()),k+1)}};cresce([0,-.6,0],[.06,1,.03],.34,alto*.36,0);return junta(g)}

registra('arvores',()=>{
  const M={copa:redonda(3),copaB:redonda(11,{alto:7.2,r:2.8}),alta:alta(5),altaB:alta(9,{alto:13,r:2.7}),larga:larga(4),acacia:acacia(2),acaciaB:acacia(7,{alto:6,r:4}),baoba:baoba(3),pinheiro:pinheiro(1),pinheiroB:pinheiro(4,{alto:13,r:3,saias:6}),nevado:pinheiro(1,{neve:true}),nevadoB:pinheiro(4,{alto:13,r:3,saias:6,neve:true}),chorao:chorao(2),seca:seca(3),secaB:seca(8,{alto:8.5})},o={}
  for(const k in M)o[k]={nome:k,geo:M[k],tam:M[k].boundingBox.getSize(V())};return o
})

