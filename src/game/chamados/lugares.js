// Where a call can come from. The cities were not drawn with any of this in
// mind, so a place is looked for: a car at the kerb says there is a street
// here; a wall across the pavement from it, that there is a building; and the
// wall is felt all over for where a balcony would hang clear.
import * as T from 'three'
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{abs,hypot,sin,cos,min,max,floor,round,random,PI}=Math,RUA=-19.2

export function lugares(ctx,motor){
  const geo=motor.geo,a=V(),b=V(),c=V(),near=[]
  const usados=[]   // where the last ones were
  function proibido(x,z,folga=0){
    for(const [X,Z,r] of ctx.guarda??[])if((x-X)**2+(z-Z)**2<(r+folga)**2)return true
    for(const p of ctx.portals?.list??[])if(hypot(x-p.at[0],z-p.at[2])<26+folga)return true
    for(const p of ctx.chefes??[])if(hypot(x-p.at[0],z-p.at[2])<(p.raio??20)+22+folga)return true
    for(const [eixo,lim,s] of ctx.edges??[])if(((eixo==='x'?x:z)-lim)*s<34)return true
    if(ctx.waterAt?.(x,z))return true
    return false
  }
  // The wall a ray meets: which solid, and the way out of it.
  function parede(o,dx,dz,longe){
    b.set(o.x+dx*longe,o.y,o.z+dz*longe);const l=geo.cast(o,b,.05,false);if(l>=longe-.02)return null
    c.set(o.x+dx*(l+.35),o.y,o.z+dz*(l+.35));let s=null
    for(const q of geo.query(c.x,c.z,c.x,c.z,near,c.y-.2,c.y+.2))if(q.player&&!q.dynamic&&q.tag==='building'&&!q.r&&geo.overlap(q,c.x,c.z,.12)&&(!s||q.maxY>s.maxY))s=q
    if(!s)return null
    // Which of its four sides that was.
    let n=null,best=.965,w=0,f=0;for(const [nx,nz,W,F] of [[s.sin,s.cos,s.w,s.d],[-s.sin,-s.cos,s.w,s.d],[s.cos,-s.sin,s.d,s.w],[-s.cos,s.sin,s.d,s.w]]){const k=-(nx*dx+nz*dz);if(k>best){best=k;n=[nx,nz];w=W;f=F}}
    return n&&{s,n,w,f,l}
  }
  const chao=(x,z,y=RUA+2.2)=>motor.below(x,y,z,3.2)
  const firme=(x,z,folga=.36)=>{const u=chao(x,z);if(!u||u.s?.dynamic||abs(u.y-RUA)>.75||!motor.clear(x,u.y+.04,z))return null;return u.y}
  // Open to the sky: no awning, no shelter, no stall over it.
  const aberto=(x,z)=>{const y=firme(x,z);if(y==null)return null;const u=motor.below(x,RUA+15,z,18);return u&&u.y>y+.6?null:y}
  // One stopping place at a kerb looked at: a parked car's, or in a lane of a
  // city with none: {i} or {f, s}. A place, or nothing.
  function olha(o,{alto,largura}){
    const cars=ctx.cars,i=o.i??-1;if(i>=0&&cars.junk?.has(i))return null
    const carro=i>=0?cars.at(i,V()).clone():V(o.x,RUA,o.z),h=i>=0?cars.heading(i):o.yaw;if(!Number.isFinite(carro.x)||abs(carro.y-RUA)>1.5||proibido(carro.x,carro.z))return null
    for(const lado of random()<.5?[1,-1]:[-1,1]){
      const dx=cos(h)*lado,dz=-sin(h)*lado;a.set(carro.x+dx*1.2,RUA+3.1,carro.z+dz*1.2)
      const P=parede(a.clone(),dx,dz,12);if(!P)continue
      const D=P.l+1.2,topo=P.s.maxY-RUA;if(D<3.0||topo<alto[0]||topo>alto[1]||P.w<largura)continue
      // The street is on the other side: it is no yard.
      a.set(carro.x-dx*1.2,RUA+1.4,carro.z-dz*1.2);b.set(carro.x-dx*8,RUA+1.4,carro.z-dz*8);if(geo.cast(a,b,.2,false)<6.4)continue
      const [nx,nz]=P.n,s=P.s,X=s.x+nx*P.f/2,Z=s.z+nz*P.f/2,ux=-nz,uz=nx   // along the wall
      const u0=(carro.x-X)*ux+(carro.z-Z)*uz
      if(abs(u0)>P.w/2+1)continue
      return {x:X,z:Z,n:V(nx,0,nz),u:V(ux,0,uz),w:P.w,topo:s.maxY,fundo:D,carro:{i,p:carro,yaw:h,f:o.f,s:o.s},lote:s.lote,s,u0}
    }
    return null
  }
  // Points of the front where a balcony hangs clear and the wall is behind it.
  function vagas(F,{de=5.4,ate=40,passo=3.05,cada=2.9}={}){
    const r=[],n=max(1,floor((F.w-2.2)/cada)),teto=min(F.topo-RUA-3.4,ate)
    // The boards and screens on this wall: not over those.
    const tapado=(ctx.tapado??[]).filter(t=>t.nx*F.n.x+t.nz*F.n.z>.9&&abs((t.x-F.x)*F.n.x+(t.z-F.z)*F.n.z)<1.6&&abs((t.x-F.x)*F.u.x+(t.z-F.z)*F.u.z)<F.w/2+t.w).map(t=>[(t.x-F.x)*F.u.x+(t.z-F.z)*F.u.z,t.y,t.w,t.h])
    for(let y=de;y<teto;y+=passo)for(let k=0;k<n;k++){
      const u=(k-(n-1)/2)*cada,x=F.x+F.u.x*u,z=F.z+F.u.z*u,Y=RUA+y
      if(tapado.some(([tu,ty,w,h])=>abs(tu-u)<w+1.35&&Y+3.2>ty-h&&Y-.7<ty+h))continue
      let ok=true;for(const [du,dy] of [[-1.1,.3],[1.1,.3],[0,1.5],[-1.1,2.5],[1.1,2.5]]){a.set(x+F.u.x*du+F.n.x*2.4,Y+dy,z+F.u.z*du+F.n.z*2.4);b.set(a.x-F.n.x*3,a.y,a.z-F.n.z*3);const l=geo.cast(a,b,.04,false);if(abs(l-2.4)>.22){ok=false;break}}
      if(ok&&motor.clear(x+F.n.x*.75,Y+.02,z+F.n.z*.75))r.push({u,y:Y,x,z,k,andar:round((y-de)/passo)})
    }
    return r
  }
  // Whether the wall is flat and bare behind a board there: its middle `u`
  // along and `y` up, `w` and `h` half its size.
  function lisa(F,u,y,w,h){
    if((ctx.tapado??[]).some(t=>t.nx*F.n.x+t.nz*F.n.z>.9&&abs((t.x-F.x)*F.n.x+(t.z-F.z)*F.n.z)<1.6&&abs((t.x-F.x)*F.u.x+(t.z-F.z)*F.u.z-u)<w+t.w&&abs(t.y-RUA-y)<h+t.h))return false
    for(const du of [-w,-w/2,0,w/2,w])for(const dy of [-h,h]){a.set(F.x+F.u.x*(u+du)+F.n.x*2.4,RUA+y+dy,F.z+F.u.z*(u+du)+F.n.z*2.4);b.set(a.x-F.n.x*3,a.y,a.z-F.n.z*3);if(abs(geo.cast(a,b,.04,false)-2.4)>.18)return false}
    return true
  }
  // Ground in front of it: `u` along, `d` out from the wall.
  const frente=(F,u,d)=>[F.x+F.u.x*u+F.n.x*d,F.z+F.u.z*u+F.n.z*d]
  // Looks at a few cars each time it is asked, until there is a place or none
  // are left. `serve(F)` has the last word and may add to it.
  function procura({de=70,ate=210,alto=[9,60],largura=9,serve=F=>F,centro=null,tentativas=420}={}){
    const cars=ctx.cars;if(!cars)return {passo:()=>null,fim:true}
    const q=(centro??motor.position).clone?.()??V(...(centro??[])),lista=[],n=cars.count(),m=cars.moving?.()??0,p=V()
    const nota=d=>abs(d-(de+(ate-de)*.35))+random()*60
    for(let i=m;i<n;i++){cars.at(i,p);const d=hypot(p.x-q.x,p.z-q.z);if(d>de&&d<ate)lista.push([{i},nota(d)])}
    // No cars along the kerbs here: in a lane, then, well away from its ends.
    if(lista.length<30)for(const f of ctx.rede?.F??[]){
      if(f.lig||f.volta||f.bus||f.len<30)continue
      for(let s=14;s<f.len-13;s+=9){let k=1;while(k<f.c.length-1&&f.c[k]<s)k++;const u=(s-f.c[k-1])/max(.01,f.c[k]-f.c[k-1]),x0=f.p[2*k-2],z0=f.p[2*k-1],x=x0+(f.p[2*k]-x0)*u,z=z0+(f.p[2*k+1]-z0)*u,d=hypot(x-q.x,z-q.z);if(d>de&&d<ate)lista.push([{f,s,x,z,yaw:Math.atan2(f.p[2*k]-x0,f.p[2*k+1]-z0)},nota(d)])}
    }
    lista.sort((x,y)=>x[1]-y[1]);lista.length=min(lista.length,tentativas);let i=0
    const o={fim:false,get total(){return lista.length},passo(quantos=6){
      for(let k=0;k<quantos;k++){
        if(i>=lista.length){o.fim=true;return null}
        const F=olha(lista[i++][0],{alto,largura});if(!F||usados.some(e=>hypot(e[0]-F.x,e[1]-F.z)<30))continue
        const r=serve(F);if(r){usados.push([F.x,F.z]);if(usados.length>7)usados.shift();o.fim=true;return r}
      }
      return null
    }}
    return o
  }
  // The edge of the roof over that front: where a cat would be.
  function beira(F,u=0){
    for(const d of [-.7,-1.1,-1.6]){const [x,z]=frente(F,u,d),k=motor.below(x,F.topo+3,z,4.5);if(k&&k.y>RUA+3&&motor.clear(x,k.y+.05,z))return V(x,k.y,z)}
    return null
  }
  void PI
  return {procura,vagas,lisa,frente,firme,aberto,chao,beira,proibido,parede,olha,RUA,esquece(){usados.length=0}}
}
