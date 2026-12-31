// A whole suit for space, from the neck to the boots, and the helmet over it:
// padded cloth on every limb, bellows where they bend, hard plates with
// bevelled edges, lights. It is made to the measure of whoever is to wear it,
// out of their skeleton alone, in the pose the bodies are built in (arms
// straight out, feet at nought), and moves with their bones; it stands in for
// the body from the neck down while it is on. The clothes are not touched.
import * as T from 'three'
import {OSSOS} from '../heroi/ossos.js'
import {forma} from './feitio.js'
import {chapeia,CHAPEUS} from './chapeus.js'

const {sin,cos,abs,min,max,sqrt,pow,hypot,PI,floor,sign}=Math,TAU=PI*2,G=PI/180,ID=Object.fromEntries(OSSOS.map((n,i)=>[n,i])),lerp=(a,b,t)=>a+(b-a)*t,suave=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
const cache=new WeakMap()

// How large each part of them is: the joints, and boxes round what hangs from each.
export function medidas(c){
  if(cache.has(c))return cache.get(c)
  const J=c.b.corpo.J,j=n=>[J[3*ID[n]],J[3*ID[n]+1],J[3*ID[n]+2]],g=c.d.geometria.attributes,P=g.position,S=g.skinIndex,W=g.skinWeight,K=g.tipo,cx=OSSOS.map(()=>[9,-9,9,-9,9,-9]),cabeca=[9,-9,9,-9,9,-9],pele=[9,-9,9,-9,9,-9],dono=new Uint8Array(P.count),pts=[]
  const abre=(q,x,y,z)=>{q[0]=min(q[0],x);q[1]=max(q[1],x);q[2]=min(q[2],y);q[3]=max(q[3],y);q[4]=min(q[4],z);q[5]=max(q[5],z)}
  for(let v=0;v<P.count;v++){
    let b=0,m=0;for(let k=0;k<4;k++){const w=W.getComponent(v,k);if(w>m){m=w;b=S.getComponent(v,k)}}dono[v]=b
    const t=K.getX(v),x=P.getX(v),y=P.getY(v),z=P.getZ(v);if(b===ID.Head){if(t<5.5)abre(cabeca,x,y,z);if(t===1)abre(pele,x,y,z);continue}
    if(t===0||t===1)abre(cx[b],x,y,z);if(t<2||t===5)pts.push(v)
  }
  const box=n=>{const q=cx[ID[n]];return {x:(q[0]+q[1])/2,y:(q[2]+q[3])/2,z:(q[4]+q[5])/2,w:(q[1]-q[0])/2,h:(q[3]-q[2])/2,d:(q[5]-q[4])/2}},E=j('neck_01')[1]/1.45
  const M={c,J,j,box,E,dono,pts,P,S,W,cabeca,pele,SH:abs(j('upperarm_l')[0])}
  // The helmet is made to the head, with so much hair on it: long hair goes inside.
  const H=[max(cabeca[0],pele[0]-.03),min(cabeca[1],pele[1]+.03),max(cabeca[2],pele[2]-.03),min(cabeca[3],pele[3]+.075),max(cabeca[4],pele[4]-.05),min(cabeca[5],pele[5]+.03)]
  const h=[(H[0]+H[1])/2,(H[2]+H[3])/2,(H[4]+H[5])/2],r=max(H[1]-H[0],H[3]-H[2],H[5]-H[4])/2;M.cab=h;M.r=r*1.30
  cache.set(c,M);return M
}

