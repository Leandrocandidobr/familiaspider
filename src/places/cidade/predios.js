// A real city's buildings, its ground and what is seen past its edge, out of
// its file (arquivo.js): meshes by the square of ground, and the solids.
import {forra,planos} from './forro.js'
import * as T from 'three'
import {fachadas} from './fachadas.js'

// Colours are picked as seen; the wash takes them deeper.
const funda=v=>Math.round(255*.93*(v/255)**1.75)
export const funda3=c=>[funda(c>>16&255),funda(c>>8&255),funda(c&255)]

// Arrays that grow.
export class Lote{
  constructor(n=4096){this.n=this.m=0;this.pos=new Float32Array(3*n);this.nor=new Int8Array(3*n);this.uv=new Float32Array(2*n);this.cor=new Uint8Array(3*n);this.sur=new Uint8Array(3*n);this.lug=new Float32Array(4*n);this.idx=new Uint32Array(6*n)}
  cabe(v,i){
    const dobra=(a,q)=>{const b=new a.constructor(Math.max(q,a.length*2));b.set(a);return b}
    if(3*(this.n+v)>this.pos.length){const q=this.n+v;this.pos=dobra(this.pos,3*q);const n=this.pos.length/3;for(const [k,s] of [['nor',3],['uv',2],['cor',3],['sur',3],['lug',4]]){const b=new this[k].constructor(s*n);b.set(this[k]);this[k]=b}}
    if(this.m+i>this.idx.length)this.idx=dobra(this.idx,this.m+i)
  }
  v(x,y,z,nx,ny,nz,u,w,c,kind,a,b,d,e){
    const i=this.n++,p=3*i;this.pos[p]=x;this.pos[p+1]=y;this.pos[p+2]=z;this.nor[p]=nx;this.nor[p+1]=ny;this.nor[p+2]=nz;this.uv[2*i]=u;this.uv[2*i+1]=w
    this.cor[p]=c[0];this.cor[p+1]=c[1];this.cor[p+2]=c[2];this.sur[p]=kind;this.sur[p+2]=1;const q=4*i;this.lug[q]=a;this.lug[q+1]=b;this.lug[q+2]=d;this.lug[q+3]=e;return i
  }
  tri(a,b,c){this.idx[this.m++]=a;this.idx[this.m++]=b;this.idx[this.m++]=c}
  mesh(mat,nome,{sombra=true}={}){
    if(!this.m)return null
    const g=new T.BufferGeometry(),n=this.n,put=(k,a,s,norm)=>g.setAttribute(k,new T.BufferAttribute(a.slice(0,s*n),s,norm))
    put('position',this.pos,3);put('normal',this.nor,3,true);put('uv',this.uv,2);put('color',this.cor,3,true);put('surface',this.sur,3);put('place',this.lug,4)
    g.setIndex(new T.BufferAttribute(n<65536?new Uint16Array(this.idx.subarray(0,this.m)):this.idx.slice(0,this.m),1));g.computeBoundingSphere()
    const m=new T.Mesh(g,mat);m.name=nome;m.castShadow=sombra;m.receiveShadow=true;m.matrixAutoUpdate=false;return m
  }
}

