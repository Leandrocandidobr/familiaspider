// What stands on each lot of Goiânia's centre: shops of one floor or two, the
// art déco of the first years, flats over shops, towers, houses behind their
// walls, sheds, and car parks. The blocks and their fronts are the city's
// own (scripts/cidades/goiania); what stands on them is made up here, the same
// every time. What is only made out from near is in perto.js.
import {funda3} from '../cidade/predios.js'
import {forra} from '../cidade/forro.js'
import {rng} from '../../world/batch.js'

export const LOJA=0,DECO=1,MEDIO=2,TORRE=3,VIDRO=4,CASA=5,GALPAO=6,VAGA=7,FUNDO=8,POSTO=9
const CLAROS=[0xf1ece0,0xe8dcc4,0xdfe3e4,0xf4f1ea,0xd9c7ab,0xcfd6d2,0xe9cfb4,0xb9c4c9,0xead9d2],VIVOS=[0xf2c14a,0xe98b5a,0x7fb8c9,0x8fbf86,0xe7a0a0,0xf0d98a,0xb9a3cf,0xd97a5a,0x9fd0c0,0xf4b8a0],DECOS=[0xe7dfc8,0xcfdccb,0xe9d3bb,0xd6d9de,0xf0e6d2,0xd8c4b4,0xc9d8dc,0xeccfc0]
const PASTILHAS=[0xbfd4d8,0xc9d6c4,0xe0d6c0,0xd2c4b4,0xb7c6d6,0xe2e0d6,0xd8cbb8,0xa9bcc0],TORRES=[0xf4f1ea,0xe9e4d8,0xd9c7ab,0xe6d3bd,0xcfd6d2,0xf0e8dc,0xd7bfa6,0xeeeae0],VIDROS=[0x8fb0c4,0x9fb7bf,0x7f9fb8,0xa9b8b0,0x88a4b4],CASAS=[0xf1ead8,0xf3d9a4,0xbfd8d0,0xf0c0a0,0xe4e4dc,0xd9c3e0,0xcfe0b4,0xf5efe2]
export const ACENTOS=[0xb5533a,0x3f6f7d,0x8a9a5b,0x5b5f6b,0xc58b4a,0x7c4f5a,0x2f6fae,0xc8402c]
const LAJES=[0xa3a29c,0x8f8f8b,0xb3aca0,0x99a0a2,0xa89a8c],ZINCOS=[0xb4b8b8,0xa9a59c,0x9fa8ab,0xb08a70],TELHAS=[0xb5532f,0xa8492a,0xc0603a,0x9c4a33,0xb8623f]
const BAIA={0:2.9,1:3.3,2:1.7,3:3.2,5:3.1,6:4.4,7:3.1,18:1.9}

