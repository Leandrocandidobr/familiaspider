// Floors that hold only whoever comes down on them: eaves, balconies, the
// awning over a door. A climber goes up past them, a rope and the view do not
// mind them, and nobody falls through one. Each is a flat convex shape in any
// slope (`pts`, its corners in the world, [x, y, z]); a stack of balconies is
// one entry, `n` floors `passo` apart, counted from the lowest.
import {prepare} from './geometry.js'

const CELL=12,cell=x=>Math.floor(x/CELL),{hypot,min,max,floor,abs,atan2}=Math
export function lajes(ctx){
  const lista=ctx.lajes?.[0]?.pts?ctx.lajes:[],grade=new Map(),feitas=[];let quantas=0
  function poe(o,solta=false){
    const id=quantas++
    const P=o.pts,N=P.length;let nx=0,ny=0,nz=0,x=0,y=0,z=0,A=0
    for(let i=0;i<N;i++){const p=P[i],q=P[(i+1)%N];nx+=(p[1]-q[1])*(p[2]+q[2]);ny+=(p[2]-q[2])*(p[0]+q[0]);nz+=(p[0]-q[0])*(p[1]+q[1]);x+=p[0]/N;y+=p[1]/N;z+=p[2]/N;A+=p[0]*q[2]-q[0]*p[2]}
    if(abs(ny)<1e-6)return null
    const gx=-nx/ny,gz=-nz/ny,g=hypot(gx,gz),s=A>0?1:-1,L=[]
    for(let i=0;i<N;i++){const p=P[i],q=P[(i+1)%N],a=(q[2]-p[2])*s,b=(p[0]-q[0])*s,l=hypot(a,b);if(l>1e-6)L.push(a/l,b/l,(a*p[0]+b*p[2])/l)}
    const xs=P.map(p=>p[0]),zs=P.map(p=>p[2]),f={L,gx,gz,y0:y-gx*x-gz*z,n:o.n??1,passo:o.passo??3,lote:o.lote,andares:[],x,y,z,g,yaw:g>1e-4?atan2(gx,gz):0,largo:2*max(max(...xs)-min(...xs),max(...zs)-min(...zs))+2,id}
    const i0=cell(min(...xs)-.4),i1=cell(max(...xs)+.4),j0=cell(min(...zs)-.4),j1=cell(max(...zs)+.4),em=[]
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*4096+i;let c=grade.get(k);if(!c)grade.set(k,c=[]);c.push(f);em.push(c)}
    // One put up for a while is taken away by this.
    if(solta)f.tira=()=>{for(const c of em){const i=c.indexOf(f);if(i>=0)c.splice(i,1)}}
    return f
  }
  for(const o of lista){const f=poe(o);if(f)feitas.push(f)}
  // The corners are not needed any more.
  ctx.lajes=feitas
  // What the body takes it for: a thin slab of the building's.
  const corpo=(f,k)=>f.andares[k]??(f.andares[k]=prepare({},{x:f.x,y:f.y+k*f.passo-.08,z:f.z,w:f.largo,h:.16,d:f.largo,yaw:f.yaw,slope:f.g>1e-4?f.g:0,tag:'building',grip:false,camera:false},-1000-1000*f.id-k,false))
  const sobre=(f,x,z,r)=>{const L=f.L;for(let i=0;i<L.length;i+=3)if(L[i]*x+L[i+1]*z>L[i+2]+r)return false;return true}
  const caiu=f=>f.lote&&ctx.caidos?.size&&ctx.caidos.has(f.lote.ids[0])
  // The highest one under (x, z) with its top between y0 and y1.
  function acha(x,z,y0,y1,r=.2){
    const c=grade.get(cell(z)*4096+cell(x));if(!c)return null
    let best=null,by=-Infinity,bk=0
    for(const f of c){
      let y=f.y0+f.gx*x+f.gz*z;if(y>y1)continue
      let k=0;if(f.n>1){k=min(f.n-1,floor((y1-y)/f.passo));y+=k*f.passo}
      if(y<y0||y<=by||!sobre(f,x,z,r)||caiu(f))continue
      best=f;by=y;bk=k
    }
    return best?{s:corpo(best,bk),y:by,vx:0,vz:0}:null
  }
  // Met on the way from a down to b, if any: where.
  function pousa(ax,ay,az,bx,by,bz,r=.2){
    if(by>=ay)return null
    const i0=cell(min(ax,bx)),i1=cell(max(ax,bx)),j0=cell(min(az,bz)),j1=cell(max(az,bz));let t0=2,best=null,bk=0
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const c=grade.get(j*4096+i);if(c)for(const f of c){
      const h=f.gx*ax+f.gz*az+f.y0,e=f.gx*bx+f.gz*bz+f.y0;let k=0;if(f.n>1){k=floor((ay-h+1e-4)/f.passo);if(k<0)continue;k=min(k,f.n-1)}
      const da=ay-h-k*f.passo,db=by-e-k*f.passo;if(da<-1e-4||db>0)continue
      const t=da-db>1e-9?max(0,da/(da-db)):0;if(t>=t0||!sobre(f,ax+(bx-ax)*t,az+(bz-az)*t,r)||caiu(f))continue
      t0=t;best=f;bk=k
    }}
    if(!best)return null
    let x=bx,z=bz;if(!sobre(best,x,z,r)){x=ax+(bx-ax)*t0;z=az+(bz-az)*t0}
    return {x,z,y:best.y0+best.gx*x+best.gz*z+bk*best.passo,s:corpo(best,bk),t:t0}
  }
  return {acha,pousa,feitas,poe:o=>poe(o,true)}
}