// --- Curves and skins --------------------------------------------------------------------------
// A line through values, at 0 to 1 along it.
const curva=l=>v=>{const n=l.length-1,x=max(0,min(1,v))*n,i=min(n-1,floor(x)),t=x-i,a=l[max(0,i-1)],b=l[i],c=l[i+1],d=l[min(n,i+2)];return b.map((_,k)=>{const p=a[k],q=b[k],r=c[k],s=d[k];return q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*(q-r)+s-p)))})}
const box_=(a,p)=>sign(a)*pow(abs(a),p)
// `f(u,v)`: a place on the surface; u round it (0 in front, .25 to their left), v along it. With how far out of it (`o`).
function pele(f,fora=1){
  // (Where it comes to a point, as it is just before.)
  const n=(u,v)=>{const e=.004,q=f(u+.25,v),w=f(u-.25,v);if(hypot(q[0]-w[0],q[1]-w[1],q[2]-w[2])<1e-5)v=v>.5?v-.03:v+.03;const a=f(u+e,v),b=f(u-e,v),c=f(u,min(1,v+e)),d=f(u,max(0,v-e)),x1=a[0]-b[0],y1=a[1]-b[1],z1=a[2]-b[2],x2=c[0]-d[0],y2=c[1]-d[1],z2=c[2]-d[2];let x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;const l=hypot(x,y,z)||1;return [x/l*fora,y/l*fora,z/l*fora]}
  const s=(u,v,o=0)=>{const p=f(u,v);if(!o)return p;const q=n(u,v);return [p[0]+q[0]*o,p[1]+q[1]*o,p[2]+q[2]*o]};s.n=n;return s
}
export function peles(M){
  const {j,box,E,SH}=M,q=box('pelvis'),s1=box('spine_01'),s2=box('spine_02'),s3=box('spine_03'),m=.016*E,coxa=j('thigh_l'),pesc=j('neck_01'),ombro=j('upperarm_l'),mao=j('hand_l'),cot=j('lowerarm_l'),joe=j('calf_l'),pe=j('foot_l')
  // The trunk: [y, half width, middle z, half depth], from between the legs to the neck.
  const wP=max(q.w,coxa[0]*1.30),wS=max(s3.w,SH*.92),L=[[coxa[1]-.060*E,wP*.60,q.z,q.d*.70],[coxa[1]-.012*E,wP*.96,q.z,q.d*.98],[lerp(coxa[1],s1.y,.55),wP*1.0+m*.6,q.z,q.d+m*.5],[s1.y,s1.w+m,s1.z,s1.d+m],[s2.y,s2.w+m*1.1,s2.z,s2.d+m],[lerp(s2.y,ombro[1],.55),wS+m*.8,s3.z,s3.d+m],[ombro[1]-.004*E,SH*.98,s3.z-.004*E,s3.d*.96+m],[ombro[1]+.050*E,SH*.72,pesc[2]*.5+s3.z*.5,s3.d*.74+m],[pesc[1]+.006*E,.105*E,pesc[2]+.012*E,.105*E],[pesc[1]+.034*E,.098*E,pesc[2]+.018*E,.098*E]],T1=curva(L)
  const tronco=pele((u,v)=>{const [y,rx,zc,rz]=T1(v),a=u*TAU;return [box_(sin(a),.86)*rx,y,zc+box_(cos(a),.86)*rz]})
  // An arm lies along x: u 0 on top (which is outwards, once it hangs), .25 in front.
  const ub=box('upperarm_l'),lb=box('lowerarm_l'),g=1.03,A=[[ombro[0]-.052*E,ub.y+.004*E,ub.z,ub.h*.80,ub.d*.86],[ombro[0]-.004*E,ub.y,ub.z,ub.h*g+m*.7,ub.d*g+m*.7],[lerp(ombro[0],cot[0],.45),cot[1],cot[2],ub.h*.96+m*.4,ub.d*.96+m*.4],[cot[0]-.004*E,cot[1],cot[2],lerp(ub.h,lb.h,.5)+m*.5,lerp(ub.d,lb.d,.5)+m*.5],[lerp(cot[0],mao[0],.35),cot[1],cot[2],lb.h*1.02+m*.6,lb.d*1.08+m*.6],[lerp(cot[0],mao[0],.78),mao[1],mao[2],lb.h*.84+m*.5,lb.d*.90+m*.5],[mao[0]-.004*E,mao[1],mao[2],.045*E,.045*E]],A1=curva(A)
  const braco=s=>pele((u,v)=>{const [x,y,z,ry,rz]=A1(v),a=u*TAU;return [s*x,y+cos(a)*ry,z+sin(a)*rz]},s)
  // A leg goes down: u 0 in front, .25 outwards.
  const tb=box('thigh_l'),cb=box('calf_l'),D=[[coxa[1]+.012*E,coxa[0]*1.02,tb.z,tb.w*.92,tb.d*.92],[coxa[1]-.050*E,coxa[0]*1.02,tb.z,tb.w*1.02+m*.3,tb.d+m*.5],[lerp(coxa[1],joe[1],.52),coxa[0]*1.04,tb.z*.6+joe[2]*.4,tb.w*.90+m*.5,tb.d*.88+m*.6],[joe[1]+.012*E,joe[0]*1.05,joe[2],cb.w*1.08+m*.6,cb.d*1.02+m*.6],[lerp(joe[1],pe[1],.34),joe[0]*1.10,lerp(joe[2],cb.z,.7),cb.w*1.10+m*.7,cb.d*1.02+m*.6],[lerp(joe[1],pe[1],.80),pe[0]*1.13,pe[2]*.6+cb.z*.4,cb.w*.94+m*.7,cb.d*.86+m*.6],[pe[1]+.004*E,pe[0]*1.15,pe[2]+.004*E,.068*E,.076*E]],D1=curva(D)
  const perna=s=>pele((u,v)=>{const [y,x,z,rx,rz]=D1(v),a=u*TAU;return [s*(x+sin(a)*rx),y,z+cos(a)*rz]},-s)
  // The head's: v from under the chin (0) to the crown (1), by the angle.
  const [hx,hy,hz]=M.cab,r=M.r,cabeca=pele((u,v)=>{const a=u*TAU,e=(v-.5)*PI,c=cos(e);return [hx+sin(a)*c*r,hy+sin(e)*r*1.03,hz+cos(a)*c*r*1.04]})
  // The box on the back.
  const costa=s3.z-s3.d-m,k=SH/.12*.58,my=lerp(s2.y,ombro[1],.52),MW=.118*k/.58,MH=.150*k/.58,MD=.062*k/.58,mochila=pele((u,v)=>{const a=u*TAU,t=v*2-1,w=pow(max(0,1-pow(abs(t),7)),1/7);return [box_(sin(a),.42)*MW*(.90+.10*w)*w,my+t*MH,costa-MD*.86+box_(cos(a),.42)*MD*w]})
  return {tronco,braco,perna,cabeca,mochila,costa,my,MW,MH,MD,k,T1,A1,D1}
}

