// What a real city has overhead: roads on pillars, railways and their trains,
// footbridges. All of it can be stood on; the trains can be ridden.
import {leve} from '../../leve.js'
import * as T from 'three'
import {Batch} from '../../world/batch.js'
import {deepen} from '../goiania.js'

const pedra=c=>({color:c,kind:'stone'}),tinta=(c,glow=0)=>({color:c,kind:'paint',glow}),ferro=c=>({color:c,kind:'iron'}),luz=(c,glow=.9)=>({color:c,kind:'plain',glow})

// A band that follows points in the air, `w` wide (or w[i]), `g` thick, with
// a wall along each side. `f(i)` false leaves a wall out there.
export function fita(ctx,b,P,{Y,w,g=1,muro=1.05,topo=pedra(0x8e8d8a),lado=pedra(0xb9b6ae),fundo=pedra(0x9a9790),tag='bridge',solidos=true,grade=null}){
  const n=P.length,L=[],R=[],larg=i=>typeof w==='number'?w:w[i]
  for(let i=0;i<n;i++){
    const a=P[Math.max(0,i-1)],c=P[Math.min(n-1,i+1)],l=Math.hypot(c[0]-a[0],c[2]-a[2])||1,nx=(c[2]-a[2])/l,nz=-(c[0]-a[0])/l,h=larg(i)/2
    L.push([P[i][0]+nx*h,Y+P[i][1],P[i][2]+nz*h,nx,nz]);R.push([P[i][0]-nx*h,Y+P[i][1],P[i][2]-nz*h,-nx,-nz])
  }
  const q=(a,b0,c,d,s)=>b.quad(a,b0,c,d,s),at=(p,o,y)=>[p[0]+p[3]*o,p[1]+y,p[2]+p[4]*o]
  for(let i=0;i<n-1;i++){
    const l0=L[i],l1=L[i+1],r0=R[i],r1=R[i+1]
    q(at(r0,0,0),at(r1,0,0),at(l1,0,0),at(l0,0,0),topo);q(at(l0,0,-g),at(l1,0,-g),at(r1,0,-g),at(r0,0,-g),fundo)
    for(const [p0,p1,s] of [[l0,l1,1],[r1,r0,-1]]){
      const e=.22;q(at(p0,0,-g),at(p1,0,-g),at(p1,0,grade?.12:muro),at(p0,0,grade?.12:muro),lado)
      if(muro&&!grade){q(at(p0,0,muro),at(p1,0,muro),at(p1,-e,muro),at(p0,-e,muro),lado);q(at(p1,-e,0),at(p0,-e,0),at(p0,-e,muro),at(p1,-e,muro),lado)}
      if(grade){const f=at(p0,-.08,muro),h=at(p1,-.08,muro);b.rod(f,h,.035,grade,5).rod(at(p0,-.08,.1),f,.03,grade,4);const m=at(p0,-.08,muro*.55),k=at(p1,-.08,muro*.55);b.rod(m,k,.018,grade,3)}
    }
    if(!solidos)continue
    const dx=P[i+1][0]-P[i][0],dy=P[i+1][1]-P[i][1],dz=P[i+1][2]-P[i][2],d=Math.hypot(dx,dz);if(d<.05)continue
    const yaw=Math.atan2(dx,dz),slope=Math.abs(dy)>.02?dy/d:0,W=(larg(i)+larg(i+1))/2,x=(P[i][0]+P[i+1][0])/2,y=Y+(P[i][1]+P[i+1][1])/2,z=(P[i][2]+P[i+1][2])/2
    ctx.solid(x,y-g/2,z,W,g,d+.5,{yaw,slope,tag,grip:!slope})
    if(muro)for(const s of [-1,1])ctx.solid(x+s*(W/2-.11)*dz/d,y+muro/2,z-s*(W/2-.11)*dx/d,.22,muro,d+.4,{yaw,slope,tag:'prop',grip:false,camera:false})
  }
  return {L,R}
}
const junta=(ctx,b,nome,{R=0,lado=T.FrontSide,sombra=true,finos=null}={})=>{if(!b.indexCount)return;const g=deepen(b.geometry(true));g.computeBoundingSphere();const m=new T.Mesh(g,ctx.material({name:'Altos',side:lado}));m.name=nome;m.castShadow=sombra;m.receiveShadow=true;ctx.scene.add(m);return m}