export function lotes(ctx,d,{Y}){
  const K=1/d.k,N=d.lt.length,lista=[],low=ctx.low
  function faz({celula,lotes:inteiros,COPA}){
    const cores=new Map(),cor=c=>{let v=cores.get(c);if(!v)cores.set(c,v=funda3(c));return v}
    let C=null
    // A box of walls: front, right, back, left, each in its manner (-1: none).
    function caixa(x,z,yaw,w,p,y0,y1,modos,c,s,andar=3.05,{teto=0xa3a29c,tipoTeto=16,copa=true}={}){
      const co=Math.cos(yaw),si=Math.sin(yaw),L=C.paredes,F=C.frisos,q=[[-w/2,p/2],[w/2,p/2],[w/2,-p/2],[-w/2,-p/2]].map(([a,b])=>[x+a*co+b*si,z-a*si+b*co]),n=[[si,co],[co,-si],[-si,-co],[-co,si]],tom=cor(c)
      L.cabe(20,30)
      for(let k=0;k<4;k++){
        const m=modos[k];if(m<0)continue
        const [ax,az]=q[k],[bx,bz]=q[(k+1)%4],nx=n[k][0]*127,nz=n[k][1]*127,l=k%2?p:w,b=m>7&&m<16||m===19?2*Math.max(1,Math.round(l/6.2)):Math.max(1,Math.round(l/BAIA[m>17?18:m%8])),i=L.v(ax,Y+y0-(y0?0:.2),az,nx,0,nz,0,y0,tom,3,m,s,y1,andar)
        L.v(bx,Y+y0-(y0?0:.2),bz,nx,0,nz,b,y0,tom,3,m,s,y1,andar);L.v(bx,Y+y1,bz,nx,0,nz,b,y1,tom,3,m,s,y1,andar);L.v(ax,Y+y1,az,nx,0,nz,0,y1,tom,3,m,s,y1,andar);L.tri(i,i+1,i+2);L.tri(i,i+2,i+3)
        if(copa){
          const ox=n[k][0],oz=n[k][1],e=.06,g=.22,h0=Y+y1-.18,h1=Y+y1+.34;F.cabe(12,18);const B=copa===true?COPA:cor(copa)
          const j=F.v(ax+ox*e,h0,az+oz*e,nx,0,nz,0,0,B,2,17,0,0,0);F.v(bx+ox*e,h0,bz+oz*e,nx,0,nz,1,0,B,2,17,0,0,0);F.v(bx+ox*e,h1,bz+oz*e,nx,0,nz,1,1,B,2,17,0,0,0);F.v(ax+ox*e,h1,az+oz*e,nx,0,nz,0,1,B,2,17,0,0,0)
          F.v(ax+ox*e,h1,az+oz*e,0,127,0,0,0,B,2,17,0,0,0);F.v(bx+ox*e,h1,bz+oz*e,0,127,0,1,0,B,2,17,0,0,0);F.v(bx-ox*g,h1,bz-oz*g,0,127,0,1,1,B,2,17,0,0,0);F.v(ax-ox*g,h1,az-oz*g,0,127,0,0,1,B,2,17,0,0,0)
          F.v(bx-ox*g,Y+y1,bz-oz*g,-nx,0,-nz,0,0,B,2,17,0,0,0);F.v(ax-ox*g,Y+y1,az-oz*g,-nx,0,-nz,1,0,B,2,17,0,0,0);F.v(ax-ox*g,h1,az-oz*g,-nx,0,-nz,1,1,B,2,17,0,0,0);F.v(bx-ox*g,h1,bz-oz*g,-nx,0,-nz,0,1,B,2,17,0,0,0)
          for(const t of [0,4,8]){F.tri(j+t,j+t+1,j+t+2);F.tri(j+t,j+t+2,j+t+3)}
        }
      }
      if(teto!=null){const i=L.n,t=cor(teto);for(const [k,[X,Z]] of q.entries())L.v(X,Y+y1,Z,0,127,0,tipoTeto===16?X:[-w/2,w/2,w/2,-w/2][k],tipoTeto===16?Z:[p/2,p/2,-p/2,-p/2][k],t,tipoTeto===16?7:5,tipoTeto,s,0,0);L.tri(i,i+1,i+2);L.tri(i,i+2,i+3)}
    }
    // Where a sloping roof is stood on: as much of it as lies over the walls
    // under it (`corpo`, half its width and half its depth), and not the eaves,
    // which would be in the way of whoever climbs up.
    let dono=null,corpo=null
    function piso(x,z,yaw,pts){
      let q=pts;for(const [k,s,l] of [[0,1,corpo[0]],[0,-1,corpo[0]],[2,1,corpo[1]],[2,-1,corpo[1]]]){
        const out=[];for(let i=0;i<q.length;i++){const A=q[i],B=q[(i+1)%q.length],a=l-s*A[k],b=l-s*B[k];if(a>=0)out.push(A);if(a>=0!==b>=0){const t=a/(a-b);out.push(A.map((e,j)=>e+(B[j]-e)*t))}}
        q=out;if(q.length<3)return
      }
      const co=Math.cos(yaw),si=Math.sin(yaw),P=q.map(([a,y,b])=>[x+a*co+b*si,Y+y,z-a*si+b*co]),tris=[];for(let k=2;k<P.length;k++)tris.push(...P[0],...P[k-1],...P[k])
      forra((...a)=>{const o=a.pop();dono.lote.ids.push(ctx.shapes.length);ctx.solid(...a,{...o,grip:false});ctx.shapes.at(-1).lote=dono.lote},tris,{passo:.8})
    }
    // Sloping sheets or tiles: `f(a, b)` a corner at (a, b) in the lot, `y` up.
    function agua(x,z,yaw,pts,c,tipo,s){
      if(corpo&&tipo!==7)piso(x,z,yaw,pts)
      const co=Math.cos(yaw),si=Math.sin(yaw),L=C.paredes,P=pts.map(([a,y,b])=>[x+a*co+b*si,Y+y,z-a*si+b*co]);if(corpo&&tipo!==7)ctx.laje(P,{lote:dono.lote})
      const u=[P[1][0]-P[0][0],P[1][1]-P[0][1],P[1][2]-P[0][2]],v=[P[2][0]-P[0][0],P[2][1]-P[0][1],P[2][2]-P[0][2]]
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1,t=cor(c),m=n.map(e=>e/l*127),h=Math.hypot(u[0],u[1],u[2])||1,e=u.map(q=>q/h);L.cabe(P.length,3*P.length-6);const i=L.n
      for(const p of P){const q=[p[0]-P[0][0],p[1]-P[0][1],p[2]-P[0][2]],a=q[0]*e[0]+q[1]*e[1]+q[2]*e[2],b=Math.sqrt(Math.max(0,q[0]**2+q[1]**2+q[2]**2-a*a));L.v(...p,...m,a,b,t,tipo===7?3:tipo===31?2:5,tipo,s,Math.max(...pts.map(o=>o[1])),3)}
      for(let k=2;k<P.length;k++)L.tri(i,i+k-1,i+k)
    }
    const quatroAguas=(x,z,yaw,w,p,y,h,c,s,e=.6)=>{
      const a=w/2+e,b=p/2+e,deep=b>a,r=deep?Math.max(.3,b-a):Math.max(.3,a-b),A=[-a,y,b],B=[a,y,b],D=[a,y,-b],E=[-a,y,-b],P=deep?[0,y+h,r]:[-r,y+h,0],Q=deep?[0,y+h,-r]:[r,y+h,0]
      if(deep){agua(x,z,yaw,[A,B,P],c,31,s);agua(x,z,yaw,[D,E,Q],c,31,s);agua(x,z,yaw,[B,D,Q,P],c,31,s);agua(x,z,yaw,[E,A,P,Q],c,31,s)}
      else{agua(x,z,yaw,[A,B,Q,P],c,31,s);agua(x,z,yaw,[D,E,P,Q],c,31,s);agua(x,z,yaw,[B,D,Q],c,31,s);agua(x,z,yaw,[E,A,P],c,31,s)}
    }
    // A plain body (a fin, a tank's stand), seen only from nearer.
    function peca(x,z,yaw,a,b,w,p,y0,y1,c,dy=0){
      const co=Math.cos(yaw),si=Math.sin(yaw),F=C.frisos,t=cor(c),X=x+a*co+b*si,Z=z-a*si+b*co,q=[[-w/2,p/2],[w/2,p/2],[w/2,-p/2],[-w/2,-p/2]].map(([i,j])=>[X+i*co+j*si,Z-i*si+j*co]),n=[[si,co],[co,-si],[-si,-co],[-co,si]];F.cabe(20,30)
      for(let k=0;k<4;k++){const A=q[k],B=q[(k+1)%4],nx=n[k][0]*127,nz=n[k][1]*127,i=F.v(A[0],Y+y0,A[1],nx,0,nz,0,0,t,3,17,0,0,0);F.v(B[0],Y+y0,B[1],nx,0,nz,1,0,t,3,17,0,0,0);F.v(B[0],Y+y1,B[1],nx,0,nz,1,1,t,3,17,0,0,0);F.v(A[0],Y+y1,A[1],nx,0,nz,0,1,t,3,17,0,0,0);F.tri(i,i+1,i+2);F.tri(i,i+2,i+3)}
      const i=F.n;for(const [X,Z] of q)F.v(X,Y+y1,Z,0,127,0,0,0,t,3,17,0,0,0);F.tri(i,i+1,i+2);F.tri(i,i+2,i+3)
    }
    // The blue tank of every roof here.
    function tanque(x,z,yaw,a,b,y,r,h,c=0x3f7fb8){
      const co=Math.cos(yaw),si=Math.sin(yaw),F=C.frisos,t=cor(c),X=x+a*co+b*si,Z=z-a*si+b*co,n=low?6:9;F.cabe(3*n+1,9*n);const i=F.n
      for(let k=0;k<n;k++){const w=k/n*6.2832,u=Math.cos(w),v=Math.sin(w);F.v(X+r*.86*u,Y+y,Z+r*.86*v,u*127,0,v*127,0,0,t,3,17,0,0,0);F.v(X+r*u,Y+y+h*.82,Z+r*v,u*120,40,v*120,0,1,t,3,17,0,0,0)}
      const j=F.v(X,Y+y+h,Z,0,127,0,0,0,t,3,17,0,0,0);for(let k=0;k<n;k++){const a=i+2*k,b=i+2*((k+1)%n);F.tri(a,a+1,b);F.tri(b,a+1,b+1);F.tri(a+1,j,b+1)}
    }
    const solido=(l,x,z,w,h,p,y0=0,opt={})=>{l.lote.ids.push(ctx.shapes.length);ctx.solid(x,Y+(y0+h)/2-(y0?0:.1),z,w,h-y0+(y0?0:.2),p,{yaw:l.yaw,...opt});ctx.shapes.at(-1).lote=l.lote}
    const em=(l,a,b)=>[l.x+a*Math.cos(l.yaw)+b*Math.sin(l.yaw),l.z-a*Math.sin(l.yaw)+b*Math.cos(l.yaw)]

    for(let i=0;i<N;i++){
      const r=rng(9001+i*31),um=a=>a[Math.floor(r()*a.length)],l={i,t:d.lt[i],x:d.lp[2*i]*K,z:d.lp[2*i+1]*K,yaw:d.la[i]/1e4,w:d.ld[2*i]/50,p:d.ld[2*i+1]/50,h:d.lh[i]/50,s:d.ls[3*i]/255,lados:d.ls[3*i+1],zona:d.ls[3*i+2]&7,eixo:d.ls[3*i+2]>>3}
      const {x,z,yaw,w,p,h,s,lados}=l,rua=(m,b,outro)=>lados&b?m:outro;C=celula(x,z);l.lote={id:'l'+i,x,z,w,d:p,yaw,h,fill:1,ids:[]};dono=l;corpo=[w/2,p/2];l.acento=um(ACENTOS);lista.push(l)
      const altura=(a,b,W,P,y0,y1,modos,c,o)=>{const [X,Z]=em(l,a,b);caixa(X,Z,yaw,W,P,y0,y1,modos,c,s,l.andar??3.05,o);solido(l,X,Z,W,y1,P,y0)}
      if(l.t===LOJA){
        l.cor=r()<.5?um(CLAROS):um(VIVOS);l.andar=3.5;const alta=h>6.9,m=alta?8+um([0,3,0,1]):15,c=um([true,l.acento,0xf2efe6]);l.m=m
        altura(0,0,w-.04,p-.06,0,h,[m,rua(m,1,7),rua(m,4,7),rua(m,2,7)],l.cor,{teto:r()<.55?um(ZINCOS):um(LAJES),tipoTeto:r()<.5?32:16,copa:c})
        if(r()<.62)tanque(x,z,yaw,(r()-.5)*w*.5,-p*.3,h,.85,1.35);if(alta&&r()<.4)peca(x,z,yaw,(r()-.5)*w*.4,-p*.1,2.6,2.2,h,h+2.1,l.cor)
      }else if(l.t===DECO){
        l.cor=um(DECOS);l.andar=3.4;l.m=19;const cego=r()<.45?7:18;l.cego=cego===7
        altura(0,0,w-.04,p-.06,0,h,[19,rua(19,1,cego),rua(19,4,18),rua(19,2,cego)],l.cor,{teto:um(LAJES)})
        // Its stepped crown, and the fins over the door.
        const k=.34+.14*r(),c2=0xf3ead6;peca(x,z,yaw,0,p/2-.30,w*k,.62,h,h+1.75,l.cor);peca(x,z,yaw,0,p/2-.30,w*k*.55,.70,h,h+2.7,l.cor)
        for(const o of [-1,0,1])peca(x,z,yaw,o*w*k*.24,p/2+.10,.34,.34,3.9,h+2.3-Math.abs(o)*.95,o?c2:l.acento)
        if(r()<.6)tanque(x,z,yaw,w*.22,-p*.28,h,.9,1.5);peca(x,z,yaw,-w*.2,-p*.2,2.8,2.6,h,h+2.4,l.cor)
      }else if(l.t===MEDIO){
        const jeito=um([0,0,3,3,1]);l.cor=jeito===0?um(PASTILHAS):um(CLAROS);l.m=8+jeito;const cego=r()<.6?7:jeito===3?0:jeito;l.cego=cego===7
        altura(0,0,w-.04,p-.06,0,h,[l.m,rua(l.m,1,cego),rua(l.m,4,jeito),rua(l.m,2,cego)],l.cor,{teto:um(LAJES),copa:r()<.4?l.acento:true})
        const [X,Z]=em(l,w*.12,-p*.12);peca(x,z,yaw,w*.12,-p*.12,w*.34,p*.24,h,h+3.1,l.cor);solido(l,X,Z,w*.34,h+3.1,p*.24,h)
        for(let k=0;k<2;k++)tanque(x,z,yaw,-w*.24+k*2.4,-p*.2,h,1.0,1.7);if(r()<.35)peca(x,z,yaw,w*.32,p*.3,.10,.10,h,h+7,0xc23b2e)
      }else if(l.t===TORRE||l.t===VIDRO){
        const vidro=l.t===VIDRO,base=vidro?5.4:l.zona===0||l.eixo?6.6:r()<.5?6.2:0,W=vidro?w*.88:Math.min(w*.80,23),P=vidro?p*.80:Math.min(p*.62,19),b=vidro?-p*.04:-(p-P)/2+Math.min(5,(p-P)*.4)
        l.cor=vidro?um(VIDROS):um(TORRES);l.andar=vidro?3.4:3.0;l.base=base;l.corpo={b,W,P};l.m=vidro?10:l.zona===0||l.eixo?11:7
        if(base)altura(0,0,w-.04,p-.06,0,base,[l.m,rua(l.m,1,7),rua(l.m,4,7),rua(l.m,2,7)],vidro?0xd9dde0:um([0xd9d4c8,0xe8e4da,0xc9c6bf,l.cor]),{teto:um(LAJES),copa:l.acento})
        const frente=vidro?2:1,lado=vidro?2:r()<.4?1:0
        altura(0,b,W,P,base,h,[frente,lado,frente,lado],l.cor,{teto:um(LAJES),copa:r()<.35?l.acento:true})
        // A stripe down each side, and what the roof carries.
        if(!vidro)for(const o of [-1,1])peca(x,z,yaw,o*(W/2+.03),b,.10,P*.26,base+.4,h,l.acento)
        const [X,Z]=em(l,0,b-P*.06);peca(x,z,yaw,0,b-P*.06,W*.46,P*.42,h,h+4.2,l.cor);solido(l,X,Z,W*.46,h+4.2,P*.42,h);if(!vidro)peca(x,z,yaw,0,b-P*.06,W*.26,P*.26,h+4.2,h+6.4,0xc9c6bf);else peca(x,z,yaw,W*.3,b,.14,.14,h,h+9,0xc23b2e)
        l.lote.w=w;l.lote.d=p;l.lote.fill=base?1:.8
        if(!base)l.jardim=true
        // Its balconies (perto.js), and at its gate the railing and the lodge.
        if(!vidro){const n=Math.floor((h-base-1)/3);if(n>0)for(const o of [1,-1]){const e=b+o*(P/2+.62);ctx.laje([[-W*.3,-.62],[W*.3,-.62],[W*.3,.62],[-W*.3,.62]].map(([u,q])=>{const [X,Z]=em(l,u,e+q);return [X,Y+base+3.08,Z]}),{n,passo:3,lote:l.lote})}}
        if(l.jardim){const f=p/2-.15;for(const [u,v] of [[-w/2,w*.3-2],[w*.3+2,w/2]])if(v-u>.4){const [X,Z]=em(l,(u+v)/2,f);ctx.solid(X,Y+1.1,Z,v-u,2.2,.12,{yaw,tag:'prop',grip:false,camera:false})}
          const [X,Z]=em(l,w*.3-3.2,f-1.4);ctx.solid(X,Y+1.48,Z,2.6,2.96,2.6,{yaw,tag:'prop',grip:false})}
      }else if(l.t===CASA){
        const W=w-1.5,P=Math.min(p*.60,12),b=-p/2+P/2+.5;l.cor=um(CASAS);l.telha=um(TELHAS);l.andar=3;l.corpo={b,W,P};const [X,Z]=em(l,0,b)
        caixa(X,Z,yaw,W,P,0,h,[5,5,5,5],l.cor,s,3,{teto:null,copa:false});corpo=[W/2,P/2];quatroAguas(X,Z,yaw,W,P,h-.05,1.4+.5*r(),l.telha,s,.65)
        solido(l,X,Z,W,h,P)
        // The wall round it, with a way in for the car and one for people.
        const m=r()<.55?l.cor:um([0xefe8da,0xd9cdb8,0xcfd6d2]),hy=1.9+.6*r(),f=p/2-.12;l.muro={h:hy,cor:m,portao:w/2-1.75,porta:-w*.18}
        for(const [u,v] of [[-w/2,l.muro.porta-.6],[l.muro.porta+.6,w/2-3.3]])if(v-u>.4){const [X,Z]=em(l,(u+v)/2,f);caixa(X,Z,yaw,v-u,.18,0,hy,[7,7,7,7],m,s,3,{teto:l.telha,copa:false});ctx.solid(X,Y+hy/2,Z,v-u,hy,.2,{yaw,tag:'prop',grip:false})}
        for(const o of [-1,1]){const [X,Z]=em(l,o*(w/2-.09),(p*.5+b+P/2)/2);if(o<0||lados&1){caixa(X,Z,yaw,.16,p/2-b-P/2,0,hy,[-1,7,-1,7],m,s,3,{teto:m,copa:false});ctx.solid(X,Y+hy/2,Z,.18,hy,p/2-b-P/2,{yaw,tag:'prop',grip:false})}}
        if(r()<.7)tanque(x,z,yaw,W*.28,b-P*.12,h+.7,.62,1.1)
      }else if(l.t===GALPAO){
        l.cor=r()<.6?um(CLAROS):um(VIVOS);l.andar=6;l.m=l.eixo||r()<.6?15:7;const [a,b]=[w/2+.3,p/2+.2],c=um(ZINCOS),k=1.7+.05*w
        altura(0,0,w-.04,p-.06,0,h,[l.m,rua(l.m,1,7),7,rua(l.m,2,7)],l.cor,{teto:null,copa:false})
        agua(x,z,yaw,[[a,h,b],[a,h,-b],[0,h+k,-b],[0,h+k,b]],c,32,s);agua(x,z,yaw,[[-a,h,-b],[-a,h,b],[0,h+k,b],[0,h+k,-b]],c,32,s)
        for(const o of [1,-1])agua(x,z,yaw,o>0?[[-w/2,h,p/2-.03],[w/2,h,p/2-.03],[0,h+k,p/2-.03]]:[[w/2,h,-p/2+.03],[-w/2,h,-p/2+.03],[0,h+k,-p/2+.03]],l.cor,7,s)
        l.cume=h+k
      }else if(l.t===FUNDO){
        l.cor=um(CLAROS);const c=r()<.55?um(TELHAS):um(ZINCOS),t=c<0xc00000&&c>0x980000&&TELHAS.includes(c)?31:32
        caixa(x,z,yaw,w,p,0,h,[5,7,7,7],l.cor,s,3,{teto:null,copa:false});agua(x,z,yaw,[[-w/2-.3,h-.05,p/2+.4],[w/2+.3,h-.05,p/2+.4],[w/2+.3,h+.75,-p/2-.1],[-w/2-.3,h+.75,-p/2-.1]],c,t,s);agua(x,z,yaw,[[w/2,h,-p/2+.02],[-w/2,h,-p/2+.02],[-w/2,h+.72,-p/2+.02],[w/2,h+.72,-p/2+.02]],l.cor,7,s)
        solido(l,x,z,w,h,p)
      }else if(l.t===VAGA){
        // A car park: gravel, a low wall, and a hut by the way in.
        l.cor=0xd9d2c4;const L=C.paredes,co=Math.cos(yaw),si=Math.sin(yaw),t=cor(0xa79c8c);L.cabe(4,6);const q=L.n;for(const [a,b] of [[-w/2,p/2],[w/2,p/2],[w/2,-p/2],[-w/2,-p/2]])L.v(x+a*co+b*si,Y+.062,z-a*si+b*co,0,127,0,x+a*co+b*si,z-a*si+b*co,t,2,29,0,0,0);L.tri(q,q+1,q+2);L.tri(q,q+2,q+3)
        const f=p/2-.12;for(const [u,v] of [[-w/2,-w/2+1.2],[-w/2+5,w/2]])if(v-u>.3){const [X,Z]=em(l,(u+v)/2,f);caixa(X,Z,yaw,v-u,.18,0,1.1,[7,7,7,7],l.acento,s,3,{teto:0xe9e4d8,copa:false});ctx.solid(X,Y+.55,Z,v-u,1.1,.2,{yaw,tag:'prop',grip:false})}
        const [X,Z]=em(l,-w/2+6.3,p/2-1.6);caixa(X,Z,yaw,2.2,2.2,0,2.5,[5,5,7,7],0xf2c21f,s,3,{teto:0x8f8f8b});ctx.solid(X,Y+1.25,Z,2.2,2.5,2.2,{yaw})
      }
      if(l.lote.ids.length&&l.t!==FUNDO)inteiros.push(l.lote);else if(l.lote.ids.length)inteiros.push(l.lote)
    }
  }
  return {faz,lista}
}