// --- Putting it together ----------------------------------------------------------------------------
const rgb=h=>[h>>16&255,h>>8&255,h&255],escurece=(h,k)=>{const c=rgb(h).map(x=>min(255,x*k)|0);return c[0]<<16|c[1]<<8|c[2]}
export {escurece}
function obra(M,leve=false){
  const pos=[],nor=[],cor=[],si=[],sw=[],idx=[];let n=0
  // What a spot of the suit hangs from: as the body under it does, the few
  // nearest points of it told together.
  const {P,S,W,pts,dono}=M,grupos=new Map(),de=lista=>{const k=lista.join();let g=grupos.get(k);if(!g){const s=new Set(lista.map(x=>ID[x]));grupos.set(k,g=pts.filter(v=>s.has(dono[v])))}return g}
  function pesa(p,lista){
    const g=de(lista),b=[],d=[];for(const v of g){const x=P.getX(v)-p[0],y=P.getY(v)-p[1],z=P.getZ(v)-p[2],q=x*x+y*y+z*z;if(b.length<5){b.push(v);d.push(q);continue}let i=0;for(let k=1;k<5;k++)if(d[k]>d[i])i=k;if(q<d[i]){d[i]=q;b[i]=v}}
    const s={};b.forEach((v,i)=>{const w=1/(d[i]+1e-5);for(let k=0;k<4;k++){const o=S.getComponent(v,k),q=W.getComponent(v,k)*w;if(q>0)s[o]=(s[o]??0)+q}})
    const l=Object.entries(s).sort((a,b)=>b[1]-a[1]).slice(0,4),t=l.reduce((a,x)=>a+x[1],0)||1;return l.map(([o,w])=>[+o,w/t])
  }
  const osso=o=>[[ID[o],1]]
  function vert(p,q,[c,b=0],w){pos.push(p[0],p[1],p[2]);nor.push(q[0]*127|0,q[1]*127|0,q[2]*127|0,0);const k=rgb(c);cor.push(k[0],k[1],k[2],b);for(let i=0;i<4;i++){si.push(w[i]?.[0]??0);sw.push(w[i]?.[1]??0)}return n++}
  const quad=(a,b,c,d)=>idx.push(a,b,c,a,c,d)
  // Corners that are told alike are kept once: `k`, which one it is within its piece.
  const junto=()=>{const m=new Map(),t=new Map();return (k,p,q,c,w)=>{const o=c[0]*256+(c[1]??0);let g=t.get(o);if(g===undefined)t.set(o,g=t.size);const x=k*32+g;let i=m.get(x);if(i===undefined)m.set(x,i=vert(p,q,c,w));return i}}
  return {
    pesa,osso,
    // A stretch of a skin: `cor(u,v)` for each of its squares; `fora(v)`, how far out it swells there.
    casca(s,nu,nv,{u0=0,u1=1,v0=0,v1=1,cor:pinta,fora=()=>0,ossos,vira=false}){
      const G=[],N_=[],W_=[],um=junto();for(let i=0;i<=nv;i++)for(let k=0;k<=nu;k++){const v=lerp(v0,v1,i/nv),u=lerp(u0,u1,k/nu),p=s(u,v,fora(v,u));G.push(p);const e=.012,a=s.n(u,v),df=(fora(min(1,v+e),u)-fora(max(0,v-e),u));N_.push(a);W_.push(Array.isArray(ossos)?k===nu&&u1-u0>=1?W_[W_.length-nu]:pesa(p,ossos):osso(ossos));if(df){const c=s(u,min(1,v+e)),d=s(u,max(0,v-e)),l=hypot(c[0]-d[0],c[1]-d[1],c[2]-d[2])||1,t=df/l,x=[(c[0]-d[0])/l,(c[1]-d[1])/l,(c[2]-d[2])/l],m=a.map((q,o)=>q-x[o]*t),h=hypot(...m);N_[N_.length-1]=m.map(q=>q/h)}}
      for(let i=0;i<nv;i++)for(let k=0;k<nu;k++){const a=i*(nu+1)+k,l=[a,a+1,a+nu+2,a+nu+1],c=pinta(lerp(u0,u1,(k+.5)/nu),lerp(v0,v1,(i+.5)/nv));if(!c)continue;const [w,x,y,z]=l.map(q=>um(q,G[q],N_[q],c,W_[q]));vira?quad(w,z,y,x):quad(w,x,y,z)}
    },
    // A hard plate over a skin, round `(u,v)`, `du` and `dv` to each side of it: its corners rounded (`n`), its edge cut at a slant.
    placa(s,u,v,du,dv,{alto=.010,cor:c,borda=null,n:p=5,ossos,inclina=0,incha=.0,sulco=null,nos=24,base=0}={}){
      if(leve)nos=max(6,Math.round(nos*.6))
      const w=Array.isArray(ossos)?pesa(s(u,v),ossos):osso(ossos),co=cos(inclina),se=sin(inclina),R=sulco?[1,.975,.90,.80,.785,.76,.745,.5,0]:[1,.975,.90,.55,0],H=sulco?[-.35,.66,1,1,.45,.45,1,1,1]:[-.35,.66,1,1,1],B=borda??[escurece(c[0],.52),c[1]],fila=[]
      const em=(ro,k)=>{const a=k/nos*TAU,x=box_(cos(a),2/p)*ro,y=box_(sin(a),2/p)*ro;return [u+(x*co-y*se)*du,v+(x*se+y*co)*dv]}
      R.forEach((ro,i)=>{const l=[];for(let k=0;k<nos;k++){const [a,b]=em(ro,k);l.push(s(a,b,base+alto*H[i]+incha*(1-ro*ro)))}fila.push(l)})
      const N=[];R.forEach((ro,i)=>{const l=[];for(let k=0;k<nos;k++){const a=fila[i][(k+1)%nos],b=fila[i][(k+nos-1)%nos],d=fila[min(R.length-1,i+1)][k],e=fila[max(0,i-1)][k],[pu,pv]=em(ro,k),q=s.n(pu,pv);if(i>=2&&!(sulco&&i>=3&&i<=6)||ro===0){l.push(q);continue}const x1=a[0]-b[0],y1=a[1]-b[1],z1=a[2]-b[2],x2=d[0]-e[0],y2=d[1]-e[1],z2=d[2]-e[2];let x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;const h=hypot(x,y,z)||1,f=x*q[0]+y*q[1]+z*q[2]<0?-1:1;l.push([x/h*f,y/h*f,z/h*f])}N.push(l)})
      const um=junto();for(let i=0;i<R.length-1;i++){const pinta=i===0?B:i===1?[escurece(c[0],1.10),c[1]]:sulco&&(i===3||i===4||i===5)?i===4?sulco:B:c;for(let k=0;k<nos;k++){const m=(k+1)%nos,o=[[i,k],[i,m],[i+1,m],[i+1,k]].map(([a,b])=>um((i===0?a+20:a)*64+b,fila[a][b],i===0?N[1][b]:N[a][b],pinta,w));
        // Whichever way round this skin is told, the faces look out.
        const A=fila[i][k],Bq=fila[i][m],Cq=fila[i+1][m],D=fila[i+1][k],x1=Bq[0]-A[0],y1=Bq[1]-A[1],z1=Bq[2]-A[2],x2=(Cq[0]+D[0])/2-A[0],y2=(Cq[1]+D[1])/2-A[1],z2=(Cq[2]+D[2])/2-A[2],q=N[i][k],f=(y1*z2-z1*y2)*q[0]+(z1*x2-x1*z2)*q[1]+(x1*y2-y1*x2)*q[2];f>=0?quad(o[0],o[1],o[2],o[3]):quad(o[0],o[3],o[2],o[1])}}
    },
    // A band all the way round, between v0 and v1.
    cinta(s,v0,v1,{alto=.012,cor:c,ossos,nu=24,borda=null}={}){
      const b=(v1-v0)*.22,f=[[v0,-.3],[v0+.0001,.7],[v0+b,1],[v1-b,1],[v1-.0001,.7],[v1,-.3]],B=borda??[escurece(c[0],.55),c[1]];const G=f.map(([v,h])=>Array.from({length:nu+1},(_,k)=>s(k/nu,max(0,min(1,v)),alto*h))),Nn=f.map(([v])=>Array.from({length:nu+1},(_,k)=>s.n(k/nu,max(0,min(1,v))))),Ww=G[2].map((p,k,l)=>k===nu?null:Array.isArray(ossos)?pesa(p,ossos):osso(ossos));Ww[nu]=Ww[0];const um=junto()
      for(let i=0;i<5;i++)for(let k=0;k<nu;k++){const p=i===0||i===4?B:c,o=[[i,k],[i,k+1],[i+1,k+1],[i+1,k]].map(([a,q])=>um(a*64+q,G[a][q],Nn[a][q],p,Ww[q])),A=G[i][k],X=G[i][k+1],D=G[i+1][k],q=Nn[i][k],x1=X[0]-A[0],y1=X[1]-A[1],z1=X[2]-A[2],x2=D[0]-A[0],y2=D[1]-A[1],z2=D[2]-A[2],t=(y1*z2-z1*y2)*q[0]+(z1*x2-x1*z2)*q[1]+(x1*y2-y1*x2)*q[2];t>=0?quad(o[0],o[1],o[2],o[3]):quad(o[0],o[3],o[2],o[1])}
    },
    // A tube along a line of places, r thick; closed if it comes back.
    tubo(linha,r,c,ossos,{lados=8,fecha=false}={}){if(leve)lados=max(5,Math.round(lados*.65));
      const L=linha.length,F=[],w=ossos&&!Array.isArray(ossos)?osso(ossos):null;let ant=null;for(let i=0;i<L;i++){const a=linha[fecha?(i+L-1)%L:max(0,i-1)],b=linha[fecha?(i+1)%L:min(L-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],h=hypot(...t)||1;t.forEach((x,k)=>{t[k]=x/h});let e=ant??(abs(t[1])<.9?[0,1,0]:[1,0,0]);const d=e[0]*t[0]+e[1]*t[1]+e[2]*t[2];e=e.map((x,k)=>x-t[k]*d);const m=hypot(...e)||1;e=e.map(x=>x/m);ant=e;const f=[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],R=typeof r==='function'?r(i/(L-1)):r,p=linha[i];F.push(Array.from({length:lados},(_,k)=>{const q=k/lados*TAU,x=cos(q),y=sin(q),nn=[e[0]*x+f[0]*y,e[1]*x+f[1]*y,e[2]*x+f[2]*y];return {p:[p[0]+nn[0]*R,p[1]+nn[1]*R,p[2]+nn[2]*R],n:nn}}));F[i].w=w??pesa(p,ossos)}
      const tom=typeof c==='function'?c:()=>c,um=junto();for(let i=0;i<(fecha?L:L-1);i++){const o=(i+1)%L,a=F[i],b=F[o],q=tom(i),v=(x,f,k)=>um(x*32+k,f[k].p,f[k].n,q,f.w);for(let k=0;k<lados;k++){const m=(k+1)%lados;quad(v(i,a,k),v(i,a,m),v(o,b,m),v(o,b,k))}}c=tom(0)
      if(!fecha)for(const [f,s] of [[F[0],-1],[F[L-1],1]]){const p=[0,1,2].map(k=>f.reduce((q,o)=>q+o.p[k],0)/lados),q=f===F[0]?[linha[0],linha[1]]:[linha[L-1],linha[L-2]],d=[0,1,2].map(k=>q[0][k]-q[1][k]),h=hypot(...d)||1,nn=d.map(x=>x/h),m=vert(p,nn,c,f.w),v=f.map(o=>vert(o.p,nn,c,f.w));for(let k=0;k<lados;k++)s>0?idx.push(m,v[k],v[(k+1)%lados]):idx.push(m,v[(k+1)%lados],v[k])}
    },
    // Any plain shape, put somewhere (feitio.js, forma), hung from one bone.
    peca(g,m,o,tinge=null){const p=g.attributes.position,q=g.attributes.normal,c=g.attributes.cor,v=new T.Vector3(),k=new T.Matrix3().getNormalMatrix(m),w=osso(o),a=n;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);const x=[v.x,v.y,v.z];v.fromBufferAttribute(q,i).applyMatrix3(k).normalize();const e=c.array,h=tinge?.[0]??(e[4*i]<<16|e[4*i+1]<<8|e[4*i+2]);vert(x,[v.x,v.y,v.z],[h,tinge?.[1]??e[4*i+3]],w)}if(g.index)for(const i of g.index.array)idx.push(a+i);else for(let i=0;i<p.count;i++)idx.push(a+i)},
    pronta(){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(nor),4,true));g.setAttribute('cor',new T.BufferAttribute(new Uint8Array(cor),4,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(2*n),2));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(si),4));g.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array(sw),4));g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(idx):new Uint16Array(idx),1));return g},get n(){return n}
  }
}