// --- The expressway: two roads side by side on pillars, and its ramps --------
export function expressa(ctx,d,{Y,dentro}){
  const b=new Batch(),topo={color:0x55565c,kind:'asphalt'},lado=pedra(0xc9c7bf),faixas=[]
  for(const e of d.altos.expressa){
    fita(ctx,b,e.p,{Y,w:e.w,g:1.5,topo,lado,fundo:pedra(0xa8a69e)})
    // Its lanes, painted, and where its cars go.
    for(let i=0;i<e.p.length-1;i++){const a=e.p[i],c=e.p[i+1],l=Math.hypot(c[0]-a[0],c[2]-a[2]),nx=(c[2]-a[2])/l,nz=-(c[0]-a[0])/l,m=.45,at=(p,o)=>[p[0]+nx*o,Y+p[1]+.02,p[2]+nz*o],br=tinta(0xf1efe8);b.quad(at(a,-.07),at([a[0]+(c[0]-a[0])*m,a[1]+(c[1]-a[1])*m,a[2]+(c[2]-a[2])*m],-.07),at([a[0]+(c[0]-a[0])*m,a[1]+(c[1]-a[1])*m,a[2]+(c[2]-a[2])*m],.07),at(a,.07),br);for(const s of [-3.4,3.4])b.quad(at(a,s-.06),at(c,s-.06),at(c,s+.06),at(a,s+.06),br)}
    for(const o of [-1.75,1.75]){const p=[];for(let i=0;i<e.p.length;i++){const a=e.p[Math.max(0,i-1)],c=e.p[Math.min(e.p.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[2]-a[2]);p.push(e.p[i][0]+(c[2]-a[2])/l*o,e.p[i][2]-(c[0]-a[0])/l*o)}faixas.push({p,y:Y+15.5,v:15.5})}
  }
  for(const e of d.altos.rampas)fita(ctx,b,e.p,{Y,w:e.w,g:1.2,topo,lado,fundo:pedra(0xa8a69e)})
  // The pillars stand between the two, over the middle of the road below.
  const [A,B]=d.altos.expressa;let falta=20
  for(let i=1;i<A.p.length;i++){
    const a=A.p[i],o=A.p[i-1],l=Math.hypot(a[0]-o[0],a[2]-o[2]);falta-=l;if(falta>0||a[1]<13)continue
    let m=null,q=1e9;for(const p of B.p){const e=(p[0]-a[0])**2+(p[2]-a[2])**2;if(e<q){q=e;m=p}}
    if(q>26**2){falta=20;continue}
    const x=(a[0]+m[0])/2,z=(a[2]+m[2])/2,yaw=Math.atan2(a[0]-o[0],a[2]-o[2]),w=Math.sqrt(q)+7.5;falta=38;b.push(x,Y,z,yaw).box(0,6.4,0,2.3,12.8,2.0,lado).box(0,13.2,0,w,1.5,2.2,lado).box(0,.35,0,3.0,.7,2.8,pedra(0x9a9790));for(const s of [-1,1])b.box(s*1.16,2.2,0,.03,1.6,1.7,tinta(0xf2c21f));b.pop()
    ctx.solid(x,Y+6.4,z,2.3,12.8,2,{yaw,tag:'bridge'});ctx.solid(x,Y+13.2,z,w,1.5,2.2,{yaw,tag:'bridge',grip:false})
  }
  // Lamps along it.
  const mastro=ferro(0x8d9296);for(let i=2;i<A.p.length;i+=4){const a=A.p[i],o=A.p[i-1],l=Math.hypot(a[0]-o[0],a[2]-o[2]),nx=(a[2]-o[2])/l,nz=-(a[0]-o[0])/l;if(a[1]<14)continue;for(const s of [1]){const x=a[0]+nx*4.4*s,z=a[2]+nz*4.4*s;b.rod([x,Y+a[1],z],[x,Y+a[1]+8,z],.09,mastro,6,.06).rod([x,Y+a[1]+8,z],[x-nx*2*s,Y+a[1]+8.3,z-nz*2*s],.05,mastro,5).box(x-nx*2.2*s,Y+a[1]+8.25,z-nz*2.2*s,.5,.1,.5,luz(0xffe6b8,.85))}}
  junta(ctx,b,'Via expressa',{lado:T.DoubleSide});return faixas
}

// --- Footbridges ---------------------------------------------------------------
export function passarelas(ctx,d,{Y}){
  const b=new Batch(),grade=ferro(0xd9dde2),piso=pedra(0xb0a898),lado=tinta(0xe8e6de)
  for(const e of d.passarelas){
    const P=e.p.map(p=>[p[0],Math.max(.1,p[1]),p[2]]);if(Math.max(...P.map(p=>p[1]))<2.2&&!e.e)continue
    // Longer lengths cut, so that a bent one is not one box.
    fita(ctx,b,P,{Y,w:Math.max(2.2,e.w),g:.45,muro:1.1,topo:piso,lado,fundo:tinta(0xc9c7bf),grade})
    if(e.e)for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],l=Math.hypot(c[0]-a[0],c[2]-a[2]),n=Math.min(40,Math.floor(l/.42)),yaw=Math.atan2(c[0]-a[0],c[2]-a[2]);for(let k=0;k<n;k++){const u=(k+.5)/n;b.push(a[0]+(c[0]-a[0])*u,Y+a[1]+(c[1]-a[1])*u,a[2]+(c[2]-a[2])*u,yaw).box(0,.06,0,Math.max(2.2,e.w)-.3,.12,.30,piso).pop()}}
    // A post under each bend that is up in the air.
    for(let i=0;i<P.length;i++)if(P[i][1]>3){b.rod([P[i][0],Y,P[i][2]],[P[i][0],Y+P[i][1]-.4,P[i][2]],.22,lado,10);ctx.solid(P[i][0],Y+P[i][1]/2,P[i][2],.44,P[i][1]-.4,.44,{r:.22,tag:'prop',grip:false,camera:false})}
  }
  junta(ctx,b,'Passarelas',{lado:T.DoubleSide})
}

