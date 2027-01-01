// The light of a city, by its own sky, on what is drawn in the paints of out there
// (tinta.js): the ship when it comes (cidade.js), and the cars (rodas.js).
import * as T from 'three'
const a=new T.Vector3(),{max}=Math
export function luzDaCidade(ctx,u){
  const k=ctx.u,m=k.mist.value,noite=(k.dusk??k.night).value,dia=m.z*(1-noite),tarde=max(0,1-dia-noite);u.time.value=k.time.value;u.sol.value.copy(k.sun.value);if(u.sol.value.y<.2){u.sol.value.y=.2;u.sol.value.normalize()}
  u.luzSol.value.set(1.12,1.05,.95).multiplyScalar(dia).addScaledVector(a.set(1.14,.74,.54),tarde).addScaledVector(a.set(.34,.40,.66),noite);u.luzCeu.value.set(.56,.64,.82).multiplyScalar(dia).addScaledVector(a.set(.56,.46,.62),tarde).addScaledVector(a.set(.13,.15,.32),noite);u.luzChao.value.copy(u.luzCeu.value).multiplyScalar(.74);u.arAlto.value.copy(u.luzCeu.value)
}
