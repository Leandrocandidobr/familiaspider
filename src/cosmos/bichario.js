// The animals, each of one skin: a body drawn along its back, and what hangs
// from it. How each corner of it moves is told with it (`osso`), and the
// picture does it (tinta.js, BICHO): a whole herd is one drawing.
//
// They stand on nought, look to +z, and are so many metres large.
import * as T from 'three'
import {dado} from './ruido.js'

const {sin,cos,abs,min,max,pow,sign,hypot,floor,PI,round,sqrt}=Math,TAU=PI*2
const curva=l=>v=>{const n=l.length-1,x=max(0,min(1,v))*n,i=min(n-1,floor(x)),t=x-i,a=l[max(0,i-1)],b=l[i],c=l[i+1],d=l[min(n,i+2)];return b.map((_,k)=>{const p=a[k],q=b[k],r=c[k],s=d[k];return q+.5*t*(r-p+t*(2*p-5*q+4*r-s+t*(3*(q-r)+s-p)))})}
const box=(a,p)=>sign(a)*pow(abs(a),p),mistura=(a,b,t)=>{t=max(0,min(1,t));const f=s=>round((a>>s&255)+((b>>s&255)-(a>>s&255))*t);return f(16)<<16|f(8)<<8|f(0)}
// What a corner hangs from: 0 the body, 1 a leg (hip at y, z; which beat of the
// step), 2 a wing (root at x, y; how far out along it), 3 the tail (root at z;
// how far along), 4 the neck (its root at y, z; how much of the nod), 5 what
// quivers (root at y, z), 6 what waves as it swims (how much).
const CORPO=[0,0,0,0]
// How finely it is made: whole near by, and with far fewer corners from afar.
let FINO=1
const corta=(n,m)=>max(m,round(n*FINO))