// --- The suits ----------------------------------------------------------------------------------------
// Which way the great window of a helmet is cut: for how far round it is (-1
// to 1), its upper and its lower edge, as angles over the horizon; `larg`, how far round it goes.
export const VISORES={
  panorama:{larg:112,alto:x=>46-26*abs(x)**2.6,baixo:x=>-34+30*abs(x)**2.2},
  gota:{larg:74,alto:x=>58-38*abs(x)**2.4,baixo:x=>-46+38*abs(x)**2.0},
  hexa:{larg:86,alto:x=>abs(x)<.52?42:lerp(42,2,(abs(x)-.52)/.48),baixo:x=>abs(x)<.52?-32:lerp(-32,-4,(abs(x)-.52)/.48)},
  asa:{larg:104,alto:x=>30+14*abs(x)-30*max(0,abs(x)-.55)/.45*1.35,baixo:x=>-40+44*abs(x)**1.3},
  bolha:{larg:100,alto:x=>66-52*abs(x)**2.8,baixo:x=>-48+42*abs(x)**2.4}
}
const naCabeca=(az,el)=>[az/360,.5+el/180]
// The line round the window, for its frame.
export function contorno(V,n=28,folga=0){const l=[];for(let i=0;i<=n;i++){const x=i/n*2-1;l.push([x*(V.larg+folga),V.alto(x)+folga])}for(let i=n;i>=0;i--){const x=i/n*2-1,a=V.alto(x)+folga,b=V.baixo(x)-folga;if(abs(a-b)<2.5&&(i===n||i===0))continue;l.push([x*(V.larg+folga),b])}return l}

