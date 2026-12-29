// The sling. From the street, a tap of the web button at a front throws a line
// to each side of the way there, and one quick pull takes the hero up to it.
import {Vector3} from 'three'
const LONGE=46
const up=new Vector3(0,1,0)
export function estilingue(geo,feet,p){
  const de=new Vector3(),para=new Vector3()
  const s={k:1,a:new Vector3(),b:new Vector3(),dir:new Vector3(),lado:new Vector3(),solto:9,tiros:0}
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
    // Both lines out: how fast on, and how fast up, they pull. `passo`: how
    // fast they were going on foot.
    atira(dir,passo){
      s.dir.set(dir.x,0,dir.z).normalize();s.lado.set(s.dir.z,0,-s.dir.x);prende(s.a,1);prende(s.b,-1);s.solto=0;s.tiros++
      return {frente:Math.max(27,passo+13),alto:21.2}
    },
    passa(dt){s.solto+=dt},cancela(){s.solto=9}
  })
}