export function obra(){
  const P=[],N=[],C=[],O=[],I=[];let n=0;const a=new T.Vector3(),m3=new T.Matrix3()
  const ponto=(p,q,c,o)=>{P.push(p[0],p[1],p[2]);N.push(q[0],q[1],q[2]);C.push(c[0]>>16&255,c[0]>>8&255,c[0]&255,c[1]??0);O.push(...o);return n++}
  const w=v=>typeof v==='function'?v:()=>v
  return {
    // A skin along a line in the plane down its middle: [z, y, half its width, half its height] one after another.
    // `cor(u,v)`: u round it, 0 along the back and .5 under the belly; v along it. `x`: how far to one side, and which way it leans out.
    pele(L,{nu=12,nv=18,p=.94,cor,osso=CORPO,x=0,abre=0,rugas=null,vira=0}={}){
      nu=corta(nu,5);nv=corta(nv,min(nv,4));const c=curva(L),G=[],K=w(cor),Q=w(osso),idx=[]
      for(let i=0;i<=nv;i++){const v=i/nv,[z,y,rw,rh]=c(v),d=c(min(1,v+.01)),e=c(max(0,v-.01));let tz=d[0]-e[0],ty=d[1]-e[1];const l=hypot(tz,ty)||1;tz/=l;ty/=l;const f=rugas?rugas(v):1,r=[];for(let k=0;k<nu;k++){const g=k/nu*TAU,s=box(sin(g),p)*max(.001,rw)*f,h=box(cos(g),p)*max(.001,rh)*f;r.push([x+s+abre*v,y+tz*h,z-ty*h])}G.push(r)}
      const nn=G.map(r=>r.map(()=>[0,0,0])),soma=(q,x,y,z)=>{q[0]+=x;q[1]+=y;q[2]+=z}
      const face=(A,B,D,na,nb,nd)=>{const ux=B[0]-A[0],uy=B[1]-A[1],uz=B[2]-A[2],vx=D[0]-A[0],vy=D[1]-A[1],vz=D[2]-A[2],X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;for(const q of [na,nb,nd])soma(q,X,Y,Z)}
      for(let i=0;i<nv;i++)for(let k=0;k<nu;k++){const m=(k+1)%nu;face(G[i][k],G[i][m],G[i+1][m],nn[i][k],nn[i][m],nn[i+1][m]);face(G[i][k],G[i+1][m],G[i+1][k],nn[i][k],nn[i+1][m],nn[i+1][k])}
      // `vira`: turned so far round the middle of it, once it is made.
      const vc=cos(vira),vs=sin(vira),R=vira?q=>[q[0]*vc+q[2]*vs,q[1],q[2]*vc-q[0]*vs]:q=>q
      const id=G.map((r,i)=>r.map((q,k)=>{const h=nn[i][k],l=hypot(...h)||1;return ponto(R(q),R(h.map(t=>t/l)),K(k/nu,i/nv,q),Q(k/nu,i/nv,q))}))
      for(let i=0;i<nv;i++)for(let k=0;k<nu;k++){const m=(k+1)%nu;idx.push(id[i][k],id[i][m],id[i+1][m],id[i][k],id[i+1][m],id[i+1][k])}
      // Its two ends.
      for(const [i,s] of [[0,-1],[nv,1]]){const q=[0,1,2].map(o=>G[i].reduce((t,r)=>t+r[o],0)/nu),z=c(i/nv),d=c(min(1,i/nv+.01)),e=c(max(0,i/nv-.01)),l=hypot(d[0]-e[0],d[1]-e[1])||1,o=ponto(R(q),R([0,s*(d[1]-e[1])/l,s*(d[0]-e[0])/l]),K(0,i/nv,q),Q(0,i/nv,q));void z;for(let k=0;k<nu;k++){const m=(k+1)%nu;s<0?idx.push(o,id[i][m],id[i][k]):idx.push(o,id[i][k],id[i][m])}}
      I.push(...idx);return this
    },
    // A thin sheet: f(u,v) its places, for a wing or a fin; seen from both sides. `meio`: what it is wrapped round, if anything.
    folha(f,{nu=8,nv=4,cor,osso=CORPO,meio=null}={}){
      nu=corta(nu,min(nu,4));nv=corta(nv,min(nv,2));const K=w(cor),Q=w(osso),id=[];for(let i=0;i<=nv;i++)for(let k=0;k<=nu;k++){const u=k/nu,v=i/nv,q=f(u,v),e=.01,b=f(min(1,u+e),v),c=f(max(0,u-e),v),d=f(u,min(1,v+e)),g=f(u,max(0,v-e)),x1=b[0]-c[0],y1=b[1]-c[1],z1=b[2]-c[2],x2=d[0]-g[0],y2=d[1]-g[1],z2=d[2]-g[2];let X=y1*z2-z1*y2,Y=z1*x2-x1*z2,Z=x1*y2-y1*x2;const l=(hypot(X,Y,Z)||1)*((meio?X*(q[0]-meio[0])+Y*(q[1]-meio[1]):Y)<0?-1:1);id.push(ponto(q,[X/l,Y/l,Z/l],K(u,v,q),Q(u,v,q)))}
      for(let i=0;i<nv;i++)for(let k=0;k<nu;k++){const A=i*(nu+1)+k;I.push(id[A],id[A+1],id[A+nu+2],id[A],id[A+nu+2],id[A+nu+1])}return this
    },
    // Any shape there is.
    poe(g,[x,y,z],k,cor,osso=CORPO,gira=[0,0,0]){
      if(FINO<1)g=POUCO.get(g)??g;const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...gira,'YXZ')),typeof k==='number'?new T.Vector3(k,k,k):new T.Vector3(...k)),p=g.attributes.position,q=g.attributes.normal,b=n,K=w(cor),Q=w(osso);m3.getNormalMatrix(m)
      for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(m);const r=[a.x,a.y,a.z];a.fromBufferAttribute(q,i).applyMatrix3(m3).normalize();ponto(r,[a.x,a.y,a.z],K(p.getX(i),p.getY(i),r),Q(0,0,r))}
      const J=g.index?g.index.array:Array.from({length:p.count},(_,i)=>i);for(const i of J)I.push(b+i);return this
    },
    pronta(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Int8Array.from(N.flatMap((v,i)=>i%3===2?[round(v*127),0]:[round(v*127)])),4,true));g.setAttribute('cor',new T.BufferAttribute(Uint8Array.from(C),4,true));g.setAttribute('osso',new T.Float32BufferAttribute(O,4));g.setIndex(n>65535?new T.Uint32BufferAttribute(I,1):new T.Uint16BufferAttribute(I,1));g.computeBoundingBox();g.computeBoundingSphere();return g}
  }
}
const BOLA=new T.SphereGeometry(1,12,9),BOLINHA=new T.SphereGeometry(1,8,6),CONE=new T.ConeGeometry(1,1,8).translate(0,.5,0),CONE5=new T.ConeGeometry(1,1,5).translate(0,.5,0)
const POUCO=new Map([[BOLA,new T.SphereGeometry(1,7,5)],[BOLINHA,new T.SphereGeometry(1,5,4)],[CONE,new T.ConeGeometry(1,1,5).translate(0,.5,0)],[CONE5,new T.ConeGeometry(1,1,3).translate(0,.5,0)]])
// Two eyes, with a glint in each.
function olhos(o,x,y,z,r,osso,{cor=0x17131f,lado=.75}={}){for(const s of [-1,1]){o.poe(BOLINHA,[s*x,y,z],[r*.62,r,r],[cor,60],osso);o.poe(BOLINHA,[s*(x+r*.42*lado),y+r*.36,z+r*.52],r*.30,[0xffffff,255],osso)}return o}
// Legs, in pairs: [x, y of the hip, z, how thick at the hip, at the foot, beat], down to the ground.
function pernas(o,l,cor,{pe=null,joelho=0,nu=8,nv=7}={}){
  for(const [x,y,z,a,b,f] of l)for(const s of [-1,1]){const q=[1,y,z,f+(s>0?0:PI)];o.pele([[z,y+a*.4,a*.7,a*.7],[z,y-a*.2,a,a],[z-joelho*y*.35,y*.52,(a+b)*.5,(a+b)*.5],[z,y*.16,b,b],[z+b*.15,b*.35,b*1.12,b*1.15],[z+b*.15,.0,b*1.05,b*1.08]],{nu,nv,cor:(u,v)=>v>.78&&pe!==null?[pe,0]:typeof cor==='function'?cor(u,v):cor,osso:q,x:s*x})}
  return o
}
const T_=13,V_=36,L_=41

