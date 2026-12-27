// The paint on Goiânia's roads: lines, crossings, and where to stop. Each is
// one strip, drawn by the metre in cidade/fachadas.js.
import {Lote,funda3} from '../cidade/predios.js'

export function pinturas(ctx,d,{Y,mat,ladrilho=520}){
  const K=1/d.k,N=d.mt.length,L=new Map(),asfalto=funda3(0x45464c)
  for(let i=0;i<N;i++){
    const t=d.mt[i],x0=d.mx[4*i]*K,z0=d.mx[4*i+1]*K,x1=d.mx[4*i+2]*K,z1=d.mx[4*i+3]*K,w=d.mw[i]/50,l=Math.hypot(x1-x0,z1-z0);if(l<.3)continue
    const k=Math.floor(x0/ladrilho)+','+Math.floor(z0/ladrilho);if(!L.has(k))L.set(k,new Lote(4096));const C=L.get(k),ux=(x1-x0)/l,uz=(z1-z0)/l,a=w/2,h=Y+(t===4||t===5?.016:.013)
    C.cabe(4,6);const b=C.n
    for(const [s,o] of [[0,-a],[l,-a],[l,a],[0,a]])C.v(x0+ux*s-uz*o,h,z0+uz*s+ux*o,0,127,0,s,o,asfalto,12,35+(t===2?2:t===3?3:t===4?4:t===5?5:t),0,0,0)
    // Drawn from above.
    C.tri(b,b+2,b+1);C.tri(b,b+3,b+2)
  }
  for(const C of L.values()){const m=C.mesh(mat,'Pintura do chão',{sombra:false});if(m)ctx.scene.add(m)}
}
