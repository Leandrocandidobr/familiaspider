// The ways out of Manhattan: the arena's portal and Goiânia's on two roofs
// by the summit tower, and Goiânia again at the city's own limit, the water
// all round it.
import {portals} from './portal.js'
import {travelTo} from '../map.js'

// Its map is still being built.
const GOIANIA=false
const ROOFS={bistro:[-63,71,-49],goiania:[-78,70,27]}
export function doors(ctx,motor){
  const own=portals(ctx),back=([x,,z])=>({position:[x+5,null,z+5],yaw:0})
  const settle=at=>{const y=motor.below(at[0],at[1]+6,at[2],14)?.y;return y==null?at:[at[0],y,at[2]]}
  own.add({at:settle(ROOFS.bistro),yaw:.9,tone:[1.5,.35,.95],beam:170,label:'Portal da ARENA: entre para lutar',go:()=>travelTo('bistro',back(ROOFS.bistro))})
  if(GOIANIA)own.add({at:settle(ROOFS.goiania),yaw:1.9,tone:[.45,1.5,.3],beam:170,label:'Portal para GOIÂNIA',go:()=>travelTo('goiania',back(ROOFS.goiania))})
  let clock=0,out=0,was=false,gone=false
  return function step(dt,input){
    const p=motor.position,limit=GOIANIA&&(motor.action.boundary||motor.action.mode==='swim'||p.y<30&&ctx.waterAt?.(p.x,p.z))
    out=limit?out+dt:0
    clock+=dt
    const ready=out>.8
    own.say(clock>7&&clock<14?'Siga o raio rosa ali embaixo: é o portal da ARENA!':ready?'Fim de Manhattan! Aperte GOLPE para ir a Goiânia':null)
    if(ready&&input?.hit&&!was&&!gone){gone=true;document.querySelector('.portal-shade')?.classList.add('on');setTimeout(()=>travelTo('goiania',back(ROOFS.goiania)),650)}
    was=!!input?.hit
    own.step(dt,p)
  }
}