// `E`: the suit (traje.js): t the cloth and its darker weave t2, a the shell,
// d the second shell, b the trims, c what is lit; visor, one of VISORES.
export function armadura(M,E,{capacete=true,leve=false,so=false}={}){
  const O=obra(M,leve),S=peles(M),{E:e}=M,q=leve?.7:1,N=n=>max(6,Math.round(n*q)),T_=['pelvis','spine_01','spine_02','spine_03','clavicle_l','clavicle_r'],B_=s=>['clavicle_'+s,'upperarm_'+s,'lowerarm_'+s],P_=s=>['pelvis','thigh_'+s,'calf_'+s]
  const pano=[E.t,0],trama=[E.t2??escurece(E.t,.72),0],casco=[E.a,E.brilho??34],seg=[E.d??escurece(E.a,.7),E.brilho??34],vivo=[E.b,60],luz=[E.c,255],escuro=[escurece(E.t,.42),20],aco=[0x8d95a8,85]
  // --- The cloth, with its sides of another weave and a seam down them ---------------------
  if(!so){O.casca(S.tronco,N(28),N(22),{ossos:T_,cor:(u,v)=>{const x=abs(((u+.5)%1)-.5);return v>.93?escuro:x>.19&&x<.31?trama:x>.17&&x<.33&&v>.18&&v<.74?vivo:pano}})
  for(const [l,s] of [['l',1],['r',-1]]){
    // Bellows: folds that open as it bends.
    const dobra=(v,m,w,n,a)=>{const x=(v-m)/w;return abs(x)<1?a*abs(sin((x*.5+.5)*PI*n))*suave((1-abs(x))*3):0},cot=.50,joe=.50
    O.casca(S.braco(s),N(18),N(34),{ossos:B_(l),fora:v=>dobra(v,cot,.115,5,.011*e),cor:(u,v)=>{const x=abs(((u+.5)%1)-.5);return abs(v-cot)<.115?trama:x<.055?vivo:v>.70||x>.36?trama:pano}})
    O.casca(S.perna(s),N(20),N(36),{ossos:P_(l),fora:v=>dobra(v,joe,.105,5,.013*e),cor:(u,v)=>{const x=abs(((u+.25)%1)-.5);return abs(v-joe)<.105?trama:x<.05?vivo:((u+.75)%1)<.24?trama:pano}})
    // --- Shoulders, arms --------------------------------------------------------------------
    const Br=S.braco(s),Pe=S.perna(s)
    O.placa(Br,0,.245,.235,.135,{ossos:['upperarm_'+l],alto:.020*e,incha:.012*e,cor:casco,n:3.4,sulco:vivo});O.placa(Br,0,.120,.20,.060,{ossos:['clavicle_'+l,'upperarm_'+l],alto:.016*e,cor:seg,n:4})
    O.placa(Br,0,.245,.050,.052,{ossos:['upperarm_'+l],alto:.032*e,base:.004*e,cor:luz,borda:escuro,n:2.4,nos:12})
    O.placa(Br,0,.745,.17,.105,{ossos:['lowerarm_'+l],alto:.016*e,cor:casco,n:4.5});O.placa(Br,0,.735,.085,.055,{ossos:['lowerarm_'+l],alto:.023*e,cor:escuro,n:5,nos:16});for(const i of [-1,0,1])O.placa(Br,i*.044,.735,.012,.036,{ossos:['lowerarm_'+l],alto:.027*e,cor:i?[E.b,255]:luz,n:4,nos:8})
    O.cinta(Br,.875,.955,{ossos:['lowerarm_'+l],alto:.012*e,cor:vivo,nu:N(18)});O.cinta(Br,.345,.375,{ossos:['upperarm_'+l],alto:.006*e,cor:seg,nu:N(18)})
    // --- Thighs, knees, shins ---------------------------------------------------------------------
    O.placa(Pe,.25,.235,.115,.105,{ossos:['thigh_'+l],alto:.015*e,cor:casco,n:4.5,sulco:luz});O.cinta(Pe,.345,.375,{ossos:['thigh_'+l],alto:.007*e,cor:escuro,nu:N(18)})
    O.placa(Pe,0,.505,.145,.066,{ossos:['calf_'+l],alto:.022*e,incha:.010*e,base:.008*e,cor:casco,n:3});O.placa(Pe,0,.505,.070,.030,{ossos:['calf_'+l],alto:.038*e,base:.008*e,cor:vivo,n:3,nos:14})
    O.placa(Pe,0,.715,.135,.108,{ossos:['calf_'+l],alto:.016*e,cor:seg,n:4});O.placa(Pe,0,.715,.028,.082,{ossos:['calf_'+l],alto:.022*e,cor:luz,borda:escuro,n:5,nos:12})
    bota(O,M,s,l,{casco,seg,vivo,escuro,luz});if(E.pe==='nadadeira')nadadeira(O,M,s,l,{seg,vivo,luz});luva(O,M,s,l,{pano:[E.g??escurece(E.t,.55),0],casco,vivo,luz})
  }
  // --- The chest, the belly, the belt ----------------------------------------------------------------
  const pe={ossos:['spine_03']}
  O.placa(S.tronco,0,.690,.172,.090,{...pe,alto:.022*e,incha:.012*e,cor:casco,n:4.2,sulco:null});for(const s of [-1,1]){O.placa(S.tronco,s*.082,.705,.062,.060,{...pe,alto:.032*e,incha:.006*e,cor:seg,n:3.6,inclina:s*-.25,nos:18});O.placa(S.tronco,s*.200,.660,.036,.082,{...pe,alto:.013*e,cor:casco,n:4,nos:16})}
  emblema(O,S,E,e,{luz,escuro,vivo,casco})
  O.placa(S.tronco,.5,.700,.165,.095,{...pe,alto:.014*e,cor:casco,n:4.5});O.placa(S.tronco,0,.505,.115,.046,{ossos:['spine_02'],alto:.013*e,cor:seg,n:4});O.placa(S.tronco,0,.415,.105,.034,{ossos:['spine_01'],alto:.012*e,cor:seg,n:4});for(const s of [-1,1])O.placa(S.tronco,s*.155,.460,.030,.070,{ossos:['spine_02'],alto:.010*e,cor:vivo,n:4,nos:14})
  O.cinta(S.tronco,.225,.300,{ossos:['pelvis'],alto:.017*e,cor:escuro,nu:N(28)});O.placa(S.tronco,0,.262,.052,.036,{ossos:['pelvis'],alto:.028*e,cor:vivo,n:4,nos:16});O.placa(S.tronco,0,.262,.024,.016,{ossos:['pelvis'],alto:.034*e,cor:luz,n:3,nos:12})
  for(const [u,w] of [[.135,.034],[-.135,.034],[.245,.028],[-.245,.028],[.36,.034],[-.36,.034]])O.placa(S.tronco,u,.255,w,.044,{ossos:['pelvis'],alto:.036*e,incha:.004*e,cor:abs(u)>.3?seg:casco,n:5,nos:16});O.placa(S.tronco,0,.120,.070,.070,{ossos:['pelvis'],alto:.012*e,cor:casco,n:3.2})}
  // --- The pack, its hoses round to the chest -----------------------------------------------------------
  mochila(O,S,E,e,{casco,seg,vivo,luz,escuro,aco})
  // --- The neck: the ring the helmet locks on --------------------------------------------------------------
  const pz=T1=>S.T1(T1),an=(v,r,k,c)=>{const [y,rx,z,rz]=pz(v);O.tubo(Array.from({length:28},(_,i)=>{const a=i/28*TAU;return [sin(a)*rx*k,y,z+cos(a)*rz*k]}),r,c,'spine_03',{fecha:true,lados:10})}
  an(.905,.022*e,1.10,casco);an(.945,.016*e,1.18,vivo);an(.985,.012*e,1.16,aco)
  if(capacete)E.chapeu?chapeia(O,M,CHAPEUS[E.chapeu]):elmo(O,S,M,E,{casco,seg,vivo,luz,escuro,aco,N})
  return {geo:O.pronta(),S,jatos:[-1,1].map(s=>[s*S.MW*.62,S.my-S.MH*1.10,S.costa-S.MD*.95]),k:S.k}
}

