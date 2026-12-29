// What is solid in a map, and how one walks, jumps and is stopped by it: the
// same for whoever plays here, for the bots and for a paintball. Boxes along
// the axes and slopes; no three.js, so that the tests run it as it is.
const {min,max,abs,floor,hypot,sqrt,sign}=Math
export const LARGO=.32,ALTO=1.78,BAIXO=1.22,DEGRAU=.52,GRAV=20,PULO=7.54
// In the air, how much higher than the feet an edge may be and still be stepped on.
const AGARRA=.13
const C=2 // metres to a square of the grid

export function mundo({solidos,rampas=[],x:LX,z:LZ}){
  const S=solidos,n=S.length/8,NX=Math.ceil(LX/C)+2,NZ=Math.ceil(LZ/C)+2,cel=Array.from({length:NX*NZ},()=>[]),rcel=Array.from({length:NX*NZ},()=>[])
  const ix=x=>max(0,min(NX-1,floor(x/C)+1)),iz=z=>max(0,min(NZ-1,floor(z/C)+1))
  const poe=(L,x0,z0,x1,z1,i)=>{for(let b=iz(z0);b<=iz(z1);b++)for(let a=ix(x0);a<=ix(x1);a++)L[b*NX+a].push(i)}
  for(let i=0;i<n;i++)poe(cel,S[8*i],S[8*i+2],S[8*i+3],S[8*i+5],i)
  const R=rampas.map(([x0,z0,x1,z1,y0,y1,para,m])=>({x0,z0,x1,z1,y0,y1,para,m,
    // how high it is at a place, taken to its nearest edge outside of it
    h(x,z){const X=max(x0,min(x1,x)),Z=max(z0,min(z1,z)),t=para==='l'?(X-x0)/(x1-x0):para==='o'?(x1-X)/(x1-x0):para==='s'?(Z-z0)/(z1-z0):(z1-Z)/(z1-z0);return y0+(y1-y0)*t}}))
  R.forEach((r,i)=>poe(rcel,r.x0,r.z0,r.x1,r.z1,i))
  const marca=new Int32Array(n+R.length);let vez=0
  // Every solid that a standing box touches: f(i) true ends it.
  function toca(x0,z0,x1,z1,f){
    vez++;for(let b=iz(z0);b<=iz(z1);b++)for(let a=ix(x0);a<=ix(x1);a++)for(const i of cel[b*NX+a])if(marca[i]!==vez){marca[i]=vez;if(S[8*i]<x1&&S[8*i+3]>x0&&S[8*i+2]<z1&&S[8*i+5]>z0&&f(i))return true}
    return false
  }
  function rampasEm(x0,z0,x1,z1,f){vez++;for(let b=iz(z0);b<=iz(z1);b++)for(let a=ix(x0);a<=ix(x1);a++)for(const i of rcel[b*NX+a])if(marca[n+i]!==vez){marca[n+i]=vez;const r=R[i];if(r.x0<x1&&r.x1>x0&&r.z0<z1&&r.z1>z0&&f(r))return true}return false}
  // The highest point of a slope under a box.
  const alturaR=(r,x,z,l)=>r.para==='l'?r.h(x+l,z):r.para==='o'?r.h(x-l,z):r.para==='s'?r.h(x,z+l):r.h(x,z-l)
  // Whether a body of height h fits with its feet at y.
  function livre(x,y,z,h=ALTO,l=LARGO){
    if(x<l||z<l||x>LX-l||z>LZ-l)return false
    return !toca(x-l,z-l,x+l,z+l,i=>S[8*i+1]<y+h-.001&&S[8*i+4]>y+.001)&&!rampasEm(x-l,z-l,x+l,z+l,r=>alturaR(r,x,z,l)>y+.12&&min(r.y0,r.y1)<y+h)
  }
  // The floor under a body: the highest at or below `ate`. {y, m: material}
  const piso={y:-1e9,m:0,rampa:null}
  function chao(x,z,ate,l=LARGO){
    piso.y=-1e9;piso.rampa=null
    toca(x-l,z-l,x+l,z+l,i=>{const t=S[8*i+4];if(t<=ate&&t>piso.y){piso.y=t;piso.m=S[8*i+6]}})
    rampasEm(x-l,z-l,x+l,z+l,r=>{const t=r.h(x,z);if(t<=ate+.02&&t>piso.y){piso.y=t;piso.m=r.m;piso.rampa=r}})
    return piso
  }
  // The lowest thing over a head at `y`.
  const teto=(x,y,z,l=LARGO)=>{let t=1e9;toca(x-l,z-l,x+l,z+l,i=>{const b=S[8*i+1];if(b>=y-.001&&b<t)t=b});return t}

  // One step of a body: c {x,y,z,vx,vy,vz,h,solo}. dt small. Fills c.bateu, c.caiu.
  function anda(c,dt){
    const l=LARGO,h=c.h??ALTO;c.degrau=0
    if(!cabe(c.x,c.y,c.z,h,l))solta(c,h,l)
    for(const e of [0,1]){
      const d=(e?c.vz:c.vx)*dt;if(!d)continue
      const x=e?c.x:c.x+d,z=e?c.z+d:c.z
      if(cabe(x,c.y,z,h,l)){c.x=x;c.z=z;continue}
      // Up a step, if there is one and room over it.
      if(c.solo||c.vy<=0&&c.y-chao(c.x,c.z,c.y+.02).y<.1){const p=chao(x,z,c.y+DEGRAU);if(p.y>c.y+.001&&cabe(x,p.y,z,h,l)&&teto(c.x,c.y+h-.01,c.z)>=p.y+h){c.degrau+=p.y-c.y;c.y=p.y;c.x=x;c.z=z;continue}}
      // Over the edge of a crate that a jump all but cleared.
      else if(c.vy<2.6){const p=chao(x,z,c.y+AGARRA);if(p.y>c.y+.001&&cabe(x,p.y,z,h,l)&&teto(c.x,c.y+h-.01,c.z)>=p.y+h){c.degrau+=p.y-c.y;c.y=p.y;c.vy=0;c.x=x;c.z=z;continue}}
      // As far as it goes, then no farther.
      let a=0,b=1;for(let i=0;i<5;i++){const m=(a+b)/2;if(cabe(e?c.x:c.x+d*m,c.y,e?c.z+d*m:c.z,h,l))a=m;else b=m}
      if(e){c.z+=d*a;c.vz=0}else{c.x+=d*a;c.vx=0}
    }
    c.vy-=GRAV*dt;let y=c.y+c.vy*dt;const p=chao(c.x,c.z,max(c.y,y)+(c.solo?.3:.05)),py=p.y,pm=p.m,rampa=p.rampa
    if(c.vy>0){const t=teto(c.x,c.y+h-.02,c.z);if(y+h>t){y=max(c.y,t-h-.001);c.vy=0}}
    if(c.vy<=0&&(y<=py+.001||c.solo&&y-py<(rampa?.42:.34)&&py>-1e8)){c.caiu=c.solo?0:-c.vy;c.y=py;c.vy=0;c.solo=true;c.pisa=pm}
    else{c.y=y;c.solo=false;c.caiu=0;if(c.y<-30){c.y=5;c.vy=0}}
    return c
  }
  // Whoever is within something, by a push or from afar, is let out by the shortest way.
  function solta(c,h,l){for(const d of [.01,.03,.06,.12,.2,.32,.5])for(let i=0;i<8;i++){const a=i*Math.PI/4,x=c.x+d*Math.sin(a),z=c.z+d*Math.cos(a);if(cabe(x,c.y,z,h,l)){c.x=x;c.z=z;return}}for(const d of [.1,.3,.6])if(cabe(c.x,c.y+d,c.z,h,l)){c.y+=d;return}}
  // As livre, but one may stand on a slope and against its foot.
  function cabe(x,y,z,h,l){
    if(x<l||z<l||x>LX-l||z>LZ-l)return false
    if(toca(x-l,z-l,x+l,z+l,i=>S[8*i+1]<y+h-.001&&S[8*i+4]>y+.012))return false
    return !rampasEm(x-l,z-l,x+l,z+l,r=>r.h(x,z)>y+.3&&min(r.y0,r.y1)<y+h)
  }

  // The first thing on a line from o along d (unit): {t, nx,ny,nz, m} or null.
  // `tudo`: also what lets shots through.
  const H={t:0,nx:0,ny:0,nz:0,m:0,s:-1}
  function raio(ox,oy,oz,dx,dy,dz,ate=200,tudo=false){
    let melhor=ate,eixo=-1,qual=-1,ramp=null
    const ex=dx?1/dx:1e30,ey=dy?1/dy:1e30,ez=dz?1/dz:1e30
    const testa=i=>{if(!tudo&&!S[8*i+7])return;const a=(S[8*i]-ox)*ex,b=(S[8*i+3]-ox)*ex,c=(S[8*i+1]-oy)*ey,d=(S[8*i+4]-oy)*ey,e=(S[8*i+2]-oz)*ez,f=(S[8*i+5]-oz)*ez,x=min(a,b),y=min(c,d),z=min(e,f),t0=max(x,y,z),t1=min(max(a,b),max(c,d),max(e,f));if(t1<0||t0>t1||t0>=melhor||t0<0)return;melhor=t0;qual=i;eixo=t0===x?0:t0===y?1:2;ramp=null}
    const testaR=i=>{ // a wedge: five planes
      const r=R[i],k=(r.y1-r.y0),sx=r.para==='l'?k/(r.x1-r.x0):r.para==='o'?-k/(r.x1-r.x0):0,sz=r.para==='s'?k/(r.z1-r.z0):r.para==='n'?-k/(r.z1-r.z0):0,c0=r.h(r.x0,r.z0)-sx*r.x0-sz*r.z0
      let a=0,b=melhor,nx=0,ny=0,nz=0;const corta=(px,py,pz,q)=>{const v=px*dx+py*dy+pz*dz,w=q-(px*ox+py*oy+pz*oz);if(abs(v)<1e-9){if(w<0)b=-1;return}const t=w/v;if(v<0){if(t>a){a=t;nx=px;ny=py;nz=pz}}else if(t<b)b=t}
      corta(1,0,0,r.x1);corta(-1,0,0,-r.x0);corta(0,0,1,r.z1);corta(0,0,-1,-r.z0);corta(0,-1,0,-min(r.y0,r.y1)+.01);corta(-sx,1,-sz,c0)
      if(a<=b&&a>0&&a<melhor){melhor=a;qual=-1;ramp=r;const m=hypot(nx,ny,nz);H.nx=nx/m;H.ny=ny/m;H.nz=nz/m}
    }
    vez++;let i=floor(ox/C)+1,j=floor(oz/C)+1;const si=dx>0?1:-1,sj=dz>0?1:-1;let tx=dx?((i-1+(dx>0?1:0))*C-ox)*ex:1e30,tz=dz?((j-1+(dz>0?1:0))*C-oz)*ez:1e30,t=0;const gx=abs(C*ex),gz=abs(C*ez)
    for(let k=0;k<200&&t<melhor;k++){
      if(i>=0&&j>=0&&i<NX&&j<NZ){for(const q of cel[j*NX+i])if(marca[q]!==vez){marca[q]=vez;testa(q)}for(const q of rcel[j*NX+i])if(marca[n+q]!==vez){marca[n+q]=vez;testaR(q)}}
      else if((i<0&&si<0)||(j<0&&sj<0)||(i>=NX&&si>0)||(j>=NZ&&sj>0))break
      if(tx<tz){t=tx;tx+=gx;i+=si}else{t=tz;tz+=gz;j+=sj}
    }
    if(melhor>=ate)return null
    H.t=melhor;H.s=qual;H.m=ramp?ramp.m:S[8*qual+6];if(!ramp){H.nx=eixo===0?-sign(dx):0;H.ny=eixo===1?-sign(dy):0;H.nz=eixo===2?-sign(dz):0}
    return H
  }
  const ve=(ax,ay,az,bx,by,bz)=>{const dx=bx-ax,dy=by-ay,dz=bz-az,l=hypot(dx,dy,dz);return l<.01||!raio(ax,ay,az,dx/l,dy/l,dz/l,l-.02)}
  return {livre,cabe,chao,teto,anda,raio,ve,n,LX,LZ,rampas:R}
}

// Towards the wished way on the ground, and a little of it in the air: how
// a body's speed answers to who moves it. q {x,z: wished, unit or less}.
export function impulso(c,q,vel,dt){
  if(c.solo){
    const v=hypot(c.vx,c.vz);if(v>.01){const k=max(0,v-max(v,1.6)*7.5*dt)/v;c.vx*=k;c.vz*=k}
  }
  const a=(c.solo?11:2.2)*vel*dt,l=hypot(q.x,q.z);if(l<.001)return
  const ux=q.x/l,uz=q.z/l,quer=vel*min(1,l)*(c.solo?1:.35),tem=c.vx*ux+c.vz*uz,mais=min(a,quer-tem);if(mais>0){c.vx+=ux*mais;c.vz+=uz*mais}
  if(c.solo){const v=hypot(c.vx,c.vz);if(v>vel){c.vx*=vel/v;c.vz*=vel/v}}
}
export {sqrt}
