// The sling. On their feet, the web button throws a line to each side of the
// way ahead; the hero leans back against the two for as long as it is held,
// and is let go up and out over the street. At a run it is one quick pull.
import {Vector3} from 'three'
const CHEIO=.50,RAPIDO=.13,LONGE=46
const up=new Vector3(0,1,0)
export function estilingue(geo,feet,p,v){
  const de=new Vector3(),para=new Vector3(),q=new Vector3()
  const s={on:false,k:0,t:0,T:CHEIO,a:new Vector3(),b:new Vector3(),dir:new Vector3(),lado:new Vector3(),solto:9,vel:0,correndo:false}
  // Somewhere for a line to hold on that side: a front ahead and up, or, in
  // the open, the street itself.
  function prende(out,sinal){
    de.copy(p);de.y+=1.2
    for(const [az,el] of [[.62,.55],[.42,.42],[.9,.60],[.62,.26]]){
      const c=Math.cos(el);para.copy(s.dir).multiplyScalar(Math.cos(az)*c).addScaledVector(s.lado,sinal*Math.sin(az)*c).addScaledVector(up,Math.sin(el)).multiplyScalar(LONGE).add(de)
      const d=geo.cast(de,para,.05,false);if(d<LONGE-.2&&d>6){out.copy(para).sub(de).multiplyScalar(d/LONGE).add(de);return}
    }
    out.copy(p).addScaledVector(s.dir,8.2).addScaledVector(s.lado,sinal*3.6);out.y=(feet.below(out.x,p.y+2.2,out.z,6)?.y??p.y)+.03
  }
  return Object.assign(s,{
    comeca(heading,speed){
      s.dir.set(heading.x,0,heading.z).normalize();s.lado.set(s.dir.z,0,-s.dir.x);s.on=true;s.t=s.k=0;s.vel=speed;s.correndo=speed>6;s.T=s.correndo?RAPIDO:CHEIO
      prende(s.a,1);prende(s.b,-1)
    },
    // One tick of leaning on it: true when it is time to let go.
    puxa(dt,held,heading){
      s.t+=dt;s.k=s.correndo?1:Math.min(1,s.t/CHEIO)
      if(!s.correndo){
        // The way can still be turned a little, the lines stay where they hold.
        q.set(heading.x,0,heading.z).normalize();if(q.dot(s.dir)>.2)s.dir.lerp(q,1-Math.exp(-6*dt)).normalize()
        const r=-2.4*Math.exp(-s.t*9);v.x=s.dir.x*r;v.z=s.dir.z*r
      }
      return s.t>=s.T||!held&&s.t>=.12
    },
    solta(){s.on=false;s.solto=0;const k=s.correndo?.62:s.k;return {frente:s.correndo?Math.max(27,s.vel+13):22+16*k,alto:15+10*k}},
    passa(dt){s.solto+=dt},cancela(){s.on=false;s.solto=9}
  })
}