// --- Who there is -----------------------------------------------------------------------------------
const FAZ={
  // A capybara with a garden of little lamps on its back. Nothing worries it.
  capivara(){
    const o=obra(),nuca=(y,z)=>(u,v)=>[4,y,z,max(0,min(1,(v-.56)/.22))*.95]
    o.pele([[-.80,.60,.05,.06],[-.74,.60,.22,.24],[-.48,.62,.33,.35],[-.08,.60,.36,.38],[.28,.64,.32,.34],[.48,.75,.235,.27],[.62,.84,.20,.225],[.80,.84,.180,.195],[.96,.80,.165,.170],[1.05,.785,.155,.155],[1.08,.78,.09,.10]],{nu:14,nv:22,cor:(u,v)=>{const b=1-abs(u-.5)*2;return v>.92?[0x4a2f3c,0]:b>.72?[0xf3dcc4,T_]:v>.78?[0xd9b49a,T_]:[0xffffff,T_]},osso:nuca(.68,.34)})
    const c=[4,.68,.34,.95];for(const s of [-1,1])o.poe(BOLA,[s*.125,1.045,.56],[.055,.075,.035],[0xcaa08c,T_],c);olhos(o,.165,.935,.78,.040,c);o.poe(BOLINHA,[0,.84,1.05],[.075,.04,.035],[0x33202a,0],c)
    pernas(o,[[.21,.40,-.50,.115,.070,0],[.20,.40,.30,.105,.066,PI]],[0xe6c3ac,T_],{pe:0x4a2f3c})
    const r=dado(5);for(let i=0;i<8;i++){const x=(r()-.5)*.44,z=-.52+r()*.66,y=.62+.36*sqrt(max(.1,1-(x/.36)**2)),h=.09+.12*r(),k=.05+.05*r();o.poe(new T.CylinderGeometry(.35,.5,1,6).translate(0,.5,0),[x,y-.02,z],[k*.42,h,k*.42],[0xf6ead2,0],CORPO,[0,0,-x*1.1]);o.poe(BOLINHA,[x*(1+h*1.1),y+h-.01,z],[k,k*.72,k],[i%3?0x7dffea:0xffd86a,255],CORPO)}
    return o
  },
  // The one everybody says is seen up there from here.
  coelho(){
    const o=obra(),c=[4,.38,.18,.7];o.pele([[-.40,.32,.03,.03],[-.36,.33,.15,.16],[-.18,.37,.24,.26],[.06,.36,.21,.23],[.20,.45,.155,.17],[.32,.58,.170,.165],[.44,.58,.140,.135],[.52,.555,.07,.075]],{nu:12,nv:18,cor:(u,v)=>abs(u-.5)<.16&&v<.62?[0xffffff,0]:[0xffffff,T_],osso:(u,v)=>[4,.38,.18,max(0,min(1,(v-.5)/.2))*.7]})
    for(const s of [-1,1])o.pele([[.32,.68,.03,.03],[.28,.82,.062,.03],[.20,1.02,.070,.028],[.12,1.20,.045,.022],[.09,1.26,.012,.012]],{nu:8,nv:9,x:s*.075,abre:s*.07,cor:(u,v)=>v>.70?[0x8ff4ff,255]:abs(u-.5)<.2?[0xffc4dc,0]:[0xffffff,T_],osso:[5,.68,.30,s*1.3]})
    olhos(o,.135,.61,.43,.046,c);o.poe(BOLINHA,[0,.585,.53],[.026,.02,.02],[0xff8fb4,0],c);o.poe(BOLA,[0,.36,-.42],.095,[0xffffff,0],CORPO)
    pernas(o,[[.095,.28,.14,.062,.045,.4]],[0xffffff,T_],{nv:5});for(const s of [-1,1]){const q=[1,.30,-.14,s>0?0:.35];o.poe(BOLA,[s*.17,.25,-.16],[.10,.18,.17],[0xffffff,T_],q);o.poe(BOLA,[s*.17,.045,-.04],[.062,.045,.20],[0xf4f4fa,T_],q)}
    return o
  },
  // An armadillo as large as a dog: when it is afraid it is a ball.
  tatu(){
    const o=obra(),c=[4,.36,.46,.8];o.pele([[-.56,.30,.04,.05],[-.50,.33,.22,.22],[-.26,.40,.36,.34],[.06,.41,.385,.355],[.34,.36,.30,.29],[.48,.32,.17,.18]],{nu:16,nv:26,p:.9,cor:(u,v)=>abs(u-.5)<.15?[0xf2d8b8,0]:(v*13|0)%2?[0xffffff,T_]:[0xc99a78,T_],rugas:v=>1+.035*(((v*13)%1)-.5)})
    o.pele([[.42,.34,.11,.11],[.58,.36,.125,.12],[.74,.31,.085,.08],[.90,.26,.045,.045],[.95,.25,.03,.03]],{nu:10,nv:10,cor:(u,v)=>v>.9?[0x3a2430,0]:u<.22||u>.78?[0xdcae8a,T_]:[0xf2d8b8,0],osso:c});for(const s of [-1,1])o.poe(BOLA,[s*.085,.50,.55],[.035,.085,.022],[0xe8a890,T_],[5,.44,.55,s]);olhos(o,.088,.38,.67,.026,c)
    o.pele([[-.50,.30,.09,.09],[-.68,.22,.065,.065],[-.86,.15,.04,.04],[-1.02,.13,.012,.012]],{nu:8,nv:10,cor:(u,v)=>(v*8|0)%2?[0xffffff,T_]:[0xc99a78,T_],osso:(u,v)=>[3,-.50,v,0]});pernas(o,[[.20,.22,-.26,.075,.052,0],[.18,.22,.24,.068,.05,PI]],[0xeac8a4,0],{pe:0x5a4038,nv:5});return o
  },
  tatuBola(){const o=obra();o.pele([[-.38,.40,.02,.02],[-.34,.40,.18,.18],[-.20,.40,.34,.34],[0,.40,.40,.40],[.20,.40,.34,.34],[.34,.40,.18,.18],[.38,.40,.02,.02]].map(([z,y,a,b])=>[z,y,a,b]),{nu:18,nv:16,p:1,cor:(u)=>(u*14|0)%2?[0xffffff,T_]:[0xc99a78,T_]});return o},
  // Three humps are better than two.
  corcova(){
    const o=obra(),nod=(u,v)=>[4,1.95,.86,max(0,min(1,(v-.52)/.30))*.75],c=[4,1.95,.86,.75]
    o.pele([[-1.12,1.72,.10,.12],[-1.02,1.74,.36,.40],[-.62,1.80,.50,.54],[-.10,1.80,.52,.56],[.46,1.80,.47,.52],[.88,1.90,.30,.38],[1.16,2.22,.185,.23],[1.34,2.62,.15,.175],[1.52,2.88,.165,.165],[1.78,2.90,.145,.14],[1.98,2.84,.12,.115],[2.05,2.82,.06,.06]],{nu:14,nv:28,cor:(u,v)=>abs(u-.5)<.17&&v<.6?[0xffeccc,T_]:v>.93?[0xb98a6a,T_]:[0xffffff,T_],osso:nod})
    for(const [z,k] of [[-.70,.86],[-.08,1],[.52,.86]]){o.poe(BOLA,[0,2.16,z],[.30*k,.62*k,.33*k],(x,y)=>y>.62?[0x9c5a3c,T_]:[0xf0c89c,T_]);}
    for(const s of [-1,1])o.poe(CONE,[s*.13,3.0,1.48],[.05,.17,.04],[0xe0b48c,T_],[5,3.0,1.48,s],[0,0,-s*.5]);olhos(o,.150,2.96,1.70,.050,c);for(const s of [-1,1])o.poe(BOLINHA,[s*.055,2.88,2.02],[.02,.014,.02],[0x5a3a34,0],c)
    o.pele([[-1.10,1.80,.05,.05],[-1.26,1.52,.036,.036],[-1.30,1.24,.05,.05],[-1.30,1.10,.08,.08],[-1.30,.98,.01,.01]],{nu:7,nv:9,cor:(u,v)=>v>.62?[0x8a4a34,T_]:[0xffffff,T_],osso:(u,v)=>[3,-1.10,v,0]})
    pernas(o,[[.30,1.50,-.78,.18,.095,0],[.28,1.50,.62,.17,.090,PI*.5]],[0xf4d2aa,T_],{pe:0x7a4a3a,joelho:.10,nv:9})
    // What somebody left on it: a rug, with tassels.
    o.folha((u,v)=>{const a=(u-.5)*2.5,x=sin(a)*.545,y=1.80+cos(a)*.60;return [x,y,-.42+v*.68]},{nu:12,nv:5,meio:[0,1.8],cor:(u,v)=>v<.15||v>.85||u<.1||u>.9?[0xffc23a,0]:[0xd8405a,0]});return o
  },
  // What runs across the road before one has seen it.
  calango(){
    const o=obra(),c=[4,.20,.20,.5];o.pele([[-.24,.17,.05,.05],[-.12,.18,.095,.075],[.08,.19,.10,.08],[.20,.20,.066,.062],[.30,.24,.082,.066],[.42,.23,.060,.046],[.49,.225,.022,.02]],{nu:10,nv:16,cor:(u,v)=>abs(u-.5)<.2?[0xfff0c8,0]:u<.07||u>.93?[0x3a4a5a,T_]:[0xffffff,T_],osso:(u,v)=>[4,.20,.20,max(0,(v-.6)/.4)*.5]})
    o.pele([[-.20,.17,.06,.055],[-.44,.13,.042,.04],[-.72,.10,.026,.026],[-1.02,.12,.006,.006]],{nu:7,nv:12,cor:(u,v)=>(v*9|0)%2?[0x4fd0c8,T_]:[0xffffff,T_],osso:(u,v)=>[3,-.20,v*1.6,0]});olhos(o,.062,.275,.32,.022,c);pernas(o,[[.105,.15,-.12,.034,.022,0],[.105,.15,.13,.032,.02,PI]],[0xe8f0e0,T_],{nv:4,nu:6});for(let i=0;i<7;i++)o.poe(CONE5,[0,.245-abs(i-3)*.006,-.16+i*.055],[.012,.055,.022],[0xff7a4a,0]);return o
  },
  pinguim(){
    const o=obra();o.pele([[.0,.04,.10,.12],[.0,.10,.22,.21],[-.01,.30,.265,.245],[.0,.55,.235,.215],[.01,.74,.165,.155],[.02,.90,.165,.160],[.02,1.02,.125,.125],[.02,1.07,.02,.02]],{nu:14,nv:20,cor:(u,v)=>{const f=abs(u-.5);return v>.70?f<.10+.06*(1-v)?[0xffffff,0]:v<.78&&f<.30?[0xffc23a,0]:[0x25304f,T_]:f<.235?[0xffffff,0]:[0x25304f,T_]}})
    for(const s of [-1,1])o.folha((u,v)=>{const w=.095*sin(PI*min(1,.18+u*.82))*(1-.25*u)+.01;return [s*(.215+.10*u),.70-.42*u,(v-.5)*2*w]},{nu:6,nv:2,cor:[0x2f3d63,T_],osso:u=>[2,.215,.70,u]})
    const c=CORPO;o.poe(CONE,[0,.915,.16],[.042,.15,.034],[0xff9a2a,0],c,[PI/2,0,0]);olhos(o,.075,.955,.145,.026,c);for(const s of [-1,1])o.poe(BOLA,[s*.10,.03,.06],[.085,.03,.125],[0xff9a2a,0],[1,.22,0,s>0?0:PI]);o.poe(CONE,[0,.10,-.20],[.06,.16,.03],[0x25304f,T_],c,[-2.1,0,0]);return o
  },
  // All that is seen of it is the wool, and two teeth.
  peludo(){
    const o=obra(),c=[4,1.9,1.0,.42];o.pele([[-1.60,1.55,.12,.14],[-1.48,1.58,.70,.74],[-.86,1.76,1.04,1.06],[-.05,1.86,1.10,1.14],[.70,1.96,.94,1.02],[1.10,2.02,.62,.70],[1.24,2.02,.25,.3]],{nu:18,nv:22,cor:(u,v)=>((u*18|0)+(v*11|0))%2?[0xffffff,T_]:[0xe4e6f2,T_],rugas:v=>1+.03*sin(v*46)})
    o.pele([[.86,2.24,.30,.32],[1.08,2.30,.60,.60],[1.40,2.26,.62,.62],[1.66,2.10,.44,.46],[1.80,1.92,.20,.24]],{nu:14,nv:12,cor:(u,v)=>v>.72&&abs(u-.5)<.3?[0xc8a0a8,0]:[0xffffff,T_],osso:c})
    // The fringe of it, all round, and over its eyes.
    const r=dado(9);for(let i=0;i<34;i++){const a=i/34*TAU,x=sin(a)*1.02,z=-.12+cos(a)*1.32,h=.62+.26*r();o.poe(CONE5,[x,1.30+.1*r(),z],[.20,h,.13],[i%2?0xf2f3fa:0xd6daec,T_],CORPO,[PI,a,0])}
    for(let i=0;i<9;i++){const a=(i-4)*.27;o.poe(CONE5,[sin(a)*.56,2.66,1.18+cos(a)*.50],[.13,.44+.1*r(),.09],[i%2?0xffffff:0xd6daec,T_],c,[PI-.12,a,0])}
    olhos(o,.34,2.18,1.80,.060,c);o.pele([[1.70,2.02,.17,.17],[1.94,1.74,.145,.145],[2.02,1.36,.115,.115],[1.98,1.02,.095,.095],[2.08,.80,.085,.085],[2.20,.76,.05,.05]],{nu:10,nv:14,cor:(u,v)=>(v*12|0)%2?[0xd8b0b6,0]:[0xc8a0a8,0],osso:(u,v)=>[4,1.9,1.0,.42+.5*v]})
    for(const s of [-1,1])o.pele([[1.62,1.86,.10,.10],[1.96,1.44,.095,.095],[2.44,1.34,.075,.075],[2.80,1.66,.045,.045],[2.88,1.96,.01,.01]],{nu:9,nv:12,x:s*.30,abre:s*.26,cor:(u,v)=>v<.12?[0xffc23a,85]:[0xfff6dc,0],osso:c})
    for(const s of [-1,1])o.poe(BOLA,[s*.66,2.26,1.12],[.10,.34,.26],[0xe4e6f2,T_],[5,2.5,1.1,s]);pernas(o,[[.56,1.05,-.86,.34,.27,0],[.54,1.05,.62,.33,.26,PI]],[0xd6daec,T_],{pe:0x8a7a88,nu:10,nv:6});return o
  },
  // Taller than the houses, on legs like threads; what hangs under it gives light.
  pernalta(){
    const o=obra(),c=(u,v)=>[4,11.6,1.0,max(0,(v-.45)/.55)*.32]
    o.pele([[-2.6,11.2,.05,.06],[-2.3,11.3,.55,.50],[-1.2,11.7,1.02,.92],[.1,11.8,1.08,.98],[1.0,11.8,.72,.72],[1.7,12.3,.40,.42],[2.1,13.3,.30,.30],[2.5,14.2,.32,.30],[3.1,14.4,.38,.30],[3.8,14.1,.24,.20],[4.1,14.0,.08,.08]],{nu:14,nv:26,cor:(u,v)=>abs(u-.5)<.2&&v<.5?[0xffe9c8,T_]:(v*17|0)%3===0&&v<.6?[0xf2b8dc,T_]:[0xffffff,T_],osso:c})
    for(const s of [-1,1]){o.poe(CONE,[s*.16,14.6,2.85],[.07,1.1,.07],[0xffe9c8,T_],[4,11.6,1,.32],[-.35,0,-s*.35]);o.poe(BOLINHA,[s*.53,15.62,2.49],.15,[0xffe066,255],[4,11.6,1,.32])}olhos(o,.33,14.5,3.15,.11,[4,11.6,1,.32])
    const r=dado(4);for(let i=0;i<11;i++){const z=-1.9+i*.29,x=(r()-.5)*1.1,h=1.1+1.6*r();o.pele([[z,11.1,.035,.035],[z+.05,11.1-h*.5,.026,.026],[z,11.1-h,.02,.02]],{nu:5,nv:4,x,cor:[0xffc8e8,T_],osso:(u,v)=>[3,z,v*.5,0]});o.poe(BOLINHA,[x,11.05-h,z],.13+.08*r(),[i%2?0x7dffea:0xffd86a,255],[3,z,.5,0])}
    for(const [z,f] of [[-1.7,0],[.8,PI*.5]])for(const s of [-1,1])o.pele([[z,11.6,.30,.30],[z,10.8,.30,.30],[z-.7,6.6,.15,.15],[z-.55,6.1,.20,.20],[z+.15,2.2,.10,.10],[z+.2,.5,.10,.10],[z+.35,.12,.34,.30],[z+.35,.0,.30,.28]],{nu:7,nv:18,x:s*.72,abre:s*.75,cor:(u,v)=>v>.90?[0x8a4a9a,T_]:(v*15|0)%4===0?[0xf2b8dc,T_]:[0xffffff,T_],osso:[1,11.2,z,f+(s>0?0:PI)]})
    return o
  },
  // They come over in the evening, a dozen of them, and never land.
  arraia(){
    const o=obra(),W=2.6,bordo=(u)=>.95*(1-.86*u**1.35)+.02,meio=u=>.18-.62*u*u
    for(const s of [-1,1])for(const lado of [1,-1])o.folha((u,v)=>{const c=bordo(u),z=meio(u)+(v-.5)*2*c,g=.20*(1-u)**1.1*sqrt(max(0,1-((v-.5)*2)**2));return [s*u*W,lado*g+.06*u,z]},{nu:12,nv:8,cor:(u,v)=>lado<0?[0xfff2f8,T_]:u>.80||v>.90?[0x9ff8ff,255]:hypot((u-.42)*2.6,(v-.62)*2.2)<.36?[0xffe58a,255]:[0xffffff,T_],osso:u=>[2,.0,0,u]})
    o.pele([[-.70,.02,.10,.06],[-1.5,.03,.05,.035],[-2.6,.03,.026,.02],[-3.6,.05,.006,.006]],{nu:6,nv:12,cor:(u,v)=>v>.82?[0x9ff8ff,255]:[0xffffff,T_],osso:(u,v)=>[3,-.70,v,0]});for(const s of [-1,1]){o.pele([[.95,.02,.06,.05],[1.25,-.02,.05,.04],[1.42,-.10,.02,.02]],{nu:6,nv:5,x:s*.28,cor:[0xffffff,T_]});o.poe(BOLINHA,[s*.36,.10,.92],[.05,.05,.07],[0x17131f,60])}return o
  },
  borboleta(){
    const o=obra();o.pele([[-.34,.0,.012,.012],[-.22,.0,.035,.035],[-.02,.01,.045,.045],[.10,.02,.05,.05],[.18,.03,.045,.045],[.22,.03,.01,.01]],{nu:7,nv:10,cor:[0x3a2a4a,0]});for(const s of [-1,1]){
      o.folha((u,v)=>{const a=-.55+v*1.9,r=.78*u*(1-.28*abs(v-.45)*2);return [s*(.03+cos(a)*r),.02,.06+sin(a)*r]},{nu:6,nv:6,cor:(u,v)=>u>.84?[0x3a2a4a,0]:hypot(u-.6,v-.5)<.15?[0xfff6c0,255]:[0xffffff,L_],osso:u=>[2,.03,.02,.35+.65*u]})
      o.folha((u,v)=>{const a=-1.75+v*1.25,r=.60*u;return [s*(.03+cos(a)*r),.018,-.05+sin(a)*r]},{nu:5,nv:5,cor:(u,v)=>u>.82?[0x3a2a4a,0]:[0xffd8f4,L_],osso:u=>[2,.03,.02,.35+.65*u]});o.pele([[.18,.05,.006,.006],[.32,.16,.005,.005],[.40,.18,.014,.014],[.41,.18,.002,.002]],{nu:5,nv:5,x:s*.03,abre:s*.10,cor:[0x3a2a4a,0]})}
    return o
  },
  arara(){
    const o=obra(),pena=u=>u<.42?[0xffffff,T_]:u<.62?[0xffc93a,0]:[0x2f7fe8,0];o.pele([[-.36,.0,.05,.045],[-.20,-.01,.10,.095],[.04,-.01,.125,.12],[.20,.03,.10,.10],[.32,.08,.095,.095],[.42,.08,.075,.08],[.47,.07,.02,.03]],{nu:10,nv:16,cor:(u,v)=>v>.80?abs(u-.25)<.12||abs(u-.75)<.12?[0xfff6ea,0]:[0xffffff,T_]:[0xffffff,T_]})
    o.poe(CONE,[0,.075,.42],[.05,.16,.055],[0x2a2230,60],CORPO,[2.2,0,0]);olhos(o,.080,.105,.37,.022,CORPO);for(const s of [-1,1])o.folha((u,v)=>{const c=.20*(1-.45*u)*(1+.10*sin(u*30)*v);return [s*(.08+u*.92),.03+.05*sin(u*PI),.10-.16*u*u+(v-.5)*-2*c-.02]},{nu:14,nv:3,cor:u=>pena(u),osso:u=>[2,.08,.03,u]})
    o.folha((u,v)=>[(v-.5)*(.12+.10*u),.0+.02*u,-.30-u*.80],{nu:5,nv:3,cor:(u,v)=>abs(v-.5)<.2?[0xffffff,T_]:[0x2f7fe8,0],osso:(u)=>[3,-.30,u*.4,0]});return o
  },
  siri(){
    const o=obra();o.poe(BOLA,[0,.24,0],[.32,.13,.22],(x,y)=>y>.1?[0xffffff,T_]:[0xffe2c8,0]);for(const s of [-1,1]){o.poe(new T.CylinderGeometry(1,1,1,6),[s*.09,.40,.13],[.014,.13,.014],[0xffe2c8,0]);o.poe(BOLINHA,[s*.09,.48,.13],.045,[0x17131f,60]);o.poe(BOLINHA,[s*.10,.50,.165],.014,[0xffffff,255])}
    for(const s of [-1,1])for(let i=0;i<3;i++){const z=-.13+i*.11,f=i*2.1+(s>0?0:PI),q=[1,.24,z,f];const A=[s*.26,.24,z],B=[s*.46,.30,z*1.5],D=[s*.58,.0,z*1.9];for(const [a,b,r] of [[A,B,.026],[B,D,.020]]){const d=[0,1,2].map(k=>b[k]-a[k]),l=hypot(...d),m=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...d).divideScalar(l)),e=new T.Euler().setFromQuaternion(m,'YXZ');o.poe(new T.CylinderGeometry(.8,1,1,6),[0,1,2].map(k=>(a[k]+b[k])/2),[r,l,r],[0xf4c8a8,T_],q,[e.x,e.y,e.z])}}
    for(const s of [-1,1]){const q=[5,.26,.16,s*2];o.poe(BOLA,[s*.30,.27,.24],[.05,.045,.10],[0xffffff,T_],q);o.poe(BOLA,[s*.31,.31,.40],[.095,.075,.13],[0xffffff,T_],q);o.poe(CONE,[s*.27,.33,.47],[.035,.15,.03],[0xfff0dc,0],q,[1.35,0,0]);o.poe(CONE,[s*.35,.33,.47],[.035,.15,.03],[0xfff0dc,0],q,[1.35,0,0])}return o
  },
  // It comes up once in a while, all of it.
  baleia(){
    const o=obra(),onda=z=>[6,0,0,max(0,min(1,(2-z)/11))];o.pele([[-9.4,.1,.10,.10],[-8.6,.1,.42,.50],[-6.2,.05,.95,1.10],[-3.0,.0,1.85,1.90],[.6,.0,2.45,2.35],[3.8,.1,2.35,2.15],[6.4,.15,1.85,1.65],[8.2,.15,1.15,1.0],[8.9,.12,.35,.35]],{nu:18,nv:30,cor:(u,v)=>{const f=abs(u-.5);return f<.21&&v>.30?(u*60|0)%2?[0xf4f8fc,0]:[0xd4e0ec,0]:[0xffffff,T_]},osso:(u,v,q)=>onda(q[2])})
    const e=(z)=>onda(z);for(const s of [-1,1]){o.pele([[3.4,-.9,.06,.10],[3.1,-1.1,.12,.75],[1.9,-1.5,.09,.62],[.2,-1.9,.05,.34],[-1.0,-2.1,.01,.05]],{nu:10,nv:10,x:s*1.9,abre:s*2.6,cor:(u,v)=>v>.55?[0xf4f8fc,0]:[0xffffff,T_],osso:(u,v)=>[2,1.9,-1.0,v*.6]})
      o.folha((u,v)=>[s*u*2.7,.12+.14*u,-9.0-.95*u**1.4+(v-.5)*(1.9*(1-u*.9))+.35*sin(u*PI)],{nu:8,nv:4,cor:[0xffffff,T_],osso:(u,v,q)=>onda(q[2])});o.poe(BOLINHA,[s*1.93,.10,6.0],[.10,.16,.18],[0x17131f,60]);o.poe(BOLINHA,[s*2.0,.17,6.1],.05,[0xffffff,255])}
    o.pele([[-3.6,1.55,.05,.2],[-4.2,2.3,.10,.42],[-4.9,2.75,.04,.16],[-5.1,2.85,.01,.02]],{nu:8,nv:7,cor:[0xffffff,T_],osso:e(-4)});const r=dado(3);for(let i=0;i<16;i++){const z=4+r()*4,a=(r()-.5)*2.4,k=2.3*(1-((z-2)/7.4)**2*.8);o.poe(BOLINHA,[sin(a)*k*1.0,cos(a)*k*.93+.1,z],.10+.10*r(),[0xe8f0f6,0],e(z))}return o
  },
  peixe(){
    const o=obra(),onda=z=>[6,0,0,max(0,min(1,(.1-z)/.6))];o.pele([[-.36,.0,.012,.03],[-.24,.0,.03,.06],[-.04,.0,.075,.135],[.14,.0,.085,.140],[.30,-.005,.055,.09],[.37,-.01,.015,.03]],{nu:10,nv:12,cor:(u,v)=>abs(u-.5)<.2?[0xfff4e0,0]:(v*8|0)%3===1?[0xffd23f,0]:[0xffffff,T_],osso:(u,v,q)=>onda(q[2])});o.folha((u,v)=>[0,(v-.5)*(.10+.34*u),-.33-.20*u+.10*abs(v-.5)*u],{nu:4,nv:4,cor:[0xffd23f,0],osso:[6,0,0,1]});o.folha((u,v)=>[0,.12+.13*v*sin(PI*min(1,u*1.1)),.14-u*.30],{nu:5,nv:2,cor:[0xffd23f,0],osso:[6,0,0,.3]});for(const s of [-1,1]){o.poe(BOLINHA,[s*.062,.035,.25],[.018,.028,.028],[0x17131f,60]);o.folha((u,v)=>[s*(.07+u*.20),-.03+.05*u,.12-(v*.5+.3)*u*.22],{nu:4,nv:2,cor:[0xffe58a,0],osso:u=>[2,.07,-.03,u]})}return o
  }
}
// Others, made elsewhere (bichos-do-mar.js).
export const nascem=novos=>{Object.assign(FAZ,novos);BICHARIO.push(...Object.keys(novos).filter(k=>!BICHARIO.includes(k)))}
const feitos=new Map()
// `{geo, tam}` of one, made the first time it is asked for.
export function bicho(n,longe=false){const k=n+(longe?'-':'');let b=feitos.get(k);if(!b){FINO=longe?.5:1;try{const g=FAZ[n]().pronta();feitos.set(k,b={geo:g,tam:g.boundingBox.getSize(new T.Vector3())})}finally{FINO=1}}return b}
export const BICHARIO=Object.keys(FAZ)
export {mistura,olhos,pernas,BOLA,BOLINHA,CONE,CONE5,CORPO}
// For whoever makes other things in the same way (maquinas.js): each piece apart.
export const solta=g=>{const o=g.index?g.toNonIndexed():g.clone();o.deleteAttribute('osso');return o}
