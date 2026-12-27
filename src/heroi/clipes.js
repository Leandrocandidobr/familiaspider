// The movements (scripts/herois/clipes.py): each a run of poses at thirty a
// second, for the skeleton in ossos.js.
import {N,nova} from './ossos.js'
export function abre(b){
  const v=new DataView(b),h=v.getUint32(0,true),cab=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,h))),base=4+h,todos=new Map()
  for(const c of cab.clipes){
    const at=base+c.o,ler=(o,n)=>new Int16Array(b.slice(o,o+2*n)),m=c.v.length
    todos.set(c.n,{nome:c.n,quadros:c.q,dura:(c.q-1)/cab.fps,fps:cab.fps,fixo:ler(at,4*N),mexe:c.v,q:ler(at+8*N,4*m*c.q),p:ler(at+8*N+8*m*c.q,3*c.q)})
  }
  return todos
}
// The pose of a clip at a time, over `out`. `quadril`: how high the hips are.
export function amostra(c,t,out,quadril=1,laco=true){
  const n=c.quadros-1;let f=t*c.fps;if(laco){f=n?((f%n)+n)%n:0}else f=Math.max(0,Math.min(n,f))
  const i=Math.min(n,Math.floor(f)),j=Math.min(n,i+1),s=f-i,q=out.q,F=c.fixo,K=1/32767
  for(let k=0;k<4*N;k++)q[k]=F[k]*K
  const m=c.mexe.length,a=4*m*i,b=4*m*j
  for(let k=0;k<m;k++){
    const o=4*c.mexe[k],x=a+4*k,y=b+4*k,Q=c.q,d=Q[x]*Q[y]+Q[x+1]*Q[y+1]+Q[x+2]*Q[y+2]+Q[x+3]*Q[y+3]<0?-s:s,e=1-s
    const X=Q[x]*e+Q[y]*d,Y=Q[x+1]*e+Q[y+1]*d,Z=Q[x+2]*e+Q[y+2]*d,W=Q[x+3]*e+Q[y+3]*d,l=1/(Math.hypot(X,Y,Z,W)||1);q[o]=X*l;q[o+1]=Y*l;q[o+2]=Z*l;q[o+3]=W*l
  }
  for(let k=0;k<3;k++)out.p[k]=(c.p[3*i+k]*(1-s)+c.p[3*j+k]*s)/16000*quadril
  return out
}
export {nova}
