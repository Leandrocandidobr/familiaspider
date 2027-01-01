// How a ship goes. It always flies ahead: the stick turns it, one button
// makes it go flat out and another holds it back. How fast is a matter of how far
// the nearest ground is, so that worlds millions of metres apart are a few
// breaths away, and every landing is a slow one.
import * as T from 'three'
const V=(...a)=>new T.Vector3(...a),{max,min,exp,abs,PI}=Math,clamp=(x,a,b)=>max(a,min(b,x)),X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1),TRAS=V(0,0,1)

export function pilotagem(){
  const p=V(),q=new T.Quaternion(),v=V(),frente=V(),direita=V(),cima=V(),w=V(),dq=new T.Quaternion()
  // `embalo`: how long the great drive has been on, for the far worlds.
  const e={p,q,v,rapido:0,vira:0,sobe:0,empurra:0,turbo:0,freio:0,pulso:0,rola:0,gas:1,alt:1e9,embalo:0,
    // What this ship does better or worse than the family's own (hangar.js): how fast, and how quick to turn.
    casco:{rapidez:1,giro:1}}
  // Its nose, as it is turned this moment.
  Object.defineProperty(e,'frente',{get:()=>frente.set(0,0,-1).applyQuaternion(q)})
  return Object.assign(e,{
    // `acima`: which way is up here, and how much it is minded (0 to 1);
    // `alt`: metres to the nearest ground, `fora`: which way is away from it,
    // `chega`: how much of what is left it may do in a second, `arrasta`: 0 to 1, how thick the air is.
    passo(dt,i,{acima=Y,liga=1,alt=1e9,fora=null,chega=.42,teto=Infinity,minimo=70,manobra=1,arrasta=0}={}){
      const x=clamp(i.x||0,-1,1),y=clamp(i.y||0,-1,1),mola=1-exp(-dt*5.5);e.alt=alt
      e.vira+=(x-e.vira)*mola;e.sobe+=(y-e.sobe)*mola;e.turbo+=((i.turbo?1:0)-e.turbo)*(1-exp(-dt*(i.turbo?1.6:2.6)));e.freio+=((i.freio?1:0)-e.freio)*(1-exp(-dt*3.5));e.pulso+=((i.pulso?1:0)-e.pulso)*(1-exp(-dt*(i.pulso?1.9:2.2)))
      // Turned about its own axes; and, while there is an up, brought level.
      const giro=1.05*manobra*e.casco.giro*(1-.45*e.turbo)*(1-.75*e.pulso);dq.setFromAxisAngle(Y,-e.vira*giro*dt);q.multiply(dq);dq.setFromAxisAngle(X,e.sobe*giro*.85*dt);q.multiply(dq)
      frente.set(0,0,-1).applyQuaternion(q);direita.set(1,0,0).applyQuaternion(q);cima.set(0,1,0).applyQuaternion(q)
      const reto=1-abs(frente.dot(acima));if(liga>0&&reto>.02){w.crossVectors(frente,acima).normalize();const erro=Math.atan2(direita.dot(acima),cima.dot(acima));dq.setFromAxisAngle(Z,-(-erro)*-1*(1-exp(-dt*1.9*liga*min(1,reto*4))));q.multiply(dq)}
      q.normalize();frente.set(0,0,-1).applyQuaternion(q)
      // (Out where there is nothing for ever, it does not go faster for ever.)
      const livre=min(4e7,max(0,alt)),antes=e.rapido;e.embalo=i.pulso?min(14,e.embalo+dt):max(0,e.embalo-dt*4)
      // Flat out among the worlds: a dozen breaths to the moon, and to the far ones not many more.
      const quer=min(teto,max((minimo+livre*.34)*e.casco.rapidez*(1+1.7*e.turbo),e.pulso*(4.2e5+1.1e5*e.embalo**1.35))*(1-.93*e.freio)*e.gas);e.rapido+=(quer-e.rapido)*(1-exp(-dt*(quer>e.rapido?1.15+1.6*e.pulso:2.1)))
      // Never so fast at a world as not to have it grow before one's eyes.
      if(fora){const cai=-frente.dot(fora);if(cai>.05)e.rapido=min(e.rapido,(minimo*1.7+livre*chega)/cai)}
      // Air holds it back, on the way out too.
      if(arrasta>0)e.rapido=min(e.rapido,e.rapido+((900+livre*.52)-e.rapido)*arrasta*(1-exp(-dt*6)))
      e.empurra+=(clamp((e.rapido-antes)/dt/max(80,e.rapido),-1.5,1.5)-e.empurra)*(1-exp(-dt*4))
      // It slides a little on the turns.
      w.copy(frente).multiplyScalar(e.rapido);v.lerp(w,1-exp(-dt*(3.2+2*e.freio)));p.addScaledVector(v,dt);e.rola+=(-e.vira*.62-e.rola)*(1-exp(-dt*4))
    },
    olhaPara(d,acima=Y){const m=new T.Matrix4().lookAt(V(),d,acima);q.setFromRotationMatrix(m);v.copy(d).normalize().multiplyScalar(e.rapido)}
  })
}

// What the air does to a ship that tears through it, 0 to 1: nothing low down
// and slow, nothing where there is none, and most between the two.
export function rasgo(altR,esp,rapido,forca=1){
  if(!(forca>0))return 0;const h=altR/esp,ar=exp(-h*2.1);return clamp(ar*clamp((rapido-900)/9000,0,1)*clamp((h-.05)/.22,0,1)*3.1*forca,0,1)
}