// --- The railway on its viaduct ----------------------------------------------------
export function ferrovia(ctx,d,{Y}){
  const V=d.altos.viaduto,H=5.7,b=new Batch(),fino=new Batch(),P=V.map(([x,z])=>[x,H,z]),W=V.map(v=>2*Math.min(15,v[2])),concreto=pedra(0xb4b0a6),brita=pedra(0x85796c),aco=ferro(0x3f7a5a)
  fita(ctx,b,P,{Y,w:W,g:1.0,muro:1.25,topo:brita,lado:pedra(0xc4c0b6),fundo:pedra(0x8d8a82)})
  for(let i=0;i<V.length-1;i++){
    const [x0,z0]=V[i],[x1,z1]=V[i+1],l=Math.hypot(x1-x0,z1-z0),yaw=Math.atan2(x1-x0,z1-z0),x=(x0+x1)/2,z=(z0+z1)/2,w=(W[i]+W[i+1])/2-.7
    b.push(x,Y,z,yaw)
    if(V[i][3]){
      // Over a street: green girders, on posts at each end.
      for(const s of [-1,1])b.box(s*(w/2+.2),H-.75,0,.35,1.5,l+.1,aco);for(const s of [-.5,-.17,.17,.5])b.box(s*w,H-1.25,0,.4,.6,l+.1,aco)
      if(!V[i-1]?.[3])for(const s of [-.42,0,.42]){b.rod([s*w,0,-l/2],[s*w,H-1.3,-l/2],.38,concreto,12);const a=x-Math.sin(yaw)*l/2+s*w*Math.cos(yaw),c=z-Math.cos(yaw)*l/2-s*w*Math.sin(yaw);ctx.solid(a,Y+2.2,c,.76,4.4,.76,{r:.38,tag:'bridge',grip:false})}
    }else{
      // Else on arches, each with something behind its shutter.
      b.box(0,(H-1)/2,0,w,H-1,l+.04,concreto);for(const s of [-1,1]){const e=s*(w/2+.02);b.box(e,1.5,0,.06,3.0,l*.62,i%3===1?tinta([0xb5533a,0x3f6f7d,0x8a9a5b,0xc58b4a][i%4]):ferro(i%3?0x6d7378:0x8d9296)).box(e*1.002,3.15,0,.12,.36,l*.66,tinta([0xd8261c,0xf2c21f,0x1f6fc4,0x2f8f55,0xe2571c][(i*3+(s>0?1:0))%5],.12))}
      ctx.solid(x,Y+(H-1)/2,z,w,H-1,l+.1,{yaw,tag:'building'})
    }
    b.pop()
  }
  // Rails, sleepers, the frames that hold the wires, and the wires.
  const trilho=ferro(0x9a9088),dorm=pedra(0x9c948a),poste=ferro(0x8d9a94),fio=ferro(0x24262b)
  for(const t of d.altos.trilhos){
    for(let i=0;i<t.length-1;i++){const [x0,z0]=t[i],[x1,z1]=t[i+1],l=Math.hypot(x1-x0,z1-z0),yaw=Math.atan2(x1-x0,z1-z0);fino.push((x0+x1)/2,Y+H,(z0+z1)/2,yaw);for(const s of [-.62,.62])fino.box(s,.14,0,.08,.14,l+.06,trilho);const n=Math.round(l/1.25);for(let k=0;k<n;k++)fino.box(0,.04,-l/2+(k+.5)*l/n,2.1,.09,.24,dorm);fino.pop();b.rod([x0,Y+H+5.0,z0],[x1,Y+H+5.0,z1],.03,fio,3)}
  }
  for(let i=3;i<V.length-2;i+=5){const [x,z]=V[i],yaw=Math.atan2(V[i+1][0]-V[i-1][0],V[i+1][1]-V[i-1][1]),w=W[i]/2-.45;b.push(x,Y+H,z,yaw);for(const s of [-w,w])b.box(s,3.2,0,.24,6.4,.24,poste);b.box(0,6.0,0,2*w,.16,.16,poste).box(0,6.6,0,2*w,.16,.16,poste);for(let k=-w+.6;k<w;k+=1.5)b.beam([k,6.0,0],[k+.75,6.6,0],.07,.07,poste).beam([k+.75,6.6,0],[k+1.5,6.0,0],.07,.07,poste);b.pop();for(const s of [-w,w])ctx.solid(x+s*Math.cos(yaw),Y+H+3.2,z-s*Math.sin(yaw),.3,6.4,.3,{yaw,tag:'prop',grip:false,camera:false});ctx.solid(x,Y+H+6.3,z,2*w,.8,.3,{yaw,tag:'platform',grip:true,camera:false})}
  junta(ctx,b,'Viaduto',{lado:T.DoubleSide})
  // The yellow line, higher up.
  const G=d.altos.ginza.at(-1),y=new Batch(),amarelo=[];fita(ctx,y,G,{Y,w:8.6,g:1.1,muro:1.3,topo:brita,lado:tinta(0xe9e7e0),fundo:tinta(0xc9c7bf)})
  for(const o of [-1.9,1.9]){const p=G.map((q,i)=>{const a=G[Math.max(0,i-1)],c=G[Math.min(G.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[2]-a[2]);return [q[0]+(c[2]-a[2])/l*o,q[1],q[2]-(c[0]-a[0])/l*o]});amarelo.push(p);for(let i=0;i<p.length-1;i++){const a=p[i],c=p[i+1],l=Math.hypot(c[0]-a[0],c[2]-a[2]);fino.push((a[0]+c[0])/2,Y+(a[1]+c[1])/2,(a[2]+c[2])/2,Math.atan2(c[0]-a[0],c[2]-a[2]));for(const s of [-.62,.62])fino.box(s,.14,0,.08,.14,l+.06,trilho);for(let k=0;k<6;k++)fino.box(0,.04,-l/2+(k+.5)*l/6,2.1,.09,.24,dorm);fino.pop()}}
  let resta=6;for(let i=1;i<G.length-1;i++){resta-=Math.hypot(G[i][0]-G[i-1][0],G[i][2]-G[i-1][2]);if(resta>0)continue;const [x,h,z]=G[i],yaw=Math.atan2(G[i+1][0]-G[i-1][0],G[i+1][2]-G[i-1][2]);if(d.livre&&!d.livre(x,z)){resta=5;continue}resta=30;y.push(x,Y,z,yaw).rod([0,0,0],[0,h-1.8,0],.85,tinta(0xe9e7e0),16).box(0,h-1.6,0,7.6,1.0,1.6,tinta(0xe9e7e0)).pop();ctx.solid(x,Y+h/2-.9,z,1.7,h-1.8,1.7,{r:.85,tag:'bridge',grip:false})}
  junta(ctx,y,'Linha amarela',{lado:T.DoubleSide})
  {const m=junta(ctx,fino,'Trilhos',{sombra:false});if(m){m.frustumCulled=false;ctx.tick(()=>{const e=ctx.camera?.position;if(e)m.visible=e.y<Y+170})}}
  return trens(ctx,{Y,linhas:[
    {p:d.altos.trilhos[0].map(([x,z])=>[x,H+.2,z]).reverse(),cor:0x2fae5a,n:8,para:110,fase:0},{p:d.altos.trilhos[1].map(([x,z])=>[x,H+.2,z]),cor:0x2fae5a,n:8,para:110,fase:38},
    {p:d.altos.trilhos[2].map(([x,z])=>[x,H+.2,z]).reverse(),cor:0xf28a1c,n:8,para:null,fase:20},{p:d.altos.trilhos[3].map(([x,z])=>[x,H+.2,z]),cor:0x1f7fc4,n:8,para:null,fase:64},
    {p:amarelo[0].map(q=>[q[0],q[1]+.2,q[2]]),cor:0xf2a81c,corpo:0xf2b01f,n:4,escala:.84,v:10,para:null,fase:4,pausa:14},{p:amarelo[1].map(q=>[q[0],q[1]+.2,q[2]]).reverse(),cor:0xf2a81c,corpo:0xf2b01f,n:4,escala:.84,v:10,para:null,fase:30,pausa:14}]})
}

// Trains: each a line of cars along its rails, that slows, waits at the
// station and goes on. `para`: the z it stops at.
function trens(ctx,{Y,linhas}){
  const CARRO=20,vagao=(cor,corpo,cabine)=>{
    const b=new Batch(),aco={color:corpo??0xd3d8dc,kind:corpo?'paint':'zinc'},faixa=tinta(cor,.06),escuro={color:0x141a20,kind:'glass'},preto=ferro(0x23252a)
    b.box(0,2.35,0,2.86,2.7,19.4,aco).box(0,3.82,0,2.5,.3,19.2,aco).box(0,2.62,0,2.90,.86,18.6,escuro).box(0,1.42,0,2.91,.30,19.4,faixa).box(0,3.42,0,2.91,.16,19.4,faixa).box(0,4.08,-4,1.7,.3,3.2,aco).box(0,4.08,4,1.7,.3,3.2,aco)
    for(const s of [-1,1]){for(let k=0;k<4;k++){const z=-7.2+k*4.8;b.box(s*1.445,2.25,z,.03,2.1,1.36,aco).box(s*1.455,2.6,z-.33,.03,.95,.5,escuro).box(s*1.455,2.6,z+.33,.03,.95,.5,escuro)}for(const z of [-6.6,6.6]){b.box(s*.95,.72,z,.18,.5,2.6,preto);for(const e of [-1.0,1.0])b.rod([s*.62,.45,z+e],[s*.80,.45,z+e],.43,preto,12)}}
    b.box(0,.85,0,2.3,.4,8,preto)
    if(cabine)b.box(0,2.7,9.72,2.5,1.3,.08,escuro).box(0,1.45,9.72,2.7,.7,.08,faixa).box(0,3.62,9.72,1.5,.26,.08,{color:0xffa928,kind:'light',glow:.85}).box(-1.0,1.45,9.78,.36,.22,.04,luz(0xfff6e0,1)).box(1.0,1.45,9.78,.36,.22,.04,luz(0xfff6e0,1)).box(0,.75,9.6,2.4,.5,.3,preto)
    return deepen(b.geometry(true),1.5,1)
  }
  const mat=ctx.material({name:'Trens',side:T.FrontSide,dynamic:true}),carros=[],grupos=new Map()
  const malha=(chave,faz)=>{if(!grupos.has(chave))grupos.set(chave,{faz,l:[]});return grupos.get(chave)}
  linhas.forEach((o,li)=>{
    const cum=[0];for(let i=1;i<o.p.length;i++)cum.push(cum[i-1]+Math.hypot(o.p[i][0]-o.p[i-1][0],o.p[i][2]-o.p[i-1][2]));o.cum=cum;o.len=cum.at(-1);o.e=o.escala??1
    // Where it is at each fifth of a second, from one end to the other.
    const T0=o.n*CARRO*o.e;let s=-2,v=o.v??17;const tab=[];const V=v;let alvo=null;if(o.para!=null){let k=0,q=1e9;o.p.forEach((p,i)=>{const e=Math.abs(p[2]-o.para);if(e<q){q=e;k=i}});alvo=cum[k]+T0/2}
    let espera=15;for(let k=0;k<4000&&s<o.len+T0+4;k++){tab.push(s);if(alvo!=null&&espera>0){const f=alvo-s;v=Math.min(V,Math.sqrt(Math.max(0,2*1.15*f))+.05);if(f<.15){v=0;espera-=.2}}else v=Math.min(V,v+1.05*.2);s+=v*.2}
    o.tab=tab;o.volta=tab.length*.2+(o.pausa??9)
    for(let k=0;k<o.n;k++){const c={li,k,o,x:0,y:-999,z:0,yaw:0,v:0};carros.push(c);const ponta=k===0||k===o.n-1;malha(o.cor+(ponta?'p':'m')+(o.corpo??''),()=>vagao(o.cor,o.corpo,ponta)).l.push(c);c.vira=k===o.n-1}
  })
  for(const g of grupos.values()){const m=new T.InstancedMesh(g.faz(),mat,g.l.length);m.name='Trens';m.frustumCulled=false;m.castShadow=false;m.userData.dynamic=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);ctx.scene.add(m);g.m=m}
  const at=(o,s)=>{const c=o.cum;let a=0,b=c.length-1;s=Math.max(0,Math.min(o.len,s));while(b-a>1){const m=a+b>>1;if(c[m]<=s)a=m;else b=m}const u=(s-c[a])/Math.max(.001,c[b]-c[a]),p=o.p[a],q=o.p[b];return [p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u]}
  const frente=(o,t)=>{let k=((t+o.fase)%o.volta+o.volta)%o.volta/.2,i=Math.floor(k);if(i>=o.tab.length-1)return null;return [o.tab[i]+(o.tab[i+1]-o.tab[i])*(k-i),(o.tab[i+1]-o.tab[i])/.2]}
  function poe(t){
    for(const o of linhas)o.agora=frente(o,t)
    for(const c of carros){
      const {o}=c,L=CARRO*o.e,f=o.agora,s=f?f[0]-(c.k+.5)*L:-1;if(!f||s<L*.3||s>o.len-L*.3){c.y=-999;continue}
      const a=at(o,s+6.6*o.e),b=at(o,s-6.6*o.e);c.x=(a[0]+b[0])/2;c.y=Y+(a[1]+b[1])/2;c.z=(a[2]+b[2])/2;c.yaw=Math.atan2(a[0]-b[0],a[2]-b[2]);c.v=f[1]
    }
  }
  const O=new T.Object3D();let ult=-1
  ctx.tick(t=>{
    const agora=t??ctx.u.time.value;poe(agora);ult=agora
    // In "Baixa" (leve.js) only the ones near enough to be made out.
    const e=leve?ctx.camera?.position:null
    for(const g of grupos.values()){
      let n=0;for(const c of g.l){if(e&&(c.x-e.x)**2+(c.y-e.y)**2+(c.z-e.z)**2>190**2)continue;O.position.set(c.x,c.y,c.z);O.rotation.set(0,c.yaw+(c.vira?Math.PI:0),0);O.scale.setScalar(c.o.e);O.updateMatrix();g.m.setMatrixAt(n++,O.matrix)}
      g.m.instanceMatrix.needsUpdate=true;if(leve){g.m.count=n;g.m.visible=n>0}
    }
  })
  const perto=[]
  return {carros,linhas,solidos(t,p){
    perto.length=0;if(!p)return perto
    if(ult<0)poe(t)
    carros.forEach((c,i)=>{if(c.y<-900||(c.x-p.x)**2+(c.z-p.z)**2>150**2)return;const e=c.o.e,h=3.95*e,vx=Math.sin(c.yaw)*c.v,vz=Math.cos(c.yaw)*c.v;perto.push({id:770000+i,x:c.x,y:c.y+h/2,z:c.z,w:2.86*e,h,d:19.8*e,yaw:c.yaw,tag:'train',vx,vz,grip:false})})
    return perto
  }}
}