// asphalt, pavement, island, green, water, sports court, tactile, white, yellow
const CAMADAS=[[0x45464c,12,.0,20],[0xc4bcae,2,.055,21],[0xb9b4a4,2,.06,22],[0x5f8a40,10,.03,23],[0x3f8496,0,.02,24],[0xb07a52,13,.03,25],[0xe8c02c,3,.075,26],[0xf1efe8,3,.016,27],[0xf2b820,3,.018,28]]
// `mais`: what else stands there, told by its own maker: ({celula, lotes}).
// `terra`: the land under it all, [reach, height, colour]; `base`: the road,
// where it is one sheet, [x0, z0, x1, z1].
export function predios(ctx,d,{Y,fora=()=>false,perto=260,lado=170,camadas=CAMADAS,brasil=false,mais,terra=[[3200,-.16,0x8d8f8c],[660,-.035,0xa9a39a]],base,meio=0xe9e4d8,ladrilho=1e9,pisa=null}){
  const mat=fachadas(ctx,{brasil}),K=1/d.k,cel=new Map(),celula=(x,z)=>{const k=Math.floor(x/lado)+','+Math.floor(z/lado);if(!cel.has(k))cel.set(k,{paredes:new Lote(16384),frisos:new Lote(4096)});return cel.get(k)}
  const lotes=ctx.lotes=[],COPA=funda3(0xf2efe6)
  let f=0,v=0,u=0,t=0,s=0
  for(let p=0;p<d.pns.length;p++){
    const x=d.px[2*p]*K,z=d.px[2*p+1]*K,yaw=-d.pyaw[p]/1e4,cor=funda3(d.pcor[7*p]<<16|d.pcor[7*p+1]<<8|d.pcor[7*p+2]),teto=funda3(d.pcor[7*p+3]<<16|d.pcor[7*p+4]<<8|d.pcor[7*p+5]),semente=d.pcor[7*p+6]/255,sai=fora(x,z,p),c=celula(x,z),L=c.paredes,F=c.frisos
    const lajes=sai?null:planos()
    for(const fim=f+d.pnf[p];f<fim;f++){
      const nv=d.fnv[f],nt=d.fnt[f],tipo=d.ftipo[f],nx=d.fn[3*f],ny=d.fn[3*f+1],nz=d.fn[3*f+2],top=d.ftop[f]*K,andar=d.flar[f]/20,telha=tipo===16
      if(sai){v+=nv;t+=3*nt;if(!telha)u+=nv;continue}
      L.cabe(nv,3*nt);const b=L.n
      for(let i=0;i<nv;i++){const X=d.fv[3*(v+i)]*K,H=d.fv[3*(v+i)+1]*K,Z=d.fv[3*(v+i)+2]*K;L.v(X,Y+H-(H<=0?.2:0),Z,nx,ny,nz,telha?X:d.fu[u+i]/256,telha?Z:H,telha?teto:cor,telha?7:3,tipo,semente,top,andar)}
      for(let i=0;i<3*nt;i+=3)L.tri(b+d.fi[t+i],b+d.fi[t+i+1],b+d.fi[t+i+2])
      if(ny>50)for(let i=0;i<3*nt;i+=3){const q=[0,1,2].flatMap(k=>{const o=3*(v+d.fi[t+i+k]);return [d.fv[o]*K,Y+d.fv[o+1]*K,d.fv[o+2]*K]});if(q[1]>Y+1.2)lajes.poe(nx,ny,nz,...q)}
      // Its coping, along the top edge.
      if(!telha&&tipo!==7&&tipo!==15&&top>2.5)for(let i=0;i<nv;i++){
        const j=(i+1)%nv,h0=d.fv[3*(v+i)+1]*K,h1=d.fv[3*(v+j)+1]*K;if(h0<top-.04||h1<top-.04)continue
        const x0=d.fv[3*(v+i)]*K,z0=d.fv[3*(v+i)+2]*K,x1=d.fv[3*(v+j)]*K,z1=d.fv[3*(v+j)+2]*K,l=Math.hypot(x1-x0,z1-z0);if(l<1.1)continue
        const ox=nx/127,oz=nz/127,e=.05,q=.20,y0=Y+top-.16,y1=Y+top+.20,k=l*.35;F.cabe(8,12)
        const a=F.v(x0+ox*e,y0,z0+oz*e,nx,0,nz,0,0,COPA,2,17,0,0,0);F.v(x1+ox*e,y0,z1+oz*e,nx,0,nz,k,0,COPA,2,17,0,0,0);F.v(x1+ox*e,y1,z1+oz*e,nx,0,nz,k,1,COPA,2,17,0,0,0);F.v(x0+ox*e,y1,z0+oz*e,nx,0,nz,0,1,COPA,2,17,0,0,0)
        F.v(x0+ox*e,y1,z0+oz*e,0,127,0,0,0,COPA,2,17,0,0,0);F.v(x1+ox*e,y1,z1+oz*e,0,127,0,k,0,COPA,2,17,0,0,0);F.v(x1-ox*q,y1,z1-oz*q,0,127,0,k,1,COPA,2,17,0,0,0);F.v(x0-ox*q,y1,z0-oz*q,0,127,0,0,1,COPA,2,17,0,0,0)
        F.tri(a,a+1,a+2);F.tri(a,a+2,a+3);F.tri(a+4,a+5,a+6);F.tri(a+4,a+6,a+7)
      }
      v+=nv;t+=3*nt;if(!telha)u+=nv
    }
    // What is felt of it, and its lot, for the day it comes down (game/quebra).
    const caixas=[],lote={id:'p'+p,x,z,w:d.pw[2*p]*K,d:d.pw[2*p+1]*K,yaw,h:d.ph[p]*K,fill:d.pf[p]/255,ids:[]}
    for(const fim=s+d.pns[p];s<fim;s++){
      if(sai)continue
      const h=d.sw[3*s+2]*K;lote.ids.push(ctx.shapes.length)
      ctx.solid(d.sx[2*s]*K,Y+h/2-.1,d.sx[2*s+1]*K,d.sw[3*s]*K,h+.2,d.sw[3*s+1]*K,{yaw});ctx.shapes.at(-1).lote=lote;caixas.push([d.sx[2*s]*K,d.sx[2*s+1]*K,d.sw[3*s]*K,d.sw[3*s+1]*K,yaw,Y+h])
    }
    // And whatever of its roof those few boxes leave out.
    if(lajes)for(const l of lajes.lista()){
      const postas=[];forra((...a)=>{lote.ids.push(ctx.shapes.length);ctx.solid(...a);ctx.shapes.at(-1).lote=lote;const o=a[6];if(!o.slope)postas.push([a[0],a[2],a[3],a[5],o.yaw,a[1]+a[4]/2])},l,{yaw,fundo:Y-.1,caixas})
      // Where the box under it is a hand or two lower than the roof that is
      // seen, the feet go on the roof.
      for(let t=0;t<l.length;t+=9){
        let falta=false
        for(const [a,b] of [[1/3,1/3],[.8,.1],[.1,.8],[.1,.1]]){
          const x=l[t]+(l[t+3]-l[t])*a+(l[t+6]-l[t])*b,y=l[t+1]+(l[t+4]-l[t+1])*a+(l[t+7]-l[t+1])*b,z=l[t+2]+(l[t+5]-l[t+2])*a+(l[t+8]-l[t+2])*b;let top=-1e9
          for(const [bx,bz,w,p,by,h] of caixas.concat(postas)){if(h<=top||h>y+.6)continue;const c=Math.cos(by),s=Math.sin(by);if(Math.abs((x-bx)*c-(z-bz)*s)<w/2&&Math.abs((x-bx)*s+(z-bz)*c)<p/2)top=h}
          if(top<y-.07&&!(top>y+.05)){falta=true;break}
        }
        if(falta&&Math.abs((l[t+3]-l[t])*(l[t+8]-l[t+2])-(l[t+6]-l[t])*(l[t+5]-l[t+2]))>1)ctx.laje([[l[t],l[t+1],l[t+2]],[l[t+3],l[t+4],l[t+5]],[l[t+6],l[t+7],l[t+8]]],{lote})
      }
    }
    if(!sai)lotes.push(lote)
  }
  mais?.({celula,lotes,COPA})
  const finos=[]
  for(const c of cel.values()){
    const m=c.paredes.mesh(mat,'Prédios');if(m)ctx.scene.add(m)
    const o=c.frisos.mesh(mat,'Frisos',{sombra:false});if(o){ctx.scene.add(o);const b=o.geometry.boundingSphere;finos.push([o,b.center,b.radius+perto])}
  }
  ctx.tick(()=>{const e=ctx.camera?.position;if(e)for(const [m,c,R] of finos)m.visible=c.distanceToSquared(e)<R*R})

  // --- The ground: everything painted or paved, in its layers ---------------
  const CAMADA=camadas.map(l=>l&&[funda3(l[0]),l[1],l[2],l[3]]),pisos=new Map(),piso=(x,z)=>{const k=Math.floor(x/ladrilho)+','+Math.floor(z/ladrilho);if(!pisos.has(k))pisos.set(k,new Lote(ladrilho>1e6?48000:8000));return pisos.get(k)}
  let gv=0,gi=0
  for(let i=0;i<d.gc.length;i++){
    const [cor,kind,alto,tipo]=CAMADA[d.gc[i]],n=d.gnv[i],m=3*d.gnt[i],chao=piso(d.gv[2*gv]*K,d.gv[2*gv+1]*K);chao.cabe(n,m);const b=chao.n
    for(let k=0;k<n;k++){const X=d.gv[2*(gv+k)]*K,Z=d.gv[2*(gv+k)+1]*K;chao.v(X,Y+alto,Z,0,127,0,X,Z,cor,kind,tipo,0,0,0)}
    // Drawn from above.
    // Not a sliver with no room in it: what is drawn of one has no colour.
    for(let k=0;k<m;k+=3){const a=d.gi[gi+k],q=d.gi[gi+k+1],c=d.gi[gi+k+2],A=2*(gv+a),B=2*(gv+q),C=2*(gv+c),s=(d.gv[B]-d.gv[A])*(d.gv[C+1]-d.gv[A+1])-(d.gv[B+1]-d.gv[A+1])*(d.gv[C]-d.gv[A]),e=Math.max((d.gv[B]-d.gv[A])**2+(d.gv[B+1]-d.gv[A+1])**2,(d.gv[C]-d.gv[A])**2+(d.gv[C+1]-d.gv[A+1])**2,(d.gv[C]-d.gv[B])**2+(d.gv[C+1]-d.gv[B+1])**2);if(Math.abs(s)<1e-3*e)continue;s>0?chao.tri(b+a,b+c,b+q):chao.tri(b+a,b+q,b+c)}
    gv+=n;gi+=m
  }
  const GUIA=funda3(meio)
  for(let i=0;i<d.meio.length;i+=4){
    // The kerb: a pale strip, and its face to the road.
    const x0=d.meio[i]*K,z0=d.meio[i+1]*K,x1=d.meio[i+2]*K,z1=d.meio[i+3]*K,l=Math.hypot(x1-x0,z1-z0)||1,nx=(z1-z0)/l,nz=-(x1-x0)/l,y0=Y-.02,y1=Y+.075,q=.17,chao=piso(x0,z0);chao.cabe(8,12)
    const a=chao.v(x0,y0,z0,127*nx,0,127*nz,0,0,GUIA,2,17,0,0,0);chao.v(x1,y0,z1,127*nx,0,127*nz,l,0,GUIA,2,17,0,0,0);chao.v(x1,y1,z1,127*nx,0,127*nz,l,1,GUIA,2,17,0,0,0);chao.v(x0,y1,z0,127*nx,0,127*nz,0,1,GUIA,2,17,0,0,0)
    chao.v(x0,y1,z0,0,127,0,0,0,GUIA,2,17,0,0,0);chao.v(x1,y1,z1,0,127,0,l,0,GUIA,2,17,0,0,0);chao.v(x1-nx*q,y1,z1-nz*q,0,127,0,l,1,GUIA,2,17,0,0,0);chao.v(x0-nx*q,y1,z0-nz*q,0,127,0,0,1,GUIA,2,17,0,0,0)
    chao.tri(a,a+1,a+2);chao.tri(a,a+2,a+3);chao.tri(a+4,a+5,a+6);chao.tri(a+4,a+6,a+7)
  }
  // The lots, and the land out to the haze.
  {const chao=piso(0,0),folha=(x0,z0,x1,z1,y,c,tipo)=>{chao.cabe(4,6);const a=chao.v(x0,Y+y,z1,0,127,0,x0,z1,c,tipo===20?12:2,tipo,0,0,0);chao.v(x1,Y+y,z1,0,127,0,x1,z1,c,tipo===20?12:2,tipo,0,0,0);chao.v(x1,Y+y,z0,0,127,0,x1,z0,c,tipo===20?12:2,tipo,0,0,0);chao.v(x0,Y+y,z0,0,127,0,x0,z0,c,tipo===20?12:2,tipo,0,0,0);chao.tri(a,a+1,a+2);chao.tri(a,a+2,a+3)}
    for(const [R,y,c] of terra)folha(-R,-R,R,R,y,funda3(c),29)
    if(base)folha(...base,0,CAMADA[0][0],20)}
  for(const chao of pisos.values()){const m=chao.mesh(mat,'Chão',{sombra:false});if(m)ctx.scene.add(m)}

  // --- Past the edge: each building as a box --------------------------------
  const longe=new Lote(48000),N=d.lyaw.length,KL=d.kl??20
  for(let i=0;i<N;i++){
    const x=d.lx[2*i]/KL,z=d.lx[2*i+1]/KL,w=d.lw[3*i]/KL/2,p=d.lw[3*i+1]/KL/2,h=d.lw[3*i+2]/KL,a=d.lyaw[i]/1e4,co=Math.cos(a),si=Math.sin(a),cor=funda3(d.lcor[4*i]<<16|d.lcor[4*i+1]<<8|d.lcor[4*i+2]),tipo=d.lcor[4*i+3],sem=(i*.618)%1
    const q=[[-w,-p],[w,-p],[w,p],[-w,p]].map(([u,v])=>[x+u*co-v*si,z+u*si+v*co]);longe.cabe(20,30)
    for(let k=0;k<4;k++){const A=q[k],B=q[(k+1)%4],l=Math.hypot(B[0]-A[0],B[1]-A[1]),nx=(B[1]-A[1])/l*127,nz=-(B[0]-A[0])/l*127,n=Math.max(1,Math.round(l/3.2)),b=longe.v(A[0],Y-.1,A[1],nx,0,nz,0,0,cor,3,tipo,sem,h,3.3);longe.v(B[0],Y-.1,B[1],nx,0,nz,n,0,cor,3,tipo,sem,h,3.3);longe.v(B[0],Y+h,B[1],nx,0,nz,n,h,cor,3,tipo,sem,h,3.3);longe.v(A[0],Y+h,A[1],nx,0,nz,0,h,cor,3,tipo,sem,h,3.3);longe.tri(b,b+2,b+1);longe.tri(b,b+3,b+2)}
    // Those within reach (`pisa`: [x0, z0, x1, z1]) are as solid as the rest.
    if(pisa&&x>pisa[0]-20&&x<pisa[2]+20&&z>pisa[1]-20&&z<pisa[3]+20){const lote={id:'h'+i,x,z,w:2*w,d:2*p,yaw:-a,h,fill:1,ids:[ctx.shapes.length]};ctx.solid(x,Y+h/2-.1,z,2*w,h+.2,2*p,{yaw:-a});ctx.shapes.at(-1).lote=lote;lotes.push(lote)}
    const b=longe.n;for(const [X,Z] of q)longe.v(X,Y+h,Z,0,127,0,X,Z,funda3([0xa3a5a4,0x8f9293,0xb9b7b0,0x8aa394][i%4]),7,16,sem,0,0);longe.tri(b,b+2,b+1);longe.tri(b,b+3,b+2)
  }
  {const m=longe.mesh(mat,'Horizonte',{sombra:false});if(m)ctx.scene.add(m)}
  return {mat,lotes,Lote,funda3}
}