// What each has on the middle of the chest.
function emblema(O,S,E,e,{luz,escuro,vivo}){
  const o={ossos:['spine_03'],nos:18},t=S.tronco
  if(E.emblema==='hexa'){O.placa(t,0,.690,.034,.040,{...o,alto:.040*e,cor:escuro,n:2,nos:6});O.placa(t,0,.690,.024,.028,{...o,alto:.046*e,cor:luz,n:2,nos:6})}
  else if(E.emblema==='triplo')for(const i of [-1,0,1])O.placa(t,i*.026,.690-abs(i)*.012,.0095,.040,{...o,alto:.043*e,cor:i?vivo:luz,borda:escuro,n:5,nos:10})
  else if(E.emblema==='barra'){O.placa(t,0,.700,.050,.014,{...o,alto:.043*e,cor:luz,borda:escuro,n:5});O.placa(t,0,.670,.030,.010,{...o,alto:.041*e,cor:vivo,borda:escuro,n:5})}
  else{O.placa(t,0,.690,.040,.046,{...o,alto:.038*e,cor:escuro,n:2});O.placa(t,0,.690,.029,.033,{...o,alto:.044*e,cor:vivo,n:2});O.placa(t,0,.690,.018,.021,{...o,alto:.049*e,cor:luz,n:2})}
}
function mochila(O,S,E,e,{casco,seg,vivo,luz,escuro,aco}){
  const b=S.mochila,o='spine_03',k=S.MW
  O.casca(b,24,14,{ossos:o,cor:(u,v)=>v<.12?escuro:casco});O.placa(b,.5,.58,.115,.24,{ossos:o,alto:.008*e,cor:seg,n:5});for(const i of [0,1,2])O.placa(b,.5,.44+i*.085,.060,.020,{ossos:o,alto:.013*e,cor:i===1?luz:escuro,n:5,nos:12});O.placa(b,.5,.80,.040,.050,{ossos:o,alto:.015*e,cor:vivo,n:2.2,nos:16})
  // Two tanks, and what the jets come out of.
  for(const s of [-1,1]){const x=s*k*.62,z=S.costa-S.MD*.95,y=S.my;O.tubo([[s*k*1.06,y+S.MH*.72,z],[s*k*1.06,y+S.MH*.60,z],[s*k*1.06,y-S.MH*.52,z],[s*k*1.06,y-S.MH*.66,z]],t=>k*(t<.1||t>.9?.17:.27),seg,o,{lados:14});O.tubo([[s*k*1.06,y+S.MH*.26,z],[s*k*1.06,y+S.MH*.14,z]],k*.30,vivo,o,{lados:14});O.tubo([[x,y-S.MH*.86,z],[x,y-S.MH*1.0,z],[x,y-S.MH*1.12,z]],t=>k*(.17+.12*t),aco,o,{lados:12})
    // A hose, over the shoulder.
    const [,,zc,rz]=S.T1(.80);O.tubo(Array.from({length:12},(_,i)=>{const t=i/11,a=t*PI;return [s*(k*.66+.010*e*sin(a)),S.T1(.80)[0]-.012*e+sin(a)*.090*e+(t>.5?-(t-.5)*.10*e:-(.5-t)*.02*e),zc-cos(a)*(rz+.020*e)]}),.0125*e,i=>i%3?escuro:vivo,o)}
}
// A boot: a sole, a heel, a toe that bends, straps.
function bota(O,M,s,l,{casco,seg,vivo,escuro,luz}){
  const {j,E:e}=M,f=j('foot_l'),b=j('ball_l'),w=.066*e*1.12,x=s*f[0]*1.16,z0=f[2]-.066*e,z1=b[2]+.012*e,z2=b[2]+.100*e
  const casca=(za,zb,wa,wb,ha,hb,frente)=>pele((u,v)=>{const a=u*TAU,V=frente?1-(1-v)**1.7:v**1.7,z=lerp(za,zb,V),p=lerp(wa,wb,V),h=lerp(ha,hb,V),q=frente?sqrt(max(0,1-pow(max(0,V-.18)/.82,2.4))):sqrt(max(0,1-pow(max(0,.34-V)/.34,2.4)));return [x+box_(sin(a),.62)*p*q,.012*e+h*.5*(1+0)+box_(cos(a),.62)*h*.5*(frente?.55+.45*q:1),z]},-s),pe=casca(z0,z1,w*.98,w*1.04,.112*e,.098*e,false),po=casca(z1-.004*e,z2,w*1.05,w*.92,.098*e,.074*e,true)
  O.casca(pe,18,12,{ossos:'foot_'+l,vira:s>0,cor:(u,v)=>v<.42?seg:casco});O.casca(po,18,12,{ossos:'ball_'+l,vira:s>0,cor:(u,v)=>v>.34?seg:casco})
  const sola=(za,zb,k,o)=>{const r=.5*(zb-za),g=new T.SphereGeometry(1,20,8),m=new T.Matrix4().compose(new T.Vector3(x,.014*e,(za+zb)/2),new T.Quaternion(),new T.Vector3(w*k,.026*e,r));const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),y=p.getY(i),c=p.getZ(i),d=hypot(a,c)||1,t=max(abs(a),abs(c))/d;p.setXYZ(i,a*(1+.18*(1-t)*2),max(-.52,min(.6,y*1.6)),c*(1+.10*(1-t)*2))}g.computeVertexNormals();const c=new Uint8Array(4*p.count);for(let i=0;i<p.count;i++)c.set([...rgb(escuro[0]),0],4*i);g.setAttribute('cor',new T.BufferAttribute(c,4,true));O.peca(g,m,o)}
  sola(z0-.010*e,z1+.030*e,1.12,'foot_'+l);sola(z1-.022*e,z2+.006*e,1.10,'ball_'+l)
  // The cuff, and what shuts it.
  const an=(y,r,h,c)=>O.tubo(Array.from({length:20},(_,i)=>{const a=i/20*TAU;return [x+sin(a)*r,y,f[2]+.004*e+cos(a)*r*1.12]}),h,c,'foot_'+l,{fecha:true,lados:8});an(f[1]+.030*e,.072*e,.017*e,vivo);an(f[1]+.060*e,.069*e,.012*e,escuro)
  O.placa(pe,0,.62,.13,.16,{ossos:'foot_'+l,alto:.012*e,cor:vivo,n:5});O.placa(pe,.25*1,.42,.05,.12,{ossos:'foot_'+l,alto:.010*e,cor:luz,borda:escuro,n:5,nos:12});O.placa(pe,-.25,.42,.05,.12,{ossos:'foot_'+l,alto:.010*e,cor:luz,borda:escuro,n:5,nos:12})
}
// A fin on the end of the boot, for the water: wider the farther out, with ribs, and two points.
function nadadeira(O,M,s,l,{seg,vivo,luz}){
  const {j,E:e}=M,f=j('foot_l'),b=j('ball_l'),x=s*f[0]*1.16,z0=b[2]+.02*e,L=.46*e,g=new T.BoxGeometry(1,1,1,8,1,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getZ(i)+.5,u=p.getX(i)*2,w=lerp(.066,.128,suave(t*1.15))*e;p.setXYZ(i,x+u*w,.022*e+p.getY(i)*lerp(.036,.012,t)*e+.05*e*t*t,z0-.05*e+t*(L-abs(u)**1.5*-.02*e-(1-abs(u))*.075*e*suave((t-.6)*2.5)))}g.computeVertexNormals();O.peca(forma(g,seg[0],34),new T.Matrix4(),'ball_'+l)
  for(const u of [-.86,0,.86]){const n=new T.BoxGeometry(.016*e,.016*e,L*(u?.94:.74),1,1,4),q=n.attributes.position;for(let i=0;i<q.count;i++){const t=q.getZ(i)/(L*(u?.94:.74))+.5,w=lerp(.066,.128,suave(t*1.15))*e;q.setXYZ(i,x+q.getX(i)+u*w,.022*e+q.getY(i)+.018*e*(1-t*.5)+.05*e*t*t,z0-.04*e+t*L*(u?.96:.80))}n.computeVertexNormals();O.peca(forma(n,u?vivo[0]:luz[0],u?40:255),new T.Matrix4(),'ball_'+l)}
}
// A glove: every finger on its own bones, the palm, a guard on the back of it.
function luva(O,M,s,l,{pano,casco,vivo,luz}){
  const {j,E:e}=M,m=j('hand_'+l),c=j('middle_01_'+l),q=.0165*e
  for(const f of ['thumb','index','middle','ring','pinky']){const p=[1,2,3].map(i=>j(f+'_0'+i+'_'+l)),d=[0,1,2].map(k=>p[2][k]-p[1][k]);p.push(p[2].map((x,k)=>x+d[k]*.95));for(let i=0;i<3;i++){const a=p[i],b=p[i+1],r=q*(f==='thumb'?1.12:f==='pinky'?.88:1)*(1-.07*i),t=[0,1,2].map(k=>b[k]-a[k]);O.tubo([[0,1,2].map(k=>a[k]-t[k]*.10),[0,1,2].map(k=>a[k]+t[k]*.12),[0,1,2].map(k=>a[k]+t[k]*.88),[0,1,2].map(k=>a[k]+t[k]*1.10)],x=>r*(x<.2||x>.8?.74:1),i===1&&f!=='thumb'?[escurece(pano[0],1.45),0]:pano,f+'_0'+(i+1)+'_'+l,{lados:8})}}
  const g=new T.SphereGeometry(1,16,10),p=g.attributes.position;for(let i=0;i<p.count;i++){const b=.62;p.setXYZ(i,box_(p.getX(i),b),box_(p.getY(i),b),box_(p.getZ(i),b))}g.computeVertexNormals();const k=new Uint8Array(4*p.count);for(let i=0;i<p.count;i++)k.set([...rgb(pano[0]),0],4*i);g.setAttribute('cor',new T.BufferAttribute(k,4,true));const L=abs(c[0]-m[0]),mx=(m[0]+c[0])/2,my=(m[1]+c[1])/2,mz=(m[2]+c[2])/2;O.peca(g,new T.Matrix4().compose(new T.Vector3(mx,my,mz),new T.Quaternion(),new T.Vector3(L*.66,.024*e,.050*e)),'hand_'+l)
  O.peca(g,new T.Matrix4().compose(new T.Vector3(mx+s*L*.04,my+.019*e,mz),new T.Quaternion(),new T.Vector3(L*.44,.014*e,.036*e)),'hand_'+l,casco);O.peca(g,new T.Matrix4().compose(new T.Vector3(mx+s*L*.04,my+.030*e,mz),new T.Quaternion(),new T.Vector3(L*.20,.008*e,.016*e)),'hand_'+l,luz)
}
// The helmet: a shell round the window, its frame, what it hears and sees with.
function elmo(O,S,M,E,{casco,seg,vivo,luz,escuro,aco,N}){
  const h=S.cabeca,V=VISORES[E.visor]??VISORES.panorama,r=M.r,o='Head',A=V.larg,pinta=E.pinta??((az,el)=>abs(az)>150&&el>-30?seg:casco)
  const p=(az,el,k=0)=>h(...naCabeca(az,el),k*r),grade=(a0,a1,n,m,lo,hi)=>{const s=pele((u,v)=>{const az=lerp(a0,a1,u),x=az/A;return p(az,lerp(lo(x,az),hi(x,az),v))});s.n=(u,v)=>{const az=lerp(a0,a1,u),x=az/A;return h.n(...naCabeca(az,lerp(lo(x,az),hi(x,az),v)))};O.casca(s,N(n),m,{ossos:o,cor:(u,v)=>{const az=lerp(a0,a1,u),x=az/A;return pinta(az,lerp(lo(x,az),hi(x,az),v))}})}
  const PE=-62;grade(-A,A,34,10,x=>V.alto(x),()=>90);grade(-A,A,34,6,()=>PE,x=>V.baixo(x));grade(A,360-A,26,16,()=>PE,()=>90)
  // Where the window ends in an edge and not a point, that edge is shut too.
  const c=contorno(V,34,1.2).map(([a,b])=>p(a,b,.028));O.tubo(c,r*.052,vivo,o,{fecha:true,lados:10});const c2=contorno(V,34,-1.6).map(([a,b])=>p(a,b,.004));O.tubo(c2,r*.022,E.fio?luz:escuro,o,{fecha:true,lados:8})
  // Under the chin, and the ring it stands on.
  const [hx,hy,hz]=M.cab,anel=(el,k,t,q)=>O.tubo(Array.from({length:32},(_,i)=>{const a=i/32*360;return p(a,el,k)}),r*t,q,o,{fecha:true,lados:10});anel(-60,.02,.075,seg);anel(-52,.035,.030,vivo)
  const disco=(az,el,R,al,cor,n=2)=>O.placa(h,az/360,.5+el/180,R/360/max(.2,cos(el*G)),R/180,{ossos:o,alto:al*r,cor,n,nos:20});for(const s of [-1,1]){const az=s*max(96,min(116,A+14));disco(az,-2,23,.10,seg);disco(az,-2,16,.16,vivo);disco(az,-2,8,.21,luz)}
  // The jaw, with its breathers.
  for(const s of [-1,1])O.placa(h,s*24/360,.5-50/180,15/360/.7,9/180,{ossos:o,alto:.09*r,cor:seg,n:3.6,nos:18});for(const s of [-1,1])for(const i of [0,1,2])O.placa(h,s*(16+i*8)/360,.5-50/180,2.2/360/.7,5.5/180,{ossos:o,alto:.115*r,cor:escuro,n:5,nos:8})
  // Over the top, and behind.
  if(E.crista==='trilho'){const l=[];for(let i=0;i<=16;i++)l.push(i);const f=(x,k,q,w)=>O.tubo(l.map(i=>{const t=i/16,el=lerp(V.alto(0)+9,180+22,t),a=el>90?180:0,b=el>90?180-el:el,P=p(a,b,k);return [P[0]+x*r,P[1],P[2]]}),r*w,q,o,{lados:8});f(0,.045,vivo,.085);f(0,.115,luz,.026);f(-.20,.030,seg,.050);f(.20,.030,seg,.050)}
  else if(E.crista==='barbatana'){for(const s of [-1,1]){const l=Array.from({length:14},(_,i)=>{const t=i/13;return p(s*(38+t*104),52-t*34,.02+.10*sin(t*PI)**.7)});O.tubo(l,t=>r*(.045+.060*sin(t*PI)),vivo,o,{lados:8});O.tubo(l.map((q,i)=>{const k=1.050;return [hx+(q[0]-hx)*k,hy+(q[1]-hy)*k,hz+(q[2]-hz)*k]}),r*.022,luz,o,{lados:6})}O.placa(h,.5,.5+20/180,.10,.13,{ossos:o,alto:.09*r,cor:seg,n:3.4})}
  else if(E.crista==='antena'){for(const s of E.par?[-1,1]:[1]){const a=p(s*104,16,.14),b=p(s*112,58,.52);O.tubo([a,[lerp(a[0],b[0],.4),lerp(a[1],b[1],.45),lerp(a[2],b[2],.4)],b],t=>r*(.035-.014*t),aco,o,{lados:8});const g=new T.SphereGeometry(r*.07,12,8),n=g.attributes.position.count,k=new Uint8Array(4*n);for(let i=0;i<n;i++)k.set([...rgb(luz[0]),255],4*i);g.setAttribute('cor',new T.BufferAttribute(k,4,true));O.peca(g,new T.Matrix4().makeTranslation(...b),o)}O.placa(h,.5,.5+26/180,.12,.15,{ossos:o,alto:.08*r,cor:seg,n:3.2,sulco:luz});O.placa(h,0,.5+80/180,.5,.045,{ossos:o,alto:.05*r,cor:vivo,n:2})}
  else if(E.crista==='placas'){for(const [az,el,a,b,q] of [[0,74,40,13,seg],[-46,58,17,15,casco],[46,58,17,15,casco],[180,40,34,20,seg],[180,2,26,13,casco]])O.placa(h,az/360,.5+el/180,a/360/max(.3,cos(el*G)),b/180,{ossos:o,alto:.075*r,cor:q,n:4});for(const s of [-1,1])O.placa(h,s*30/360,.5+(V.alto(.3)+11)/180,7/360,2.6/180,{ossos:o,alto:.10*r,cor:luz,borda:escuro,n:4,nos:12});O.placa(h,.5,.5+40/180,.02,.085,{ossos:o,alto:.095*r,cor:luz,borda:escuro,n:5,nos:12})}
  else if(E.crista==='aro'){const l=Array.from({length:36},(_,i)=>{const a=i/36*TAU;return [hx+cos(a)*r*1.34,hy+r*.34+sin(a)*r*1.34*.98,hz-r*.46]});O.tubo(l,r*.040,vivo,o,{fecha:true,lados:8});O.tubo(l.map(q=>[q[0],q[1],q[2]+r*.035]),r*.018,luz,o,{fecha:true,lados:6});for(const s of [-1,1])O.tubo([p(s*128,34,.0),[hx+s*r*1.10,hy+r*.78,hz-r*.50]],r*.045,seg,o,{lados:8});O.placa(h,.5,.5+16/180,.10,.14,{ossos:o,alto:.09*r,cor:seg,n:2.6})}
  E.mais?.({O,h,p,r,o,M,disco,casco,seg,vivo,luz,escuro,aco})
}
// The glass itself, in the head's own place.
export function visor(M,E,n=26){
  const V=VISORES[E.visor]??VISORES.panorama,S=peles(M),h=S.cabeca,pos=[],nor=[],uv=[],idx=[],j=M.j('Head'),m=14;for(let i=0;i<=m;i++)for(let k=0;k<=n;k++){const x=k/n*2-1,el=lerp(V.baixo(x),V.alto(x),i/m),q=naCabeca(x*V.larg,el),b=.012+.05*(1-x*x)*sin(i/m*PI),p=h(...q,M.r*b),a=h.n(...q);pos.push(p[0]-j[0],p[1]-j[1],p[2]-j[2]);nor.push(...a);uv.push(k/n,i/m)}
  for(let i=0;i<m;i++)for(let k=0;k<n;k++){const a=i*(n+1)+k;idx.push(a,a+1,a+n+2,a,a+n+2,a+n+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);return g
}
// What is left to be seen of whoever is inside: `so`, the head alone; `elmo`,
// with a helmet on, whose glass shows them, and hair too long for it is inside
// it; `nada`, nothing; `chapeu`, how high a hat sits, with the hair over that inside of it.
const cabecas=new WeakMap()
export function soCabeca(M,{so=true,elmo=false,nada=false,chapeu=null}={}){
  const de=M.c.d.geometria,cache_=cabecas.get(de)??new Map(),nome=nada?'nada':(so?'cabeca':'tudo')+(elmo?'+elmo':'')+(chapeu!=null?'+chapeu':'');cabecas.set(de,cache_);const ja=cache_.get(nome);if(ja)return ja
  const g=new T.BufferGeometry(),K=de.attributes.tipo,I=de.index.array,l=[],{P}=M,[hx,hy,hz]=M.cab,r=M.r*.95
  const ok=v=>(!so||(M.dono[v]===ID.Head||M.dono[v]===ID.neck_01)&&K.getX(v)!==5)&&(!elmo||K.getX(v)!==2||hypot(P.getX(v)-hx,P.getY(v)-hy,P.getZ(v)-hz)<r)&&(chapeu==null||K.getX(v)!==2||P.getY(v)<chapeu)
  for(const k in de.attributes)g.setAttribute(k,de.attributes[k]);if(!nada)for(let i=0;i<I.length;i+=3)if(ok(I[i])&&ok(I[i+1])&&ok(I[i+2]))l.push(I[i],I[i+1],I[i+2])
  g.setIndex(new T.BufferAttribute(new I.constructor(l.length?l:[0,0,0]),1));g.boundingSphere=de.boundingSphere;if(nada)g.setDrawRange(0,0);cache_.set(nome,g);return g
}
